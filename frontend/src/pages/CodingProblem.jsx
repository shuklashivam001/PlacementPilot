import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import './coding.css';

const languages = [
  ['python', 'Python'], ['javascript', 'JavaScript'], ['java', 'Java'], ['cpp', 'C++'],
];

function CodingProblem() {
  const { slug } = useParams();
  const { token } = useAuth();
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('python');
  const [sourceCode, setSourceCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest(`/coding/problems/${slug}`, { token })
      .then((response) => {
        if (!active) return;
        setProblem(response.data.problem);
        setSourceCode(response.data.problem.starterCode.python);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug, token]);

  async function execute(submit) {
    setRunning(true); setError(''); setNotice(''); setResult(null);
    try {
      const response = await apiRequest(`/coding/problems/${slug}/${submit ? 'submit' : 'run'}`, {
        token, method: 'POST', body: JSON.stringify({ language, sourceCode }),
      });
      setResult(response.data);
      if (submit) setNotice('Submission saved to your history.');
    } catch (requestError) {
      if (requestError.message === 'Code runner not configured') setError('Code runner is not configured yet. Add Judge0 settings to backend/.env to run code.');
      else setError(requestError.message);
    } finally { setRunning(false); }
  }

  return <div className="tool-page coding-page">
    <Link className="coding-back-link" to="/coding">← All coding problems</Link>
    {loading && <Loader message="Loading problem…" />}
    <ErrorMessage>{error}</ErrorMessage>
    {notice && <p className="coding-success" role="status">{notice}</p>}
    {problem && <>
      <PageHeader eyebrow={`${problem.topics.join(' · ')} · ${problem.difficulty}`} title={problem.title} subtitle={problem.statement} />
      {problem.constraints.length > 0 && <section className="analysis-result-card coding-constraints"><h2>Constraints</h2><ul>{problem.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul></section>}
      <div className="coding-workspace">
        <section className="analysis-result-card"><div className="coding-section-heading"><h2>Public examples</h2><span>{problem.publicTestCases.length} examples</span></div>
          {problem.publicTestCases.map((item, index) => <article className="coding-example" key={item.caseIndex}><h3>Example {index + 1}</h3><p><strong>Input</strong></p><pre>{item.input}</pre><p><strong>Output</strong></p><pre>{item.expectedOutput}</pre></article>)}
        </section>
        <section className="analysis-result-card coding-editor" aria-busy={running}>
          <div className="coding-section-heading"><h2>Your solution</h2><label className="coding-language-label" htmlFor="coding-language">Language</label><select id="coding-language" className="field__input" value={language} disabled={running} onChange={(event) => { const nextLanguage = event.target.value; setLanguage(nextLanguage); setSourceCode(problem.starterCode[nextLanguage]); }}>
            {languages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></div>
          <label className="field__label" htmlFor="coding-source">Source code (max 20 KB)</label>
          <textarea id="coding-source" className="field__input coding-source" value={sourceCode} maxLength={20 * 1024} spellCheck="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" onChange={(event) => setSourceCode(event.target.value)} disabled={running} />
          <p className="coding-source-size">{new TextEncoder().encode(sourceCode).length.toLocaleString()} / 20,480 bytes</p>
          <div className="coding-actions"><button className="button button--quiet" type="button" disabled={running || !sourceCode.trim()} onClick={() => execute(false)}>{running ? 'Running…' : 'Run public tests'}</button><button className="button button--primary" type="button" disabled={running || !sourceCode.trim()} onClick={() => execute(true)}>{running ? 'Submitting…' : 'Submit solution'}</button></div>
          {result && <section className="coding-results" aria-live="polite"><div className="coding-section-heading"><h2>{result.passedCount} / {result.total} passed</h2><span>{result.results.length > problem.publicTestCases.length ? 'Public + hidden tests' : 'Public tests only'}</span></div><ul>{result.results.map((item) => <li className={item.passed ? 'coding-result--passed' : 'coding-result--failed'} key={item.caseIndex}><strong>Case {item.caseIndex + 1}</strong><span>{item.status}</span><small>{item.timeMs ?? '—'} ms · {item.memoryKb ?? '—'} KB</small></li>)}</ul></section>}
        </section>
      </div>
    </>}
  </div>;
}

export default CodingProblem;
