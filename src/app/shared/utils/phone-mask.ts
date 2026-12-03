export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function maskPhone(value: string, deleting = false): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (!digits) return '';
  if (digits.length < 2) return `(${digits}`;

  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);

  // Quando a pessoa tá apagando, não coloco o separador do fim. Senão o backspace apaga o "-", a máscara coloca de volta e o campo trava
  if (!number) return deleting ? `(${ddd}` : `(${ddd}) `;

  // Até 10 dígitos formata como fixo e no 11º vira celular, porque enquanto a pessoa digita não dá pra saber qual dos dois vai ser
  const splitAt = digits.length === 11 ? 5 : 4;
  const start = number.slice(0, splitAt);
  const end = number.slice(splitAt);

  if (!end) return start.length === 4 && !deleting ? `(${ddd}) ${start}-` : `(${ddd}) ${start}`;
  return `(${ddd}) ${start}-${end}`;
}
