import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import {
  getDefaultPaginationConfig,
  PaginationConfig,
} from '@components/shared/models/paginationConfig';
import {
  PagedResponse,
  PaginationService,
} from '@components/shared/pagination/pagination.service';
import { SkeletonModule } from 'primeng/skeleton';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { PaginationComponent } from '../shared/pagination/pagination.component';
import { Ong } from './models/Ong';
import { OngCardComponent } from './ong-card/ong-card.component';

@Component({
  selector: 'app-ongs',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    FormsModule,
    OngCardComponent,
    PaginationComponent,
    SkeletonModule,
    LoadingComponent,
  ],
  templateUrl: './ongs.html',
  styleUrl: './ongs.css',
})
export class Ongs implements OnInit {
  private paginationService = inject(PaginationService);
  ongs: Ong[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;

  paginationConfig: PaginationConfig = getDefaultPaginationConfig();

  private searchSubject = new Subject<string>();

  ngOnInit(): void {
    this.isLoading = true;
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.carregarOngs();
      });

    this.carregarOngs();
  }

  carregarOngs(): void {
    this.isLoading = true;
    this.paginationService
      .getPagedData<Ong>(
        'organizations/paginated',
        this.paginationConfig.pageNumber,
        this.paginationConfig.pageSize,
        this.searchTerm,
        { status: 'ATIVO' }
      )
      .subscribe({
        next: (response: PagedResponse<Ong>) => {
          this.ongs = response.data;
          this.paginationConfig =
            this.paginationService.createPaginationConfig(response);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erro ao carregar ONGs:', error);
          this.isLoading = false;
        },
      });
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onPageChange(page: number): void {
    this.paginationConfig.pageNumber = page;
    this.carregarOngs();
  }

  onPageSizeChange(pageSize: number): void {
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.pageNumber = 1;
    this.carregarOngs();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.paginationConfig.pageNumber = 1;
    this.carregarOngs();
  }
}
