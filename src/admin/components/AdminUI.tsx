import { ReactNode } from 'react';
import { X, Loader2, Inbox } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { translateAdminText } from '../adminDictionary';

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const { language } = useLanguage();
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#0F1B1B]/12">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8A6B38]">
            {translateAdminText(eyebrow, language)}
          </p>
        )}
        <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#0F1B1B] tracking-[-0.01em]">
          {translateAdminText(title, language)}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-[#525E5B]">
            {translateAdminText(subtitle, language)}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[#FDFBF6] border border-[#0F1B1B]/12 rounded-lg shadow-[0_10px_28px_-20px_rgba(15,27,27,0.18)] ${className}`}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-5 border transition-colors shadow-[0_10px_26px_-20px_rgba(15,27,27,0.16)] ${
        accent
          ? 'bg-[#EFE9DA]/85 border-[#9A7640]/45'
          : 'bg-[#FDFBF6] border-[#0F1B1B]/12 hover:border-[#0F1B1B]/25'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#525E5B]">
          {label}
        </p>
        {icon && (
          <span className="inline-flex items-center justify-center h-8 w-8 rounded-md bg-[#0F1B1B] text-[#D2B484] shrink-0">
            {icon}
          </span>
        )}
      </div>
      <p
        dir="ltr"
        className={`mt-3 font-serif text-2xl sm:text-[28px] leading-none tabular-nums font-medium ${
          accent ? 'text-[#8A6B38]' : 'text-[#0F1B1B]'
        }`}
      >
        {value}
      </p>
      {sublabel && <p className="mt-2 text-xs text-[#525E5B]">{sublabel}</p>}
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Available: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Clean: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Inspected: 'bg-emerald-100/80 text-emerald-900 border-emerald-300',
  Paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Served: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',

  'Checked In': 'bg-[#0F1B1B] text-[#D2B484] border-[#0F1B1B]',
  Occupied: 'bg-[#0F1B1B]/10 text-[#0F1B1B] border-[#0F1B1B]/25',
  VIP: 'bg-[#EFE9DA] text-[#8A6B38] border-[#9A7640]/45',
  Royal: 'bg-amber-100 text-amber-900 border-amber-300',
  Reserved: 'bg-[#EFE9DA] text-[#8A6B38] border-[#9A7640]/45',

  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Partial: 'bg-amber-50 text-amber-800 border-amber-200',
  Cleaning: 'bg-sky-50 text-sky-800 border-sky-200',
  'In Progress': 'bg-sky-50 text-sky-800 border-sky-200',
  Preparing: 'bg-sky-50 text-sky-800 border-sky-200',
  Requested: 'bg-amber-50 text-amber-800 border-amber-200',
  High: 'bg-amber-100 text-amber-900 border-amber-300',
  New: 'bg-sky-50 text-sky-800 border-sky-200',

  'Checked Out': 'bg-[#EFE9DA] text-[#42504D] border-[#0F1B1B]/15',
  Standard: 'bg-[#EFE9DA] text-[#42504D] border-[#0F1B1B]/15',
  Normal: 'bg-[#EFE9DA] text-[#42504D] border-[#0F1B1B]/15',
  Low: 'bg-[#EFE9DA]/80 text-[#525E5B] border-[#0F1B1B]/12',
  Hidden: 'bg-[#EFE9DA]/80 text-[#525E5B] border-[#0F1B1B]/12',
  Inactive: 'bg-[#EFE9DA]/80 text-[#525E5B] border-[#0F1B1B]/12',

  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  'No Show': 'bg-rose-50 text-rose-700 border-rose-200',
  Unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
  Dirty: 'bg-rose-50 text-rose-700 border-rose-200',
  Maintenance: 'bg-orange-50 text-orange-800 border-orange-200',
  'Out of Service': 'bg-rose-100 text-rose-800 border-rose-300',
  Urgent: 'bg-rose-100 text-rose-900 border-rose-300',
  Refunded: 'bg-purple-50 text-purple-800 border-purple-200',
  Refund: 'bg-purple-50 text-purple-800 border-purple-200',
  Expense: 'bg-orange-50 text-orange-800 border-orange-200',
};

export function StatusBadge({ label }: { label: string }) {
  const { language } = useLanguage();
  const style = BADGE_STYLES[label] || 'bg-[#EFE9DA] text-[#0F1B1B] border-[#0F1B1B]/15';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[11px] font-medium border whitespace-nowrap ${style}`}
    >
      {translateAdminText(label, language)}
    </span>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B1B]/65 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto bg-[#F7F3E9] text-[#0F1B1B] border border-[#0F1B1B]/15 rounded-lg shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#F7F3E9]/95 backdrop-blur-md border-b border-[#0F1B1B]/12">
          <div>
            <h2 className="font-serif text-xl text-[#0F1B1B] font-medium">{title}</h2>
            {subtitle && <p className="text-xs text-[#525E5B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#EFE9DA] border border-[#0F1B1B]/15 text-[#0F1B1B] hover:bg-[#0F1B1B] hover:text-[#F7F3E9] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-[#525E5B] gap-3">
      <Loader2 className="h-6 w-6 animate-spin text-[#0F1B1B]" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[#0F1B1B]/20 rounded-lg bg-[#EFE9DA]/50">
      <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-[#0F1B1B] text-[#D2B484] mb-3">
        <Inbox className="h-5 w-5" />
      </span>
      <p className="font-serif text-lg text-[#0F1B1B] font-medium">{title}</p>
      {description && (
        <p className="mt-1.5 text-sm text-[#525E5B] max-w-md">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const INPUT_CLS =
  'w-full px-3.5 py-2.5 bg-[#FDFBF6] border border-[#0F1B1B]/18 rounded-[4px] text-sm text-[#0F1B1B] placeholder:text-[#7A8481] focus:border-[#0F1B1B] focus:outline-none [color-scheme:light]';

export const LABEL_CLS =
  'block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#42504D] mb-1.5';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold tracking-[0.1em] uppercase rounded-[4px] hover:bg-[#192D2D] disabled:opacity-50 transition-colors';

export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#EFE9DA] border border-[#0F1B1B]/18 text-[#0F1B1B] text-xs font-semibold tracking-[0.08em] uppercase rounded-[4px] hover:bg-[#E5DEC9] hover:border-[#0F1B1B]/35 disabled:opacity-50 transition-colors';

export const BTN_DANGER =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold tracking-[0.08em] uppercase rounded-[4px] hover:bg-rose-100 disabled:opacity-50 transition-colors';
