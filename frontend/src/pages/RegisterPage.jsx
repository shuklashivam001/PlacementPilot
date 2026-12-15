import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FormField from '../components/FormField.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import GoogleAuthButton from '../components/GoogleAuthButton.jsx';

const features = ['Job description analysis', 'Resume skill gap', 'Assessment practice', 'AI mock interview', 'Learning assistant', 'Preparation planner'];

function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      await register(form);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-intro" aria-labelledby="register-intro-title">
        <Link className="brand brand--light" to="/">
          <span className="brand__mark" aria-hidden="true">P</span>
          <span>PlacementPilot</span>
        </Link>
        <div className="auth-intro__copy">
          <p className="eyebrow eyebrow--light">Make your preparation count</p>
          <h1 id="register-intro-title">A clearer path from practice to placement.</h1>
          <p>Set up your workspace and start building momentum toward your next role.</p>
        </div>
        <ul className="auth-feature-list" aria-label="PlacementPilot modules">{features.map((feature) => <li key={feature}><Icon name="sparkle" size={16} />{feature}</li>)}</ul>
        <p className="auth-intro__note">Your plan grows with your progress.</p>
      </section>

      <section className="auth-panel" aria-labelledby="register-title">
        <div className="auth-panel__content">
          <PageHeader id="register-title" eyebrow="Get started" title="Create your account" subtitle="A few details will get your workspace ready." className="auth-page-header" />
          <ErrorMessage>{error}</ErrorMessage>
          <form className="form-stack" onSubmit={handleSubmit}>
            <FormField
              id="register-name"
              name="name"
              label="Full name"
              value={form.name}
              onChange={updateField}
              autoComplete="name"
              minLength={2}
              maxLength={60}
              required
            />
            <FormField
              id="register-email"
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
              id="register-password"
              name="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={updateField}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            <p className="form-hint">Use at least 8 characters, including a letter and a number.</p>
            <button className="button button--primary button--full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <GoogleAuthButton />
          <p className="auth-switch">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
