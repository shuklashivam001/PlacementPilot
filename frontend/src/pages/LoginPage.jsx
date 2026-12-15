import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FormField from '../components/FormField.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import GoogleAuthButton from '../components/GoogleAuthButton.jsx';

const features = ['Job description analysis', 'Resume skill gap', 'Assessment practice', 'AI mock interview', 'Learning assistant', 'Preparation planner'];

function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) return <Loader message="Checking your session…" />;
  if (user) return <Navigate to="/" replace />;

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-intro" aria-labelledby="login-intro-title">
        <Link className="brand brand--light" to="/">
          <span className="brand__mark" aria-hidden="true">P</span>
          <span>PlacementPilot</span>
        </Link>
        <div className="auth-intro__copy">
          <p className="eyebrow eyebrow--light">Your next opportunity starts here</p>
          <h1 id="login-intro-title">Prepare with a plan. Show up with confidence.</h1>
          <p>Bring your placement preparation into one clear, personal workspace.</p>
        </div>
        <ul className="auth-feature-list" aria-label="PlacementPilot modules">{features.map((feature) => <li key={feature}><Icon name="sparkle" size={16} />{feature}</li>)}</ul>
        <p className="auth-intro__note">Built for steady progress, one practice at a time.</p>
      </section>

      <section className="auth-panel" aria-labelledby="login-title">
        <div className="auth-panel__content">
          <PageHeader id="login-title" eyebrow="Welcome back" title="Log in to your account" subtitle="Pick up where your preparation left off." className="auth-page-header" />
          <ErrorMessage>{error}</ErrorMessage>
          <form className="form-stack" onSubmit={handleSubmit}>
            <FormField
              id="login-email"
              name="email"
              label="Email address"
              type="email"
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              inputMode="email"
              required
            />
            <FormField
              id="login-password"
              name="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={updateField}
              autoComplete="current-password"
              required
            />
            <button className="button button--primary button--full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>
          <GoogleAuthButton />
          <p className="auth-switch">
            New to PlacementPilot? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
