import { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { html as htmlLang } from '@codemirror/lang-html';
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CheckCircle2,
  Code2,
  CopyPlus,
  Edit3,
  FileUp,
  Info,
  LayoutGrid,
  LayoutTemplate,
  Plus,
  Save,
  Search,
  Send,
  Star,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { SAMPLE_BANNER_SVG, SAMPLE_LOGO_SVG } from '../../data/seedData';
import { usePortal } from '../../store/PortalContext';
import type { SignatureTemplate, VisualTemplateConfig } from '../../types/portal';
import {
  AVAILABLE_PLACEHOLDERS,
  buildHtmlFromVisualConfig,
  DEFAULT_VISUAL_CONFIG,
  renderTemplateForEmployee,
  validateSignatureHtml,
} from '../../utils/signatureEngine';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SignaturePreviewCard } from '../ui/SignaturePreviewCard';
import { AssignTemplateModal } from './AssignTemplateModal';
import { NewTemplateModal } from './NewTemplateModal';

type StudioTab = 'library' | 'editor';

export function SignatureStudioView() {
  const {
    templates,
    employees,
    companySettings,
    selectedTemplateId,
    setSelectedTemplateId,
    studioPreviewEmployeeId,
    setStudioPreviewEmployeeId,
    can,
    saveTemplateVersion,
    duplicateTemplate,
    renameTemplate,
    archiveTemplate,
    deleteTemplate,
    setDefaultTemplate,
    submitSignatureRequest,
    simulateLivePush,
    notify,
  } = usePortal();

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || templates[0],
    [templates, selectedTemplateId]
  );

  const [studioTab, setStudioTab] = useState<StudioTab>('library');
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<'Active' | 'Archived' | 'All'>('Active');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [assignModalTpl, setAssignModalTpl] = useState<SignatureTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SignatureTemplate | null>(null);
  const [renameTarget, setRenameTarget] = useState<SignatureTemplate | null>(null);
  const [renameName, setRenameName] = useState('');
  const [renameDesc, setRenameDesc] = useState('');
  const [confirmPushOpen, setConfirmPushOpen] = useState(false);
  const [showGmailHelp, setShowGmailHelp] = useState(false);

  const [viewingVersion, setViewingVersion] = useState<number>(
    activeTemplate?.currentVersion || 1
  );
  const [editorMode, setEditorMode] = useState<'visual' | 'html'>(
    activeTemplate?.editorMode || 'visual'
  );
  const [visualConfig, setVisualConfig] = useState<VisualTemplateConfig>(
    DEFAULT_VISUAL_CONFIG
  );
  const [htmlDraft, setHtmlDraft] = useState<string>('');
  const [versionNote, setVersionNote] = useState('');

  const selectedEmployee = useMemo(
    () =>
      employees.find((e) => e.profileId === studioPreviewEmployeeId) ||
      employees[0],
    [employees, studioPreviewEmployeeId]
  );

  const [previewOverride, setPreviewOverride] = useState({
    fullName: selectedEmployee?.fullName || '',
    designation: selectedEmployee?.designation || '',
    phone: selectedEmployee?.phone || '',
    email: selectedEmployee?.email || '',
    website: selectedEmployee?.website || companySettings.defaultWebsite,
    location: selectedEmployee?.location || '',
    headshotUrl: selectedEmployee?.headshotUrl || '',
  });

  useEffect(() => {
    if (!activeTemplate) return;
    const latest =
      activeTemplate.versions.find(
        (v) => v.version === activeTemplate.currentVersion
      ) || activeTemplate.versions[activeTemplate.versions.length - 1];
    setViewingVersion(latest.version);
    setEditorMode(activeTemplate.editorMode);
    setVisualConfig(latest.visualConfig || DEFAULT_VISUAL_CONFIG);
    setHtmlDraft(latest.htmlContent);
    setVersionNote('');
  }, [activeTemplate]);

  useEffect(() => {
    if (!selectedEmployee) return;
    setPreviewOverride({
      fullName: selectedEmployee.fullName,
      designation: selectedEmployee.designation,
      phone: selectedEmployee.phone,
      email: selectedEmployee.email,
      website: selectedEmployee.website || companySettings.defaultWebsite,
      location: selectedEmployee.location,
      headshotUrl: selectedEmployee.headshotUrl,
    });
  }, [selectedEmployee, companySettings.defaultWebsite]);

  const filteredTemplates = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return templates.filter((t) => {
      if (libFilter !== 'All' && t.status !== libFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [templates, libFilter, libQuery]);

  const handleOpenTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    setStudioTab('editor');
  };

  const handleLoadVersion = (verNum: number) => {
    const ver = activeTemplate?.versions.find((v) => v.version === verNum);
    if (!ver) return;
    setViewingVersion(ver.version);
    setVisualConfig(ver.visualConfig || DEFAULT_VISUAL_CONFIG);
    setHtmlDraft(ver.htmlContent);
  };

  const handleVisualChange = (patch: Partial<VisualTemplateConfig>) => {
    const next = { ...visualConfig, ...patch };
    setVisualConfig(next);
    setHtmlDraft(buildHtmlFromVisualConfig(next));
  };

  const handleImportHtmlFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setHtmlDraft(String(reader.result || ''));
      setEditorMode('html');
      notify('info', 'HTML File Imported', 'Custom HTML loaded into the code editor.');
    };
    reader.readAsText(file);
  };

  const handleInsertPlaceholder = (token: string) => {
    setHtmlDraft((prev) => `${prev}${prev.endsWith('\n') ? '' : ' '}${token}`);
  };

  const handleSaveVersion = () => {
    if (!activeTemplate) return;
    saveTemplateVersion(activeTemplate.id, {
      htmlContent: htmlDraft,
      visualConfig,
      editorMode,
      notes: versionNote,
    });
    setVersionNote('');
  };

  const compatibilityIssues = useMemo(
    () => validateSignatureHtml(htmlDraft),
    [htmlDraft]
  );

  const renderedPreviewHtml = useMemo(() => {
    return renderTemplateForEmployee(
      htmlDraft,
      {
        profileId: selectedEmployee?.profileId,
        ...previewOverride,
      },
      companySettings,
      editorMode === 'visual' ? visualConfig : undefined
    );
  }, [
    htmlDraft,
    selectedEmployee?.profileId,
    previewOverride,
    companySettings,
    editorMode,
    visualConfig,
  ]);

  const handleSubmitQueue = () => {
    if (!activeTemplate || !selectedEmployee) return;
    submitSignatureRequest({
      profileId: selectedEmployee.profileId,
      employeeName: previewOverride.fullName,
      email: previewOverride.email,
      designation: previewOverride.designation,
      phone: previewOverride.phone,
      website: previewOverride.website,
      location: previewOverride.location,
      headshotUrl: previewOverride.headshotUrl,
      templateId: activeTemplate.id,
      templateName: activeTemplate.name,
      templateVersion: activeTemplate.currentVersion,
      generatedHtml: renderedPreviewHtml,
    });
  };

  const handleLivePush = () => {
    setConfirmPushOpen(false);
    if (!activeTemplate || !selectedEmployee) return;
    simulateLivePush({
      profileId: selectedEmployee.profileId,
      fullName: previewOverride.fullName,
      email: previewOverride.email,
      designation: previewOverride.designation,
      phone: previewOverride.phone,
      website: previewOverride.website,
      location: previewOverride.location,
      headshotUrl: previewOverride.headshotUrl,
      templateId: activeTemplate.id,
      templateVersion: activeTemplate.currentVersion,
      generatedHtml: renderedPreviewHtml,
    });
  };

  const getAssignedCount = (tplId: string) =>
    employees.filter((e) => e.assignedTemplateId === tplId).length;

  return (
    <div className="space-y-6">
      {/* Friendly Studio Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto bg-white border border-[#E6E1D6] rounded-xl p-1 gap-1 shadow-xs">
          <button
            type="button"
            onClick={() => setStudioTab('library')}
            className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap ${
              studioTab === 'library'
                ? 'bg-[#141619] text-white shadow-xs'
                : 'text-[#68645E] hover:text-[#141619]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Templates</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded-full tabular-nums ${
                studioTab === 'library'
                  ? 'bg-[#B89352] text-white'
                  : 'bg-[#F7F5F0] text-[#68645E]'
              }`}
            >
              {templates.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStudioTab('editor')}
            className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap ${
              studioTab === 'editor'
                ? 'bg-[#141619] text-white shadow-xs'
                : 'text-[#68645E] hover:text-[#141619]'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Design & Preview</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {can('template:create') && (
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32] active:scale-[0.98] shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#B89352]" />
              New or Import Template
            </button>
          )}
        </div>
      </div>

      {/* VIEW 1: SPACIOUS TEMPLATE LIBRARY */}
      {studioTab === 'library' && (
        <div key="lib" className="space-y-5 animate-fade-in-up">
          {/* Search & Filters */}
          <div className="bg-white border border-[#E6E1D6] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#68645E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={libQuery}
                onChange={(e) => setLibQuery(e.target.value)}
                placeholder="Search templates by name or description..."
                className="w-full pl-10 pr-4 py-2 text-xs rounded-lg border border-[#E6E1D6] bg-[#F7F5F0]/60 focus:outline-none focus:bg-white focus:border-[#B89352]"
              />
            </div>

            <div className="inline-flex bg-[#F7F5F0] border border-[#E6E1D6] rounded-lg p-1 gap-0.5 self-start sm:self-auto">
              {(['Active', 'Archived', 'All'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLibFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                    libFilter === f
                      ? 'bg-[#141619] text-white'
                      : 'text-[#68645E] hover:text-[#141619]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Template Cards Grid */}
          {filteredTemplates.length === 0 ? (
            <div className="bg-white border border-[#E6E1D6] rounded-xl p-14 text-center">
              <LayoutTemplate className="w-8 h-8 text-[#B89352] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#141619]">
                No templates found
              </p>
              <p className="text-xs text-[#68645E] mt-1">
                Try switching the filter or create a new signature template.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredTemplates.map((tpl) => {
                const latest =
                  tpl.versions.find((v) => v.version === tpl.currentVersion) ||
                  tpl.versions[tpl.versions.length - 1];
                const sampleEmp = employees[0];
                const thumbHtml = renderTemplateForEmployee(
                  latest.htmlContent,
                  sampleEmp,
                  companySettings,
                  tpl.editorMode === 'visual' ? latest.visualConfig : undefined
                );
                const assigned = getAssignedCount(tpl.id);

                return (
                  <div
                    key={tpl.id}
                    className={`card-interactive bg-white border rounded-xl overflow-hidden flex flex-col ${
                      tpl.id === activeTemplate?.id
                        ? 'border-[#B89352] ring-1 ring-[#B89352]/25'
                        : 'border-[#E6E1D6]'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="px-5 py-4 border-b border-[#E6E1D6] flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#141619] truncate">
                            {tpl.name}
                          </h3>
                          {tpl.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#141619] text-white">
                              <Star className="w-2.5 h-2.5 text-[#B89352]" />
                              Default
                            </span>
                          )}
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#F7F5F0] border border-[#E6E1D6] text-[#68645E]">
                            v{tpl.currentVersion}
                          </span>
                        </div>
                        <p className="text-xs text-[#68645E] mt-1 leading-relaxed">
                          {tpl.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FBF6EC] text-[#8A6B32] border border-[#E8D8B8] tabular-nums">
                        {assigned} team
                      </span>
                    </div>

                    {/* Visual Mini-Preview */}
                    <div
                      onClick={() => handleOpenTemplate(tpl.id)}
                      className="p-5 bg-[#F7F5F0]/60 cursor-pointer flex-1 flex items-center justify-center overflow-x-auto hover:bg-[#FBF6EC]/50 transition-colors"
                      title="Click to edit and preview"
                    >
                      <div
                        className="w-full max-w-[560px] pointer-events-none"
                        dangerouslySetInnerHTML={{ __html: thumbHtml }}
                      />
                    </div>

                    {/* Card Actions */}
                    <div className="px-5 py-3.5 bg-white border-t border-[#E6E1D6] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenTemplate(tpl.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32]"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#B89352]" />
                          Open & Edit
                        </button>

                        {can('template:assign') && (
                          <button
                            type="button"
                            onClick={() => setAssignModalTpl(tpl)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded-lg hover:border-[#B89352] hover:bg-[#FBF6EC]"
                          >
                            <Users className="w-3.5 h-3.5 text-[#B89352]" />
                            Assign Team
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {can('template:edit') && (
                          <button
                            type="button"
                            onClick={() => {
                              setRenameTarget(tpl);
                              setRenameName(tpl.name);
                              setRenameDesc(tpl.description);
                            }}
                            title="Rename"
                            className="p-2 rounded-lg text-[#68645E] hover:text-[#141619] hover:bg-[#F7F5F0]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {can('template:create') && (
                          <button
                            type="button"
                            onClick={() => duplicateTemplate(tpl.id)}
                            title="Duplicate"
                            className="p-2 rounded-lg text-[#68645E] hover:text-[#141619] hover:bg-[#F7F5F0]"
                          >
                            <CopyPlus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {can('template:set_default') && !tpl.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultTemplate(tpl.id)}
                            title="Set as Default"
                            className="p-2 rounded-lg text-[#68645E] hover:text-[#B89352] hover:bg-[#FBF6EC]"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {can('template:archive') && (
                          <button
                            type="button"
                            onClick={() =>
                              archiveTemplate(tpl.id, tpl.status === 'Active')
                            }
                            title={tpl.status === 'Active' ? 'Archive' : 'Restore'}
                            className="p-2 rounded-lg text-[#68645E] hover:text-[#141619] hover:bg-[#F7F5F0]"
                          >
                            {tpl.status === 'Active' ? (
                              <Archive className="w-3.5 h-3.5" />
                            ) : (
                              <ArchiveRestore className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {can('template:delete') && !tpl.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tpl)}
                            title="Delete"
                            className="p-2 rounded-lg text-[#68645E] hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: SPACIOUS 2-COLUMN DESIGN & PREVIEW EDITOR */}
      {studioTab === 'editor' && activeTemplate && (
        <div key="edit" className="space-y-5 animate-fade-in-up">
          {/* Active Template Bar */}
          <div className="bg-white border border-[#E6E1D6] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStudioTab('library')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68645E] hover:text-[#141619] px-2.5 py-1.5 rounded-lg hover:bg-[#F7F5F0]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Library
              </button>
              <span className="h-4 w-px bg-[#E6E1D6]" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#141619]">
                    {activeTemplate.name}
                  </span>
                  {activeTemplate.isDefault && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#141619] text-white">
                      Default
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={activeTemplate.id}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="flex-1 sm:flex-none min-w-0 text-xs bg-[#F7F5F0] border border-[#E6E1D6] rounded-lg px-3 py-1.5 text-[#141619]"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    Switch: {t.name}
                  </option>
                ))}
              </select>

              <select
                value={viewingVersion}
                onChange={(e) => handleLoadVersion(Number(e.target.value))}
                className="text-xs font-mono bg-white border border-[#E6E1D6] rounded-lg px-2.5 py-1.5 text-[#141619]"
              >
                {activeTemplate.versions.map((v) => (
                  <option key={v.version} value={v.version}>
                    v{v.version}
                    {v.version === activeTemplate.currentVersion ? ' (latest)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Spacious 2-Column Split */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT: Editor (6 cols) */}
            <div className="xl:col-span-6 bg-white border border-[#E6E1D6] rounded-xl overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#E6E1D6] bg-[#F7F5F0]/50">
                <div className="inline-flex bg-white border border-[#E6E1D6] rounded-lg p-1 gap-0.5">
                  <button
                    type="button"
                    onClick={() => setEditorMode('visual')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                      editorMode === 'visual'
                        ? 'bg-[#141619] text-white'
                        : 'text-[#68645E] hover:text-[#141619]'
                    }`}
                  >
                    <LayoutTemplate className="w-3.5 h-3.5" />
                    Easy Visual Controls
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('html')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                      editorMode === 'html'
                        ? 'bg-[#141619] text-white'
                        : 'text-[#68645E] hover:text-[#141619]'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    HTML Code Editor
                  </button>
                </div>
              </div>

              {editorMode === 'visual' ? (
                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-[#141619]">
                          Spacing (Padding)
                        </label>
                        <span className="text-xs font-mono text-[#68645E]">
                          {visualConfig.cellPadding}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={28}
                        value={visualConfig.cellPadding}
                        onChange={(e) =>
                          handleVisualChange({ cellPadding: Number(e.target.value) })
                        }
                        className="w-full accent-[#B89352]"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-[#141619]">
                          Text Size
                        </label>
                        <span className="text-xs font-mono text-[#68645E]">
                          {visualConfig.baseFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={11}
                        max={17}
                        value={visualConfig.baseFontSize}
                        onChange={(e) =>
                          handleVisualChange({ baseFontSize: Number(e.target.value) })
                        }
                        className="w-full accent-[#B89352]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Name Color
                      </label>
                      <input
                        type="color"
                        value={visualConfig.primaryColor}
                        onChange={(e) =>
                          handleVisualChange({ primaryColor: e.target.value })
                        }
                        className="w-full h-9 rounded-lg border border-[#E6E1D6] cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Details Color
                      </label>
                      <input
                        type="color"
                        value={visualConfig.mutedColor}
                        onChange={(e) =>
                          handleVisualChange({ mutedColor: e.target.value })
                        }
                        className="w-full h-9 rounded-lg border border-[#E6E1D6] cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Brand Accent
                      </label>
                      <input
                        type="color"
                        value={visualConfig.accentColor}
                        onChange={(e) =>
                          handleVisualChange({ accentColor: e.target.value })
                        }
                        className="w-full h-9 rounded-lg border border-[#E6E1D6] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Photo Size (px)
                      </label>
                      <input
                        type="number"
                        min={56}
                        max={140}
                        value={visualConfig.photoSize}
                        onChange={(e) =>
                          handleVisualChange({ photoSize: Number(e.target.value) })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Photo Shape
                      </label>
                      <select
                        value={visualConfig.photoShape}
                        onChange={(e) =>
                          handleVisualChange({
                            photoShape: e.target.value as VisualTemplateConfig['photoShape'],
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6] bg-white"
                      >
                        <option value="circle">Circle</option>
                        <option value="rounded">Rounded</option>
                        <option value="square">Square</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141619] mb-1.5">
                        Photo Side
                      </label>
                      <select
                        value={visualConfig.photoPosition}
                        onChange={(e) =>
                          handleVisualChange({
                            photoPosition: e.target.value as 'left' | 'right',
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6] bg-white"
                      >
                        <option value="right">Right</option>
                        <option value="left">Left</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141619] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={visualConfig.photoGrayscale}
                        onChange={(e) =>
                          handleVisualChange({ photoGrayscale: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#141619]"
                      />
                      Black & White Headshot
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141619] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={visualConfig.showDivider}
                        onChange={(e) =>
                          handleVisualChange({ showDivider: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#141619]"
                      />
                      Show Gold Divider Line
                    </label>
                  </div>

                  <div className="space-y-4 pt-2 border-t border-[#E6E1D6]">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-[#141619]">
                          Company Logo URL (Optional)
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleVisualChange({ logoUrl: SAMPLE_LOGO_SVG })}
                            className="text-[11px] font-medium text-[#B89352] hover:underline"
                          >
                            Use Sample Logo
                          </button>
                          {visualConfig.logoUrl && (
                            <button
                              type="button"
                              onClick={() => handleVisualChange({ logoUrl: '' })}
                              className="text-[11px] text-[#68645E] hover:text-[#141619]"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={visualConfig.logoUrl}
                        onChange={(e) =>
                          handleVisualChange({ logoUrl: e.target.value })
                        }
                        placeholder="https://barcodeent.com/logo.png"
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-[#141619]">
                          Bottom Campaign Banner URL (Optional)
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleVisualChange({ bannerUrl: SAMPLE_BANNER_SVG })
                            }
                            className="text-[11px] font-medium text-[#B89352] hover:underline"
                          >
                            Insert Trendies Banner
                          </button>
                          {visualConfig.bannerUrl && (
                            <button
                              type="button"
                              onClick={() => handleVisualChange({ bannerUrl: '' })}
                              className="text-[11px] text-[#68645E] hover:text-[#141619]"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={visualConfig.bannerUrl}
                        onChange={(e) =>
                          handleVisualChange({ bannerUrl: e.target.value })
                        }
                        placeholder="https://barcodeent.com/campaign-banner.jpg"
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                      />
                      <p className="text-[11px] text-[#68645E] mt-1">
                        Tip: Use an HTTPS image URL when pasting into live Gmail (Gmail blocks inline SVG data URIs).
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#68645E]">
                      Click any placeholder to insert it into your code:
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B89352] cursor-pointer hover:underline">
                      <FileUp className="w-3.5 h-3.5" />
                      Import .html File
                      <input
                        type="file"
                        accept=".html,.htm,text/html"
                        onChange={handleImportHtmlFile}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_PLACEHOLDERS.map((p) => (
                      <button
                        key={p.token}
                        type="button"
                        onClick={() => handleInsertPlaceholder(p.token)}
                        className="px-2 py-1 text-[11px] font-mono rounded-md bg-[#F7F5F0] border border-[#E6E1D6] text-[#141619] hover:border-[#B89352] hover:bg-[#FBF6EC]"
                      >
                        {p.token}
                      </button>
                    ))}
                  </div>

                  <div className="border border-[#E6E1D6] rounded-lg overflow-hidden">
                    <CodeMirror
                      value={htmlDraft}
                      height="340px"
                      extensions={[htmlLang()]}
                      onChange={(val) => setHtmlDraft(val)}
                      basicSetup={{
                        lineNumbers: true,
                        foldGutter: true,
                        highlightActiveLine: true,
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    {compatibilityIssues.length === 0 ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          Ready for Gmail & Outlook (table layout, inline styles, sanitized).
                        </span>
                      </div>
                    ) : (
                      compatibilityIssues.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-2 text-xs rounded-lg px-3.5 py-2.5 border ${
                            issue.level === 'error'
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : issue.level === 'warning'
                                ? 'bg-[#FBF6EC] border-[#E8D8B8] text-[#8A6B32]'
                                : 'bg-[#F7F5F0] border-[#E6E1D6] text-[#68645E]'
                          }`}
                        >
                          {issue.level === 'info' ? (
                            <Info className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>{issue.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {can('template:edit') && (
                <div className="px-5 py-4 bg-[#F7F5F0]/70 border-t border-[#E6E1D6] flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={versionNote}
                    onChange={(e) => setVersionNote(e.target.value)}
                    placeholder="Optional note about what changed..."
                    className="flex-1 min-w-[180px] text-xs px-3 py-2 rounded-lg border border-[#E6E1D6] bg-white focus:outline-none focus:border-[#B89352]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveVersion}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32] active:scale-[0.98]"
                  >
                    <Save className="w-3.5 h-3.5 text-[#B89352]" />
                    Save New Version (v{activeTemplate.currentVersion + 1})
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT: Spacious Live Preview & Actions (6 cols) */}
            <div className="xl:col-span-6 space-y-5">
              <div className="bg-white border border-[#E6E1D6] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141619]">
                      Test with a Team Member
                    </h3>
                    <p className="text-xs text-[#68645E]">
                      Preview how this template looks with anyone’s details.
                    </p>
                  </div>
                  <select
                    value={selectedEmployee?.profileId || ''}
                    onChange={(e) => setStudioPreviewEmployeeId(e.target.value)}
                    className="text-xs font-medium bg-[#F7F5F0] border border-[#E6E1D6] rounded-lg px-3 py-2 text-[#141619]"
                  >
                    {employees.map((emp) => (
                      <option key={emp.profileId} value={emp.profileId}>
                        {emp.fullName} ({emp.profileId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={previewOverride.fullName}
                    onChange={(e) =>
                      setPreviewOverride((p) => ({ ...p, fullName: e.target.value }))
                    }
                    placeholder="Full Name"
                    className="text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                  />
                  <input
                    type="text"
                    value={previewOverride.designation}
                    onChange={(e) =>
                      setPreviewOverride((p) => ({
                        ...p,
                        designation: e.target.value,
                      }))
                    }
                    placeholder="Designation"
                    className="text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                  />
                  <input
                    type="text"
                    value={previewOverride.phone}
                    onChange={(e) =>
                      setPreviewOverride((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="Phone"
                    className="text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                  />
                  <input
                    type="text"
                    value={previewOverride.location}
                    onChange={(e) =>
                      setPreviewOverride((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="Location"
                    className="text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                  />
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleSubmitQueue}
                    className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32] active:scale-[0.98]"
                  >
                    <Send className="w-3.5 h-3.5 text-[#B89352]" />
                    Submit for Approval
                  </button>

                  {can('deployment:simulate') && (
                    <button
                      type="button"
                      onClick={() => setConfirmPushOpen(true)}
                      className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#FBF6EC] text-[#141619] border border-[#B89352] rounded-lg hover:bg-[#B89352] hover:text-white active:scale-[0.98]"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Simulate Live Push
                    </button>
                  )}
                </div>
              </div>

              <SignaturePreviewCard
                html={renderedPreviewHtml}
                filename={`${selectedEmployee?.profileId || 'signature'}.html`}
                recipientHint="brand.partner@clientcompany.com"
                subjectHint={`${previewOverride.fullName} — Barcode Entertainment`}
              />

              {/* Friendly Non-Tech Gmail Guide */}
              <div className="bg-white border border-[#E6E1D6] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowGmailHelp((v) => !v)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#F7F5F0]/50"
                >
                  <span className="text-xs font-semibold text-[#141619]">
                    Need help pasting this into Gmail?
                  </span>
                  <span className="text-xs font-medium text-[#B89352]">
                    {showGmailHelp ? 'Hide guide' : 'Show 3 steps'}
                  </span>
                </button>
                {showGmailHelp && (
                  <ol className="px-5 pb-4 pt-1 space-y-2 text-xs text-[#68645E] border-t border-[#E6E1D6] animate-fade-in">
                    <li>
                      <strong className="text-[#141619]">1.</strong> Click{' '}
                      <strong>Copy for Gmail</strong> above (not Raw HTML).
                    </li>
                    <li>
                      <strong className="text-[#141619]">2.</strong> Open Gmail →{' '}
                      <strong>Settings → See all settings → General → Signature</strong>.
                    </li>
                    <li>
                      <strong className="text-[#141619]">3.</strong> Create a new signature, press{' '}
                      <strong>Ctrl+V</strong> (or Cmd+V), then click <strong>Save Changes</strong>.
                    </li>
                  </ol>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <NewTemplateModal open={newModalOpen} onClose={() => setNewModalOpen(false)} />

      <AssignTemplateModal
        template={assignModalTpl}
        onClose={() => setAssignModalTpl(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Signature Template"
        description={`Delete "${deleteTarget?.name}" permanently? Assigned employees will move to the company default template.`}
        confirmLabel="Delete Template"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteTemplate(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmPushOpen}
        title="Simulate Live Push (DEMO MODE)"
        description={`Simulate deploying "${activeTemplate?.name}" v${activeTemplate?.currentVersion} for ${previewOverride.fullName} (${selectedEmployee?.profileId}). No real Gmail API call is made.`}
        confirmLabel="Run Simulated Push"
        onConfirm={handleLivePush}
        onCancel={() => setConfirmPushOpen(false)}
      />

      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4 animate-fade-in">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              renameTemplate(renameTarget.id, renameName, renameDesc);
              setRenameTarget(null);
            }}
            className="w-full max-w-md bg-white border border-[#E6E1D6] rounded-xl shadow-xl overflow-hidden animate-scale-in"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E1D6]">
              <h3 className="text-sm font-semibold text-[#141619]">
                Rename Template
              </h3>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="text-[#68645E] hover:text-[#141619] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#141619] mb-1.5">
                  Template Name
                </label>
                <input
                  type="text"
                  required
                  value={renameName}
                  onChange={(e) => setRenameName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141619] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={renameDesc}
                  onChange={(e) => setRenameDesc(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#E6E1D6]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-6 py-4 bg-[#F7F5F0]/70 border-t border-[#E6E1D6]">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 text-xs font-medium bg-white border border-[#E6E1D6] rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
