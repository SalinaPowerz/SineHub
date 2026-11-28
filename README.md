# SineHub - Cinema Reservation Backend

ITEC 116 Final Project (Systems Integration Backend Prototype). A REST API for a cinema: browse movies and showtimes, reserve seats, pre-order snacks, and leave reviews. Admins ("cinema workers") manage the catalogue, schedule and snack inventory.

**Stack:** NestJS 12 · TypeORM · MySQL/MariaDB · JWT (passport-jwt) · bcrypt · class-validator · Postman

## Features
- JWT login, bcrypt password hashing, email verification (mock email), role-based access (`customer` / `admin`)
- 6 CRUD modules (Users, Movies, Showtimes, Reservations, Reviews, Snackbar Items) + `reservation_snacks` junction, 38 endpoints
- Server-calculated totals, seat capacity and seat-label checks, snack stock handling (transactional)
- Global validation, uniform response/error format, pagination and filters

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in (generate `JWT_SECRET` with the command in the file).
3. Create the database:
   - **Fresh install:** import `database/sinehub.sql` (phpMyAdmin > Import).
   - **Already have the old tables:** run `database/01_migration_v2.sql` once.
4. `npm run start:dev` - API at `http://localhost:3000/api/v1`
5. Demo admin: `test@sinehub.local` (Role `admin`). Promote any account with `database/02_make_admin.sql`.

## Postman
Import `postman/SineHub.postman_collection.json`, open the collection's **Variables** tab and set `adminPassword`, then run folders `00` to `08` in order with the Collection Runner. Tokens and IDs are stored automatically.

## Project structure
```
src/
  auth/            login, register, verify-email, JwtStrategy, guards
  users/ movies/ showtimes/ reservations/ reviews/ snackbar-items/
     each: controller -> service -> TypeORM repository, entities/, dto/
  common/          response interceptor, exception filter, decorators, utils
database/          sinehub.sql, 01_migration_v2.sql, 02_make_admin.sql
postman/           collection
docs/ENDPOINTS.md full endpoint table
```

## Security notes
Passwords are bcrypt-hashed and `PasswordHash` is never selected by queries. The JWT secret comes only from `.env`. Roles are re-read from the DB on every request. Customers can only access their own reservations, reviews and profile. `.env` is git-ignored.

## Not implemented (future work)
Multi-factor authentication, real email delivery (SMTP), payment processing.
