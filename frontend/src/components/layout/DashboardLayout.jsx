import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { roleLabel } from '../../utils/roles.js';

const MENUS = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
    { to: '/admin/pengguna', label: 'Manajemen Pengguna', icon: 'bi-people' },
    { to: '/admin/toko', label: 'Toko & Verifikasi', icon: 'bi-shop' },
    { to: '/admin/lowongan', label: 'Moderasi Lowongan', icon: 'bi-briefcase' }
  ],
  SELLER: [
    { to: '/penjual', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
    { to: '/penjual/toko', label: 'Profil Toko', icon: 'bi-shop-window' },
    { to: '/penjual/produk', label: 'Manajemen Produk', icon: 'bi-box-seam' },
    { to: '/penjual/lowongan', label: 'Kelola Lowongan', icon: 'bi-briefcase' }
  ],
  BUYER: [
    { to: '/pembeli', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
    { to: '/jelajah', label: 'Jelajahi UMKM', icon: 'bi-compass' },
    { to: '/lowongan', label: 'Lowongan Pekerjaan', icon: 'bi-briefcase' }
  ]
};

function navLinkClass({ isActive }) {
  return `sidebar-nav__link ${isActive ? 'is-active' : ''}`;
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menu = MENUS[user?.role] || [];

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  function closeSidebar() {
    setOpen(false);
  }

  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar ${open ? 'is-open' : ''}`}>
        <Link to="/" className="dashboard-brand" onClick={closeSidebar}>
          <span className="brand__mark">
            <i className="bi bi-shop-window" />
          </span>
          <span className="brand__text">
            lokalin<span>.</span>
          </span>
        </Link>

        <span className="dashboard-role">{roleLabel(user?.role)}</span>

        <nav className="sidebar-nav" aria-label="Navigasi dashboard">
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={navLinkClass}
              onClick={closeSidebar}
            >
              <i className={`bi ${item.icon}`} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="sidebar-nav__link">
            <i className="bi bi-box-arrow-up-right" />
            Lihat situs publik
          </Link>
          <button type="button" className="sidebar-nav__link" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-topbar__toggle"
            aria-label="Buka menu dashboard"
            onClick={() => setOpen((prev) => !prev)}
          >
            <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} />
          </button>
          <div className="dashboard-topbar__user">
            <span>
              Halo, <strong>{user?.name}</strong>
            </span>
            <small>{user?.email}</small>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>

      {open && <button type="button" className="dashboard-overlay" aria-label="Tutup menu" onClick={closeSidebar} />}
    </div>
  );
}
