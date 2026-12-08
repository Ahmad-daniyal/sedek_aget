import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { homePathForRole } from '../utils/roles.js';

export default function ForbiddenPage() {
  const { user } = useAuth();
  const home = user ? homePathForRole(user.role) : '/masuk';

  return (
    <section className="section">
      <div className="container">
        <div className="forbidden-card">
          <span className="forbidden-card__icon">
            <i className="bi bi-shield-lock" />
          </span>
          <h1>Akses ditolak</h1>
          <p>Halaman ini tidak tersedia untuk peran akunmu. Kembali ke area yang sesuai.</p>
          <div className="forbidden-card__actions">
            <Link to={home} className="btn-app btn-app--primary">
              Ke dashboard saya
            </Link>
            <Link to="/" className="btn-app btn-app--ghost">
              Beranda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
