import { Link } from 'react-router-dom';
import { employmentLabel, formatDate, formatSalary } from '../../utils/format.js';

export default function JobCard({ job }) {
  return (
    <article className="job-card" data-aos="fade-up">
      <div className="job-card__head">
        <span className="job-card__logo">
          {job.store?.logoUrl ? (
            <img src={job.store.logoUrl} alt={job.store.name} />
          ) : (
            <i className="bi bi-shop" />
          )}
        </span>
        <div>
          <h2>
            <Link to={`/lowongan/${job.slug}`}>{job.title}</Link>
          </h2>
          <span className="job-card__store">{job.store?.name || 'UMKM Lokalin'}</span>
        </div>
      </div>

      <div className="job-card__meta">
        <span>
          <i className="bi bi-geo-alt" /> {job.location}
        </span>
        <span>
          <i className="bi bi-briefcase" /> {employmentLabel(job.employmentType)}
        </span>
        <span>
          <i className="bi bi-cash-coin" /> {formatSalary(job.salaryMin, job.salaryMax)}
        </span>
        {job.applicationDeadline && (
          <span>
            <i className="bi bi-calendar-event" /> Lamar sebelum {formatDate(job.applicationDeadline)}
          </span>
        )}
      </div>

      <p className="job-card__summary">{job.summary}</p>

      <div className="job-card__foot">
        <span className="pill pill--muted">
          <i className="bi bi-people" /> {job.positionsAvailable} posisi
        </span>
        <Link to={`/lowongan/${job.slug}`} className="text-link">
          Lihat detail <i className="bi bi-arrow-right" />
        </Link>
      </div>
    </article>
  );
}
