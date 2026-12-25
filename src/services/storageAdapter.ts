import type {
  CompanySettings,
  DeploymentLog,
  Employee,
  PortalUser,
  SignatureRequest,
  SignatureTemplate,
  UserRole,
} from '../types/portal';

export interface PortalSnapshot {
  employees: Employee[];
  users: PortalUser[];
  templates: SignatureTemplate[];
  requests: SignatureRequest[];
  deploymentLogs: DeploymentLog[];
  companySettings: CompanySettings;
  activeRole: UserRole;
  activeEmployeeId: string;
}

/**
 * Storage adapter interface so localStorage can be replaced with
 * Supabase / PostgreSQL API calls without rewriting UI components.
 */
export interface PortalStorageAdapter {
  loadSnapshot(defaults: PortalSnapshot): PortalSnapshot;
  saveCollection<K extends keyof PortalSnapshot>(key: K, value: PortalSnapshot[K]): void;
  clearAll(): void;
}

const STORAGE_KEYS: Record<keyof PortalSnapshot, string> = {
  employees: 'barcode_v2_employees',
  users: 'barcode_v2_users',
  templates: 'barcode_v2_templates',
  requests: 'barcode_v2_requests',
  deploymentLogs: 'barcode_v2_logs',
  companySettings: 'barcode_v2_settings',
  activeRole: 'barcode_v2_role',
  activeEmployeeId: 'barcode_v2_active_emp',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const localStorageAdapter: PortalStorageAdapter = {
  loadSnapshot(defaults: PortalSnapshot): PortalSnapshot {
    return {
      employees: safeParse(localStorage.getItem(STORAGE_KEYS.employees), defaults.employees),
      users: safeParse(localStorage.getItem(STORAGE_KEYS.users), defaults.users),
      templates: safeParse(localStorage.getItem(STORAGE_KEYS.templates), defaults.templates),
      requests: safeParse(localStorage.getItem(STORAGE_KEYS.requests), defaults.requests),
      deploymentLogs: safeParse(
        localStorage.getItem(STORAGE_KEYS.deploymentLogs),
        defaults.deploymentLogs
      ),
      companySettings: safeParse(
        localStorage.getItem(STORAGE_KEYS.companySettings),
        defaults.companySettings
      ),
      activeRole: safeParse(localStorage.getItem(STORAGE_KEYS.activeRole), defaults.activeRole),
      activeEmployeeId: safeParse(
        localStorage.getItem(STORAGE_KEYS.activeEmployeeId),
        defaults.activeEmployeeId
      ),
    };
  },

  saveCollection<K extends keyof PortalSnapshot>(key: K, value: PortalSnapshot[K]): void {
    try {
      localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
    } catch {
      // Ignore quota errors in restricted environments
    }
  },

  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    });
  },
};
