import type {
  CompanySettings,
  DeploymentLog,
  Employee,
  PortalUser,
  SignatureRequest,
  SignatureTemplate,
  VisualTemplateConfig,
} from '../types/portal';
import {
  buildHtmlFromVisualConfig,
  DEFAULT_VISUAL_CONFIG,
  renderTemplateForEmployee,
} from '../utils/signatureEngine';

export const SAMPLE_BANNER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="572" height="68" viewBox="0 0 572 68">
      <rect width="572" height="68" rx="4" fill="#141619"/>
      <rect x="1.5" y="1.5" width="569" height="65" rx="3" fill="none" stroke="#B89352" stroke-width="1.5"/>
      <text x="22" y="30" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="bold" fill="#FBF6EC" letter-spacing="0.8">TRENDIES AWARDS 2026 — BARCODE CREATOR NETWORK</text>
      <text x="22" y="48" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#B89352">Celebrating India's Leading Digital Voices · barcodeent.com</text>
    </svg>`
  );

export const SAMPLE_LOGO_SVG = '/barcode-logo.png';

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  defaultWebsite: 'https://barcodeent.com/',
  defaultLogoUrl: SAMPLE_LOGO_SVG,
  defaultBannerUrl: SAMPLE_BANNER_SVG,
  updatedAt: '2026-12-20T10:00:00Z',
};

const editorialConfig: VisualTemplateConfig = {
  ...DEFAULT_VISUAL_CONFIG,
  logoUrl: SAMPLE_LOGO_SVG,
  bannerUrl: '',
};

const executiveConfig: VisualTemplateConfig = {
  ...DEFAULT_VISUAL_CONFIG,
  cellPadding: 12,
  baseFontSize: 12,
  photoSize: 84,
  photoShape: 'rounded',
  photoGrayscale: true,
  photoPosition: 'left',
  showDivider: false,
  logoUrl: '',
  bannerUrl: '',
};

const campaignConfig: VisualTemplateConfig = {
  ...DEFAULT_VISUAL_CONFIG,
  cellPadding: 14,
  baseFontSize: 13,
  photoSize: 100,
  photoShape: 'circle',
  photoGrayscale: true,
  photoPosition: 'right',
  showDivider: true,
  logoUrl: SAMPLE_LOGO_SVG,
  bannerUrl: SAMPLE_BANNER_SVG,
};

const EXECUTIVE_CUSTOM_HTML = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E6E1D6;border-left:4px solid #B89352;border-collapse:collapse;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;color:#141619;">
  <tr>
    <td width="104" align="center" valign="middle" style="width:104px;padding:14px;vertical-align:middle;">
      <img src="{{headshot_url}}" alt="{{full_name}}" width="84" height="84" style="width:84px;height:84px;border-radius:8px;object-fit:cover;display:block;border:1px solid #E6E1D6;filter:grayscale(100%);-webkit-filter:grayscale(100%);" />
    </td>
    <td valign="middle" style="padding:14px 16px 14px 4px;vertical-align:middle;">
      <div style="font-size:15px;font-weight:700;color:#141619;line-height:1.3;">{{full_name}} <span style="color:#B89352;font-weight:400;">|</span> <span style="font-size:12px;font-weight:500;color:#68645E;">{{designation}}</span></div>
      <div style="margin-top:6px;font-size:12px;color:#68645E;line-height:1.6;">
        <span>{{phone}}</span> &nbsp;·&nbsp; <a href="mailto:{{email}}" style="color:#141619;text-decoration:none;">{{email}}</a><br/>
        <a href="{{website}}" style="color:#B89352;text-decoration:none;">{{website}}</a> &nbsp;·&nbsp; <span>{{location}}</span>
      </div>
    </td>
  </tr>
</table>`;

export const INITIAL_TEMPLATES: SignatureTemplate[] = [
  {
    id: 'TPL-EDITORIAL',
    name: 'Barcode Editorial (Ivory & Gold)',
    description: 'Standard company-wide layout with circular grayscale portrait and Barcode wordmark.',
    status: 'Active',
    isDefault: true,
    editorMode: 'visual',
    currentVersion: 2,
    versions: [
      {
        version: 1,
        htmlContent: buildHtmlFromVisualConfig({ ...editorialConfig, cellPadding: 12 }),
        visualConfig: { ...editorialConfig, cellPadding: 12 },
        notes: 'Initial editorial release',
        createdBy: 'Ahmed Khan',
        createdAt: '2026-11-01T09:00:00Z',
      },
      {
        version: 2,
        htmlContent: buildHtmlFromVisualConfig(editorialConfig),
        visualConfig: editorialConfig,
        notes: 'Refined padding (14px) and gold divider alignment',
        createdBy: 'Ahmed Khan',
        createdAt: '2026-12-20T10:00:00Z',
      },
    ],
    createdBy: 'Ahmed Khan',
    createdAt: '2026-11-01T09:00:00Z',
    updatedAt: '2026-12-20T10:00:00Z',
  },
  {
    id: 'TPL-EXECUTIVE',
    name: 'Barcode Executive (Left Portrait)',
    description: 'Compact left-aligned portrait with gold accent border for leadership and client directors.',
    status: 'Active',
    isDefault: false,
    editorMode: 'html',
    currentVersion: 1,
    versions: [
      {
        version: 1,
        htmlContent: EXECUTIVE_CUSTOM_HTML,
        visualConfig: executiveConfig,
        notes: 'Custom HTML executive signature',
        createdBy: 'Sara Shah',
        createdAt: '2026-12-05T11:30:00Z',
      },
    ],
    createdBy: 'Sara Shah',
    createdAt: '2026-12-05T11:30:00Z',
    updatedAt: '2026-12-05T11:30:00Z',
  },
  {
    id: 'TPL-CAMPAIGN',
    name: 'Trendies Awards Campaign Banner',
    description: 'Editorial signature paired with the full-width Trendies Awards 2026 promotional footer.',
    status: 'Active',
    isDefault: false,
    editorMode: 'visual',
    currentVersion: 1,
    versions: [
      {
        version: 1,
        htmlContent: buildHtmlFromVisualConfig(campaignConfig),
        visualConfig: campaignConfig,
        notes: 'Q4/Q1 Creator Network campaign footer',
        createdBy: 'Ahmed Khan',
        createdAt: '2026-12-15T14:00:00Z',
      },
    ],
    createdBy: 'Ahmed Khan',
    createdAt: '2026-12-15T14:00:00Z',
    updatedAt: '2026-12-15T14:00:00Z',
  },
];

const BASE_EMPLOYEES: Omit<Employee, 'approvedHtml'>[] = [
  {
    profileId: 'PID-10401',
    fullName: 'Ahmed Khan',
    email: 'ahmed.khan@barcodeentertainment.com',
    designation: 'Chief Executive Officer',
    phone: '+91 98201 10401',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EXECUTIVE',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-12-20T10:15:00Z',
  },
  {
    profileId: 'PID-10402',
    fullName: 'Sara Shah',
    email: 'sara.shah@barcodeentertainment.com',
    designation: 'Head of Brand Partnerships',
    phone: '+91 98201 10402',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-CAMPAIGN',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-12-20T11:30:00Z',
  },
  {
    profileId: 'PID-10403',
    fullName: 'Rahul Mehta',
    email: 'rahul.mehta@barcodeentertainment.com',
    designation: 'Senior Talent Manager',
    phone: '+91 98201 10403',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/45.jpg',
    status: 'Outdated',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-11-12T09:00:00Z',
  },
  {
    profileId: 'PID-10404',
    fullName: 'Aisha Patel',
    email: 'aisha.patel@barcodeentertainment.com',
    designation: 'Creative Director',
    phone: '+91 98201 10404',
    website: 'https://barcodeent.com/',
    location: 'Delhi NCR, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 2,
    lastUpdated: '2026-12-21T14:20:00Z',
  },
  {
    profileId: 'PID-10405',
    fullName: 'Arjun Desai',
    email: 'arjun.desai@barcodeentertainment.com',
    designation: 'Account Director',
    phone: '+91 98201 10405',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/22.jpg',
    status: 'Missing',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 0,
    lastUpdated: '2026-10-05T08:45:00Z',
  },
  {
    profileId: 'PID-10406',
    fullName: 'Zoya Merchant',
    email: 'zoya.merchant@barcodeentertainment.com',
    designation: 'PR & Communications Lead',
    phone: '+91 98201 10406',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/26.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-CAMPAIGN',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-12-22T09:10:00Z',
  },
  {
    profileId: 'PID-10407',
    fullName: 'Kabir Shah',
    email: 'kabir.shah@barcodeentertainment.com',
    designation: 'Influencer Marketing Strategist',
    phone: '+91 98201 10407',
    website: 'https://barcodeent.com/',
    location: 'Bengaluru, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/51.jpg',
    status: 'Outdated',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-11-18T16:40:00Z',
  },
  {
    profileId: 'PID-10408',
    fullName: 'Neha Rao',
    email: 'neha.rao@barcodeentertainment.com',
    designation: 'Production Producer',
    phone: '+91 98201 10408',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/52.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 2,
    lastUpdated: '2026-12-19T12:00:00Z',
  },
  {
    profileId: 'PID-10409',
    fullName: 'Rohan Kapoor',
    email: 'rohan.kapoor@barcodeentertainment.com',
    designation: 'Business Development Manager',
    phone: '+91 98201 10409',
    website: 'https://barcodeent.com/',
    location: 'Delhi NCR, India',
    headshotUrl: '',
    status: 'Missing',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 0,
    lastUpdated: '2026-10-14T15:00:00Z',
  },
  {
    profileId: 'PID-10410',
    fullName: 'Maya Joshi',
    email: 'maya.joshi@barcodeentertainment.com',
    designation: 'Social Media Lead',
    phone: '+91 98201 10410',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/33.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 2,
    lastUpdated: '2026-12-23T10:30:00Z',
  },
  {
    profileId: 'PID-10411',
    fullName: 'Imran Shaikh',
    email: 'imran.shaikh@barcodeentertainment.com',
    designation: 'Video Editor & Motion Lead',
    phone: '+91 98201 10411',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/64.jpg',
    status: 'Outdated',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-11-02T13:15:00Z',
  },
  {
    profileId: 'PID-10412',
    fullName: 'Anaya Mehta',
    email: 'anaya.mehta@barcodeentertainment.com',
    designation: 'Talent Acquisition Specialist',
    phone: '+91 98201 10412',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/17.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 2,
    lastUpdated: '2026-12-21T17:05:00Z',
  },
  {
    profileId: 'PID-10413',
    fullName: 'Sameer Patel',
    email: 'sameer.patel@barcodeentertainment.com',
    designation: 'Finance & Operations Associate',
    phone: '+91 98201 10413',
    website: 'https://barcodeent.com/',
    location: 'Mumbai, India',
    headshotUrl: '',
    status: 'Missing',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 0,
    lastUpdated: '2026-09-28T11:00:00Z',
  },
  {
    profileId: 'PID-10414',
    fullName: 'Tara Desai',
    email: 'tara.desai@barcodeentertainment.com',
    designation: 'Client Servicing Manager',
    phone: '+91 98201 10414',
    website: 'https://barcodeent.com/',
    location: 'Bengaluru, India',
    headshotUrl: 'https://randomuser.me/api/portraits/women/63.jpg',
    status: 'Compliant',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 2,
    lastUpdated: '2026-12-22T15:45:00Z',
  },
  {
    profileId: 'PID-10415',
    fullName: 'Rehan Khan',
    email: 'rehan.khan@barcodeentertainment.com',
    designation: 'Campaign Strategist',
    phone: '+91 98201 10415',
    website: 'https://barcodeent.com/',
    location: 'Delhi NCR, India',
    headshotUrl: 'https://randomuser.me/api/portraits/men/75.jpg',
    status: 'Outdated',
    assignedTemplateId: 'TPL-EDITORIAL',
    deployedTemplateVersion: 1,
    lastUpdated: '2026-11-25T10:10:00Z',
  },
];

export function renderEmployeeTemplateSnapshot(
  emp: Omit<Employee, 'approvedHtml'>,
  templates: SignatureTemplate[] = INITIAL_TEMPLATES
): string {
  if (emp.status === 'Missing') return '';
  const tpl =
    templates.find((t) => t.id === emp.assignedTemplateId) || templates[0];
  const ver =
    tpl.versions.find((v) => v.version === tpl.currentVersion) ||
    tpl.versions[tpl.versions.length - 1];
  return renderTemplateForEmployee(
    ver.htmlContent,
    emp,
    INITIAL_COMPANY_SETTINGS,
    ver.visualConfig
  );
}

export const INITIAL_EMPLOYEES: Employee[] = BASE_EMPLOYEES.map((emp) => ({
  ...emp,
  approvedHtml: renderEmployeeTemplateSnapshot(emp, INITIAL_TEMPLATES),
}));

export const INITIAL_USERS: PortalUser[] = [
  {
    id: 'USR-001',
    name: 'Ahmed Khan',
    email: 'ahmed.khan@barcodeentertainment.com',
    profileId: 'PID-10401',
    role: 'Super Admin',
    status: 'Active',
    dailyQuota: 250,
    createdAt: '2026-08-01T09:00:00Z',
  },
  {
    id: 'USR-002',
    name: 'Sara Shah',
    email: 'sara.shah@barcodeentertainment.com',
    profileId: 'PID-10402',
    role: 'Admin',
    status: 'Active',
    dailyQuota: 100,
    createdAt: '2026-08-12T10:30:00Z',
  },
  {
    id: 'USR-003',
    name: 'Rahul Mehta',
    email: 'rahul.mehta@barcodeentertainment.com',
    profileId: 'PID-10403',
    role: 'User',
    status: 'Active',
    dailyQuota: 10,
    createdAt: '2026-09-05T14:00:00Z',
  },
  {
    id: 'USR-004',
    name: 'Aisha Patel',
    email: 'aisha.patel@barcodeentertainment.com',
    profileId: 'PID-10404',
    role: 'Admin',
    status: 'Active',
    dailyQuota: 75,
    createdAt: '2026-09-18T11:20:00Z',
  },
  {
    id: 'USR-005',
    name: 'Arjun Desai',
    email: 'arjun.desai@barcodeentertainment.com',
    profileId: 'PID-10405',
    role: 'User',
    status: 'Pending',
    dailyQuota: 10,
    createdAt: '2026-12-24T09:45:00Z',
  },
  {
    id: 'USR-006',
    name: 'Zoya Merchant',
    email: 'zoya.merchant@barcodeentertainment.com',
    profileId: 'PID-10406',
    role: 'User',
    status: 'Active',
    dailyQuota: 10,
    createdAt: '2026-10-03T16:10:00Z',
  },
];

const kabir = INITIAL_EMPLOYEES.find((e) => e.profileId === 'PID-10407')!;
const rehan = INITIAL_EMPLOYEES.find((e) => e.profileId === 'PID-10415')!;
const editorialTpl = INITIAL_TEMPLATES[0];
const editorialVer = editorialTpl.versions[editorialTpl.versions.length - 1];

export const INITIAL_REQUESTS: SignatureRequest[] = [
  {
    id: 'REQ-2041',
    profileId: kabir.profileId,
    employeeName: kabir.fullName,
    email: kabir.email,
    designation: 'Lead Influencer Strategist',
    phone: kabir.phone,
    website: kabir.website,
    location: kabir.location,
    headshotUrl: kabir.headshotUrl,
    templateId: editorialTpl.id,
    templateName: editorialTpl.name,
    templateVersion: editorialTpl.currentVersion,
    generatedHtml: renderTemplateForEmployee(
      editorialVer.htmlContent,
      { ...kabir, designation: 'Lead Influencer Strategist' },
      INITIAL_COMPANY_SETTINGS,
      editorialVer.visualConfig
    ),
    submittedAt: '2026-12-24T11:20:00Z',
    status: 'Pending',
  },
  {
    id: 'REQ-2042',
    profileId: rehan.profileId,
    employeeName: rehan.fullName,
    email: rehan.email,
    designation: rehan.designation,
    phone: '+91 98201 99415',
    website: rehan.website,
    location: 'Mumbai, India',
    headshotUrl: rehan.headshotUrl,
    templateId: editorialTpl.id,
    templateName: editorialTpl.name,
    templateVersion: editorialTpl.currentVersion,
    generatedHtml: renderTemplateForEmployee(
      editorialVer.htmlContent,
      { ...rehan, phone: '+91 98201 99415', location: 'Mumbai, India' },
      INITIAL_COMPANY_SETTINGS,
      editorialVer.visualConfig
    ),
    submittedAt: '2026-12-24T16:05:00Z',
    status: 'Pending',
  },
];

export const INITIAL_DEPLOYMENT_LOGS: DeploymentLog[] = [
  {
    id: 'DEP-9001',
    profileId: 'PID-10410',
    employeeName: 'Maya Joshi',
    email: 'maya.joshi@barcodeentertainment.com',
    templateId: 'TPL-EDITORIAL',
    templateVersion: 2,
    deploymentStatus: 'Succeeded',
    mode: 'Approval Deployment',
    deployedBy: 'Ahmed Khan',
    timestamp: '2026-12-23T10:30:00Z',
    detail: 'Simulated deployment recorded (Phase 1 local mode).',
  },
  {
    id: 'DEP-9002',
    profileId: 'PID-10414',
    employeeName: 'Tara Desai',
    email: 'tara.desai@barcodeentertainment.com',
    templateId: 'TPL-EDITORIAL',
    templateVersion: 2,
    deploymentStatus: 'Succeeded',
    mode: 'Simulated Live Push',
    deployedBy: 'Ahmed Khan',
    timestamp: '2026-12-22T15:45:00Z',
    detail: 'Simulated live push recorded (Phase 1 local mode).',
  },
  {
    id: 'DEP-9003',
    profileId: 'PID-10406',
    employeeName: 'Zoya Merchant',
    email: 'zoya.merchant@barcodeentertainment.com',
    templateId: 'TPL-CAMPAIGN',
    templateVersion: 1,
    deploymentStatus: 'Succeeded',
    mode: 'Approval Deployment',
    deployedBy: 'Ahmed Khan',
    timestamp: '2026-12-22T09:10:00Z',
    detail: 'Simulated deployment recorded (Phase 1 local mode).',
  },
];
