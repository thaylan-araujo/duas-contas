---
quick_id: 261207-tle
type: quick
autonomous: true
files_modified:
  - src/app/page.tsx
---

<objective>
A página raiz `/` hoje renderiza `null` (RootPage) e conta com um redirecionamento do middleware que, para usuário LOGADO, não existe — resultado: tela em branco ao abrir o domínio raiz ou logo após o login. Corrigir fazendo a RootPage redirecionar para `/visao-geral`. O middleware já cuida do não-logado (→ `/login`), então esse redirect só roda para quem está autenticado.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: RootPage redireciona para /visao-geral</name>
  <files>src/app/page.tsx</files>
  <read_first>
    - src/app/page.tsx
    - src/middleware.ts (confirmar: não-logado em `/` → /login; logado passa)
  </read_first>
  <action>
Troque o corpo de `src/app/page.tsx` por um redirect de servidor para `/visao-geral`:

```tsx
import { redirect } from 'next/navigation'

// Raiz do app: o middleware manda o não-logado para /login; o logado é
// redirecionado aqui para a Visão Geral (home do app, só Casa).
export default function RootPage() {
  redirect('/visao-geral')
}
```

Não altere o middleware. Mantenha pt-BR nos comentários.
  </action>
  <acceptance_criteria>
    - `src/app/page.tsx` chama `redirect('/visao-geral')` e importa de `next/navigation`.
    - `npm run build` passa.
  </acceptance_criteria>
  <verify>grep -q "redirect('/visao-geral')" src/app/page.tsx && grep -q "next/navigation" src/app/page.tsx && echo OK</verify>
  <done>Raiz redireciona para /visao-geral; build passa.</done>
</task>

</tasks>

<verification>
- `npm run build` e `npx vitest run` verdes.
- Logado abrindo `/` cai em `/visao-geral`; não-logado continua indo pro `/login` (middleware).
</verification>

<output>
Create `.planning/quick/261207-tle-raiz-redireciona-para-visao-geral/261207-tle-SUMMARY.md` when done
</output>
