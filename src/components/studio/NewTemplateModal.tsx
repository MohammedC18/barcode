import { useState } from 'react';
import { Code2, FileUp, LayoutTemplate, X } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import {
  buildHtmlFromVisualConfig,
  DEFAULT_VISUAL_CONFIG,
} from '../../utils/signatureEngine';

interface NewTemplateModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewTemplateModal({ open, onClose }: NewTemplateModalProps) {
  const { createTemplate, notify } = usePortal();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'visual' | 'html'>('visual');
  const [customHtml, setCustomHtml] = useState('');

  if (!open) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomHtml(String(reader.result || ''));
      setMode('html');
      if (!name) {
        setName(file.name.replace(/\.html?$/i, ''));
      }
      notify('info', 'HTML File Loaded', 'Custom structure will be preserved.');
    };
    reader.readAsText(file);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const htmlContent =
      mode === 'html' && customHtml.trim()
        ? customHtml
        : buildHtmlFromVisualConfig(DEFAULT_VISUAL_CONFIG);

    createTemplate({
      name: name.trim() || 'New Signature Template',
      description: description.trim() || 'Custom Barcode Entertainment template',
      htmlContent,
      visualConfig: { ...DEFAULT_VISUAL_CONFIG },
      editorMode: mode,
    });
    setName('');
    setDescription('');
    setCustomHtml('');
    setMode('visual');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-[1px] p-0 sm:p-4 animate-fade-in">
      <form
        onSubmit={handleCreate}
        className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white border border-[#E6E1D6] rounded-t-2xl sm:rounded-xl shadow-xl overflow-hidden animate-scale-in"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E1D6]">
          <h3 className="text-sm font-semibold text-[#141619]">
            Create or Import Signature Template
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#68645E] hover:text-[#141619] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1">
              Template Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Talent Management Minimal"
              className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief usage note for admins"
              className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1.5">
              Starting Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('visual')}
                className={`flex items-center gap-2 p-3 rounded border text-left transition-colors ${
                  mode === 'visual'
                    ? 'border-[#141619] bg-[#FBF6EC]'
                    : 'border-[#E6E1D6] bg-white hover:bg-[#F7F5F0]'
                }`}
              >
                <LayoutTemplate className="w-4 h-4 text-[#B89352] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#141619]">
                    Visual Builder
                  </div>
                  <div className="text-[11px] text-[#68645E]">
                    Start with ivory & gold grid
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('html')}
                className={`flex items-center gap-2 p-3 rounded border text-left transition-colors ${
                  mode === 'html'
                    ? 'border-[#141619] bg-[#FBF6EC]'
                    : 'border-[#E6E1D6] bg-white hover:bg-[#F7F5F0]'
                }`}
              >
                <Code2 className="w-4 h-4 text-[#B89352] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#141619]">
                    Import / Custom HTML
                  </div>
                  <div className="text-[11px] text-[#68645E]">
                    Preserve existing table HTML
                  </div>
                </div>
              </button>
            </div>
          </div>

          {mode === 'html' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#141619]">
                  Paste HTML or Upload .html
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B89352] cursor-pointer hover:underline">
                  <FileUp className="w-3.5 h-3.5" />
                  Upload .html
                  <input
                    type="file"
                    accept=".html,.htm,text/html"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={5}
                value={customHtml}
                onChange={(e) => setCustomHtml(e.target.value)}
                placeholder="<table cellpadding='0' cellspacing='0'>...{{full_name}}...</table>"
                className="w-full text-[11px] font-mono p-3 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-4 sm:px-5 py-3.5 bg-[#F7F5F0] border-t border-[#E6E1D6]">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32]"
          >
            Create Template
          </button>
        </div>
      </form>
    </div>
  );
}
