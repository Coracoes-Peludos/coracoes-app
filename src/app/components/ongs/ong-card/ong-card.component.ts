import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { getFirstAddress, getSocialIcon } from '@utils/utils';
import { SafeHtmlPipe } from '../../../utils/pipes/html-sanitizer.pipe';
import { Address, Ong } from '../models/Ong';

@Component({
  selector: 'app-ong-card',
  standalone: true,
  imports: [CommonModule, SafeHtmlPipe],
  templateUrl: './ong-card.component.html',
  styleUrls: ['./ong-card.component.css'],
})
export class OngCardComponent implements OnInit {
  private router = inject(Router);
  @Input() ong!: Ong;

  ngOnInit(): void {
    console.log(this.ong);
  }

  getAddress(addresses: Address[]): string {
    return getFirstAddress(addresses);
  }

  getIcon(name: string): string {
    return getSocialIcon(name);
  }

  view() {
    this.router.navigate(['/ong/view', this.ong.id, 'user', '/ong']);
  }
}
