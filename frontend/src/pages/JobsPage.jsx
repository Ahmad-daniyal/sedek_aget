import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import JobCard from '../components/jobs/JobCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { jobService } from '../services/jobService.js';

const initialFilters = { employmentTypes: [], locations: [] };

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get('q') || '';
  const type = searchParams.get('jenis') || '';
  const location = searchParams.get('lokasi') || '';
  const page = Number(searchParams.get('halaman') || 1);

  const [keywordInput, setKeywordInput] = useState(keyword);
  const [filters, setFilters] = useState(initialFilters);
  const [state, setState] = useState({ items: [], meta: null, loading: true, error: null });

  useEffect(() => {
    jobService.meta().then(setFilters).catch(() => setFilters(initialFilters));
  }, []);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    jobService
      .list({ q: keyword, type, location, page })
      .then((data) => {
        if (active) setState({ items: data.items, meta: data.meta, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ items: [], meta: null, loading: false, error: error.message });
      });

    return () => {
      active = false;
    };
  }, [keyword, type, location, page]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);

    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    if (key !== 'halaman') next.delete('halaman');
    setSearchParams(next, { replace: true });
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam('q', keywordInput.trim());
  }

  function resetFilters() {
    setKeywordInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  const { items, meta, loading, error } = state;
  const hasFilter = Boolean(keyword || type || location);
  const total = meta?.total ?? 0;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="pill">
            <i className="bi bi-briefcase" /> Lowongan Pekerjaan
          </span>
          <h1>Peluang kerja dari UMKM di sekitarmu.</h1>
          <p>
            Temukan lowongan dari toko dan usaha lokal, lalu lamar langsung sesuai petunjuk yang
            dicantumkan penjual.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <form className="job-filters" onSubmit={handleSearch}>
            <div className="filter-search">
              <i className="bi bi-search" />
              <input
                type="search"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                placeholder="Cari posisi, toko, atau kata kunci..."
                aria-label="Cari lowongan"
              />
            </div>

            <select
              value={type}
              onChange={(event) => updateParam('jenis', event.target.value)}
              aria-label="Filter jenis pekerjaan"
            >
              <option value="">Semua jenis</option>
              {filters.employmentTypes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={location}
              onChange={(event) => updateParam('lokasi', event.target.value)}
              aria-label="Filter lokasi"
            >
              <option value="">Semua lokasi</option>
              {filters.locations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button type="submit" className="btn-app btn-app--primary">
              Cari
            </button>
            {hasFilter && (
              <button type="button" className="btn-app btn-app--ghost" onClick={resetFilters}>
                Reset
              </button>
            )}
          </form>

          <div className="results-row">
            <span>
              <strong>{total}</strong> lowongan ditemukan
            </span>
            <span className="results-row__note">
              <i className="bi bi-info-circle" /> Lamaran dikirim lewat kontak penjual
            </span>
          </div>

          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="page-loading">
              <span className="spinner-border" role="status" aria-hidden="true" />
              <span>Memuat lowongan...</span>
            </div>
          ) : items.length > 0 ? (
            <div className="job-grid">
              {items.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="bi-briefcase"
              title="Belum ada lowongan yang cocok"
              description="Coba ubah kata kunci, jenis pekerjaan, atau lokasi."
            />
          )}

          {meta && meta.lastPage > 1 && (
            <nav className="pagination-row" aria-label="Navigasi halaman lowongan">
              <button
                type="button"
                className="btn-app btn-app--ghost"
                disabled={page <= 1}
                onClick={() => updateParam('halaman', String(page - 1))}
              >
                Sebelumnya
              </button>
              <span>
                Halaman {meta.currentPage} dari {meta.lastPage}
              </span>
              <button
                type="button"
                className="btn-app btn-app--ghost"
                disabled={page >= meta.lastPage}
                onClick={() => updateParam('halaman', String(page + 1))}
              >
                Berikutnya
              </button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
