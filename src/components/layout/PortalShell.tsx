import { useState } from 'react';
import {
  CheckSquare,
  ClipboardList,
  FileSignature,
  LayoutDashboard,
  Menu,
  Palette,
  RotateCcw,
  Shield,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { AdminView, EmployeeView, UserRole } from '../../types/portal';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface PortalShellProps {
  children: React.ReactNode;
}

const ADMIN_GROUPS: Array<{
  group: string;
  items: Array<{
    id: AdminView;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    requiresUserManage?: boolean;
  }>;
}> = [
  {
    group: 'Create & Design',
    items: [
      {
        id: 'studio',
        label: 'Templates & Studio',
        hint: 'Design, import & preview signatures',
        icon: Palette,
      },
    ],
  },
  {
    group: 'Manage Team',
    items: [
      {
        id: 'dashboard',
        label: 'Compliance Overview',
        hint: 'Track who is up to date',
        icon: LayoutDashboard,
      },
      {
        id: 'directory',
        label: 'Employee Directory',
        hint: 'Search & assign templates',
        icon: Users,
      },
      {
        id: 'queue',
        label: 'Approval Queue',
        hint: 'Review submitted requests',
        icon: CheckSquare,
      },
    ],
  },
  {
    group: 'Access',
    items: [
      {
        id: 'users',
        label: 'Users & Permissions',
        hint: 'Manage team roles & logins',
        icon: UserCheck,
        requiresUserManage: true,
      },
    ],
  },
];

const EMPLOYEE_NAV: Array<{
  id: EmployeeView;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'my-dashboard',
    label: 'My Overview',
    hint: 'Your current signature status',
    icon: LayoutDashboard,
  },
  {
    id: 'my-profile',
    label: 'My Details',
    hint: 'Update name, phone & photo',
    icon: UserCog,
  },
  {
    id: 'my-signature',
    label: 'My Signature',
    hint: 'Preview & copy for Gmail',
    icon: FileSignature,
  },
  {
    id: 'my-requests',
    label: 'My Requests',
    hint: 'Track approval progress',
    icon: ClipboardList,
  },
];

export function PortalShell({ children }: PortalShellProps) {
  const {
    activeRole,
    setActiveRole,
    adminView,
    setAdminView,
    employeeView,
    setEmployeeView,
    requests,
    can,
    resetDemo,
  } = usePortal();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;

  const currentMeta =
    activeRole === 'User'
      ? EMPLOYEE_NAV.find((n) => n.id === employeeView)
      : ADMIN_GROUPS.flatMap((g) => g.items).find((n) => n.id === adminView);

  const viewKey = `${activeRole}-${activeRole === 'User' ? employeeView : adminView}`;

  const handleConfirmReset = () => {
    setResetConfirmOpen(false);
    resetDemo();
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E6E1D6]">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-[#E6E1D6] bg-[#141619]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <img
              src="/barcode-logo.png"
              alt="Barcode Entertainment"
              className="h-8 w-auto object-contain block"
            />
            <p className="text-[11px] text-[#B89352] mt-2 font-medium tracking-wide">
              Signature Intelligence Portal
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden text-white/70 hover:text-white p-1.5 rounded-md hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {activeRole === 'User' ? (
          <div className="space-y-1.5">
            <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#68645E]">
              My Workspace
            </div>
            {EMPLOYEE_NAV.map((item) => {
              const Icon = item.icon;
              const active = employeeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setEmployeeView(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-medium rounded-lg ${
                    active
                      ? 'bg-[#141619] text-white shadow-sm'
                      : 'text-[#68645E] hover:text-[#141619] hover:bg-[#F7F5F0]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#B89352]' : 'text-[#68645E]'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          ADMIN_GROUPS.map((grp) => {
            const visibleItems = grp.items.filter(
              (item) => !item.requiresUserManage || can('user:manage')
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={grp.group} className="space-y-1.5">
                <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#68645E]">
                  {grp.group}
                </div>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = adminView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setAdminView(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] font-medium rounded-lg ${
                        active
                          ? 'bg-[#141619] text-white shadow-sm'
                          : 'text-[#68645E] hover:text-[#141619] hover:bg-[#F7F5F0]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-[#B89352]' : 'text-[#68645E]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'queue' && pendingCount > 0 && (
                        <span
                          className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                            active
                              ? 'bg-[#B89352] text-white'
                              : 'bg-[#FBF6EC] text-[#8A6B32] border border-[#E8D8B8]'
                          }`}
                        >
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#E6E1D6] space-y-3 bg-[#F7F5F0]/60">
        <div className="px-3.5 py-2.5 bg-white border border-[#E6E1D6] rounded-lg text-[11px] text-[#68645E] leading-relaxed">
          <div className="font-semibold text-[#141619]">Demo Workspace</div>
          <div className="mt-0.5">Changes save in this browser. No live Gmail edits yet.</div>
        </div>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium text-[#141619] bg-white border border-[#E6E1D6] rounded-lg hover:border-[#B89352] hover:bg-[#FBF6EC] active:scale-[0.99]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#B89352]" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F0] text-[#141619]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex animate-fade-in">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50 animate-slide-in-left">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E6E1D6] px-4 sm:px-8 py-3 sm:py-4">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#E6E1D6] text-[#141619] hover:bg-[#F7F5F0] shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-semibold text-[#141619] tracking-tight truncate">
                  {currentMeta?.label || 'Templates & Studio'}
                </h1>
                <p className="text-xs text-[#68645E] hidden sm:block mt-0.5 truncate">
                  {currentMeta?.hint || 'Design, approve & standardize Barcode email signatures'}
                </p>
              </div>
            </div>

            {/* Demo Role Switcher */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="hidden md:flex items-center gap-1.5 text-xs text-[#68645E]">
                <Shield className="w-3.5 h-3.5 text-[#B89352]" />
                <span>View as:</span>
              </div>
              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto bg-[#F7F5F0] border border-[#E6E1D6] rounded-lg p-1 gap-0.5">
                {(['Super Admin', 'Admin', 'User'] as UserRole[]).map((role) => {
                  const active = activeRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setActiveRole(role)}
                      className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md text-center whitespace-nowrap ${
                        active
                          ? 'bg-[#141619] text-white shadow-xs'
                          : 'text-[#68645E] hover:text-[#141619]'
                      }`}
                    >
                      {role === 'User' ? 'Employee' : role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-8 sm:py-8">
          <div key={viewKey} className="max-w-[1360px] mx-auto animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Data"
        description="Restore all 15 employee records, templates, users, requests, and deployment logs back to their starting defaults?"
        confirmLabel="Yes, Reset Demo"
        destructive
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
