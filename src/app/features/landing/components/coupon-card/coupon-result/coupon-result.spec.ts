import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CouponResult } from './coupon-result';

describe('CouponResult', () => {
  let fixture: ComponentFixture<CouponResult>;
  let el: HTMLElement;
  const writeText = vi.fn();

  const copyButton = () =>
    [...el.querySelectorAll('button')].find((button) => button.textContent!.includes('Cop'))!;

  beforeEach(async () => {
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    fixture = TestBed.createComponent(CouponResult);
    fixture.componentRef.setInput('firstName', 'Ana');
    fixture.componentRef.setInput('code', 'BB30-ABCD2345');
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('copia o código do cupom e mostra "Copiado"', async () => {
    copyButton().click();
    await fixture.whenStable();

    expect(writeText).toHaveBeenCalledWith('BB30-ABCD2345');
    expect(copyButton().textContent!.trim()).toBe('Copiado ✓');
  });

  it('não mostra "Copiado" se o navegador bloquear a cópia', async () => {
    writeText.mockRejectedValue(new Error('bloqueado'));

    copyButton().click();
    await fixture.whenStable();

    expect(copyButton().textContent!.trim()).toBe('Copiar');
  });
});
