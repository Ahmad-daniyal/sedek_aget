import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import JobCard from '../../components/jobs/JobCard.jsx';
import { buyerService } from '../../services/buyerService.js';

export default function BuyerDashboardPage() {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let active = true;
    buyerService
      .dashboard()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ data: null, loading: false, error: error.message });
      });

    return () => {
      active = false;
    };
  }, []);

  if (state.loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat dashboard...</span>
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

  const { user, marketplace, jobs, recentJobs } = state.data;

  return (
    <>
      <PageHeader
        eyebrow="Area pembeli"
        title={`Halo, ${user.name}`}
        description="Temukan UMKM lokal dan peluang kerja di sekitarmu."
        actions={
          <Link to="/jelajah" className="btn-app btn-app--primary">
            Jelajahi UMKM
          </Link>
        }
      />

      <div className="stat-grid">
        <StatCard icon="bi-shop" label="UMKM aktif" value={marketplace.activeStores} />
        <StatCard icon="bi-box-seam" label="Produk tersedia" value={marketplace.products} />
        <StatCard icon="bi-briefcase" label="Lowongan terbit" value={jobs.published} />
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Lowongan terbaru</h2>
          <Link to="/lowongan" className="text-link">
            Semua lowongan <i className="bi bi-arrow-right" />
          </Link>
        </div>
        {recentJobs.length === 0 ? (
          <p className="muted-text">Belum ada lowongan yang dipublikasikan.</p>
        ) : (
          <div className="job-grid">
            {recentJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      <div className="panel panel--callout">
        <h2>Punya usaha?</h2>
        <p>
          Ajukan akun penjual untuk membuka toko, mengunggah produk, dan memasang lowongan pekerjaan
          di Lokalin.
        </p>
        <Link to="/daftar" className="btn-app btn-app--primary">
          Daftar sebagai penjual
        </Link>
      </div>
    </>
  );
}
