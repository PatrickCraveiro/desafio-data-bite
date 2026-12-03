export interface SavedCoupon {
  name: string;
  phone: string;
  endAt: number;
  code: string;
}

const STORAGE_KEY = 'databite-coupon';

// Carrega dados do cupom via local storage
export function loadCoupon(): SavedCoupon | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return saved?.phone ? saved : null;
  } catch {
    return null;
  }
}

// Salva dados do cupom via local storage
export function saveCoupon(coupon: SavedCoupon): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coupon));
  } catch {}
}

// Limpa dados do cupom via local storage
export function clearCoupon(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
