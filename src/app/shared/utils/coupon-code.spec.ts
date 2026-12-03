import { generateCouponCode } from './coupon-code';

describe('generateCouponCode', () => {
  it('gera o código com o prefixo e 8 caracteres sem I, O, 0 e 1', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateCouponCode('BB30')).toMatch(/^BB30-[A-HJ-NP-Z2-9]{8}$/);
    }
  });

  it('gera códigos diferentes a cada chamada', () => {
    const codes = new Set(Array.from({ length: 1000 }, () => generateCouponCode('BB30')));
    expect(codes.size).toBe(1000);
  });
});
