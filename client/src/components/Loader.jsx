import "./Loader.css";

// Shown while we wait for the server
export default function Loader({ text = "Ielādē..." }) {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
