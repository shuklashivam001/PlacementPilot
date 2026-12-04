import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAssessment } from '../src/services/assessment.service.js';

test('server scoring computes total and per-topic counts from answer keys', () => {
  const questions = [
    { questionId: 'q1', topic: 'Quantitative', text: '2+2?', options: ['3', '4', '5', '6'], correctIndex: 1, explanation: '2 + 2 = 4.' },
    { questionId: 'q2', topic: 'Quantitative', text: '3+1?', options: ['3', '4', '5', '6'], correctIndex: 1, explanation: '3 + 1 = 4.' },
    { questionId: 'q3', topic: 'Verbal', text: 'Opposite of up?', options: ['Left', 'Down', 'Near', 'Fast'], correctIndex: 1, explanation: 'Down is the opposite of up.' },
  ];
  const result = scoreAssessment(questions, [
    { questionId: 'q1', selectedIndex: 1 },
    { questionId: 'q2', selectedIndex: 0 },
    { questionId: 'q3', selectedIndex: 1 },
  ]);
  assert.equal(result.score, 2);
  assert.equal(result.total, 3);
  assert.deepEqual(result.topicBreakdown, [
    { topic: 'Quantitative', correct: 1, total: 2 },
    { topic: 'Verbal', correct: 1, total: 1 },
  ]);
  assert.equal(result.results[1].correct, false);
});
