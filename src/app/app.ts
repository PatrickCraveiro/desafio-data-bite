import { Component, OnInit, inject } from '@angular/core';
import { EventService } from './core/services/event.service';
import { Footer } from './features/landing/components/footer/footer';
import { Header } from './features/landing/components/header/header';
import { Hero } from './features/landing/components/hero/hero';

@Component({
  selector: 'app-root',
  imports: [Header, Hero, Footer],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly eventService = inject(EventService);

  ngOnInit(): void {
    this.eventService.trackPageView();
  }
}
