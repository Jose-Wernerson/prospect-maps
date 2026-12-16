# 📍 Prospect Maps

CRM de leads do Google Maps — HTML/CSS/JS puro + Supabase + Vercel.

---

## Setup

### 1. Supabase — banco e acesso

1. Rode `supabase/schema.sql` no SQL Editor.
2. Crie o usuário em **Authentication → Users → Add user** (e-mail e senha, com "Auto Confirm User").
3. Autorize esse usuário no CRM:

```sql
insert into public.crm_members (user_id)
select id from auth.users where email = 'seu@email.com';
```

Só quem está em `crm_members` lê ou altera os leads.

### 2. Configura as credenciais

Em `index.html`, substitua:

```js
window.ENV = {
  SUPABASE_URL: 'https://xxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5c...'
};
```

Pegue esses valores em: **Supabase → Project Settings → API**

### 3. Deploy na Vercel

```bash
# Instala CLI da Vercel (opcional)
npm i -g vercel

# Na pasta do projeto
vercel
```

Ou arraste a pasta para vercel.com.

---

## Uso

| Ação | Como |
|---|---|
| Importar leads | ⬆ Importar CSV → seleciona arquivo do scraper |
| Novo lead manual | + Novo Lead |
| Avançar status | Clica no badge colorido na tabela |
| Abrir WhatsApp | 💬 na linha do lead |
| Exportar filtrados | ⬇ Exportar |

---

## Estrutura

```
prospect-maps/
├── index.html        # HTML principal + modais
├── css/style.css     # Dark theme
├── js/
│   ├── app.js        # Init Supabase + boot
│   ├── auth.js       # Login / logout
│   ├── leads.js      # CRUD Supabase
│   ├── ui.js         # Render tabela, filtros, modais
│   ├── dashboard.js  # KPI cards
│   └── templates.js  # Templates WhatsApp por nicho
├── supabase/schema.sql  # Tabelas + RLS
├── vercel.json
└── .gitignore
```
