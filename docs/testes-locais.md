# Testar localmente

## Subir o n8n com o node montado

```bash
npm run build
docker compose up -d          # http://localhost:5678
```

O `docker-compose.yml` monta o repositório em
`/home/node/.n8n/custom/n8n-nodes-fzap` e aponta `N8N_CUSTOM_EXTENSIONS` para lá. O
n8n carrega o `dist/`, então **todo ciclo é `npm run build` + `docker compose restart n8n`**.

Se o node não aparecer, veja se o carregamento falhou:

```bash
docker compose logs n8n | grep -iE "fzap|error|constructor"
```

## Não confie na tela: pergunte ao servidor

A UI cacheia os tipos de node na aba aberta. Para saber o que o servidor realmente
entrega, consulte a API interna. Requer login (crie uma conta na primeira subida):

```bash
curl -s -c /tmp/cj -X POST http://localhost:5678/rest/login \
  -H 'Content-Type: application/json' \
  -d '{"emailOrLdapLoginId":"voce@exemplo.com","password":"suasenha"}'

curl -s -b /tmp/cj http://localhost:5678/types/nodes.json -o /tmp/nodes.json
```

Note o campo de login: é `emailOrLdapLoginId`, não `email`.

Contar operações e conferir `displayOptions` de um campo:

```bash
node -e '
const all = JSON.parse(require("fs").readFileSync("/tmp/nodes.json", "utf8"));
const n = all.find(x => x.name === "CUSTOM.fzap");
const res = n.properties.find(p => p.name === "resource");
for (const r of res.options.map(o => o.value)) {
  const op = n.properties.find(p => p.name === "operation"
    && (p.displayOptions?.show?.resource || []).includes(r));
  if (op) console.log(r.padEnd(14), op.options.length);
}
const f = n.properties.find(p => p.name === "templateVariableValues");
console.log(JSON.stringify(f.displayOptions));'
```

Foi assim que se provou que os campos do Send Template estavam sendo escondidos pelo
`hide` — e não por cache do navegador.

## Exercitar um `loadOptions` sem clicar

Dá para chamar o dropdown dinâmico direto, o que testa a função de verdade contra a
API do FZAP. Precisa de uma credencial criada (guarde o `id` da resposta):

```bash
curl -s -b /tmp/cj -X POST http://localhost:5678/rest/credentials \
  -H 'Content-Type: application/json' \
  -d '{"name":"FZAP","type":"fZapApi","data":{"authType":"instanceToken",
       "baseUrl":"https://SEU-FZAP","token":"SEU-TOKEN"}}'

curl -s -b /tmp/cj -X POST http://localhost:5678/rest/dynamic-node-parameters/options \
  -H 'Content-Type: application/json' \
  -d '{"path":"parameters.templateVariableValues.variables[0].slot",
       "methodName":"getTemplateVariables",
       "nodeTypeAndVersion":{"name":"CUSTOM.fzap","version":2},
       "currentNodeParameters":{"resource":"chat","operation":"sendTemplate",
         "accessMode":"instance","templateName":"NOME","templateLanguageCode":"pt_BR"},
       "credentials":{"fZapApi":{"id":"ID_DA_CREDENCIAL","name":"FZAP"}}}'
```

## Instância limpa, quando o estado atrapalha

Quando o n8n de sempre acumula workflows e credenciais antigas, suba um paralelo com
volume novo — útil para separar "o código está errado" de "o meu estado está sujo":

```bash
docker run -d --name n8n-verify -p 5679:5678 \
  -e N8N_CUSTOM_EXTENSIONS=/home/node/.n8n/custom/n8n-nodes-fzap \
  -v $(pwd):/home/node/.n8n/custom/n8n-nodes-fzap \
  n8nio/n8n
```

## O que a instância de teste precisa ser

**Boa parte do chat só funciona em instância whatsmeow (QR code).** Uma instância
Cloud API responde `501` em histórico, conversas, labels e busca:

```json
{"code":501,"error":"complete chat is available only for Whatsmeow instances in v1"}
```

O gate é `ensureCompleteChatWhatsmeow` no `handlers_chat_history.go`. Ao validar essa
fatia, use token de instância whatsmeow — senão o teste passa vazio e não prova nada.

Fora do escopo por motivo parecido: `/chat/calls*` e `/chat/call/settings` retornam
`501` a menos que o FZAP seja compilado com `-tags fzap_voip`.

## Antes de considerar pronto

```bash
npx tsc --noEmit -p tsconfig.json    # tipos
npm run lint                          # zero erros — é portão de release
npm run check:drift:source            # não pode ter QUEBRA
npm run build
```

Nenhum desses pega um erro de carregamento (nome de classe, path no `package.json`).
Para isso, só subindo o n8n.
