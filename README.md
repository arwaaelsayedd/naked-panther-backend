# Naked Panther: backend

The API of Naked Panther, an online store for men's and women's clothes.
Built with Node.js, Express 5, MongoDB (Mongoose), JWT, Joi and Multer.

The website is in [naked-panther-frontend](https://github.com/arwaaelsayedd/naked-panther-frontend).

## Run it

You need Node.js 22.22.3 or newer, or 24.15 or newer, and MongoDB installed.

```
npm install
copy .env.example .env
npm run local
```

(On Mac or Linux, use `cp` instead of `copy`.) The API runs on http://localhost:3000/api/v1

Change `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before you put it online.

| Command | What it does |
| --- | --- |
| `npm run local` | **Starts everything for the backend in one terminal:** database, sample data and API. |
| `npm run db` | Starts only the local database. Keep its terminal open. |
| `npm run seed` | Adds the admin, categories, products, questions and pages that are missing. Safe to run again. |
| `npm run seed:fresh` | **Deletes everything, users and orders too**, then seeds. Does not run in production. |

## Other ways to get a database

Orders use MongoDB **transactions**. A normal local MongoDB does not support them, so choose one way:

**A. `npm run db` (easiest, if MongoDB is already on your computer).** First run `npm install` in `backend`. Then run `npm run db` there in its own terminal and keep it open. It starts a separate MongoDB on port 27018, only for this project. Your other databases are not touched, and you do not need administrator rights.

**B. MongoDB Atlas (online).** Make a free cluster on mongodb.com/atlas, add your IP address under Network Access, and copy the connection string.

**C. Docker.** Run `docker compose up -d` in this folder and wait about 10 seconds. Use port 27017 in `MONGO_URI`.

**D. Change the MongoDB you already have.** Use port 27017 in `MONGO_URI`. Open PowerShell **as administrator** and run these lines one time. Change `9.0` to your version. If `mongosh` is not found, write its full path.

```powershell
$cfg='C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg'
Copy-Item $cfg "$cfg.backup"
Add-Content $cfg "`r`nreplication:`r`n  replSetName: rs0"
Restart-Service MongoDB
mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'127.0.0.1:27017'}]})"
```

Your old databases stay. To undo it, put `mongod.cfg.backup` back and restart MongoDB.

## Putting it online

1. Set `NODE_ENV=production`, a new `JWT_SECRET`, `CORS_ORIGINS` with your website address, and `TRUST_PROXY=1` if the API is behind one proxy.
2. Keep the `uploads` folder on a permanent disk. Some free hosts delete files on every restart.

## The API

Answers look like `{ message, data }`. Errors look like `{ status, message, error, details? }`.
"User" means you send `Authorization: Bearer <token>`. "Admin" means the same, with an admin account.

| Method and path | Who | What |
| --- | --- | --- |
| POST `/auth/signup`, `/auth/login` | All | Returns `{ token, user }` |
| GET `/auth/me` | User | My account |
| GET, POST `/users/me/addresses` | User | My addresses |
| PATCH, DELETE `/users/me/addresses/:id` | User | Change or delete one |
| PATCH `/users/me/addresses/:id/default` | User | Make it the default |
| GET, POST `/users`, DELETE `/users/:id` | Admin | Users |
| GET `/categories`, `/categories/:slug`, `/subcategories` | All | Admin can add `?all=true` to see hidden ones |
| POST, PATCH `/:id`, DELETE `/:id` on both | Admin | Form data, with `image` |
| GET `/products` | All | `category, subCategory, season, newArrival, bestSeller, search, sort, page, limit` |
| GET `/products/:slug`, `/products/:slug/related` | All | One product, and up to 4 like it |
| POST `/products`, PATCH, DELETE `/products/:id` | Admin | Form data, with `image` |
| POST `/cart/preview` | All | Checks a guest cart. Saves nothing |
| GET, POST, DELETE `/cart` | User | Show, add `{ product, qty }`, empty |
| PATCH, DELETE `/cart/:productId` | User | Change the number, or remove |
| POST `/cart/accept-prices`, `/cart/merge` | User | Accept new prices, add a guest cart |
| POST `/orders` | User | `{ addressId }`. Makes an order from the cart |
| GET `/orders/me`, PATCH `/orders/me/:id/cancel` | User | My orders, cancel while pending |
| GET `/orders`, PATCH `/orders/:id/status` | Admin | All orders, change status |
| GET `/testimonials/product/:productId` | All | Accepted reviews |
| POST `/testimonials` | User | `{ product, rank, message }` |
| GET `/testimonials`, PATCH `/:id/status`, DELETE `/:id` | Admin | Check reviews |
| POST `/messages` | All | Contact form |
| GET `/messages`, GET `/:id`, PATCH `/:id/seen`, DELETE `/:id` | Admin | Read messages |
| GET `/faqs` | All | Questions |
| POST `/faqs`, PATCH, DELETE `/faqs/:id` | Admin | Change questions |
| GET `/pages/:slug` | All | `terms-and-conditions`, `privacy`, `copyrights` |
| GET `/pages`, PUT, DELETE `/pages/:slug` | Admin | Change pages |
| GET `/home`, `/about`, `/settings` | All | Website content |
| PUT `/home`, `/about`, `/settings` | Admin | Change it |
| GET `/dashboard/overview` | Admin | Waiting orders, reviews and messages |
| GET `/dashboard/sales?from=2026-12-01&to=2026-12-31&compare=true` | Admin | Sales report |
