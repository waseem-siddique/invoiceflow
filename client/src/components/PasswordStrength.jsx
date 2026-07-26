import { Check, X } from 'lucide-react';

export const passwordChecks = [
  { key: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { key: 'lower', label: 'A lowercase letter (a–z)', test: (p) => /[a-z]/.test(p) },
  { key: 'upper', label: 'An uppercase letter (A–Z)', test: (p) => /[A-Z]/.test(p) },
  { key: 'number', label: 'A number (0–9)', test: (p) => /[0-9]/.test(p) },
  { key: 'symbol', label: 'A symbol (! @ # $ …)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const isPasswordValid = (p) => passwordChecks.every((c) => c.test(p));

const levels = [
  { label: 'Very weak', color: 'bg-red-500', text: 'text-red-600' },
  { label: 'Weak', color: 'bg-orange-500', text: 'text-orange-600' },
  { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-600' },
  { label: 'Good', color: 'bg-lime-500', text: 'text-lime-600' },
  { label: 'Strong', color: 'bg-brand-500', text: 'text-brand-600' },
];

export default function PasswordStrength({ password }) {
  if (!password) return null;

  const passed = passwordChecks.filter((c) => c.test(password)).length;
  const bonus = password.length >= 12 && passed === passwordChecks.length ? 1 : 0;
  const score = Math.min(passed - 1 + bonus, levels.length - 1);
  const level = levels[Math.max(score, 0)];

  return (
    <div className="mb-4 -mt-2">
      <div className="flex items-center gap-1.5">
        {levels.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${i <= score ? level.color : 'bg-slate-200'}`}
          />
        ))}
        <span className={`ml-2 w-20 text-right text-xs font-semibold ${level.text}`}>{level.label}</span>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {passwordChecks.map((c) => {
          const ok = c.test(password);
          return (
            <li key={c.key} className={`flex items-center gap-1.5 text-[11px] ${ok ? 'text-brand-600' : 'text-slate-400'}`}>
              {ok ? <Check size={11} className="shrink-0" /> : <X size={11} className="shrink-0" />}
              {c.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
