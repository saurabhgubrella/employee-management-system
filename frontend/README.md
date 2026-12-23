# Employee Management System frontend

The frontend uses React, Vite, TypeScript, SCSS Modules, React Router, Axios,
TanStack Query, Redux Toolkit, React Hook Form, Zod, Vitest, and React Testing
Library.

## Project structure

The application uses shared infrastructure under `src/app`. The login page
submits to `/api/auth/login`, keeps the returned token for the current browser
session, and attaches it to API requests. Registration loads departments from
`/api/departments` and submits to `/api/auth/register`. Its controlled inputs
read from Redux form state and dispatch an update action on change.
The profile page loads the signed-in employee from `/api/auth/me` when opened
from the header avatar.
Admin and employee destinations remain placeholders while their screens are
designed.

## Routes

- Public: `/login`, `/register`
- Admin: `/admin/dashboard`, `/admin/employees`, `/admin/employees/:id`,
  `/admin/departments`
- Employee: `/employee/dashboard`, `/employee/profile`,
  `/employee/change-password`

## Design conventions

- Components use PascalCase and have one primary responsibility.
- Hooks use camelCase and begin with `use`.
- Types and interfaces use PascalCase.
- Constants use UPPER_SNAKE_CASE.
- SCSS Modules use `ComponentName.module.scss`.
- Backend communication belongs in feature API modules, not components.

## Requirements

- Node.js 18+ (20+ recommended)
- npm

## Run locally

From this directory:

```sh
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. Start the Spring Boot
backend separately; requests to `/api` are proxied to `http://localhost:8080`
during development.

## Other commands

```sh
npm run typecheck
npm run build
npm run preview
```
