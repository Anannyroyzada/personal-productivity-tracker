# Personal Productivity Tracker

A full-stack task tracker with JWT authentication, a strict 3-tier Spring Boot backend, and a React SPA frontend styled with a black & yellow Material Design 3 theme.

## Features

- Register / login with stateless JWT authentication
- Create, edit, toggle, filter, and delete tasks (per-user isolation)
- Priority (low / medium / high), due dates, completion state
- Material Design 3 UI with Material Symbols and Roboto
- Consistent JSON error responses via a global exception handler

## Stack

**Backend:** Java 17, Spring Boot 3.2, Spring Security, Spring Data JPA, Hibernate, MySQL, JJWT
**Frontend:** React 19, React Router, Axios, Vite

## Project structure

```
backend/
  src/main/java/com/ppt/tracker/
    controller/   # HTTP layer
    service/      # business rules + transactions
    repository/   # persistence (Spring Data JPA)
    model/        # JPA entities
    dto/          # API request/response objects
    security/     # JWT filter, JwtUtil, SecurityConfig
    exception/    # typed exceptions + global handler
  src/main/resources/
    application.yml      # MySQL (default)
    application-h2.yml    # in-memory H2 (local/testing)

personal-productivity-tracker-frontend/
  src/
    components/   # Login, Register, TaskList, TaskForm
    context/      # AuthContext
    services/     # axios API client
    App.jsx, App.css
```

## Running locally

### Backend

The app reads secrets from the environment — no credentials are committed.

Required:
- `JWT_SECRET` — at least 32 bytes
- `DB_USERNAME`, `DB_PASSWORD` — for the default MySQL profile

Optional:
- `DB_URL` — defaults to `jdbc:mysql://localhost:3306/ppt_tracker`

Create a local profile from the tracked example (the real file is git-ignored):

```bash
cp backend/src/main/resources/application-local.yml.example backend/src/main/resources/application-local.yml
# then edit application-local.yml with your values
```

MySQL (default, port 8080):

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Or export variables directly:

```bash
JWT_SECRET="..." DB_USERNAME="..." DB_PASSWORD="..." mvn spring-boot:run
```

In-memory H2 profile (no MySQL needed, still requires a JWT secret):

```bash
JWT_SECRET="..." mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

Override the port with `SERVER_PORT`, e.g. `SERVER_PORT=8082`.

### Frontend

```bash
cd personal-productivity-tracker-frontend
npm install
npm run dev
```

The API base defaults to `http://localhost:8080/api`. To point at another backend port:

```bash
VITE_API_BASE_URL=http://localhost:8082/api npm run dev
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Authenticate, returns JWT |
| GET | `/api/tasks` | List tasks (`?priority=HIGH&completed=false`) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/{id}` | Get task |
| PUT | `/api/tasks/{id}` | Update task |
| PATCH | `/api/tasks/{id}/toggle` | Toggle completion |
| DELETE | `/api/tasks/{id}` | Delete task |

Protected routes require `Authorization: Bearer <token>`.

## Configuration notes

- No credentials or secrets are committed. `application.yml` uses environment placeholders (`JWT_SECRET`, `DB_USERNAME`, `DB_PASSWORD`), and local overrides live in `application-local.yml`, which is git-ignored.
- `CORS_ALLOWED_ORIGINS` (comma-separated) controls which frontend origins may call the API; it defaults to the common Vite ports (5173, 3000, 3010) on `localhost` and `127.0.0.1`.
- `ddl-auto=update` is used for development. Use a migration tool (Flyway/Liquibase) in production.
