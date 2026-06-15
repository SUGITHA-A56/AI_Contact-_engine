# Implementation Plan - AI-Powered Business Context Engine (Spring Boot + Next.js)

An AI-powered autonomous marketing assistant that combines Business Knowledge Management, Retrieval-Augmented Generation (RAG), Large Language Models (LLMs), AI Image Generation (SVG), Trend Analysis, and Performance Feedback Loops.

---

## Technical Stack & Monthly Cost Breakdown (≈ ₹0/month)

We will use the following stack designed for zero infrastructure and deployment costs during the development and MVP phase:

| Component | Technology | Hosting / Environment | Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js (React / CSS) | Vercel (Free Tier) | ₹0 |
| **Backend** | Spring Boot (Java 17+, Maven) | Railway (Free Tier) | ₹0 |
| **LLM** | Google Gemini (1.5 Flash API) | Google AI Studio (Free Tier) | ₹0 |
| **Relational DB** | PostgreSQL | Railway Postgres / Local H2/Postgres | ₹0 |
| **Vector DB** | Qdrant Local | Docker Container / Local Qdrant | ₹0 |
| **Image Generator**| SVG/Template Generator | Frontend / Backend (Client-Side Rendering) | ₹0 |
| **Authentication** | JWT (JSON Web Tokens) with Spring Security | Stateless Token Handler | ₹0 |

---

## Core Technical Architecture

```text
Business Owner (Next.js Dashboard)
      │ (Sign Up / Login with Spring Security JWT Auth)
      ▼
Business Data Collection (Name, Industry, Target Audience, Brand Colors)
      │
      ▼
Business Knowledge Base (Spring Data JPA PostgreSQL + Qdrant Local Vector DB)
      │
      ▼
AI Context Engine (RAG - retrieves products & specs based on campaign idea)
      │
      ▼
Marketing Strategy Engine (AI assigns content pillars: Promo, Edu, etc.)
      │
      ▼
Content Generation Engine (LLM prompt builds captions, hashtags, and titles)
      │
      ▼
Creative Generation Engine (Creates SVG post graphic using brand colors)
      │
      ▼
Publishing Panel (One-click "Copy Text" and "Download Image" for manual upload)
      │
      ▼
Analytics & Feedback (Input performance data to trigger Continuous Learning Loop)
```

---

## User Review Required

> [!IMPORTANT]
> **Docker for Local Qdrant**
> To run the vector database locally, you will need to run the Qdrant Docker image:
> ```bash
> docker run -p 6333:6333 qdrant/qdrant
> ```
> We will configure the Spring Boot backend to connect to `http://localhost:6333` by default.

> [!TIP]
> **Relational Database Defaults**
> The backend will use **H2 Database (In-Memory)** for zero-setup local development, and automatically switch to **PostgreSQL** in production (when the `SPRING_PROFILES_ACTIVE=prod` environment variable is set on Railway).

---

## Proposed Changes

We will create the following structured codebase in `e:/social`:

### 1. Next.js Frontend (`frontend/`)

No changes to the frontend structure; it communicates with the Spring Boot REST endpoints on `http://localhost:8080` instead of FastAPI:
* **[package.json](file:///e:/social/frontend/package.json)**: React / Next.js setup.
* **[layout.js](file:///e:/social/frontend/src/app/layout.js)**: Global typography and HTML layout.
* **[globals.css](file:///e:/social/frontend/src/app/globals.css)**: Neon colors and glassmorphism styling variables.
* **[page.js](file:///e:/social/frontend/src/app/page.js)**: Dashboard layout manager with JWT auth states.
* **[BusinessProfile.js](file:///e:/social/frontend/src/components/BusinessProfile.js)**: Profile fields and product listing.
* **[StrategyPlanner.js](file:///e:/social/frontend/src/components/StrategyPlanner.js)**: Custom SVG donut/pie strategy charts.
* **[ContentGenerator.js](file:///e:/social/frontend/src/components/ContentGenerator.js)**: Content text copy box & SVG image canvas preview.
* **[TrendCalendar.js](file:///e:/social/frontend/src/components/TrendCalendar.js)**: Calendar of major Indian holidays.
* **[AnalyticsDashboard.js](file:///e:/social/frontend/src/components/AnalyticsDashboard.js)**: Continuous learning statistics.

---

### 2. Spring Boot Backend (`backend/`)

#### [NEW] [pom.xml](file:///e:/social/backend/pom.xml)
Defines project coordinates and dependencies:
* `spring-boot-starter-web` (REST controllers)
* `spring-boot-starter-data-jpa` (Hibernate ORM)
* `spring-boot-starter-security` (Spring Security configuration)
* `com.h2database:h2` (In-Memory database for dev)
* `org.postgresql:postgresql` (PostgreSQL driver for prod)
* `io.jsonwebtoken:jjwt-api`, `jjwt-impl`, `jjwt-jackson` (JWT security tokens)
* `io.qdrant:client` (Official Qdrant Java Client SDK)
* `org.projectlombok:lombok` (Boilerplate reducer)

#### [NEW] [Dockerfile](file:///e:/social/backend/Dockerfile)
Builds and runs the JAR file inside a Railway runtime.

#### [NEW] [application.yml](file:///e:/social/backend/src/main/resources/application.yml)
Configuration profiles:
* `default` (dev): Runs H2 in-memory DB, connects to local Qdrant.
* `prod`: Connects to PostgreSQL, reads production keys.

#### [NEW] [SocialApplication.java](file:///e:/social/backend/src/main/java/com/example/social/SocialApplication.java)
The standard application entry point.

#### [NEW] [SecurityConfig.java](file:///e:/social/backend/src/main/java/com/example/social/config/SecurityConfig.java)
Configures Spring Security: password hashing (BCrypt), JWT filtering, CORS settings, and routes permission rules.

#### [NEW] [QdrantConfig.java](file:///e:/social/backend/src/main/java/com/example/social/config/QdrantConfig.java)
Configures and exposes the `QdrantClient` bean connected to the local/production instance.

#### [NEW] [Models & Entities](file:///e:/social/backend/src/main/java/com/example/social/model)
JPA Entities mapping SQL tables:
* `User.java`: Stores username and hashed passwords.
* `BusinessProfile.java`: Stores facts, products, audience, colors.
* `MarketingStrategy.java`: Stores content pillar configurations.
* `Post.java`: Stores captions, tags, and SVG template references.
* `Trend.java`: Stores Indian festival calendar dates.
* `Analytics.java`: Stores reach, likes, CTR.

#### [NEW] [Repositories](file:///e:/social/backend/src/main/java/com/example/social/repository)
Interfaces extending `JpaRepository` for DB access:
* `UserRepository.java`, `BusinessProfileRepository.java`, `MarketingStrategyRepository.java`, `PostRepository.java`, `TrendRepository.java`, `AnalyticsRepository.java`.

#### [NEW] [Security Components](file:///e:/social/backend/src/main/java/com/example/social/security)
Implements JWT validation:
* `JwtTokenProvider.java`: Issues/validates tokens.
* `JwtAuthenticationFilter.java`: Parses authorization headers.
* `UserDetailsServiceImpl.java`: Loads user profiles by username.

#### [NEW] [QdrantService.java](file:///e:/social/backend/src/main/java/com/example/social/service/QdrantService.java)
Interfaces the vector database. Employs a lightweight cosine search using local term embeddings or Gemini embeddings to support semantic queries.

#### [NEW] [ContextEngineService.java](file:///e:/social/backend/src/main/java/com/example/social/service/ContextEngineService.java)
Retrieves relational business facts, searches vectors via `QdrantService`, and returns consolidated prompt contexts (RAG).

#### [NEW] [StrategyEngineService.java](file:///e:/social/backend/src/main/java/com/example/social/service/StrategyEngineService.java)
Calculates and updates marketing targets based on business status.

#### [NEW] [ContentEngineService.java](file:///e:/social/backend/src/main/java/com/example/social/service/ContentEngineService.java)
Constructs prompts and requests text generation from the Google Gemini HTTP REST endpoint.

#### [NEW] [CreativeEngineService.java](file:///e:/social/backend/src/main/java/com/example/social/service/CreativeEngineService.java)
Generates structured SVG code strings based on colors, logos, and generated campaigns.

#### [NEW] [TrendModuleService.java](file:///e:/social/backend/src/main/java/com/example/social/service/TrendModuleService.java)
Manages holiday calendar events.

#### [NEW] [AnalyticsEngineService.java](file:///e:/social/backend/src/main/java/com/example/social/service/AnalyticsEngineService.java)
Handles performance logs and adjusts database strategy records (Continuous Learning Loop).

#### [NEW] [Controllers](file:///e:/social/backend/src/main/java/com/example/social/controller)
Rest API controllers mapping frontend requests:
* `AuthController.java`, `ProfileController.java`, `StrategyController.java`, `ContentController.java`, `AnalyticsController.java`.

---

## Verification Plan

### Backend Verification Script
* **[verify_backend.py](file:///e:/social/verify_backend.py)**: A Python utility to help test REST endpoints, perform token generation, index products in Qdrant Docker, retrieve RAG details, compile prompts, verify SVG rendering, and run the feedback loop.

### Manual Verification
1. Run local Qdrant: `docker run -p 6333:6333 qdrant/qdrant`.
2. Compile and run Spring Boot backend: `mvnw spring-boot:run`.
3. Start the Next.js frontend: `npm run dev`.
4. Open UI at `http://localhost:3000` to verify registration, RAG generation, SVG card downloads, and simulated learning loops.


