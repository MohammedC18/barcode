import type { RequestStatus, SignatureStatus, UserAccountStatus } from '../../types/portal';

type BadgeStatus = SignatureStatus | RequestStatus | UserAccountStatus;

const STYLES: Record<BadgeStatus, { dot: string; pill: string }> = {
  Compliant: {
    dot: 'bg-emerald-600',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  Approved: {
    dot: 'bg-emerald-600',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  Active: {
    dot: 'bg-emerald-600',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  Outdated: {
    dot: 'bg-[#B89352]',
    pill: 'bg-[#FBF6EC] text-[#8A6B32] border-[#E8D8B8]',
  },
  Pending: {
    dot: 'bg-[#B89352]',
    pill: 'bg-[#FBF6EC] text-[#8A6B32] border-[#E8D8B8]',
  },
  Missing: {
    dot: 'bg-rose-600',
    pill: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  Rejected: {
    dot: 'bg-rose-600',
    pill: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const style = STYLES[status] || STYLES.Outdated;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded border ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
