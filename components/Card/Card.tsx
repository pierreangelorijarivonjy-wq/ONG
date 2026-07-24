interface CardProps {
  title: string;
  value: string;
  hint?: string;
  tone?: "default" | "accent";
}

export default function Card({ title, value, hint, tone = "default" }: CardProps) {
  return (
    <article className={`stat-card ${tone === "accent" ? "accent" : ""}`}>
      <h3>{value}</h3>
      <p>{title}</p>
      {hint ? <span className="hint">{hint}</span> : null}
    </article>
  );
}
