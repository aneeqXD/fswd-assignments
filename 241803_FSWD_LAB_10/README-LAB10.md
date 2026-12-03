# Lab 10 — GadgetHub with PostgreSQL

This folder contains the GadgetHub store and its NestJS request-pipeline API with local PostgreSQL persistence.

## Start the API

1. Install PostgreSQL and create a local database named `gadgethub`.
2. In `Ecommerce Store with Models, Controllers and Services/nest-api`, copy `.env.example` to `.env` and set your local PostgreSQL password in `DATABASE_URL`.
3. Run `npm install`, then `npm run start:dev`.

The API listens at `http://localhost:3000`. It creates the `pipeline_requests` table on startup. `POST /api/pipeline/demo` stores valid demo requests; send `X-Lab-Token: lab9-demo` and JSON such as `{ "name": "Aneeq", "message": "Hello pipeline" }`.
