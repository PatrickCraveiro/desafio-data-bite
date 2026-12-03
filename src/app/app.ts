import { Component } from '@angular/core';
import { Header } from './features/landing/components/header/header';

@Component({
  selector: 'app-root',
  imports: [Header],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
