import { FormControl } from '@angular/forms';
import { brMobileValidator, fullNameValidator, minTrimmedLength } from './validators';

const control = (value: string) => new FormControl(value, { nonNullable: true });

describe('fullNameValidator', () => {
  it('aceita nome e sobrenome', () => {
    expect(fullNameValidator(control('Ana Silva'))).toBeNull();
    expect(fullNameValidator(control('J S'))).toBeNull();
    expect(fullNameValidator(control("João D'Ávila Ana-Maria"))).toBeNull();
  });

  it('recusa só um nome, número ou vazio', () => {
    expect(fullNameValidator(control('Abc'))).toEqual({ fullName: true });
    expect(fullNameValidator(control('Ana 123'))).toEqual({ fullName: true });
    expect(fullNameValidator(control('   '))).toEqual({ fullName: true });
  });
});

describe('minTrimmedLength', () => {
  it('conta só os caracteres de verdade, sem os espaços das pontas', () => {
    expect(minTrimmedLength(3)(control('Bar'))).toBeNull();
    expect(minTrimmedLength(3)(control('  ab  '))).toEqual({ minTrimmedLength: { min: 3 } });
  });
});

describe('brMobileValidator', () => {
  it('aceita celular com DDD, com ou sem máscara', () => {
    expect(brMobileValidator(control('(21) 99999-8888'))).toBeNull();
    expect(brMobileValidator(control('21999998888'))).toBeNull();
  });

  it('recusa fixo, DDD com zero ou número incompleto', () => {
    expect(brMobileValidator(control('(21) 2222-3333'))).toEqual({ brMobile: true });
    expect(brMobileValidator(control('(01) 99999-8888'))).toEqual({ brMobile: true });
    expect(brMobileValidator(control('(21) 9999'))).toEqual({ brMobile: true });
  });
});
