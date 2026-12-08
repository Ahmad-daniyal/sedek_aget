import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { sellerService } from '../../services/sellerService.js';
import { employmentLabel, jobStatusLabel } from '../../utils/format.js';

export default function SellerJobsPage() {
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    sellerService
      .jobs({ page })
      .then((data) => setState({ items: data.items, meta: data.meta, loading: false, error: null }))
      .catch((error) => setState({ items: [], meta: null, loading: false, error: error.message }));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action, job, successMessage) {
    setBusyId(job.id);
    setNotice('');
    try {
      await action(job.id);
      setNotice(successMessage);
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
          <span>
            {row.location} · {employmentLabel(row.employmentType)}
          </span>
        </div>
      )
    },
    { key: 'positionsAvailable', label: 'Posisi', render: (row) => row.positionsAvailable },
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
          <Link to={`/penjual/lowongan/${row.id}/edit`} className="btn-app btn-app--ghost btn-app--sm">
            Edit
          </Link>
          {row.status !== 'PUBLISHED' && (
            <button
              type="button"
              className="btn-app btn-app--ghost btn-app--sm"
              disabled={busyId === row.id}
              onClick={() => run(sellerService.publishJob, row, `Lowongan "${row.title}" dipublikasikan.`)}
            >
              Terbitkan
            </button>
          )}
          {row.status !== 'CLOSED' && (
            <button
              type="button"
              className="btn-app btn-app--ghost btn-app--sm"
              disabled={busyId === row.id}
              onClick={() => run(sellerService.closeJob, row, `Lowongan "${row.title}" ditutup.`)}
            >
              Tutup
            </button>
          )}
          <button
            type="button"
            className="btn-app btn-app--danger btn-app--sm"
            disabled={busyId === row.id}
            onClick={() => run(sellerService.deleteJob, row, `Lowongan "${row.title}" dihapus.`)}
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
        eyebrow="Kelola lowongan"
        title="Lowongan pekerjaan"
        description="Pasang lowongan untuk tokomu, lalu terbitkan agar tampil di halaman publik."
        actions={
          <Link to="/penjual/lowongan/baru" className="btn-app btn-app--primary">
            <i className="bi bi-plus-lg" /> Pasang lowongan
          </Link>
        }
      />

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
            emptyDescription="Pasang lowongan pertama untuk menarik pelamar."
          />
          <Pagination meta={state.meta} onPage={setPage} />
        </>
      )}
    </>
  );
}
