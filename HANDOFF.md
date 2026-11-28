# HANDOFF - for any AI/developer continuing this project

**Project:** SineHub (ITEC 116 final). NestJS 12 + TypeORM + MySQL, JWT. Student: building for course grading.
**Source of truth for requirements:** `Sinehub_info.docx` (endpoint spec, ERD, security design) + `Issues.txt` review.

## Status: code, SQL, Postman, README, endpoint table = DONE (not compiled/run by the AI: no node_modules/network there)
First thing to do: `npm install && npm run build`; fix any TypeScript errors, then `npm run start:dev` and run the Postman collection.

## Design decisions already made
- API prefix `/api/v1`, camelCase JSON (entities keep PascalCase DB columns; `ResponseInterceptor` camelizes output; DTOs are camelCase).
- Response wrapper `{success,statusCode,message,data,meta?}`; errors `{success:false,statusCode,message,errors[]}`; DELETE -> 204.
- `PasswordHash` and `VerificationToken` are `select:false` (needs `addSelect` in login).
- Roles: `users.Role` (`customer`|`admin`), `@Roles('admin')` + `RolesGuard`; role is re-read from DB in `JwtStrategy.validate`.
- totalAmount is computed server-side. Reservation create is one transaction with pessimistic locks (showtime + snack rows).
- Email verification is mocked (token logged + returned when NODE_ENV != production).
- synchronize is false; schema changes go in `database/*.sql`.

## Known caveats / possible follow-ups
1. Unverified: TypeORM 1.x / Nest 12 API differences (lock option, `findOneByOrFail`, `increment`). Adjust if the build complains.
2. `PATCH /showtimes` can lower `capacity` below already-booked seats (no check).
3. The student's `Sinehub_info.docx` still needs editing (see list below) and the final PDF must be written.
4. Admin password for Postman: set `adminPassword` variable (the seed keeps the student's original hashes).

## Remaining deliverables checklist
- [ ] Final PDF documentation: cover (GitHub + video links), system analysis, architecture, ERD (now incl. reservation_snacks, Role, Capacity), API design (`docs/ENDPOINTS.md`), auth/security, implementation, testing with Postman screenshots, conclusion, references
- [ ] Doc cleanup: `/api/v2` typos in rows 4, 12, 16 -> `/api/v1`; row 9 status 206 -> 200; "RESERVATION" label on Review data dictionary; empty sections 4.1-4.5; stray `[cite: n]` and ``` marks; card 9 request/response name mismatch; add auth endpoints to the table; mark MFA as future work
- [ ] Export final `.sql` from phpMyAdmin after testing (or use `database/sinehub.sql`)
- [ ] Record video (5-10 min) incl. Controller -> Service -> Repository trace
- [ ] Push to GitHub (public or add instructor), `.env` NOT committed

## Suggested commits (each its own commit)
1. `Fix JWT secret loading with registerAsync and ConfigService`
2. `Hide PasswordHash and VerificationToken from queries`
3. `Add Role column, RolesGuard and admin-only routes`
4. `Add ownership checks; take userId from the token`
5. `Add /api/v1 prefix, camelCase DTOs, response wrapper and error filter`
6. `Calculate reservation total server-side with seat capacity checks`
7. `Add seat selection, snack pre-orders and booking history`
8. `Add email verification endpoint`
9. `Add pagination, filters and GET /movies/:id/reviews`
10. `Add unique review constraint and duplicate checks`
11. `Add SQL export, migration, Postman collection`
12. `Add README, .env.example and remove broken default specs`
