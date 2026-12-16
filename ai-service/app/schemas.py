from pydantic import BaseModel, ConfigDict, Field


class JobDescriptionRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=50, max_length=20_000)


class JobRoleOverview(BaseModel):
    job_title: str = Field(min_length=1, max_length=160)
    company: str = Field(default="Not specified", max_length=160)
    location: str = Field(default="Not specified", max_length=160)
    experience_required: str = Field(default="Not specified", max_length=160)
    summary: str = Field(min_length=1, max_length=1200)


class JobTechnicalSkills(BaseModel):
    programming_languages: list[str] = Field(max_length=20)
    frameworks_and_libraries: list[str] = Field(max_length=20)
    databases: list[str] = Field(max_length=20)
    development_tools: list[str] = Field(max_length=20)
    other_requirements: list[str] = Field(max_length=20)


class JobEligibility(BaseModel):
    educational_qualification: str = Field(default="Not specified", max_length=300)
    degree_or_specialization: str = Field(default="Not specified", max_length=300)
    minimum_academics: str = Field(default="Not specified", max_length=300)
    backlog_criteria: str = Field(default="Not specified", max_length=300)
    experience_requirements: str = Field(default="Not specified", max_length=300)
    other_conditions: list[str] = Field(max_length=15)


class JobDescriptionAnalysis(BaseModel):
    role_overview: JobRoleOverview
    technical_skills: JobTechnicalSkills
    soft_skills: list[str] = Field(max_length=20)
    eligibility: JobEligibility
    responsibilities: list[str] = Field(max_length=20)
    selection_stages: list[str] = Field(max_length=15)
    keywords: list[str] = Field(max_length=30)
    preparation_plan: list[str] = Field(min_length=1, max_length=10)


class SkillGap(BaseModel):
    skill: str = Field(min_length=1, max_length=120)
    importance: str = Field(min_length=1, max_length=40)
    suggestion: str = Field(min_length=1, max_length=500)


class ResumeGapAnalysis(BaseModel):
    candidate_summary: str = Field(min_length=1, max_length=1200)
    matched_skills: list[str] = Field(max_length=30)
    skill_gaps: list[SkillGap] = Field(max_length=30)
    strengths: list[str] = Field(max_length=15)
    resume_improvements: list[str] = Field(max_length=15)
    interview_questions: list[str] = Field(max_length=10)


class AssessmentRequest(BaseModel):
    track: str = Field(pattern="^(aptitude|technical|coding)$")
    difficulty: str = Field(default="medium", pattern="^(easy|medium|hard)$")


class AssessmentQuestion(BaseModel):
    id: str = Field(min_length=1, max_length=30)
    prompt: str = Field(min_length=1, max_length=1500)
    options: list[str] = Field(default_factory=list, max_length=6)
    correct_answer: str = Field(default="", max_length=500)
    explanation: str = Field(default="", max_length=1000)
    starter_code: str = Field(default="", max_length=3000)
    rubric: list[str] = Field(default_factory=list, max_length=10)


class GeneratedAssessment(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    instructions: str = Field(min_length=1, max_length=500)
    questions: list[AssessmentQuestion] = Field(min_length=1, max_length=10)


class AssessmentGradeRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=1500)
    rubric: list[str] = Field(min_length=1, max_length=10)
    answer: str = Field(min_length=1, max_length=10_000)


class AssessmentGrade(BaseModel):
    passed: bool
    score: int = Field(ge=0, le=100)
    feedback: str = Field(min_length=1, max_length=1200)
    strengths: list[str] = Field(max_length=10)
    improvements: list[str] = Field(max_length=10)


class InterviewRequest(BaseModel):
    interview_type: str = Field(pattern="^(hr|technical|mixed)$")
    role: str = Field(min_length=2, max_length=120)
    focus_areas: str = Field(default="", max_length=2000)


class InterviewQuestion(BaseModel):
    id: str = Field(min_length=1, max_length=30)
    question: str = Field(min_length=1, max_length=1200)
    evaluation_focus: list[str] = Field(min_length=1, max_length=8)


class InterviewSession(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    questions: list[InterviewQuestion] = Field(min_length=3, max_length=7)


class InterviewAnswerRequest(BaseModel):
    role: str = Field(min_length=2, max_length=120)
    interview_type: str = Field(pattern="^(hr|technical|mixed)$")
    question: str = Field(min_length=1, max_length=1200)
    evaluation_focus: list[str] = Field(min_length=1, max_length=8)
    answer: str = Field(min_length=20, max_length=5000)


class InterviewFeedback(BaseModel):
    score: int = Field(ge=0, le=100)
    overall_feedback: str = Field(min_length=1, max_length=1200)
    strengths: list[str] = Field(max_length=8)
    improvements: list[str] = Field(max_length=8)
    follow_up_question: str = Field(default="", max_length=800)


class LearningQuestion(BaseModel):
    question: str = Field(min_length=5, max_length=2000)


class LearningAnswer(BaseModel):
    answer: str = Field(min_length=1, max_length=4000)
    insufficient_context: bool
    citations: list[str] = Field(max_length=4)


class PlannerActivity(BaseModel):
    kind: str = Field(pattern="^(assessment|interview)$")
    category: str = Field(min_length=1, max_length=40)
    title: str = Field(min_length=1, max_length=160)
    score: int = Field(ge=0, le=100)
    strengths: list[str] = Field(max_length=10)
    weak_areas: list[str] = Field(max_length=10)
    created_at: str = Field(max_length=40)


class PlannerRequest(BaseModel):
    target_role: str = Field(default="", max_length=120)
    activities: list[PlannerActivity] = Field(min_length=1, max_length=20)


class PlannerFocusArea(BaseModel):
    topic: str = Field(min_length=1, max_length=120)
    priority: str = Field(pattern="^(high|medium|low)$")
    reason: str = Field(min_length=1, max_length=500)
    action: str = Field(min_length=1, max_length=500)


class PlannerDay(BaseModel):
    day: str = Field(min_length=1, max_length=30)
    tasks: list[str] = Field(min_length=1, max_length=4)


class PreparationPlan(BaseModel):
    overview: str = Field(min_length=1, max_length=1000)
    focus_areas: list[PlannerFocusArea] = Field(min_length=1, max_length=5)
    week_plan: list[PlannerDay] = Field(min_length=5, max_length=7)
