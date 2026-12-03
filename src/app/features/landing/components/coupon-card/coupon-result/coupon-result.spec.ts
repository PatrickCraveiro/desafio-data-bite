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

  it('avisa que o código foi copiado', async () => {
    const codeCopied = vi.fn();
    fixture.componentInstance.codeCopied.subscribe(codeCopied);

    copyButton().click();
    await fixture.whenStable();

    expect(codeCopied).toHaveBeenCalled();
  });

  it('abre o site da Databite em nova aba no CTA', () => {
    const link = el.querySelector<HTMLAnchorElement>('a')!;

    expect(link.textContent!.trim()).toBe('Cadastre seu restaurante');
    expect(link.href).toBe('https://www.databite.com.br/');
    expect(link.target).toBe('_blank');
  });

  it('não mostra "Copiado" se o navegador bloquear a cópia', async () => {
    writeText.mockRejectedValue(new Error('bloqueado'));
    const codeCopied = vi.fn();
    fixture.componentInstance.codeCopied.subscribe(codeCopied);

    copyButton().click();
    await fixture.whenStable();

    expect(copyButton().textContent!.trim()).toBe('Copiar');
    expect(codeCopied).not.toHaveBeenCalled();
  });
});
