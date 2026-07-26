export default function StatCard({ label, value, sub, accent = 'text-slate-900', Icon, iconClass = 'bg-slate-100 text-slate-500' }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        {Icon && (
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconClass}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
    </div>
  );
}
