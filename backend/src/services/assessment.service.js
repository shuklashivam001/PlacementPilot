import ApiError from '../utils/ApiError.js';
import Attempt from '../models/Attempt.model.js';
import Question from '../models/Question.model.js';

export function scoreAssessment(questions, answers) {
  const answerMap = new Map(answers.map((answer) => [String(answer.questionId), answer]));
  const topicMap = new Map();
  const results = questions.map((question) => {
    const answer = answerMap.get(String(question.questionId));
    const correct = Boolean(answer && answer.selectedIndex === question.correctIndex);
    const current = topicMap.get(question.topic) || { topic: question.topic, correct: 0, total: 0 };
    current.total += 1;
    if (correct) current.correct += 1;
    topicMap.set(question.topic, current);
    return {
      questionId: String(question.questionId), text: question.text, options: question.options,
      selectedIndex: answer?.selectedIndex ?? null, correctIndex: question.correctIndex,
      correct, explanation: question.explanation, topic: question.topic,
    };
  });
  const score = results.filter((item) => item.correct).length;
  return { score, total: questions.length, results, topicBreakdown: [...topicMap.values()] };
}

const questionForClient = (question) => ({
  questionId: String(question.questionId), topic: question.topic, difficulty: question.difficulty,
  text: question.text, options: question.options, tags: question.tags,
});

export async function getTopics() {
  const topics = await Question.distinct('topic', { type: { $in: ['aptitude', 'technical'] } });
  return topics.sort((a, b) => a.localeCompare(b));
}

export async function startAssessment(userId, criteria) {
  const filter = { type: criteria.type };
  if (criteria.topic) filter.topic = criteria.topic;
  if (criteria.difficulty) filter.difficulty = criteria.difficulty;
  const available = await Question.find(filter).lean();
  if (available.length < criteria.count) {
    throw new ApiError(400, `Only ${available.length} questions match; choose a smaller count or broader filters`);
  }
  const selected = available.sort(() => Math.random() - 0.5).slice(0, criteria.count);
  const snapshots = selected.map((question) => ({
    questionId: question._id, type: question.type, topic: question.topic, difficulty: question.difficulty,
    text: question.text, options: question.options, correctIndex: question.correctIndex,
    explanation: question.explanation, tags: question.tags,
  }));
  const startedAt = new Date();
  const attempt = await Attempt.create({ user: userId, mode: criteria.type, questions: snapshots, totalQuestions: snapshots.length, startedAt });
  return { attemptId: String(attempt._id), mode: attempt.mode, startedAt, questions: snapshots.map(questionForClient) };
}

export async function submitAssessment(userId, attemptId, answers) {
  const attempt = await Attempt.findOne({ _id: attemptId, user: userId });
  if (!attempt) throw new ApiError(404, 'Attempt not found');
  if (attempt.submittedAt) throw new ApiError(409, 'This attempt has already been submitted');
  const expected = new Set(attempt.questions.map((question) => String(question.questionId)));
  if (answers.length !== expected.size || new Set(answers.map((answer) => answer.questionId)).size !== answers.length || answers.some((answer) => !expected.has(answer.questionId))) {
    throw new ApiError(400, 'Submit exactly one answer for every question in this attempt');
  }
  const scored = scoreAssessment(attempt.questions, answers);
  const submittedAt = new Date();
  attempt.answers = answers;
  attempt.score = scored.score;
  attempt.topicBreakdown = scored.topicBreakdown;
  attempt.submittedAt = submittedAt;
  attempt.durationSec = Math.max(0, Math.floor((submittedAt - attempt.startedAt) / 1000));
  await attempt.save();
  return { ...scored, attemptId: String(attempt._id), submittedAt, durationSec: attempt.durationSec };
}

const summary = (attempt) => ({
  id: String(attempt._id), mode: attempt.mode, score: attempt.score,
  totalQuestions: attempt.totalQuestions, startedAt: attempt.startedAt,
  submittedAt: attempt.submittedAt, durationSec: attempt.durationSec,
  topicBreakdown: attempt.topicBreakdown,
});

export async function listAttempts(userId) {
  const attempts = await Attempt.find({ user: userId }).sort({ createdAt: -1 }).limit(100).lean();
  return attempts.map(summary);
}

export async function getAttempt(userId, attemptId) {
  const attempt = await Attempt.findOne({ _id: attemptId, user: userId }).lean();
  if (!attempt) throw new ApiError(404, 'Attempt not found');
  const base = summary(attempt);
  if (!attempt.submittedAt) return { ...base, submitted: false };
  const scored = scoreAssessment(attempt.questions, attempt.answers);
  return { ...base, submitted: true, ...scored, submittedAt: attempt.submittedAt, durationSec: attempt.durationSec };
}
