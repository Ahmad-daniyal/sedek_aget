import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { adminService } from '../../services/adminService.js';
import { employmentLabel, jobStatusLabel } from '../../utils/format.js';

export default function AdminJobsPage() {
  const [filters, setFilters] = useState({ q: '', status: '' });
  const [query, setQuery] = useState({ q: '', status: '', page: 1 });
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [moderating, setModerating] = useState(null);
  const [note, setNote] = useState('');

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    adminService
      .jobs(query)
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

  async function moderate(job, action) {
    setBusyId(job.id);
    setNotice('');
    try {
      await adminService.moderateJob(job.id, { action, note: note.trim() || null });
      setNotice(`Lowongan "${job.title}" ${action === 'CLOSE' ? 'ditutup' : 'dibuka kembali'}.`);
      setModerating(null);
      setNote('');
      load();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(job) {
    setBusyId(job.id);
    setNotice('');
    try {
      await adminService.deleteJob(job.id);
      setNotice(`Lowongan "${job.title}" dihapus.`);
      load();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    {
      key: 'title',
      label: 'Lowongan',
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.title}</strong>
          <span>{row.store?.name || 'Toko tidak dikenal'}</span>
        </div>
      )
    },
    { key: 'employmentType', label: 'Jenis', render: (row) => employmentLabel(row.employmentType) },
    { key: 'location', label: 'Lokasi', render: (row) => row.location },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} label={jobStatusLabel(row.status)} />
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) => (
        <div className="action-row">
          <button
            type="button"
            className="btn-app btn-app--ghost btn-app--sm"
            disabled={busyId === row.id}
            onClick={() => {
              setModerating(row);
              setNote(row.moderationNote || '');
            }}
          >
            Moderasi
          </button>
          <button
            type="button"
            className="btn-app btn-app--danger btn-app--sm"
            disabled={busyId === row.id}
            onClick={() => remove(row)}
          >
            Hapus
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageHeader
        eyebrow="Moderasi lowongan"
        title="Lowongan pekerjaan"
        description="Tinjau lowongan dari penjual dan tutup yang melanggar aturan platform."
      />

      <form className="toolbar" onSubmit={handleSearch}>
        <div className="filter-search">
          <i className="bi bi-search" />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => setFilters((prev) => ({ ...prev, q: event.target.value }))}
            placeholder="Cari judul atau nama toko..."
            aria-label="Cari lowongan"
          />
        </div>
        <select
          value={filters.status}
          onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
          aria-label="Filter status lowongan"
        >
          <option value="">Semua status</option>
          <option value="PUBLISHED">Dipublikasikan</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Ditutup</option>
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
          <span>Memuat lowongan...</span>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={state.items}
            emptyTitle="Belum ada lowongan"
            emptyDescription="Lowongan dari penjual akan muncul di sini untuk dimoderasi."
          />
          <Pagination meta={state.meta} onPage={(page) => setQuery((prev) => ({ ...prev, page }))} />
        </>
      )}

      {moderating && (
        <div className="modal-backdrop" role="presentation" onClick={() => setModerating(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Moderasi lowongan"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Moderasi lowongan</h2>
            <p className="muted-text">{moderating.title}</p>
            <label className="field">
              Catatan moderasi <span>(opsional)</span>
              <textarea
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={500}
                placeholder="Alasan penutupan atau catatan untuk penjual"
              />
            </label>
            <div className="modal-card__actions">
              <button
                type="button"
                className="btn-app btn-app--ghost"
                onClick={() => setModerating(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-app btn-app--danger"
                disabled={busyId === moderating.id}
                onClick={() => moderate(moderating, 'CLOSE')}
              >
                Tutup lowongan
              </button>
              <button
                type="button"
                className="btn-app btn-app--primary"
                disabled={busyId === moderating.id}
                onClick={() => moderate(moderating, 'REOPEN')}
              >
                Buka kembali
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
