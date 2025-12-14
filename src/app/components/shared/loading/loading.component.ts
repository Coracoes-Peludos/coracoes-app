import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css',
})
export class LoadingComponent implements OnInit {
  @Input() txt = 'Carregando detalhes...';

  paws: Array<{ top: string; left: string; rotate: string; delay: string }> =
    [];

  ngOnInit() {
    this.generateRandomPaws();
  }

  generateRandomPaws() {
    const numberOfPaws = 30;

    this.paws = Array.from({ length: numberOfPaws }).map(() => ({
      top: Math.floor(Math.random() * 100) + '%', // Posição vertical 0-100%
      left: Math.floor(Math.random() * 100) + '%', // Posição horizontal 0-100%
      rotate: Math.floor(Math.random() * 360) + 'deg', // Rotação aleatória
      delay: Math.random() * 3 + 's', // Atraso aleatório para não aparecerem todas juntas
    }));
  }
}
