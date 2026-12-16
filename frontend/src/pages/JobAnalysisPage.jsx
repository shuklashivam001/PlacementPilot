import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const MAX_DESCRIPTION_LENGTH = 20_000;
const MIN_DESCRIPTION_LENGTH = 50;

function ResultList({ title, values = [] }) {
  return (
    <section className="analysis-result__section" aria-label={title}>
      <h3>{title}</h3>
      {values.length ? (
        <ul className="analysis-list">
          {values.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}
        </ul>
      ) : <p className="analysis-result__empty">Not specified in the job description.</p>}
    </section>
  );
}

function JobAnalysisPage() {
  const { token } = useAuth();
  const [description, setDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const trimmedLength = description.trim().length;
  const validationMessage = trimmedLength === 0
    ? 'Please paste a job description.'
    : trimmedLength < MIN_DESCRIPTION_LENGTH
      ? `Please enter at least ${MIN_DESCRIPTION_LENGTH} characters.`
      : description.length > MAX_DESCRIPTION_LENGTH
        ? `Description must be ${MAX_DESCRIPTION_LENGTH.toLocaleString()} characters or fewer.`
        : '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmitted(true);
    setError('');
    if (validationMessage || isSubmitting) return;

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

  const overview = analysis?.role_overview;
  const eligibility = analysis?.eligibility;
  const technicalSkills = analysis?.technical_skills;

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
          <form className="analysis-form" onSubmit={handleSubmit} noValidate>
            <label className="field__label" htmlFor="job-description">Description text</label>
            <textarea
              className="field__input analysis-textarea"
              id="job-description"
              name="description"
              value={description}
              onBlur={() => setHasSubmitted(true)}
              onChange={(event) => {
                setDescription(event.target.value);
                setError('');
              }}
              maxLength={MAX_DESCRIPTION_LENGTH}
              aria-describedby="job-description-help job-description-error"
              aria-invalid={Boolean(hasSubmitted && validationMessage)}
              placeholder="Paste the role details, qualifications, and hiring process here…"
              disabled={isSubmitting}
            />
            <div className="analysis-form__meta" id="job-description-help">
              <span>At least 50 characters. Your text is sent to the configured AI service for analysis.</span>
              <span>{description.length.toLocaleString()} / 20,000</span>
            </div>
            {hasSubmitted && validationMessage && <p className="analysis-validation" id="job-description-error" role="alert">{validationMessage}</p>}
            <ErrorMessage>{error}</ErrorMessage>
            <button
              className="button button--primary"
              type="submit"
              disabled={isSubmitting || Boolean(validationMessage)}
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
                <p className="role-summary__label">{overview.company}</p>
                <h3>{overview.job_title}</h3>
                <p className="role-summary__level">{[overview.location, overview.experience_required].filter((value) => value !== 'Not specified').join(' · ') || 'Not specified'}</p>
                <p>{overview.summary}</p>
              </div>
              <div className="analysis-result__lists">
                <ResultList title="Programming languages" values={technicalSkills.programming_languages} />
                <ResultList title="Frameworks and libraries" values={technicalSkills.frameworks_and_libraries} />
                <ResultList title="Databases" values={technicalSkills.databases} />
                <ResultList title="Development tools" values={technicalSkills.development_tools} />
                <ResultList title="Other technical requirements" values={technicalSkills.other_requirements} />
                <ResultList title="Soft skills" values={analysis.soft_skills} />
                <section className="analysis-result__section" aria-label="Eligibility criteria">
                  <h3>Eligibility criteria</h3>
                  <dl className="eligibility-list">
                    <div><dt>Education</dt><dd>{eligibility.educational_qualification}</dd></div>
                    <div><dt>Degree or specialization</dt><dd>{eligibility.degree_or_specialization}</dd></div>
                    <div><dt>Minimum academics</dt><dd>{eligibility.minimum_academics}</dd></div>
                    <div><dt>Backlog criteria</dt><dd>{eligibility.backlog_criteria}</dd></div>
                    <div><dt>Experience</dt><dd>{eligibility.experience_requirements}</dd></div>
                  </dl>
                  <ResultList title="Other eligibility conditions" values={eligibility.other_conditions} />
                </section>
                <ResultList title="Responsibilities" values={analysis.responsibilities} />
                <ResultList title="Selection process" values={analysis.selection_stages} />
                <ResultList title="Important keywords" values={analysis.keywords} />
                <ResultList title="Preparation recommendations" values={analysis.preparation_plan} />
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
