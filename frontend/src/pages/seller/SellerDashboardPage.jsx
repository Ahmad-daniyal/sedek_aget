import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { sellerService } from '../../services/sellerService.js';
import { jobStatusLabel, storeStatusLabel } from '../../utils/format.js';

export default function SellerDashboardPage() {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    sellerService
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
        <span>Memuat ringkasan toko...</span>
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

  const { store, products, jobs, recentJobs } = state.data;

  return (
    <>
      <PageHeader
        eyebrow="Area penjual"
        title={store ? store.name : 'Mulai jualan di Lokalin'}
        description={
          store
            ? 'Pantau produk dan lowongan pekerjaan tokomu dari satu tempat.'
            : 'Lengkapi profil toko terlebih dahulu agar produk dan lowongan bisa tampil.'
        }
        actions={
          <Link to="/penjual/toko" className="btn-app btn-app--primary">
            {store ? 'Kelola toko' : 'Buat toko'}
          </Link>
        }
      />

      {!store && (
        <div className="panel panel--callout">
          <h2>Profil toko belum ada</h2>
          <p>
            Buat profil toko untuk mulai mengunggah produk dan memasang lowongan pekerjaan. Toko
            baru akan berstatus menunggu verifikasi admin.
          </p>
          <Link to="/penjual/toko" className="btn-app btn-app--primary">
            Buat profil toko
          </Link>
        </div>
      )}

      {store && (
        <>
          <div className="panel panel--status">
            <div>
              <span className="muted-text">Status toko</span>
              <StatusBadge status={store.status} label={storeStatusLabel(store.status)} />
            </div>
            <Link to="/penjual/toko" className="text-link">
              Perbarui profil <i className="bi bi-arrow-right" />
            </Link>
          </div>

          <div className="stat-grid">
            <StatCard icon="bi-box-seam" label="Total produk" value={products.total} />
            <StatCard icon="bi-check2-circle" label="Produk aktif" value={products.active} />
            <StatCard icon="bi-exclamation-triangle" label="Stok menipis" value={products.lowStock} hint="Stok ≤ 5" />
            <StatCard icon="bi-briefcase" label="Lowongan terbit" value={jobs.published} hint={`${jobs.total} total`} />
          </div>

          <div className="panel">
            <div className="panel__head">
              <h2>Lowongan terbaru</h2>
              <Link to="/penjual/lowongan" className="text-link">
                Kelola <i className="bi bi-arrow-right" />
              </Link>
            </div>
            {recentJobs.length === 0 ? (
              <p className="muted-text">Belum ada lowongan. Pasang lowongan untuk menarik pelamar.</p>
            ) : (
              <ul className="mini-list">
                {recentJobs.map((job) => (
                  <li key={job.id}>
                    <div>
                      <strong>{job.title}</strong>
                      <span>{job.location}</span>
                    </div>
                    <StatusBadge status={job.status} label={jobStatusLabel(job.status)} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </>
  );
}
