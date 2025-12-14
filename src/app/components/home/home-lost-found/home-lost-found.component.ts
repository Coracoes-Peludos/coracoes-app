import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { Pet, getPetFilterItems } from '@components/pets/models/Pet';
import { PetCardComponent } from '@components/pets/pet-card/pet-card.component';
import { FilterComponent } from '@components/shared/filter/filter.component';
import {
  PaginationConfig,
  getDefaultPaginationConfig,
} from '@components/shared/models/paginationConfig';
import { PaginationComponent } from '@components/shared/pagination/pagination.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-home-lost-found',
  standalone: true,
  imports: [
    FilterComponent,
    PaginationComponent,
    PetCardComponent,
    FormsModule,
  ],
  templateUrl: './home-lost-found.component.html',
  styleUrl: './home-lost-found.component.css',
})
export class HomeLostFoundComponent {
  private paginationService = inject(PaginationService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cr = inject(ChangeDetectorRef);

  items = getPetFilterItems(false);
  selectedFilters: Record<string, string[]> = {};
  paginationConfig: PaginationConfig = {
    ...getDefaultPaginationConfig(),
    pageSize: 8,
  };

  pageSizeOptions: number[] = [8, 16, 24, 48];
  private searchSubject = new Subject<string>();

  termoBusca: string = '';
  pets: Pet[] = [];
  userPets: Pet[] = [];
  isLoading: boolean = false;
  activeTab: 'all' | 'myPets' = 'all';
  currentUser: any;

  ngOnInit(): void {
    this.isLoading = true;
    this.currentUser = this.authService.getUser();

    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.getPets();
      });

    this.getPets();
    this.getUserPets();
  }

  onFilterChange(): void {
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  onSearchChange(): void {
    this.searchSubject.next(this.termoBusca);
  }

  limparBusca(): void {
    this.termoBusca = '';
    this.paginationConfig.pageNumber = 1;
    this.getPets();
  }

  private getPets() {
    this.pets = [];
    const params: any = {
      ...(this.selectedFilters['Espécie']?.length && {
        species: this.selectedFilters['Espécie'],
      }),
      statuses: this.selectedFilters['Status']?.length
        ? this.selectedFilters['Status']
        : ['PERDIDO', 'ACHADO', 'REUNIDO'],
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

  private getUserPets() {
    // Buscar apenas os pets reportados pelo usuário atual
    this.paginationService
      .getPagedData<Pet>(
        `animals/user/${this.currentUser.id}`,
        1,
        50, // Número alto para pegar todos os pets do usuário
        '',
        {}
      )
      .subscribe({
        next: (response) => {
          this.userPets = response.data.filter((pet) =>
            ['PERDIDO', 'ACHADO', 'REUNIDO'].includes(pet.adoptionStatus)
          );
        },
        error: (error) => {
          console.error('Erro ao buscar pets do usuário:', error);
        },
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

  reportPet() {
    this.router.navigate(['/report-pet']);
  }

  editPet(pet: Pet) {
    this.router.navigate(['/edit-pet', pet.id]);
  }

  markAsReunited(pet: Pet) {
    // Implementar lógica para marcar pet como reunido
    // Chamar serviço para atualizar status
  }

  switchTab(tab: 'all' | 'myPets') {
    this.activeTab = tab;
    this.paginationConfig.pageNumber = 1;

    if (tab === 'myPets') {
      // Usar a lista já carregada de userPets
      this.pets = this.userPets;
    } else {
      this.getPets();
    }
  }

  getDisplayedPets(): Pet[] {
    if (this.activeTab === 'myPets') {
      return this.userPets;
    }
    return this.pets;
  }

  hasUserPets(): boolean {
    return this.userPets.length > 0;
  }
}
