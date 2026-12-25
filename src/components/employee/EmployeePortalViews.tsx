import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSignature,
  Save,
  Send,
  UserCog,
} from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import { renderTemplateForEmployee } from '../../utils/signatureEngine';
import { SignaturePreviewCard } from '../ui/SignaturePreviewCard';
import { StatusBadge } from '../ui/StatusBadge';

export function EmployeePortalViews() {
  const {
    employees,
    templates,
    companySettings,
    deploymentLogs,
    activeEmployeeId,
    setActiveEmployeeId,
    employeeView,
    setEmployeeView,
    requests,
    updateEmployeeProfile,
    submitSignatureRequest,
    notify,
  } = usePortal();

  const employee = useMemo(
    () =>
      employees.find((e) => e.profileId === activeEmployeeId) || employees[0],
    [employees, activeEmployeeId]
  );

  const assignedTemplate = useMemo(
    () =>
      templates.find((t) => t.id === employee.assignedTemplateId) ||
      templates[0],
    [templates, employee.assignedTemplateId]
  );

  const assignedVersion = useMemo(
    () =>
      assignedTemplate.versions.find(
        (v) => v.version === assignedTemplate.currentVersion
      ) || assignedTemplate.versions[assignedTemplate.versions.length - 1],
    [assignedTemplate]
  );

  const [fullName, setFullName] = useState(employee.fullName);
  const [designation, setDesignation] = useState(employee.designation);
  const [phone, setPhone] = useState(employee.phone);
  const [website, setWebsite] = useState(employee.website);
  const [location, setLocation] = useState(employee.location);
  const [headshotUrl, setHeadshotUrl] = useState(employee.headshotUrl);

  useEffect(() => {
    setFullName(employee.fullName);
    setDesignation(employee.designation);
    setPhone(employee.phone);
    setWebsite(employee.website || companySettings.defaultWebsite);
    setLocation(employee.location);
    setHeadshotUrl(employee.headshotUrl);
  }, [employee, companySettings.defaultWebsite]);

  const myRequests = useMemo(
    () => requests.filter((r) => r.profileId === employee.profileId),
    [requests, employee.profileId]
  );

  const myDeployments = useMemo(
    () => deploymentLogs.filter((d) => d.profileId === employee.profileId),
    [deploymentLogs, employee.profileId]
  );

  const pendingRequest = myRequests.find((r) => r.status === 'Pending');

  const liveGeneratedHtml = useMemo(
    () =>
      renderTemplateForEmployee(
        assignedVersion.htmlContent,
        {
          profileId: employee.profileId,
          fullName,
          designation,
          phone,
          email: employee.email,
          website,
          location,
          headshotUrl,
        },
        companySettings,
        assignedVersion.visualConfig
      ),
    [
      assignedVersion,
      employee.profileId,
      employee.email,
      fullName,
      designation,
      phone,
      website,
      location,
      headshotUrl,
      companySettings,
    ]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployeeProfile(employee.profileId, {
      fullName: fullName.trim(),
      designation: designation.trim(),
      phone: phone.trim(),
      website: website.trim(),
      location: location.trim(),
      headshotUrl: headshotUrl.trim(),
    });
    notify(
      'success',
      'Profile Updated',
      'Saved locally. Preview and submit your signature in My Signature.'
    );
  };

  const handleSubmitForApproval = () => {
    updateEmployeeProfile(employee.profileId, {
      fullName: fullName.trim(),
      designation: designation.trim(),
      phone: phone.trim(),
      website: website.trim(),
      location: location.trim(),
      headshotUrl: headshotUrl.trim(),
    });
    submitSignatureRequest({
      profileId: employee.profileId,
      employeeName: fullName.trim(),
      email: employee.email,
      designation: designation.trim(),
      phone: phone.trim(),
      website: website.trim() || companySettings.defaultWebsite,
      location: location.trim(),
      headshotUrl: headshotUrl.trim(),
      templateId: assignedTemplate.id,
      templateName: assignedTemplate.name,
      templateVersion: assignedTemplate.currentVersion,
      generatedHtml: liveGeneratedHtml,
    });
  };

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E6E1D6] rounded-xl px-4 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 text-xs">
          <span className="font-medium text-[#68645E]">Acting as Employee:</span>
          <select
            value={employee.profileId}
            onChange={(e) => setActiveEmployeeId(e.target.value)}
            className="w-full sm:w-auto text-xs font-medium text-[#141619] bg-[#F7F5F0] border border-[#E6E1D6] rounded-lg px-2.5 py-1.5"
          >
            {employees.map((emp) => (
              <option key={emp.profileId} value={emp.profileId}>
                {emp.fullName} ({emp.profileId})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 text-xs">
          <span className="text-[#68645E]">
            Template:{' '}
            <strong className="text-[#141619]">
              {assignedTemplate.name} (v{assignedTemplate.currentVersion})
            </strong>
          </span>
          <StatusBadge status={employee.status} />
        </div>
      </div>

      {employeeView === 'my-dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E6E1D6] rounded-md p-4">
              <span className="text-xs font-medium text-[#68645E]">
                My Profile ID
              </span>
              <div className="mt-2 text-xl font-bold font-mono text-[#141619]">
                {employee.profileId}
              </div>
              <p className="mt-1 text-[11px] text-[#68645E]">{employee.email}</p>
            </div>

            <div className="bg-white border border-[#E6E1D6] rounded-md p-4">
              <span className="text-xs font-medium text-[#68645E]">
                Compliance Status
              </span>
              <div className="mt-2.5">
                <StatusBadge status={employee.status} />
              </div>
              <p className="mt-2 text-[11px] text-[#68645E]">
                Template: {assignedTemplate.name} v{assignedTemplate.currentVersion}
              </p>
            </div>

            <div className="bg-white border border-[#E6E1D6] rounded-md p-4">
              <span className="text-xs font-medium text-[#68645E]">
                Requests & Deployments
              </span>
              <div className="mt-2 text-xl font-bold text-[#141619] tabular-nums">
                {myRequests.length}
              </div>
              <p className="mt-1 text-[11px] text-[#68645E]">
                {pendingRequest
                  ? `1 pending (${pendingRequest.id})`
                  : `${myDeployments.length} deployment log(s)`}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E6E1D6] rounded-md p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#141619]">
                  Currently Approved Signature
                </h3>
                <p className="text-xs text-[#68645E]">
                  Active signature on file for your Barcode Entertainment account.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEmployeeView('my-profile')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded hover:bg-[#F7F5F0]"
                >
                  <UserCog className="w-3.5 h-3.5 text-[#B89352]" />
                  Edit My Profile
                </button>
                <button
                  type="button"
                  onClick={() => setEmployeeView('my-signature')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32]"
                >
                  Preview & Submit
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {employee.approvedHtml ? (
              <div
                className="p-4 bg-[#F7F5F0] border border-[#E6E1D6] rounded overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: employee.approvedHtml }}
              />
            ) : (
              <div className="p-8 text-center bg-[#F7F5F0] border border-[#E6E1D6] rounded">
                <FileSignature className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
                <p className="text-xs font-medium text-[#141619]">
                  No Approved Signature Yet
                </p>
                <p className="text-[11px] text-[#68645E] mt-1">
                  Visit My Signature to preview and submit your signature for approval.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {employeeView === 'my-profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E6E1D6] rounded-md p-6 max-w-2xl space-y-4"
        >
          <div className="border-b border-[#E6E1D6] pb-3">
            <h3 className="text-sm font-semibold text-[#141619]">
              My Profile Information
            </h3>
            <p className="text-xs text-[#68645E] mt-0.5">
              Update permitted personal details. Profile ID and work email are managed by administration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#68645E] mb-1">
                Profile ID (Read-only)
              </label>
              <input
                type="text"
                readOnly
                value={employee.profileId}
                className="w-full text-xs font-mono px-3 py-2 rounded border border-[#E6E1D6] bg-[#F7F5F0] text-[#68645E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#68645E] mb-1">
                Work Email (Read-only)
              </label>
              <input
                type="email"
                readOnly
                value={employee.email}
                className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] bg-[#F7F5F0] text-[#68645E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141619] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141619] mb-1">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141619] mb-1">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141619] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1">
              Website
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141619] mb-1">
              Profile Photo URL
            </label>
            <input
              type="url"
              value={headshotUrl}
              onChange={(e) => setHeadshotUrl(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6]"
            />
          </div>

          <div className="pt-3 border-t border-[#E6E1D6] flex items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32]"
            >
              <Save className="w-3.5 h-3.5 text-[#B89352]" />
              Save Profile Changes
            </button>
            <button
              type="button"
              onClick={() => setEmployeeView('my-signature')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#B89352] hover:underline"
            >
              Go to My Signature
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {employeeView === 'my-signature' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6E1D6] rounded-md p-4">
            <div>
              <h3 className="text-sm font-semibold text-[#141619]">
                My Assigned Signature Preview
              </h3>
              <p className="text-xs text-[#68645E]">
                Using <strong>{assignedTemplate.name}</strong> (v{assignedTemplate.currentVersion})
              </p>
            </div>
            <button
              type="button"
              onClick={handleSubmitForApproval}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32]"
            >
              <Send className="w-3.5 h-3.5 text-[#B89352]" />
              Submit Changes for Approval
            </button>
          </div>

          <SignaturePreviewCard
            html={liveGeneratedHtml}
            filename={`${employee.profileId}-signature.html`}
            recipientHint="brand.partner@clientcompany.com"
            subjectHint={`${fullName} — Barcode Entertainment`}
          />
        </div>
      )}

      {employeeView === 'my-requests' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E6E1D6] rounded-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6E1D6]">
              <h3 className="text-sm font-semibold text-[#141619]">
                My Signature Requests (Approval Status)
              </h3>
              <p className="text-xs text-[#68645E] mt-0.5">
                Track pending, approved, and rejected submissions.
              </p>
            </div>

            {myRequests.length === 0 ? (
              <div className="p-10 text-center">
                <Clock className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#141619]">
                  No Requests Submitted Yet
                </p>
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-[#E6E1D6]">
                  {myRequests.map((req) => {
                    const dep = myDeployments.find((d) => d.requestId === req.id);
                    return (
                      <div key={req.id} className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-medium text-[#141619]">
                            {req.id}
                          </span>
                          <StatusBadge status={req.status} />
                        </div>
                        <div className="text-xs text-[#141619]">
                          {req.templateName} v{req.templateVersion}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#68645E]">
                          <span>Submitted {formatDate(req.submittedAt)}</span>
                          <span>
                            {dep ? (
                              <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {dep.deploymentStatus}
                              </span>
                            ) : req.status === 'Approved' ? (
                              'Deployed'
                            ) : (
                              'Not deployed'
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68645E]">
                        <th className="py-3 px-4">Request ID</th>
                        <th className="py-3 px-4">Template</th>
                        <th className="py-3 px-4">Submitted</th>
                        <th className="py-3 px-4">Approval Status</th>
                        <th className="py-3 px-4">Deployment Status</th>
                        <th className="py-3 px-4">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E1D6] text-xs">
                      {myRequests.map((req) => {
                        const dep = myDeployments.find(
                          (d) => d.requestId === req.id
                        );
                        return (
                          <tr key={req.id}>
                            <td className="py-3 px-4 font-mono text-[11px]">
                              {req.id}
                            </td>
                            <td className="py-3 px-4 text-[#141619]">
                              {req.templateName} v{req.templateVersion}
                            </td>
                            <td className="py-3 px-4 text-[#68645E] tabular-nums">
                              {formatDate(req.submittedAt)}
                            </td>
                            <td className="py-3 px-4">
                              <StatusBadge status={req.status} />
                            </td>
                            <td className="py-3 px-4 text-[#68645E]">
                              {dep ? (
                                <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {dep.deploymentStatus} (DEMO)
                                </span>
                              ) : req.status === 'Approved' ? (
                                'Deployed'
                              ) : (
                                'Not deployed'
                              )}
                            </td>
                            <td className="py-3 px-4 text-[#68645E]">
                              {req.status === 'Pending'
                                ? 'Awaiting Super Admin approval'
                                : req.status === 'Approved'
                                  ? `Approved by ${req.reviewedBy || 'Super Admin'}`
                                  : req.rejectionReason || 'Rejected — revise and resubmit'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
