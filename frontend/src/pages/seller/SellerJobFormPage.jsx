import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { sellerService } from '../../services/sellerService.js';
import { EMPLOYMENT_LABELS } from '../../utils/format.js';

const emptyForm = {
  title: '',
  description: '',
  requirements: '',
  location: '',
  employmentType: 'FULL_TIME',
  positionsAvailable: '1',
  salaryMin: '',
  salaryMax: '',
  applicationDeadline: '',
  contactInfo: '',
  howToApply: '',
  status: 'DRAFT'
};

export default function SellerJobFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isEdit) {
      return;
    }

    let active = true;
    sellerService
      .job(id)
      .then((data) => {
        if (!active) return;
        const job = data.job;
        setForm({
          title: job.title || '',
          description: job.description || '',
          requirements: job.requirements || '',
          location: job.location || '',
          employmentType: job.employmentType || 'FULL_TIME',
          positionsAvailable: String(job.positionsAvailable ?? 1),
          salaryMin: job.salaryMin === null ? '' : String(job.salaryMin),
          salaryMax: job.salaryMax === null ? '' : String(job.salaryMax),
          applicationDeadline: job.applicationDeadline || '',
          contactInfo: job.contactInfo || '',
          howToApply: job.howToApply || '',
          status: job.status === 'CLOSED' ? 'DRAFT' : job.status || 'DRAFT'
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    return () => {
      active = false;
    };
  }, [id, isEdit]);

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
      title: form.title.trim(),
      description: form.description.trim(),
      requirements: form.requirements || null,
      location: form.location.trim(),
      employmentType: form.employmentType,
      positionsAvailable: Number(form.positionsAvailable),
      salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
      applicationDeadline: form.applicationDeadline || null,
      contactInfo: form.contactInfo || null,
      howToApply: form.howToApply || null,
      status: form.status
    };

    try {
      if (isEdit) {
        await sellerService.updateJob(id, payload);
        setNotice('Lowongan diperbarui.');
        navigate('/penjual/lowongan');
      } else {
        const data = await sellerService.createJob(payload);
        if (data.job?.status === 'PUBLISHED') {
          navigate('/penjual/lowongan');
          return;
        }
        navigate(`/penjual/lowongan/${data.job.id}/edit`);
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan lowongan.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner-border" role="status" aria-hidden="true" />
        <span>Memuat lowongan...</span>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={isEdit ? 'Edit lowongan' : 'Lowongan baru'}
        title={isEdit ? 'Perbarui detail lowongan' : 'Pasang lowongan pekerjaan'}
        description="Lowongan berstatus terbit akan langsung tampil di halaman publik Lokalin."
        actions={
          <Link to="/penjual/lowongan" className="btn-app btn-app--ghost">
            Kembali
          </Link>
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
          Judul pekerjaan
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={140}
            required
            placeholder="Contoh: Barista Paruh Waktu"
          />
        </label>

        <label className="field field--full">
          Deskripsi pekerjaan
          <textarea
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            minLength={20}
            maxLength={5000}
            required
            placeholder="Jelaskan tanggung jawab dan lingkungan kerja"
          />
        </label>

        <label className="field field--full">
          Kualifikasi <span>(opsional)</span>
          <textarea
            name="requirements"
            rows={4}
            value={form.requirements}
            onChange={handleChange}
            maxLength={5000}
            placeholder="Satu syarat per baris"
          />
        </label>

        <label className="field">
          Lokasi
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            maxLength={160}
            required
            placeholder="Kota, Provinsi"
          />
        </label>

        <label className="field">
          Jenis pekerjaan
          <select name="employmentType" value={form.employmentType} onChange={handleChange}>
            {Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Jumlah posisi
          <input
            type="number"
            name="positionsAvailable"
            min="1"
            max="999"
            value={form.positionsAvailable}
            onChange={handleChange}
            required
          />
        </label>

        <label className="field">
          Batas lamaran <span>(opsional)</span>
          <input
            type="date"
            name="applicationDeadline"
            value={form.applicationDeadline}
            onChange={handleChange}
          />
        </label>

        <label className="field">
          Gaji minimum (Rp) <span>(opsional)</span>
          <input
            type="number"
            name="salaryMin"
            min="0"
            value={form.salaryMin}
            onChange={handleChange}
            placeholder="1500000"
          />
        </label>

        <label className="field">
          Gaji maksimum (Rp) <span>(opsional)</span>
          <input
            type="number"
            name="salaryMax"
            min="0"
            value={form.salaryMax}
            onChange={handleChange}
            placeholder="2200000"
          />
        </label>

        <label className="field">
          Kontak pelamar
          <input
            type="text"
            name="contactInfo"
            value={form.contactInfo}
            onChange={handleChange}
            maxLength={160}
            placeholder="Nomor telepon atau email"
          />
        </label>

        <label className="field">
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="DRAFT">Simpan sebagai draft</option>
            <option value="PUBLISHED">Terbitkan sekarang</option>
          </select>
        </label>

        <label className="field field--full">
          Cara melamar <span>(wajib jika kontak kosong)</span>
          <textarea
            name="howToApply"
            rows={3}
            value={form.howToApply}
            onChange={handleChange}
            maxLength={1000}
            placeholder="Contoh: Kirim CV ke alamat toko pada jam kerja"
          />
        </label>

        <div className="form-grid__actions">
          <button type="submit" className="btn-app btn-app--primary" disabled={saving}>
            {saving ? 'Menyimpan...' : isEdit ? 'Simpan perubahan' : 'Simpan lowongan'}
          </button>
        </div>
      </form>
    </>
  );
}
