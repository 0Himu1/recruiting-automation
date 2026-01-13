Here is the content of the PDF converted into a Markdown file, preserving the text content exactly as presented while applying standard Markdown formatting for structure.

---

Lead MERN Stack Engineering Assignment 

Overview 

* 
**Duration:** 3 Days 


* 
**Level:** Lead / Senior Engineer 


* 
**Stack:** MongoDB, Express.js, React, Node.js, Redis, Background Jobs, AI Integration 



What You'll Build 

A recruiting automation system focused on AI-powered workflows and background job processing. 

Technical Requirements 

1. Job Management API 

Create a basic API to manage job openings. 

**Endpoints:** 

* 
`POST /api/jobs` - Create a new job 


* 
`GET /api/jobs` - List all jobs 


* 
`GET /api/jobs/:id` - Get job details 



Design an appropriate schema for jobs. 

2. Candidate Sourcing (Web Scraping/Search APIs) 

Implement a service that finds candidates using search or scraping APIs. 

**Recommended APIs (choose one):** 

* Serper API - Google Search API 


* Apify 


* ScrapingBee 


* Or any similar service 



**Endpoint:** `POST /api/jobs/jobId/sourcing-tasks` 

**Request Body:** 

```javascript
{
  "query": "Node.js Developer Remote", // optional
  "limit": 10 // optional, default: 10
}

```



**Response (Background job initiated):** 

```javascript
{
  "success": true,
  "data": {
    "taskId": "task_507f1f77bcf86cd799439011",
    "status": "queued"
  }
}

```



**Check Task Status:** `GET /api/tasks/:taskId` 

Design an appropriate schema for candidates. 

**Requirements:** 

* Run sourcing as a background job (non-blocking) 


* Deduplicate candidates by LinkedIn URL 


* Handle API rate limits gracefully 


* Design for easy addition of new sourcing providers 



**Also add:** `GET /api/jobs/jobId/candidates` - List candidates for a job 

3. AI-Powered Candidate Scoring 

Score how well candidates match job requirements using AI. 

**Endpoint:** `POST /api/candidates/:id/scores` 

**AI Task:** Compare candidate profile against job requirements and description. Design an appropriate response structure with score and reasoning. 

**Requirements:** 

* Use any AI API (OpenAI, Anthropic, Google, etc.) 


* Implement Redis caching to avoid re-scoring 


* Store scores in MongoDB 


* Handle AI API failures 



4. Automated Candidate Engagement 

Automate personalized outreach using background workers. 

**Endpoint:** `POST /api/candidates/:id/outreach` 

**Request Body:** 

```javascript
{
  "jobId": "507f1f77bcf86cd799439011"
}

```



**Response:** 

```javascript
{
  "success": true,
  "data": {
    "taskId": "task_507f1f77bcf86cd799439014",
    "status": "queued"
  }
}

```



**Worker Responsibilities:** 

1. Generate personalized message using AI 


2. Save message to database 


3. Track status (pending → sent → failed) 


4. Implement retry logic 



Design an appropriate schema for messages. 

**Must Use:** 

* BullMQ, Agenda, or similar job queue 


* Redis as queue backend 


* Worker runs in separate process from API 



5. Candidate Response Handling 

Simulate candidate responses and classify intent using AI. 

**Endpoint:** `POST /api/candidates/:id/responses` 

**Request Body:** 

```javascript
{
  "message": "Yes, I'm very interested!"
}

```



**Processing:** 

* Use AI to classify intent (interested / not interested) 


* Update candidate status if interested 


* Generate mock scheduling link 



Design an appropriate response structure. 

6. Caching with Redis 

Implement strategic caching to optimize performance and reduce AI API costs. Document your caching strategy in the README. 

7. Admin Dashboard (React) 

Build a simple interface with these features: 

**Pages:** 

1. 
**Jobs List** - View jobs, create new job 


2. 
**Job Details** - View job, trigger candidate sourcing, see candidates 


3. 
**Candidate List** - View sourced candidates with scores 


4. 
**Candidate Details** - View profile, score, messages, trigger outreach 



**Guidelines:** 

* Use any UI library (Material-UI, Chakra, Tailwind) 


* Focus on functionality over design 


* Show loading states 


* Display errors clearly 


* No authentication needed 



Deliverables 

**Repository Structure** Choose your approach and explain why in your README: 

* Monorepo (backend + frontend together) 


* Separate repos (backend and frontend separate) 



**Documentation** Your README should explain: 

* How to set up and run the project 


* Your architecture and design decisions 


* Which external APIs and AI services you used 


* How background jobs work 


* Your caching strategy 


* Repository structure choice and tradeoffs 


* What you'd improve for production 


* Include any additional documentation you think is necessary. 



Submission 

**Ensure:** 

* [ ] Code runs without errors 


* [ ] README explains setup and architecture 


* [ ] Background worker can be started 


* [ ] Complete flow works: Create job → Source candidates → Score → Outreach 



Share your repository link(s) when ready. Good luck! 

---

Would you like me to help you create an architecture diagram or a database schema to get started with this assignment?