# TearWeb

Site da TearWeb: apresenta projetos, serviços e preços, e recebe pedidos de orçamento pelo WhatsApp ou pelo formulário.

## Estrutura

- `frontend/`: site em Astro com Tailwind CSS. Só o formulário de contato usa React.
- `backend/`: API Express em TypeScript que envia os pedidos por e-mail (Resend).
- `docker-compose.yml`: PostgreSQL, API e site (Nginx), na rede externa `caddy_global_net`. A API ainda não usa o banco.

Onde mexer no conteúdo:

| O quê | Arquivo |
| :--- | :--- |
| Número do WhatsApp | `frontend/src/lib/contato.ts` |
| Serviços e preços | `frontend/src/lib/servicos.ts` |
| Equipe | `frontend/src/components/Equipe.astro` |
| Projetos | `frontend/src/components/Projetos.astro` e imagens em `frontend/public/projetos/` |

## Rodar localmente

Requer Node.js 20 ou superior.

```bash
cd backend && npm install && cd ../frontend && npm install && cd ..
npm run dev:backend    # http://localhost:3001
npm run dev:frontend   # http://localhost:4321
```

No desenvolvimento, crie `frontend/.env` com `PUBLIC_API_URL=http://localhost:3001` para o formulário encontrar a API.

## Variáveis de ambiente

Copie `.env.example` para `.env` na raiz (Docker) ou `backend/.env.example` para `backend/.env` (desenvolvimento).

| Variável | Uso |
| :--- | :--- |
| `RESEND_API_KEY` | Chave do Resend. Sem ela o formulário responde 503 |
| `DESTINO_EMAIL` | E-mail que recebe os pedidos. Também obrigatório |
| `ALLOWED_ORIGINS` | Origens aceitas, separadas por vírgula |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Banco no Docker |

## API

- `GET /health`: verificação de funcionamento.
- `POST /api/contato`: recebe `nome`, `email` e `projeto` (obrigatórios), `telefone` e `tipo` (opcionais). Aceita 5 envios por IP a cada 15 minutos.

## Licença

Projeto privado da TearWeb. Todos os direitos reservados.
