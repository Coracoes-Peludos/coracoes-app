import { NgOptimizedImage } from '@angular/common';
import { Component, signal } from '@angular/core';
import { environment } from '@env/env';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [NgOptimizedImage],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly email = signal(environment.EMAIL_SUPORTE);
}
