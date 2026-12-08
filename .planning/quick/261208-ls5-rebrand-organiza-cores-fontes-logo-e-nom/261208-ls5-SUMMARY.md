---
quick_id: 261208-ls5
status: complete
date: 2026-12-08
---

# Rebrand Organiza+ — SUMMARY

Rebrand de "Duas Contas" → **Organiza+** conforme `public/brand/OrganizaMais_Manual_da_Marca.pdf`. Só branding/apresentação; nenhuma lógica/cálculo/dado/schema mudou.

## Entregue
- **Ícones do app** (orquestrador): `src/app/icon.png` (512²) + `src/app/apple-icon.png` (180²) gerados de `public/brand/Icone_Colorida.png`; `favicon.ico` antigo removido (Next gera o `<link>` do icon.png).
- **Paleta + fontes** (Task 1 — `0f39510`): globals.css com a paleta Organiza+ (azul principal #0F4DB6, azul profundo #0B1F4B em texto, bg off-white #FAF8F4, border quente #E7E1D6, casa-light #DEEAFF) + tokens de destaque dourado (#E2B86F/#F5E7CC, só destaque) + areia; aliases shadcn alinhados. Fontes trocadas p/ **Inter** (interface/números) + **Montserrat** (--font-display, títulos). `metadata.title='Organiza+'`, description 'Sua vida financeira em ordem.'. Status semânticos (positive/warning/destructive) intactos.
- **Logo + nome** (Task 2 — `1313c35`): Sidebar usa o logo em imagem (`/brand/Logo_Colorida.png`) expandido e o símbolo (`/brand/Icone_Colorida.png`) recolhido; Login usa o logo no lugar do h1 textual. Sem texto "Duas Contas" renderizado.
- **Assets de marca** commitados em `public/brand/` (logos/ícones/manual) — necessários em runtime (`/brand/...`). `.DS_Store` no .gitignore.

## Verificação
- `npx vitest run`: 430 testes verdes (37 arquivos).
- `npm run build`: verde. (A 1ª build após trocar a fonte falhou com fetch transitório do Montserrat via next/font; rebuild resolveu e ficou estável.)

## Observações
- Regra do manual seguida: dourado só para destaque; pago/vencido seguem verde/vermelho (semânticos).
- Logo tratado como arte (imagem), não recriado em texto.
