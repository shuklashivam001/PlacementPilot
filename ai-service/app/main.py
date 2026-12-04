from fastapi import FastAPI

from app.config import load_settings
from app.llm.gemini import GeminiLLM
from app.routers.health import router as health_router
from app.routers.jobs import router as jobs_router
from app.routers.resume import router as resume_router
from app.routers.assessments import router as assessments_router
from app.routers.interviews import router as interviews_router
from app.routers.learning import router as learning_router
from app.routers.planner import router as planner_router


settings = load_settings()
llm = GeminiLLM(api_key=settings.gemini_api_key, model=settings.llm_model)

app = FastAPI(title="PlacementPilot AI Service")
app.state.settings = settings
app.state.llm = llm
app.include_router(health_router)
app.include_router(jobs_router)
app.include_router(resume_router)
app.include_router(assessments_router)
app.include_router(interviews_router)
app.include_router(learning_router)
app.include_router(planner_router)
