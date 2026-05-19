# Instagram Auto-Poster AI

App web para automatizar posts de vídeo no Instagram com IA gerando legendas e hashtags automaticamente.

## Funcionalidades

- 📂 Integração com Google Drive para buscar vídeos
- 🤖 IA (Groq) gera legendas e hashtags automaticamente
- 📅 Sistema de agendamento de posts
- 📊 Dashboard para gerenciar vídeos e posts agendados

## Tech Stack

- **Frontend**: Next.js 15 + React + Tailwind CSS
- **Backend**: API Routes do Next.js
- **Hospedagem**: Vercel
- **IA**: Groq API (gratuito)
- **Database**: Supabase (PostgreSQL)
- **APIs**: Google Drive API, Instagram Graph API

## Configuração

### 1. Clone o projeto

```bash
git clone https://github.com/seu-usuario/instagram-auto-poster.git
cd instagram-auto-poster
```

### 2. Configure as variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

### 3. Configure o Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto
3. Ative a **Google Drive API**
4. Configure OAuth 2.0:
   - Tipo de aplicação: Web
   - URIs de redirect: `http://localhost:3000/api/auth/callback`
5. Crie as credenciais (OAuth Client ID)
6. Copie o Client ID e Client Secret para `.env.local`

### 4. Configure o Meta for Developers (Instagram)

1. Acesse [Meta for Developers](https://developers.facebook.com/)
2. Crie um novo app (tipo: Outro → Negócio)
3. Adicione o produto **Instagram Graph API**
4. Configure OAuth:
   - URI de callback: `http://localhost:3000/api/auth/callback`
   - Site URL: `http://localhost:3000`
5. Obtenha o App ID, App Secret e Access Token
6. Copie para `.env.local`

### 5. Configure o Groq (IA)

1. Acesse [Groq](https://groq.com/)
2. Crie uma conta gratuita
3. Copie a API Key para `.env.local`

### 6. Configure o Supabase (Database)

1. Acesse [Supabase](https://supabase.com/)
2. Crie um novo projeto
3. Execute o SQL em `supabase-schema.sql` no SQL Editor
4. Copie a URL e Anon Key para `.env.local`

### 7. Execute localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:3000

## Deploy na Vercel

```bash
npm i -g vercel
vercel
```

Configure as variáveis de ambiente no dashboard da Vercel.

## Uso

1. Faça login com sua conta Google
2. Selecione um vídeo do seu Google Drive
3. A IA gerará automaticamente legenda e hashtags
4. Edite se necessário
5. Escolha a data e hora do post
6. Agende o post

## Estrutura do Projeto

```
src/
├── app/
│   ├── page.tsx              # Página inicial (login)
│   ├── dashboard/           # Dashboard principal
│   └── api/
│       ├── auth/           # Autenticação Google
│       ├── videos/         # Listar vídeos do Drive
│       ├── caption/       # Gerar legendas com IA
│       └── schedule/       # Agendar posts
├── lib/
│   ├── google.ts            # Google Drive API
│   ├── instagram.ts        # Instagram Graph API
│   ├── groq.ts             # Groq API (legendas)
│   └── supabase.ts         # Supabase client
```

## Licença

MIT