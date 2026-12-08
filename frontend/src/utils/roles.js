export const ROLE_ADMIN = 'ADMIN';
export const ROLE_SELLER = 'SELLER';
export const ROLE_BUYER = 'BUYER';

export const ROLE_LABELS = {
  [ROLE_ADMIN]: 'Admin',
  [ROLE_SELLER]: 'Penjual',
  [ROLE_BUYER]: 'Pembeli'
};

export const ROLE_HOME = {
  [ROLE_ADMIN]: '/admin',
  [ROLE_SELLER]: '/penjual',
  [ROLE_BUYER]: '/pembeli'
};

export function homePathForRole(role) {
  return ROLE_HOME[role] || '/';
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || 'Pengguna';
}
