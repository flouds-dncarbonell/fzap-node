# Armadilhas do n8n que já custaram caro

Cada item aqui foi descoberto depurando, não lendo documentação. A ordem é por
quanto tempo custou.

## `displayOptions.hide` é OR entre as chaves, não AND

**Esta é a que mais custou.** Listar duas chaves em `hide` esconde o campo se
**qualquer uma** casar:

```ts
// ERRADO — esconde em TODO node v2, independente do modo
hide: {
  '@version': [2],
  templateSpecifyMode: ['components', 'json'],
}
```

A intenção era "esconder quando for v2 **e** o modo for components/json". O efeito
real foi esconder os três inputs de preenchimento em qualquer node v2 — **Send
Template, Send Buttons e Send List ficaram sem nenhum campo**, com um seletor
"Specify …" apontando para o vazio. Ficou assim entre o commit `00df0f7` e a 0.2.0.

O certo é gatear só pelo modo, com `show`:

```ts
show: {
  resource: ['chat'],
  operation: ['sendTemplate'],
  templateSpecifyMode: ['variables'],
}
```

Funciona nas duas versões: na v1 o seletor não aparece, então o parâmetro fica no
`default` e o campo continua visível. Quando o default não resolve — como no
`sendTemplate`, em que a v1 mostrava os três editores ao mesmo tempo — a saída foi
exibir o seletor também na v1; o `execute` continua ramificando por
`this.getNode().typeVersion` e a v1 mantém a precedência antiga.

**Não existe OR entre chaves diferentes** em `show` nem em `hide`. Se precisar de
"v1 OU (v2 e modo X)", repense o gate — não tente expressar.

## O nome da classe precisa casar com o nome do arquivo

O n8n instancia `new require(arquivo).<NomeDoArquivo>()`. Renomear
`FZAP.node.ts` → `Fzap.node.ts` sem renomear a classe `FZAP` → `Fzap` derruba o n8n
na inicialização:

```
TypeError: require(...).Fzap is not a constructor
```

O `tsc` compila, o lint passa e o build sai limpo — só quebra ao subir. Sempre
valide o carregamento real ([testes-locais.md](./testes-locais.md)).

**O identificador do node vem de `description.name`** (`fzap`, `fzapTrigger`), não do
arquivo nem da classe. Por isso o rename não quebrou workflows salvos.

## Dois parâmetros não podem dividir o mesmo `name`

Os parâmetros do node são um mapa plano por `name`. Criar um campo `templateName`
para o CRUD de templates quebrou o `loadOptions` do Send Template, que faz
`getCurrentNodeParameter('templateName')` e passou a receber string vazia — o
dropdown de variáveis ficava mudo, sem erro nenhum.

Antes de nomear um campo novo, cheque colisões:

```bash
for f in nodes/FZAP/descriptions/*.ts; do
  d=$(grep -o "^\t\tname: '[a-zA-Z]*'" $f | sort | uniq -d); [ -n "$d" ] && echo "$f: $d"
done
```

Convenção adotada: prefixe pelo contexto (`managedTemplateName` para o CRUD, contra
o `templateName` do seletor de envio).

## Campos condicionais dentro de `fixedCollection`

Dá para mostrar só o input que o item selecionado usa, com `_cnd` sobre o valor de um
campo irmão. No Send Template, o slot codifica o tipo
(`component|parameterType|index|placeholder|subType|buttonIndex`), então:

```ts
displayOptions: {
  show: {
    slot: [{ _cnd: { regex: '^([={].*|[^|]*\\|(text|coupon_code)\\|.*)$' } }],
  },
},
```

O ramo `[={]` é obrigatório: mantém todos os inputs visíveis quando o valor é uma
**expressão** (`=…`) ou um **slot legado em JSON** (`{…`), casos em que o tipo é
indeterminável em tempo de edição. Sem ele, quem usa expressão fica sem campo.

## O lint é um portão de release

`n8n-node release` roda `npm run lint` antes de tudo e aborta com qualquer erro. O
pacote fechou a 0.2.0 com **zero erros** — mantenha assim.

Isso reverteu uma decisão anterior: a ordem dos campos espelhava os modais do
dashboard (`ChatPage.js`), e o lint exige ordem alfabética. Hoje **o lint vence**;
campos novos entram em ordem alfabética por `displayName` (collections) ou `name`
(dropdowns). O dashboard segue sendo referência para *quais* campos existem, seus
rótulos, limites e avisos — só não para a ordem. Ver [UPDATE.md](../UPDATE.md#convenção-de-ui).

Outras regras que aparecem:

- `node-param-description-wrong-for-limit` exige a descrição literal
  `'Max number of results to return'` em campos `limit`. Não acrescente nada.
- Descrições precisam começar com maiúscula (`utm_source …` reprova).
- O idioma de omitir chave (`.map(({ __slotIndex, ...p }) => p)`) dispara
  `no-unused-vars`; use `// eslint-disable-next-line` com o motivo.

## Carregado por `N8N_CUSTOM_EXTENSIONS`, o node vira `CUSTOM.fzap`

Em desenvolvimento local o tipo servido é `CUSTOM.fzap`, não `n8n-nodes-fzap.fzap`.
Um workflow salvo com o pacote instalado de outra forma aponta para outro tipo e
**não recebe nenhuma alteração** — ao testar mudança de UI, arraste um node novo da
paleta em vez de abrir um antigo.

## Cache do editor

Alterações em descrição só aparecem depois de rebuild **e** restart do n8n. Se a aba
do navegador estava aberta antes do restart, ela ainda segura os tipos antigos. Na
dúvida, confirme pelo servidor em vez de pela tela
([testes-locais.md](./testes-locais.md)).
