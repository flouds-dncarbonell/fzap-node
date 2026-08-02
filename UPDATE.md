# Fluxo de atualização dos nodes

Este repo acompanha uma API que evolui em outro repo (`~/apps/fzap`). Sem um
processo, o node vai atrasando em silêncio até alguém reclamar que falta uma
operação. Este documento descreve como detectar e fechar esse atraso.

## Fonte de verdade

**`routes.go` do FZAP, não o `static/api/spec.yml`.**

O spec.yml é mantido à mão e fica atrás do código — na primeira medição, dezenas
de rotas reais em produção não tinham entrada no spec (`/chat/conversations`,
`/chat/labels`, `/chat/stickers`, entre outras). Um fluxo ancorado no spec
herdaria esse atraso e nunca alcançaria a API.

Então:

| Fonte | Papel |
| --- | --- |
| `routes.go` | Quais endpoints existem, com quais métodos. Primária. |
| `constants.go` | `supportedEventTypes` — eventos válidos de webhook, para o trigger. |
| `static/api/spec.yml` | Shapes de request/body. Secundária, e pode estar incompleta. |
| `static/beta/src/docs/*` | Nenhum. Prosa escrita à mão, já pega mentindo (ver `newsletter/*`). |

Rotas marcadas com `[NO-OPENAPI]` no `routes.go` são deliberadamente não
documentadas (proxies internos do dashboard). O baseline registra a marca; elas
quase sempre caem fora de escopo.

## Escopo

O node cobre a **superfície de automação**, não a API inteira. Ficam de fora, por
decisão e não por atraso:

- `admin/*` — administração do dashboard, não é automação de workflow
- `chatwoot/*`, `chatme/*`, `typebot/*` — integrações server-to-server
- `cloudapi/embedded-signup`, `embed/*` — fluxos de onboarding via browser
- `wa/*` — pixel de tracking, consumido pelo navegador
- `connect/*` — pareamento via browser
- SSE (`*/stream`), WebSocket (`*/ws`), estáticos, i18n do dashboard

A lista vive em `OUT_OF_SCOPE` no `scripts/extract-api.mjs`. Quando uma área nova
aparecer no relatório de drift e não fizer sentido no n8n, adicione o padrão lá
com um comentário do porquê — assim ela para de poluir o backlog.

## O ciclo

```bash
npm run check:drift          # node vs baseline versionado
npm run check:drift:source   # node vs código do FZAP agora (detecta API que andou)
npm run api:baseline         # regenera docs/fzap-api-baseline.json
```

O `check:drift` reporta três eixos:

1. **QUEBRA** — o node chama rota que não existe mais na API. Falha em runtime
   para o usuário. Sai com código 1. Corrigir antes de qualquer release.
2. **LACUNA** — rota em escopo sem cobertura no node. É o backlog.
3. **EVENTOS** — evento em `supportedEventTypes` ausente do `FZAPTrigger`, ou
   evento no trigger que o servidor não reconhece mais.

Fluxo de uma atualização:

1. `npm run check:drift:source` — vê o que mudou na API desde o último baseline.
2. Se houver **QUEBRA**, resolve primeiro; é regressão para quem já usa.
3. Escolhe do backlog de **LACUNA** o que vale portar (ver Prioridade abaixo).
4. Implementa: `descriptions/<Area>Description.ts` para os campos de UI, o branch
   de `operation` no `FZAP.node.ts` para a chamada. O `spec.yml` dá o shape do
   body — se a rota estiver marcada `[sem doc no spec.yml]` no relatório, leia o
   handler Go correspondente (`handlers_*.go`).
5. `npm run api:baseline && npm run lint && npm run build`.
6. Commita o baseline junto com o código. O baseline versionado é o que faz o
   próximo `check:drift` mostrar só o que andou depois de você.

`docs/fzap-api-baseline.json` é gerado — não edite à mão.

### O checker lê o node por regex, não por AST

`check-drift.mjs` acha as rotas cobertas procurando o path como **literal logo após o
método**:

```ts
fzapApiRequest.call(this, 'POST', '/community/link', { … }, i)
```

Consolidar branches parecidos num `map` de endpoints ou num ternário (`operation ===
'link' ? '/community/link' : '/community/unlink'`) compila e funciona, mas some do
relatório — a rota passa a contar como lacuna para sempre. Se for mexer nisso, é mais
barato repetir o literal por branch, que é a convenção do `FZAP.node.ts`, do que
ensinar o checker a resolver expressão.

Rotas registradas com **vários métodos no mesmo `Handle`** (`Methods("POST", "DELETE")`)
são um handler só: o extrator marca `methodAliases` no baseline e cobrir qualquer um dos
métodos fecha a rota. Sem isso o alias (`DELETE /community/delete`, `PATCH
/community/update`) ficava como lacuna eterna, porque não havia o que implementar. Isso
**não** afeta paths iguais vindos de `Handle`s diferentes — esses continuam contando
separado, que é o certo (`GET` e `DELETE /chat/calls/{p}` são operações distintas).

## Prioridade

Cobertura atual: **118/180 endpoints em escopo (66%)**.

Ordem sugerida, por valor para quem monta workflow:

1. **`chat/conversations/*` e `chat/labels`** — leitura de histórico e etiquetas,
   útil em automação, mas sem doc no spec: exige ler os handlers Go.
2. **`user/*`** — `block`, `unblock`, `contact`, `profile/avatar`. Poucos e simples.
3. **Eventos do trigger** — 21 ausentes, incluindo `CallReject`, `CallPreAccept`,
   `ClientOutdated`, `TemporaryBan`, `StreamError`. Mudança de uma linha cada.
4. **`session/*`** — `bindAddress`, `proxy/rotation`, `reset`, `metadata`. Mais
   operacional que automação; avaliar caso a caso.
5. **`cloudapi/*`, `paid-traffic/*`, `rabbitmq/*`** — nichos. Portar sob demanda.

**Feito:** `community/*` (as 9 rotas, resource novo), `chat/send/*`
(`carousel`, `pix`, `buttons/reply`, `poll/vote`, `ring`) e `newsletter/*` (as 7).
Nenhuma das cinco de `chat/send/*` tinha definition utilizável no `spec.yml` — o shape
saiu dos handlers Go (`handlers_carousel.go`, `handlers_pix.go`,
`handlers_buttons_reply.go`, `handlers_ring.go`, `SendPollVote` em `handlers.go`), o que
confirma na prática a regra da seção "Fonte de verdade".

### O caso `newsletter/*`: rotas que são alias, e uma terceira fonte que mente

Os quatro `newsletter/send/*` **não são endpoints novos**: o `routes.go` aponta os
quatro para os mesmos handlers do chat (`SendMessage`, `SendImage`, `SendVideo`,
`SendDocument`), sem nenhum ramo por path dentro do handler. O spec confirma —
`$ref: '#/definitions/MessageText'`, a mesma definition de `/chat/send/text`. A única
diferença é que `phone` precisa ser um JID `@newsletter`; quem separa os dois mundos é
o `parseNewsletterJID`, e só nos handlers de `follow`/`unfollow`/`react`.

Duas consequências práticas:

- **Antes de portar, confira se o handler é compartilhado** (`grep 'Handle("/rota"' routes.go`
  e olhe o nome da função). Se for, o shape já está resolvido por uma operação existente
  e o trabalho é decidir o recorte, não descobrir campos.
- **`methodAliases` não cobre esse caso.** Aquele mecanismo trata vários métodos num
  mesmo `Handle`; aqui são `Handle`s distintos com paths distintos, então o checker
  exige — corretamente — o literal `/newsletter/send/text` no node. Alias no servidor
  não é alias no relatório.

**A terceira fonte:** o `static/beta/src/docs/pages/NewsletterPage.js` documenta o body
como `{ NewsletterJID, Body }`. Isso está **errado** — o handler lê `Phone`/`jid`/
`newsletterId`, nunca `NewsletterJID`. É uma página de documentação escrita à mão, e
envelheceu igual ao `spec.yml`. Vale somar à tabela de "Fonte de verdade": `static/beta/src/docs/*`
é material de leitura humana, não fonte. Quando ela discorda do handler, o handler ganha.

**Omissões conscientes** (candidatas a `intentionally-omitted` no futuro `field-map.json`):
o `MessageText` completo traz `check`, `mentionAll`, `mentionedJid`, `contextInfo`
(reply), `viewOnce` e `delay`. Nenhum entrou nas operações de newsletter: o próprio spec
diz que **`check` é ignorado** para JID de newsletter, e menção/reply/digitando são
conceitos de conversa, não de canal de broadcast. Expor botão que a API ignora é pior que
não ter o botão. Se algum dia precisar de paridade literal com `chat/send/*`, essa é a
decisão a revisitar — e ela foi deliberada.

## Quando a API muda de forma incompatível

`check:drift` pega rota que sumiu, mas **não** pega mudança de shape de body num
endpoint que continua existindo — o node passaria a mandar um payload inválido
sem que nada acuse. Se o FZAP mudar contrato de request, isso precisa vir por
aviso do lado do servidor. Vale considerar, do lado do FZAP, marcar breaking
changes no `CHANGELOG.md` com um prefixo consistente.

## Próximo passo: cobertura de campos (field-level)

O `check:drift` mede **endpoints**. O eixo que falta é **campos**: dentro de uma
operação que o node já tem, expor todos os opcionais que a API aceita. Exemplo
concreto: `POST /chat/send/image` está coberto, mas `imageQualityHD` e `noEcho`
não existem em lugar nenhum do node — o usuário não consegue acioná-los.

### O que já foi levantado

O `spec.yml` **tem** estrutura suficiente para isso, ao contrário do que parece
num primeiro grep:

- 130 `requestBody`, cada um com `schema: $ref: '#/definitions/<Nome>'`
  (o `$ref` fica ~4 linhas abaixo do `requestBody:`, não 1 — grep raso não acha)
- 125 `definitions`, cada uma com `required:` e `properties:` tipadas e descritas
- as descriptions dos endpoints ainda repetem required/optional em prosa
  (`**Required fields:**` / `**Optional features:**`), útil como conferência

Ou seja: mapeamento `endpoint → definition → campos` é automatizável. Não é
trabalho manual de ler 130 endpoints.

### A armadilha (achado que custou caro)

**Os nomes de campo do node não batem com os da API.** Um diff ingênuo de
strings produz falso positivo em massa. Comprovado:

| API | Node | Situação |
| --- | --- | --- |
| `body` | `text` | implementado, nome diferente |
| `contextInfo` | `contextInfo` | implementado (40 ocorrências) |
| `noEcho` | — | **genuinamente ausente** |
| `imageQualityHD` | — | **genuinamente ausente** |
| `async` | `async` | parcial — só algumas operações |
| `body` | `carouselBody` | prefixo por operação, para não colidir na UI |
| `options` | `pollVoteOptions` | idem — e `options` já é nome de collection no n8n |
| `name` | `pixName` | idem |
| `keyType` / `key` | `pixKeyType` / `pixKey` | idem |

O prefixo por operação (`carouselBody`, `pixKey`, `buttonsReplyStanzaId`) é a
convenção do repo: no n8n todos os campos de um resource vivem no mesmo namespace
e são separados só por `displayOptions`. Ou seja, a divergência de nomes não é
acidente — é estrutural, e o mapa da seção seguinte precisa dela.

Um protótipo de diff por nome acusou 52 campos ausentes de 175, mas boa parte era
ruído (`body`, `contextInfo`). **Não confie em diff de string.** O checker
precisa de uma camada de mapeamento explícita `campoAPI → campoNode` por
operação, mantida à mão, e o valor dela é justamente forçar a decisão consciente
"este campo eu não exponho, e por isso".

### Sugestão de abordagem

1. Extrair `endpoint → definition → {required, optional}` do `spec.yml`
   (o parser de `definitions` precisa lidar com blocos aninhados; o protótipo em
   regex plana gerou props duplicadas).
2. Criar um mapa explícito por operação em `docs/field-map.json`:
   campo da API → campo do node, ou marcado como `intentionally-omitted` com motivo.
3. `npm run check:fields` reporta só o que não está no mapa nem no node.
4. Onde a rota não tem definition no spec (`[sem doc no spec.yml]` no relatório
   de drift), o shape vem do handler Go (`handlers_*.go`).

### Decisão de produto em aberto

"Expor todos os opcionais" precisa de critério de UI. A convenção do n8n é
`Additional Fields` / `Options` como collection — despejar 20 campos soltos em
`send/text` piora a usabilidade. O padrão já usado no repo (ver
`ChatDescription.ts`) é campo principal solto + resto em collection; vale manter.

## Convenção de UI

**A referência é o composer do dashboard, não o palpite de quem está portando.**
O FZAP já resolveu essas telas em `static/beta/src/pages/ChatPage.js` (`richBodyHtml`,
`richCarouselCard`, `richButtonRow`), e os mini-formulários de enquete, botões, lista
e carrossel são a mesma coisa que o node expõe. Copiar de lá dá de graça a ordem dos
campos, os rótulos, os limites (2–10 cards, 2 botões por card, 3 botões) e os avisos
de compatibilidade.

Três regras que saíram disso:

1. **Ordem = ordem de renderização da mensagem**, não ordem alfabética:
   `header → body → footer → itens`; e dentro do card, `mídia → header → body →
   footer → botões`. No botão, `tipo` vem primeiro porque é ele que decide qual
   campo de valor aparece.
2. **Header e footer são campos de topo, não `Options`.** Eles fazem parte da
   mensagem; `Options` é para o que é acessório (`async`, `id`, `messageVersion`).
3. **Avisos de compatibilidade viajam junto do campo.** O dashboard avisa que o
   cabeçalho do carrossel não aparece no Android e que botões CTA não renderizam no
   WhatsApp Web. Se o node não repetir isso, o usuário descobre testando em produção.

**Quando o dashboard não tem a tela, não há o que espelhar.** O `community/*` foi o
primeiro caso: a `GroupsPage.js` só *lista* comunidades (filtro e label), não tem
formulário de criação. Aí a referência vira o handler Go mais o resource irmão
(`GroupDescription.ts`), e a ordem dos campos sai da leitura da mensagem, não de uma
tela que não existe. Vale conferir antes de assumir que o dashboard resolveu a tela.

> **A regra 1 caiu em 2026-08-02.** O `n8n-node release` roda `npm run lint` antes de
> publicar e aborta com qualquer erro, e o pacote carregava 21 erros herdados — quase
> todos de ordenação. Para publicar a 0.2.0, tudo foi alfabetizado e o pacote fechou
> com **zero erros**. Hoje **o lint vence a ordem de renderização**: campos novos
> entram em ordem alfabética por `displayName` (collections) ou `name` (dropdowns de
> operação e evento). As regras 2 e 3 continuam valendo, e o dashboard segue sendo a
> referência de *quais* campos existem, seus rótulos, limites e avisos — só não da
> ordem. Ver [docs/release.md](./docs/release.md).

### Editor visual vs JSON

Toda operação com estrutura repetida (cards, botões, seções) precisa dos dois: o
editor visual para quem monta à mão, e JSON para quem recebe os dados de um node
anterior. O padrão **novo** (ver `sendCarousel`) é um seletor explícito:

```
Specify Cards  [ Using Fields Below | Using JSON ]
```

Só um dos dois aparece por vez, e o campo JSON leva um `placeholder` com um exemplo
real do formato — é o único lugar onde o usuário descobre o shape sem sair do n8n.

### A migração para v2 (feita)

`sendButtons`, `sendList` e `sendTemplate` nasceram com o padrão antigo: JSON escondido
em `Options`, com precedência silenciosa sobre o editor visual. O `sendTemplate` era o
pior — precedência de **três** níveis (Components JSON > Template Variables > Components
manual), explicada só numa `notice`.

Os três foram migrados para o seletor, e o node passou a ser versionado:

```ts
version: [1, 2],
defaultVersion: 2,
```

Como funciona: workflow salvo antes guarda `typeVersion: 1` e **não muda de
comportamento**; node novo nasce v2 e ganha o seletor. Os dois convivem na mesma
descrição, sem duplicar campo, via `displayOptions`:

| Campo | displayOptions | Efeito |
| --- | --- | --- |
| seletor `Specify …` | `show: { resource, operation }` | visível em todas as versões |
| editor visual | `show: { …, <modo>: ['fields'] }` | aparece só no modo correspondente |
| JSON legado em `Options` | `show: { '@version': [1] }` | some da v2 |
| `Template Notes` (notice) | `show: { '@version': [1] }` | na v2 não há precedência a explicar |

> **CORRIGIDO EM 2026-08-02.** A versão anterior deste trecho afirmava que as chaves
> de `hide` são **E**, e mandava usar `hide: { '@version': [2], modo: [...] }`. **Elas
> são OU.** Essa premissa errada escondeu os inputs de `sendTemplate`, `sendButtons` e
> `sendList` em **todo** node v2 — o seletor aparecia sem nada para selecionar, entre
> o commit `00df0f7` e a 0.2.0. O gate correto é por `show`, olhando só o modo: na v1
> o seletor não existe, o parâmetro fica no `default` e o campo continua visível.
> Onde o default não resolve (o `sendTemplate` da v1 mostra os três editores ao mesmo
> tempo), exiba o seletor também na v1 — o `execute` continua ramificando por
> `typeVersion` e a v1 mantém a precedência antiga. Detalhes em
> [docs/armadilhas-n8n.md](./docs/armadilhas-n8n.md).

No `execute`, o ramo é por `this.getNode().typeVersion`: `>= 2` lê o seletor, senão cai
na precedência antiga, intacta.

**Cuidado ao mexer nisso:** a garantia é comportamental, não tipada. Se for alterar,
vale reexecutar a comparação que validou a migração — rodar os casos da v1 contra o
build anterior e o novo e exigir bodies idênticos (12 casos: visual, JSON, ambos
preenchidos, e cada nível de precedência do template). Nada no compilador pega uma
regressão dessas.

`listItemsJson` (List (JSON), formato flat legado) **não** entrou no seletor: é outro
campo da API (`list`, não `sections`) e coexiste com as seções.
