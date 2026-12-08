import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { homePathForRole } from '../utils/roles.js';

const initialForm = { name: '', email: '', phone: '', password: '', accountType: 'BUYER' };

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await register(form);
      navigate(homePathForRole(user.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal mendaftar. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="container auth-layout">
        <div className="auth-aside" data-aos="fade-right">
          <span className="pill pill--light">
            <i className="bi bi-stars" /> gratis untuk semua skala usaha
          </span>
          <h1>Satu akun untuk belanja, berjualan, dan mencari kerja.</h1>
          <p>
            Pilih jenis akun saat mendaftar. Pembeli dapat menjelajah UMKM dan lowongan, sedangkan
            penjual dapat membuka toko, mengunggah produk, dan memasang lowongan.
          </p>
          <ul className="auth-benefits">
            <li>
              <i className="bi bi-check2-circle" /> Tanpa biaya pendaftaran
            </li>
            <li>
              <i className="bi bi-check2-circle" /> Dashboard sesuai peran
            </li>
            <li>
              <i className="bi bi-check2-circle" /> Lowongan kerja dari UMKM lokal
            </li>
          </ul>
        </div>

        <div className="auth-card" data-aos="fade-left">
          <h2>Buat akun baru</h2>
          <p className="auth-card__lead">Isi data di bawah untuk mulai menggunakan Lokalin.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="form-alert" role="alert">
                {error}
              </div>
            )}

            <fieldset className="account-type">
              <legend>Jenis akun</legend>
              <label className={`account-type__option ${form.accountType === 'BUYER' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="accountType"
                  value="BUYER"
                  checked={form.accountType === 'BUYER'}
                  onChange={handleChange}
                />
                <span>
                  <i className="bi bi-bag-heart" />
                  <strong>Pembeli</strong>
                  <small>Jelajahi UMKM dan lowongan kerja</small>
                </span>
              </label>
              <label className={`account-type__option ${form.accountType === 'SELLER' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="accountType"
                  value="SELLER"
                  checked={form.accountType === 'SELLER'}
                  onChange={handleChange}
                />
                <span>
                  <i className="bi bi-shop" />
                  <strong>Penjual</strong>
                  <small>Buka toko, jual produk, pasang lowongan</small>
                </span>
              </label>
            </fieldset>

            <label>
              Nama lengkap
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama kamu"
                autoComplete="name"
                minLength={2}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Nomor telepon <span>(opsional)</span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
                autoComplete="tel"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <button
              type="submit"
              className="btn-app btn-app--primary btn-app--block"
              disabled={submitting}
            >
              {submitting ? 'Memproses...' : 'Daftar sekarang'}
            </button>
          </form>

          <p className="auth-card__footer">
            Sudah punya akun? <Link to="/masuk">Masuk di sini</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
