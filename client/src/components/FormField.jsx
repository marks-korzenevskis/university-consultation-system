import "./FormField.css";

// Label above a control, a hint or an error below it. All fields are required.
export default function FormField({ label, name, error, hint, children }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      {children}
      {/* the error takes the place of the hint */}
      {error ? (
        <p className="form-field__error">{error}</p>
      ) : (
        hint && <p className="form-field__hint">{hint}</p>
      )}
    </div>
  );
}
