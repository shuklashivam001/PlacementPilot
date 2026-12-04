import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const formatTime = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

function AssessmentPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [history, setHistory] = useState([]);
  const [type, setType] = useState('aptitude');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [count, setCount] = useState(10);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    const response = await apiRequest('/assessment/attempts', { token });
    setHistory(response.data.attempts);
  }, [token]);

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/assessment/topics', { token }), apiRequest('/assessment/attempts', { token })])
      .then(([topicsResponse, historyResponse]) => {
        if (!active) return;
        setTopics(topicsResponse.data.topics);
        setHistory(historyResponse.data.attempts);
      })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!attempt) return undefined;
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - new Date(attempt.startedAt).getTime()) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [attempt]);

  const aptitudeTopics = ['Quantitative', 'Logical Reasoning', 'Verbal'];
  const technicalTopics = ['DSA Basics', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP', 'SQL', 'Programming Fundamentals'];
  const availableTopics = useMemo(() => topics.filter((item) => (type === 'aptitude' ? aptitudeTopics : technicalTopics).includes(item)), [topics, type]);

  async function start(event) {
    event.preventDefault();
    setLoading(true); setError(''); setAttempt(null); setAnswers({}); setIndex(0);
    try {
      const response = await apiRequest('/assessment/start', { token, method: 'POST', body: JSON.stringify({ type, ...(topic ? { topic } : {}), ...(difficulty ? { difficulty } : {}), count }) });
      setAttempt(response.data);
      setElapsed(0);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  async function submit() {
    if (!window.confirm('Submit this assessment now? You will not be able to change answers afterward.')) return;
    setLoading(true); setError('');
    try {
      const response = await apiRequest(`/assessment/${attempt.attemptId}/submit`, {
        token, method: 'POST',
        body: JSON.stringify({ answers: attempt.questions.map((question) => ({ questionId: question.questionId, selectedIndex: answers[question.questionId], timeSpentSec: 0 })) }),
      });
      navigate(`/assessments/${attempt.attemptId}/result`, { state: { result: response.data } });
      await loadHistory();
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  const question = attempt?.questions[index];

  return <div className="tool-page">
    <PageHeader eyebrow="Placement preparation · MCQ assessment" title="Practice, one question at a time." subtitle="Choose aptitude or technical questions. Your answers are scored by the server after submission." />
    <ErrorMessage>{error}</ErrorMessage>
    {!attempt ? <div className="assessment-layout">
      <section className="analysis-input-card" id="assessment-setup">
        <h2>Build a practice set</h2>
        <form className="analysis-form" onSubmit={start}>
          <label className="field__label" htmlFor="assessment-type">Question type</label>
          <select id="assessment-type" className="field__input" value={type} onChange={(event) => { setType(event.target.value); setTopic(''); }} disabled={loading}>
            <option value="aptitude">Aptitude</option><option value="technical">Technical</option>
          </select>
          <label className="field__label" htmlFor="assessment-topic">Topic</label>
          <select id="assessment-topic" className="field__input" value={topic} onChange={(event) => setTopic(event.target.value)} disabled={loading}>
            <option value="">All topics</option>{availableTopics.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <label className="field__label" htmlFor="assessment-difficulty">Difficulty</label>
          <select id="assessment-difficulty" className="field__input" value={difficulty} onChange={(event) => setDifficulty(event.target.value)} disabled={loading}>
            <option value="">Any difficulty</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select>
          <label className="field__label" htmlFor="assessment-count">Questions (5–30)</label>
          <input id="assessment-count" className="field__input" type="number" min="5" max="30" value={count} onChange={(event) => setCount(Number(event.target.value))} disabled={loading} />
          <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Starting…' : 'Start assessment'}</button>
        </form>
      </section>
      <section className="analysis-result-card">
        <h2>Attempt history</h2>
        {history.length ? <ul className="assessment-history">{history.map((item) => <li key={item.id}>
          <div><strong>{item.mode === 'aptitude' ? 'Aptitude' : 'Technical'} · {item.score === null ? 'In progress' : `${item.score}/${item.totalQuestions}`}</strong><span>{new Date(item.startedAt).toLocaleString()}</span></div>
          {item.submittedAt && <Link to={`/assessments/${item.id}/result`}>Review result</Link>}
        </li>)}</ul> : <div className="friendly-empty"><span aria-hidden="true">✦</span><div><strong>No attempts yet</strong><p>Start a short practice set and your results will be saved here.</p></div><a className="button button--quiet button--small" href="#assessment-setup">Start practicing</a></div>}
      </section>
    </div> : <section className="analysis-result-card assessment-runner" aria-live="polite">
      <div className="assessment-runner__top"><p className="eyebrow">{attempt.mode} · {index + 1} of {attempt.questions.length}</p><strong role="timer" aria-label="Elapsed time">{formatTime(elapsed)}</strong></div>
      <progress value={index + 1} max={attempt.questions.length} aria-label={`Question ${index + 1} of ${attempt.questions.length}`} />
      <fieldset className="assessment-question"><legend>{question.text}</legend>{question.options.map((option, optionIndex) => <label className="assessment-option" key={`${question.questionId}-${optionIndex}`}>
        <input type="radio" name={question.questionId} checked={answers[question.questionId] === optionIndex} onChange={() => setAnswers((current) => ({ ...current, [question.questionId]: optionIndex }))} />
        <span>{option}</span>
      </label>)}</fieldset>
      <nav className="assessment-runner__nav" aria-label="Question navigation">
        <button className="button button--quiet" type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0}>Previous</button>
        <div className="assessment-question-dots">{attempt.questions.map((item, itemIndex) => <button type="button" key={item.questionId} className={itemIndex === index ? 'is-current' : ''} aria-label={`Go to question ${itemIndex + 1}${answers[item.questionId] !== undefined ? ', answered' : ', unanswered'}`} onClick={() => setIndex(itemIndex)}>{itemIndex + 1}</button>)}</div>
        {index < attempt.questions.length - 1 ? <button className="button button--quiet" type="button" onClick={() => setIndex((current) => current + 1)}>Next</button> : <button className="button button--primary" type="button" onClick={submit} disabled={loading || Object.keys(answers).length !== attempt.questions.length}>{loading ? 'Submitting…' : 'Submit assessment'}</button>}
      </nav>
      <p className="analysis-privacy-note">{Object.keys(answers).length} of {attempt.questions.length} answered. All questions need an answer before submission.</p>
    </section>}
    <p className="assessment-review-note">Question bank is AI-written and needs human review before real use.</p>
  </div>;
}

export default AssessmentPage;
