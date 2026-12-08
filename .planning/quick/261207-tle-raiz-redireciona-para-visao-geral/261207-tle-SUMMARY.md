---
quick_id: 261207-tle
type: quick
status: complete
key-files:
  modified:
    - src/app/page.tsx
commit: 9566dec
completed: 2026-12-07
---

# Quick 261207-tle: Raiz redireciona para /visao-geral — Summary

A raiz `/` agora redireciona no servidor para `/visao-geral`, eliminando a tela em branco que aparecia para o usuário logado ao abrir o domínio raiz ou logo após o login.

## O que foi feito

- `src/app/page.tsx`: `RootPage` deixou de renderizar `null` e passou a chamar `redirect('/visao-geral')` (import de `next/navigation`). Comentário em pt-BR explicando a divisão de responsabilidade com o middleware.
- Middleware **não** foi alterado: continua mandando o não-logado para `/login` e o logado em `/login` de volta para `/` (que agora encaminha para `/visao-geral`).

## Verificação

- `npm run build`: verde (18 rotas geradas, `/` listada como estática).
- `npx vitest run`: verde — 28 arquivos, 331 testes passando.
- `grep -q "redirect('/visao-geral')"` + `grep -q "next/navigation"` em `src/app/page.tsx`: OK.

## Como confirmar

Logado, abra a raiz `/`: deve cair direto em `/visao-geral` (sem tela branca). Deslogado, abrir qualquer rota continua indo para `/login`.

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED

- FOUND: src/app/page.tsx (redirect('/visao-geral') + next/navigation)
- FOUND: commit 9566dec
