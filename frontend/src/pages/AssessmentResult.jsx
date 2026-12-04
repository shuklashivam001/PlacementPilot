import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';

function AssessmentResultPage() {
  const { attemptId } = useParams();
  const location = useLocation();
  const { token } = useAuth();
  const [result, setResult] = useState(location.state?.result || null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!result);

  useEffect(() => {
    if (result) return;
    let active = true;
    apiRequest(`/assessment/attempts/${attemptId}`, { token })
      .then((response) => { if (active) setResult(response.data.attempt); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attemptId, result, token]);

  return <div className="tool-page">
    <PageHeader eyebrow="Assessment review" title="Your results" subtitle="Review the score, topic breakdown and answer explanations." />
    <ErrorMessage>{error}</ErrorMessage>
    {loading && <Loader message="Loading result…" />}
    {!loading && result && <>
      {!result.submitted && <div className="alert alert--error">This attempt has not been submitted yet.</div>}
      {result.submitted && <><section className="assessment-score-card"><p className="eyebrow">{result.mode}</p><strong>{result.score}<span> / {result.total}</span></strong><p>Correct answers</p></section>
        <section className="analysis-result-card"><h2>Topic breakdown</h2><div className="assessment-topic-grid">{result.topicBreakdown?.map((item) => <div key={item.topic}><strong>{item.topic}</strong><span>{item.correct} / {item.total}</span></div>)}</div></section>
        <section className="analysis-result-card"><h2>Question review</h2><div className="assessment-review-list">{result.results?.map((item, index) => <article className="assessment-review-item" key={item.questionId}>
          <p className="eyebrow">Question {index + 1} · {item.topic}</p><h3>{item.text}</h3><p className={item.correct ? 'assessment-correct' : 'assessment-incorrect'}>{item.correct ? 'Correct' : `Incorrect · correct answer: ${item.options[item.correctIndex]}`}</p><p>{item.explanation}</p>
        </article>)}</div></section></>}
    </>}
    <Link className="button button--primary" to="/assessments">Back to practice</Link>
  </div>;
}

export default AssessmentResultPage;
