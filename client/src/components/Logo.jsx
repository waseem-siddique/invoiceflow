export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="ifg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f9d83" />
          <stop offset="1" stopColor="#17453c" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#ifg)" />
      <rect x="12" y="13" width="24" height="4.5" rx="2.25" fill="#ffffff" />
      <rect x="12" y="21.75" width="16" height="4.5" rx="2.25" fill="#ffffff" opacity="0.85" />
      <rect x="12" y="30.5" width="9" height="4.5" rx="2.25" fill="#ffffff" opacity="0.65" />
      <circle cx="33" cy="32.75" r="6.5" fill="#f5b73d" />
      <path
        d="M30.4 30.4h5.2M30.4 32.6h5.2M31.1 30.4c2.1 0 2.9 1.1 2.9 2.3 0 1.4-1 2.5-2.6 2.5l2.9 2.6"
        fill="none"
        stroke="#17453c"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ size = 36, dark = false, tagline = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <div className="leading-tight">
        <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
          Invoice<span className="text-brand-400">Flow</span>
        </span>
        {tagline && (
          <p className={`text-[11px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Get paid on time, every time
          </p>
        )}
      </div>
    </div>
  );
}
