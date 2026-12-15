# S.Paulo Construtora — Site Institucional 3D & Sistema

- **Status:** `em-andamento`
- **Criado em:** `2026-12-15`
- **Tipo:** Site web 3D + sistema próprio (Next.js 15, React Three Fiber / Three.js, Tailwind CSS v4, Framer Motion, Turso/libSQL)
- **Alvo:**
  - **S.Paulo Construtora** — Teresina - PI (`Av. Mirtes Melão, Nº 6667 - Gurupi, 64090-095`)
  - Google Maps: https://share.google/IKCn6gPAo80utSAq1
  - Instagram: https://www.instagram.com/s.paulo_construtora?evlk=bmtjMTBtZ2U4ajYw
- **Autorização / origem:** Projeto de demonstração comercial / portfólio usando apenas dados públicos da empresa; imagens em `src/public/images/` são renders arquitetônicos ilustrativos prontos para substituição pelos arquivos originais do cliente via `/admin`.

## Objetivo

Apresentar à **S.Paulo Construtora** (que ainda não possui website no Google nem link na bio do Instagram) um site institucional dinâmico com **maquete 3D interativa** (fases *Projeto → Estrutura → Entrega*, corte explodido e 3 modelos residenciais) aliado a um **sistema próprio conectado ao Turso** (captura de orçamentos + painel `/admin` com CRUD de projetos e gestão de leads), pronto para publicar via **GitHub + Vercel**.

## Materiais coletados

- Pesquisa completa: [notas/pesquisa-empresa.md](./notas/pesquisa-empresa.md)
- Prints de referência: capturados da sessão de pesquisa e resumidos em [notas/pesquisa-empresa.md](./notas/pesquisa-empresa.md)

## Pontos para confirmar com o cliente antes de publicar

- **CEP:** Google Maps informa `64090-095`; bio do Instagram informa `64090096`.
- **Fotos reais:** substituir os renders ilustrativos pelas fotos/renders oficiais em alta resolução via `/admin`.
- **Depoimentos:** revisar os cards de avaliações (3 avaliadores no Google compartilham o sobrenome *Paulo*).
- **Domínio / e-mail comercial:** cadastrar quando definido.

## Próximos passos

- [x] Coletar dados reais da empresa no Google Maps e Instagram
- [x] Fechar escopo (site 3D + orçamento no Turso + painel admin)
- [ ] Configurar e implementar Next.js + Three.js/R3F + Turso em `src/`
- [ ] Validar build, TypeScript, lint, API/banco e visual no navegador
# s-paulo-construtora
