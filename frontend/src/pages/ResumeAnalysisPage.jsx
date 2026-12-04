import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

function ResumeAnalysisPage() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setAnalysis(null);
    setLoading(true);
    const form = new FormData();
    form.append('resume', file);
    form.append('job_description', jobDescription.trim());
    try {
      const result = await apiRequest('/ai/resume/analyze', { method: 'POST', token, body: form });
      setAnalysis(result.data.analysis);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 02" title="See how your experience fits the role." subtitle="Upload a text based PDF resume and compare it with the job description." />
      <div className="analysis-grid">
        <section className="analysis-input-card">
          <h2>Resume and target role</h2>
          <form className="analysis-form" onSubmit={submit}>
            <label className="field__label" htmlFor="resume-pdf">Resume PDF</label>
            <input className="field__input" id="resume-pdf" type="file" accept="application/pdf,.pdf" required
              onChange={(event) => setFile(event.target.files?.[0] || null)} disabled={loading} />
            <p className="analysis-form__meta">Maximum 5 MB and 30 pages. Scanned image PDFs are not supported.</p>
            <label className="field__label" htmlFor="target-job">Job description</label>
            <textarea className="field__input analysis-textarea" id="target-job" minLength={50} maxLength={20_000}
              value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} required disabled={loading}
              aria-describedby="target-job-help" placeholder="Paste the role requirements and responsibilities…" />
            <div className="analysis-form__meta" id="target-job-help"><span>At least 50 characters</span><span>{jobDescription.length.toLocaleString()} / 20,000</span></div>
            <ErrorMessage>{error}</ErrorMessage>
            <button className="button button--primary" type="submit" disabled={loading || !file || file.size > 5 * 1024 * 1024 || jobDescription.trim().length < 50}>
              {loading ? 'Comparing your resume…' : 'Find skill gaps'}
            </button>
          </form>
        </section>
        <section className="analysis-result-card" aria-busy={loading} aria-labelledby="resume-result-title">
          <div className="analysis-result-card__heading"><div><p className="eyebrow">Your role fit</p><h2 id="resume-result-title">Skill gap results</h2></div>
            {analysis && <span className="status-pill status-pill--ready">Ready</span>}</div>
          {loading && <div className="analysis-loading" role="status" aria-live="polite"><span className="loading-state__spinner" aria-hidden="true" />Comparing resume and role…</div>}
          {analysis && !loading && <div className="analysis-result">
            <div className="role-summary"><p>{analysis.candidate_summary}</p></div>
            <ResultList title="Skills found in your resume" values={analysis.matched_skills} />
            <section className="analysis-result__section"><h3>Skills to strengthen</h3>
              {analysis.skill_gaps.length ? <ul className="analysis-list">{analysis.skill_gaps.map((gap, index) => <li key={`${gap.skill}-${index}`}><strong>{gap.skill}</strong> · {gap.importance}<br />{gap.suggestion}</li>)}</ul> : <p>No specific gaps returned.</p>}
            </section>
            <ResultList title="Resume strengths" values={analysis.strengths} />
            <ResultList title="Suggested resume improvements" values={analysis.resume_improvements} />
            <ResultList title="Practice interview questions" values={analysis.interview_questions} />
          </div>}
          {!analysis && !loading && <div className="analysis-empty-state"><h3>Your comparison will appear here.</h3><p>Review AI suggestions against your actual experience before updating your resume.</p></div>}
        </section>
      </div>
      <p className="analysis-privacy-note">The PDF is processed in memory for this request and is not saved by this module.</p>
    </div>
  );
}

function ResultList({ title, values = [] }) {
  return <section className="analysis-result__section"><h3>{title}</h3>{values.length ? <ul className="analysis-list">{values.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}</ul> : <p>No items returned.</p>}</section>;
}

export default ResumeAnalysisPage;
