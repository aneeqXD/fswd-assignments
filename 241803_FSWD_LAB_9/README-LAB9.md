# Lab 9 — GadgetHub + NestJS Request Pipeline

This project carries forward the Lab 8 GadgetHub store (models, services, controllers, cart, accounts, reviews, and checkout) and adds a NestJS API that demonstrates the HTTP request pipeline.

## Run the NestJS API

Open a terminal in `Ecommerce Store with Models, Controllers and Services/nest-api` and run:

```bash
npm install
npm run start:dev
```

The API listens at `http://localhost:3000`. Open `pipeline.html` from the GadgetHub project and submit the form. The API supports:

- `GET /api/pipeline/health` — health check and middleware request ID.
- `POST /api/pipeline/demo` — demo request. Send JSON `{ "name": "Aneeq", "message": "Hello pipeline" }` and header `X-Lab-Token: lab9-demo`.

The POST route demonstrates request ID middleware, a token guard, response timing interceptor, DTO validation pipe, controller, service, and global exception filter. Try changing the token to see the guard error, or submit invalid fields to see validation errors formatted by the filter.

## Pipeline order

`Request → Middleware → Guards → Interceptors (before) → Pipes → Controller → Service → Interceptors (after) → Response`

When an uncaught error occurs, NestJS sends it through the exception filter. The API is an educational pipeline demo and does not replace the Lab 8 browser storage used by the store pages.
