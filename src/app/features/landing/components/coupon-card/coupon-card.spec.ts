import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CouponService } from '../../../../core/services/coupon.service';
import { LeadService } from '../../../../core/services/lead.service';
import { CouponCard } from './coupon-card';

describe('CouponCard', () => {
  let fixture: ComponentFixture<CouponCard>;
  let el: HTMLElement;
  let create: ReturnType<typeof vi.fn>;
  let generate: ReturnType<typeof vi.fn>;

  const text = () => el.textContent!.replace(/\s+/g, ' ');
  const button = (label: string) => [...el.querySelectorAll('button')].find((b) => b.textContent!.includes(label))!;

  // Espera as promises dos services mockados resolverem antes de checar a tela
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };

  const fillAndSubmit = async () => {
    const values: Record<string, string> = {
      name: 'Ana Silva',
      restaurant: 'Cantina da Ana',
      phone: '21999998888',
      email: 'ana@cantina.com.br',
    };

    for (const [name, value] of Object.entries(values)) {
      const input = el.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    }

    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await settle();
  };

  const advance = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await settle();
  };

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    create = vi.fn().mockResolvedValue('created');
    generate = vi.fn().mockResolvedValue('BB30-ABCD2345');

    TestBed.configureTestingModule({
      providers: [
        { provide: LeadService, useValue: { create } },
        { provide: CouponService, useValue: { generate } },
      ],
    });
    fixture = TestBed.createComponent(CouponCard);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => vi.useRealTimers());

  it('começa o timer em 02:00 com o primeiro nome depois de enviar o formulário', async () => {
    await fillAndSubmit();

    expect(text()).toContain('02:00');
    expect(text()).toContain('Quase lá, Ana.');
  });

  it('vai descontando o tempo', async () => {
    await fillAndSubmit();
    await advance(22_000);

    expect(text()).toContain('01:38');
  });

  it('gera o cupom pelo celular quando o tempo acaba', async () => {
    await fillAndSubmit();
    await advance(120_000);

    expect(generate).toHaveBeenCalledWith('21999998888');
    expect(text()).toContain('Pronto, Ana.');
    expect(text()).toContain('BB30-ABCD2345');
  });

  it('mostra erro se não conseguir gerar e permite tentar de novo', async () => {
    generate.mockRejectedValueOnce(new Error('offline'));
    await fillAndSubmit();
    await advance(120_000);

    expect(text()).toContain('Não foi possível gerar seu cupom agora.');

    button('Tentar novamente').click();
    await settle();

    expect(text()).toContain('BB30-ABCD2345');
  });

  it('cadastro repetido que já tem cupom vai direto para o cupom', async () => {
    create.mockResolvedValue('existing');
    await fillAndSubmit();

    expect(generate).toHaveBeenCalledWith('21999998888', 1);
    expect(text()).toContain('BB30-ABCD2345');
    expect(text()).not.toContain('02:00');
  });

  it('cadastro repetido que ainda não passou pela fila volta para o timer', async () => {
    create.mockResolvedValue('existing');
    generate.mockRejectedValueOnce(new Error('permission-denied'));
    await fillAndSubmit();

    expect(text()).toContain('02:00');
  });

  it('volta para o formulário vazio ao clicar em "Usar outros dados"', async () => {
    await fillAndSubmit();
    await advance(120_000);

    button('Usar outros dados').click();
    await fixture.whenStable();

    expect(el.querySelector<HTMLInputElement>('input[name="name"]')!.value).toBe('');
    expect(text()).not.toContain('Pronto, Ana.');
  });
});
