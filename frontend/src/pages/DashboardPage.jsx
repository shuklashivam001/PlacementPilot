import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';

const modules = [
  {
    number: '01',
    title: 'Job description analysis',
    description: 'Find role requirements, important skills, and selection stages.',
    status: 'Open module',
    tone: 'mint',
    path: '/jobs/analyze',
  },
  {
    number: '02',
    title: 'Resume skill gap',
    description: 'Compare your experience with the role and see what to strengthen.',
    status: 'Open module',
    tone: 'lavender',
    path: '/resume/analyze',
  },
  {
    number: '03',
    title: 'Assessment practice',
    description: 'Practice aptitude, technical questions, and coding challenges.',
    status: 'Open module',
    tone: 'peach',
    path: '/assessments',
  },
  {
    number: '04',
    title: 'AI mock interview',
    description: 'Prepare for technical and HR rounds with guided practice.',
    status: 'Open module',
    tone: 'blue',
    path: '/interviews',
  },
  {
    number: '05',
    title: 'Learning assistant',
    description: 'Explore curated study material with answers and source references.',
    status: 'Open module',
    tone: 'lavender',
    path: '/learning',
  },
  {
    number: '06',
    title: 'Preparation planner',
    description: 'Get next steps based on your practice results and growth areas.',
    status: 'Open module',
    tone: 'mint',
    path: '/planner',
  },
];

function DashboardPage() {
  const { token } = useAuth();
  const [progress, setProgress] = useState(null);
  const [progressError, setProgressError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiRequest('/ai/progress', { token })
      .then((response) => { if (!cancelled) setProgress(response.data.progress); })
      .catch((error) => { if (!cancelled) setProgressError(error.message); });
    return () => { cancelled = true; };
  }, [token]);

  return (
    <div className="dashboard">
      <PageHeader eyebrow="Your preparation workspace" title="Make your next step a strong one." subtitle="Bring your goals, practice, and progress together in one place." action={<Link className="button button--primary" to="/planner">Build my plan</Link>} />

      <section className="dashboard-progress" aria-labelledby="progress-title" aria-busy={!progress && !progressError}>
        <div className="section-heading">
          <div><p className="eyebrow">Your recent progress</p><h2 id="progress-title">Practice that moves you forward</h2></div>
          <Link className="button button--quiet button--small" to="/planner">Open planner</Link>
        </div>
        <ErrorMessage onRetry={() => window.location.reload()}>{progressError}</ErrorMessage>
        {!progress && !progressError && <Loader message="Loading your progress…" />}
        {progress && <>
          <div className="progress-stat-grid">
            <ProgressStat label="Assessment attempts" value={progress.assessments.count} detail={`${progress.assessments.average_score ?? '—'}% recent average`} />
            <ProgressStat label="Interview answers" value={progress.interviews.count} detail={`${progress.interviews.average_score ?? '—'}/100 recent average`} />
            <ProgressStat label="Activities reviewed" value={progress.sample_size} detail="Most recent records used" />
          </div>
          <div className="progress-detail-grid">
            <section className="progress-panel score-trend-panel" aria-labelledby="score-trend-title">
              <h3 id="score-trend-title">Recent score trend</h3>
              {progress.recent_activities.length ? <div className="score-trend" role="img" aria-label="Recent activity scores shown from oldest to newest">
                {progress.recent_activities.slice(0, 5).reverse().map((activity, index) => {
                  const score = Math.max(0, Math.min(100, Number(activity.score) || 0));
                  return <div className="score-trend__item" key={`${activity.createdAt}-${index}`} title={`${activity.title}: ${score}%`}><span className="score-trend__bar" style={{ height: `${Math.max(score, 6)}%` }} /><small>{activity.kind === 'assessment' ? 'Quiz' : 'Interview'}</small></div>;
                })}
              </div> : <EmptyHint text="Complete a practice activity to build your score trend." />}
            </section>
            <section className="progress-panel topic-accuracy-panel" aria-labelledby="topic-accuracy-title">
              <h3 id="topic-accuracy-title">Strengths &amp; focus areas</h3>
              {progress.top_weak_areas.length ? <ul className="analysis-list">{progress.top_weak_areas.slice(0, 3).map((area) => <li key={area.topic}>{area.topic}<span>Focus topic · {area.count} recent records</span></li>)}</ul> : <EmptyHint text="Topic accuracy will show after topic-level practice data is available." />}
              <Link className="text-link" to="/assessments">Practice a topic</Link>
            </section>
            <section className="progress-panel plan-progress-panel" aria-labelledby="plan-progress-title">
              <h3 id="plan-progress-title">Your preparation plan</h3>
              <p>Turn your latest practice into a focused seven-day routine.</p>
              <div className="plan-progress-track" aria-label="Plan not started"><span /></div>
              <Link className="button button--quiet button--small" to="/planner">Open planner</Link>
            </section>
            <section className="progress-panel" aria-labelledby="weak-areas-title">
              <h3 id="weak-areas-title">Topics to revisit</h3>
              {progress.top_weak_areas.length ? <ul className="analysis-list">{progress.top_weak_areas.map((area) => <li key={area.topic}>{area.topic} <span>· seen {area.count} times</span></li>)}</ul> : <p>Finish an assessment or interview answer to see focus topics here.</p>}
            </section>
            <section className="progress-panel" aria-labelledby="recent-activity-title">
              <h3 id="recent-activity-title">Latest activity</h3>
              {progress.recent_activities.length ? <ul className="progress-recent-list">{progress.recent_activities.slice(0, 4).map((activity, index) => <li key={`${activity.createdAt}-${index}`}><strong>{activity.title}</strong><span>{activity.score}{activity.kind === 'assessment' ? '%' : '/100'} · {activity.category}</span></li>)}</ul> : <p>Your recent practice history will appear here.</p>}
            </section>
          </div>
        </>}
      </section>

      <section className="dashboard-section" aria-labelledby="modules-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Your toolkit</p>
            <h2 id="modules-title">Prepare for every stage</h2>
          </div>
          <p className="section-heading__note">One focused step at a time</p>
        </div>
        <div className="module-grid">
          {modules.map((module) => {
            const content = (
              <>
                <div className="module-card__topline">
                  <span className="module-card__number">{module.number}</span>
                  <span className={`status-pill${module.path ? ' status-pill--ready' : ''}`}>{module.status}</span>
                </div>
                <div>
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                </div>
                <span className="module-card__arrow" aria-hidden="true">↗</span>
              </>
            );

            return module.path ? (
              <Link className={`module-card module-card--${module.tone}`} to={module.path} key={module.number}>
                {content}
              </Link>
            ) : (
              <article className={`module-card module-card--${module.tone}`} key={module.number}>
                {content}
              </article>
            );
          })}
        </div>
      </section>
      <section className="roadmap-note" aria-label="Preparation roadmap status">
        <span className="roadmap-note__icon" aria-hidden="true">✦</span>
        <div>
          <h2>Your personalized roadmap is taking shape</h2>
          <p>Start with your target role. Your next recommended steps will build from there.</p>
        </div>
      </section>
    </div>
  );
}

function EmptyHint({ text }) {
  return <div className="dashboard-empty-hint"><Icon name="sparkle" size={18} /><p>{text}</p></div>;
}

function ProgressStat({ label, value, detail }) {
  return <article className="progress-stat"><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>;
}

export default DashboardPage;
