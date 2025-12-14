import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Footer } from './footer/footer';
import { Toolbar } from './toolbar/toolbar';

@Component({
  selector: 'app-layout',
  imports: [Footer, Toolbar, RouterOutlet, NgClass],
  standalone: true,
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private router = inject(Router);
  currentUrl = signal<string>('');

  showBackground = computed(
    () => this.currentUrl() !== '/painel/dashboard/home'
  );

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentUrl.set(event.urlAfterRedirects);
      });

    this.currentUrl.set(this.router.url);
  }
}
