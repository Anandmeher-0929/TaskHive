export default function StatCard({ label, value, icon: Icon, tint }) {
  return (
    <div className="bg-surface-raised border border-border rounded-card p-4 flex items-center gap-3.5 shadow-soft animate-fade-in">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${tint}1A`, color: tint }}
      >
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-2xl font-display font-bold leading-none">{value}</p>
        <p className="text-xs text-ink-muted mt-1">{label}</p>
      </div>
    </div>
  );
}
