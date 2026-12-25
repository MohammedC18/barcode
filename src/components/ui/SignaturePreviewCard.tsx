import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import {
  copyRenderedHtmlToClipboard,
  downloadHtmlFile,
} from '../../utils/signatureEngine';

interface SignaturePreviewCardProps {
  html: string;
  filename?: string;
  recipientHint?: string;
  subjectHint?: string;
}

export function SignaturePreviewCard({
  html,
  filename = 'barcode-signature.html',
  recipientHint = 'partnerships@clientbrand.com',
  subjectHint = 'Barcode Entertainment — Q1 Campaign Deck',
}: SignaturePreviewCardProps) {
  const { notify } = usePortal();
  const [tab, setTab] = useState<'preview' | 'source'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedType, setCopiedType] = useState<'rendered' | 'raw' | null>(null);

  const handleCopyRendered = async () => {
    const ok = await copyRenderedHtmlToClipboard(html);
    if (ok) {
      setCopiedType('rendered');
      notify(
        'success',
        'Copied for Gmail',
        'Paste directly (Ctrl+V / Cmd+V) into Gmail Settings → Signature.'
      );
      setTimeout(() => setCopiedType(null), 2200);
    } else {
      notify('error', 'Clipboard Unavailable', 'Use Download .html or Copy Raw HTML.');
    }
  };

  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopiedType('raw');
      notify('success', 'Raw HTML Copied', 'Complete table-based HTML source copied.');
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      notify('error', 'Clipboard Unavailable', 'Please copy from the HTML Source view.');
      setTab('source');
    }
  };

  const handleDownload = () => {
    downloadHtmlFile(filename, html);
    notify('success', 'HTML Downloaded', `Saved as ${filename}`);
  };

  return (
    <div className="bg-white border border-[#E6E1D6] rounded-xl overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-5 py-3 border-b border-[#E6E1D6] bg-[#F7F5F0]/60">
        <div className="flex items-center gap-2">
          <div className="inline-flex bg-white border border-[#E6E1D6] rounded-lg p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md ${
                tab === 'preview'
                  ? 'bg-[#141619] text-white'
                  : 'text-[#68645E] hover:text-[#141619]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setTab('source')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md ${
                tab === 'source'
                  ? 'bg-[#141619] text-white'
                  : 'text-[#68645E] hover:text-[#141619]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              HTML
            </button>
          </div>

          {tab === 'preview' && (
            <div className="inline-flex items-center bg-white border border-[#E6E1D6] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                title="Desktop 600px"
                className={`p-1.5 rounded-md ${
                  viewport === 'desktop'
                    ? 'bg-[#FBF6EC] text-[#141619]'
                    : 'text-[#68645E] hover:text-[#141619]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                title="Mobile 375px"
                className={`p-1.5 rounded-md ${
                  viewport === 'mobile'
                    ? 'bg-[#FBF6EC] text-[#141619]'
                    : 'text-[#68645E] hover:text-[#141619]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyRendered}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#141619] text-white hover:bg-[#2A2D32] active:scale-[0.98]"
          >
            {copiedType === 'rendered' ? (
              <Check className="w-3.5 h-3.5 text-[#B89352]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#B89352]" />
            )}
            {copiedType === 'rendered' ? 'Copied!' : 'Copy for Gmail'}
          </button>

          <button
            type="button"
            onClick={handleCopyRaw}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6] hover:border-[#B89352] hover:bg-[#FBF6EC]"
          >
            {copiedType === 'raw' ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Code2 className="w-3.5 h-3.5 text-[#68645E]" />
            )}
            {copiedType === 'raw' ? 'Copied HTML' : 'Copy Raw'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6] hover:border-[#B89352] hover:bg-[#FBF6EC]"
            title="Download .html file"
          >
            <Download className="w-3.5 h-3.5 text-[#68645E]" />
          </button>
        </div>
      </div>

      {tab === 'preview' ? (
        <div className="p-3 sm:p-6 bg-[#F7F5F0]/50 flex justify-center">
          <div
            className={`w-full bg-white border border-[#E6E1D6] rounded-xl p-3.5 sm:p-5 shadow-xs transition-all duration-300 ${
              viewport === 'mobile' ? 'max-w-[375px]' : 'max-w-[660px]'
            }`}
          >
            <div className="text-[11px] text-[#68645E] space-y-1 pb-3 mb-4 border-b border-[#E6E1D6]">
              <div>
                <span className="font-medium text-[#141619]">To:</span> {recipientHint}
              </div>
              <div>
                <span className="font-medium text-[#141619]">Subject:</span> {subjectHint}
              </div>
            </div>
            <p className="text-xs text-[#68645E] mb-4 leading-relaxed">
              Hi team, please find the updated deliverables attached for review.
            </p>
            <div
              className="overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      ) : (
        <div className="p-5 bg-[#141619] animate-fade-in">
          <pre className="text-[11px] leading-relaxed text-[#F7F5F0] font-mono overflow-x-auto max-h-96 whitespace-pre-wrap break-all">
            {html}
          </pre>
        </div>
      )}
    </div>
  );
}
