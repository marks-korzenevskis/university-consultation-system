import "./ChoiceCards.css";

// A choice between a few options shown as cards with radio buttons
export default function ChoiceCards({
  legend,
  name,
  options,
  value,
  disabled,
  onChange,
}) {
  return (
    <fieldset className="choices" disabled={disabled}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="choice-card">
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <option.Icon />
          <span>
            <strong>{option.label}</strong>
            <small>{option.hint}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
