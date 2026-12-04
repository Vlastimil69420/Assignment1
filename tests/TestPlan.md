# Test Plan: Laptop Manager

## What is being tested

Every page of the app and the API routes each page uses:

| Page | URL | API routes used |
|---|---|---|
| Home | `/` | none (text comes from Redis) |
| Products list | `/products` | `/api/getAll` |
| Add product | `/addProduct` | `/api/addProduct` |
| Single product | `/product?id=...` | `/api/getProduct`, `/api/deleteProduct` |
| Update product | `/updateProduct?id=...` | `/api/getProduct`, `/api/updateProduct` |
| Admin (stats) | `/admin` | `/api/getAll` |

## Approach

- Unit tests are written with Jest and stored in the `tests` folder, one test file per page.
- Each test uses `fetch()` to call a page or API route on the running app (`http://localhost:3000`), then uses `expect()` to check the status code and the content that comes back.
- The pages that load their data in the browser (Add, Single product, Update, Admin) are tested in two parts: the page itself must load with its fields and buttons, and the API route behind it is called with the same values the form would send.
- The tests are defined by an AI model (Claude) using this plan and a context file that describes the app.
- Any product a test adds uses the brand `TestBrand` and is deleted again at the end of the same test, so the database always keeps the original 10 laptops (4 Dell, 4 Lenovo, 2 Acer).

## Tests for each page

### Home (`home.test.ts`)
- The page loads (status 200).
- The app name "Laptop Manager" is shown.
- The welcome text is shown.
- The note "Text loaded from the Redis cache" is shown, which proves the text came from Redis.

### Products list (`products.test.ts`)
- The page loads (status 200) and shows "All laptops".
- Laptops from the database are shown, for example "XPS 13", "ThinkPad X1 Carbon" and "Aspire 5".
- `/api/getAll` returns a list where every product has a brand, model, price and description.

### Add product (`addProduct.test.ts`)
- The page exists (status 200) and has the Brand, Model, Price and Description fields and the "Add product" button.
- Data can be put into all four fields and submitted: `/api/addProduct` returns 201 with the same values.
- The new product exists in the database afterwards (`/api/getProduct` finds it).
- Different input strings are sent (see the table below) and each one is accepted or rejected as expected.

### Single product (`product.test.ts`)
- The page exists (status 200).
- `/api/getProduct` returns the right product for a real id.
- A missing id returns 400 and an id that does not exist returns 404.
- Deleting a product works: `/api/deleteProduct` returns 200 and the product can no longer be found (404).
- Deleting an id that does not exist returns 404.

### Update product (`updateProduct.test.ts`)
- The page exists (status 200) and has the four fields and the "Save changes" button.
- Valid new values are saved: `/api/updateProduct` returns 200 and `/api/getProduct` shows the new values.
- Invalid values are rejected with 400 and the product keeps its old values.
- A missing id returns 400 and an id that does not exist returns 404.

### Admin (`admin.test.ts`)
- The page exists (status 200) and shows "Admin".
- The data behind both graphs is correct: `/api/getAll` has 4 Dell, 4 Lenovo and 2 Acer laptops.

## Different input strings

Used on the Add and Update tests:

| Input | Example | Expected |
|---|---|---|
| Normal values | Dell, XPS 13, 1299, text | Accepted |
| Empty field | brand is "" | Rejected (400) |
| Only spaces | model is "   " | Rejected (400) |
| Very short | model is "X" | Accepted |
| Longest allowed | brand with 50 characters | Accepted |
| Too long | brand 51, model 101, description 1001 characters | Rejected (400) |
| Numbers in a text field | model is "12345" | Accepted |
| Text in the price | price is "abc" | Rejected (400) |
| Price 0 or negative | 0, -5 | Rejected (400) |
| Price too high | 100001 | Rejected (400) |
| Decimal price | 999.99 | Accepted |
| Wildcards | `*`, `%`, `?` | Accepted and saved exactly |
| Strange characters | `<script>alert(1)</script>`, `&=#`, quotes, `Café`, emoji | Accepted and saved exactly |
| SQL-like text | `'; DROP TABLE products;--` | Accepted and saved as plain text |

## How to run the tests

1. Start PocketBase: `./pocketbase serve`
2. Start the app in a second terminal: `npm run dev`
3. Run the tests in a third terminal: `npm test`

A test passes when every `expect()` in it is true.
