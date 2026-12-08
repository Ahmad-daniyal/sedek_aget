import { useCallback, useEffect, useState } from 'react';
import StatCard from '../../components/dashboard/StatCard.jsx';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService.js';
import { employmentLabel, formatDate } from '../../utils/format.js';

export default function AdminDashboardPage() {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    adminService
      .dashboard()
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => setState({ data: null, loading: false, error: error.message }));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state.loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat ringkasan...</span>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="form-alert" role="alert">
        {state.error}
      </div>
    );
  }

  const { users, stores, jobs, products, recentJobs, pendingStores } = state.data;

  return (
    <>
      <PageHeader
        eyebrow="Area admin"
        title="Ringkasan platform"
        description="Pantau pengguna, toko, dan lowongan yang masuk ke Lokalin."
      />

      <div className="stat-grid">
        <StatCard icon="bi-people" label="Total pengguna" value={users.total} tone="brand" />
        <StatCard icon="bi-shop" label="Toko aktif" value={stores.active} hint={`${stores.pending} menunggu verifikasi`} />
        <StatCard icon="bi-box-seam" label="Produk" value={products} />
        <StatCard icon="bi-briefcase" label="Lowongan terbit" value={jobs.published} hint={`${jobs.total} total lowongan`} />
      </div>

      <div className="panel-grid">
        <section className="panel">
          <div className="panel__head">
            <h2>Lowongan terbaru</h2>
            <Link to="/admin/lowongan" className="text-link">
              Kelola <i className="bi bi-arrow-right" />
            </Link>
          </div>
          {recentJobs.length === 0 ? (
            <p className="muted-text">Belum ada lowongan.</p>
          ) : (
            <ul className="mini-list">
              {recentJobs.map((job) => (
                <li key={job.id}>
                  <div>
                    <strong>{job.title}</strong>
                    <span>
                      {job.store?.name} · {employmentLabel(job.employmentType)}
                    </span>
                  </div>
                  <StatusBadge status={job.status} label={job.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>Toko menunggu verifikasi</h2>
            <Link to="/admin/toko" className="text-link">
              Verifikasi <i className="bi bi-arrow-right" />
            </Link>
          </div>
          {pendingStores.length === 0 ? (
            <p className="muted-text">Tidak ada toko yang menunggu verifikasi.</p>
          ) : (
            <ul className="mini-list">
              {pendingStores.map((store) => (
                <li key={store.id}>
                  <div>
                    <strong>{store.name}</strong>
                    <span>
                      {store.owner?.name || 'Pemilik belum terhubung'} ·{' '}
                      {formatDate(store.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={store.status} label="Menunggu" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="stat-grid stat-grid--compact">
        <StatCard icon="bi-person-check" label="Penjual" value={users.sellers} />
        <StatCard icon="bi-person" label="Pembeli" value={users.buyers} />
        <StatCard icon="bi-shop-window" label="Total toko" value={stores.total} />
        <StatCard icon="bi-pause-circle" label="Toko ditangguhkan" value={stores.suspended} />
      </div>
    </>
  );
}
