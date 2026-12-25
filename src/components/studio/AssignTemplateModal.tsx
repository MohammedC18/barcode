import { useMemo, useState } from 'react';
import { Check, Search, Users, X } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { SignatureTemplate } from '../../types/portal';

interface AssignTemplateModalProps {
  template: SignatureTemplate | null;
  onClose: () => void;
}

export function AssignTemplateModal({ template, onClose }: AssignTemplateModalProps) {
  const { employees, templates, assignTemplateToEmployees } = usePortal();
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    template
      ? employees
          .filter((e) => e.assignedTemplateId === template.id)
          .map((e) => e.profileId)
      : []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.profileId.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q)
    );
  }, [employees, query]);

  if (!template) return null;

  const toggle = (pid: string) => {
    setSelectedIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
    );
  };

  const handleSave = () => {
    assignTemplateToEmployees(template.id, selectedIds);
    onClose();
  };

  const getTemplateName = (id: string) =>
    templates.find((t) => t.id === id)?.name || id;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-[1px] p-0 sm:p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-white border border-[#E6E1D6] rounded-t-2xl sm:rounded-xl shadow-xl flex flex-col max-h-[90vh] sm:max-h-[85vh] overflow-hidden animate-scale-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E1D6]">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#B89352]" />
            <div>
              <h3 className="text-sm font-semibold text-[#141619]">
                Assign Template to Employees
              </h3>
              <p className="text-[11px] text-[#68645E]">{template.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#68645E] hover:text-[#141619] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E6E1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#68645E] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter employees..."
              className="w-full pl-8 pr-3 py-2 sm:py-1.5 text-xs rounded-lg border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(employees.map((e) => e.profileId))}
              className="flex-1 sm:flex-none text-xs font-medium text-[#141619] px-3 py-1.5 border border-[#E6E1D6] rounded-lg hover:bg-[#F7F5F0]"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="flex-1 sm:flex-none text-xs font-medium text-[#68645E] px-3 py-1.5 border border-[#E6E1D6] rounded-lg hover:bg-[#F7F5F0]"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E6E1D6]">
          {filtered.map((emp) => {
            const checked = selectedIds.includes(emp.profileId);
            return (
              <label
                key={emp.profileId}
                className="flex items-center justify-between px-5 py-3 hover:bg-[#FBF6EC]/40 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#141619] border-[#141619] text-white'
                        : 'bg-white border-[#E6E1D6]'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(emp.profileId)}
                    className="hidden"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#141619] truncate">
                      {emp.fullName}{' '}
                      <span className="font-mono text-[11px] text-[#68645E]">
                        ({emp.profileId})
                      </span>
                    </div>
                    <div className="text-[11px] text-[#68645E] truncate">
                      Current: {getTemplateName(emp.assignedTemplateId)}
                    </div>
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F7F5F0] border-t border-[#E6E1D6] rounded-b-md">
          <span className="text-xs text-[#68645E]">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={selectedIds.length === 0}
              className="px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32] disabled:opacity-50"
            >
              Assign Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
