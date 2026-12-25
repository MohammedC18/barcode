import { useState } from 'react';
import Papa from 'papaparse';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload, X } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { Employee } from '../../types/portal';

interface ImportCsvModalProps {
  open: boolean;
  onClose: () => void;
}

const SAMPLE_CSV = `profileId,fullName,email,designation,phone,location
PID-10416,Vikram Malhotra,vikram.malhotra@barcodeentertainment.com,Senior Brand Strategist,+91 98201 10416,Mumbai India
PID-10417,Diya Nair,diya.nair@barcodeentertainment.com,Creator Partnerships Lead,+91 98201 10417,Bengaluru India`;

export function ImportCsvModal({ open, onClose }: ImportCsvModalProps) {
  const { importEmployees, notify } = usePortal();
  const [csvText, setCsvText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  if (!open) return null;

  const processCsvString = (raw: string) => {
    setErrorMsg(null);
    setResultMsg(null);

    const trimmed = raw.trim();
    if (!trimmed) {
      setErrorMsg('Please upload a CSV file or paste CSV rows first.');
      return;
    }

    const parsed = Papa.parse<Record<string, string>>(trimmed, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/[\s_-]+/g, ''),
    });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      setErrorMsg(`CSV parse error: ${parsed.errors[0].message}`);
      return;
    }

    const mapped: Array<Partial<Employee>> = parsed.data.map((row) => ({
      profileId: row.profileid || row.pid || row.id || '',
      fullName: row.fullname || row.name || row.employeename || '',
      email: row.email || row.workemail || '',
      designation: row.designation || row.title || row.role || '',
      phone: row.phone || row.mobile || '',
      location: row.location || row.city || '',
      website: row.website || '',
      headshotUrl: row.headshoturl || row.photo || '',
    }));

    if (mapped.length === 0) {
      setErrorMsg('No valid rows found. Ensure headers include profileId, fullName, and email.');
      return;
    }

    const { added, skipped } = importEmployees(mapped);
    if (added === 0 && skipped > 0) {
      setErrorMsg(
        `No new records imported (${skipped} row${skipped === 1 ? '' : 's'} skipped due to duplicate Profile ID or missing required fields).`
      );
      return;
    }

    const summary = `Imported ${added} profile${added === 1 ? '' : 's'}${skipped > 0 ? `, skipped ${skipped} duplicate/invalid` : ''}.`;
    setResultMsg(summary);
    notify('success', 'CSV Import Complete', summary);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setCsvText(text);
      setErrorMsg(null);
      setResultMsg(null);
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read the selected CSV file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-[1px] p-0 sm:p-4 animate-fade-in">
      <div
        className="w-full max-w-xl max-h-[92vh] flex flex-col bg-white border border-[#E6E1D6] rounded-t-2xl sm:rounded-xl shadow-xl animate-scale-in overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E1D6]">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#B89352]" />
            <h3 className="text-sm font-semibold text-[#141619]">
              Import Profile IDs (CSV)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#68645E] hover:text-[#141619] p-1 rounded"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7F5F0] border border-[#E6E1D6] rounded p-3">
            <div className="text-xs text-[#68645E]">
              Required columns: <code className="text-[#141619] font-mono">profileId, fullName, email</code>
            </div>
            <button
              type="button"
              onClick={() => {
                setCsvText(SAMPLE_CSV);
                setErrorMsg(null);
                setResultMsg(null);
              }}
              className="text-xs font-medium text-[#B89352] hover:underline"
            >
              Insert Sample CSV
            </button>
          </div>

          <div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#141619] bg-white border border-[#E6E1D6] rounded cursor-pointer hover:bg-[#F7F5F0] transition-colors">
              <Upload className="w-3.5 h-3.5 text-[#B89352]" />
              Upload .csv File
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1.5">
              Or Paste CSV Text
            </label>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="profileId,fullName,email,designation,phone,location"
              className="w-full text-xs font-mono p-3 rounded border border-[#E6E1D6] bg-white text-[#141619] focus:outline-none focus:border-[#B89352]"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {resultMsg && (
            <div className="flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-3">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{resultMsg}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:gap-2.5 px-4 sm:px-5 py-3.5 bg-[#F7F5F0] border-t border-[#E6E1D6]">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-medium text-[#141619] bg-white border border-[#E6E1D6] rounded-lg hover:bg-[#F7F5F0]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => processCsvString(csvText)}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-xs font-medium bg-[#141619] text-white rounded-lg hover:bg-[#2A2D32]"
          >
            Parse & Import
          </button>
        </div>
      </div>
    </div>
  );
}
