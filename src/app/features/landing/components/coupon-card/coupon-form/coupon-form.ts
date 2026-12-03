import { Component, inject, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { maskPhone } from '../../../../../shared/utils/phone-mask';
import { brMobileValidator, fullNameValidator, minTrimmedLength } from '../../../../../shared/utils/validators';

@Component({
  selector: 'app-coupon-form',
  imports: [ReactiveFormsModule],
  templateUrl: './coupon-form.html',
})
export class CouponForm {
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, fullNameValidator]],
    restaurant: ['', [Validators.required, minTrimmedLength(3)]],
    phone: ['', [Validators.required, brMobileValidator]],
    email: ['', [Validators.required, Validators.email]],
  });

  // O erro só aparece depois de realizar um clique fora do input, para não acusar erro antes de preencher o dado
  protected hasError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const deleting = (event as InputEvent).inputType?.startsWith('delete') ?? false;
    this.form.controls.phone.setValue(maskPhone(input.value, deleting));
  }

  readonly submitted = output<string>();

  protected onSubmit(): void {
    console.log('Cupom liberado');
    this.submitted.emit(this.form.controls.name.value);
  }
}
