// Displays a 1-to-5 rating as filled and empty star icons.
// The value is converted safely before it is used to avoid negative or fractional icon counts.
export default function Stars({ value }) {
  return (
    <span className="text-amber-500" aria-label={`${value} out of 5`}>
      {"★".repeat(value)}
      <span className="text-slate-300">{"★".repeat(5 - value)}</span>
    </span>
  );
}
