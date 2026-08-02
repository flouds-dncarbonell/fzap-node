# Como publicar uma nova versão

Desde a 0.2.0 o pacote é publicado pelo **GitHub Actions**, via *trusted publishing*
(OIDC). Não há token no repositório nem no laptop, e a publicação carrega uma
attestation de proveniência.

## O caminho feliz

```bash
npm version minor          # ou patch / major — atualiza package.json e cria a tag
git push --follow-tags     # empurra o commit e a tag; o Actions faz o resto
```

O workflow `.github/workflows/release.yml` dispara em qualquer tag `v*`, roda
`npm ci`, `npm run lint`, `npm run build`, confere se a tag bate com o
`package.json` e então `npm publish`.

Depois de publicar, confira:

```bash
npm view n8n-nodes-fzap version
```

## Regras que não são óbvias

**A tag precisa conter o `release.yml`.** O GitHub lê o workflow a partir do ref que
disparou a execução. Se você criar a tag num commit anterior ao arquivo, o disparo
por tag simplesmente não encontra nada para rodar.

**A tag e o `package.json` precisam concordar.** O workflow aborta se discordarem.
Isso é de propósito: uma versão publicada no npm não volta atrás.

**Não use `npm run release`.** O script chama `release-it`, que quer versionar,
taguear, dar push e criar GitHub Release por conta própria — colide de frente com o
workflow. Além disso, com `-n` ele incrementa **patch** por padrão, o que produziria
`0.2.1` para um release que deveria ser minor. O script continua no `package.json`
por herança; ignore-o.

**O lint é um portão.** `npm run lint` roda antes do publish e qualquer erro aborta.
Ver [armadilhas-n8n.md](./armadilhas-n8n.md#o-lint-e-um-portao-de-release).

## Por que não publicar do laptop

`npm publish` local falha com `EOTP` quando a conta usa 2FA em modo *Authorization
and Publishing*. Se o seu segundo fator é uma **passkey**, não há código para digitar:
o `--auth-type=web` do npm cobre só o `login`, não o `publish`. Foi o que travou a
0.2.0 e motivou a migração para o Actions.

Se algum dia precisar publicar à mão, as saídas são: baixar o 2FA para
*Authorization only* no npmjs.com, ou gerar um granular access token — caminho que o
próprio npm está restringindo.

## Configuração do trusted publisher (feita uma vez)

Em **npmjs.com → n8n-nodes-fzap → Settings → Trusted publisher → GitHub Actions**:

| Campo | Valor |
| --- | --- |
| Organization or user | `flouds-dncarbonell` |
| Repository | `fzap-node` |
| Workflow filename | `release.yml` |
| Environment | vazio |

Se isso não estiver configurado, o publish falha com **`E404 Not Found - PUT`** — que
é como o npm responde a "sem autorização", e não a "pacote inexistente". Não perca
tempo procurando erro no workflow quando vir esse 404.

O workflow também instala `npm@latest` antes de publicar: o Node 22 vem com npm 10,
anterior ao suporte a OIDC (precisa de 11.5.1+).

## Antes de publicar

1. `npm run check:drift:source` — não pode haver **QUEBRA**. Ver [UPDATE.md](../UPDATE.md).
2. `npm run lint` — zero erros.
3. Atualizar o `CHANGELOG.md`.
4. Validar o carregamento real do node — ver [testes-locais.md](./testes-locais.md).

## Verificar o que foi publicado

Não confie no build local; baixe o artefato do registro e carregue-o como o n8n faz:

```bash
mkdir /tmp/verify && cd /tmp/verify
npm pack n8n-nodes-fzap@<versao> && tar xzf *.tgz && cd package
NODE_PATH=<repo>/node_modules node -e '
const pkg = require("./package.json");
for (const rel of pkg.n8n.nodes) {
  const base = rel.split("/").pop().replace(".node.js", "");
  const inst = new (require("./" + rel))[base]();
  console.log("OK", base, "->", inst.description.name);
}'
```

Isso reproduz exatamente `new require(arquivo).<NomeDoArquivo>()`, que é como o n8n
instancia — e é onde um rename de arquivo sem rename de classe explode.
