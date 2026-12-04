function FormField({
  label,
  id,
  name,
  type = 'text',
  value,
  onChange,
  autoComplete,
  required = false,
  minLength,
  maxLength,
  error,
  inputMode,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input
        className={`field__input${error ? ' field__input--error' : ''}`}
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <span className="field__error" id={errorId}>{error}</span>}
    </div>
  );
}

export default FormField;
