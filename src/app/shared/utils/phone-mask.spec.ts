import { maskPhone } from './phone-mask';

describe('maskPhone', () => {
  it('formata o DDD enquanto digita', () => {
    expect(maskPhone('2')).toBe('(2');
    expect(maskPhone('21')).toBe('(21) ');
  });

  it('já coloca o hífen quando completa os 4 primeiros dígitos', () => {
    expect(maskPhone('222222')).toBe('(22) 2222-');
  });

  it('formata fixo com 10 dígitos e celular com 11', () => {
    expect(maskPhone('2122223333')).toBe('(21) 2222-3333');
    expect(maskPhone('21999998888')).toBe('(21) 99999-8888');
  });

  it('não devolve o separador quando a pessoa tá apagando', () => {
    expect(maskPhone('(22) 2222', true)).toBe('(22) 2222');
    expect(maskPhone('(22)', true)).toBe('(22');
  });

  it('ignora letras e corta no 11º dígito', () => {
    expect(maskPhone('21a9999988887777')).toBe('(21) 99999-8888');
  });
});
