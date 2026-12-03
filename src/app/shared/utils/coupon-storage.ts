export interface SavedCoupon {
  name: string;
  phone: string;
  endAt: number;
  code: string;
}

const STORAGE_KEY = 'databite-coupon';

// Carrega dados do cupom via local storage
export function loadCoupon(): SavedCoupon | null {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
}

// Salva dados do cupom via local storage
export function saveCoupon(coupon: SavedCoupon): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(coupon));
}

// Limpa dados do cupom via local storage
export function clearCoupon(): void {
  localStorage.removeItem(STORAGE_KEY);
}
