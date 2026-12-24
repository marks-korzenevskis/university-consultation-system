// The UKPS logo (three mountains). Colors come from CSS variables.
export default function Logo({ width = 132 }) {
  return (
    <svg width={width} viewBox="0 0 132 99" role="img" aria-label="UKPS">
      <polygon points="69,0 132,99 6,99" fill="var(--color-primary-light)" />
      <polygon points="43,20 0,99 87,99" fill="var(--color-primary-strong)" />
      <polygon points="99,39 66,99 132,99" fill="var(--color-primary-dark)" />
    </svg>
  );
}
