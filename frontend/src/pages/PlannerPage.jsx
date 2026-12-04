import { useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

function PlannerPage() {
  const { token } = useAuth();
  const [targetRole, setTargetRole] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function generate(event) {
    event.preventDefault();
    setLoading(true); setError(''); setResult(null);
    try {
      const response = await apiRequest('/ai/planner', {
        method: 'POST', token,
        body: JSON.stringify({ target_role: targetRole.trim() }),
      });
      setResult(response.data);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="tool-page">
      <PageHeader eyebrow="Placement preparation · Module 06" title="Turn practice into a clear next step." subtitle="Your recent assessment results and interview feedback guide this seven-day plan." />
      <section className="analysis-input-card planner-setup">
        <form className="analysis-form" onSubmit={generate}>
          <label className="field__label" htmlFor="planner-role">Target role <span>(optional)</span></label>
          <input className="field__input" id="planner-role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} maxLength={120} disabled={loading} placeholder="e.g. Graduate Software Engineer" />
          <ErrorMessage>{error}</ErrorMessage>
          <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Building your plan…' : 'Generate my weekly plan'}</button>
        </form>
      </section>
      {loading && <div className="analysis-loading" role="status"><span className="loading-state__spinner" aria-hidden="true" />Reviewing your recent practice…</div>}
      {result && !loading && !result.has_history && <section className="analysis-empty-state planner-empty"><h2>Complete a practice activity first.</h2><p>{result.message}</p><p>Take an aptitude or technical assessment, or submit a mock interview answer. Your scores and focus areas will appear here.</p></section>}
      {result?.has_history && !loading && <div className="planner-layout">
        <section className="analysis-result-card">
          <p className="eyebrow">Your next seven days</p>
          <h2>{result.plan.overview}</h2>
          <div className="planner-focus-list">{result.plan.focus_areas.map((area, index) => <article className="planner-focus" key={`${area.topic}-${index}`}>
            <div className="module-card__topline"><h3>{area.topic}</h3><span className={`status-pill planner-priority planner-priority--${area.priority}`}>{area.priority} priority</span></div>
            <p>{area.reason}</p><p><strong>Try:</strong> {area.action}</p>
          </article>)}</div>
          <h3>Weekly schedule</h3>
          <div className="planner-week">{result.plan.week_plan.map((day, index) => <article className="planner-day" key={`${day.day}-${index}`}>
            <h4>{day.day}</h4><ul className="analysis-list">{day.tasks.map((task, taskIndex) => <li key={`${taskIndex}-${task}`}>{task}</li>)}</ul>
          </article>)}</div>
        </section>
        <aside className="analysis-result-card planner-history">
          <p className="eyebrow">Recent activity</p><h2>What informed this plan</h2>
          <ul className="planner-activity-list">{result.activities.map((activity, index) => <li key={`${activity.createdAt}-${index}`}>
            <strong>{activity.title}</strong><span>{activity.kind === 'assessment' ? `${activity.score}% · ${activity.category}` : `${activity.score}/100 · interview`}</span>
            {activity.weakAreas.length > 0 && <p><b>Focus:</b> {activity.weakAreas.join('; ')}</p>}
            {activity.strengths.length > 0 && <p><b>Strengths:</b> {activity.strengths.join('; ')}</p>}
          </li>)}</ul>
          <p className="analysis-privacy-note">Only your own recent activities are used. Plan suggestions are AI-generated; adjust them to your schedule.</p>
        </aside>
      </div>}
      <p className="analysis-privacy-note">Assessment and interview scores are saved to your account to personalize this plan.</p>
    </div>
  );
}

export default PlannerPage;
