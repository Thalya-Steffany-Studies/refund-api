# Refund Request API

API REST em Node.js, Express e MongoDB para solicitações de reembolso.

## Requisitos

- Node.js 18 ou superior
- MongoDB acessível pela URI configurada

## Configuração

Copie `.env.example` para `.env` e ajuste `MONGODB_URI`, `PORT` e `DEFAULT_USER_ID`.
`DEFAULT_USER_ID` precisa ser um ObjectId válido. As categorias iniciais são criadas automaticamente ao iniciar o servidor.

```sh
npm install
npm start
```

## Rotas

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/api/refunds` | Lista solicitações do usuário padrão com `expense_name`, `category_name` e `price`. |
| GET | `/api/refunds/summary` | Retorna `total_count` e `total_amount`. |
| GET | `/api/categories` | Lista IDs e nomes das categorias. |
| POST | `/api/refunds` | Cria solicitação com `expense_name`, `category_id` e `price`. |
| DELETE | `/api/refunds/:id` | Exclui uma solicitação pertencente ao usuário padrão. |

Exemplo do corpo do POST:

```json
{
  "expense_name": "Almoço com cliente",
  "category_id": "ID retornado por GET /api/categories",
  "price": 48.5
}
```

`price` deve ser um número não negativo. Campos obrigatórios ausentes e IDs inválidos retornam HTTP 400; categoria ou reembolso inexistente retorna HTTP 404.
