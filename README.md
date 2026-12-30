# Portfólio Moderno Full-Stack – Zaqueu

Portfólio profissional em **Next.js (App Router + TypeScript)** pronto para deploy na **Vercel**, com **Painel Administrativo (`/admin`)**, banco de dados **Neon Serverless Postgres**, importação de repositórios **públicos e privados do GitHub** (expondo apenas o link do site publicado, resumo e resultados) e **Bot de Atendimento interativo** que direciona o visitante para o **WhatsApp**.

## ✨ Principais Recursos

### Portfólio Público (`/`)
- **Design moderno 100% full-width**: Layout fluido de ponta a ponta (sem moldura lateral), Hero Dark Studio ou Light Editorial com cor de destaque personalizável, Navbar glassmorphism fixa, Métricas, Serviços, Stack Tecnológico, Showcase de Projetos, Trajetória/Experiência, Depoimentos, Blocos Personalizados, FAQ em acordeão e Rodapé full-width.
- **Showcase de Projetos Dinâmico**: Carrega os projetos publicados diretamente do **Neon Postgres** (com fallback inicial para ModaSaaS e Fit Way Academia caso o banco ainda não esteja conectado), com filtro automático por categoria, capa opcional ou ícone, tags de stack, bloco de **Resultados** e botão principal **Ver Projeto Online**.
- **Privacidade garantida**: Projetos originados de repositórios privados do GitHub **nunca** têm a URL do código exposta no portfólio público — apenas o link do resultado online, resumo, tags e resultados.
- **Bot de Atendimento → WhatsApp**: Em vez de formulário de email, o visitante conversa com um assistente guiado (Nome → Tipo de projeto → Detalhes → Prazo → Faixa de investimento) que gera um resumo pronto e abre o WhatsApp (`wa.me`) já preenchido.

### Painel Administrativo CMS (`/admin` e `/admin/login`)
- **Autenticação segura**: Login por email e senha validados no servidor com cookie `HttpOnly`, `Secure` (em produção), `SameSite=Lax` assinado via JWT (`jose`).
- **Integração Server-Side com GitHub**: Lista seus repositórios **públicos e privados** usando `GITHUB_TOKEN` (que nunca é enviado ao navegador), com busca, filtros (Todos / Não importados / Privados / Públicos) e preenchimento automático ao selecionar um repositório.
- **Gestão completa de projetos**: Criar projeto manual ou importar do GitHub, informar o **link do site publicado**, escrever resumo comercial e resultados, escolher imagem de capa ou ícone, publicar/ocultar com um clique, reordenar e excluir — com `revalidatePath('/')` imediato.
- **Personalização completa do site (CMS no Neon `site_settings`)**:
  - **Hero & Aparência**: alternar entre Hero *Dark Studio* e *Light Editorial*, escolher cor de destaque, editar textos, destaques, foto, logo e redes sociais.
  - **Seções & Blocos Adicionáveis**: ligar/desligar qualquer seção do portfólio e adicionar **Blocos Personalizados** extras (claro, escuro ou cor de destaque) com CTA.
  - **Conteúdo dinâmico**: adicionar/editar/remover Métricas, Serviços, Tecnologias do Stack, Trajetória/Experiência, Depoimentos, Perguntas Frequentes (FAQ) e opções/mensagens do **Bot WhatsApp**.

## 🧰 Tecnologias Utilizadas

- **Next.js 15 (App Router)** + **React 19** + **TypeScript**
- **Neon Serverless Postgres** (`@neondatabase/serverless`) — *scale-to-zero* sem pausa definitiva por inatividade
- **Autenticação JWT** (`jose`) com cookie `HttpOnly`
- **GitHub REST API** (consulta server-side de repositórios públicos e privados)
- **Google Fonts (`Inter`)** via `next/font/google` e **Remix Icon 4.5.0**
- **Deploy**: Vercel

## 📁 Estrutura do Projeto

```text
meu-portfolio/
├── app/
│   ├── layout.tsx                        # Layout global, fonte Inter e Metadata/SEO
│   ├── globals.css                       # Estilos responsivos (portfólio + bot + admin)
│   ├── page.tsx                          # Portfólio público
│   ├── admin/
│   │   ├── login/page.tsx                # Tela de login do Admin
│   │   └── page.tsx                      # Dashboard Admin (protegido por sessão)
│   └── api/admin/
│       ├── login/route.ts                # POST login / GET status de sessão
│       ├── logout/route.ts               # POST logout
│       ├── github/repos/route.ts         # GET repos públicos/privados do GitHub
│       └── projects/
│           ├── route.ts                  # GET todos os projetos / POST criar ou seed
│           └── [id]/route.ts             # PATCH editar/reordenar / DELETE excluir
├── components/
│   ├── portfolio/                        # Navbar, Hero, Metrics, About, Skills, ProjectsShowcase, Testimonials, WhatsAppBot, FloatingChatButton, Footer
│   └── admin/                            # AdminLoginForm, AdminDashboard, ProjectFormModal, GitHubRepoPicker
├── lib/
│   ├── db.ts                             # Cliente Neon Postgres + criação automática da tabela
│   ├── auth.ts                           # Verificação de credenciais e sessão JWT HttpOnly
│   ├── projects.ts                       # CRUD tipado + sanitização pública + fallback inicial
│   └── types.ts                          # Tipos TypeScript
├── db/
│   └── schema.sql                        # DDL da tabela projects + seed inicial opcional
├── public/imgs/                          # Imagens do portfólio
├── .env.example                          # Modelo de variáveis de ambiente
└── README.md
```

## 🚀 Configuração Passo a Passo

### 1. Instalar dependências e criar `.env.local`

```bash
npm install
cp .env.example .env.local
```

### 2. Criar o banco no Neon Postgres

1. Acesse [neon.tech](https://neon.tech) e crie um projeto gratuito.
2. Copie a **Connection String** (com `?sslmode=require`) e cole em `DATABASE_URL` no `.env.local`.
3. *(Opcional)* Execute o conteúdo de `db/schema.sql` no SQL Editor do Neon para criar a tabela `projects` e já inserir ModaSaaS e Fit Way. A aplicação também cria a tabela automaticamente na primeira conexão e oferece um botão no `/admin` para carregar os 2 projetos iniciais.

### 3. Configurar o Login do Admin

No `.env.local` (e na Vercel), defina:
- `ADMIN_EMAIL`: seu email de acesso ao `/admin`
- `ADMIN_PASSWORD`: sua senha (ou use `ADMIN_PASSWORD_HASH` gerado via `scrypt`, conforme o exemplo em `.env.example`)
- `SESSION_SECRET`: gere uma chave aleatória forte com:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

### 4. Configurar o Token do GitHub (para listar repositórios públicos e privados)

1. No GitHub, acesse **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Em **Repository access**, escolha **All repositories** (ou selecione os repositórios que deseja gerenciar).
3. Em **Repository permissions**, conceda apenas **Metadata: Read-only** (obrigatório) e **Contents: Read-only** (se quiser ler metadados extras).
4. Copie o token para `GITHUB_TOKEN` no `.env.local` (e na Vercel) e mantenha `GITHUB_USERNAME="ZAQU3O"`.

### 5. Rodar localmente

```bash
npm run dev
```

- Portfólio público: `http://localhost:3000`
- Login do Admin: `http://localhost:3000/admin/login`
- Painel Admin: `http://localhost:3000/admin`

## ☁️ Deploy na Vercel

1. Conecte o repositório `ZAQU3O/meu-portfolio` na [Vercel](https://vercel.com).
2. Adicione todas as variáveis do `.env.example` em **Settings → Environment Variables** (`DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` ou `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_USERNAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`).
3. Faça o deploy — a Vercel detecta Next.js automaticamente.

## 🧪 Scripts Disponíveis

```bash
npm run dev        # Servidor de desenvolvimento
npm run typecheck  # Checagem TypeScript (tsc --noEmit)
npm run build      # Build de produção
npm run start      # Executa o build de produção
```

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
