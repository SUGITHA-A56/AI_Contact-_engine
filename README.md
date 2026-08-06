PostAI (Context Engine)
AI-Powered Social Media Marketing Assistant for Small Businesses
PostAI (Context Engine)

📖 Project Overview

Small businesses in India — local boutiques, bakeries, tea shops, and jewellery stores — often struggle to maintain a consistent and effective social media presence. Creating engaging content, planning posting schedules, and keeping track of seasonal trends demands time and marketing expertise that most small business owners don't have, and hiring a dedicated marketing team or agency is often financially out of reach.

PostAI (also referred to as the Context Engine) is an AI-powered web application that acts as a digital marketing team for small businesses, helping them build a strong online presence without needing prior marketing knowledge.

The system stores each business's context — its products, brand voice, brand colors, and target audience — in a knowledge base, and uses this stored memory to generate relevant, on-brand social media content through the Claude API. It integrates a Context Engine (RAG-based business memory), a Strategy Planner, a Content Engine, and a Trend Calendar into one unified platform.

Business owners set up their profile once, and the system keeps generating fresh, relevant, on-brand content over time — reducing repetitive manual effort.

❗ Problem Statement
Small business owners lack the time, budget, and marketing expertise to maintain a consistent social media presence.
Hiring a marketing agency or dedicated team is expensive and often out of reach for small businesses.
Manually keeping track of relevant festivals, trends, and content ideas is time-consuming.
Generic, non-personalized content tools fail to reflect a business's actual brand identity, products, and voice.
There is a need for an affordable, intelligent, and easy-to-use assistant that can generate accurate, on-brand marketing content on demand.

✨ Features
AI-Powered Content Engine — Uses the Claude API to generate captions, hashtags, and creative content ideas on any theme.
Context Engine (RAG-Based Business Memory) — Indexes the business profile and product catalog as vector embeddings, retrieved via Retrieval-Augmented Generation (RAG) so every generated post reflects the business's identity.
Strategy Planner — Define content pillar ratios (Promotion, Education, Testimonials, Offers) via an interactive donut chart, with an auto-scheduled content calendar.
Knowledge Catalog — Manage a product/service catalog with AI-context-optimized descriptions for accurate content recall.
Trend Calendar — Auto-discovers upcoming Indian festivals and local events relevant to the business's industry, with recommended campaign ideas.
Brand Aesthetics Configuration — Set primary, secondary, and background colors so generated creatives stay visually consistent with the brand.
Secure User Authentication — Registration and login system built with Spring Boot and MySQL.
Responsive UI — Clean, responsive interface built with React.js, Vite, and Tailwind CSS, working across desktop, tablet, and mobile.

🛠️ Tech Stack

Frontend

React.js — reusable UI components
Vite — build tool and dev server
Tailwind CSS — styling

Backend

Java
Spring Boot — REST APIs, business logic, authentication
Spring Data JPA / Hibernate — ORM with MySQL

Database

MySQL

Artificial Intelligence

Claude API — content generation (captions, hashtags, strategy suggestions)

Development & Testing Tools

Visual Studio Code
MySQL Workbench
Postman
Git & GitHub

⚙️ Installation Steps
Prerequisites
Node.js and npm
Java (JDK 17+) and Maven
MySQL Server
A Claude API key
1. Clone the repository
bash
git clone https://github.com/SUGITHA-A56/AI_Contact-_engine.git
cd AI_Contact-_engine
2. Backend setup (Spring Boot)
bash
cd backend

Configure your database and API credentials in src/main/resources/application.properties:

properties
spring.datasource.url=jdbc:mysql://localhost:3306/postai
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update

claude.api.key=your_claude_api_key

Run the backend:

bash
mvn spring-boot:run
3. Frontend setup (React + Vite)
bash
cd frontend
npm install
npm run dev
4. Access the application

Open your browser and go to:

http://localhost:3000



















## Project Demo Video

🎥 Watch the demo here:
https://drive.google.com/file/d/1zVBXp8w2Es9kMsxlz6pN37iq2YFLspv8/view?usp=sharing
