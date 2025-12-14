import { Component } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-ong-card-skeleton',
  standalone: true,
  imports: [Skeleton],
  templateUrl: './ong-card-skeleton.component.html',
  styleUrl: './ong-card-skeleton.component.css',
})
export class OngCardSkeletonComponent {}
