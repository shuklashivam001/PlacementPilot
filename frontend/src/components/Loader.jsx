function Loader({ message = 'Loading…' }) {
  return (
    <div className="loading-state loading-state--skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="loading-state__spinner" aria-hidden="true" />
      <span className="loading-state__skeleton" aria-hidden="true"><i /><i /><i /></span>
      <span className="loading-state__message">{message}</span>
    </div>
  );
}

export default Loader;
