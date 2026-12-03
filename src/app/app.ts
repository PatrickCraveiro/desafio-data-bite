import { Component } from '@angular/core';
import { Header } from './features/landing/components/header/header';
import { Hero } from './features/landing/components/hero/hero';

@Component({
  selector: 'app-root',
  imports: [Header, Hero],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
