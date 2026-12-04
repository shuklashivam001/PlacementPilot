import ApiError from '../utils/ApiError.js';
import CodingProblem from '../models/CodingProblem.model.js';
import Submission from '../models/Submission.model.js';
import { evaluateTestCases } from '../utils/codeVerdict.js';
import { isCodeRunnerConfigured, runCode } from './codeRunner/index.js';

const languageNames = ['python', 'javascript', 'java', 'cpp'];

function publicProblem(problem) {
  return {
    id: String(problem._id), slug: problem.slug, title: problem.title,
    statement: problem.statement, difficulty: problem.difficulty,
    topics: problem.topics, constraints: problem.constraints,
    starterCode: problem.starterCode,
    publicTestCases: problem.publicTestCases.map((testCase, index) => ({ caseIndex: index, input: testCase.input, expectedOutput: testCase.expectedOutput })),
  };
}

export async function listProblems() {
  const problems = await CodingProblem.find().select('slug title difficulty topics statement').sort({ difficulty: 1, title: 1 }).lean();
  return problems.map(({ _id, slug, title, difficulty, topics, statement }) => ({ id: String(_id), slug, title, difficulty, topics, statement }));
}

export async function getProblem(slug) {
  const problem = await CodingProblem.findOne({ slug }).lean();
  if (!problem) throw new ApiError(404, 'Coding problem not found');
  return publicProblem(problem);
}

async function execute(problem, language, sourceCode, cases) {
  if (!isCodeRunnerConfigured()) throw new ApiError(503, 'Code runner not configured');
  const results = await evaluateTestCases(cases, sourceCode, language, runCode);
  return { results, passedCount: results.filter((result) => result.passed).length, total: cases.length };
}

export async function runPublicCases(slug, { language, sourceCode }) {
  const problem = await CodingProblem.findOne({ slug }).lean();
  if (!problem) throw new ApiError(404, 'Coding problem not found');
  const verdict = await execute(problem, language, sourceCode, problem.publicTestCases);
  return { problem: { slug: problem.slug, title: problem.title }, ...verdict };
}

export async function submitSolution(userId, slug, { language, sourceCode }) {
  const problem = await CodingProblem.findOne({ slug });
  if (!problem) throw new ApiError(404, 'Coding problem not found');
  const verdict = await execute(problem, language, sourceCode, [...problem.publicTestCases, ...problem.hiddenTestCases]);
  const submission = await Submission.create({
    user: userId, problem: problem._id, language, sourceCode,
    results: verdict.results, passedCount: verdict.passedCount, total: verdict.total,
  });
  return {
    id: String(submission._id), problem: { slug: problem.slug, title: problem.title },
    language, passedCount: submission.passedCount, total: submission.total,
    results: submission.results.map((result) => result.toObject()), createdAt: submission.createdAt,
  };
}

export async function listSubmissions(userId) {
  const submissions = await Submission.find({ user: userId })
    .populate('problem', 'slug title').sort({ createdAt: -1 }).limit(50).lean();
  return submissions.map((item) => ({
    id: String(item._id), problem: item.problem ? { slug: item.problem.slug, title: item.problem.title } : null,
    language: languageNames.includes(item.language) ? item.language : null,
    passedCount: item.passedCount, total: item.total, results: item.results,
    createdAt: item.createdAt,
  }));
}
