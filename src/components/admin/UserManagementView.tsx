import { useMemo, useState } from 'react';
import { Check, UserCheck, UserPlus, X } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';
import type { UserAccountStatus, UserRole } from '../../types/portal';
import { StatusBadge } from '../ui/StatusBadge';

type UserFilter = 'All' | UserAccountStatus;

export function UserManagementView() {
  const {
    users,
    approvePendingUser,
    updateUserRole,
    updateUserQuota,
    addPortalUser,
    notify,
  } = usePortal();

  const [filter, setFilter] = useState<UserFilter>('All');
  const [addOpen, setAddOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPid, setNewPid] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('User');
  const [newQuota, setNewQuota] = useState(10);

  const filteredUsers = useMemo(() => {
    if (filter === 'All') return users;
    return users.filter((u) => u.status === filter);
  }, [users, filter]);

  const pendingCount = users.filter((u) => u.status === 'Pending').length;
  const activeCount = users.filter((u) => u.status === 'Active').length;

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPid.trim()) {
      notify('error', 'Missing Fields', 'Name, Email, and Profile ID are required.');
      return;
    }
    addPortalUser({
      name: newName.trim(),
      email: newEmail.trim(),
      profileId: newPid.trim().toUpperCase(),
      role: newRole,
      status: 'Active',
      dailyQuota: Math.max(1, Number(newQuota) || 10),
    });
    setNewName('');
    setNewEmail('');
    setNewPid('');
    setNewRole('User');
    setNewQuota(10);
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#141619]">
            User Management
          </h2>
          <p className="text-xs text-[#68645E]">
            Manage portal access, approve pending logins, assign roles, and set daily quotas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32] transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#B89352]" />
          Add User
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {(['All', 'Active', 'Pending'] as UserFilter[]).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setFilter(opt)}
            className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
              filter === opt
                ? 'bg-[#141619] text-white border-[#141619]'
                : 'bg-white text-[#68645E] border-[#E6E1D6] hover:text-[#141619]'
            }`}
          >
            {opt} (
            {opt === 'All'
              ? users.length
              : opt === 'Active'
                ? activeCount
                : pendingCount}
            )
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E6E1D6] rounded-md overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center">
            <UserCheck className="w-7 h-7 text-[#68645E] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#141619]">
              No {filter.toLowerCase()} users
            </p>
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-[#E6E1D6]">
              {filteredUsers.map((user) => (
                <div key={user.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141619] truncate">
                        {user.name}
                      </div>
                      <div className="text-xs text-[#68645E] truncate">{user.email}</div>
                    </div>
                    <StatusBadge status={user.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#68645E] mb-1">
                        Role
                      </label>
                      <select
                        value={user.role}
                        onChange={(e) =>
                          updateUserRole(user.id, e.target.value as UserRole)
                        }
                        className="w-full text-xs bg-white border border-[#E6E1D6] rounded-lg px-2.5 py-1.5 text-[#141619]"
                      >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="User">User</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#68645E] mb-1">
                        Daily Quota
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={user.dailyQuota}
                        onChange={(e) =>
                          updateUserQuota(user.id, Number(e.target.value))
                        }
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#E6E1D6] bg-white text-[#141619]"
                      />
                    </div>
                  </div>
                  {user.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => approvePendingUser(user.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#FBF6EC] text-[#141619] border border-[#B89352]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve Login
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0]/70 border-b border-[#E6E1D6] text-[11px] font-semibold uppercase tracking-wider text-[#68645E]">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Profile ID</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Daily Quota</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E1D6] text-xs">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-[#FBF6EC]/40">
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#141619]">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-[#68645E]">
                          {user.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block font-mono text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#E6E1D6] text-[#141619]">
                          {user.profileId}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            updateUserRole(user.id, e.target.value as UserRole)
                          }
                          className="text-xs bg-white border border-[#E6E1D6] rounded-lg px-2.5 py-1.5 text-[#141619] focus:outline-none focus:border-[#B89352]"
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Admin">Admin</option>
                          <option value="User">User</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={user.dailyQuota}
                          onChange={(e) =>
                            updateUserQuota(user.id, Number(e.target.value))
                          }
                          className="w-20 text-xs px-2.5 py-1.5 rounded-lg border border-[#E6E1D6] bg-white text-[#141619] focus:outline-none focus:border-[#B89352]"
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {user.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => approvePendingUser(user.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#FBF6EC] text-[#141619] border border-[#B89352] hover:bg-[#B89352] hover:text-white transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve Login
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#68645E]">
                            Verified
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add User Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-[1px] p-0 sm:p-4 animate-fade-in">
          <form
            onSubmit={handleAddUser}
            className="w-full max-w-md max-h-[92vh] flex flex-col bg-white border border-[#E6E1D6] rounded-t-2xl sm:rounded-xl shadow-xl overflow-hidden animate-scale-in"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E1D6]">
              <h3 className="text-sm font-semibold text-[#141619]">
                Add Portal User
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="text-[#68645E] hover:text-[#141619] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#141619] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Neha Rao"
                  className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141619] mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="neha.rao@barcodeentertainment.com"
                  className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#141619] mb-1">
                    Profile ID
                  </label>
                  <input
                    type="text"
                    required
                    value={newPid}
                    onChange={(e) => setNewPid(e.target.value)}
                    placeholder="PID-10408"
                    className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141619] mb-1">
                    Daily Quota
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={newQuota}
                    onChange={(e) => setNewQuota(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] focus:outline-none focus:border-[#B89352]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141619] mb-1">
                  Portal Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full text-xs px-3 py-2 rounded border border-[#E6E1D6] bg-white focus:outline-none focus:border-[#B89352]"
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 bg-[#F7F5F0] border-t border-[#E6E1D6] rounded-b-md">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="px-3.5 py-2 text-xs font-medium bg-white text-[#141619] border border-[#E6E1D6] rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#141619] text-white rounded hover:bg-[#2A2D32]"
              >
                Create User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
