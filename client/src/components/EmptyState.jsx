import "./EmptyState.css";

// Shown when a list has nothing to display
export default function EmptyState({ title, text, icon, children }) {
  return (
    <div className="empty">
      {icon && <span className="empty__icon">{icon}</span>}
      <p className="empty__title">{title}</p>
      {text && <p className="empty__text">{text}</p>}
      {children}
    </div>
  );
}
