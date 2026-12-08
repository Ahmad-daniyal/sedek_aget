import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { sellerService } from '../../services/sellerService.js';
import { storeStatusLabel } from '../../utils/format.js';

const emptyForm = {
  name: '',
  description: '',
  phone: '',
  address: '',
  latitude: '',
  longitude: '',
  logoUrl: '',
  bannerUrl: ''
};

export default function SellerStorePage() {
  const [store, setStore] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    sellerService
      .getStore()
      .then((data) => {
        setStore(data.store);
        if (data.store) {
          setForm({
            name: data.store.name || '',
            description: data.store.description || '',
            phone: data.store.phone || '',
            address: data.store.address || '',
            latitude: data.store.latitude ?? '',
            longitude: data.store.longitude ?? '',
            logoUrl: data.store.logoUrl || '',
            bannerUrl: data.store.bannerUrl || ''
          });
        }
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      name: form.name.trim(),
      description: form.description || null,
      phone: form.phone || null,
      address: form.address || null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      logoUrl: form.logoUrl || null,
      bannerUrl: form.bannerUrl || null
    };

    try {
      const data = store ? await sellerService.updateStore(payload) : await sellerService.createStore(payload);
      setStore(data.store);
      setNotice(store ? 'Profil toko diperbarui.' : 'Toko dibuat dan menunggu verifikasi admin.');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan toko.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat profil toko...</span>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Profil toko"
        title={store ? 'Kelola informasi toko' : 'Buat profil toko'}
        description="Data ini tampil di halaman publik UMKM dan menjadi identitas lowongan pekerjaanmu."
        actions={
          store ? <StatusBadge status={store.status} label={storeStatusLabel(store.status)} /> : null
        }
      />

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}
      {notice && <div className="form-note">{notice}</div>}

      <form className="panel form-grid" onSubmit={handleSubmit}>
        <label className="field field--full">
          Nama toko
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={120}
            required
            placeholder="Contoh: Warung Bu Tini"
          />
        </label>

        <label className="field field--full">
          Deskripsi
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            placeholder="Ceritakan produk atau layanan unggulan tokomu"
          />
        </label>

        <label className="field">
          Nomor telepon
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            maxLength={20}
            placeholder="08xxxxxxxxxx"
          />
        </label>

        <label className="field">
          URL logo <span>(opsional)</span>
          <input
            type="url"
            name="logoUrl"
            value={form.logoUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>

        <label className="field field--full">
          Alamat
          <input
            type="text"
            name="address"
            value={form.address}
            onChange={handleChange}
            maxLength={255}
            placeholder="Jl. Contoh No. 1, Kota"
          />
        </label>

        <label className="field">
          Latitude
          <input
            type="number"
            name="latitude"
            step="any"
            min="-90"
            max="90"
            value={form.latitude}
            onChange={handleChange}
            placeholder="-6.9147"
          />
        </label>

        <label className="field">
          Longitude
          <input
            type="number"
            name="longitude"
            step="any"
            min="-180"
            max="180"
            value={form.longitude}
            onChange={handleChange}
            placeholder="107.6098"
          />
        </label>

        <label className="field field--full">
          URL banner <span>(opsional)</span>
          <input
            type="url"
            name="bannerUrl"
            value={form.bannerUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>

        <div className="form-grid__actions">
          <button type="submit" className="btn-app btn-app--primary" disabled={saving}>
            {saving ? 'Menyimpan...' : store ? 'Simpan perubahan' : 'Buat toko'}
          </button>
        </div>
      </form>
    </>
  );
}
