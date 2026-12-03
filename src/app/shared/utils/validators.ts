import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Regex aceitando pelo menos duas palavras
const FULL_NAME = /^\p{L}[\p{L}'-]*(\s+\p{L}[\p{L}'-]*)+$/u;

// Regex para celular brasileiro (DDD + 9 + 8 dígitos)
const BR_MOBILE = /^[1-9]{2}9\d{8}$/;

export function fullNameValidator(control: AbstractControl<string>): ValidationErrors | null {
  return FULL_NAME.test(control.value.trim()) ? null : { fullName: true };
}

export function minTrimmedLength(min: number): ValidatorFn {
  return (control: AbstractControl<string>) =>
    control.value.trim().length >= min ? null : { minTrimmedLength: { min } };
}

export function brMobileValidator(control: AbstractControl<string>): ValidationErrors | null {
  return BR_MOBILE.test(control.value.replace(/\D/g, '')) ? null : { brMobile: true };
}
