# Projeto-APIs-CRUD

API REST em Node.js + Express + MongoDB para gerenciar **veículos** (garagem) e
**usuários**, com autenticação JWT, senhas em bcrypt e níveis de acesso
(admin / comum).

---

## Stack

- Node.js 22 (ES Modules)
- Express 4
- MongoDB (driver oficial `mongodb`)
- `jsonwebtoken` + `bcryptjs`
- `dotenv` + `cors`

---

## Como rodar

```bash
npm install
cp .env.exemple .env   # preencha as variáveis
npm run dev            # ou: npm start
```

A API sobe em `http://localhost:3000` (ou na porta definida em `PORT`).

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `MONGODB_URI` | String de conexão do MongoDB, com usuário e senha |
| `MONGODB_DB` | Nome do banco (padrão: `projeto_4info3`) |
| `JWT_SECRET` | Segredo usado para assinar os tokens |
| `PORT` | Porta HTTP (padrão: `3000`) |

---

## Criar o primeiro administrador

`POST /usuarios` exige um admin autenticado. Para o primeiro acesso, grave o
admin direto no banco:

```bash
node scripts/criar-admin.mjs --email admin@4info3.com --senha admin123 --nome Administrador
```

O script lê `MONGODB_URI` do `.env` e cria ou redefine o usuário admin com a
senha em bcrypt.

---

## Endpoints

### Autenticação

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/login` | público | Retorna `{ token, mensagem }` |

O token carrega `id`, `email` e `admin`, e expira em 1 hora.

### Garagem (veículos)

| Método | Rota | Acesso |
|---|---|---|
| GET | `/garagem` | autenticado |
| GET | `/garagem/:id` | autenticado |
| POST | `/garagem` | autenticado |
| PUT | `/garagem/:id` | autenticado |
| DELETE | `/garagem/:id` | autenticado |

Corpo do `POST`/`PUT`: `{ "carro": { "marca": "...", "modelo": "..." } }`.
Os campos são livres (documento Mongo): `marca`, `modelo`, `ano`, `placa`,
`cor`, `preco`, `observacoes` são os usados pelo front.

### Usuários

| Método | Rota | Acesso |
|---|---|---|
| GET | `/usuarios` | admin |
| GET | `/usuarios/:id` | o próprio usuário ou admin |
| POST | `/usuarios` | admin |
| PUT | `/usuarios/:id` | o próprio usuário ou admin |
| PATCH | `/usuarios/desativar/:id` | o próprio usuário ou admin |
| PATCH | `/usuarios/ativar/:id` | admin |
| DELETE | `/usuarios/:id` | admin |

Corpo do `POST`: `{ "usuario": { "usuario": "Nome", "email": "...", "senha": "...", "admin": false } }`.
No `PUT`, só são aceitos `usuario`, `email` e `senha`; admin também pode alterar
`admin` e `ativo`. A senha enviada no `PUT` é gravada com hash.

As respostas de `GET /usuarios` e `GET /usuarios/:id` **não** incluem o campo
`senha`: o hash só é lido internamente no login e nas alterações.

---

## Estrutura

```
.
├── server.js           # bootstrap do Express, CORS e rotas
├── routes/             # definição das rotas
├── controller/         # regras de negócio e respostas HTTP
├── db/                 # acesso ao MongoDB
├── middlewares/auth.js # JWT, autorização de admin e verificação de id
└── scripts/            # utilitários (criar admin)
```

---

## Notas

- Respostas de erro da API são mensagens em português, às vezes como string
  JSON — o front trata os dois formatos.
- `GET /garagem` e `GET /usuarios` devolvem `404` quando a coleção está vazia.
- CORS liberado para todas as origens (`app.use(cors())`), adequado ao ambiente
  acadêmico. Em produção, restrinja as origens.
