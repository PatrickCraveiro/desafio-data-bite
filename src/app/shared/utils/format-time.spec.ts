import { formatTime } from './format-time';

describe('formatTime', () => {
  it('formata em MM:SS', () => {
    expect(formatTime(120_000)).toBe('02:00');
    expect(formatTime(98_000)).toBe('01:38');
    expect(formatTime(0)).toBe('00:00');
  });

  it('arredonda pra cima, pra não mostrar 00:00 com tempo ainda sobrando', () => {
    expect(formatTime(400)).toBe('00:01');
    expect(formatTime(59_001)).toBe('01:00');
  });
});
