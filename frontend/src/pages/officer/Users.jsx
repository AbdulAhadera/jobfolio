/**
 * Users.jsx - Officer: all users with search + role filter, activate / deactivate.
 * A deactivated user cannot use the app (API returns 403). You cannot deactivate yourself.
 */
import { useState } from 'react';
import { TbUserCheck, TbUserOff, TbUsers } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { listUsers, setUserActive } from '../../services/userService.js';
import { formatDate } from '../../utils/date.js';
import { downloadCsv } from '../../utils/csv.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { filterClass } from '../../components/ui/FormField.jsx';

const ROLE_TONES = { Student: 'info', Employer: 'neutral', 'Placement Officer': 'warning' };

export default function Users() {
  const { user } = useApp();
  const run = useRun();
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useAsync(() => listUsers());
  const rows = (data || []).filter(
    (u) => (!role || u.role_name === role) && `${u.full_name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: 'full_name', header: 'User',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.full_name} size="sm" />
          <div className="leading-tight">
            <p className="font-bold">{r.full_name}{r.user_id === user.user_id && <span className="ml-1.5 text-xs font-medium text-muted">(you)</span>}</p>
            <p className="text-xs text-muted">{r.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role_name', header: 'Role', render: (r) => <Badge tone={ROLE_TONES[r.role_name]} dot={false}>{r.role_name}</Badge> },
    { key: 'created_at', header: 'Joined', render: (r) => <span className="tabular">{formatDate(r.created_at)}</span> },
    { key: 'is_active', header: 'Status', render: (r) => (r.is_active ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>) },
    {
      key: 'action', header: '', align: 'right',
      render: (r) => (
        <Button
          size="sm" variant={r.is_active ? 'danger' : 'soft'} icon={r.is_active ? TbUserOff : TbUserCheck}
          disabled={r.user_id === user.user_id}
          onClick={() => run(() => setUserActive(r.user_id, !r.is_active), `${r.full_name} ${r.is_active ? 'deactivated' : 'activated'}.`)}
        >
          {r.is_active ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  function exportCsv() {
    downloadCsv('users.csv', [
      { header: 'Name', value: (r) => r.full_name }, { header: 'Email', value: (r) => r.email },
      { header: 'Role', value: (r) => r.role_name }, { header: 'Active', value: (r) => r.is_active },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Users" subtitle="Deactivated users can still sign in but cannot use the app." />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search name or email" onRefresh={reload} onExport={exportCsv}>
        <select className={filterClass} aria-label="Role filter" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option>Student</option><option>Employer</option><option>Placement Officer</option>
        </select>
      </GridToolbar>
      <DataGrid columns={columns} rows={rows} rowKey="user_id" loading={loading} emptyIcon={TbUsers} emptyTitle="No users found" emptyHint="Try another search or role." />
    </div>
  );
}
