# SineHub API - endpoint reference (base URL `http://localhost:3000/api/v1`)

Access: **PUBLIC** = no token · **AUTH** = any logged-in user (own data unless admin) · **ADMIN** = role `admin`.
Success body: `{ "success": true, "statusCode": 200, "message": "OK", "data": ..., "meta": { page, limit, total, totalPages } }`
Error body: `{ "success": false, "statusCode": 409, "message": "conflict", "errors": ["Movie exists"] }`
Lists accept `?page=1&limit=20` (limit max 100).

| # | Method | Endpoint | Description | Success | Errors | Access |
|---|--------|----------|-------------|---------|--------|--------|
| 1 | POST | /auth/register | Register + get JWT | 201 | 400, 409 | PUBLIC |
| 2 | POST | /auth/login | Login, returns JWT + user (with role) | 200 | 400, 401 | PUBLIC |
| 3 | POST | /auth/verify-email | Verify email with token | 200 | 400 | PUBLIC |
| 4 | GET | /auth/profile | Current user | 200 | 401 | AUTH |
| 5 | GET | /movies | List movies (`genre`) | 200 | 400 | PUBLIC |
| 6 | GET | /movies/:id | One movie | 200 | 404 | PUBLIC |
| 7 | POST | /movies | Add movie | 201 | 400, 401, 403, 409 | ADMIN |
| 8 | PATCH | /movies/:id | Update movie | 200 | 400, 401, 403, 404, 409 | ADMIN |
| 9 | DELETE | /movies/:id | Remove movie | 204 | 401, 403, 404 | ADMIN |
| 10 | GET | /movies/:movieId/reviews | Reviews + `meta.averageScore` | 200 | 404 | PUBLIC |
| 11 | GET | /users | List users | 200 | 401, 403 | ADMIN |
| 12 | POST | /users | Create (register) user | 201 | 400, 409 | PUBLIC |
| 13 | GET | /users/:id | One user | 200 | 401, 403, 404 | AUTH (self/admin) |
| 14 | PATCH | /users/:id | Update user (`role`, `isVerified` admin only) | 200 | 400, 401, 403, 404, 409 | AUTH (self/admin) |
| 15 | DELETE | /users/:id | Delete user | 204 | 401, 403, 404 | AUTH (self/admin) |
| 16 | GET | /users/:userId/reservations | Booking history | 200 | 401, 403 | AUTH (self/admin) |
| 17 | GET | /showtimes | List (`movieId`, `date=YYYY-MM-DD`), includes `availableSeats` | 200 | 400 | PUBLIC |
| 18 | GET | /showtimes/:id | One showtime | 200 | 404 | PUBLIC |
| 19 | GET | /showtimes/:id/seats | Capacity, taken seat labels, free seats | 200 | 404 | PUBLIC |
| 20 | POST | /showtimes | Schedule showtime | 201 | 400, 401, 403, 404 | ADMIN |
| 21 | PATCH | /showtimes/:id | Update price/time/screen/capacity | 200 | 400, 401, 403, 404 | ADMIN |
| 22 | DELETE | /showtimes/:id | Delete showtime | 204 | 401, 403, 404 | ADMIN |
| 23 | GET | /snackbar-items | List (`category`, `inStock=true`) | 200 | 400 | PUBLIC |
| 24 | GET | /snackbar-items/:id | One item | 200 | 404 | PUBLIC |
| 25 | POST | /snackbar-items | Add item | 201 | 400, 401, 403 | ADMIN |
| 26 | PATCH | /snackbar-items/:id | Update price/stock | 200 | 400, 401, 403, 404 | ADMIN |
| 27 | DELETE | /snackbar-items/:id | Delete item | 204 | 401, 403, 404 | ADMIN |
| 28 | POST | /reservations | Reserve seats (+ optional `seatNumbers`, `snacks`); total is server-calculated | 201 | 400, 401, 403, 404, 409 | AUTH |
| 29 | GET | /reservations | Own reservations (admin: all; `userId`, `showtimeId`, `status`) | 200 | 401 | AUTH |
| 30 | GET | /reservations/:id | One reservation | 200 | 401, 403, 404 | AUTH (owner/admin) |
| 31 | PATCH | /reservations/:id | Change status (customers: cancel only) | 200 | 401, 403, 404, 409 | AUTH (owner/admin) |
| 32 | DELETE | /reservations/:id | Delete reservation | 204 | 401, 403, 404 | AUTH (owner/admin) |
| 33 | GET | /reviews | List (`movieId`, `userId`) | 200 | 400 | PUBLIC |
| 34 | GET | /reviews/:id | One review | 200 | 404 | PUBLIC |
| 35 | POST | /reviews | Review a movie (reviewer = token user) | 201 | 400, 401, 404, 409 | AUTH |
| 36 | PATCH | /reviews/:id | Edit review | 200 | 400, 401, 403, 404 | AUTH (owner/admin) |
| 37 | DELETE | /reviews/:id | Delete review | 204 | 401, 403, 404 | AUTH (owner/admin) |
| 38 | GET | / | Health check | 200 | - | PUBLIC |

## Request bodies (camelCase)
- **register / POST /users**: `{ firstName, lastName, email, password (8-72 chars) }`
- **login**: `{ email, password }`
- **movie**: `{ title, synopsis, durationMinutes, genre, releaseDate }`
- **showtime**: `{ movieId, screenName, showtimeDateTime, ticketPrice, capacity? }`
- **snackbar item**: `{ itemName, category, price, stockQuantity? }`
- **reservation**: `{ showtimeId, numberOfSeats, userId? (admin only), seatNumbers?: ["A1","A2"], snacks?: [{ itemId, quantity }] }`
- **reservation update**: `{ reservationStatus: "confirmed" | "cancelled" | "pending" }`
- **review**: `{ movieId, score (1-5), comment? }`
