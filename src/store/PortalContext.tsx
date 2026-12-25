import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_DEPLOYMENT_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_REQUESTS,
  INITIAL_TEMPLATES,
  INITIAL_USERS,
} from '../data/seedData';
import { localStorageAdapter, type PortalSnapshot } from '../services/storageAdapter';
import type {
  AdminView,
  CompanySettings,
  DeploymentLog,
  Employee,
  EmployeeView,
  PermissionKey,
  PortalUser,
  SignatureRequest,
  SignatureTemplate,
  ToastMessage,
  UserRole,
  VisualTemplateConfig,
} from '../types/portal';
import { assertPermission, hasPermission } from '../utils/rbac';
import { DEFAULT_VISUAL_CONFIG, sanitizeSignatureHtml } from '../utils/signatureEngine';

const DEFAULT_SNAPSHOT: PortalSnapshot = {
  employees: INITIAL_EMPLOYEES,
  users: INITIAL_USERS,
  templates: INITIAL_TEMPLATES,
  requests: INITIAL_REQUESTS,
  deploymentLogs: INITIAL_DEPLOYMENT_LOGS,
  companySettings: INITIAL_COMPANY_SETTINGS,
  activeRole: 'Super Admin',
  activeEmployeeId: 'PID-10403',
};

interface PortalContextValue {
  employees: Employee[];
  users: PortalUser[];
  templates: SignatureTemplate[];
  requests: SignatureRequest[];
  deploymentLogs: DeploymentLog[];
  companySettings: CompanySettings;
  activeRole: UserRole;
  activeEmployeeId: string;
  adminView: AdminView;
  employeeView: EmployeeView;
  selectedTemplateId: string;
  studioPreviewEmployeeId: string;
  toasts: ToastMessage[];
  can: (permission: PermissionKey) => boolean;
  setActiveRole: (role: UserRole) => void;
  setActiveEmployeeId: (profileId: string) => void;
  setAdminView: (view: AdminView) => void;
  setEmployeeView: (view: EmployeeView) => void;
  setSelectedTemplateId: (templateId: string) => void;
  setStudioPreviewEmployeeId: (profileId: string) => void;
  openEmployeeInStudio: (profileId: string) => void;
  notify: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  updateEmployeeProfile: (profileId: string, patch: Partial<Employee>) => void;
  importEmployees: (records: Array<Partial<Employee>>) => { added: number; skipped: number };
  runSimulatedDomainAudit: () => { scanned: number; compliant: number; outdated: number; missing: number };
  createTemplate: (payload: {
    name: string;
    description: string;
    htmlContent: string;
    visualConfig?: VisualTemplateConfig;
    editorMode: 'visual' | 'html';
  }) => SignatureTemplate | null;
  saveTemplateVersion: (
    templateId: string,
    payload: {
      htmlContent: string;
      visualConfig: VisualTemplateConfig;
      editorMode: 'visual' | 'html';
      notes?: string;
    }
  ) => void;
  duplicateTemplate: (templateId: string) => void;
  renameTemplate: (templateId: string, name: string, description: string) => void;
  archiveTemplate: (templateId: string, archived: boolean) => void;
  deleteTemplate: (templateId: string) => void;
  setDefaultTemplate: (templateId: string) => void;
  assignTemplateToEmployees: (templateId: string, profileIds: string[]) => void;
  submitSignatureRequest: (payload: {
    profileId: string;
    employeeName: string;
    email: string;
    designation: string;
    phone: string;
    website: string;
    location: string;
    headshotUrl: string;
    templateId: string;
    templateName: string;
    templateVersion: number;
    generatedHtml: string;
  }) => void;
  approveAndDeployRequest: (requestId: string) => void;
  rejectRequest: (requestId: string, reason?: string) => void;
  simulateLivePush: (payload: {
    profileId: string;
    fullName: string;
    email: string;
    designation: string;
    phone: string;
    website: string;
    location: string;
    headshotUrl: string;
    templateId: string;
    templateVersion: number;
    generatedHtml: string;
  }) => void;
  updateCompanySettings: (patch: Partial<CompanySettings>) => void;
  approvePendingUser: (userId: string) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  updateUserQuota: (userId: string, dailyQuota: number) => void;
  addPortalUser: (user: Omit<PortalUser, 'id' | 'createdAt'>) => void;
  resetDemo: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<PortalSnapshot>(() =>
    localStorageAdapter.loadSnapshot(DEFAULT_SNAPSHOT)
  );

  const [employees, setEmployees] = useState<Employee[]>(initial.employees);
  const [users, setUsers] = useState<PortalUser[]>(initial.users);
  const [templates, setTemplates] = useState<SignatureTemplate[]>(initial.templates);
  const [requests, setRequests] = useState<SignatureRequest[]>(initial.requests);
  const [deploymentLogs, setDeploymentLogs] = useState<DeploymentLog[]>(
    initial.deploymentLogs
  );
  const [companySettings, setCompanySettings] = useState<CompanySettings>(
    initial.companySettings
  );
  const [activeRole, setActiveRoleState] = useState<UserRole>(initial.activeRole);
  const [activeEmployeeId, setActiveEmployeeId] = useState<string>(
    initial.activeEmployeeId
  );

  const [adminView, setAdminView] = useState<AdminView>('studio');
  const [employeeView, setEmployeeView] = useState<EmployeeView>('my-dashboard');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    initial.templates[0]?.id || 'TPL-EDITORIAL'
  );
  const [studioPreviewEmployeeId, setStudioPreviewEmployeeId] = useState<string>(
    initial.employees[0]?.profileId || 'PID-10401'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorageAdapter.saveCollection('employees', employees);
  }, [employees]);

  useEffect(() => {
    localStorageAdapter.saveCollection('users', users);
  }, [users]);

  useEffect(() => {
    localStorageAdapter.saveCollection('templates', templates);
  }, [templates]);

  useEffect(() => {
    localStorageAdapter.saveCollection('requests', requests);
  }, [requests]);

  useEffect(() => {
    localStorageAdapter.saveCollection('deploymentLogs', deploymentLogs);
  }, [deploymentLogs]);

  useEffect(() => {
    localStorageAdapter.saveCollection('companySettings', companySettings);
  }, [companySettings]);

  useEffect(() => {
    localStorageAdapter.saveCollection('activeRole', activeRole);
  }, [activeRole]);

  useEffect(() => {
    localStorageAdapter.saveCollection('activeEmployeeId', activeEmployeeId);
  }, [activeEmployeeId]);

  const notify = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const can = (permission: PermissionKey) => hasPermission(activeRole, permission);

  const requirePerm = (permission: PermissionKey, label: string): boolean => {
    const res = assertPermission(activeRole, permission, label);
    if (!res.ok) {
      notify('error', 'Permission Denied', res.message);
      return false;
    }
    return true;
  };

  const getCurrentActorName = () => {
    if (activeRole === 'Super Admin') return 'Ahmed Khan';
    if (activeRole === 'Admin') return 'Sara Shah';
    return (
      employees.find((e) => e.profileId === activeEmployeeId)?.fullName ||
      'Rahul Mehta'
    );
  };

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    if (role === 'User') {
      setEmployeeView('my-dashboard');
    } else {
      setAdminView('studio');
    }
    notify('info', `Switched to ${role}`, 'Demo role permissions updated.');
  };

  const openEmployeeInStudio = (profileId: string) => {
    const emp = employees.find((e) => e.profileId === profileId);
    if (emp) {
      setStudioPreviewEmployeeId(emp.profileId);
      const hasTpl = templates.some((t) => t.id === emp.assignedTemplateId);
      if (hasTpl) setSelectedTemplateId(emp.assignedTemplateId);
    }
    setAdminView('studio');
  };

  const updateEmployeeProfile = (profileId: string, patch: Partial<Employee>) => {
    if (activeRole === 'User' && profileId !== activeEmployeeId) {
      notify('error', 'Permission Denied', 'Employees can only edit their own profile.');
      return;
    }
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.profileId === profileId
          ? { ...emp, ...patch, lastUpdated: new Date().toISOString() }
          : emp
      )
    );
  };

  const importEmployees = (records: Array<Partial<Employee>>) => {
    if (!requirePerm('employee:import', 'import employee CSV records')) {
      return { added: 0, skipped: records.length };
    }
    const defaultTpl = templates.find((t) => t.isDefault) || templates[0];
    const existingIds = new Set(employees.map((e) => e.profileId.trim().toUpperCase()));
    const toAdd: Employee[] = [];
    let skipped = 0;

    for (const rec of records) {
      const pid = (rec.profileId || '').trim().toUpperCase();
      const name = (rec.fullName || '').trim();
      const email = (rec.email || '').trim();
      if (!pid || !name || !email || existingIds.has(pid)) {
        skipped++;
        continue;
      }
      existingIds.add(pid);
      toAdd.push({
        profileId: pid,
        fullName: name,
        email,
        designation: (rec.designation || 'Team Member').trim(),
        phone: (rec.phone || '+91 98201 00000').trim(),
        website: (rec.website || companySettings.defaultWebsite).trim(),
        location: (rec.location || 'Mumbai, India').trim(),
        headshotUrl: (rec.headshotUrl || '').trim(),
        status: 'Missing',
        assignedTemplateId: defaultTpl?.id || 'TPL-EDITORIAL',
        deployedTemplateVersion: 0,
        approvedHtml: '',
        lastUpdated: new Date().toISOString(),
      });
    }

    if (toAdd.length > 0) {
      setEmployees((prev) => [...toAdd, ...prev]);
    }
    return { added: toAdd.length, skipped };
  };

  const runSimulatedDomainAudit = () => {
    let compliant = 0;
    let outdated = 0;
    let missing = 0;

    const updated = employees.map((emp) => {
      const assignedTpl = templates.find((t) => t.id === emp.assignedTemplateId);
      let nextStatus = emp.status;
      if (!emp.approvedHtml || emp.status === 'Missing') {
        nextStatus = 'Missing';
        missing++;
      } else if (
        assignedTpl &&
        emp.deployedTemplateVersion < assignedTpl.currentVersion
      ) {
        nextStatus = 'Outdated';
        outdated++;
      } else {
        nextStatus = 'Compliant';
        compliant++;
      }
      return { ...emp, status: nextStatus };
    });

    setEmployees(updated);
    return { scanned: updated.length, compliant, outdated, missing };
  };

  const createTemplate = (payload: {
    name: string;
    description: string;
    htmlContent: string;
    visualConfig?: VisualTemplateConfig;
    editorMode: 'visual' | 'html';
  }) => {
    if (!requirePerm('template:create', 'create signature templates')) return null;
    const now = new Date().toISOString();
    const actor = getCurrentActorName();
    const sanitized = sanitizeSignatureHtml(payload.htmlContent);
    const id = `TPL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const newTpl: SignatureTemplate = {
      id,
      name: payload.name.trim() || 'Untitled Signature Template',
      description: payload.description.trim() || 'Custom Barcode Entertainment template',
      status: 'Active',
      isDefault: false,
      editorMode: payload.editorMode,
      currentVersion: 1,
      versions: [
        {
          version: 1,
          htmlContent: sanitized,
          visualConfig: payload.visualConfig || DEFAULT_VISUAL_CONFIG,
          notes: 'Initial version',
          createdBy: actor,
          createdAt: now,
        },
      ],
      createdBy: actor,
      createdAt: now,
      updatedAt: now,
    };

    setTemplates((prev) => [newTpl, ...prev]);
    setSelectedTemplateId(newTpl.id);
    notify('success', 'Template Created', `"${newTpl.name}" added to Template Library.`);
    return newTpl;
  };

  const saveTemplateVersion = (
    templateId: string,
    payload: {
      htmlContent: string;
      visualConfig: VisualTemplateConfig;
      editorMode: 'visual' | 'html';
      notes?: string;
    }
  ) => {
    if (!requirePerm('template:edit', 'save template versions')) return;
    const now = new Date().toISOString();
    const actor = getCurrentActorName();
    const sanitized = sanitizeSignatureHtml(payload.htmlContent);
    let nextVersionNum = 1;
    let tplName = '';

    setTemplates((prev) =>
      prev.map((tpl) => {
        if (tpl.id !== templateId) return tpl;
        nextVersionNum = tpl.currentVersion + 1;
        tplName = tpl.name;
        return {
          ...tpl,
          editorMode: payload.editorMode,
          currentVersion: nextVersionNum,
          updatedAt: now,
          versions: [
            ...tpl.versions,
            {
              version: nextVersionNum,
              htmlContent: sanitized,
              visualConfig: payload.visualConfig,
              notes: payload.notes?.trim() || `Updated in ${payload.editorMode} editor`,
              createdBy: actor,
              createdAt: now,
            },
          ],
        };
      })
    );

    // Flag employees assigned to this template as Outdated if they have an older version deployed
    setEmployees((prev) =>
      prev.map((emp) => {
        if (
          emp.assignedTemplateId === templateId &&
          emp.status === 'Compliant' &&
          emp.deployedTemplateVersion < nextVersionNum
        ) {
          return { ...emp, status: 'Outdated' };
        }
        return emp;
      })
    );

    notify(
      'success',
      `Saved ${tplName || 'Template'} v${nextVersionNum}`,
      'Assigned employees on older versions are marked Outdated.'
    );
  };

  const duplicateTemplate = (templateId: string) => {
    if (!requirePerm('template:create', 'duplicate templates')) return;
    const source = templates.find((t) => t.id === templateId);
    if (!source) return;
    const latest =
      source.versions.find((v) => v.version === source.currentVersion) ||
      source.versions[source.versions.length - 1];

    createTemplate({
      name: `${source.name} (Copy)`,
      description: source.description,
      htmlContent: latest.htmlContent,
      visualConfig: { ...latest.visualConfig },
      editorMode: source.editorMode,
    });
  };

  const renameTemplate = (templateId: string, name: string, description: string) => {
    if (!requirePerm('template:edit', 'rename templates')) return;
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId
          ? {
              ...t,
              name: name.trim() || t.name,
              description: description.trim(),
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    notify('success', 'Template Updated', 'Name and description saved.');
  };

  const archiveTemplate = (templateId: string, archived: boolean) => {
    if (!requirePerm('template:archive', 'archive or restore templates')) return;
    const target = templates.find((t) => t.id === templateId);
    if (target?.isDefault && archived) {
      notify('error', 'Cannot Archive Default', 'Set another template as default first.');
      return;
    }
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId
          ? {
              ...t,
              status: archived ? 'Archived' : 'Active',
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    notify(
      'info',
      archived ? 'Template Archived' : 'Template Restored',
      archived ? 'Moved to archived filter.' : 'Restored to active library.'
    );
  };

  const deleteTemplate = (templateId: string) => {
    if (!requirePerm('template:delete', 'delete templates')) return;
    const target = templates.find((t) => t.id === templateId);
    if (!target) return;
    if (target.isDefault) {
      notify('error', 'Cannot Delete Default', 'Assign another default template first.');
      return;
    }
    const fallback = templates.find((t) => t.isDefault) || templates.find((t) => t.id !== templateId);
    setTemplates((prev) => prev.filter((t) => t.id !== templateId));
    if (fallback) {
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.assignedTemplateId === templateId
            ? { ...emp, assignedTemplateId: fallback.id, status: emp.approvedHtml ? 'Outdated' : 'Missing' }
            : emp
        )
      );
      if (selectedTemplateId === templateId) {
        setSelectedTemplateId(fallback.id);
      }
    }
    notify('info', 'Template Deleted', `"${target.name}" removed from library.`);
  };

  const setDefaultTemplate = (templateId: string) => {
    if (!requirePerm('template:set_default', 'set the company default template')) return;
    setTemplates((prev) =>
      prev.map((t) => ({
        ...t,
        isDefault: t.id === templateId,
        status: t.id === templateId ? 'Active' : t.status,
      }))
    );
    notify('success', 'Default Template Updated', 'Company default template changed.');
  };

  const assignTemplateToEmployees = (templateId: string, profileIds: string[]) => {
    if (!requirePerm('template:assign', 'assign templates to employees')) return;
    const targetTpl = templates.find((t) => t.id === templateId);
    if (!targetTpl) return;
    const idSet = new Set(profileIds);

    setEmployees((prev) =>
      prev.map((emp) => {
        if (!idSet.has(emp.profileId)) return emp;
        const changed = emp.assignedTemplateId !== templateId;
        return {
          ...emp,
          assignedTemplateId: templateId,
          status:
            emp.status === 'Missing'
              ? 'Missing'
              : changed || emp.deployedTemplateVersion < targetTpl.currentVersion
                ? 'Outdated'
                : emp.status,
        };
      })
    );

    notify(
      'success',
      'Template Assigned',
      `Assigned "${targetTpl.name}" to ${profileIds.length} employee${profileIds.length === 1 ? '' : 's'}.`
    );
  };

  const submitSignatureRequest = (payload: {
    profileId: string;
    employeeName: string;
    email: string;
    designation: string;
    phone: string;
    website: string;
    location: string;
    headshotUrl: string;
    templateId: string;
    templateName: string;
    templateVersion: number;
    generatedHtml: string;
  }) => {
    if (!requirePerm('request:submit', 'submit signature requests')) return;
    const newRequest: SignatureRequest = {
      id: `REQ-${Math.floor(2050 + Math.random() * 7900)}`,
      ...payload,
      generatedHtml: sanitizeSignatureHtml(payload.generatedHtml),
      submittedAt: new Date().toISOString(),
      status: 'Pending',
    };
    setRequests((prev) => [newRequest, ...prev]);
    notify(
      'success',
      'Submitted for Approval',
      `Request ${newRequest.id} queued for governance review.`
    );
  };

  const approveAndDeployRequest = (requestId: string) => {
    if (!requirePerm('request:approve', 'approve and deploy signatures')) return;
    const target = requests.find((r) => r.id === requestId);
    if (!target) return;

    const now = new Date().toISOString();
    const actor = getCurrentActorName();

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'Approved', reviewedBy: actor, reviewedAt: now }
          : r
      )
    );

    setEmployees((prev) =>
      prev.map((emp) =>
        emp.profileId === target.profileId
          ? {
              ...emp,
              fullName: target.employeeName,
              email: target.email,
              designation: target.designation,
              phone: target.phone,
              website: target.website,
              location: target.location,
              headshotUrl: target.headshotUrl,
              assignedTemplateId: target.templateId,
              deployedTemplateVersion: target.templateVersion,
              approvedHtml: target.generatedHtml,
              status: 'Compliant',
              lastUpdated: now,
            }
          : emp
      )
    );

    const log: DeploymentLog = {
      id: `DEP-${Math.floor(9010 + Math.random() * 900)}`,
      requestId: target.id,
      profileId: target.profileId,
      employeeName: target.employeeName,
      email: target.email,
      templateId: target.templateId,
      templateVersion: target.templateVersion,
      deploymentStatus: 'Succeeded',
      mode: 'Approval Deployment',
      deployedBy: actor,
      timestamp: now,
      detail: 'Simulated deployment recorded (Phase 1 local mode).',
    };
    setDeploymentLogs((prev) => [log, ...prev]);

    notify(
      'success',
      'Approved & Deployed (DEMO)',
      `${target.employeeName} updated to Compliant.`
    );
  };

  const rejectRequest = (requestId: string, reason?: string) => {
    if (!requirePerm('request:reject', 'reject signature requests')) return;
    const target = requests.find((r) => r.id === requestId);
    if (!target) return;

    const now = new Date().toISOString();
    const actor = getCurrentActorName();

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Rejected',
              reviewedBy: actor,
              reviewedAt: now,
              rejectionReason: reason || 'Please verify profile details and resubmit.',
            }
          : r
      )
    );
    notify('info', 'Request Rejected', `${target.employeeName} can revise and resubmit.`);
  };

  const simulateLivePush = (payload: {
    profileId: string;
    fullName: string;
    email: string;
    designation: string;
    phone: string;
    website: string;
    location: string;
    headshotUrl: string;
    templateId: string;
    templateVersion: number;
    generatedHtml: string;
  }) => {
    if (!requirePerm('deployment:simulate', 'simulate live signature deployment')) return;
    const now = new Date().toISOString();
    const actor = getCurrentActorName();
    const safeHtml = sanitizeSignatureHtml(payload.generatedHtml);

    setEmployees((prev) => {
      const exists = prev.some((e) => e.profileId === payload.profileId);
      if (!exists) {
        return [
          {
            profileId: payload.profileId,
            fullName: payload.fullName,
            email: payload.email,
            designation: payload.designation,
            phone: payload.phone,
            website: payload.website,
            location: payload.location,
            headshotUrl: payload.headshotUrl,
            assignedTemplateId: payload.templateId,
            deployedTemplateVersion: payload.templateVersion,
            approvedHtml: safeHtml,
            status: 'Compliant',
            lastUpdated: now,
          },
          ...prev,
        ];
      }
      return prev.map((emp) =>
        emp.profileId === payload.profileId
          ? {
              ...emp,
              fullName: payload.fullName,
              email: payload.email,
              designation: payload.designation,
              phone: payload.phone,
              website: payload.website,
              location: payload.location,
              headshotUrl: payload.headshotUrl,
              assignedTemplateId: payload.templateId,
              deployedTemplateVersion: payload.templateVersion,
              approvedHtml: safeHtml,
              status: 'Compliant',
              lastUpdated: now,
            }
          : emp
      );
    });

    const log: DeploymentLog = {
      id: `DEP-${Math.floor(9010 + Math.random() * 900)}`,
      profileId: payload.profileId,
      employeeName: payload.fullName,
      email: payload.email,
      templateId: payload.templateId,
      templateVersion: payload.templateVersion,
      deploymentStatus: 'Succeeded',
      mode: 'Simulated Live Push',
      deployedBy: actor,
      timestamp: now,
      detail: 'Simulated direct push recorded (Phase 1 local mode).',
    };
    setDeploymentLogs((prev) => [log, ...prev]);

    notify(
      'success',
      'DEMO MODE: Simulated Push Complete',
      `${payload.fullName} (${payload.profileId}) marked Compliant.`
    );
  };

  const updateCompanySettings = (patch: Partial<CompanySettings>) => {
    if (!requirePerm('settings:global', 'update company settings')) return;
    setCompanySettings((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
    notify('success', 'Company Settings Saved', 'Global defaults updated.');
  };

  const approvePendingUser = (userId: string) => {
    if (!requirePerm('user:manage', 'approve pending users')) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'Active' } : u))
    );
    notify('success', 'User Approved', 'Portal access activated.');
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    if (!requirePerm('user:manage', 'change user roles')) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    );
    notify('success', 'Role Updated', `User role changed to ${role}.`);
  };

  const updateUserQuota = (userId: string, dailyQuota: number) => {
    if (!requirePerm('user:manage', 'update daily quotas')) return;
    const safeQuota = Math.max(1, Math.min(1000, Number(dailyQuota) || 10));
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, dailyQuota: safeQuota } : u))
    );
    notify('success', 'Quota Updated', `Daily quota set to ${safeQuota}.`);
  };

  const addPortalUser = (user: Omit<PortalUser, 'id' | 'createdAt'>) => {
    if (!requirePerm('user:manage', 'add portal users')) return;
    const newUser: PortalUser = {
      ...user,
      id: `USR-${Math.floor(100 + Math.random() * 899)}`,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    notify('success', 'User Added', `${newUser.name} added to portal.`);
  };

  const resetDemo = () => {
    localStorageAdapter.clearAll();
    setEmployees(INITIAL_EMPLOYEES);
    setUsers(INITIAL_USERS);
    setTemplates(INITIAL_TEMPLATES);
    setRequests(INITIAL_REQUESTS);
    setDeploymentLogs(INITIAL_DEPLOYMENT_LOGS);
    setCompanySettings(INITIAL_COMPANY_SETTINGS);
    setSelectedTemplateId(INITIAL_TEMPLATES[0].id);
    setStudioPreviewEmployeeId(INITIAL_EMPLOYEES[0].profileId);
    setActiveEmployeeId('PID-10403');
    notify('info', 'Demo Data Reset', 'All records restored to initial defaults.');
  };

  return (
    <PortalContext.Provider
      value={{
        employees,
        users,
        templates,
        requests,
        deploymentLogs,
        companySettings,
        activeRole,
        activeEmployeeId,
        adminView,
        employeeView,
        selectedTemplateId,
        studioPreviewEmployeeId,
        toasts,
        can,
        setActiveRole,
        setActiveEmployeeId,
        setAdminView,
        setEmployeeView,
        setSelectedTemplateId,
        setStudioPreviewEmployeeId,
        openEmployeeInStudio,
        notify,
        dismissToast,
        updateEmployeeProfile,
        importEmployees,
        runSimulatedDomainAudit,
        createTemplate,
        saveTemplateVersion,
        duplicateTemplate,
        renameTemplate,
        archiveTemplate,
        deleteTemplate,
        setDefaultTemplate,
        assignTemplateToEmployees,
        submitSignatureRequest,
        approveAndDeployRequest,
        rejectRequest,
        simulateLivePush,
        updateCompanySettings,
        approvePendingUser,
        updateUserRole,
        updateUserQuota,
        addPortalUser,
        resetDemo,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
