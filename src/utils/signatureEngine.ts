import DOMPurify from 'dompurify';
import type { CompanySettings, Employee, VisualTemplateConfig } from '../types/portal';

export interface CompatibilityIssue {
  level: 'error' | 'warning' | 'info';
  message: string;
}

export const AVAILABLE_PLACEHOLDERS = [
  { token: '{{full_name}}', label: 'Full Name' },
  { token: '{{designation}}', label: 'Designation' },
  { token: '{{phone}}', label: 'Phone' },
  { token: '{{email}}', label: 'Work Email' },
  { token: '{{website}}', label: 'Website' },
  { token: '{{location}}', label: 'Location' },
  { token: '{{headshot_url}}', label: 'Headshot URL' },
  { token: '{{banner_url}}', label: 'Banner URL' },
  { token: '{{logo_url}}', label: 'Logo URL' },
  { token: '{{profile_id}}', label: 'Profile ID' },
] as const;

export const DEFAULT_VISUAL_CONFIG: VisualTemplateConfig = {
  cellPadding: 14,
  baseFontSize: 13,
  fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif",
  primaryColor: '#141619',
  mutedColor: '#68645E',
  accentColor: '#B89352',
  photoSize: 100,
  photoShape: 'circle',
  photoGrayscale: true,
  photoPosition: 'right',
  alignment: 'left',
  showDivider: true,
  logoUrl: '',
  bannerUrl: '',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:image\/|\/)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function sanitizeSignatureHtml(rawHtml: string): string {
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'table',
      'thead',
      'tbody',
      'tfoot',
      'tr',
      'td',
      'th',
      'div',
      'span',
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'a',
      'img',
      'hr',
    ],
    ALLOWED_ATTR: [
      'style',
      'class',
      'role',
      'cellpadding',
      'cellspacing',
      'border',
      'width',
      'height',
      'align',
      'valign',
      'bgcolor',
      'colspan',
      'rowspan',
      'href',
      'target',
      'rel',
      'src',
      'alt',
    ],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'link'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

export function validateSignatureHtml(rawHtml: string): CompatibilityIssue[] {
  const issues: CompatibilityIssue[] = [];
  const lower = rawHtml.toLowerCase();

  if (!rawHtml.trim()) {
    issues.push({ level: 'error', message: 'HTML template is empty.' });
    return issues;
  }

  if (/<script\b/i.test(rawHtml) || /\bon\w+\s*=/i.test(rawHtml)) {
    issues.push({
      level: 'error',
      message: 'Scripts or inline event handlers detected — these are stripped by sanitization and blocked by email clients.',
    });
  }

  if (/<style\b/i.test(rawHtml)) {
    issues.push({
      level: 'warning',
      message: '<style> blocks are stripped by Gmail and many webmail clients. Use inline style="..." attributes instead.',
    });
  }

  if (/<link\b[^>]*stylesheet/i.test(rawHtml)) {
    issues.push({
      level: 'warning',
      message: 'External CSS stylesheets are not supported in email signatures.',
    });
  }

  if (/display\s*:\s*(flex|inline-flex|grid|inline-grid)/i.test(rawHtml)) {
    issues.push({
      level: 'warning',
      message: 'CSS Flexbox/Grid detected. Use HTML <table> rows and cells for reliable Outlook and Gmail rendering.',
    });
  }

  if (/position\s*:\s*(absolute|fixed|sticky)/i.test(rawHtml)) {
    issues.push({
      level: 'warning',
      message: 'CSS position absolute/fixed/sticky is unsupported in most email clients.',
    });
  }

  if (!lower.includes('<table')) {
    issues.push({
      level: 'warning',
      message: 'No <table> layout detected. Email signatures should use table-based HTML for cross-client consistency.',
    });
  }

  if (/http:\/\/(?!localhost)/i.test(rawHtml)) {
    issues.push({
      level: 'warning',
      message: 'Insecure http:// URL detected. Use https:// for images and links to prevent mixed-content blocking.',
    });
  }

  if (!/\{\{[a-z_]+\}\}/i.test(rawHtml)) {
    issues.push({
      level: 'info',
      message: 'No employee placeholders (e.g. {{full_name}}) found. This template will render identical text for all employees.',
    });
  }

  return issues;
}

/**
 * Generates an email-safe table-based HTML template containing placeholders
 * from a VisualTemplateConfig.
 */
export function buildHtmlFromVisualConfig(config: VisualTemplateConfig): string {
  const pad = Math.max(4, Math.min(32, config.cellPadding || 14));
  const fontSize = Math.max(10, Math.min(18, config.baseFontSize || 13));
  const nameSize = fontSize + 3;
  const smallSize = Math.max(10, fontSize - 1);
  const photoSize = Math.max(56, Math.min(140, config.photoSize || 96));
  const radius =
    config.photoShape === 'circle'
      ? '50%'
      : config.photoShape === 'rounded'
        ? '8px'
        : '0px';
  const grayscaleCss = config.photoGrayscale
    ? 'filter:grayscale(100%);-webkit-filter:grayscale(100%);'
    : '';
  const alignAttr = config.alignment === 'center' ? 'center' : 'left';
  const marginAuto = config.alignment === 'center' ? 'margin:0 auto;' : '';

  const photoTd = `<td width="${photoSize + 24}" align="${config.photoPosition === 'left' ? 'left' : 'right'}" valign="middle" style="width:${photoSize + 24}px;padding:${pad}px;vertical-align:middle;">
      <img src="{{headshot_url}}" alt="{{full_name}}" width="${photoSize}" height="${photoSize}" style="width:${photoSize}px;height:${photoSize}px;border-radius:${radius};object-fit:cover;display:block;border:2px solid ${config.accentColor};${grayscaleCss}" />
    </td>`;

  const logoBlock = config.logoUrl.trim()
    ? `<tr>
          <td style="padding-bottom:8px;">
            <img src="{{logo_url}}" alt="Barcode Entertainment" height="24" style="height:24px;width:auto;display:block;border:0;" />
          </td>
        </tr>`
    : '';

  const dividerBlock = config.showDivider
    ? `<tr>
          <td style="padding-bottom:8px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="36" style="border-collapse:collapse;">
              <tr>
                <td height="2" style="height:2px;background-color:${config.accentColor};font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>
          </td>
        </tr>`
    : '';

  const detailsTd = `<td valign="middle" style="padding:${pad}px;vertical-align:middle;text-align:${alignAttr};">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
        ${logoBlock}
        <tr>
          <td style="padding-bottom:6px;font-size:${nameSize}px;line-height:1.35;color:${config.primaryColor};">
            <strong style="font-weight:700;color:${config.primaryColor};">{{full_name}}</strong>
            <span style="color:${config.accentColor};padding:0 6px;font-weight:400;">|</span>
            <span style="color:${config.mutedColor};font-weight:500;font-size:${fontSize}px;">{{designation}}</span>
          </td>
        </tr>
        ${dividerBlock}
        <tr>
          <td style="font-size:${smallSize}px;line-height:1.65;color:${config.mutedColor};">
            <div><strong style="color:${config.primaryColor};font-weight:600;">P:</strong> <a href="tel:{{phone}}" style="color:${config.mutedColor};text-decoration:none;">{{phone}}</a></div>
            <div><strong style="color:${config.primaryColor};font-weight:600;">E:</strong> <a href="mailto:{{email}}" style="color:${config.mutedColor};text-decoration:none;">{{email}}</a></div>
            <div><strong style="color:${config.primaryColor};font-weight:600;">W:</strong> <a href="{{website}}" target="_blank" rel="noopener noreferrer" style="color:${config.accentColor};text-decoration:none;">{{website}}</a></div>
            <div><strong style="color:${config.primaryColor};font-weight:600;">L:</strong> <span style="color:${config.mutedColor};">{{location}}</span></div>
          </td>
        </tr>
      </table>
    </td>`;

  const bannerRow = config.bannerUrl.trim()
    ? `
  <tr>
    <td colspan="2" style="padding:10px ${pad}px ${pad}px ${pad}px;border-top:1px solid #E6E1D6;">
      <a href="{{website}}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:block;">
        <img src="{{banner_url}}" alt="Barcode Entertainment Campaign" width="572" style="width:100%;max-width:572px;height:auto;display:block;border:0;border-radius:4px;" />
      </a>
    </td>
  </tr>`
    : '';

  const rowCells =
    config.photoPosition === 'left'
      ? `${photoTd}\n    ${detailsTd}`
      : `${detailsTd}\n    ${photoTd}`;

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="${alignAttr}" style="max-width:600px;width:100%;${marginAuto}background-color:#FFFFFF;border:1px solid #E6E1D6;border-collapse:collapse;font-family:${config.fontFamily};color:${config.primaryColor};">
  <tr>
    ${rowCells}
  </tr>${bannerRow}
</table>`;
}

/**
 * Injects employee values into any custom or visual HTML template,
 * sanitizes the output, and provides clean fallbacks for missing images.
 */
export function renderTemplateForEmployee(
  htmlTemplate: string,
  employee: Partial<Employee>,
  companySettings: CompanySettings,
  visualOverrides?: Partial<VisualTemplateConfig>
): string {
  const fullName = escapeHtml((employee.fullName || 'Barcode Team Member').trim());
  const designation = escapeHtml((employee.designation || 'Barcode Entertainment').trim());
  const phone = escapeHtml((employee.phone || '+91 22 4000 0000').trim());
  const email = escapeHtml((employee.email || 'team@barcodeentertainment.com').trim());
  const websiteRaw = normalizeUrl(
    employee.website || companySettings.defaultWebsite || 'https://barcodeent.com/'
  );
  const website = escapeHtml(websiteRaw);
  const location = escapeHtml((employee.location || 'Mumbai, India').trim());
  const profileId = escapeHtml((employee.profileId || 'PID-10400').trim());

  const headshotRaw = (employee.headshotUrl || '').trim();
  const headshotFallback =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="#FBF6EC"/><text x="50" y="57" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="bold" fill="#141619">${(employee.fullName || 'BE')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('') || 'BE'}</text></svg>`
    );
  const headshotUrl = escapeHtml(headshotRaw ? normalizeUrl(headshotRaw) : headshotFallback);

  const bannerRaw = (visualOverrides?.bannerUrl ?? companySettings.defaultBannerUrl ?? '').trim();
  const bannerUrl = escapeHtml(bannerRaw);

  const logoRaw = (visualOverrides?.logoUrl ?? companySettings.defaultLogoUrl ?? '').trim();
  const logoUrl = escapeHtml(logoRaw);

  let rendered = htmlTemplate
    .replace(/\{\{\s*full_name\s*\}\}/gi, fullName)
    .replace(/\{\{\s*designation\s*\}\}/gi, designation)
    .replace(/\{\{\s*phone\s*\}\}/gi, phone)
    .replace(/\{\{\s*email\s*\}\}/gi, email)
    .replace(/\{\{\s*website\s*\}\}/gi, website)
    .replace(/\{\{\s*location\s*\}\}/gi, location)
    .replace(/\{\{\s*profile_id\s*\}\}/gi, profileId)
    .replace(/\{\{\s*headshot_url\s*\}\}/gi, headshotUrl)
    .replace(/\{\{\s*banner_url\s*\}\}/gi, bannerUrl)
    .replace(/\{\{\s*logo_url\s*\}\}/gi, logoUrl);

  // Remove empty <img> tags if banner_url or logo_url was empty
  rendered = rendered.replace(/<img[^>]*src=["']\s*["'][^>]*>/gi, '');

  return sanitizeSignatureHtml(rendered);
}

export async function copyRenderedHtmlToClipboard(html: string): Promise<boolean> {
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const htmlBlob = new Blob([html], { type: 'text/html' });
      const temp = document.createElement('div');
      temp.innerHTML = html;
      const plainText = temp.textContent || temp.innerText || '';
      const textBlob = new Blob([plainText], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        }),
      ]);
      return true;
    }
    await navigator.clipboard.writeText(html);
    return true;
  } catch {
    return false;
  }
}

export function downloadHtmlFile(filename: string, html: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
