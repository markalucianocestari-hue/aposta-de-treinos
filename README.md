# Aposta de treinos

App em português para uma aposta de treinos entre amigos: contrato, fotos dos aparelhos, entrada parcelada, multas, apurações e prendas.

- Site: JavaScript puro com Vite, publicado no GitHub Pages (branch `gh-pages`).
- Dados: Supabase (login, banco, fotos em bucket privado e atualização em tempo real).

Nenhum dado do grupo fica neste repositório. As regras de acesso estão em `supabase/migrations`.

## Instalação

1. Crie um projeto no Supabase e rode o SQL de `supabase/migrations` no SQL Editor.
2. Copie `.env.example` para `.env.production` e preencha a URL e a chave **publicável** (nunca a `service_role` ou a `secret`).
3. `npm install`, `npm test`, `npm run build`. O site fica em `dist/`.

A primeira conta que entrar vira a do organizador. As demais precisam do link de convite.
