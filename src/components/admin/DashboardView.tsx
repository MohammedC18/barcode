import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileUp,
  Loader2,
  ScanSearch,
  Users,
} from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import { StatusBadge } from '../ui/StatusBadge';
import { ImportCsvModal } from './ImportCsvModal';

export function DashboardView() {
  const {
    employees,
    templates,
    can,
    openEmployeeInStudio,
    runSimulatedDomainAudit,
    notify,
  } = usePortal();
  const [importOpen, setImportOpen] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [auditSummary, setAuditSummary] = useState<{
    scanned: number;
    compliant: number;
    outdated: number;
    missing: number;
    timestamp: string;
  } | null>(null);

  const stats = useMemo(() => {
    const total = employees.length;
    const compliant = employees.filter((e) => e.status === 'Compliant').length;
    const outdated = employees.filter((e) => e.status === 'Outdated').length;
    const missing = employees.filter((e) => e.status === 'Missing').length;
    const nonCompliant = outdated + missing;
    const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));

    return {
      total,
      compliant,
      outdated,
      missing,
      nonCompliant,
      compliantPct: pct(compliant),
      outdatedPct: pct(outdated),
      missingPct: pct(missing),
    };
  }, [employees]);

  const actionableEmployees = useMemo(
    () =>
      employees.filter(
        (e) => e.status === 'Missing' || e.status === 'Outdated'
      ),
    [employees]
  );

  const getTemplateName = (id: string) =>
    templates.find((t) => t.id === id)?.name || id;

  const handleSimulateAudit = () => {
    if (auditing) return;
    setAuditing(true);
    setAuditSummary(null);

    setTimeout(() => {
      const result = runSimulatedDomainAudit();
      setAuditing(false);
      setAuditSummary({
        ...result,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      notify(
        'success',
        'Domain Audit Complete (DEMO)',
        `Scanned ${result.scanned} profiles: ${result.compliant} compliant, ${result.outdated} outdated, ${result.missing} missing.`
      );
    }, 900);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#141619]">
            Compliance Dashboard
          </h2>
          <p className="text-xs text-[#68645E]">
            Organization-wide signature alignment across assigned templates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {can('employee:import') && (
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded hover:bg-[#FBF6EC] hover:border-[#B89352] transition-colors"
            >
              <FileUp className="w-3.5 h-3.5 text-[#B89352]" />
              Import Profile IDs
            </button>
          )}

          <button
            type="button"
            onClick={handleSimulateAudit}
            disabled={auditing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32] disabled:opacity-70 transition-colors"
          >
            {auditing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <ScanSearch className="w-3.5 h-3.5 text-[#B89352]" />
                Simulate Domain Audit
              </>
            )}
          </button>
        </div>
      </div>

      {auditing && (
        <div className="flex items-center gap-3 bg-[#FBF6EC] border border-[#E8D8B8] rounded-md px-4 py-3 text-xs text-[#141619]">
          <Loader2 className="w-4 h-4 text-[#B89352] animate-spin shrink-0" />
          <span>
            <strong>Simulated Audit:</strong> Checking {employees.length} employee records against assigned template versions...
          </span>
        </div>
      )}

      {auditSummary && !auditing && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#B89352] rounded-md px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[#141619]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Audit Complete ({auditSummary.timestamp} · DEMO):</strong>{' '}
              {auditSummary.scanned} scanned — {auditSummary.compliant} Compliant,{' '}
              {auditSummary.outdated} Outdated, {auditSummary.missing} Missing.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAuditSummary(null)}
            className="text-[#68645E] hover:text-[#141619] font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card-interactive bg-white border border-[#E6E1D6] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#68645E]">
              Total Profiles
            </span>
            <Users className="w-4 h-4 text-[#B89352]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#141619] tabular-nums">
            {stats.total}
          </div>
          <p className="mt-0.5 text-[11px] text-[#68645E]">
            Active directory records
          </p>
        </div>

        <div className="card-interactive bg-white border border-[#E6E1D6] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#68645E]">
              Compliant Signatures
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#141619] tabular-nums">
            {stats.compliant}
          </div>
          <p className="mt-0.5 text-[11px] text-[#68645E]">
            {stats.compliantPct}% aligned with assigned template
          </p>
        </div>

        <div className="card-interactive bg-white border border-[#E6E1D6] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#68645E]">
              Missing / Outdated
            </span>
            <AlertTriangle className="w-4 h-4 text-[#B89352]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#141619] tabular-nums">
            {stats.nonCompliant}
          </div>
          <p className="mt-0.5 text-[11px] text-[#68645E]">
            {stats.outdated} outdated · {stats.missing} missing
          </p>
        </div>
      </div>

      {/* Compliance Breakdown */}
      <div className="bg-white border border-[#E6E1D6] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#141619]">
            Compliance Breakdown
          </h3>
          <span className="text-xs text-[#68645E] tabular-nums">
            {stats.compliant} / {stats.total} compliant
          </span>
        </div>

        {[
          { label: 'Compliant', count: stats.compliant, pct: stats.compliantPct, color: 'bg-emerald-700' },
          { label: 'Outdated', count: stats.outdated, pct: stats.outdatedPct, color: 'bg-[#B89352]' },
          { label: 'Missing', count: stats.missing, pct: stats.missingPct, color: 'bg-rose-700' },
        ].map((row) => (
          <div key={row.label}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-[#141619]">{row.label}</span>
              <span className="text-[#68645E] tabular-nums">
                {row.count} ({row.pct}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#F7F5F0] rounded-full overflow-hidden border border-[#E6E1D6]">
              <div
                className={`h-full ${row.color} transition-all duration-300`}
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Actionable Table */}
      <div className="bg-white border border-[#E6E1D6] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E1D6]">
          <div>
            <h3 className="text-sm font-semibold text-[#141619]">
              Action Required — Missing & Outdated
            </h3>
            <p className="text-xs text-[#68645E]">
              Open an employee in Signature Studio to preview, update, or push.
            </p>
          </div>
          <span className="text-xs font-medium text-[#68645E] tabular-nums">
            {actionableEmployees.length} profiles
          </span>
        </div>

        {actionableEmployees.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="w-7 h-7 text-emerald-700 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#141619]">
              100% Compliance Achieved
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#E6E1D6]">
              {actionableEmployees.map((emp) => (
                <div key={emp.profileId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141619] truncate">
                        {emp.fullName}
                      </div>
                      <div className="text-xs text-[#68645E] truncate">
                        {emp.email}
                      </div>
                    </div>
                    <StatusBadge status={emp.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#68645E]">
                    <span className="font-mono px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6] text-[#141619]">
                      {emp.profileId}
                    </span>
                    <span className="truncate">{getTemplateName(emp.assignedTemplateId)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEmployeeInStudio(emp.profileId)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#FBF6EC] text-[#141619] border border-[#B89352] hover:bg-[#B89352] hover:text-white transition-colors"
                  >
                    Fix in Studio
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                    <th className="py-3 px-5">Employee</th>
                    <th className="py-3 px-4">Profile ID</th>
                    <th className="py-3 px-4">Assigned Template</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E1D6] text-xs">
                  {actionableEmployees.map((emp) => (
                    <tr key={emp.profileId} className="hover:bg-[#FBF6EC]/40">
                      <td className="py-3 px-5">
                        <div className="font-medium text-[#141619]">
                          {emp.fullName}
                        </div>
                        <div className="text-[11px] text-[#68645E]">
                          {emp.email}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6]">
                          {emp.profileId}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#68645E]">
                        {getTemplateName(emp.assignedTemplateId)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => openEmployeeInStudio(emp.profileId)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#FBF6EC] text-[#141619] border border-[#B89352] hover:bg-[#B89352] hover:text-white transition-colors"
                        >
                          Fix in Studio
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
