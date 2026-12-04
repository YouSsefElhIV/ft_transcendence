*This project has been created as part of the 42 curriculum by yel-haya and zaissi.*

# 2Chess

## 📖 Table of Contents

- [Description](#-description)
- [Team Information](#-team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules](#modules)
- [Individual Contributions](#individual-contributions)
- [Instructions](#instructions)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Security](#-security)
- [Resources](#resources)
- [License](#-license)

---

## 🎯 Description

**2Chess** is a full-stack online chess platform built for the 42 `ft_transcendence` curriculum.

The goal of the project is to deliver a responsive, real-time chess web application where players can register, authenticate securely, matchmake across standard time controls, play live games with move validation and premoves, spectate matches, chat with friends and opponents, and track their ratings and match history.

### Key Features

- **Authentication & Security:** Email/password registration and verification, JWT access/refresh tokens stored in HTTP-only cookies, Google and 42 Intra OAuth2 login, email-based two-factor OTP authentication, and password recovery.
- **Real-Time Chess & Matchmaking:** Live Bullet, Blitz, and Rapid matches over WebSockets/STOMP with Elo-based matchmaking, legal move validation, premoves, sound/promotion customization, and live spectating.
- **Profiles, Stats & Leaderboard:** Editable profiles, match history, rating progression charts, win/loss/draw stats, and leaderboard rankings.
- **Social & Moderation:** Friend requests, friend/game chat, real-time notifications, and an admin dashboard for user management, suspension, and banning.

---

## 👥 Team Information

| Login | Name | Role(s) | Responsibilities |
| :--- | :--- | :--- | :--- |
| `yel-haya` | Youssef El Hayany | Project Manager (PM), Technical Lead, Full-Stack Developer | Project coordination and task planning; authentication flow (registration, JWT cookies, Google & 42 Intra OAuth2, 2FA OTP, password recovery); player profile backend/frontend, settings, leaderboard, footer, and admin dashboard. |
| `zaissi` | Zakaria Aissi | Product Owner (PO), Technical Lead, Full-Stack Developer | Product scope and gameplay requirements; WebSocket/STOMP real-time infrastructure, Elo matchmaking, chess board gameplay (Bullet, Blitz, Rapid, move validation, premoves, spectator mode, game settings), notifications, friends system, and chat. |

---

## Project Management

We organized development around core `ft_transcendence` milestones, feature dependencies, and peer-evaluation readiness:

- **Task Distribution:** Work was split by vertical and functional ownership—`yel-haya` focused on identity, security, profiles, leaderboards, and administration, while `zaissi` focused on real-time gameplay, matchmaking, social features, and notifications—with shared integration checkpoints.
- **Meetings & Coordination:** We held weekly syncs to review progress, resolve integration bottlenecks (such as auth cookies over WebSockets and API contracts), and prioritize rubric essentials.
- **Project Management Tools:**
  - **Trello:** Board tracking for tasks, feature status, and development milestones.
  - **GitHub:** Version control, branches, commits, and repository documentation (`README.md`).
  - **Lucidchart:** Entity-Relationship Diagram (ERD) and database modeling.
- **Communication Channels:**
  - **Discord:** Day-to-day technical discussions, debugging coordination, and quick syncs.

---

## Technical Stack

### Frontend

- **React:** Chosen to build a dynamic, component-based user interface. Its reusable components and state-driven rendering make it suitable for managing the different pages and interactive features of the application.
- **JavaScript (JSX):** Used as the primary frontend programming language, with JSX allowing us to describe UI components using a syntax similar to HTML.
- **Tailwind CSS:** Chosen for its utility-first approach, allowing us to build consistent, responsive interfaces and customize the application's design without maintaining large amounts of custom CSS.
- **Recharts:** Used to visualize player statistics and rating progression. It provides customizable chart components that integrate naturally with React.
- **Lucide React:** Chosen for its lightweight, consistent icon library and straightforward integration with React components.
- **Axios:** Used to handle HTTP communication between the frontend and backend, including API requests, response handling, and cookie-based authentication.
- **Zustand:** Chosen for its lightweight and straightforward state management. It allows us to share and manage application state across components without unnecessary complexity.
- **Chess.js:** Used to handle chess rules and move validation on the frontend, including legal moves, check detection, and game-state analysis.
- **STOMP:** Used as the messaging protocol over WebSockets to enable real-time communication between the frontend and backend, supporting gameplay, chat, and notifications.

### Backend

- **Java:** Chosen as the primary backend programming language because of its object-oriented approach, strong type system, mature ecosystem, and extensive support for building maintainable applications.
- **Spring Boot:** Chosen to simplify backend development by providing an opinionated framework for building REST APIs, configuring application components, and integrating security, database access, and other services.
- **Spring Security:** Used to implement authentication and authorization, secure application endpoints, manage user roles, and protect access to restricted resources.
- **Spring Data JPA and Hibernate:** Used for object-relational mapping (ORM) and database operations. They allow us to work with Java entities and relationships instead of manually handling SQL for every database operation.
- **Flyway:** Used to manage database schema migrations through version-controlled SQL scripts, ensuring consistent and reproducible database changes across environments.
- **Spring Data Redis:** Used to integrate Redis with the backend for temporary data storage, token management, OTP verification, and other time-sensitive operations.
- **Spring OAuth2 Client:** Used to integrate external authentication providers, allowing users to authenticate through Google and 42 Intra.
- **JWT (JSON Web Tokens):** Used to implement stateless authentication, allowing the backend to validate authenticated requests using signed tokens without maintaining traditional server-side HTTP sessions.
- **REST API:** Used as the communication interface between the frontend and backend, providing structured endpoints for application operations and data exchange.
- **Message Broker:** Used with Spring WebSocket and STOMP to manage real-time message delivery between connected users, supporting multiplayer games, chat, and notifications.
- **Chesslib:** Used on the backend to handle chess rules and validate moves, providing an additional layer of game validation and ensuring that game operations follow the rules of chess.
- **Redisson:** Used as a Java client for Redis, providing higher-level abstractions and convenient access to Redis features. It simplifies working with Redis data structures and distributed synchronization mechanisms from the backend.

### Database, Infrastructure & Justification

- **PostgreSQL:** Chosen as the primary relational database for structured, interconnected entities (users, profiles, ratings, games, moves, friendships, and moderation state) where relational integrity and transactions are essential.
- **Redis:** Chosen as an in-memory store with TTL support for short-lived OTP codes, token handling, and low-latency temporary state.
- **Docker, Docker Compose & Nginx:** Containerizes services for reproducible local and evaluation runs, with Nginx acting as the reverse proxy and HTTPS entry point (`https://localhost:4343`).
- **Why Spring Boot + React + PostgreSQL:** Both team members had strong Java/object-oriented backgrounds and wanted a structured enterprise-grade backend paired with a fast, modular React frontend and strict relational consistency in PostgreSQL.

---

## Architecture

**2Chess** uses a containerized multi-service setup with **Nginx** routing traffic to the **React** frontend and **Spring Boot** backend, backed by **PostgreSQL**, **Redis**, and external **OAuth2** providers.

```text
                 ┌────────────────────┐
                 │    React Client    │
                 └─────────┬──────────┘
                           │
                     HTTP / REST / WS
                           │
                 ┌─────────▼──────────┐
                 │      Nginx         │
                 │ Reverse Proxy      │
                 └─────────┬──────────┘
                           │
                 ┌─────────▼──────────┐
                 │   Spring Boot      │
                 │    Backend API     │
                 └─────────┬──────────┘
                           │
             ┌─────────────┼─────────────┐
             │             │             │
       ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
       │PostgreSQL │ │   Redis   │ │  OAuth2   │
       │           │ │           │ │ Providers │
       └───────────┘ └───────────┘ └───────────┘
```

---

## Database Schema

Schema migrations are managed with **Flyway** in **PostgreSQL**, while **Redis** handles ephemeral data (such as OTP verification codes and token lifecycles).

![Database Schema ERD](screenshots/db-schema.png)

### Core Tables & Relationships

The schema is defined in `back_end/src/main/resources/db/migration/V1__init.sql`.

- **`users`**: Account identity and security (`user_id`, `username` UNIQUE, `email` UNIQUE, `password` [bcrypt hash, nullable for OAuth accounts], `oauth_provider` [`2CHESS` / `google` / `intra`], `image`, `two_fa`, `roles` [`USER` / `ADMIN`]).
- **`account_status`** (1:1 with `users`): Account state (`is_setup`, `is_banned`, `suspend_time`).
- **`player`** (1:1 with `users`): Public profile data (`bio`, `joining_date`, `username_last_update`).
- **`elo`** (N:1 with `player`): One rating per mode (`rating_type` [`bullet` / `blitz` / `rapid`], `rating_value`). Wins, losses and draws are computed from `games`, not stored.
- **`game_setting`** (1:1 with `player`): Board preferences (`auto_queen`, `pre_move`, `sound_effect`, `legal_move`, `animation`, `theme` 1–5).
- **`games`**: Matches (`white_id` / `black_id` FK → `users`, `white_elo`, `black_elo`, `game_type`, `status` [`WAITING` / `PLAYING` / `FINISHED`], `result`, `reason`, `message`, `initial_time`, `increment`, remaining clocks, Elo expectation fields).
- **`moves`** (N:1 with `games`): Ordered moves (`move_number`, `move_from`, `move_to`, `san`, `uci`, `fen`, clocks, captured pieces, `player_id`).
- **`friends`**: Friend relationships between two users (`sender_id`, `reciever_id`, `status` [`pending` / `friends` / `block`], `who_block`, `update_at`).
- **`chat`**: Messages for friend, game and spectator chats (`type` [`friends` / `game` / `spectators`], `room_id`, `sender_id`, `receiver_id`, `message`, `time`).
- **`notifications`**: Per-player notifications (`player_id`, `type`, `message`, `sender`, `is_read`, `time`).
- **`tokens`**: Refresh-token registry used for rotation and revocation (`jti`, `user_id`, `revoked`, `created_at`, `expires_at`).

---

## Features List

### Authentication & Account Management
- **Registration & Email Verification (`yel-haya`):** Account sign-up with email verification workflow.
- **Login, Logout, JWT Cookies & Password Recovery (`yel-haya`):** Stateless token authentication with HTTP-only cookies and password reset support.
- **Google & 42 Intra OAuth2 (`yel-haya`):** Third-party sign-in and account linking via Google and 42 Intra.
- **Two-Factor Authentication / OTP (`yel-haya`):** Optional email-based OTP verification step upon login.
- **Account Suspension & Ban Management (`yel-haya`):** Enforcement of account bans, suspensions, and role access rules.

### Chess Gameplay & Matchmaking
- **Live Online Chess (`zaissi`):** Real-time matches across Bullet, Blitz, and Rapid modes with move validation, game state updates, and premoves.
- **Matchmaking & Spectator Mode (`zaissi`):** Queue pairing based on game mode and rating window, plus live game spectating over WebSockets.
- **Game Settings & Match History (`zaissi` & `yel-haya`):** Gameplay preferences (premoves, sound, auto-promotion) paired with game records and Elo updates.

### Player Profiles & Social Features
- **Player Profiles, Stats & Leaderboard (`yel-haya` & `zaissi`):** Customizable profile details, mode ratings, win/loss/draw stats, rating progression charts, and ranked leaderboard views.
- **Friends, Chat & Notifications (`zaissi`):** Add/remove friends, accept/decline requests, exchange chat messages, and receive real-time notifications.

### Administration
- **Admin Dashboard & Moderation (`yel-haya`):** Administrative view to search, sort and inspect users, update their ratings, grant or revoke the `ADMIN` role, and suspend, ban, or delete accounts.

---

## Modules

Point calculation: **Major = 2 points**, **Minor = 1 point**.
Current total across implemented modules: **22 points** (`7 Major × 2 = 14` + `8 Minor × 1 = 8`).
Modules marked *(Bonus)* are the ones we count beyond the 14 required points (`15` core + `7` bonus). Per Chapter VII of the subject, at most 5 bonus points can be counted.

| # | Module | Type | Category | Points | Contributor(s) |
| :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | Use a framework for both frontend and backend | Major | Web | 2 | `yel-haya`, `zaissi` |
| 2 | Real-time features using WebSockets | Major | Web | 2 | `zaissi`, `yel-haya` |
| 3 | Allow users to interact with other users | Major | Web | 2 | `zaissi`, `yel-haya` |
| 4 | Use an ORM for the database | Minor | Web | 1 | `yel-haya`, `zaissi` |
| 5 | Notification system | Minor | Web (Bonus) | 1 | `zaissi` |
| 6 | Custom design and reusable components | Minor | Web | 1 | `yel-haya`, `zaissi` |
| 7 | Advanced search functionality | Minor | Web (Bonus) | 1 | `yel-haya`, `zaissi` |
| 8 | Standard user management and authentication | Major | User Management | 2 | `yel-haya`, `zaissi` |
| 9 | OAuth 2.0 authentication | Minor | User Management (Bonus) | 1 | `yel-haya` |
| 10 | Advanced permissions system | Major | User Management | 2 | `yel-haya` |
| 11 | Two-Factor Authentication (2FA) | Minor | User Management | 1 | `yel-haya` |
| 12 | Implement a web-based game | Major | Gaming & UX | 2 | `zaissi` |
| 13 | Remote players | Major | Gaming & UX (Bonus) | 2 | `zaissi` |
| 14 | Game customization options | Minor | Gaming & UX (Bonus) | 1 | `zaissi` |
| 15 | Spectator mode | Minor | Gaming & UX (Bonus) | 1 | `zaissi` |

### Module Details & Implementation

1. **Framework for Frontend and Backend (Major — 2 pts):** Built with **React** on the frontend and **Spring Boot** on the backend. Chosen for component modularity, ecosystem maturity, and structured REST/WebSocket support.
2. **Real-Time Features via WebSockets (Major — 2 pts):** Implemented using Spring WebSocket with the **STOMP** subprotocol to push live moves, game events, chat messages, and notifications. Because browsers restrict custom headers on WebSocket handshake requests, session authentication was routed via HTTP-only cookies and bound to a STOMP `Principal` on the backend.
3. **User Interaction (Major — 2 pts):** Combines user profiles and match history (`yel-haya`) with friend request management, friend removal, and real-time chat (`zaissi`).
4. **ORM for the Database (Minor — 1 pt):** Implemented with **Spring Data JPA / Hibernate** and **Flyway** migrations over **PostgreSQL**, mapping domain entities (`@Entity`, `@Table`, `@Id`, `@ManyToOne`) and managing schema versions cleanly.
5. **Notification System (Minor — 1 pt):** Delivers real-time notifications for social, game, and account/moderation events (`zaissi`).
6. **Custom Design & Reusable Components (Minor — 1 pt):** Designed in Figma and built as shared UI components across pages to keep styling, typography, and layout consistent.
7. **Advanced Search Functionality (Minor — 1 pt):** Adds filtering, sorting (ascending/descending by fields such as name or date), and pagination to handle larger datasets smoothly.
8. **Standard User Management & Authentication (Major — 2 pts):** Supports registration, login/logout, password recovery, profile updates (username, bio, avatar), public profile views, and friend actions.
9. **OAuth 2.0 Authentication (Minor — 1 pt):** Integrates **Google** and **42 Intra** sign-in via Spring OAuth2 Client (`yel-haya`). Google followed standard OIDC conventions, whereas 42 Intra required custom handling since it does not use OIDC.
10. **Advanced Permissions System (Major — 2 pts):** Enforces `USER` and `ADMIN` roles (`yel-haya`), restricting admin dashboard controls and user moderation/editing actions to authorized administrators.
11. **Two-Factor Authentication / 2FA (Minor — 1 pt):** Uses email-delivered one-time passwords (OTP) stored with expiration in Redis (`yel-haya`) before granting full session access when 2FA is enabled.
12. **Web-Based Game (Major — 2 pts):** Implements 2D chess across Bullet, Blitz, and Rapid modes (`zaissi`) with move validation on both client (`Chess.js`) and server (`Chesslib`), game state tracking, and Elo rating updates.
13. **Remote Players (Major — 2 pts):** Matches players across separate machines by game mode and Elo rating (within a ±200 rating window, prioritizing longest wait time) and streams moves in real time over WebSockets (`zaissi`).
14. **Game Customization Options (Minor — 1 pt):** Lets players toggle premoves, sound effects, and auto-promotion (`zaissi`) and pick time controls.
15. **Spectator Mode (Minor — 1 pt):** Subscribes spectators to live game channels via STOMP (`zaissi`) so they can watch ongoing matches in real time.

---

## Individual Contributions

### `yel-haya` (Youssef El Hayany)
- **Contributions:** Built authentication and account security flows (registration, email verification, JWT cookie handling, Google and 42 Intra OAuth2, email OTP 2FA, password recovery), player profile and settings pages, leaderboard view, footer, and the admin dashboard with user management, suspension, and ban actions.
- **Challenges & Resolutions:** Integrating 42 Intra OAuth2 without OIDC support required tailoring the OAuth2 user/token handling in Spring Boot, and securing admin/auth flows required careful verification of roles, cookies, and edge cases (such as preventing unintended self-ban/self-deletion behaviors and removing hardcoded OAuth2/CORS values).

### `zaissi` (Zakaria Aissi)
- **Contributions:** Built real-time WebSocket/STOMP configuration, Elo matchmaking, the interactive chess board and game engine (Bullet, Blitz, Rapid, legal move validation, premoves, game settings), spectator mode, friend requests/management, chat, and real-time notifications.
- **Challenges & Resolutions:** Browser WebSocket connections cannot set arbitrary custom headers during the initial handshake, so we used HTTP-only cookies and attached authenticated `Principal` objects in a STOMP interceptor to keep real-time channels authenticated.

---

## Instructions

### Prerequisites

Required to run the project with Docker:
- **Git**
- **Docker**
- **Docker Compose**
- **Make**

Optional if running services directly outside Docker:
- **Java** (compatible with the Spring Boot backend)
- **Node.js and npm**
- **PostgreSQL**
- **Redis**

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ft_transcendence
```

### 2. Configure Environment Variables

Copy the example environment file and fill in your secrets and configuration values:

```bash
cp .env.example .env
```

---

## Environment Variables

| Variable | Description |
| :--- | :--- |
| `DB_URL` | PostgreSQL JDBC connection URL |
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `REDIS_PASSWORD` | Redis password |
| `REDIS_PORT` | Redis port |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `OAUTH2_GOOGLE_CLIENT_ID` | Google OAuth2 client ID |
| `OAUTH2_GOOGLE_CLIENT_SECRET` | Google OAuth2 client secret |
| `OAUTH2_INTRA_CLIENT_ID` | 42 Intra OAuth2 client ID |
| `OAUTH2_INTRA_CLIENT_SECRET` | 42 Intra OAuth2 client secret |
| `MAIL_USERNAME` | SMTP sender email address |
| `MAIL_PASSWORD` | SMTP sender password or app password |
| `EXPIRATION_DATE` | Access token lifetime (e.g., 5 minutes) |
| `REFRESH_EXPIRATION_DATE` | Refresh token lifetime (e.g., 7 days) |
| `DOMAIN_NAME` | Application domain name |
| `ADMIN_USERNAME` | Initial administrator username |
| `ADMIN_EMAIL` | Initial administrator email (use lowercase) |
| `ADMIN_PASSWORD` | Initial administrator password, given as a **bcrypt hash** (it is inserted as-is by the Flyway migration) |
| `CORS_ALLOWED_ORIGINS` | Allowed CORS origins |

---

## Running the Project

### Build and Start with Docker Compose

```bash
make
```

### Check Running Containers and Logs

```bash
docker compose ps
docker compose logs -f
```

### Stop and Clean Up

```bash
make down     # stop and remove the containers
make clean    # stop the containers and remove the built images
```

`make` runs `clean`, `build` and `up`. Database files and uploaded avatars are kept in `$HOME/data`.

### Accessing the Application

Once all containers are up, access the platform through Nginx:
- **Frontend:** `https://localhost:4343`
- **Backend API:** `https://localhost:4343/api`

---

## 🔐 Security

- **Authentication & Tokens:** JWT tokens paired with HTTP-only cookies, password hashing, and email OTP two-factor authentication.
- **OAuth2 & Transport Security:** External login via Google and 42 Intra over HTTPS (`https://localhost:4343`) via Nginx.
- **Authorization & Moderation:** Role-based access control (`USER` vs. `ADMIN`), input validation, and account ban/suspension enforcement.

---

## Resources

### Documentation & Tutorials

- [React Documentation](https://react.dev/)
- [Spring Boot Documentation](https://docs.spring.io/spring-boot/index.html)
- [Spring Security Reference](https://docs.spring.io/spring-security/reference/)
- [Spring Data JPA Reference](https://docs.spring.io/spring-data/jpa/reference/)
- [Spring WebSocket Documentation](https://docs.spring.io/spring-framework/reference/web/websocket.html)
- [Spring STOMP Documentation](https://docs.spring.io/spring-framework/reference/web/websocket/stomp.html)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Chess.js on npm](https://www.npmjs.com/package/chess.js?activeTab=readme)
- [React Chessboard](https://react-chessboard.vercel.app/?path=/docs/get-started--docs)
- [Lucide Icons](https://lucide.dev/)
- [Dan Vega — Spring Boot Tutorials](https://www.youtube.com/@DanVega)
- [Telusko — Spring Boot Tutorials](https://www.youtube.com/@Telusko)
- [Laurentiu Spilca — Spring Security Tutorials](https://www.youtube.com/@laurspilca)

### AI Usage

AI tools were used as a development aid across the project:
- **Concept Explanations:** Clarifying Spring Boot, Spring Security, OAuth2/OIDC, WebSocket/STOMP, and PostgreSQL/Redis behavior.
- **Debugging & Refactoring:** Investigating backend queries, authentication/session issues, WebSocket handshake handling, and React UI behavior.
- **Design & Documentation Drafting:** Brainstorming UI layouts and structuring technical notes.

All architectural choices, code integration, bug fixes, testing, and evaluation preparation were reviewed and owned by `yel-haya` and `zaissi`.

---

## 📜 License

This project was developed as part of the 42 `ft_transcendence` curriculum. Unless stated otherwise, rights belong to the project contributors.