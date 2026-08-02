# Documentação interna

| Documento | Para quê |
| --- | --- |
| [release.md](./release.md) | Publicar uma nova versão. Trusted publishing pelo GitHub Actions, e por que não se publica do laptop. |
| [armadilhas-n8n.md](./armadilhas-n8n.md) | Comportamentos do n8n que já quebraram o node em produção. Leia antes de mexer em `displayOptions`, nomes de campo ou nomes de arquivo. |
| [testes-locais.md](./testes-locais.md) | Subir o n8n com o node montado e verificar o que o servidor entrega, sem depender da tela. |
| [../UPDATE.md](../UPDATE.md) | Manter o node em dia com a API do FZAP: fonte de verdade, escopo, ciclo de drift, convenção de UI. |
| `fzap-api-baseline.json` | Gerado por `npm run api:baseline`. Não edite à mão. |

## Se você só tem cinco minutos

- A fonte de verdade da API é o **`routes.go`** do FZAP, não o `spec.yml`.
- `npm run check:drift:source` responde o que falta cobrir; **QUEBRA** precisa ser
  resolvida antes de qualquer release.
- `npm run lint` precisa fechar em **zero erros**, senão o release não roda.
- As chaves de `displayOptions.hide` são **OU**, não E — foi o que quebrou três
  operações na v2.
- Nada além de subir o n8n de verdade pega erro de carregamento de node.
