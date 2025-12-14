import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { FilterComponent } from '@components/shared/filter/filter.component';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import {
  getDefaultPaginationConfig,
  PaginationConfig,
} from '@components/shared/models/paginationConfig';
import { PaginationComponent } from '@components/shared/pagination/pagination.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { CheckboxModule } from 'primeng/checkbox';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { getPetFilterItems, Pet } from '../models/Pet';
import { PetCardComponent } from '../pet-card/pet-card.component';

@Component({
  selector: 'app-pets-gen',
  standalone: true,
  imports: [
    IconFieldModule,
    InputTextModule,
    InputIconModule,
    CheckboxModule,
    FormsModule,
    PetCardComponent,
    FilterComponent,
    PaginationComponent,
    RouterLink,
    LoadingComponent,
  ],
  templateUrl: './pets-gen.component.html',
  styleUrl: './pets-gen.component.css',
})
export class PetsGenComponent implements OnInit {
  private userService = inject(AuthService);
  private paginationService = inject(PaginationService);
  private cr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  paginationConfig: PaginationConfig = {
    ...getDefaultPaginationConfig(),
    pageSize: 6,
  };
  pageSizeOptions: number[] = [6, 12, 24, 48];
  private searchSubject = new Subject<string>();

  termoBusca: string = '';
  isLoading: boolean = false;
  first = 0;
  rows = 5;

  selectedFilters: Record<string, string[]> = {};

  items = getPetFilterItems(true);

  pets: Pet[] = [];

  ngOnInit(): void {
    this.isLoading = true;
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.getPets();
      });
    this.checkRouteParams();
    this.getPets();
  }

  private checkRouteParams(): void {
    this.route.queryParams.subscribe((params) => {
      const status = params['status'];
      if (status) {
        this.applyPreselectedStatus(status);
      }
    });
  }

  private applyPreselectedStatus(status: string): void {
    const statusGroup = this.items.find((item) => item.title === 'Status');
    if (statusGroup) {
      const statusExists = statusGroup.items.some((item) => item.id === status);
      if (statusExists) {
        statusGroup.expanded = true;
        this.selectedFilters['Status'] = [status];
      }
    }
  }

  private getPets() {
    const user = this.userService.getUser();
    this.isLoading = true;
    this.pets = [];

    const params: any = {
      ...(user?.ongId && { ongIds: [user.ongId] }),
      ...(this.selectedFilters['Espécie']?.length && {
        species: this.selectedFilters['Espécie'],
      }),
      ...(this.selectedFilters['Status']?.length && {
        statuses: this.selectedFilters['Status'],
      }),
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
        this.termoBusca,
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

  onSearchChange(): void {
    this.searchSubject.next(this.termoBusca);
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

  limparBusca(): void {
    this.termoBusca = '';
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  toggleFilter(group: string, id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (!this.selectedFilters[group]) {
      this.selectedFilters[group] = [];
    }

    if (checked) {
      if (!this.selectedFilters[group].includes(id)) {
        this.selectedFilters[group].push(id);
      }
    } else {
      this.selectedFilters[group] = this.selectedFilters[group].filter(
        (x) => x !== id
      );
    }

    this.onFilterChange();
  }

  isChecked(group: string, id: string): boolean {
    return this.selectedFilters[group]?.includes(id) ?? false;
  }

  onFilterChange(): void {
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  toggleExpand(menu: any): void {
    menu.expanded = !menu.expanded;
  }

  limparFiltros(): void {
    this.selectedFilters = {};
    this.items.forEach((item) => (item.expanded = false));
    this.paginationConfig.pageNumber = 1;
    this.termoBusca = '';
    this.getPets();
  }

  navigate(rota: string) {
    this.router.navigate([rota]);
  }
}
