*This project has been created as part of the 42 curriculum by yel-haya and zaissi.*
---

## 📖 Table of Contents

- [Contributors](#-contributors)
- [Project management](#project-management)
- [Description](#-description)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Database Design](#-database-design)
- [Modules of Choice](#-modules-of-choice)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running the Project](#-running-the-project)
- [Project Structure](#-project-structure)
- [Security](#-security)
- [Resources](#-resources)
- [License](#-license)

---

## 👥 Contributors

Youssef El Hayany ( yel-haya ) as:
- Project Manager (PM)
- Technical Lead
- Developer

* Responsible for the app authentication and everything related to it including Oauth2.0, 2FA and OTP verifiction.
* Responsible for the profile page and it's content both front and backend.
* Responsible for the footer and it's content.
* Responsible for the admin dashboard.
* Responsible for the leaderboard page.
* Responsible for the general and profile settings.

Zakaria Aissi ( zaissi ) as:
- Product Owner (PO)
- Technical Lead
- Developer

* Responsible for Websocket configuration
* Responsible for Matchmaking system
* Responsible for Homepage
* Responsible for Game play (all game types bullet, blitz and rapid), chess board, validate moves, premove ....
* Responsible for spectator
* Responsible for Game settings
* Responsible for Notification system
* Responsible for friends system
* Responsible for Chats between friends

---

## Project management

We organized the development of **2Chess** through regular coordination, task tracking, and collaborative tools to ensure efficient teamwork and consistent progress.

### Team Organization
- **Task Distribution:** Work was divided among team members based on project requirements, responsibilities, and individual contributions.
- **Weekly Meetings:** We held weekly meetings to review progress, discuss challenges, coordinate ongoing tasks, and plan the next development steps.
- **Collaboration:** Team members coordinated their work to ensure that different parts of the application could be integrated smoothly.

* Trello: Task management, tracking progress, and organizing development activities.
* Discord: Team communication, discussions, and coordination.
* GitHub: Source code management, version control, and collaboration on the codebase.
* Lucidchart: Database design and visualization of the Entity-Relationship Diagram (ERD).

These tools helped us keep development organized, maintain clear communication, and collaborate throughout the project.

## 🎯 Description

**2Chess** is an online chess platform developed as part of the 42 ft_transcendence curriculum.

The project aims to provide an interactive chess experience where users can create accounts, play chess, compete against other players, track their performance, and interact with the chess community.

The application combines a modern frontend with a robust backend architecture, providing secure authentication, game management, player statistics, and social features.

### Main Objectives

- Build a complete full-stack web application.
- Implement secure authentication and account management.
- Develop chess gameplay and game management functionality.
- Provide player profiles, rankings, and performance statistics.
- Design a responsive and intuitive user interface.
- Apply software engineering principles to a real-world application.

---

## ✨ Features

### Authentication & Account Management
- User registration and email verification. (Youssef)
- Secure login and logout. (Youssef)
- Google OAuth authentication. (Youssef)
- 42 Intra OAuth authentication. (Youssef)
- Password recovery and reset. (Youssef)
- Account settings and profile customization. (Youssef)
- Account suspension and ban management. (Youssef)
- Two-Factor Authentication. (Youssef)

### Chess Gameplay
- Online chess games. (Zakaria)
- Multiple game modes: Blitz, Rapid, and Bullet. (Zakaria)
- Move validation and game state management. (Zakaria)
- Game results and history. (Zakaria)
- Player ratings and Elo calculations. (Zakaria)

### Player Profiles
- Customizable player profiles. (Youssef)
- Elo ratings for different game modes. (Zakaria)
- Win, loss, and draw statistics. (Youssef)
- Recent games and match history. (Youssef)
- Performance and rating progression charts. (Youssef)

### Social Features
- Friend requests and friend management. (Zakaria)
- Player discovery. (Zakaria)
- Private messaging and interactions. (Zakaria)
- Notifications. (Zakaria)

### Administration
- User management. (Youssef)
- Account moderation. (Youssef)
- Player rating management. (Zakaria)
- Account suspension and banning. (Youssef)
- spectator mode. (Zakaria)
- game chat && basic friends char. (Zakaria)
- Admin Dashboard. (Youssef)
- Leaderboard. (Youssef)

---

## 🖼️ Screenshots

| Page | Preview |
|---|---|
| Home | `screenshots/home.png` |
| Login | `screenshots/login.png` |
| Game | `screenshots/game.png` |
| Player Profile | `screenshots/profile.png` |
| Leaderboard | `screenshots/leaderboard.png` |
| Admin Dashboard | `screenshots/adminDashboard.png` |
| Settings | `screenshots/settings.png` |
 
---

## 🛠️ Technology Stack

### Frontend
- React: Chosen for building a component-based, interactive frontend with reusable UI elements.
- JavaScript (JSX)
- Tailwind CSS: team preference since it's rich and widely used. 
- Recharts: personal preference as it has a nice design chart and easy to customize on modify in the code.
- Lucide React: Great platform for icons and easy to include and use.
- Axios
- Zustand: for state managment
- Chess.js: a javaScript lib for chess validiation rules
- STOMP

### Backend
- Java
- Spring Boot: Provides a structured Java backend for building REST APIs, managing business logic, and integrating security and database operations.
- Spring Security
- Spring Data JPA and Hibernate: Used for object-relational mapping and database access.
- Flyway: Used to manage version-controlled database schema migrations.
- Spring Data Redis
- Spring OAuth2 Client
- JWT Authentication
- REST API
- Message Broker
- Chesslib: a java lib for chess validiation rules

### Database & Infrastructure
- PostgreSQL: Chosen as the relational database because the application contains interconnected entities such as users, games, moves, friendships, and ratings. Its relational constraints and transaction support help maintain data consistency.
- Redis: Chosen as a temporary storage for different use during gameplay, authentication...
- Docker and Docker Compose: Used to containerize and orchestrate the application services.
- Nginx: Used as a reverse proxy to route incoming requests to the appropriate services.

---

## 🏗️ Architecture

2Chess follows a monolithic backend architecture, separating application responsibilities into organized modules.

### High-Level Architecture

```
                 ┌────────────────────┐
                 │    React Client    │
                 └─────────┬──────────┘
                           │
                     HTTP / REST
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

### Backend Responsibilities

- Authentication and authorization.
- User and profile management.
- Chess game management.
- Elo rating calculations.
- Social features and messaging.
- Administration and moderation.

---

## 🗄️ Database Design

PostgreSQL is used as the primary relational database.

The database manages the relationships between users, players, games, moves, ratings, friendships, clubs, and other application entities.

Redis is used for temporary data and authentication-related workflows, including OTP verification and token management.

![Screenshot](screenshots/database-diagram.png)

---

## 🧩 Modules of Choice

This section documents the modules implemented following the requirements of ft_transcendence. (23 points)

### Module 1 — [Web, major] mandatory

**Objective: Use a framework for both the frontend and backend.**

This module require on using a framework for both front and backend. we used React for the frontend
and spring boot for the backend.

**Implementation:**

We chose React since it's a simple and populare framework, and we chose spring boot for it's rich
and wide usability.

**Challenges:**

the only challenge we faced is the lack of resources on spring boot in comparison with other frameworks, hopefully the documentation was simple and great.

### Module 2 — [Web, major] mandatory

**Objective: Implement real-time features using WebSockets or similar technology.**

This module requires real-time functionality. We use WebSockets with the STOMP subprotocol, which makes real-time chess games, spectating, chat, and notifications all possible.

**Implementation:**

We chose WebSockets with STOMP because it is simple to implement, works well on both the frontend (React) and backend (Spring Boot), and has excellent documentation on the Spring side.

**Challenges:**

The main challenge we faced was ensuring that only authenticated users can upgrade a connection to a WebSocket. Browsers do not allow JavaScript to attach custom headers to the WebSocket upgrade request — by design, for security reasons. We solved this by switching our authentication mechanism from an Authorization header to a Cookie header, and adding an interceptor on the backend that attaches a Principal (representing the owner of the session) to every STOMP session.

**Value:**

We learned a lot from this module — how real-time applications work and how to manage users.

### Module 3 — [Web, major] mandatory

**Objective: Allow users to interact with other users.**

This module require a simple profile page displaying the user's information, basic chat between friends and a friends system.

**Implementation:**

Youssef implemented the profile page by fetching the user's data from the database.
Zakaria implemented the friends system and the basic chat between the friends and the players during the game. A user can add friend, delete friend, accept or refuse a friend request, as well as interacting with them throught the /chat page by sending/receiving messages.

**Value**

this module improve the interactivity between users, not just as opponents during games but as friends as well, as well as learning from each other from the game history on the profile.

### Module 4 — [Web, minor] mandatory

**Objective: Use an ORM for the database.**

This module requires using a ORM for the database.

**Implementation:**

We use Spring Data JPA with Hibernate as its ORM solution to interact with the PostgreSQL relational database.
Instead of writing SQL queries for every database operation, we map database tables to Java entity classes using JPA annotations such as @Entity, @Table, @Id, and @ManyToOne.

### Module 5 — [Web, minor] bonus

**Objective: Notification system**

A complete notification system for all creation, update, and deletion actions.

**Implementation:**

We use Websocket to notificat users when every action is impemented like challenging, deletion matchmaking ....

### Module 6 — [Web, minor] mandatory

**Objective: Custom design and reusable components**

 Custom-made design system with reusable components, including a proper
color palette, typography, and icons (minimum: 10 reusable components).

**Implementation:**

We made our own design using Figma.

**Challenges:**

We had to come up with our own design which took many tries to acheive our final result with basic designing knowledge.
We orginized the code in a component to be reused in many pages when needed instead of re-writing the same code over and over.

**Value:**

Made the workflow united, simple, clean and orginized by following the same design, same color palette and utilizing reusable components instead of redendent code.

### Module 7 — [Web, minor] bonus

**Objective: advanced search functionality**

Implement advanced search functionality with filters, sorting, and pagination.

**Implementation:**

We used pagination to orinize the huge data for a better performence and implemented dvanced search functionality with filters and sorting by sorting the data by data, name.. ascending and descinding

**Value:**

Better user experience since the performence would improve with pagination implemented as well as easy and direct data access by searching using name, filtering using specific relavent data etc...

### Module 8 — [User Management, major] mandatory

**Objective: Standard user management and authentication.**

The users can access and update their profile information ( username, bio, avatr ).
A user can add another as a friend as well as see their profile public info. 

**Implementation:**

Made a profile page that shows the user's public information by getting the appropriate data from the backend and orginizing it on the front end.
Made a settings page where a user can modify on his data.
Users can add each others from the profile using a add friend button or remove them with a remove friend button...

**Value:**

Users can interact with each other more than only from the games which would allow the website to be a chess community rather than just a chess website to play chess.

### Module 9 — [User Management, minor] bonus

**Objective: History**

Game statistics and match history.

**Implementation:**

After a game is finished, the data regarding that game is stored in the database which's used later on the profile by fetching the player's games and displaying them on his profile.
Using that data we also calculate the win,lose,draw rate of the player.
There is also a leaderboar that list top players from each rating type (rapid, blitz, bullet).

### Module 10 — [User Management, minor] bonus

**Objective: OAuth.0**

Implement remote authentication with OAuth 2.0 (Google, GitHub, 42, etc.).

**Implementation:**

We used Oauath2.0 and OIDC technologies to implement a remote authentication with Google and Intra 42 to register and login players without needing a username and password.

**Challenges:**

For this module there were no major challenges but to learn how Oauth2.0 and OIDC works behind the scene and implementing it using spring boot.
With google it was simple, but a bit tricky with intra 42 since they don't use OIDC.

**Value:**

Providing the user of varity of ways to use our website for more flexibilty and security.

### Module 11 — [User Management, major] mandatory

**Objective: Advanced permissions system:**

Making an advanced permissions system, roles management and different views and actions based on the user role.

**Implementation:**

I focus on only 2 roles ( user, admin ).
A user can use the website same as an admin with the difference of an admin panle that only show for admin users where they can monitore, ban, suspend or delete user.
Admins can also change on the user's data if needed.

### Module 12 — [User Management, minor] mandatory

**Objective: FA**

Implement a complete 2FA (Two-Factor Authentication) system for the users.

**Implementation:**

We used OTP to implement the Two-Factor Authentication.
When enabled, the user would need to enter the OTP code received on his email after entering his credentiels and only accessing the website when the credentiels and the OTP code entered are correct. 

**Value:**

Adding another security layer for the user.

### Module 13 — [Gaming and user experience, major] mandatory

**Objective: Implement a web-based game**

Implement a complete web-based game where users can play against each other.

**Implementation:**

we made a 2D chess website where players can play against each other in different modes (Rapid, blitz, bullet, custom) in live matches from same or different machines.

### Module 14 — [Gaming and user experience, major] bonus

**Objective: Remote players**

Remote players — Enable two players on separate computers to play the same game in real-time.

**Implementation:**

When a player wants to play a game, they first enter matchmaking. There, we search for all players who want to play the same game type and sort them by Elo rating, with a maximum rating difference of ±200. We then pick the opponent who has waited the longest in the queue, and connect both players to a WebSocket so they can send and receive game events such as moves.

### Module 15 — [Gaming and user experience, minor] bonus

**Objective:  Game customization options.**

Game customization options.

**Implementation:**

The player can customize on the game by:
 - Enbaling/disabling premoves.
 - Enbaling/disabling sounds.
 - Enbaling/disabling auto promotion.
 - different modes (Rapid, blitz, bullet)

**Value:**

The player gets the freedome of customizing his setting for a smooth gameplay and chess experience.

### Module 16 — [User Management, minor] bonus

**Objective: spectator mode**

Implement spectator mode for games.

**Implementation:**

STOMP with a message broker makes this easy: we simply connect spectators to the same WebSocket as the game, so they can receive the same game events.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed:

- Git
- Docker
- Docker Compose
- Make

If running services outside Docker, you may also need:

- Java (compatible with the backend version)
- Node.js and npm
- PostgreSQL
- Redis

### Clone the Repository

```bash
git clone <repository-url>
cd ft_transcendence
```

### Configure Environment Variables

Create the required environment configuration files.

```bash
cp .env.example .env
```

Configure the required database credentials, OAuth credentials, JWT secrets, and other application settings.

See [Environment Variables](#-environment-variables) for details.

---

## ⚙️ Environment Variables
The application requires environment variables for configuration.

| Variable | Description |
|---|---|
| `DB_URL` | PostgreSQL database connection url |
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `REDIS_PASSWORD` | Redis password |
| `REDIS_PORT` | Redis port |
| `JWT_SECRET` | JWT signing secret |
| `OAUTH2_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `OAUTH2_GOOGLE_SECRET` | Google OAuth client secret |
| `OAUTH2_INTRA_CLIENT_ID` | 42 Intra OAuth client ID |
| `OAUTH2_INTRA_SECRET` | 42 Intra OAuth client secret |
| `MAIL_USERNAME` | Email account used for SMTP authentication |
| `MAIL_PASSWORD` | Email account password used for SMTP authentication |
| `EXPIRATION_DATE` | Access token live span ( 5 min ) |
| `REFRESH_EXPIRATION_DATE` | refresh token live span ( 7 days ) |
| `LONGER_REFRESH_EXPIRATION_DATE` | refresh token live span with remember me ( 30 days ) |
| `DOMAIN_NAME` | Application domain name |

---

## ▶️ Running the Project
### Using Docker Compose

Build and start the application:

```bash
make
```

View running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
make clean
```

### Accessing the Application

Once the containers are running, access the application through the configured Nginx entry point.
XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

- Frontend: `https://localhost:<configured-port>`
- Backend API: `http://localhost:<configured-api-port>`



---

## 🔐 Security

Security is an important part of the application.

The platform implements:

- JWT-based authentication.
- Secure password hashing.
- HTTP-only authentication cookies.
- HTTPS connection.
- OAuth2 authentication.
- Role-based access control.
- Input validation.
- Account suspension and ban enforcement.
- OTP-based email verification and password recovery.
- Environment-based secret management.

---

## 📁 Project Structure

```text
ft_transcendence/
│
├── back_end
│   ├── Dockerfile
│   ├── HELP.md
│   ├── images
│   │   └── defaultImage.png
│   ├── lombok.config
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── src
│       └── main
│           ├── java
│           │   └── com
│           │       └── ft_chess
│           │           └── ft_trans
│           │               ├── annotation
│           │               │   ├── StrongPasswordCheck.java
│           │               │   ├── StrongPassword.java
│           │               │   ├── ValidUsernameCheck.java
│           │               │   └── ValidUsername.java
│           │               ├── api
│           │               │   ├── ApiControler.java
│           │               │   ├── friendsControler.java
│           │               │   └── GameControler.java
│           │               ├── config
│           │               │   ├── AuthenticationConfig
│           │               │   │   ├── JwtFilter.java
│           │               │   │   ├── JwtUtils.java
│           │               │   │   ├── MyAuthentication.java
│           │               │   │   ├── MyOauth2AuthenticationSuccessHandler.java
│           │               │   │   ├── SecurityConfig.java
│           │               │   │   └── SetUpAuthorization.java
│           │               │   ├── RedisConfig.java
│           │               │   ├── scheduleConfig.java
│           │               │   └── WebSocketConfig.java
│           │               ├── controllers
│           │               │   ├── AdminController.java
│           │               │   ├── ProfileController.java
│           │               │   └── WebSocketController.java
│           │               ├── DTO
│           │               │   ├── ChatDto.java
│           │               │   ├── GameDto.java
│           │               │   ├── GameSettingDTO.java
│           │               │   ├── MovesData.java
│           │               │   ├── MovesHistory.java
│           │               │   └── startGame.java
│           │               ├── entities
│           │               │   ├── AccountStatus.java
│           │               │   ├── Chat.java
│           │               │   ├── Elo.java
│           │               │   ├── EloPrivateKey.java
│           │               │   ├── Friends.java
│           │               │   ├── GameSettings.java
│           │               │   ├── Games.java
│           │               │   ├── Moves.java
│           │               │   ├── Notification.java
│           │               │   ├── Player.java
│           │               │   ├── Tokens.java
│           │               │   └── Users.java
│           │               ├── events
│           │               │   └── websocketEvents.java
│           │               ├── exceptions
│           │               │   ├── GlobalExceptioonHandler.java
│           │               │   ├── JwtExceptions.java
│           │               │   ├── MissingEloException.java
│           │               │   ├── RefusingTermsException.java
│           │               │   └── SimilarPasswordException.java
│           │               ├── FtTransApplication.java
│           │               ├── records
│           │               │   ├── ChangeUsernameRecord.java
│           │               │   ├── ForgotRecord.java
│           │               │   ├── ForgotResendOtpRecord.java
│           │               │   ├── FriendsRecord.java
│           │               │   ├── FullPlayerDataRecord.java
│           │               │   ├── GamesRecord.java
│           │               │   ├── LoginRecord.java
│           │               │   ├── NewUsernameRecord.java
│           │               │   ├── OtpRecord.java
│           │               │   ├── PlayerDataRecord.java
│           │               │   ├── PlayerRecord.java
│           │               │   ├── RefreshRecord.java
│           │               │   ├── RegisterRecord.java
│           │               │   ├── RegisterResendOtpRecord.java
│           │               │   ├── ResetPasswordRecord.java
│           │               │   ├── SetupRecord.java
│           │               │   ├── SuspendRecord.java
│           │               │   ├── TwoFaOtpRecord.java
│           │               │   ├── TwoFaRecord.java
│           │               │   ├── UpdateBioRecord.java
│           │               │   ├── UpdatePasswordRecord.java
│           │               │   ├── UpdatePictureRecord.java
│           │               │   ├── UpdateRatingRecord.java
│           │               │   ├── UpdateUsernameRecord.java
│           │               │   ├── UsernameRecord.java
│           │               │   └── UserRecord.java
│           │               ├── repositories
│           │               │   ├── AccountStatusRepo.java
│           │               │   ├── ChatRepo.java
│           │               │   ├── EloRepo.java
│           │               │   ├── FriendsRepo.java
│           │               │   ├── GameRepo.java
│           │               │   ├── GameSettingsRepo.java
│           │               │   ├── MoveRepository.java
│           │               │   ├── NotificationRepo.java
│           │               │   ├── PlayerRepo.java
│           │               │   ├── TokenRepo.java
│           │               │   └── UserRepo.java
│           │               └── services
│           │                   ├── AdminService.java
│           │                   ├── chessRules.java
│           │                   ├── GameService.java
│           │                   ├── MatchmakingService.java
│           │                   ├── MyAuthenticationService.java
│           │                   ├── MyUserDetails.java
│           │                   ├── MyUserDetailsService.java
│           │                   ├── ProfileService.java
│           │                   ├── RatingService.java
│           │                   ├── socketHandsheckInterceptor.java
│           │                   ├── traceGame.java
│           │                   └── webSocketGard.java
│           └── resources
│               ├── application.properties
│               └── db
│                   └── migration
│                       └── V1__init.sql
├── docker-compose.yml
├── front-end
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── src
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── assets
│   │   │   ├── images
│   │   │   │   ├── background404.png
│   │   │   │   ├── background.png
│   │   │   │   ├── bell.svg
│   │   │   │   ├── errorbackground.png
│   │   │   │   ├── google.png
│   │   │   │   ├── home.svg
│   │   │   │   ├── intra.svg
│   │   │   │   ├── leaderboard.svg
│   │   │   │   ├── logo.png
│   │   │   │   ├── original.png
│   │   │   │   ├── play.svg
│   │   │   │   ├── resign.png
│   │   │   │   ├── search.svg
│   │   │   │   ├── test1.png
│   │   │   │   ├── users.svg
│   │   │   │   └── winner.png
│   │   │   └── sounds
│   │   │       ├── capture.mp3
│   │   │       ├── caslt.wav
│   │   │       ├── castle.mp3
│   │   │       ├── check.mp3
│   │   │       ├── error.mp3
│   │   │       ├── game_over.mp3
│   │   │       ├── lichess_new_game.mp3
│   │   │       ├── move.mp3
│   │   │       ├── notifcation.wav
│   │   │       ├── promote.mp3
│   │   │       ├── promotion.wav
│   │   │       └── start.mp3
│   │   ├── components
│   │   │   ├── admin-dashboard
│   │   │   │   ├── AdminPanel.jsx
│   │   │   │   ├── Dialogs.jsx
│   │   │   │   ├── ErrorPopUp.jsx
│   │   │   │   ├── PaginationButtons.jsx
│   │   │   │   ├── PanelTitle.jsx
│   │   │   │   ├── SearchBar.jsx
│   │   │   │   ├── SingleUser.jsx
│   │   │   │   ├── SuccessPopUp.jsx
│   │   │   │   ├── TableHead.jsx
│   │   │   │   ├── Tabs.jsx
│   │   │   │   ├── Title.jsx
│   │   │   │   ├── TopBar.jsx
│   │   │   │   ├── TopRight.jsx
│   │   │   │   ├── UserRow.jsx
│   │   │   │   └── UserStatus.jsx
│   │   │   ├── AuthComponents
│   │   │   │   ├── axiosInstance.jsx
│   │   │   │   ├── ForgotPasswordCard.jsx
│   │   │   │   ├── GlobalRoute.jsx
│   │   │   │   ├── Layout.jsx
│   │   │   │   ├── LevelInit.jsx
│   │   │   │   ├── LoginCard.jsx
│   │   │   │   ├── LoginRoute.jsx
│   │   │   │   ├── NewPasswordCard.jsx
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   ├── PublicRoute.jsx
│   │   │   │   ├── RegisterCard.jsx
│   │   │   │   ├── SetupRoute.jsx
│   │   │   │   └── VerifyEmail.jsx
│   │   │   ├── Chat
│   │   │   │   └── chat.jsx
│   │   │   ├── FooterComponents
│   │   │   │   ├── Contact.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── FooterWrapper.jsx
│   │   │   │   ├── Privacy.jsx
│   │   │   │   └── TermsOfService.jsx
│   │   │   ├── friends
│   │   │   │   └── friendsButtons.jsx
│   │   │   ├── functions
│   │   │   │   └── errorFunc.jsx
│   │   │   ├── gameComponents
│   │   │   │   ├── board
│   │   │   │   │   ├── boardActions.js
│   │   │   │   │   ├── board.jsx
│   │   │   │   │   ├── boardOptions.js
│   │   │   │   │   ├── hookes.js
│   │   │   │   │   ├── piecePromotion.js
│   │   │   │   │   └── style.js
│   │   │   │   ├── chat
│   │   │   │   │   └── Input.jsx
│   │   │   │   ├── chat.jsx
│   │   │   │   ├── dialog
│   │   │   │   │   ├── drawDialog.jsx
│   │   │   │   │   ├── endComponent.jsx
│   │   │   │   │   ├── endDialog.jsx
│   │   │   │   │   ├── resignDialog.jsx
│   │   │   │   │   └── settingsDialog.jsx
│   │   │   │   ├── game.jsx
│   │   │   │   ├── hooks
│   │   │   │   │   ├── useGame.jsx
│   │   │   │   │   ├── useInput.jsx
│   │   │   │   │   └── useMoves.jsx
│   │   │   │   ├── Moves
│   │   │   │   │   └── MovesAction.jsx
│   │   │   │   ├── moves.jsx
│   │   │   │   └── players.jsx
│   │   │   ├── LeaderboardComponents
│   │   │   │   ├── Leaderboard.jsx
│   │   │   │   ├── SingleUser.jsx
│   │   │   │   ├── TableHead.jsx
│   │   │   │   └── UserRow.jsx
│   │   │   ├── PlayerComponents
│   │   │   │   ├── PlayerCard.jsx
│   │   │   │   ├── PlayerClock.jsx
│   │   │   │   └── PlayerImage.jsx
│   │   │   ├── ProfileComponents
│   │   │   │   ├── DivLabel.jsx
│   │   │   │   ├── Elos.jsx
│   │   │   │   ├── FriendsTab.jsx
│   │   │   │   ├── GameHistoryTab.jsx
│   │   │   │   ├── OneFriend.jsx
│   │   │   │   ├── OneGameHistory.jsx
│   │   │   │   ├── OverviewTab.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── StatsTab.jsx
│   │   │   │   ├── Tabs.jsx
│   │   │   │   └── TopProfile.jsx
│   │   │   ├── SettingsComponents
│   │   │   │   ├── GameSettings.jsx
│   │   │   │   ├── GeneralSettings.jsx
│   │   │   │   ├── ProfileSettings.jsx
│   │   │   │   ├── Setting.jsx
│   │   │   │   └── SettingsTabs.jsx
│   │   │   └── ui-components
│   │   │       ├── BottomLeftComponent.jsx
│   │   │       ├── card-title.jsx
│   │   │       ├── ErrorComponent.jsx
│   │   │       ├── ErrorPage.jsx
│   │   │       ├── GoldenButton.jsx
│   │   │       ├── HomePage.jsx
│   │   │       ├── InfoCol.jsx
│   │   │       ├── Input.jsx
│   │   │       ├── LeftSide.jsx
│   │   │       ├── LoginAlternative.jsx
│   │   │       ├── Logo.jsx
│   │   │       ├── MiddleLeftComponent.jsx
│   │   │       ├── MyLabel.jsx
│   │   │       ├── NewUsername.jsx
│   │   │       ├── Otp.jsx
│   │   │       └── TopCard.jsx
│   │   ├── contexts
│   │   │   ├── AuthContext.jsx
│   │   │   └── ErrorContext.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   ├── store
│   │   │   ├── boardStore.jsx
│   │   │   ├── friendsStore.jsx
│   │   │   ├── gameSettingStore.jsx
│   │   │   ├── gameStore.jsx
│   │   │   ├── notificationStore.jsx
│   │   │   ├── playerStore.jsx
│   │   │   ├── soundStore.jsx
│   │   │   ├── StatusStore.jsx
│   │   │   └── userStore.jsx
│   │   ├── utils
│   │   │   └── audio.jsx
│   │   └── WebSocket
│   │       ├── matchMaking.jsx
│   │       ├── notification.jsx
│   │       ├── websocketContext.jsx
│   │       └── websocket.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
├── Makefile
├── nginx
│   ├── Dockerfile
│   └── run.sh
├── package-lock.json
├── README.md
├── redis
│   ├── Dockerfile
│   └── run.sh
└── screenshots
    ├── adminDashboard.png
    ├── game.png
    ├── home.png
    ├── leaderboard.png
    ├── login.png
    ├── profile.png
    └── settings.png
```



---

## Resources

The following resources were used during the development of 2Chess:

### Documentation
- [React Documentation](https://react.dev/)
- [Spring Boot Documentation](https://docs.spring.io/spring-boot/index.html)
- [Spring Security Documentation](https://docs.spring.io/spring-security/reference/)
- [Spring Data JPA Documentation](https://docs.spring.io/spring-data/jpa/reference/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Lucide Icons](https://lucide.dev/)
- [Spring Boot Websocket](https://docs.spring.io/spring-framework/reference/web/websocket.html)
- [Spring Boot STOMP](https://docs.spring.io/spring-framework/reference/web/websocket/stomp.html)
- [React Chess Board](https://react-chessboard.vercel.app/?path=/docs/get-started--docs)
- [Chess.js](https://www.npmjs.com/package/chess.js?activeTab=readme)

### AI Usage

We used AI tools, as an assistance tool throughout development.

AI was used for:
- **Learning and understanding:** Explaining concepts related to Spring Boot, Spring Security, React, PostgreSQL, OAuth 2.0, and other technologies.
- **Debugging:** Helping identify and understand errors in backend queries, authentication workflows, database operations, and frontend components.
- **Technical guidance:** Discussing possible architectures, database design decisions, and implementation approaches.
- **UI/UX assistance:** Exploring design ideas and improving the structure and usability of certain interfaces.

All implementation decisions, code integration, testing, and validation were carried out by the team.

---

## 📜 License

This project was developed as part of the 42 ft_transcendence curriculum.

Unless otherwise specified, all rights are reserved by the project contributors.
