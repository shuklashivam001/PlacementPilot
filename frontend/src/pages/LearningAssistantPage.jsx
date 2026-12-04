import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

function LearningAssistantPage() {
  const { token } = useAuth();
  const [question, setQuestion] = useState('');
  const [responses, setResponses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask(event) {
    event.preventDefault();
    const prompt = question.trim();
    if (prompt.length < 5) return;
    setLoading(true); setError(''); setQuestion('');
    try {
      const result = await apiRequest('/ai/learning/ask', {
        method: 'POST', token, body: JSON.stringify({ question: prompt }),
      });
      setResponses((current) => [...current, { question: prompt, ...result.data }]);
    } catch (requestError) {
      setQuestion(prompt);
      setError(requestError.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 05" title="Learn with answers grounded in study notes." subtitle="Ask about algorithms, databases, operating systems, networking, or interview preparation." />
      <section className="analysis-result-card learning-workspace" aria-busy={loading} aria-labelledby="learning-title">
        <div className="analysis-result-card__heading"><div><p className="eyebrow">Learning assistant</p><h2 id="learning-title">Your study conversation</h2></div>
          {responses.length > 0 && <button className="button button--quiet button--small" type="button" onClick={() => setResponses([])} disabled={loading}>Clear</button>}
        </div>
        <div className="learning-messages" aria-live="polite">
          {!responses.length && !loading && <div className="analysis-empty-state"><h3>What would you like to understand?</h3><p>Answers include the study-note sections used. If the library lacks relevant material, the assistant will say so.</p></div>}
          {responses.map((response, index) => <article className="learning-pair" key={`${index}-${response.question}`}>
            <div className="learning-question"><p className="eyebrow">Your question</p><p>{response.question}</p></div>
            <div className="learning-answer"><p className="eyebrow">Answer</p><p>{response.answer}</p>
              {response.insufficient_context && <p className="analysis-privacy-note">Current study notes did not contain enough information for a supported answer.</p>}
              {response.sources.length > 0 && <section className="learning-sources" aria-label="Answer sources">
                <h3>Sources used</h3>
                <ul className="analysis-list">{response.sources.map((source) => <li key={source.id}>
                  <strong>[{source.label}] {source.title}</strong> — {source.section}
                  <details><summary>View study excerpt</summary><p>{source.excerpt}</p><code>{source.id}</code></details>
                </li>)}</ul>
              </section>}
            </div>
          </article>)}
          {loading && <div className="analysis-loading" role="status"><span className="loading-state__spinner" aria-hidden="true" />Searching study notes and preparing an answer…</div>}
        </div>
        <form className="learning-ask-form" onSubmit={ask}>
          <label className="field__label" htmlFor="learning-question">Ask a study question</label>
          <textarea className="field__input" id="learning-question" value={question} onChange={(event) => setQuestion(event.target.value)} minLength={5} maxLength={2000} required disabled={loading} placeholder="For example: when should I use binary search?" />
          <ErrorMessage>{error}</ErrorMessage>
          <button className="button button--primary" type="submit" disabled={loading || question.trim().length < 5}>{loading ? 'Finding sources…' : 'Ask assistant'}</button>
        </form>
        <p className="analysis-privacy-note">Questions are sent to the AI service. Conversation history stays in this page and is not saved.</p>
      </section>
    </div>
  );
}

export default LearningAssistantPage;
