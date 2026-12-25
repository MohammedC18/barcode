import { useMemo, useState } from 'react';
import { Palette, Search, SlidersHorizontal, Zap } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { Employee, SignatureStatus } from '../../types/portal';
import { renderTemplateForEmployee } from '../../utils/signatureEngine';
import { StatusBadge } from '../ui/StatusBadge';

type FilterOption = 'All' | SignatureStatus;

export function DirectoryView() {
  const {
    employees,
    templates,
    companySettings,
    can,
    openEmployeeInStudio,
    assignTemplateToEmployees,
    simulateLivePush,
  } = usePortal();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('All');

  const counts = useMemo(
    () => ({
      All: employees.length,
      Compliant: employees.filter((e) => e.status === 'Compliant').length,
      Outdated: employees.filter((e) => e.status === 'Outdated').length,
      Missing: employees.filter((e) => e.status === 'Missing').length,
    }),
    [employees]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((emp) => {
      if (filter !== 'All' && emp.status !== filter) return false;
      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.profileId.toLowerCase().includes(q)
      );
    });
  }, [employees, filter, query]);

  const handleQuickPush = (emp: Employee) => {
    const tpl =
      templates.find((t) => t.id === emp.assignedTemplateId) || templates[0];
    const ver =
      tpl.versions.find((v) => v.version === tpl.currentVersion) ||
      tpl.versions[tpl.versions.length - 1];
    const html = renderTemplateForEmployee(
      ver.htmlContent,
      emp,
      companySettings,
      ver.visualConfig
    );
    simulateLivePush({
      profileId: emp.profileId,
      fullName: emp.fullName,
      email: emp.email,
      designation: emp.designation,
      phone: emp.phone,
      website: emp.website || companySettings.defaultWebsite,
      location: emp.location,
      headshotUrl: emp.headshotUrl,
      templateId: tpl.id,
      templateVersion: tpl.currentVersion,
      generatedHtml: html,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[#141619]">
          Directory & Audit
        </h2>
        <p className="text-xs text-[#68645E]">
          Search profiles, assign signature templates, or open in Signature Studio.
        </p>
      </div>

      <div className="bg-white border border-[#E6E1D6] rounded-md p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#68645E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or Profile ID..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded border border-[#E6E1D6] bg-[#F7F5F0]/50 focus:outline-none focus:bg-white focus:border-[#B89352]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Compliant', 'Outdated', 'Missing'] as FilterOption[]).map(
            (opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors tabular-nums ${
                  filter === opt
                    ? 'bg-[#141619] text-white border-[#141619]'
                    : 'bg-white text-[#68645E] border-[#E6E1D6] hover:text-[#141619]'
                }`}
              >
                {opt} ({counts[opt]})
              </button>
            )
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E6E1D6] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <SlidersHorizontal className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#141619]">
              No matching employee records
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="lg:hidden divide-y divide-[#E6E1D6]">
              {filtered.map((emp) => (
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

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#68645E]">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6] text-[#141619]">
                      {emp.profileId}
                    </span>
                    <span className="text-[#141619]">{emp.designation}</span>
                    <span>· {emp.location}</span>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#68645E] mb-1">
                      Assigned Template
                    </label>
                    <select
                      disabled={!can('template:assign')}
                      value={emp.assignedTemplateId}
                      onChange={(e) =>
                        assignTemplateToEmployees(e.target.value, [emp.profileId])
                      }
                      className="w-full text-xs bg-white border border-[#E6E1D6] rounded-lg px-2.5 py-2 text-[#141619]"
                    >
                      {templates
                        .filter((t) => t.status === 'Active' || t.id === emp.assignedTemplateId)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEmployeeInStudio(emp.profileId)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6] hover:border-[#B89352] hover:bg-[#FBF6EC]"
                    >
                      <Palette className="w-3.5 h-3.5 text-[#B89352]" />
                      Studio
                    </button>
                    {can('deployment:simulate') && (
                      <button
                        type="button"
                        onClick={() => handleQuickPush(emp)}
                        title="Simulate Live Push (DEMO MODE)"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#141619] text-white hover:bg-[#2A2D32]"
                      >
                        <Zap className="w-3.5 h-3.5 text-[#B89352]" />
                        Push
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                    <th className="py-3 px-4">Profile ID</th>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Designation / Location</th>
                    <th className="py-3 px-4">Assigned Template</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E1D6] text-xs">
                  {filtered.map((emp) => (
                    <tr key={emp.profileId} className="hover:bg-[#FBF6EC]/40">
                      <td className="py-3 px-4">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6]">
                          {emp.profileId}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#141619]">
                          {emp.fullName}
                        </div>
                        <div className="text-[11px] text-[#68645E]">
                          {emp.email}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[#141619]">{emp.designation}</div>
                        <div className="text-[11px] text-[#68645E]">
                          {emp.location}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          disabled={!can('template:assign')}
                          value={emp.assignedTemplateId}
                          onChange={(e) =>
                            assignTemplateToEmployees(e.target.value, [
                              emp.profileId,
                            ])
                          }
                          className="text-xs bg-white border border-[#E6E1D6] rounded-lg px-2 py-1 text-[#141619] max-w-[190px]"
                        >
                          {templates
                            .filter((t) => t.status === 'Active' || t.id === emp.assignedTemplateId)
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEmployeeInStudio(emp.profileId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6] hover:border-[#B89352] hover:bg-[#FBF6EC]"
                          >
                            <Palette className="w-3 h-3 text-[#B89352]" />
                            Studio
                          </button>
                          {can('deployment:simulate') && (
                            <button
                              type="button"
                              onClick={() => handleQuickPush(emp)}
                              title="Simulate Live Push (DEMO MODE)"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#141619] text-white hover:bg-[#2A2D32]"
                            >
                              <Zap className="w-3 h-3 text-[#B89352]" />
                              Push
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
