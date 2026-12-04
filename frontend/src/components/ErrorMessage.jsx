function ErrorMessage({ children, onRetry, retryLabel = 'Try again' }) {
  if (!children) return null;
  return <div className="alert alert--error" role="alert"><span>{children}</span>{onRetry && <button className="alert__retry" type="button" onClick={onRetry}>{retryLabel}</button>}</div>;
}

export default ErrorMessage;
