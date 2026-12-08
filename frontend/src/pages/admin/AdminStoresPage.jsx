import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { adminService } from '../../services/adminService.js';
import { storeStatusLabel } from '../../utils/format.js';

const NEXT_STATUS = {
  PENDING: [
    { status: 'ACTIVE', label: 'Aktifkan' },
    { status: 'SUSPENDED', label: 'Tangguhkan' }
  ],
  ACTIVE: [{ status: 'SUSPENDED', label: 'Tangguhkan' }],
  SUSPENDED: [
    { status: 'ACTIVE', label: 'Aktifkan kembali' },
    { status: 'CLOSED', label: 'Tutup' }
  ],
  CLOSED: [{ status: 'ACTIVE', label: 'Aktifkan kembali' }]
};

export default function AdminStoresPage() {
  const [filters, setFilters] = useState({ q: '', status: '' });
  const [query, setQuery] = useState({ q: '', status: '', page: 1 });
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    adminService
      .stores(query)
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

  async function updateStatus(store, status) {
    setBusyId(store.id);
    setNotice('');
    try {
      await adminService.updateStoreStatus(store.id, status);
      setNotice(`Status ${store.name} diperbarui.`);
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
      label: 'Toko',
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.name}</strong>
          <span>{row.address || 'Alamat belum diisi'}</span>
        </div>
      )
    },
    {
      key: 'owner',
      label: 'Pemilik',
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.owner?.name || '—'}</strong>
          <span>{row.owner?.email || ''}</span>
        </div>
      )
    },
    { key: 'productCount', label: 'Produk', render: (row) => row.productCount ?? 0 },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} label={storeStatusLabel(row.status)} />
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) => (
        <div className="action-row">
          {(NEXT_STATUS[row.status] || []).map((item) => (
            <button
              key={item.status}
              type="button"
              className="btn-app btn-app--ghost btn-app--sm"
              disabled={busyId === row.id}
              onClick={() => updateStatus(row, item.status)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )
    }
  ];

  return (
    <>
      <PageHeader
        eyebrow="Toko & verifikasi"
        title="Kelola toko UMKM"
        description="Tinjau toko baru, aktifkan yang layak, dan tangguhkan yang melanggar aturan."
      />

      <form className="toolbar" onSubmit={handleSearch}>
        <div className="filter-search">
          <i className="bi bi-search" />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => setFilters((prev) => ({ ...prev, q: event.target.value }))}
            placeholder="Cari nama toko atau alamat..."
            aria-label="Cari toko"
          />
        </div>
        <select
          value={filters.status}
          onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
          aria-label="Filter status toko"
        >
          <option value="">Semua status</option>
          <option value="PENDING">Menunggu</option>
          <option value="ACTIVE">Aktif</option>
          <option value="SUSPENDED">Ditangguhkan</option>
          <option value="CLOSED">Tutup</option>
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
          <span>Memuat toko...</span>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={state.items}
            emptyTitle="Belum ada toko"
            emptyDescription="Toko yang dibuat penjual akan muncul di sini."
          />
          <Pagination meta={state.meta} onPage={(page) => setQuery((prev) => ({ ...prev, page }))} />
        </>
      )}
    </>
  );
}
