import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

const requestAiService = async (path, { method = 'GET', body, timeoutMs = 5000 } = {}) => {
  if (!env.aiServiceKey) {
    throw new ApiError(503, 'AI service is not configured');
  }

  let response;
  try {
    const headers = { 'X-Internal-Key': env.aiServiceKey };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    response = await fetch(`${env.aiServiceUrl.replace(/\/+$/, '')}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (isTimeout(error)) {
      throw new ApiError(504, 'AI service request timed out');
    }
    throw new ApiError(503, 'AI service is unavailable');
  }

  if (!response.ok) {
    throw new ApiError(502, 'AI service returned an unsuccessful response');
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (isTimeout(error)) {
      throw new ApiError(504, 'AI service request timed out');
    }
    throw new ApiError(502, 'AI service returned an invalid response');
  }

  if (!data || data.status !== 'ok') {
    throw new ApiError(502, 'AI service returned an invalid response');
  }

  return data;
};

const isTimeout = (error) =>
  error?.name === 'TimeoutError' || error?.name === 'AbortError';

export const getAiServiceHealth = () => requestAiService('/health');

export const analyzeJobDescription = (description) =>
  requestAiService(
    '/internal/jobs/analyze',
    { method: 'POST', body: { description }, timeoutMs: 125_000 },
  ).then((data) => {
    if (!data.analysis || typeof data.analysis !== 'object') {
      throw new ApiError(502, 'AI service returned an invalid analysis');
    }

    const listFields = ['soft_skills', 'responsibilities', 'selection_stages', 'keywords', 'preparation_plan'];
    const technicalFields = [
      'programming_languages', 'frameworks_and_libraries', 'databases',
      'development_tools', 'other_requirements',
    ];
    const overview = data.analysis.role_overview;
    const eligibility = data.analysis.eligibility;
    const isString = (value) => typeof value === 'string';
    const isStringList = (value) => Array.isArray(value) && value.every(isString);
    const isValid = overview && eligibility && data.analysis.technical_skills &&
      ['job_title', 'company', 'location', 'experience_required', 'summary'].every((field) => isString(overview[field])) &&
      ['educational_qualification', 'degree_or_specialization', 'minimum_academics', 'backlog_criteria', 'experience_requirements']
        .every((field) => isString(eligibility[field])) &&
      isStringList(eligibility.other_conditions) &&
      technicalFields.every((field) => isStringList(data.analysis.technical_skills[field])) &&
      listFields.every((field) => isStringList(data.analysis[field]));
    if (!isValid) throw new ApiError(502, 'AI service returned an invalid analysis');
    return data.analysis;
  });

export const analyzeResume = async (resume, jobDescription) => {
  if (!env.aiServiceKey) throw new ApiError(503, 'AI service is not configured');
  let response;
  const form = new FormData();
  form.append('resume', new Blob([resume.buffer], { type: 'application/pdf' }), 'resume.pdf');
  form.append('job_description', jobDescription);
  try {
    response = await fetch(`${env.aiServiceUrl.replace(/\/+$/, '')}/internal/resume/analyze`, {
      method: 'POST',
      headers: { 'X-Internal-Key': env.aiServiceKey },
      body: form,
      signal: AbortSignal.timeout(125_000),
    });
  } catch (error) {
    if (isTimeout(error)) throw new ApiError(504, 'AI service request timed out');
    throw new ApiError(503, 'AI service is unavailable');
  }
  if (!response.ok) throw new ApiError(response.status === 413 || response.status === 415 || response.status === 422 ? response.status : 502, 'AI service could not process this resume');
  let data;
  try { data = await response.json(); } catch { throw new ApiError(502, 'AI service returned an invalid response'); }
  const analysis = data?.analysis;
  if (data?.status !== 'ok' || !analysis || typeof analysis.candidate_summary !== 'string' ||
      !Array.isArray(analysis.matched_skills) || !Array.isArray(analysis.skill_gaps) ||
      !Array.isArray(analysis.strengths) || !Array.isArray(analysis.resume_improvements) ||
      !Array.isArray(analysis.interview_questions)) {
    throw new ApiError(502, 'AI service returned an invalid analysis');
  }
  return analysis;
};

export const generateAssessment = async (track, difficulty) => {
  const data = await requestAiService('/internal/assessments/generate', {
    method: 'POST', body: { track, difficulty }, timeoutMs: 125_000,
  });
  const assessment = data.assessment;
  if (typeof assessment?.title !== 'string' || !Array.isArray(assessment.questions) || !assessment.questions.length) {
    throw new ApiError(502, 'AI service returned an invalid assessment');
  }
  if (track === 'coding') {
    if (assessment.questions.length !== 1 || !Array.isArray(assessment.questions[0].rubric)) {
      throw new ApiError(502, 'AI service returned an invalid assessment');
    }
  } else if (assessment.questions.length !== 5 || assessment.questions.some((q) =>
    !Array.isArray(q.options) || q.options.length !== 4 || !q.options.includes(q.correct_answer) || typeof q.explanation !== 'string')) {
    throw new ApiError(502, 'AI service returned an invalid assessment');
  }
  return assessment;
};

export const gradeCodingAnswer = async ({ prompt, rubric, answer }) => {
  const data = await requestAiService('/internal/assessments/grade-code', {
    method: 'POST', body: { prompt, rubric, answer }, timeoutMs: 125_000,
  });
  const grade = data.grade;
  if (typeof grade?.passed !== 'boolean' || !Number.isInteger(grade.score) ||
      typeof grade.feedback !== 'string' || !Array.isArray(grade.strengths) || !Array.isArray(grade.improvements)) {
    throw new ApiError(502, 'AI service returned an invalid code review');
  }
  return grade;
};

export const startMockInterview = async (details) => {
  const data = await requestAiService('/internal/interviews/start', {
    method: 'POST', body: details, timeoutMs: 125_000,
  });
  const session = data.session;
  if (typeof session?.title !== 'string' || !Array.isArray(session.questions) || session.questions.length !== 5 ||
      session.questions.some((item) => typeof item.id !== 'string' || typeof item.question !== 'string' || !Array.isArray(item.evaluation_focus))) {
    throw new ApiError(502, 'AI service returned an invalid interview');
  }
  return session;
};

export const reviewInterviewAnswer = async (details) => {
  const data = await requestAiService('/internal/interviews/answer', {
    method: 'POST', body: details, timeoutMs: 125_000,
  });
  const feedback = data.feedback;
  if (!Number.isInteger(feedback?.score) || feedback.score < 0 || feedback.score > 100 ||
      typeof feedback.overall_feedback !== 'string' || !Array.isArray(feedback.strengths) ||
      !Array.isArray(feedback.improvements) || typeof feedback.follow_up_question !== 'string') {
    throw new ApiError(502, 'AI service returned invalid interview feedback');
  }
  return feedback;
};

export const askLearningAssistant = async (question) => {
  const data = await requestAiService('/internal/learning/ask', {
    method: 'POST', body: { question }, timeoutMs: 125_000,
  });
  if (typeof data.answer !== 'string' || typeof data.insufficient_context !== 'boolean' || !Array.isArray(data.sources) ||
      data.sources.some((source) => typeof source.label !== 'string' || typeof source.title !== 'string' ||
        typeof source.section !== 'string' || typeof source.id !== 'string' || typeof source.excerpt !== 'string')) {
    throw new ApiError(502, 'AI service returned an invalid learning answer');
  }
  return { answer: data.answer, insufficient_context: data.insufficient_context, sources: data.sources };
};

export const generatePreparationPlan = async (targetRole, activities) => {
  const data = await requestAiService('/internal/planner/generate', {
    method: 'POST',
    body: {
      target_role: targetRole,
      activities: [...activities].reverse().map((activity) => ({
        kind: activity.kind,
        category: activity.category,
        title: activity.title,
        score: activity.score,
        strengths: activity.strengths,
        weak_areas: activity.weakAreas,
        created_at: activity.createdAt.toISOString(),
      })),
    },
    timeoutMs: 125_000,
  });
  const plan = data.plan;
  if (typeof plan?.overview !== 'string' || !Array.isArray(plan.focus_areas) || !plan.focus_areas.length ||
      !Array.isArray(plan.week_plan) || plan.week_plan.length < 5 ||
      plan.focus_areas.some((area) => typeof area.topic !== 'string' || !['high', 'medium', 'low'].includes(area.priority) || typeof area.reason !== 'string' || typeof area.action !== 'string') ||
      plan.week_plan.some((day) => typeof day.day !== 'string' || !Array.isArray(day.tasks))) {
    throw new ApiError(502, 'AI service returned an invalid preparation plan');
  }
  return plan;
};
