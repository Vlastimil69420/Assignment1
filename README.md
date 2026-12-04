# Laptop Manager

Assignment 1 for Rich Web Applications. A product management app made with Next.js and PocketBase. You can add, view, update and delete laptops.

## What you need

- Node.js and npm
- PocketBase (put the `pocketbase` file in the project root, it is not in Git)
- A free Redis Cloud database
- Docker Desktop (only for the Nginx rate limiter)

## Setup

1. Install the packages:
   ```
   npm install
   ```
2. Make a file called `.env.local` in the project root:
   ```
   POCKETBASE_URL=http://127.0.0.1:8090
   POCKETBASE_SUPERUSER_EMAIL=sample@test.com
   POCKETBASE_SUPERUSER_PASSWORD=12345678
   REDIS_URL=redis://default:PASSWORD@HOST:PORT
   ```
3. Create the PocketBase admin user (only the first time):
   ```
   ./pocketbase superuser create sample@test.com 12345678
   ```

## Running the app

Use two terminals.

1. Start PocketBase. The first time, it creates the `products` collection from the `pb_migrations` folder.
   ```
   ./pocketbase serve
   ```
2. Start the app:
   ```
   npm run dev
   ```
3. Open http://localhost:3000

The PocketBase admin page is at http://127.0.0.1:8090/_/

On a new computer the database is empty, so add the laptops on the Add page.

## Pages

| Page | URL |
|---|---|
| Home (text comes from Redis) | `/` |
| All products | `/products` |
| Add a product | `/addProduct` |
| One product | `/product?id=...` |
| Update a product | `/updateProduct?id=...` |
| Admin (bar and line graphs) | `/admin` |

## Running the tests

Keep PocketBase and the app running, then in a third terminal:
```
npm test
```
The tests are in the `tests` folder. The test plan is in `tests/TestPlan.md`.

## Nginx rate limiter

Keep the app running, then:
```
cd nginx
docker build -t my-nginx .
docker run --rm -p 7070:80 my-nginx
```
Open http://localhost:7070. If you refresh too fast you get `429 Too Many Requests`.
