import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const tracks = [
  ['aptitude', 'Aptitude'],
  ['technical', 'Technical MCQs'],
  ['coding', 'Coding challenge'],
];

function AssessmentPage() {
  const { token } = useAuth();
  const [track, setTrack] = useState('aptitude');
  const [difficulty, setDifficulty] = useState('medium');
  const [assessment, setAssessment] = useState(null);
  const [attemptToken, setAttemptToken] = useState('');
  const [answers, setAnswers] = useState({});
  const [code, setCode] = useState('');
  const [grade, setGrade] = useState(null);
  const [checked, setChecked] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generate(event) {
    event.preventDefault();
    setLoading(true); setError(''); setAssessment(null); setAttemptToken(''); setGrade(null); setChecked(false); setScoreResult(null); setAnswers({}); setCode('');
    try {
      const result = await apiRequest('/ai/assessments', { method: 'POST', token, body: JSON.stringify({ track, difficulty }) });
      setAssessment(result.data.assessment);
      setAttemptToken(result.data.attemptToken || '');
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  async function checkAnswers() {
    setLoading(true); setError('');
    try {
      const result = await apiRequest('/ai/assessments/grade', { method: 'POST', token, body: JSON.stringify({ attempt_token: attemptToken, answers }) });
      setScoreResult(result.data);
      setChecked(true);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  async function submitCode() {
    setLoading(true); setError('');
    try {
      const result = await apiRequest('/ai/assessments/grade-code', {
        method: 'POST', token,
        body: JSON.stringify({ attempt_token: attemptToken, answer: code }),
      });
      setGrade(result.data.grade);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 03" title="Practice the skills employers assess." subtitle="Generate aptitude or technical MCQs, or work through a coding prompt with AI feedback." />
      <div className="analysis-grid">
        <section className="analysis-input-card">
          <h2>Build a practice set</h2>
          <form className="analysis-form" onSubmit={generate}>
            <label className="field__label" htmlFor="assessment-track">Practice type</label>
            <select className="field__input" id="assessment-track" value={track} onChange={(event) => setTrack(event.target.value)} disabled={loading}>
              {tracks.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
            <label className="field__label" htmlFor="assessment-difficulty">Difficulty</label>
            <select className="field__input" id="assessment-difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)} disabled={loading}>
              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
            <ErrorMessage>{error}</ErrorMessage>
            <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Preparing…' : 'Generate practice set'}</button>
          </form>
          {assessment && <p className="analysis-privacy-note">New sets are generated for this session and are not saved.</p>}
        </section>
        <section className="analysis-result-card" aria-busy={loading} aria-labelledby="assessment-title">
          <div className="analysis-result-card__heading"><div><p className="eyebrow">Practice workspace</p><h2 id="assessment-title">{assessment?.title || 'Your questions'}</h2></div></div>
          {loading && <div className="analysis-loading" role="status" aria-live="polite"><span className="loading-state__spinner" aria-hidden="true" />Preparing your practice…</div>}
          {assessment && !loading && track !== 'coding' && <div className="analysis-result">
            <p>{assessment.instructions}</p>
            {assessment.questions.map((question, index) => <fieldset className="assessment-question" key={question.id}>
              <legend>{index + 1}. {question.prompt}</legend>
              {question.options.map((option) => <label className="assessment-option" key={option}>
                <input type="radio" name={question.id} value={option} checked={answers[question.id] === option} disabled={checked}
                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: option }))} />
                <span>{option}</span>
              </label>)}
              {checked && <p className="analysis-form__meta">{scoreResult.results.find((result) => result.id === question.id)?.correct ? 'Correct.' : `Answer: ${scoreResult.results.find((result) => result.id === question.id)?.correct_answer}.`} {scoreResult.results.find((result) => result.id === question.id)?.explanation}</p>}
            </fieldset>)}
            {!checked ? <button className="button button--primary" type="button" disabled={loading || Object.keys(answers).length !== assessment.questions.length} onClick={checkAnswers}>Check answers</button>
              : <p className="assessment-score" role="status">Score: {scoreResult.score} / {scoreResult.total}</p>}
          </div>}
          {assessment && !loading && track === 'coding' && <div className="analysis-result">
            <p>{assessment.instructions}</p><h3>{assessment.questions[0].prompt}</h3>
            {assessment.questions[0].starter_code && <pre className="assessment-starter"><code>{assessment.questions[0].starter_code}</code></pre>}
            <label className="field__label" htmlFor="code-answer">Your solution</label>
            <textarea className="field__input analysis-textarea assessment-code" id="code-answer" value={code} onChange={(event) => setCode(event.target.value)} maxLength={10_000} placeholder="Write or paste your solution here…" disabled={Boolean(grade) || loading} />
            <button className="button button--primary" type="button" disabled={!code.trim() || !attemptToken || loading || Boolean(grade)} onClick={submitCode}>{loading ? 'Reviewing…' : 'Get code feedback'}</button>
            {grade && <section className="analysis-result__section" aria-live="polite"><h3>AI review · {grade.score}/100</h3><p>{grade.feedback}</p><ResultList title="What works" values={grade.strengths} /><ResultList title="What to improve" values={grade.improvements} /><p className="analysis-privacy-note">Code is reviewed by the AI service; it is not executed.</p></section>}
          </div>}
          {!assessment && !loading && <div className="analysis-empty-state"><h3>Choose a track to begin.</h3><p>Each set is generated when requested. Check AI feedback against your own reasoning.</p></div>}
        </section>
      </div>
    </div>
  );
}

function ResultList({ title, values }) {
  return <div className="analysis-result__section"><h4>{title}</h4>{values?.length ? <ul className="analysis-list">{values.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul> : <p>No items.</p>}</div>;
}

export default AssessmentPage;
