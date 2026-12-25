export type SignatureStatus = 'Compliant' | 'Outdated' | 'Missing';

export type UserRole = 'Super Admin' | 'Admin' | 'User';

export type UserAccountStatus = 'Active' | 'Pending';

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export type DeploymentStatus = 'Succeeded' | 'Queued' | 'Failed';

export type TemplateStatus = 'Active' | 'Archived';

export type PermissionKey =
  | 'studio:view'
  | 'template:create'
  | 'template:edit'
  | 'template:archive'
  | 'template:delete'
  | 'template:set_default'
  | 'template:assign'
  | 'employee:view_all'
  | 'employee:edit_all'
  | 'employee:import'
  | 'employee:edit_own'
  | 'request:submit'
  | 'request:review'
  | 'request:approve'
  | 'request:reject'
  | 'deployment:simulate'
  | 'deployment:view_logs'
  | 'user:manage'
  | 'settings:global';

export type AdminView =
  | 'studio'
  | 'dashboard'
  | 'directory'
  | 'queue'
  | 'users';

export type EmployeeView =
  | 'my-dashboard'
  | 'my-profile'
  | 'my-signature'
  | 'my-requests';

export interface VisualTemplateConfig {
  cellPadding: number;
  baseFontSize: number;
  fontFamily: string;
  primaryColor: string;
  mutedColor: string;
  accentColor: string;
  photoSize: number;
  photoShape: 'circle' | 'rounded' | 'square';
  photoGrayscale: boolean;
  photoPosition: 'right' | 'left';
  alignment: 'left' | 'center';
  showDivider: boolean;
  logoUrl: string;
  bannerUrl: string;
}

export interface TemplateVersion {
  version: number;
  htmlContent: string;
  visualConfig: VisualTemplateConfig;
  notes: string;
  createdBy: string;
  createdAt: string;
}

export interface SignatureTemplate {
  id: string;
  name: string;
  description: string;
  status: TemplateStatus;
  isDefault: boolean;
  editorMode: 'visual' | 'html';
  currentVersion: number;
  versions: TemplateVersion[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeTemplateAssignment {
  profileId: string;
  templateId: string;
  assignedBy: string;
  assignedAt: string;
}

export interface Employee {
  profileId: string;
  fullName: string;
  email: string;
  designation: string;
  phone: string;
  website: string;
  location: string;
  headshotUrl: string;
  status: SignatureStatus;
  assignedTemplateId: string;
  deployedTemplateVersion: number;
  approvedHtml: string;
  lastUpdated: string;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  profileId: string;
  role: UserRole;
  status: UserAccountStatus;
  dailyQuota: number;
  createdAt: string;
}

export interface SignatureRequest {
  id: string;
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
  submittedAt: string;
  status: RequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface DeploymentLog {
  id: string;
  requestId?: string;
  profileId: string;
  employeeName: string;
  email: string;
  templateId: string;
  templateVersion: number;
  deploymentStatus: DeploymentStatus;
  mode: 'Approval Deployment' | 'Simulated Live Push';
  deployedBy: string;
  timestamp: string;
  detail: string;
}

export interface CompanySettings {
  defaultWebsite: string;
  defaultLogoUrl: string;
  defaultBannerUrl: string;
  updatedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
