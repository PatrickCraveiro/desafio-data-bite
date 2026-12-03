import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CouponForm } from './coupon-form';

describe('CouponForm', () => {
  let fixture: ComponentFixture<CouponForm>;
  let el: HTMLElement;

  const input = (name: string) => el.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  const button = () => el.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  const type = async (name: string, value: string) => {
    input(name).value = value;
    input(name).dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    await fixture.whenStable();
  };

  const leave = async (name: string) => {
    input(name).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(CouponForm);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('aplica a máscara no celular enquanto digita', async () => {
    await type('phone', '222222');
    expect(input('phone').value).toBe('(22) 2222-');
  });

  it('mostra o erro do nome só depois de sair do campo', async () => {
    await type('name', 'Abc');
    expect(el.textContent).not.toContain('Por favor, insira seu nome completo');

    await leave('name');
    expect(el.textContent).toContain('Por favor, insira seu nome completo');
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
  });

  it('só habilita o botão com todos os campos válidos', async () => {
    expect(button().disabled).toBe(true);

    await type('name', 'Ana Silva');
    await type('restaurant', 'Cantina da Ana');
    await type('phone', '21999998888');
    await type('email', 'ana@cantina.com.br');

    expect(input('phone').value).toBe('(21) 99999-8888');
    expect(button().disabled).toBe(false);
  });
});
