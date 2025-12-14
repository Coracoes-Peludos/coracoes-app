import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LoginModalComponent } from '@components/auth/login-modal/login-modal.component';
import { getPetFilterItems, LostFoundPet } from '@components/pets/models/Pet';
import { PetCardComponent } from '@components/pets/pet-card/pet-card.component';
import { FilterComponent } from '@components/shared/filter/filter.component';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import {
  getDefaultPaginationConfig,
  PaginationConfig,
} from '@components/shared/models/paginationConfig';
import { PaginationComponent } from '@components/shared/pagination/pagination.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { AlertService } from '@utils/services/alert.service';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-lost-found-pets',
  standalone: true,
  imports: [
    FilterComponent,
    PaginationComponent,
    PetCardComponent,
    FormsModule,
    LoginModalComponent,
    LoadingComponent,
  ],
  templateUrl: './lost-found.component.html',
  styleUrls: ['./lost-found.component.scss'],
})
export class LostFoundComponent implements OnInit {
  private paginationService = inject(PaginationService);
  private router = inject(Router);
  private cr = inject(ChangeDetectorRef);
  private alert = inject(AlertService);
  private authService = inject(AuthService);

  // PROPRIEDADES
  items = getPetFilterItems(false, true);
  selectedFilters: Record<string, string[]> = {};
  paginationConfig: PaginationConfig = {
    ...getDefaultPaginationConfig(),
    pageSize: 4,
  };
  pageSizeOptions: number[] = [4, 12, 24, 48];
  private searchSubject = new Subject<string>();
  showLoginModal = false;
  termoBusca: string = '';
  pets: LostFoundPet[] = [];
  isLoading: boolean = false;

  // PROPRIEDADES DO USUÁRIO
  isUserLoggedIn: boolean = false;
  currentUser: any = null;
  activeTab: 'all' | 'myPets' = 'all';

  ngOnInit(): void {
    this.isLoading = true;
    this.checkAuthStatus();

    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.getPets();
      });

    this.getPets();
  }

  private checkAuthStatus() {
    this.isUserLoggedIn =
      this.authService.isLoggedIn() &&
      this.authService.hasPermission(['ADMIN', 'USUARIO_COMUM']);

    if (this.isUserLoggedIn) {
      this.currentUser = this.authService.getUser();
    }
  }

  // MÉTODOS DE FILTRO E BUSCA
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

  // MÉTODO PRINCIPAL SIMPLIFICADO - USA O MESMO PAGINATE
  private getPets() {
    this.isLoading = true;
    this.pets = [];
    const user = this.authService.getUser();
    const params: any = {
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
      // ÚNICA DIFERENÇA: envia userId apenas na aba "Meus Pets"
      ...(this.activeTab === 'myPets' &&
        this.isUserLoggedIn && { userId: user?.id }),
    };

    this.paginationService
      .getPagedData<LostFoundPet>(
        'lostfound/paginated',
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

  // MÉTODOS DE NAVEGAÇÃO ENTRE TABS
  switchTab(tab: 'all' | 'myPets') {
    this.activeTab = tab;
    this.paginationConfig.pageNumber = 1;
    this.getPets(); // Sempre chama a API com os parâmetros corretos
  }

  // MÉTODOS AUXILIARES PARA TEMPLATE
  getEmptyStateImage(): string {
    if (this.isUserLoggedIn && this.activeTab === 'myPets') {
      return '@assets/img/lost-found-pet.png';
    }
    return '@assets/img/not-found.png';
  }

  getEmptyStateTitle(): string {
    if (this.isUserLoggedIn && this.activeTab === 'myPets') {
      return 'Nenhum report encontrado';
    }
    return 'Nenhum pet encontrado';
  }

  getEmptyStateMessage(): string {
    if (this.isUserLoggedIn && this.activeTab === 'myPets') {
      return 'Você ainda não fez nenhum report de pet achado ou perdido.';
    }
    return 'Tente ajustar os filtros ou verificar novamente mais tarde.';
  }

  shouldShowPagination(): boolean {
    return this.paginationConfig.totalCount > 0 && !this.isLoading;
  }

  // MÉTODOS DE AÇÃO
  editPet(pet: LostFoundPet) {
    this.router.navigate(['/painel/dashboard/gen-lost-found/edit', pet.id]);
  }

  markAsReunited(pet: LostFoundPet) {
    this.alert
      .showConfirm(
        'Marcar como Reunido',
        `Deseja marcar ${pet.name || 'este pet'} como reunido com seu dono?`,
        'Sim, marcar',
        'Cancelar'
      )
      .then((result: boolean) => {
        if (result) {
          // Implementar chamada API aqui
          this.alert.showMsg(
            'success',
            'Sucesso!',
            'Pet marcado como reunido!'
          );

          // Atualizar localmente
          const petIndex = this.pets.findIndex((p) => p.id === pet.id);
          if (petIndex !== -1) {
            this.pets[petIndex].status = 'ENCONTRADO';
          }
        }
      });
  }

  // MÉTODOS DE PAGINAÇÃO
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
    if (this.isUserLoggedIn) {
      this.navigateToReportPage();
    } else {
      this.showLoginModal = true;
    }
  }

  onLoginSuccess(userData: any) {
    if (userData.success) {
      this.checkAuthStatus();
      this.showLoginModal = false;

      if (this.authService.hasPermission(['ADMIN', 'USUARIO_COMUM'])) {
        this.alert.showMsg(
          'success',
          'Login realizado!',
          `Bem-vindo de volta, ${userData.name || 'usuário'}!`
        );
        // this.navigateToReportPage();
      }
    }
  }

  onRegisterSuccess(userData: any) {
    this.alert.showMsg(
      'success',
      'Cadastro realizado',
      `Bem-vindo, ${
        userData?.name || 'usuário'
      }! Seu cadastro foi concluído com sucesso.`
    );
  }

  onCloseModal() {
    this.showLoginModal = false;
  }

  private navigateToReportPage() {
    this.router.navigate(['/painel/dashboard/gen-lost-found/add']);
  }
}
