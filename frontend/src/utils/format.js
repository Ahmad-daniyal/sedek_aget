export const EMPLOYMENT_LABELS = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  FREELANCE: 'Freelance',
  CONTRACT: 'Kontrak'
};

export const JOB_STATUS_LABELS = {
  DRAFT: 'Draft',
  PUBLISHED: 'Dipublikasikan',
  CLOSED: 'Ditutup'
};

export const STORE_STATUS_LABELS = {
  PENDING: 'Menunggu verifikasi',
  ACTIVE: 'Aktif',
  SUSPENDED: 'Ditangguhkan',
  CLOSED: 'Tutup'
};

export function formatRupiah(value) {
  if (value === null || value === undefined) return '-';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
}

export function formatSalary(min, max) {
  if (!min && !max) return 'Gaji tidak disebutkan';
  if (min && max) return `${formatRupiah(min)} - ${formatRupiah(max)}`;
  if (min) return `Mulai ${formatRupiah(min)}`;
  return `Hingga ${formatRupiah(max)}`;
}

export function formatDate(value) {
  if (!value) return '-';

  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function employmentLabel(type) {
  return EMPLOYMENT_LABELS[type] || type || '-';
}

export function jobStatusLabel(status) {
  return JOB_STATUS_LABELS[status] || status;
}

export function storeStatusLabel(status) {
  return STORE_STATUS_LABELS[status] || status;
}
