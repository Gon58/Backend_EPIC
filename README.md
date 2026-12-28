# Backend EPIC

Guia e exemplo base para criar uma API com Node.js, Express e TypeScript.

Este repositório pode ser usado como ponto de partida para a criação de outros backends.

## Tecnologias

- Node.js
- TypeScript
- Express
- `tsx` para executar TypeScript e observar alterações durante o desenvolvimento

> `tsx` substitui a combinação `ts-node` + `nodemon`. A opção antiga continua a funcionar em alguns cenários, mas `tsx` é mais simples de configurar e mantém melhor compatibilidade com versões recentes do Node.js e do TypeScript.

## Pré-requisitos

Instalar:

- [Node.js](https://nodejs.org/) (versão 20 ou superior recomendada)
- npm, normalmente instalado com o Node.js
- Git

Verificar a instalação:

```bash
node --version
npm --version
```

## Criar um backend novo do zero

Execute os seguintes comandos numa pasta vazia.

### 1. Criar o projeto Node.js

```bash
npm init -y
```

Este comando cria o `package.json`, onde ficam registados os scripts e as dependências.

### 2. Instalar TypeScript

```bash
npm install typescript --save-dev
npm install @types/node --save-dev
```

O TypeScript e os tipos do Node.js são dependências de desenvolvimento.

### 3. Criar a configuração do TypeScript

```bash
npx tsc --init
```

O ficheiro `tsconfig.json` é criado nesta etapa. Uma configuração mínima recomendada é:

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "target": "esnext",
    "strict": true,
    "skipLibCheck": true
  }
}
```

### 4. Instalar Express

```bash
npm install express
npm install @types/express --save-dev
npm install cors helmet
npm install @types/cors --save-dev
```

### 5. Instalar `tsx`

```bash
npm install tsx --save-dev
```

`tsx` permite executar ficheiros `.ts` diretamente e inclui um modo de observação para reiniciar a aplicação quando o código muda.

### 6. Criar a pasta e o ficheiro de entrada

```bash
mkdir src
```

Criar `src/index.ts` com o seguinte conteúdo:

```typescript
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

const app = express()
const port = 3000
const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(helmet())
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (_req, res) => {
  res.send('Working')
})

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'backend'
  })
})

app.listen(port, () => {
  console.log(`App running at http://localhost:${port}`)
})
```

Definir `CORS_ORIGINS` no `.env` com a origem do frontend. Para permitir várias origens, separá-las por vírgulas. O CORS permite que navegadores autorizados leiam respostas da API; não substitui autenticação.

### 7. Configurar ES Modules

Adicionar a propriedade seguinte ao `package.json`:

```json
{
  "type": "module"
}
```

### 8. Configurar os scripts

No `package.json`, dentro de `scripts`, adicionar:

```json
{
  "scripts": {
    "start": "tsx src/index.ts",
    "dev": "tsx watch src/index.ts",
    "typecheck": "tsc --noEmit"
  }
}
```

- `npm start` executa a aplicação uma vez.
- `npm run dev` executa a aplicação e reinicia-a automaticamente após alterações.
- `npm run typecheck` verifica os tipos sem gerar ficheiros JavaScript.

### 9. Instalar e configurar o Prisma 7

Instalar o Prisma CLI, o Prisma Client, o adaptador PostgreSQL, os tipos do PostgreSQL e o `dotenv`:

```bash
npm install -D prisma@7 @types/pg
npm install @prisma/client@7 @prisma/adapter-pg pg dotenv
```

### 10. Inicializar o Prisma

```bash
npx prisma init --datasource-provider postgresql
```

### 11. Configurar o Prisma e as variáveis de ambiente

No `prisma.config.ts`, carregar o `.env` com `import "dotenv/config"` e obter a URL com `env("DATABASE_URL")` de `prisma/config`. No `schema.prisma`, manter o provider PostgreSQL no datasource; no Prisma 7, o URL da base de dados fica no ficheiro de configuração do Prisma.

Definir `DATABASE_URL`, `JWT_SECRET` e `CORS_ORIGINS` no `.env`, por exemplo:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
CORS_ORIGINS="http://localhost:5173"
```

`CORS_ORIGINS` pode conter várias origens separadas por vírgulas. O `.env` deve permanecer fora do Git.

### 12. Definir os modelos e relações

Definir as tabelas, campos, enums e relações em `prisma/schema.prisma`.

### 13. Criar a migração e gerar o Prisma Client

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 14. Executar o projeto

```bash
npm run dev
```

Abrir `http://localhost:3001` no navegador.

## Estrutura recomendada

À medida que o projeto cresce, pode-se usar uma estrutura semelhante a esta:

```text
Backend_EPIC/
├── src/
│   ├── index.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── controllers.ts
│   │   │   ├── routes.ts
│   │   │   └── validation.ts
│   │   ├── users/
│   │   ├── accounts/
│   │   ├── categories/
│   │   └── transactions/
│   └── shared/
│       ├── database/
│       ├── middlewares/
│       ├── utils/
│       └── validation/
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

Cada módulo agrupa os seus controladores, rotas e schemas de validação. A pasta `shared` contém código reutilizado entre módulos, como middlewares, utilitários e acesso à base de dados.

## Comandos disponíveis

| Comando | Função |
| --- | --- |
| `npm install` | Instala as dependências |
| `npm start` | Executa a aplicação |
| `npm run dev` | Executa em desenvolvimento com hot reload |
| `npm run typecheck` | Verifica erros de TypeScript |
