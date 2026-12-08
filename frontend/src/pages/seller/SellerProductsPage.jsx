import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { sellerService } from '../../services/sellerService.js';
import { formatRupiah } from '../../utils/format.js';

const emptyForm = { name: '', description: '', price: '', stock: '', imageUrl: '', isActive: true };

export default function SellerProductsPage() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([sellerService.getStore(), sellerService.products()])
      .then(([storeData, productData]) => {
        setStore(storeData.store);
        setProducts(productData.items || []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl || '',
      isActive: product.isActive
    });
    setNotice('');
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      name: form.name.trim(),
      description: form.description || null,
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrl: form.imageUrl || null,
      isActive: form.isActive
    };

    try {
      if (editingId) {
        await sellerService.updateProduct(editingId, payload);
        setNotice('Produk diperbarui.');
      } else {
        await sellerService.createProduct(payload);
        setNotice('Produk ditambahkan.');
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(product) {
    setError('');
    setNotice('');
    try {
      await sellerService.deleteProduct(product.id);
      if (editingId === product.id) resetForm();
      setNotice(`Produk "${product.name}" dihapus.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat produk...</span>
      </div>
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'Produk',
      render: (row) => (
        <div className="cell-stack">
          <strong>{row.name}</strong>
          <span>{row.description || 'Tanpa deskripsi'}</span>
        </div>
      )
    },
    { key: 'price', label: 'Harga', render: (row) => formatRupiah(row.price) },
    { key: 'stock', label: 'Stok', render: (row) => row.stock },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <StatusBadge status={row.isActive ? 'ACTIVE' : 'CLOSED'} label={row.isActive ? 'Aktif' : 'Nonaktif'} />
      )
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) => (
        <div className="action-row">
          <button
            type="button"
            className="btn-app btn-app--ghost btn-app--sm"
            onClick={() => startEdit(row)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-app btn-app--danger btn-app--sm"
            onClick={() => remove(row)}
          >
            Hapus
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageHeader
        eyebrow="Manajemen produk"
        title="Produk toko"
        description="Tambahkan produk yang dijual. Harga dan stok tersimpan di server."
      />

      {!store && (
        <div className="form-alert" role="alert">
          Buat profil toko terlebih dahulu sebelum menambahkan produk.
        </div>
      )}

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}
      {notice && <div className="form-note">{notice}</div>}

      <div className="panel-grid panel-grid--wide">
        <section className="panel">
          <h2>{editingId ? 'Edit produk' : 'Tambah produk'}</h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              Nama produk
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                maxLength={120}
                required
                disabled={!store}
              />
            </label>
            <label className="field">
              Deskripsi <span>(opsional)</span>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                maxLength={2000}
                disabled={!store}
              />
            </label>
            <div className="form-row">
              <label className="field">
                Harga (Rp)
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  required
                  disabled={!store}
                />
              </label>
              <label className="field">
                Stok
                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  disabled={!store}
                />
              </label>
            </div>
            <label className="field">
              URL gambar <span>(opsional)</span>
              <input
                type="url"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                disabled={!store}
              />
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                disabled={!store}
              />
              Tampilkan produk di halaman publik
            </label>
            <div className="action-row">
              <button type="submit" className="btn-app btn-app--primary" disabled={saving || !store}>
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah produk'}
              </button>
              {editingId && (
                <button type="button" className="btn-app btn-app--ghost" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel">
          <h2>Daftar produk</h2>
          <DataTable
            columns={columns}
            rows={products}
            emptyTitle="Belum ada produk"
            emptyDescription="Produk yang ditambahkan akan tampil di sini."
          />
        </section>
      </div>
    </>
  );
}
