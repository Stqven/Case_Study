import React, { ReactNode } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for Tailwind class merging
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Design Tokens ────────────────────────────────────────────────────────────

export const Colors = {
  primary: '#1A5276',
  primaryLight: '#2E86C1',
  accent: '#27AE60',
  accentAlt: '#F39C12',
  danger: '#E74C3C',
  background: '#F4F6F9',
  card: '#FFFFFF',
  border: '#D5D8DC',
  text: '#1C2833',
  textMuted: '#717D7E',
  textLight: '#FFFFFF',
  refund: '#1E8449',
  owed: '#B03A2E',
};

// ─── StepHeader ───────────────────────────────────────────────────────────────

interface StepHeaderProps {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
}

export function StepHeader({ step, total, title, subtitle }: StepHeaderProps) {
  return (
    <div className="pb-6">
      <div className="text-[12px] text-text-muted uppercase tracking-[1.2px] mb-2 font-semibold">
        Step {step} of {total}
      </div>
      <div className="flex gap-1.5 mb-4">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "grow h-1 rounded-full",
              i < step ? "bg-primary" : "bg-border"
            )}
          />
        ))}
      </div>
      <h1 className="text-2xl font-bold text-text mb-1">{title}</h1>
      {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
    </div>
  );
}

// ─── FormField ────────────────────────────────────────────────────────────────

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  type?: string;
  prefix?: string;
  error?: string;
  maxLength?: number;
  hint?: string;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  type = 'text',
  prefix,
  error,
  maxLength,
  hint,
}: FormFieldProps) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-text mb-1">{label}</label>
      {hint && <p className="text-xs text-text-muted mb-1.5">{hint}</p>}
      <div className={cn(
        "flex items-center border-[1.5px] border-border rounded-xl bg-card px-3 transition-colors focus-within:border-primary",
        error && "border-danger"
      )}>
        {prefix && <span className="text-base text-text-muted mr-1">{prefix}</span>}
        <input
          className="flex-1 h-12 text-base text-text bg-transparent outline-none placeholder:text-text-muted"
          value={value}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder={placeholder ?? ''}
          type={type}
          maxLength={maxLength}
        />
      </div>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}

// ─── CurrencyField ────────────────────────────────────────────────────────────

interface CurrencyFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
  allowNegative?: boolean;
}

export function CurrencyField({ label, value, onChange, hint, allowNegative }: CurrencyFieldProps) {
  const [text, setText] = React.useState(value === 0 ? '' : String(value));

  const handleChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.-]/g, '');
    setText(cleaned);
    const num = parseFloat(cleaned);
    if (!isNaN(num)) {
      onChange(allowNegative ? num : Math.abs(num));
    } else if (cleaned === '' || cleaned === '-') {
      onChange(0);
    }
  };

  return (
    <FormField
      label={label}
      value={text}
      onChangeText={handleChange}
      prefix="$"
      type="number"
      placeholder="0.00"
      hint={hint}
    />
  );
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────

export function SectionTitle({ title, icon }: { title: string; icon?: string }) {
  return (
    <div className="flex items-center mb-4 mt-2">
      {icon && <span className="text-lg mr-2">{icon}</span>}
      <h2 className="text-base font-bold text-primary uppercase tracking-[0.8px]">{title}</h2>
    </div>
  );
}

// ─── ToggleRow ────────────────────────────────────────────────────────────────

interface ToggleRowProps {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
  hint?: string;
}

export function ToggleRow({ label, value, onChange, hint }: ToggleRowProps) {
  return (
    <div className="flex justify-between items-center mb-4 py-1">
      <div className="flex-1 mr-3">
        <label className="block text-sm font-semibold text-text">{label}</label>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
          value ? "bg-primary-light" : "bg-border"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
            value ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

// ─── SelectRow ────────────────────────────────────────────────────────────────

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectGroupProps<T extends string> {
  label: string;
  options: SelectOption<T>[];
  value: T;
  onChange: (val: T) => void;
}

export function SelectGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: SelectGroupProps<T>) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-text mb-1">{label}</label>
      <div className="grid gap-2">
        {options.map(opt => (
          <button
            key={opt.value}
            className={cn(
              "border-[1.5px] border-border rounded-xl py-2.5 px-3.5 text-left transition-all",
              value === opt.value ? "border-primary bg-sky-50 text-primary font-semibold" : "bg-card text-text-muted"
            )}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── PrimaryButton ────────────────────────────────────────────────────────────

interface ButtonProps {
  title: string;
  onClick: () => void;
  variant?: 'primary' | 'outline' | 'ghost';
  loading?: boolean;
  className?: string;
}

export function Button({ title, onClick, variant = 'primary', loading, className }: ButtonProps) {
  const base = "w-full rounded-xl py-4 font-bold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none mt-2";
  const variants = {
    primary: "bg-primary text-white",
    outline: "bg-transparent border-[1.5px] border-primary text-primary",
    ghost: "bg-transparent text-text-muted",
  };

  return (
    <button
      className={cn(base, variants[variant], className)}
      onClick={onClick}
      disabled={loading}
    >
      {loading ? 'Loading...' : title}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn(
      "bg-card rounded-2xl p-4 mb-3 shadow-[0_1px_4px_rgba(0,0,0,0.06)] border border-black/5",
      className
    )}>
      {children}
    </div>
  );
}

// ─── ResultRow ────────────────────────────────────────────────────────────────

export function ResultRow({
  label,
  value,
  bold,
  accent,
  indent,
}: {
  label: string;
  value: string;
  bold?: boolean;
  accent?: boolean;
  indent?: boolean;
}) {
  return (
    <div className={cn("flex justify-between py-1.5", indent && "pl-4")}>
      <span className={cn("text-sm text-text", bold && "font-bold text-[15px]")}>{label}</span>
      <span className={cn(
        "text-sm text-text text-right",
        bold && "font-bold text-[15px]",
        accent && "text-accent"
      )}>
        {value}
      </span>
    </div>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────

export function Divider() {
  return <div className="h-px bg-border my-2" />;
}

// ─── Layout Components (Web specific) ─────────────────────────────────────────

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-h-screen px-5 flex flex-col pb-10 pt-safe", className)}>
      {children}
    </div>
  );
}

export function ScrollArea({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex-1 overflow-y-auto", className)}>
      {children}
    </div>
  );
}
