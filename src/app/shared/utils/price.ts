// Util para calcular o preço com desconto aplicado
export function applyDiscount(price: number, percent: number): number {
  return Math.round(price * (100 - percent)) / 100;
}
