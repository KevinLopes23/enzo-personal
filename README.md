# Enzo Shirosaki · Personal

Site + app exclusivo para os alunos do Enzo (personal trainer e professor de beach tennis).
**Protótipo front-end**: os dados ficam no navegador (localStorage), sem servidor.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes de domínio e dados (Vitest)
npm run build
```

Contas de demonstração (botões na tela de login):
- Professor: `enzo@demo.com` / `enzo123`
- Aluna: `mariana@demo.com` / `aluno123`

"Restaurar dados de demonstração" (tela de login) recria tudo.

## O que tem

- **Site público** (`/`): apresentação animada, método, prévia do app, galeria quadra & palco.
- **Professor** (`/professor`): alunos (cadastrar, liberar/bloquear, senha provisória), treinos,
  avaliação física (todos os campos opcionais, IMC automático, fotos), mural de conteúdos,
  agenda (marcar avulsa ou semanal, check, falta, remarcar, histórico).
- **Aluno** (`/aluno`): treino com registro de carga, avaliações, gráfico de evolução de
  qualquer medida ou carga, agenda com próximas aulas e reposições, mural.

## Estrutura

- `src/dominio/` regras puras (IMC, agenda, evolução, senha) + testes
- `src/dados/` "banco" em localStorage e ações imutáveis `(db, entrada) => novoDb` + testes
- `src/estado/Banco.tsx` contexto (sessão, avisos)
- `src/paginas/` telas · `src/ui/` componentes
- Fotos: `raw/` (originais do Instagram) → `npm run fotos` → `public/fotos/*.webp`

## Publicar

`npm run deploy` gera o build e envia para a branch `gh-pages`
(https://kevinlopes23.github.io/enzo-personal/).

## Para produção (próximo passo)

Trocar `src/dados/armazenamento.ts` + `Banco.tsx` por um back-end real (ex.: Supabase Auth +
Postgres com RLS + Storage para as fotos). As telas e o domínio não mudam.
