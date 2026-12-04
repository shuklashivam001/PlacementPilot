import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import './coding.css';

function CodingList() {
  const { token } = useAuth();
  const [problems, setProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/coding/problems', { token }), apiRequest('/coding/submissions', { token })])
      .then(([problemResponse, submissionResponse]) => {
        if (!active) return;
        setProblems(problemResponse.data.problems);
        setSubmissions(submissionResponse.data.submissions);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  return <div className="tool-page coding-page">
    <PageHeader eyebrow="Placement preparation · Coding" title="Build problem-solving fluency." subtitle="Practice six focused problems across arrays, strings, hashing, two pointers and dynamic programming." />
    <ErrorMessage>{error}</ErrorMessage>
    {loading && <Loader message="Loading coding problems…" />}
    {!loading && !error && <>
      <section className="coding-problem-grid" aria-label="Coding problems">
        {problems.map((problem) => <Link className="coding-problem-card" to={`/coding/${problem.slug}`} key={problem.slug}>
          <div className="coding-problem-card__top"><span className={`coding-difficulty coding-difficulty--${problem.difficulty}`}>{problem.difficulty}</span><span>{problem.topics.join(' · ')}</span></div>
          <h2>{problem.title}</h2><p>{problem.statement}</p><span className="coding-problem-card__link">Open problem <span aria-hidden="true">→</span></span>
        </Link>)}
      </section>
      <section className="analysis-result-card coding-history"><h2>Recent submissions</h2>
        {submissions.length ? <ul>{submissions.map((item) => <li key={item.id}><span><strong>{item.problem?.title || 'Coding problem'}</strong> · {item.language}</span><span>{item.passedCount}/{item.total} cases · {new Date(item.createdAt).toLocaleString()}</span></li>)}</ul> : <p>Abhi submissions nahi hain. Kisi problem ko open karke try karein.</p>}
      </section>
    </>}
  </div>;
}

export default CodingList;
