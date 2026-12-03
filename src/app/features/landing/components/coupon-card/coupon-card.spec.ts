import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CouponCard } from './coupon-card';

describe('CouponCard', () => {
  let fixture: ComponentFixture<CouponCard>;
  let el: HTMLElement;

  const text = () => el.textContent!.replace(/\s+/g, ' ');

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
    await fixture.whenStable();
  };

  const advance = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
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

  it('mostra o cupom quando o tempo acaba', async () => {
    await fillAndSubmit();
    await advance(120_000);

    expect(text()).toContain('Pronto, Ana.');
    expect(text()).toContain('BLACKBITE30');
  });

  it('volta pro formulário vazio ao clicar em "Usar outros dados"', async () => {
    await fillAndSubmit();
    await advance(120_000);

    const restart = [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('Usar outros dados'))!;
    restart.click();
    await fixture.whenStable();

    expect(el.querySelector<HTMLInputElement>('input[name="name"]')!.value).toBe('');
    expect(text()).not.toContain('Pronto, Ana.');
  });
});
