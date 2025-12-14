import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ong } from '@components/ongs/models/Ong';
import { OngsServices } from '@components/ongs/ongs.service';
import { FilterComponent } from '@components/shared/filter/filter.component';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import {
  getDefaultPaginationConfig,
  PaginationConfig,
} from '@components/shared/models/paginationConfig';
import { PaginationComponent } from '@components/shared/pagination/pagination.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { getPetFilterItems, Pet } from './models/Pet';
import { PetCardComponent } from './pet-card/pet-card.component';

@Component({
  selector: 'app-pets',
  imports: [
    PetCardComponent,
    FilterComponent,
    PaginationComponent,
    FormsModule,
    LoadingComponent,
    NgClass,
    RouterLink,
  ],
  standalone: true,
  templateUrl: './pets.html',
  styleUrl: './pets.css',
})
export class Pets implements OnInit {
  private paginationService = inject(PaginationService);
  private cr = inject(ChangeDetectorRef);
  private ongService = inject(OngsServices);
  private route = inject(ActivatedRoute);

  items = getPetFilterItems(false);
  selectedFilters: Record<string, string[]> = {};
  paginationConfig: PaginationConfig = {
    ...getDefaultPaginationConfig(),
    pageSize: 4,
  };

  pageSizeOptions: number[] = [4, 12, 24, 48];
  private searchSubject = new Subject<string>();

  pets: Pet[] = [];
  ongs: Ong[] = [];
  isLoading: boolean = false;
  searchTerm: string = '';

  async ngOnInit(): Promise<void> {
    this.isLoading = true;
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.getPets();
      });

    await this.getOngs();
  }

  async getOngs() {
    this.ongService.getActiveOngsWithAvailablePets().subscribe({
      next: (ongs) => {
        if (!ongs.success) return;
        this.ongs = ongs.data ?? [];

        const ongFilterItems = this.ongs?.map((ong) => ({
          id: ong.id ?? '',
          title: ong.name,
        }));

        this.items = [
          {
            title: 'ONG',
            expanded: false,
            items: ongFilterItems,
          },
          ...this.items,
        ];
        this.checkRouteParams();
        this.getPets();
        this.cr.detectChanges();
      },
      error: () => {
        this.cr.detectChanges();
      },
    });
  }
  private checkRouteParams(): void {
    this.route.queryParams.subscribe((params) => {
      const ongId = params['ongId'];
      if (ongId) {
        this.applyPreselectedOng(ongId);
      }
    });
  }

  private applyPreselectedOng(ongId: string): void {
    const statusGroup = this.items.find((item) => item.title === 'ONG');
    if (statusGroup) {
      const statusExists = statusGroup.items.some((item) => item.id === ongId);
      if (statusExists) {
        statusGroup.expanded = true;
        this.selectedFilters['ONG'] = [ongId];
      }
    }
  }

  onFilterChange(): void {
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  private getPets() {
    this.pets = [];
    this.isLoading = true;

    const params: any = {
      ...(this.selectedFilters['ONG']?.length && {
        ongIds: this.selectedFilters['ONG'],
      }),
      ...(this.selectedFilters['Espécie']?.length && {
        species: this.selectedFilters['Espécie'],
      }),
      statuses: this.selectedFilters['Status']?.length
        ? this.selectedFilters['Status']
        : ['DISPONIVEL', 'EMPROCESSO'],
      ...(this.selectedFilters['Idade aproximada']?.length && {
        ages: this.selectedFilters['Idade aproximada'],
      }),
      ...(this.selectedFilters['Porte']?.length && {
        sizes: this.selectedFilters['Porte'],
      }),
      ...(this.selectedFilters['Sexo']?.length && {
        genders: this.selectedFilters['Sexo'],
      }),
      ...(this.selectedFilters['Cor predominante']?.length && {
        colors: this.selectedFilters['Cor predominante'],
      }),
    };

    this.paginationService
      .getPagedData<Pet>(
        'animals/paginated',
        this.paginationConfig.pageNumber,
        this.paginationConfig.pageSize,
        this.searchTerm,
        params
      )
      .subscribe({
        next: (response) => {
          this.pets = response.data;
          this.paginationConfig =
            this.paginationService.createPaginationConfig(response);
          this.isLoading = false;
          this.cr.detectChanges();
        },
        error: () => (this.isLoading = false),
      });
  }

  onPageChange(page: number): void {
    this.paginationConfig.pageNumber = page;
    this.getPets();
  }

  onPageSizeChange(pageSize: number): void {
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }
}
