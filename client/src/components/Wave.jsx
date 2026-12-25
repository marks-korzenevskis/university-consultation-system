import "./Wave.css";

// The orange line from the PPA wireframes. The position comes from className.
export default function Wave({ className, viewBox = "0 0 1920 1080" }) {
  return (
    <svg
      className={`wave ${className}`}
      viewBox={viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* starts and ends outside the box, so the ends are never visible */}
      <path d="M-120 18L0 10C270-8 420 190 600 330C850 525 1120 555 1360 665C1590 775 1660 1045 1920 1080L2060 1099" />
    </svg>
  );
}
