import { Inbox } from 'lucide-react';

export default function EmptyState({ title, subtitle, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6 animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-accent-soft flex items-center justify-center mb-4">
        <Inbox size={24} className="text-accent" />
      </div>
      <h3 className="font-display font-semibold text-base">{title}</h3>
      {subtitle && <p className="text-sm text-ink-muted mt-1 max-w-xs">{subtitle}</p>}
      {actionLabel && (
        <button
          onClick={onAction}
          className="focus-ring mt-4 text-sm font-semibold px-4 py-2 rounded-xl bg-accent text-white hover:brightness-110 shadow-soft transition-all active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
