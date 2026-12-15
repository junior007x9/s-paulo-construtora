# S.Paulo Construtora — Site 3D & Sistema (Next.js + Turso + Vercel)

Site institucional com maquete 3D interativa em tempo real (**Three.js / React Three Fiber**), catálogo dinâmico de projetos, simulador orientativo de financiamento **Caixa (Terreno + Construção)**, formulário de orçamento com protocolo e **painel administrativo (`/admin`)** conectado ao **Turso (libSQL)**.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **Framer Motion** + **Lucide Icons**
- **Three.js** + **@react-three/fiber** + **@react-three/drei** (3 modelos volumétricos com fases *Projeto → Estrutura → Entrega*, corte explodido e iluminação *Dia / Crepúsculo*)
- **Turso / libSQL** (`@libsql/client`) — `file:local.db` localmente, `libsql://` na Vercel
- **Zod** para validação das APIs e cookie `HttpOnly` assinado via HMAC-SHA256 no `/admin`

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # ajuste ADMIN_PASSWORD e ADMIN_SESSION_SECRET se desejar
npm run dev
```

Acesse:
- Site público: `http://localhost:3000`
- Painel admin: `http://localhost:3000/admin` (usa `ADMIN_PASSWORD` definido em `.env.local`)
- Healthcheck do banco: `http://localhost:3000/api/health`

Na primeira requisição, o schema (`projects` e `leads`) e os 6 projetos iniciais são criados automaticamente em `file:local.db` (ou no banco Turso configurado). Também é possível rodar `npm run db:seed`.

## Publicar no GitHub + Vercel + Turso

1. **Crie o banco no Turso:**
   ```bash
   turso db create s-paulo-construtora
   turso db show s-paulo-construtora --url
   turso db tokens create s-paulo-construtora
   ```
2. **Suba esta pasta (`src/`) para um repositório no GitHub** (ou defina **Root Directory = `src`** na Vercel caso suba a pasta `s-paulo-construtora/` inteira).
3. **Configure as variáveis de ambiente na Vercel:**
   - `TURSO_DATABASE_URL` → `libsql://...turso.io`
   - `TURSO_AUTH_TOKEN` → token gerado pelo Turso
   - `ADMIN_PASSWORD` → senha forte para o painel `/admin`
   - `ADMIN_SESSION_SECRET` → segredo aleatório (mín. 32 caracteres)
4. **Deploy:** a Vercel faz o build (`next build`) e, ao primeiro acesso, as tabelas são criadas automaticamente no Turso.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run typecheck` — checagem TypeScript (`tsc --noEmit`)
- `npm run lint` — ESLint
- `npm run build` — build de produção
- `npm run start` — executa o build de produção
- `npm run db:seed` — garante schema e projetos iniciais no banco configurado
