# Barcode Entertainment — Signature Intelligence Portal

An enterprise-grade front-end prototype for standardizing, designing, governing, and simulating deployment of company-wide Gmail HTML signatures for **Barcode Entertainment**.

> **Current Stage:** Phase 1 Complete (Interactive Front-End Prototype backed by `localStorage`).  
> **Phase 2 (Planned):** PostgreSQL / Supabase backend, authentication, and media storage.  
> **Phase 3 (Planned):** Google Workspace Domain-Wide Delegation & live Gmail API deployment.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS v4 (`Plus Jakarta Sans`, Warm Ivory `#F7F5F0` & Gold `#B89352` theme)
- **Code Editor:** CodeMirror 6 (`@uiw/react-codemirror`, `@codemirror/lang-html`)
- **HTML Sanitization:** DOMPurify (`dompurify`)
- **CSV Parsing:** PapaParse (`papaparse`)
- **Icons:** Lucide React (`lucide-react`)
- **Persistence:** `localStorage` via a swappable storage adapter (`src/services/storageAdapter.ts`)

---

## What Has Been Built (Phase 1)

### 1. Signature Studio & Template Library (`src/components/studio/`)
- **Template Library:** Manage unlimited templates—create new, import `.html` files, search and filter (`Active`, `Archived`, `All`), duplicate, rename, archive/restore, delete, set the company default template, inspect version history, and assign templates to specific employees.
- **Preloaded Sample Templates:**
  1. `Barcode Editorial (Ivory & Gold)` *(Default)*
  2. `Barcode Executive (Left Portrait)` *(Custom HTML)*
  3. `Trendies Awards Campaign Banner` *(With promotional footer)*
- **Dual-Mode Editor:**
  - **Visual Editor:** Adjust cell padding, base font size, text/accent colors, photo size/shape/grayscale/position, divider rule, company logo URL, and campaign banner URL.
  - **HTML Code Editor:** Syntax-highlighted CodeMirror editor that preserves imported custom HTML structures, provides clickable placeholder chips (`{{full_name}}`, `{{designation}}`, `{{phone}}`, `{{email}}`, `{{website}}`, `{{location}}`, `{{headshot_url}}`, `{{banner_url}}`, `{{logo_url}}`, `{{profile_id}}`), and runs live email-compatibility checks.
- **Sanitization & Compatibility Validator (`src/utils/signatureEngine.ts`):**
  - Sanitizes HTML with DOMPurify (strips `<script>`, `<iframe>`, and inline event handlers).
  - Flags unsupported email CSS (`<style>` blocks, `display: flex/grid`, `position: absolute/fixed`, insecure `http://` links, missing `<table>` layout).
- **Live Preview & Export (`src/components/ui/SignaturePreviewCard.tsx`):**
  - Preview any template using any of the 15 employee profiles.
  - Toggle between **Desktop (`600px`)** and **Mobile (`375px`)** viewports.
  - **Copy Rendered** (rich-text clipboard for direct Gmail paste), **Copy Raw HTML**, and **Download `.html`**.

### 2. Role & Permission System (`src/utils/rbac.ts`, `src/store/PortalContext.tsx`)
Capability-based permissions enforced across both UI and state actions, with a top-bar **Demo Role Switcher**:
- **Super Admin:** Full access to Signature Studio, Template Library (including Set Default & Delete), Compliance Dashboard, Directory & Audit, Approval Queue (**Approve & Deploy**), **Simulate Live Push** (`DEMO MODE`), and Users & Permissions.
- **Admin:** Access to Signature Studio, Template Library (create/edit/archive/assign), Compliance Dashboard, Directory & Audit, and Approval Queue (preview & reject). Restricted from Super Admin-only deployment, default template changes, and user management.
- **User (Employee Portal):** Scoped workspace (`My Dashboard`, `My Profile`, `My Signature`, `My Requests`) to edit permitted profile fields, preview their assigned signature, copy/download HTML, submit change requests, and track request & deployment status.

### 3. Governance, Directory & Compliance (`src/components/admin/`)
- **Compliance Dashboard:** Live KPIs (`Total Profiles`, `Compliant Signatures`, `Missing / Outdated`), horizontal compliance breakdown bars, actionable non-compliant employee table (`Fix in Studio`), CSV Profile ID importer (`ImportCsvModal.tsx`), and **Simulate Domain Audit**.
- **Directory & Audit:** Search by name, email, or Profile ID (`PID-10401`–`PID-10415`), filter by status (`All`, `Compliant`, `Outdated`, `Missing`), reassign templates per employee, open in Studio, or run simulated push.
- **Approval Queue & Deployment Logs:** Decouples **Approval Status** (`Pending`, `Approved`, `Rejected`) from **Deployment Status** (`Succeeded`, `Queued`, `Failed`), with signature preview modals and rejection notes.
- **Users & Permissions:** View active/pending portal users, approve pending logins, change roles, adjust daily quotas, and add new users.
- **Reset Demo:** Restores all 15 employee records, templates, users, requests, and deployment logs to their initial defaults.

---

## Project Structure

```text
src/
├── components/
│   ├── admin/          # DashboardView, DirectoryView, ApprovalQueueView, UserManagementView, ImportCsvModal
│   ├── employee/       # EmployeePortalViews (My Dashboard, My Profile, My Signature, My Requests)
│   ├── layout/         # PortalShell (sidebar navigation, header, role switcher, Reset Demo)
│   ├── studio/         # SignatureStudioView, NewTemplateModal, AssignTemplateModal
│   └── ui/             # SignaturePreviewCard, StatusBadge, ConfirmDialog, ToastContainer
├── data/
│   └── seedData.ts     # 15 employee records, 3 sample templates, demo users, requests, logs
├── services/
│   └── storageAdapter.ts # Swappable persistence layer (currently localStorage)
├── store/
│   └── PortalContext.tsx # Shared application state & RBAC-guarded actions
├── types/
│   └── portal.ts       # TypeScript interfaces aligned with planned PostgreSQL schema
└── utils/
    ├── rbac.ts         # Role permission matrix & assertion helpers
    └── signatureEngine.ts # Placeholder interpolation, DOMPurify sanitization, validator, export
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Build & Lint

```bash
npm run build
npm run lint
```
