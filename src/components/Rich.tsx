// Renders **bold** spans in coaching text. Nothing else is parsed.
export default function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-paper">{p}</strong> : p))}</>;
}
