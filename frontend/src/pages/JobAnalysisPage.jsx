import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const resultLists = [
  ['required_skills', 'Required skills'],
  ['preferred_skills', 'Preferred skills'],
  ['eligibility_criteria', 'Eligibility'],
  ['selection_rounds', 'Selection stages'],
];

function ResultList({ title, values }) {
  return (
    <section className="analysis-result__section" aria-label={title}>
      <h3>{title}</h3>
      {values.length ? (
        <ul className="analysis-list">
          {values.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}
        </ul>
      ) : (
        <p className="analysis-result__empty">Not specified in the job description.</p>
      )}
    </section>
  );
}

function JobAnalysisPage() {
  const { token } = useAuth();
  const [description, setDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setAnalysis(null);
    setIsSubmitting(true);
    try {
      const response = await apiRequest('/ai/jobs/analyze', {
        method: 'POST',
        token,
        body: JSON.stringify({ description: description.trim() }),
      });
      setAnalysis(response.data.analysis);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 01" title="Understand the role before you apply." subtitle="Paste a job description to surface its skills, eligibility criteria, and selection stages." />

      <div className="analysis-grid">
        <section className="analysis-input-card" aria-labelledby="job-description-label">
          <div className="analysis-input-card__heading">
            <span className="step-indicator" aria-hidden="true">01</span>
            <div>
              <h2 id="job-description-label">Job description</h2>
              <p>Paste the full description for a more useful analysis.</p>
            </div>
          </div>
          <form className="analysis-form" onSubmit={handleSubmit}>
            <label className="field__label" htmlFor="job-description">Description text</label>
            <textarea
              className="field__input analysis-textarea"
              id="job-description"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              minLength={50}
              maxLength={20_000}
              required
              aria-describedby="job-description-help"
              placeholder="Paste the role details, qualifications, and hiring process here…"
              disabled={isSubmitting}
            />
            <div className="analysis-form__meta" id="job-description-help">
              <span>At least 50 characters. Your text is sent to the configured AI service for analysis.</span>
              <span>{description.length.toLocaleString()} / 20,000</span>
            </div>
            <ErrorMessage>{error}</ErrorMessage>
            <button
              className="button button--primary"
              type="submit"
              disabled={isSubmitting || description.trim().length < 50}
            >
              {isSubmitting ? 'Analyzing description…' : 'Analyze description'}
            </button>
          </form>
        </section>

        <section className="analysis-result-card" aria-labelledby="analysis-result-title" aria-busy={isSubmitting}>
          <div className="analysis-result-card__heading">
            <div>
              <p className="eyebrow">Role breakdown</p>
              <h2 id="analysis-result-title">Analysis result</h2>
            </div>
            {analysis && <span className="status-pill status-pill--ready">Ready</span>}
          </div>

          {isSubmitting && (
            <div className="analysis-loading" role="status" aria-live="polite">
              <span className="loading-state__spinner" aria-hidden="true" />
              <span>Reading the role details…</span>
            </div>
          )}

          {!isSubmitting && analysis && (
            <div className="analysis-result">
              <div className="role-summary">
                <p className="role-summary__label">{analysis.company || 'Role overview'}</p>
                <h3>{analysis.role_title}</h3>
                <p className="role-summary__level">{analysis.experience_level}</p>
                <p>{analysis.summary}</p>
              </div>
              <div className="analysis-result__lists">
                {resultLists.map(([field, title]) => (
                  <ResultList key={field} title={title} values={analysis[field] || []} />
                ))}
              </div>
            </div>
          )}

          {!isSubmitting && !analysis && (
            <div className="analysis-empty-state">
              <span className="analysis-empty-state__symbol" aria-hidden="true">✳</span>
              <h3>A clearer picture starts with the job details.</h3>
              <p>Your role breakdown will appear here after you submit a description.</p>
            </div>
          )}
        </section>
      </div>
      <p className="analysis-privacy-note">Review the extracted details against the original job post before relying on them.</p>
    </div>
  );
}

export default JobAnalysisPage;
