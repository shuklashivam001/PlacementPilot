# PlacementPilot API reference

This reference follows the Express route files in `backend/src/routes/` and FastAPI routers in `ai-service/app/routers/`. Backend URLs use the `/api` prefix. JSON success responses generally use `{ "success": true, "data": ... }`; backend errors use `{ "success": false, "message": "..." }`. Zod validation failures also include an `errors` array. FastAPI errors use its `{ "detail": ... }` format.

## Backend API

Except for `GET /api/health`, auth register/login, all listed Express endpoints require `Authorization: Bearer <token>`. The `/api` limiter applies to every route. Auth endpoints have an additional auth limiter; code run/submit have an additional 10-per-minute per-IP limiter.

### Health and authentication

| Method and path | Auth | Request | Success response | Errors |
|---|---|---|---|---|
| `GET /api/health` | No | None | `success`, message, ISO timestamp | `500` |
| `POST /api/auth/register` | No | JSON `{name,email,password}`; name 2–60 chars, valid email, password 8–72 chars with letter and number | `201`, `{data:{user,token}}` | `400` invalid body, `409` duplicate email, `429`, `500` |
| `POST /api/auth/login` | No | JSON `{email,password}` | `200`, `{data:{user,token}}` | `400`, `401` invalid credentials, `429`, `500` |
| `GET /api/auth/me` | Bearer | None | `{data:{user:{id,name,email,role,createdAt}}}` | `401`, `429`, `500` |

### AI-backed backend routes

All require Bearer auth. AI-service network failures map to backend `503`, timeouts to `504`, and invalid/upstream failures to `502` unless a route-specific status is shown.

| Method and path | Request | Success response | Errors |
|---|---|---|---|
| `GET /api/ai/health` | None | `{data:{status:"ok"}}` | `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/jobs/analyze` | JSON `{description}`; 50–20,000 chars | `{data:{analysis:{role_title,company,experience_level,summary,required_skills,preferred_skills,eligibility_criteria,selection_rounds}}}` | `400`, `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/resume/analyze` | Multipart fields `resume` (one PDF, max 5 MB) and `job_description` (50–20,000 chars) | `{data:{analysis:{candidate_summary,matched_skills,skill_gaps,strengths,resume_improvements,interview_questions}}}` | `400`, `401`, `413`, `415`, `422`, `429`, `502`, `503`, `504` |
| `POST /api/ai/assessments` | JSON `{track:"aptitude"|"technical"|"coding",difficulty?:"easy"|"medium"|"hard"}` | `{data:{assessment,attemptToken}}`; answer key/explanation fields are removed from returned questions | `400`, `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/assessments/grade` | JSON `{attempt_token,answers}` where answers maps question IDs to selected answer strings | `{data:{score,total,results:[{id,prompt,correct,correct_answer,explanation}]}}` | `400` invalid/expired token, `401`, `404` token belongs to another user, `409` duplicate submission, `429`, `500` |
| `POST /api/ai/assessments/grade-code` | JSON `{attempt_token,answer}`; answer max 10,000 chars | `{data:{grade:{passed,score,feedback,strengths,improvements}}}` | `400` invalid/expired token, `401`, `404` token belongs to another user, `409` duplicate submission, `429`, `502`, `503`, `504` |
| `POST /api/ai/interviews` | JSON `{interview_type:"hr"|"technical"|"mixed",role,focus_areas?}` | `{data:{session:{title,questions:[{id,question,evaluation_focus}]}}}` | `400`, `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/interviews/answer` | JSON `{role,interview_type,question,evaluation_focus[],answer}`; answer 20–5,000 chars | `{data:{feedback:{score,overall_feedback,strengths,improvements,follow_up_question}}}` | `400`, `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/learning/ask` | JSON `{question}`; 5–2,000 chars | `{data:{answer,insufficient_context,sources:[{label,id,title,section,excerpt}]}}` | `400`, `401`, `429`, `502`, `503`, `504` |
| `POST /api/ai/planner` | JSON `{target_role?}`; max 120 chars | With no activity `{has_history:false,activities:[],plan:null,message}`; otherwise activities and `{plan:{overview,focus_areas,week_plan}}` | `400`, `401`, `429`, `502`, `503`, `504` |
| `GET /api/ai/progress` | None | `{data:{progress:{sample_size,assessments,interviews,top_weak_areas,recent_activities}}}` | `401`, `429`, `500` |

### Curated MCQ assessment

All `/api/assessment` endpoints require Bearer auth. Attempt read/write queries are scoped to the current user.

| Method and path | Request | Success response | Errors |
|---|---|---|---|
| `GET /api/assessment/topics` | None | `{data:{topics:string[]}}` | `401`, `429`, `500` |
| `POST /api/assessment/start` | JSON `{type:"aptitude"|"technical",topic?,difficulty?:"easy"|"medium"|"hard",count:5..30}` | `201`, `{data:{attemptId,mode,startedAt,questions}}`; questions omit `correctIndex` and `explanation` | `400` invalid body or insufficient matching bank, `401`, `429`, `500` |
| `POST /api/assessment/:attemptId/submit` | JSON `{answers:[{questionId,selectedIndex:0..3,timeSpentSec:0..3600}]}`; exactly one answer per question | `{data:{attemptId,score,total,results,topicBreakdown,submittedAt,durationSec}}`; review includes answer key after submit | `400` invalid body/ID/answer set, `401`, `404` not owned/not found, `409` already submitted, `429`, `500` |
| `GET /api/assessment/attempts` | None | `{data:{attempts:[{id,mode,score,totalQuestions,startedAt,submittedAt,durationSec,topicBreakdown}]}}`; newest 100 | `401`, `429`, `500` |
| `GET /api/assessment/attempts/:id` | None | `{data:{attempt}}`; unsent attempt returns summary and `submitted:false`, submitted attempt includes review | `400` malformed ID, `401`, `404` not owned/not found, `429`, `500` |

### Coding assessment

All `/api/coding` endpoints require Bearer auth. Source is limited to 20 KB and language must be `python`, `javascript`, `java`, or `cpp`. Run evaluates public tests; submit evaluates public and hidden tests. Hidden test inputs/expected outputs are never returned.

| Method and path | Request | Success response | Errors |
|---|---|---|---|
| `GET /api/coding/problems` | None | `{data:{problems:[{id,slug,title,difficulty,topics,statement}]}}` | `401`, `429`, `500` |
| `GET /api/coding/problems/:slug` | None | `{data:{problem:{id,slug,title,statement,difficulty,topics,constraints,starterCode,publicTestCases}}}` | `401`, `404`, `429`, `500` |
| `POST /api/coding/problems/:slug/run` | JSON `{language,sourceCode}` | `{data:{problem,results:[{caseIndex,passed,timeMs,memoryKb,status}],passedCount,total}}` for public tests | `400` body/language/source size, `401`, `404`, `429`, `502`, `503` runner unavailable/not configured, `504` timeout |
| `POST /api/coding/problems/:slug/submit` | JSON `{language,sourceCode}` | `201`, `{data:{id,problem,language,passedCount,total,results,createdAt}}`; case results do not include hidden input/expected output | `400`, `401`, `404`, `429`, `502`, `503`, `504`, `500` |
| `GET /api/coding/submissions` | None | `{data:{submissions:[{id,problem,language,passedCount,total,results,createdAt}]}}`; current user’s newest 50 | `401`, `429`, `500` |

### Shared backend errors

The global error handler returns `400` for malformed JSON and validation/Mongoose validation errors, `401` for missing/invalid Bearer auth, and `500` for unexpected server errors (`Internal server error` in production). The API limiter returns `429`. Individual routes may additionally return the statuses listed above.

## AI service API

These routes are called by the backend. `GET /health` is unauthenticated. All `/internal/*` routes require `X-Internal-Key` matching the AI service key. FastAPI validation errors use `422`; wrong internal key is `401`; LLM unavailable is `503`; invalid provider output is `502` where checked.

| Method and path | Request | Success response | Errors |
|---|---|---|---|
| `GET /health` | None | `{status:"ok"}` | — |
| `GET /internal/llm-check` | Internal key header | `{status:"ok",reply}` | `401`, `503` |
| `POST /internal/jobs/analyze` | JSON `{description}` (50–20,000 chars) | `{status:"ok",analysis}` | `401`, `422`, `502`, `503` |
| `POST /internal/resume/analyze` | Multipart `resume` PDF and `job_description` (50–20,000 chars) | `{status:"ok",analysis}` | `401`, `413` (size/pages), `415`, `422`, `502`, `503` |
| `POST /internal/assessments/generate` | JSON `{track,difficulty}` | `{status:"ok",assessment}`; internal MCQ output includes answer keys for backend filtering | `401`, `422`, `502`, `503` |
| `POST /internal/assessments/grade-code` | JSON `{prompt,rubric,answer}` | `{status:"ok",grade}` | `401`, `422`, `503` |
| `POST /internal/interviews/start` | JSON `{interview_type,role,focus_areas?}` | `{status:"ok",session:{title,questions}}` | `401`, `422`, `502`, `503` |
| `POST /internal/interviews/answer` | JSON `{role,interview_type,question,evaluation_focus[],answer}` | `{status:"ok",feedback}` | `401`, `422`, `503` |
| `POST /internal/learning/ask` | JSON `{question}` | `{status:"ok",answer,insufficient_context,sources}` | `401`, `422`, `502`, `503` |
| `POST /internal/planner/generate` | JSON `{target_role,activities[]}` | `{status:"ok",plan:{overview,focus_areas,week_plan}}` | `401`, `422`, `503` |

AI service schema constraints and field bounds are defined in `ai-service/app/schemas.py`; the source route definitions are in `ai-service/app/routers/`.
