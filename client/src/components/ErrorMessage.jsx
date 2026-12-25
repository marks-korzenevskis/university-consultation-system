import "./ErrorMessage.css";

// Shown when data could not be loaded. Form and action errors stay as they are.
export default function ErrorMessage({
  title = "Neizdevās ielādēt datus",
  text,
  onRetry,
}) {
  return (
    <div className="alert error-message" role="alert">
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          className="button button--outline"
          onClick={onRetry}
        >
          Mēģināt vēlreiz
        </button>
      )}
    </div>
  );
}
