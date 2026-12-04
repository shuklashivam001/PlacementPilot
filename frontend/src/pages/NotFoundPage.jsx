import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <PageHeader eyebrow="404 · Page not found" title="This page missed its stop." subtitle="The link may be old, or the address may need another look." />
        <Link className="button button--primary" to="/">Go to dashboard</Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
