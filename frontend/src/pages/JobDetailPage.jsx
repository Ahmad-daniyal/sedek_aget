import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';
import { employmentLabel, formatDate, formatSalary } from '../utils/format.js';
import { jobService } from '../services/jobService.js';

export default function JobDetailPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ job: null, loading: true, error: null });

  useEffect(() => {
    let active = true;
    setState({ job: null, loading: true, error: null });

    jobService
      .detail(slug)
      .then((job) => {
        if (active) setState({ job, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ job: null, loading: false, error: error.message });
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (state.loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat detail lowongan...</span>
      </div>
    );
  }

  if (state.error || !state.job) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            icon="bi-briefcase"
            title="Lowongan tidak ditemukan"
            description={state.error || 'Lowongan mungkin sudah ditutup atau dihapus.'}
          />
          <div className="empty-state__action">
            <Link to="/lowongan" className="btn-app btn-app--primary">
              Lihat semua lowongan
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { job } = state;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Link to="/lowongan" className="text-link text-link--muted">
            <i className="bi bi-arrow-left" /> Semua lowongan
          </Link>
          <div className="job-detail__head">
            <span className="job-detail__logo">
              {job.store?.logoUrl ? (
                <img src={job.store.logoUrl} alt={job.store.name} />
              ) : (
                <i className="bi bi-shop" />
              )}
            </span>
            <div>
              <h1>{job.title}</h1>
              <p>
                <Link to={`/jelajah?q=${encodeURIComponent(job.store?.name || '')}`}>
                  {job.store?.name || 'UMKM Lokalin'}
                </Link>
                {job.location ? ` · ${job.location}` : ''}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container job-detail">
          <div className="job-detail__main">
            <div className="job-detail__meta">
              <span className="pill">
                <i className="bi bi-briefcase" /> {employmentLabel(job.employmentType)}
              </span>
              <span className="pill">
                <i className="bi bi-people" /> {job.positionsAvailable} posisi
              </span>
              <span className="pill">
                <i className="bi bi-cash-coin" /> {formatSalary(job.salaryMin, job.salaryMax)}
              </span>
              {job.applicationDeadline && (
                <span className="pill">
                  <i className="bi bi-calendar-event" /> Lamar sebelum{' '}
                  {formatDate(job.applicationDeadline)}
                </span>
              )}
            </div>

            <article className="job-detail__section">
              <h2>Deskripsi pekerjaan</h2>
              <p className="pre-line">{job.description}</p>
            </article>

            {job.requirements && (
              <article className="job-detail__section">
                <h2>Kualifikasi</h2>
                <p className="pre-line">{job.requirements}</p>
              </article>
            )}

            {job.howToApply && (
              <article className="job-detail__section">
                <h2>Cara melamar</h2>
                <p className="pre-line">{job.howToApply}</p>
              </article>
            )}
          </div>

          <aside className="job-detail__aside">
            <div className="job-detail__card">
              <h2>Hubungi penjual</h2>
              {job.contactInfo ? (
                <a href={`tel:${job.contactInfo}`} className="btn-app btn-app--primary btn-app--block">
                  <i className="bi bi-telephone" /> {job.contactInfo}
                </a>
              ) : (
                <p className="muted-text">Kontak tidak tersedia. Ikuti petunjuk cara melamar.</p>
              )}
              {job.store?.address && (
                <p className="job-detail__address">
                  <i className="bi bi-geo-alt" /> {job.store.address}
                </p>
              )}
              <span className="job-detail__note">
                <i className="bi bi-info-circle" /> Lokalin tidak memungut biaya untuk melamar
                lowongan ini.
              </span>
            </div>

            {job.store?.slug && (
              <div className="job-detail__card">
                <h2>Tentang usaha</h2>
                <p>{job.store.name}</p>
                <Link
                  to={`/jelajah?q=${encodeURIComponent(job.store.name)}`}
                  className="text-link"
                >
                  Lihat profil UMKM <i className="bi bi-arrow-right" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
