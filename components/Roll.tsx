export default function Roll({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden>
        {[...text].map((c, i) => (
          <span
            key={i}
            data-c={c === " " ? "\u00a0" : c}
            style={{ "--i": i } as React.CSSProperties}
          >
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </span>
    </>
  );
}
