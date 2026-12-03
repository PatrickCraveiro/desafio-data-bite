import { clearCoupon, loadCoupon, saveCoupon } from './coupon-storage';

describe('coupon-storage', () => {
  const coupon = { name: 'Ana Silva', phone: '21999998888', endAt: 1000, code: 'BB30-ABCD2345' };

  beforeEach(() => localStorage.clear());

  it('salva e carrega o andamento do cupom', () => {
    saveCoupon(coupon);
    expect(loadCoupon()).toEqual(coupon);
  });

  it('retorna null quando não tem nada salvo', () => {
    expect(loadCoupon()).toBeNull();
  });

  it('retorna null quando o dado está corrompido', () => {
    localStorage.setItem('databite-coupon', '{quebrado');
    expect(loadCoupon()).toBeNull();
  });

  it('limpa o andamento salvo', () => {
    saveCoupon(coupon);
    clearCoupon();
    expect(loadCoupon()).toBeNull();
  });
});
