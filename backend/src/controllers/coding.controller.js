import * as codingService from '../services/coding.service.js';

export const problems = async (_req, res) => {
  res.json({ success: true, data: { problems: await codingService.listProblems() } });
};

export const problem = async (req, res) => {
  res.json({ success: true, data: { problem: await codingService.getProblem(req.params.slug) } });
};

export const run = async (req, res) => {
  res.json({ success: true, data: await codingService.runPublicCases(req.params.slug, req.body) });
};

export const submit = async (req, res) => {
  res.status(201).json({ success: true, data: await codingService.submitSolution(req.user._id, req.params.slug, req.body) });
};

export const submissions = async (req, res) => {
  res.json({ success: true, data: { submissions: await codingService.listSubmissions(req.user._id) } });
};
