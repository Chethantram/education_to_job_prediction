// components/ui/stats-card.jsx
export function StatsCard({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-3xl md:text-4xl font-bold mb-2 text-white">{value}</div>
      <div className="text-sm opacity-90 text-white/90">{label}</div>
    </div>
  );
}