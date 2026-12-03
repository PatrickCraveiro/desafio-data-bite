import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeadService } from '../../../../../core/services/lead.service';
import { CouponForm } from './coupon-form';

describe('CouponForm', () => {
  let fixture: ComponentFixture<CouponForm>;
  let el: HTMLElement;
  const create = vi.fn();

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

  const fillValid = async () => {
    await type('name', 'Ana Silva');
    await type('restaurant', 'Cantina da Ana');
    await type('phone', '21999998888');
    await type('email', 'ana@cantina.com.br');
  };

  beforeEach(async () => {
    create.mockReset().mockResolvedValue('created');
    TestBed.configureTestingModule({ providers: [{ provide: LeadService, useValue: { create } }] });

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

    await fillValid();

    expect(input('phone').value).toBe('(21) 99999-8888');
    expect(button().disabled).toBe(false);
  });

  it('envia os dados do formulário pro cadastro', async () => {
    await fillValid();
    button().click();
    await fixture.whenStable();

    expect(create).toHaveBeenCalledWith({
      name: 'Ana Silva',
      restaurant: 'Cantina da Ana',
      phone: '(21) 99999-8888',
      email: 'ana@cantina.com.br',
    });
  });

  it('mostra "Enviando..." e trava o botão enquanto salva', async () => {
    create.mockReturnValue(new Promise(() => {}));
    await fillValid();
    button().click();
    await fixture.whenStable();

    expect(button().textContent!.trim()).toBe('Enviando...');
    expect(button().disabled).toBe(true);
  });

  it('mostra o erro e libera o botão pra tentar de novo se falhar', async () => {
    create.mockRejectedValue(new Error('offline'));
    await fillValid();
    button().click();
    await fixture.whenStable();

    expect(el.textContent).toContain('Não foi possível enviar agora');
    expect(button().disabled).toBe(false);
  });
});
