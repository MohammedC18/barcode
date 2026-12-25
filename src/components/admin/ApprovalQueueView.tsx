import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  History,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { SignatureRequest } from '../../types/portal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';

type QueueTab = 'pending' | 'processed' | 'logs';

export function ApprovalQueueView() {
  const {
    requests,
    deploymentLogs,
    activeRole,
    can,
    approveAndDeployRequest,
    rejectRequest,
  } = usePortal();

  const [tab, setTab] = useState<QueueTab>('pending');
  const [previewReq, setPreviewReq] = useState<SignatureRequest | null>(null);
  const [confirmApproveId, setConfirmApproveId] = useState<string | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === 'Pending'),
    [requests]
  );

  const processedRequests = useMemo(
    () => requests.filter((r) => r.status !== 'Pending'),
    [requests]
  );

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const handleConfirmApprove = () => {
    if (!confirmApproveId) return;
    approveAndDeployRequest(confirmApproveId);
    setConfirmApproveId(null);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTargetId) return;
    rejectRequest(rejectTargetId, rejectReason.trim() || undefined);
    setRejectTargetId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#141619]">
            Approval Queue & Deployment Governance
          </h2>
          <p className="text-xs text-[#68645E]">
            Approval status is tracked separately from simulated Gmail deployment logs.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white border border-[#E6E1D6] rounded-lg p-1 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setTab('pending')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap tabular-nums ${
              tab === 'pending'
                ? 'bg-[#141619] text-white'
                : 'text-[#68645E] hover:text-[#141619]'
            }`}
          >
            Pending ({pendingRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('processed')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap tabular-nums ${
              tab === 'processed'
                ? 'bg-[#141619] text-white'
                : 'text-[#68645E] hover:text-[#141619]'
            }`}
          >
            Processed ({processedRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('logs')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap tabular-nums ${
              tab === 'logs'
                ? 'bg-[#141619] text-white'
                : 'text-[#68645E] hover:text-[#141619]'
            }`}
          >
            Logs ({deploymentLogs.length})
          </button>
        </div>
      </div>

      {!can('request:approve') && tab === 'pending' && (
        <div className="flex items-center gap-2.5 bg-[#FBF6EC] border border-[#E8D8B8] rounded-md px-4 py-3 text-xs text-[#141619]">
          <ShieldAlert className="w-4 h-4 text-[#B89352] shrink-0" />
          <span>
            Viewing as <strong>{activeRole}</strong>. You can preview and reject requests;{' '}
            <strong>Approve & Deploy</strong> requires <strong>Super Admin</strong>.
          </span>
        </div>
      )}

      {tab === 'pending' && (
        <div className="bg-white border border-[#E6E1D6] rounded-md overflow-hidden">
          {pendingRequests.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardCheck className="w-8 h-8 text-emerald-700 mx-auto mb-2" />
              <p className="text-sm font-medium text-[#141619]">
                Approval Queue is Clear
              </p>
              <p className="text-xs text-[#68645E] mt-1">
                No pending signature requests awaiting review.
              </p>
            </div>
          ) : (
            <>
              <div className="lg:hidden divide-y divide-[#E6E1D6]">
                {pendingRequests.map((req) => (
                  <div key={req.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141619] truncate">
                          {req.employeeName}
                        </div>
                        <div className="text-xs text-[#68645E] truncate">{req.email}</div>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#68645E]">
                      <span className="font-mono px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6] text-[#141619]">
                        {req.profileId}
                      </span>
                      <span>{req.templateName} v{req.templateVersion}</span>
                      <span>· {formatDate(req.submittedAt)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewReq(req)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        disabled={!can('request:approve')}
                        onClick={() => setConfirmApproveId(req.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg ${
                          can('request:approve')
                            ? 'bg-[#141619] text-white'
                            : 'bg-[#F7F5F0] text-[#68645E] border border-[#E6E1D6] opacity-65'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B89352]" />
                        Approve
                      </button>
                      {can('request:reject') && (
                        <button
                          type="button"
                          onClick={() => setRejectTargetId(req.id)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-white text-rose-700 border border-rose-200"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                      <th className="py-3 px-4">Employee</th>
                      <th className="py-3 px-4">Profile ID</th>
                      <th className="py-3 px-4">Template</th>
                      <th className="py-3 px-4">Submitted</th>
                      <th className="py-3 px-4">Approval Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E1D6] text-xs">
                    {pendingRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-[#FBF6EC]/40">
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#141619]">
                            {req.employeeName}
                          </div>
                          <div className="text-[11px] text-[#68645E]">
                            {req.email}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6]">
                            {req.profileId}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#141619]">
                          {req.templateName}{' '}
                          <span className="font-mono text-[11px] text-[#68645E]">
                            v{req.templateVersion}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#68645E] tabular-nums">
                          {formatDate(req.submittedAt)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewReq(req)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white text-[#141619] border border-[#E6E1D6] hover:bg-[#F7F5F0]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Preview
                            </button>

                            <button
                              type="button"
                              disabled={!can('request:approve')}
                              onClick={() => setConfirmApproveId(req.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                can('request:approve')
                                  ? 'bg-[#141619] text-white hover:bg-[#2A2D32]'
                                  : 'bg-[#F7F5F0] text-[#68645E] border border-[#E6E1D6] cursor-not-allowed opacity-65'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#B89352]" />
                              Approve & Deploy
                            </button>

                            {can('request:reject') && (
                              <button
                                type="button"
                                onClick={() => setRejectTargetId(req.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white text-rose-700 border border-rose-200 hover:bg-rose-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'processed' && (
        <div className="bg-white border border-[#E6E1D6] rounded-md overflow-hidden">
          {processedRequests.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#141619]">
                No Processed Requests
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                    <th className="py-3 px-4">Request ID</th>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Template</th>
                    <th className="py-3 px-4">Reviewed By</th>
                    <th className="py-3 px-4">Approval Status</th>
                    <th className="py-3 px-4">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E1D6] text-xs">
                  {processedRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        {req.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#141619]">
                        {req.employeeName} ({req.profileId})
                      </td>
                      <td className="py-3 px-4 text-[#68645E]">
                        {req.templateName} v{req.templateVersion}
                      </td>
                      <td className="py-3 px-4 text-[#68645E]">
                        {req.reviewedBy || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-3 px-4 text-[#68645E]">
                        {req.rejectionReason || 'Approved for deployment'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'logs' && (
        <div className="bg-white border border-[#E6E1D6] rounded-md overflow-hidden">
          {deploymentLogs.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#141619]">
                No Deployment Logs
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                    <th className="py-3 px-4">Log ID</th>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Template</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4">Deployment Status</th>
                    <th className="py-3 px-4">Triggered By</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E1D6] text-xs">
                  {deploymentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        {log.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#141619]">
                        {log.employeeName} ({log.profileId})
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#68645E]">
                        {log.templateId} v{log.templateVersion}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 text-[11px] rounded bg-[#FBF6EC] text-[#8A6B32] border border-[#E8D8B8]">
                          {log.mode} (DEMO)
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          {log.deploymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#68645E]">
                        {log.deployedBy}
                      </td>
                      <td className="py-3 px-4 text-[#68645E] tabular-nums">
                        {formatDate(log.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {previewReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-2xl bg-white border border-[#E6E1D6] rounded-md shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E1D6]">
              <div>
                <h3 className="text-sm font-semibold text-[#141619]">
                  Submitted Signature — {previewReq.employeeName}
                </h3>
                <p className="text-xs text-[#68645E]">
                  {previewReq.profileId} · {previewReq.templateName} v{previewReq.templateVersion}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReq(null)}
                className="text-[#68645E] hover:text-[#141619] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 bg-[#F7F5F0] overflow-x-auto">
              <div
                dangerouslySetInnerHTML={{ __html: previewReq.generatedHtml }}
              />
            </div>
            <div className="flex justify-end px-5 py-3 bg-white border-t border-[#E6E1D6]">
              <button
                type="button"
                onClick={() => setPreviewReq(null)}
                className="px-3.5 py-1.5 text-xs font-medium bg-[#141619] text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmApproveId)}
        title="Approve & Deploy Signature (DEMO)"
        description="Approves the request, updates the employee's directory status to Compliant, and records a simulated deployment log entry."
        confirmLabel="Approve & Deploy"
        onConfirm={handleConfirmApprove}
        onCancel={() => setConfirmApproveId(null)}
      />

      {rejectTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md bg-white border border-[#E6E1D6] rounded-md shadow-lg"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E1D6]">
              <h3 className="text-sm font-semibold text-[#141619]">
                Reject Signature Request
              </h3>
              <button
                type="button"
                onClick={() => setRejectTargetId(null)}
                className="text-[#68645E] hover:text-[#141619] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <label className="block text-xs font-medium text-[#141619]">
                Rejection Note (Optional)
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g., Please verify your official Barcode designation."
                className="w-full text-xs p-3 rounded border border-[#E6E1D6]"
              />
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 bg-[#F7F5F0] border-t border-[#E6E1D6] rounded-b-md">
              <button
                type="button"
                onClick={() => setRejectTargetId(null)}
                className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E6E1D6] rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-medium bg-rose-700 text-white rounded hover:bg-rose-800"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
