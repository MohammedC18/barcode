import { ApprovalQueueView } from './components/admin/ApprovalQueueView';
import { DashboardView } from './components/admin/DashboardView';
import { DirectoryView } from './components/admin/DirectoryView';
import { UserManagementView } from './components/admin/UserManagementView';
import { EmployeePortalViews } from './components/employee/EmployeePortalViews';
import { PortalShell } from './components/layout/PortalShell';
import { SignatureStudioView } from './components/studio/SignatureStudioView';
import { ToastContainer } from './components/ui/ToastContainer';
import { PortalProvider, usePortal } from './store/PortalContext';

function PortalRouter() {
  const { activeRole, adminView, can } = usePortal();

  if (activeRole === 'User') {
    return <EmployeePortalViews />;
  }

  switch (adminView) {
    case 'studio':
      return <SignatureStudioView />;
    case 'dashboard':
      return <DashboardView />;
    case 'directory':
      return <DirectoryView />;
    case 'queue':
      return <ApprovalQueueView />;
    case 'users':
      return can('user:manage') ? <UserManagementView /> : <SignatureStudioView />;
    default:
      return <SignatureStudioView />;
  }
}

export function App() {
  return (
    <PortalProvider>
      <PortalShell>
        <PortalRouter />
      </PortalShell>
      <ToastContainer />
    </PortalProvider>
  );
}

export default App;
