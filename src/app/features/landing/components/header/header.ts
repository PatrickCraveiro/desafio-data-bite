import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  host: { class: 'sticky top-0 z-10 block px-6 pt-4' },
})
export class Header {
  protected scrollToForm(): void {
    document.getElementById('cupom')?.scrollIntoView({ behavior: 'smooth' });
  }
}
