# S.Paulo Construtora — Plataforma Web Cinematográfica 3D & Sistema Administrativo

- **Status:** `producao`
- **Criado em:** `2026-12-15` · **Última grande atualização:** `2026-12-19`
- **Repositório GitHub:** https://github.com/junior007x9/s-paulo-construtora.git
- **Produção (Vercel):** https://spauloconstrutora.vercel.app
- **Tipo:** Site institucional cinematográfico (animações scroll-driven estilo GTA VI + Panorama Interativo + Maquete 3D Three.js) + Sistema Administrativo próprio com banco Turso (libSQL), RBAC multiusuário e trilha de auditoria SHA-256
- **Cliente / Alvo:**
  - **S.Paulo Construtora** — Ed. Gurupi, Av. Mirtes Melão, Nº 6667 — Gurupi, Teresina - PI (`64090-095`)
  - **Responsável Técnico:** `Marcos Vinícius` · Engenheiro Civil
  - **Instagram:** [@s.paulo_construtora](https://www.instagram.com/s.paulo_construtora/)
  - **Google Maps:** https://share.google/IKCn6gPAo80utSAq1
  - **Link direto de avaliação no Google:** https://search.google.com/local/writereview?placeid=ChIJdS-3RmafskART_jkYlvXsOo

---

## 1. Visão Geral da Experiência & Sistema

Este repositório contém **todo o ecossistema digital da S.Paulo Construtora**, dividido em duas camadas integradas na mesma aplicação Next.js (pasta `src/`):

1. **Experiência Pública Cinematográfica (`/`, `/projetos/[slug]`):**
   - **Abertura Cinematográfica Scroll-Scrub (estilo GTA VI):** hero fixado em tela cheia (`sticky`) onde o rolamento da página aproxima a câmera na arquitetura ao crepúsculo, revela moldura de engenharia e transita suavemente entre capítulos.
   - **Panorama Completo & Tour Interativo de Ambientes (`#panorama`):** explorador interativo de interiores e fachadas onde o visitante arrasta para navegar pelo ambiente, dá zoom (`100%` a `300%`) nos revestimentos, ativa o modo **Cinema Auto-Pan**, abre em tela cheia e clica em **pontos arquitetônicos interativos (hotspots)** que conduzem a câmera suavemente até cada detalhe técnico.
   - **Capítulos Scroll-Parallax de Fachadas (`#fachadas`), Comparador Interativo (`#comparador`) & Lightbox Deep-Zoom:** galeria oficial com 6 fachadas reais da S.Paulo Construtora, troca de ângulos nos cards, comparador arrastável (*Vista Aberta × Com Muro & Portão* e *Obra × Entrega*) e visualização em tela cheia com pan + zoom.
   - **Comparativo Visual de Padrões (`#padroes`):** tabela comparativa **Padrão Ouro × Padrão Confort × Padrão Diamante** com atalho direto para orçamento.
   - **Maquete 3D Volumétrica Interativa (`#maquete`):** 3 residências em Three.js / React Three Fiber (`Padrão Ouro 100 m²`, `Padrão Confort 200 m²`, `Padrão Diamante 250 m²`) com troca de etapas construtivas (**01 Projeto → 02 Estrutura → 03 Entrega**), corte explodido e alternância **Dia / Crepúsculo**.
   - **Dossiê de Equipe & Responsáveis (`#equipe`):** vitrine dedicada ao engenheiro responsável e à diretoria, já preparada para receber retratos reais da equipe.
   - **Portfólio Dinâmico (`#projetos`), 5 Serviços (`#servicos`), Simulador Caixa com exportação de Pré-Proposta em PDF (`#financiamento`), Galeria Real do Escritório + Avaliações + CTA direto Google Review (`#sobre`), FAQ Interativo (`#faq`) e Formulário de Orçamento integrado ao WhatsApp + Turso (`#orcamento`).**
   - **SEO Local & Compartilhamento:** imagem `opengraph-image.png` oficial (`1200×630`), `sitemap.xml`, `robots.txt` e dados estruturados JSON-LD (`GeneralContractor` + `AggregateRating` + `FAQPage`).
2. **Sistema Administrativo Auditado (`/admin` e `/admin/login`):**
   - Gestão de **Orçamentos & Leads** (funil de status, protocolos automáticos `SP-YYYY-XXXX`, notas internas, botão direto de WhatsApp).
   - Gestão completa (CRUD) de **Projetos & Obras** com **upload direto de fotos do computador/celular** (compressão automática no navegador + armazenamento seguro em Turso `/api/media/[id]` com cache CDN imutável).
   - **Controle de Acesso Multiusuário (RBAC):** contas individuais com e-mail + senha própria (`scrypt` + salt aleatório), troca de senha pelo próprio usuário e 3 níveis de permissão (`owner` / `admin` / `editor`).
   - **Trilha de Auditoria Imutável (SHA-256 Hash-Chained):** toda ação relevante (login, falha de login, alteração de lead, criação/edição/exclusão de projeto, criação/desativação de usuário, troca de senha) grava ator, papel, IP, navegador, snapshot *antes/depois* e hash encadeado (`prev_hash → entry_hash`), com verificador automático de integridade e exportação `.csv` para comprovação formal.

---

## 2. Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Framework Web & APIs | **Next.js 15** (App Router, Server Components, Route Handlers) + **React 19** + **TypeScript 5** |
| Estilização | **Tailwind CSS v4** (`@tailwindcss/postcss`) + `clsx` + `tailwind-merge` |
| Animações & Scroll-Scrub | **Framer Motion 12** (`useScroll`, `useTransform`, `useSpring`, `AnimatePresence`) |
| 3D Interativo | **Three.js 0.175** + **React Three Fiber 9** + **@react-three/drei 10** |
| Banco de Dados | **Turso (libSQL)** via `@libsql/client` (com fallback automático para `file:local.db` em dev) |
| Validação & Segurança | **Zod**, cookies `HttpOnly`/`SameSite=Lax` assinados via **HMAC-SHA256**, hash de senha **scrypt** (`crypto.scryptSync`) |
| Ícones | **Lucide React** |
| Hospedagem & CI/CD | **GitHub** (`main`) → **Vercel** (Root Directory configurado em `src`) |

---

## 3. Estrutura do Repositório

```text
s-paulo-construtora/
├── README.md                     # Este manual completo de operação e repasse
├── alvos/referencias/            # Arquivos originais enviados pelo cliente (logo oficial, fotos)
├── notas/pesquisa-empresa.md     # Levantamento de dados públicos (Google Maps + Instagram)
└── src/                          # Aplicação Next.js (Root Directory na Vercel)
    ├── .env.example              # Modelo das variáveis de ambiente
    ├── next.config.ts            # Configuração Next.js (`images: { unoptimized: true }`)
    ├── package.json              # Scripts (`dev`, `build`, `lint`, `typecheck`, `db:seed`)
    ├── public/
    │   ├── images/               # Logos transparentes, fotos reais do escritório, panoramas e renders
    │   │   ├── logo-oficial-light.png / logo-oficial-dark.png
    │   │   ├── logo-mark-light.png / logo-mark-dark.png
    │   │   ├── escritorio-real.jpg / edificio-gurupi.jpg
    │   │   ├── panorama-fachada-cinema.jpg
    │   │   ├── panorama-sala-pe-direito.jpg
    │   │   ├── panorama-cozinha-gourmet.jpg
    │   │   └── casa-*.jpg / residencia-*.jpg / obra-*.jpg / interiores-*.jpg
    │   └── videos/               # (Opcional) Pasta para futuros vídeos .mp4 (drone / tour)
    ├── app/
    │   ├── icon.png              # Favicon oficial
    │   ├── layout.tsx            # Fontes (Barlow Condensed, Plus Jakarta Sans, JetBrains Mono) + SEO
    │   ├── globals.css           # Tokens visuais, blueprint grid, cimento queimado, slider
    │   ├── page.tsx              # Home (Server Component carregando projetos do Turso)
    │   ├── projetos/[slug]/      # Página detalhada de cada projeto
    │   ├── admin/                # Painel administrativo e tela de login
    │   └── api/
    │       ├── health/           # Health check + status do banco
    │       ├── projects/         # GET/POST e [id] PATCH/DELETE
    │       ├── leads/            # GET/POST e [id] PATCH/DELETE
    │       └── admin/            # login, logout, me, password, users, users/[id], audit
    ├── components/
    │   ├── HomeExperience.tsx    # Orquestrador da jornada cinematográfica completa
    │   ├── ScrollChapterBar.tsx  # Barra de progresso superior + indicador de capítulos (GTA VI)
    │   ├── HeroCinema.tsx        # Abertura cinematográfica scroll-scrubbed (sticky)
    │   ├── PanoramaExplorer.tsx  # Tour interativo de ambientes com drag, zoom, auto-pan e hotspots
    │   ├── FacadesShowcase.tsx   # Capítulos scroll-parallax de fachadas + gatilho de lightbox
    │   ├── TeamSpotlight.tsx     # Dossiê estilo character-spotlight da equipe e responsáveis
    │   ├── CinematicLightbox.tsx # Modal fullscreen com pan + zoom 100%–300%
    │   ├── MaqueteStudio.tsx     # Estúdio 3D interativo (Three.js / R3F) + scene/
    │   ├── ProjectsSection.tsx   # Portfólio dinâmico ligado ao Turso
    │   ├── ServicesSection.tsx   # 5 serviços + linha do tempo construtiva em 5 etapas
    │   ├── FinancingSection.tsx  # Simulador Caixa (terreno + construção)
    │   ├── AboutReviewsSection.tsx # Galeria real do escritório + Responsável Técnico + Google Reviews + CTA direto
    │   ├── ContactSection.tsx    # Formulário de orçamento + WhatsApp + Mapa Gurupi
    │   └── Admin*.tsx            # Dashboard, Login, Usuários/RBAC e Auditoria SHA-256
    └── lib/
        ├── company.ts            # Dados institucionais, serviços, Google Review URL e reviews
        ├── showcase.ts           # MANIFESTO CENTRAL de mídia (panoramas, fachadas, equipe e vídeos)
        ├── db.ts                 # Conexão Turso/libSQL, criação automática de tabelas e seed
        ├── auth.ts               # Sessão HMAC-SHA256, scrypt, RBAC e validação de acesso
        ├── audit.ts              # Registro append-only, cadeia SHA-256 e verificação de integridade
        ├── validation.ts         # Schemas Zod de entrada das APIs
        └── types.ts              # Tipagens TypeScript compartilhadas
```

---

## 4. Como Rodar Localmente (Desenvolvimento)

Pré-requisitos: **Node.js 20+** (testado em `v24.22`) e **npm 10+**.

```bash
# 1. Clonar o repositório
git clone https://github.com/junior007x9/s-paulo-construtora.git
cd s-paulo-construtora/src

# 2. Instalar dependências
npm install

# 3. Criar arquivo de ambiente local
cp .env.example .env.local
```

Edite `src/.env.local` conforme sua necessidade:

```env
# Desenvolvimento 100% local (SQLite em arquivo) OU banco Turso remoto:
TURSO_DATABASE_URL="file:local.db"
TURSO_AUTH_TOKEN=""

# Chave mestra inicial do /admin (use uma senha forte)
ADMIN_PASSWORD="sua-chave-mestra-forte"

# Segredo criptográfico para assinatura de cookies (mínimo 32 caracteres aleatórios)
ADMIN_SESSION_SECRET="gere-um-segredo-com-openssl-rand-hex-32"
```

Gerando um segredo seguro no terminal:

```bash
openssl rand -hex 32
```

Iniciando o servidor:

```bash
# Servidor de desenvolvimento
npm run dev
# Acesse: http://localhost:3000  |  Painel: http://localhost:3000/admin

# Validação completa antes de publicar
npm run typecheck
npm run lint
npm run build
```

> **Nota:** Na primeira requisição, o sistema cria automaticamente as 4 tabelas (`projects`, `leads`, `admin_users`, `audit_logs`) e popula os projetos iniciais caso a tabela `projects` esteja vazia. Se preferir rodar o seed manualmente: `npm run db:seed`.

---

## 5. Banco de Dados Turso (libSQL)

### 5.1 Criando um banco novo no Turso (para repasse a outra conta)

```bash
# Instale a CLI do Turso e faça login na conta de destino
turso auth login

# Crie o banco na região São Paulo (menor latência para Teresina - PI)
turso db create s-paulo-construtora --group aws-sa-east-1

# Copie a URL libsql://...
turso db show s-paulo-construtora --url

# Gere o token de autenticação
turso db tokens create s-paulo-construtora
```

### 5.2 Esquema das Tabelas (`src/lib/db.ts`)

1. **`projects`** — Catálogo de projetos/obras exibidos na home e em `/projetos/[slug]`.
2. **`leads`** — Pedidos de orçamento e simulações Caixa recebidos pelo site (com `protocol` único `SP-YYYY-XXXX` e status `novo`, `em_contato`, `proposta_enviada`, `fechado`, `arquivado`).
3. **`admin_users`** — Contas individuais do painel administrativo (`id`, `name`, `email`, `role`, `password_hash`, `active`, `last_login_at`).
4. **`audit_logs`** — Trilha de auditoria append-only (`seq`, `actor_*`, `action`, `entity_*`, `before_json`, `after_json`, `ip_address`, `user_agent`, `prev_hash`, `entry_hash`).
5. **`uploaded_media`** — Fotos enviadas diretamente pelo painel `/admin` (`POST /api/admin/upload`) e servidas em `/api/media/[id]` com cache imutável.

### 5.3 Backup rápido do Turso

```bash
turso db shell s-paulo-construtora ".dump" > backup-spaulo-$(date +%Y%m%d).sql
```

---

## 6. Guia do Painel Administrativo, Senhas & Auditoria (`/admin`)

### 6.1 Fluxo recomendado ao entregar o acesso para a empresa

1. **Primeiro acesso (Proprietário):**
   - Acesse `/admin/login`, selecione a aba **Chave mestra** e entre com o valor de `ADMIN_PASSWORD`.
   - Vá na aba **Equipe & Acessos** e crie **sua conta pessoal de Proprietário (`owner`)** com e-mail e senha forte.
   - Faça logout e entre novamente usando **Usuário e senha**.
2. **Contas da equipe da construtora:**
   - Crie uma conta individual para cada pessoa que vai usar o sistema (ex.: comercial como `editor`, diretoria/engenheiro como `admin`). **Nunca compartilhe uma mesma senha entre pessoas diferentes**, pois a auditoria identifica cada ação pelo usuário logado.
   - Cada membro pode alterar a própria senha a qualquer momento pelo botão **Minha senha** no topo do painel.
3. **Como provar quem fez cada ação (Auditoria SHA-256):**
   - Na aba **Auditoria** (visível para `owner` e `admin`), filtre por ação, e-mail, IP ou hash.
   - Clique em **Ver detalhes** para comparar o JSON completo de **Antes** vs. **Depois** de qualquer alteração.
   - O selo **Cadeia íntegra (SHA-256)** recalcula toda a corrente criptográfica no servidor — qualquer edição ou exclusão direta no banco quebra o hash e acusa violação imediatamente.
   - Use **Exportar CSV** para salvar um comprovante datado das ações.
4. **Transferência definitiva de propriedade (Handoff):**
   - Crie a conta `owner` do novo responsável da construtora.
   - Peça que ele valide o login e, se desejar desativar a Chave Mestra de emergência, troque `ADMIN_PASSWORD` na Vercel por um valor conhecido apenas pelo novo proprietário (ou remova a variável após confirmar que existe pelo menos um `owner` ativo).
   - Rotacione `ADMIN_SESSION_SECRET` na Vercel para invalidar todas as sessões anteriores.

---

## 7. Como Trocar Fotos Futuras (Responsáveis, Novas Fachadas, Panoramas e Vídeos)

Toda a mídia editorial da vitrine cinematográfica fica centralizada em um único arquivo: **[`src/lib/showcase.ts`](./src/lib/showcase.ts)**.

### 7.1 Adicionar fotos reais dos Responsáveis / Equipe (`#equipe`)

1. Salve os retratos em alta resolução (recomendado formato retrato `4:5` ou `3:4`, `.jpg` ou `.webp`) na pasta:
   - `src/public/images/equipe/marcos-vinicius.jpg`
   - `src/public/images/equipe/diretoria.jpg` *(ou quantos perfis desejar)*
2. Abra `src/lib/showcase.ts`, localize `TEAM_LEADERS` e troque `photoUrl: null` pelo caminho do arquivo:
   ```ts
   photoUrl: "/images/equipe/marcos-vinicius.jpg",
   ```
3. Para adicionar mais responsáveis, basta duplicar um objeto em `TEAM_LEADERS`.

### 7.2 Adicionar novas Fachadas no capítulo scroll-parallax (`#fachadas`)

1. Salve a foto em `src/public/images/` (ex.: `fachada-nova-01.jpg`).
2. Em `src/lib/showcase.ts`, adicione ou edite um item no array `CINEMA_FACADES` (ajustando `isIllustrative: false` para fotos reais).
3. Para adicionar projetos completos com ficha técnica, filtro e página própria (`/projetos/[slug]`), você também pode cadastrar diretamente pelo painel **`/admin` → Projetos & Obras**.

### 7.3 Trocar fotos ou adicionar Vídeos `.mp4` no Hero e no Panorama Interativo (`#panorama`)

1. **Novos ambientes no Panorama Interativo:** salve uma foto wide/panorâmica em `src/public/images/` e adicione/edite em `PANORAMA_ENVIRONMENTS` no arquivo `src/lib/showcase.ts`, ajustando os `hotspots` (`x` e `y` em `%` de `0` a `100` e `zoom` de `1.6` a `2.8`).
2. **Vídeo arquitetônico / drone no Hero ou Panorama:** salve um arquivo `.mp4` leve (H.264, sem áudio, idealmente até `8–12 MB`) em `src/public/videos/hero.mp4` e preencha `videoUrl: "/videos/hero.mp4"` em `HERO_CINEMA_MEDIA` (ou em um ambiente de `PANORAMA_ENVIRONMENTS`).

---

## 8. Deploy na Vercel & Domínio Próprio

O deploy de produção é automático a cada `git push origin main`:

1. Na Vercel, importe o repositório `junior007x9/s-paulo-construtora` com **Root Directory = `src`**.
2. Configure em **Project Settings → Environment Variables** (Production & Preview):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
3. **Domínio próprio (ex.: `spauloconstrutora.com.br`):**
   - Adicione em **Vercel → Project Settings → Domains** e configure o registro `A` / `CNAME` no Registro.br (ou Cloudflare) conforme indicado pela Vercel.
   - Depois de ativar o domínio oficial, atualize também o campo **Website** no Google Business Profile e o link da bio do Instagram `@s.paulo_construtora`.

---

## 9. Checklist de Repasse / Entrega ao Cliente

- [ ] Confirmar CEP oficial (`64090-095` no Google Maps vs. `64090-096` na bio do Instagram) em `src/lib/company.ts`
- [ ] Substituir os retratos dos responsáveis em `src/public/images/equipe/` e `src/lib/showcase.ts`
- [ ] Inserir novas fachadas reais em `src/lib/showcase.ts` e/ou cadastrar obras reais no `/admin`
- [ ] Criar conta `owner` definitiva do cliente no `/admin`, rotacionar `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET` na Vercel
- [ ] Transferir repositório GitHub, projeto Vercel e banco Turso (ou criar conta própria seguindo as seções 5 e 8)
- [ ] Conectar domínio próprio e cadastrar o site no Google Meu Negócio + bio do Instagram
