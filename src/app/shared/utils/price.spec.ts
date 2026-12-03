import { applyDiscount } from './price';

describe('applyDiscount', () => {
  it('aplica o desconto sem erro de ponto flutuante', () => {
    expect(applyDiscount(299, 30)).toBe(209.3);
  });

  it('mantém o preço quando não tem desconto', () => {
    expect(applyDiscount(299, 0)).toBe(299);
  });

  it('zera o preço com 100% de desconto', () => {
    expect(applyDiscount(299, 100)).toBe(0);
  });

  it('arredonda pro centavo mais próximo', () => {
    expect(applyDiscount(99.99, 15)).toBe(84.99);
  });
});
