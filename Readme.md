# Recruiting Automation System

A robust, full-stack MERN application designed to automate recruiting workflows using Generative AI. This project demonstrates advanced architectural patterns, background processing, and a resilient system design.

## 📂 Project Structure & Architecture

This project is built as a **Monorepo** using [Turborepo](https://turbo.build/).

### Why Monorepo?

For a single developer (or small team), a Monorepo offers the best balance of separation and efficiency. It allows for:

- **Shared Code**: Sharing Types and Constants between Frontend and Backend without publishing external packages.
- **Unified Workflow**: Starting the entire stack (Client, Server, Workers) with a single command.
- **Strict Boundaries**: While in one repo, the API and Client remain physically separate applications.
  _(Note: In a large-scale team environment with distinct frontend/backend teams, splitting into poly-repos might be preferred to reduce build times and merge conflicts.)_

### Folder Structure

- **`apps/server`**: The backend Application.
  - **`src/api`**: REST Controllers and Routes (Thin layer).
  - **`src/services`**: **The Business Logic Layer**. All core logic (Scoring, Outreach, AI interactions) resides here. Controllers simply call these services.
  - **`src/repositories`**: Data Access Layer. Abstracts direct MongoDB access, making the app easier to test and maintain.
  - **`src/workers`**: Background processors (BullMQ) for heavy tasks like Sourcing and AI generation.
  - **`src/config`**: Configuration (Env, Database, Prompts).
- **`apps/client`**: The React Frontend (Vite + Tailwind).
- **`packages/shared`**: Shared TypeScript interfaces/types used by both Server and Client to ensure API contract safety.

## 🏗 Key Architectural Patterns

1.  **Service-Oriented Architecture**: Business logic is strictly contained within `src/services`. Controllers do not handle logic, only HTTP transport.
2.  **Repository Pattern**: Database operations are decoupled from services.
3.  **AI Provider Factory**: An abstraction layer (`AiProviderFactory`) allows seamless switching between **Groq**, **Google Gemini**, or **OpenAI** without changing application code.
4.  **Resilient Caching**: The system prioritizes Redis for performance but implements **Automatic Fallback** to MongoDB if the cache is unavailable or connections fail.
5.  **Validation**: Strict Zod middleware ensures data integrity at the API boundary.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)
- [Redis](https://redis.io/) (Local or Cloud) - _Required for Queues_
- API Keys:
  - **Groq** or **Gemini** (for AI features)
  - **Serper** (optional, for web sourcing)
  - **Apify** (optional, for LinkedIn scraping)

### Installation

1.  **Clone the Repository**

    ```bash
    git clone https://github.com/yourusername/recruiting-automation.git
    cd recruiting-automation
    ```

2.  **Install Dependencies**

    ```bash
    npm install
    ```

3.  **Environment Setup (Server)**
    Go to the server directory and create your specific environment file. You can use the provided example as a base.

    ```bash
    cd apps/server
    cp .env.example .env
    ```

    or yse this example .env file 

    ```
    # Environment
    NODE_ENV=development
    PORT=3001

    # Database
    MONGO_URI=mongodb://localhost:27017/recruiting-automation

    # Redis
    REDIS_HOST=redis-13153.crce217.ap-south-1-1.ec2.cloud.redislabs.com
    REDIS_PORT=13153
    REDIS_PASSWORD=12svc81i2V4WJhLdapuiELZ8YTyzKY07
    # REDIS_PUBLIC_URL=redis-13153.crce217.ap-south-1-1.ec2.cloud.redislabs.com:13153 // personal trial account 

    # External APIs
    GEMINI_API_KEY=AIzaSyDOZfKQnE2mZI9wvWE1Intc0Cit6LXFOLM // personal trial account
    SERPER_API_KEY=1631134bacd3e904ad956f8a838b13edd2cdbfaa // personal trial account
    APIFY_API_TOKEN=0000000000000000000000000000000000000000000000000000000000000000 // get from apify
    ELASTICMAIL_API_TOKEN=BE607FDE534474CF1729EA87CDF7E2A16AAA0E9BFD72C9CBB1E9E5ADA31187EDB7DCBBDF730FC5CA804D20986455B52C // personal trial account
    ```

    _Open `.env` and populate your `MONGO_URI`, `REDIS_HOST`, and API Keys._

4.  **Environment Setup (Client)**
    ```bash
    cd ../client
    # Create .env (or .env.local)
    echo "VITE_API_URL=http://localhost:3001" > .env
    ```

### Running the Application

To start the **Client**, **API Server**, and **Workers** simultaneously in development mode:

```bash
# From the root directory
npm run dev
```

- **Frontend**: http://localhost:5173
- **API Server**: http://localhost:3001

## 🧪 Testing

The project includes Jest tests for core logic.

```bash
npm run test
```

## � Features

- **Automated Sourcing**: Fetches candidates from external sources (Google/LinkedIn) based on job queries.
- **AI Scoring**: Analyzes candidate profiles against job requirements and assigns a match score (0-100) with reasoning.
- **Smart Outreach**: Generates personalized email drafts using GenAI.
- **Response Simulation**: Simulates candidate replies and uses AI to classify intent (Interested/Not Interested).
- **Real-time Status**: Tracks message status (Pending/Sent/Failed).

---

_Assignment Submission_
