import "./Collapse.css";

// Shows and hides its content with a height animation.
// The content stays in the page, so it can also animate when closing.
export default function Collapse({ open, children }) {
  return (
    <div className={open ? "collapse collapse--open" : "collapse"}>
      <div className="collapse__inner">{children}</div>
    </div>
  );
}
