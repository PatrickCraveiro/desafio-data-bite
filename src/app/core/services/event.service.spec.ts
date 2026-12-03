import { TestBed } from '@angular/core/testing';
import { EventService } from './event.service';

describe('EventService', () => {
  beforeEach(() => sessionStorage.clear());

  it('registra o page_view só uma vez por sessão', () => {
    const service = TestBed.inject(EventService);
    // Substitui o track para o teste não gravar no Firestore de verdade
    const track = vi.spyOn(service, 'track').mockImplementation(() => {});

    service.trackPageView();
    service.trackPageView();

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('page_view');
  });
});
