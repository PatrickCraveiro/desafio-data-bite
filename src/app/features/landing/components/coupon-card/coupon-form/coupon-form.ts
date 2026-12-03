import { Component, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeadService } from '../../../../../core/services/lead.service';
import { maskPhone, onlyDigits } from '../../../../../shared/utils/phone-mask';
import { brMobileValidator, fullNameValidator, minTrimmedLength } from '../../../../../shared/utils/validators';

export interface SubmittedLead {
  name: string;
  phone: string;
  existing: boolean;
}

@Component({
  selector: 'app-coupon-form',
  imports: [ReactiveFormsModule],
  templateUrl: './coupon-form.html',
})
export class CouponForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly leadService = inject(LeadService);

  protected readonly form = this.fb.group({
    // Nome completo para personalizar a fila e o cupom, e para o comercial saber com quem falar caso não seja utilizado o cupom
    name: ['', [Validators.required, fullNameValidator]],
    // Nome do restaurante para qualificar o lead, com mínimo de 3 caracteres para evitar valor sem sentido
    restaurant: ['', [Validators.required, minTrimmedLength(3)]],
    // Celular porque o WhatsApp é o canal mais usado com donos de restaurante, também serve de ID para limitar um cupom por pessoa
    phone: ['', [Validators.required, brMobileValidator]],
    // E-mail como canal formal para enviar proposta e contrato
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

  readonly submitted = output<SubmittedLead>();

  protected readonly submitting = signal(false);
  protected readonly submitError = signal(false);

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid || this.submitting()) return;

    this.submitting.set(true);
    this.submitError.set(false);

    try {
      const lead = this.form.getRawValue();
      const result = await this.leadService.create(lead);
      this.submitted.emit({ name: lead.name, phone: onlyDigits(lead.phone), existing: result === 'existing' });
    } catch {
      this.submitError.set(true);
    } finally {
      this.submitting.set(false);
    }
  }
}
