import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from './ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function GoogleAuthButton() {
  const buttonRef = useRef(null);
  const [error, setError] = useState('');
  const { loginWithGoogle } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    if (!clientId || !buttonRef.current) return undefined;
    let cancelled = false;

    const initializeGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          setError('');
          try {
            await loginWithGoogle(credential);
            navigate(location.state?.from?.pathname || '/', { replace: true });
          } catch (requestError) {
            setError(requestError.message);
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: Math.min(buttonRef.current.clientWidth, 400),
      });
    };

    const existingScript = document.querySelector('script[data-google-identity]');
    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else {
      const script = existingScript || document.createElement('script');
      const handleLoad = () => initializeGoogle();
      const handleError = () => {
        if (!cancelled) setError('Google sign-in could not load. Check your connection and reload the page.');
      };

      script.addEventListener('load', handleLoad, { once: true });
      script.addEventListener('error', handleError, { once: true });
      if (!existingScript) {
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.dataset.googleIdentity = 'true';
        document.head.appendChild(script);
      }
    }

    return () => { cancelled = true; };
  }, [clientId, loginWithGoogle, location.state, navigate]);

  if (!clientId) {
    return (
      <p className="auth-google-status" role="status">
        Google sign-in unavailable. Check VITE_GOOGLE_CLIENT_ID and restart the frontend.
      </p>
    );
  }

  return (
    <>
      <div className="google-auth-divider"><span>or continue with</span></div>
      <div className="google-auth-button" ref={buttonRef} />
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}

export default GoogleAuthButton;
