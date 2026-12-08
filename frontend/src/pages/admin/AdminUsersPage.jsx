import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import { adminService } from '../../services/adminService.js';
import { roleLabel } from '../../utils/roles.js';
import { formatDate } from '../../utils/format.js';

export default function AdminUsersPage() {
  const [filters, setFilters] = useState({ q: '', role: '' });
  const [query, setQuery] = useState({ q: '', role: '', page: 1 });
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    adminService
      .users(query)
      .then((data) => setState({ items: data.items, meta: data.meta, loading: false, error: null }))
      .catch((error) => setState({ items: [], meta: null, loading: false, error: error.message }));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  function handleSearch(event) {
    event.preventDefault();
    setQuery({ ...filters, page: 1 });
  }

  async function changeRole(user, role) {
    setBusyId(user.id);
    setNotice('');
    try {
      await adminService.updateUserRole(user.id, role);
      setNotice(`Peran ${user.name} diubah menjadi ${roleLabel(role)}.`);
      load();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Pengguna',
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.name}</strong>
          <span>{row.email}</span>
        </div>
      )
    },
    { key: 'role', label: 'Peran', render: (row) => <span className="pill pill--muted">{roleLabel(row.role)}</span> },
    { key: 'storeCount', label: 'Toko', render: (row) => row.storeCount ?? 0 },
    { key: 'jobCount', label: 'Lowongan', render: (row) => row.jobCount ?? 0 },
    { key: 'createdAt', label: 'Terdaftar', render: (row) => formatDate(row.createdAt) },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) =>
        row.role === 'ADMIN' ? (
          <span className="muted-text">—</span>
        ) : (
          <div className="action-row">
            {row.role !== 'SELLER' && (
              <button
                type="button"
                className="btn-app btn-app--ghost btn-app--sm"
                disabled={busyId === row.id}
                onClick={() => changeRole(row, 'SELLER')}
              >
                Jadikan Penjual
              </button>
            )}
            {row.role !== 'BUYER' && (
              <button
                type="button"
                className="btn-app btn-app--ghost btn-app--sm"
                disabled={busyId === row.id}
                onClick={() => changeRole(row, 'BUYER')}
              >
                Jadikan Pembeli
              </button>
            )}
          </div>
        )
    }
  ];

  return (
    <>
      <PageHeader
        eyebrow="Manajemen pengguna"
        title="Pengguna platform"
        description="Ubah peran akun antara Pembeli dan Penjual. Akun admin tidak dapat diubah dari sini."
      />

      <form className="toolbar" onSubmit={handleSearch}>
        <div className="filter-search">
          <i className="bi bi-search" />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => setFilters((prev) => ({ ...prev, q: event.target.value }))}
            placeholder="Cari nama atau email..."
            aria-label="Cari pengguna"
          />
        </div>
        <select
          value={filters.role}
          onChange={(event) => setFilters((prev) => ({ ...prev, role: event.target.value }))}
          aria-label="Filter peran"
        >
          <option value="">Semua peran</option>
          <option value="ADMIN">Admin</option>
          <option value="SELLER">Penjual</option>
          <option value="BUYER">Pembeli</option>
        </select>
        <button type="submit" className="btn-app btn-app--primary">
          Terapkan
        </button>
      </form>

      {notice && <div className="form-note">{notice}</div>}
      {state.error && (
        <div className="form-alert" role="alert">
          {state.error}
        </div>
      )}

      {state.loading ? (
        <div className="page-loading">
          <span className="spinner-border" role="status" aria-hidden="true" />
          <span>Memuat pengguna...</span>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={state.items}
            emptyTitle="Belum ada pengguna"
            emptyDescription="Pengguna yang mendaftar akan muncul di sini."
          />
          <Pagination meta={state.meta} onPage={(page) => setQuery((prev) => ({ ...prev, page }))} />
        </>
      )}
    </>
  );
}
