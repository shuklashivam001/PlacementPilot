import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const interviewTypes = [['hr', 'HR / behavioral'], ['technical', 'Technical'], ['mixed', 'Mixed']];

function InterviewPage() {
  const { token } = useAuth();
  const [type, setType] = useState('mixed');
  const [role, setRole] = useState('');
  const [focus, setFocus] = useState('');
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function start(event) {
    event.preventDefault();
    setLoading(true); setError(''); setSession(null); setIndex(0); setAnswer(''); setFeedback(null); setScores([]);
    try {
      const result = await apiRequest('/ai/interviews', {
        method: 'POST', token,
        body: JSON.stringify({ interview_type: type, role: role.trim(), focus_areas: focus.trim() }),
      });
      setSession(result.data.session);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  async function submitAnswer(event) {
    event.preventDefault();
    const question = session.questions[index];
    setLoading(true); setError('');
    try {
      const result = await apiRequest('/ai/interviews/answer', {
        method: 'POST', token,
        body: JSON.stringify({ role, interview_type: type, question: question.question, evaluation_focus: question.evaluation_focus, answer: answer.trim() }),
      });
      setFeedback(result.data.feedback);
      setScores((current) => [...current, result.data.feedback.score]);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  function next() {
    setIndex((current) => current + 1);
    setAnswer('');
    setFeedback(null);
    setError('');
  }

  const complete = session && index >= session.questions.length;

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 04" title="Practice answering with confidence." subtitle="Work through a guided mock interview and get specific feedback after each answer." />
      <div className="analysis-grid">
        <section className="analysis-input-card">
          <h2>Interview setup</h2>
          <form className="analysis-form" onSubmit={start}>
            <label className="field__label" htmlFor="interview-type">Interview type</label>
            <select className="field__input" id="interview-type" value={type} onChange={(event) => setType(event.target.value)} disabled={loading}>
              {interviewTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <label className="field__label" htmlFor="interview-role">Target role</label>
            <input className="field__input" id="interview-role" value={role} onChange={(event) => setRole(event.target.value)} minLength={2} maxLength={120} required disabled={loading} placeholder="e.g. Software Engineer" />
            <label className="field__label" htmlFor="interview-focus">Skills or topics to focus on <span>(optional)</span></label>
            <textarea className="field__input analysis-textarea" id="interview-focus" value={focus} onChange={(event) => setFocus(event.target.value)} maxLength={2000} disabled={loading} placeholder="e.g. APIs, teamwork, problem solving" />
            <ErrorMessage>{error}</ErrorMessage>
            <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Preparing interview…' : 'Start mock interview'}</button>
          </form>
          {session && <p className="analysis-privacy-note">Interview answers are sent to the AI service for feedback and are not saved.</p>}
        </section>
        <section className="analysis-result-card" aria-busy={loading} aria-labelledby="interview-session-title">
          <div className="analysis-result-card__heading"><div><p className="eyebrow">Mock interview</p><h2 id="interview-session-title">{session?.title || 'Your interview session'}</h2></div>
            {session && !complete && <span className="status-pill">Question {index + 1} / {session.questions.length}</span>}</div>
          {loading && <div className="analysis-loading" role="status" aria-live="polite"><span className="loading-state__spinner" aria-hidden="true" />Preparing feedback…</div>}
          {session && !complete && !loading && <div className="analysis-result">
            <h3>{session.questions[index].question}</h3>
            {!feedback ? <form className="analysis-form" onSubmit={submitAnswer}>
              <label className="field__label" htmlFor="interview-answer">Your answer</label>
              <textarea className="field__input analysis-textarea assessment-code" id="interview-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} minLength={20} maxLength={5000} required aria-describedby="answer-help" placeholder="Explain your thinking and use a concrete example where it helps…" />
              <p className="analysis-form__meta" id="answer-help">At least 20 characters · {answer.length.toLocaleString()} / 5,000</p>
              <ErrorMessage>{error}</ErrorMessage>
              <button className="button button--primary" type="submit" disabled={answer.trim().length < 20}>Get feedback</button>
            </form> : <section className="analysis-result__section" aria-live="polite">
              <h3>Feedback · {feedback.score}/100</h3><p>{feedback.overall_feedback}</p>
              <FeedbackList title="Strengths" values={feedback.strengths} />
              <FeedbackList title="Try improving" values={feedback.improvements} />
              {feedback.follow_up_question && <p><strong>Follow-up to consider:</strong> {feedback.follow_up_question}</p>}
              <button className="button button--primary" type="button" onClick={next}>{index + 1 < session.questions.length ? 'Next question' : 'Finish interview'}</button>
            </section>}
          </div>}
          {complete && <div className="analysis-empty-state"><p className="eyebrow">Session complete</p><h3>Your average feedback score: {Math.round(scores.reduce((total, value) => total + value, 0) / scores.length)} / 100</h3><p>Use the feedback as practice guidance, not as a hiring prediction.</p><button className="button button--primary" type="button" onClick={() => setSession(null)}>Start another session</button></div>}
          {!session && !loading && <div className="analysis-empty-state"><h3>Your questions will appear here.</h3><p>Choose an interview type and target role to begin a practice session.</p></div>}
        </section>
      </div>
    </div>
  );
}

function FeedbackList({ title, values }) {
  return <div className="analysis-result__section"><h4>{title}</h4>{values.length ? <ul className="analysis-list">{values.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}</ul> : <p>No items returned.</p>}</div>;
}

export default InterviewPage;
