recruiting-automation/
├── apps/
│   ├── client/                           # React Frontend
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   ├── components/
│   │   │   │   ├── common/               # Button, Input, Modal
│   │   │   │   ├── layout/               # Navbar, LayoutWrapper
│   │   │   │   └── jobs/                 # JobCard, CandidateRow
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts            # (Future proofing)
│   │   │   │   ├── useJobs.ts
│   │   │   │   └── useTaskPolling.ts     # Polls GET /api/tasks/:id
│   │   │   ├── pages/
│   │   │   │   ├── JobsList.tsx
│   │   │   │   ├── JobDetails.tsx
│   │   │   │   ├── CandidateList.tsx
│   │   │   │   └── CandidateDetails.tsx
│   │   │   ├── services/
│   │   │   │   └── api.ts                # Axios instance with interceptors
│   │   │   ├── types/                    # Imports from @recruiting/shared
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   ├── .env.example
│   │   ├── package.json
│   │   ├── tailwind.config.js
│   │   └── vite.config.ts
│   │
│   └── server/                           # Node.js Backend
│       ├── prisma/                       # (Optional if using Prisma) OR
│       ├── src/
│       │   ├── config/
│       │   │   ├── database.ts           # MongoDB Connection (Singleton)
│       │   │   ├── queue.ts              # Redis/BullMQ Connection
│       │   │   └── env.ts                # Zod Validation Schema
│       │   │
│       │   ├── models/                   # Mongoose Schemas
│       │   │   ├── Job.model.ts
│       │   │   ├── Candidate.model.ts
│       │   │   ├── Message.model.ts
│       │   │   └── Task.model.ts
│       │   │
│       │   ├── services/                 # CORE BUSINESS LOGIC
│       │   │   ├── ai/
│       │   │   │   ├── AiService.ts      # Orchestrator
│       │   │   │   ├── prompts.ts        # Prompt templates
│       │   │   │   └── cache.ts          # Redis wrapper for AI scores
│       │   │   ├── sourcing/
│       │   │   │   ├── SourcingService.ts
│       │   │   │   └── deduplicator.ts   # Logic to check LinkedIN URLs
│       │   │   ├── outreach/
│       │   │   │   └── OutreachService.ts
│       │   │   └── QueueService.ts       # Wrapper to add jobs to queue
│       │   │
│       │   ├── providers/                # External API Integrations
│       │   │   ├── interfaces/
│       │   │   │   └── IScraperProvider.ts
│       │   │   ├── SerperProvider.ts
│       │   │   ├── ApifyProvider.ts
│       │   │   └── OpenAiProvider.ts
│       │   │
│       │   ├── workers/                   # Background Processors
│       │   │   ├── index.ts              # Worker Entry Point
│       │   │   └── processors/
│       │   │       ├── sourcing.processor.ts
│       │   │       └── outreach.processor.ts
│       │   │
│       │   ├── api/                      # Express API Layer
│       │   │   ├── routes/
│       │   │   │   ├── index.ts
│       │   │   │   ├── jobs.routes.ts
│       │   │   │   ├── candidates.routes.ts
│       │   │   │   └── tasks.routes.ts
│       │   │   ├── controllers/
│       │   │   │   ├── jobs.controller.ts
│       │   │   │   └── candidates.controller.ts
│       │   │   ├── middleware/
│       │   │   │   ├── errorHandler.ts
│       │   │   │   └── validation.ts
│       │   │   └── app.ts                # Express App Setup
│       │   │
│       │   └── server.ts                 # API Server Entry Point
│       │
│       ├── .env.example
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── shared/                           # Shared Types Package
│       ├── src/
│       │   ├── types.ts                  # Job, Candidate, ApiResponse Interfaces
│       │   ├── constants.ts              # Enums (Status, TaskType)
│       │   └── index.ts
│       └── package.json
│
├── package.json                          # Root Monorepo Config
├── turbo.json                            # Turborepo Config
├── .gitignore
└── README.md



#### 1. The `services/` Directory (The Most Important Part)
A common mistake juniors make is putting business logic (like AI generation or Web Scraping) inside the Express Controllers or the BullMQ Processors.
*   **Why this structure is better:** We abstract logic into `services`. Both the API Controller (to trigger a job) and the Worker Processor (to execute the job) import from `services/AiService.ts`.
*   **Benefit:** If you need to switch from OpenAI to Anthropic, you only change `AiService.ts`. Neither the API routes nor the Worker code need to know the details.

#### 2. Provider Pattern for Scraping & AI
Inside `services/`, structure the code to allow new providers easily.

*   `services/providers/IScraperProvider.ts` (Interface)
*   `services/providers/SerperProvider.ts` (Implements Interface)
*   `services/providers/ApifyProvider.ts` (Implements Interface)
*   `services/SourcingService.ts` (Factory that selects the provider based on config).

This satisfies the requirement: *"Design for easy addition of new sourcing providers."*

#### 3. The `shared/` Package
In a MERN stack, maintaining API contract consistency is painful.
*   We define a TypeScript interface `Candidate` in `packages/shared/src/types.ts`.
*   The Backend imports it to validate MongoDB schemas.
*   The Frontend imports it to type props.
*   If you add a field `score` to the Shared type, the Frontend build will fail until you handle it. This eliminates "undefined is not a function" errors at runtime.

#### 4. Separation of `api` and `workers`
Although they are in the same `server` package, they run as different processes.
*   **Command 1:** `npm run start:api` (Starts Express on port 3000)
*   **Command 2:** `npm run start:worker` (Starts BullMQ consumer)

This ensures that heavy AI processing doesn't block the HTTP event loop of the API, keeping the dashboard snappy for the user.

#### 5. Caching Strategy
In `services/CacheService.ts`:
*   **Key:** `candidate:${candidateId}:score:job:${jobId}`
*   **Logic:**
    1.  When `score` is requested, check Redis.
    2.  If exists, return.
    3.  If not, call `OpenAI`, save result to Redis (with TTL), and return.

### Database & Redis Connection Handling

**Do not** create a new connection to MongoDB/Redis for every function import.
*   Create `src/config/database.ts` (singleton pattern).
*   Export `getDatabase()` and `getQueue()`.
*   This ensures efficient connection pooling for both the API and the Worker.

### Example Flow: `Sourcing Candidates`

1.  **Request:** React calls `POST /api/jobs/123/sourcing`.
2.  **Controller (`server/src/api/controllers`):** Validates input. Calls `QueueService.add('sourcing', { jobId: '123', query: '...' })`.
3.  **Queue Service:** Pushes job to Redis.
4.  **Response:** API returns `{ taskId: '...' }` immediately.
5.  **Worker (`server/src/workers`):** Picks up job.
6.  **Processor (`server/src/workers/processors`):** Calls `SourcingService.findCandidates(jobId, query)`.
7.  **Sourcing Service:**
    *   Uses `SerperProvider` to fetch raw data.
    *   Deduplicates against MongoDB.
    *   Saves new candidates to MongoDB.
8.  **Completion:** Worker updates Task status in DB to 'completed'.
9.  **Frontend:** A polling hook (`useTask(taskId)`) sees status 'completed' and refreshes the candidate list.
