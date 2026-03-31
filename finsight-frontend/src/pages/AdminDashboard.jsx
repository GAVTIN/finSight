import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useGetStatsQuery,
  useGetAllUsersQuery,
  useDeleteUserMutation,
  useUpdateUserRoleMutation,
} from '../features/admin/adminApi';
import { LoadingSpinner, EmptyState, PageHeader } from '../components/ui/index';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, sub, color = 'bg-gray-50' }) => (
  <div className={`${color} rounded-xl p-4`}>
    <p className="text-xs text-gray-400 mb-1">{label}</p>
    <p className="text-2xl font-semibold text-gray-900">{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

const RoleBadge = ({ role }) => (
  <span className={`text-xs font-medium px-2 py-0.5 rounded-full
    ${role === 'admin'
      ? 'bg-purple-100 text-purple-700'
      : 'bg-gray-100 text-gray-600'}`}>
    {role}
  </span>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: statsData, isLoading: statsLoading } = useGetStatsQuery();
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const [updateRole] = useUpdateUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();

  const stats = statsData?.data || {};
  const users = (usersData?.data || []).filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await updateRole({ userId: user._id, role: newRole }).unwrap();
      toast.success(`${user.name} is now ${newRole}`);
    } catch (err) {
      toast.error(err.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name} and all their data? This cannot be undone.`)) return;
    try {
      await deleteUser(user._id).unwrap();
      toast.success(`${user.name} deleted`);
    } catch (err) {
      toast.error(err.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Admin dashboard"
        subtitle="Platform overview and user management"
      />

      {/* Stats */}
      {statsLoading ? (
        <LoadingSpinner text="Loading stats..." />
      ) : (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Total users"
            value={stats.totalUsers || 0}
            sub={`${stats.adminCount || 0} admin · ${stats.regularUsers || 0} regular`}
            color="bg-blue-50"
          />
          <StatCard
            label="Portfolios"
            value={stats.totalPortfolios || 0}
            sub="Across all users"
            color="bg-green-50"
          />
          <StatCard
            label="Total alerts"
            value={stats.totalAlerts || 0}
            sub={`${stats.activeAlerts || 0} active`}
            color="bg-yellow-50"
          />
          <StatCard
            label="Inactive alerts"
            value={(stats.totalAlerts || 0) - (stats.activeAlerts || 0)}
            sub="Paused rules"
            color="bg-gray-50"
          />
        </div>
      )}

      {/* Users table */}
      <div className="card p-0 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3
          border-b border-gray-100">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
            All users ({users.length})
          </p>
          <input
            className="input w-56 text-xs py-1.5"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {usersLoading ? (
          <LoadingSpinner />
        ) : users.length === 0 ? (
          <div className="p-8">
            <EmptyState icon="👥" title="No users found" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">User</th>
                <th className="table-th">Role</th>
                <th className="table-th">Alerts enabled</th>
                <th className="table-th">Joined</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user._id}
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/admin/users/${user._id}`)}
                >
                  <td className="table-td">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center
                        text-xs font-semibold flex-shrink-0
                        ${user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'}`}>
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="table-td">
                    <span className={user.alertsEnabled ? 'badge-up' : 'badge-neutral'}>
                      {user.alertsEnabled ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="table-td text-gray-400 text-xs">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="table-td" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRoleToggle(user)}
                        className="text-xs text-purple-600 hover:text-purple-800
                          transition-colors font-medium">
                        {user.role === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      <span className="text-gray-200">|</span>
                      <button
                        onClick={() => handleDelete(user)}
                        className="text-xs text-red-400 hover:text-red-600 transition-colors">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
