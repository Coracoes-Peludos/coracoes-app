import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LostFoundPet } from '@components/pets/models/Pet';
import { PetCardComponent } from '@components/pets/pet-card/pet-card.component';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { AlertService } from '@utils/services/alert.service';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { User } from '../models/user.model';
import { UserManagementService } from '../user-management.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TableModule,
    TagModule,
    TooltipModule,
    LoadingComponent,
    PetCardComponent,
    ButtonModule,
  ],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css'],
})
export class UserProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paginationService = inject(PaginationService);
  private alert = inject(AlertService);
  private authService = inject(AuthService);
  private userService = inject(UserManagementService);

  user: User | null = null;
  userPets: LostFoundPet[] = [];
  loading = true;
  loadingPets = true;

  // Paginação para pets
  petsPage = 1;
  petsPageSize = 8;
  petsTotalCount = 0;

  // Verifica se o usuário logado é o mesmo que está sendo visualizado
  get isCurrentUser(): boolean {
    const currentUser = this.authService.getUser();
    return currentUser?.id === this.user?.id;
  }

  get isAdmin(): boolean {
    return this.authService.hasPermission(['ADMIN']);
  }

  ngOnInit(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.loadUser(userId);
      this.loadUserPets(userId);
    } else {
      // Se não tem ID na rota, redireciona para a lista
      this.router.navigate(['/painel/dashboard/admin/users']);
    }
  }

  loadUser(userId: string): void {
    this.loading = true;
    this.userService.getUserById(userId).subscribe((u) => {
      this.user = u.data;
      this.loading = false;
    });
  }

  loadUserPets(userId: string, page: number = 1): void {
    this.loadingPets = true;

    const params = {
      userId: userId,
      page: page,
      pageSize: this.petsPageSize,
    };

    this.paginationService
      .getPagedData<LostFoundPet>(
        'lostfound/paginated',
        page,
        this.petsPageSize,
        '', // sem busca
        params
      )
      .subscribe({
        next: (response) => {
          this.userPets = response.data;
          this.petsTotalCount = response.totalCount;
          this.loadingPets = false;
        },
        error: (error) => {
          console.error('Erro ao carregar pets do usuário:', error);
          this.alert.showMsg(
            'error',
            'Erro',
            'Não foi possível carregar os pets deste usuário'
          );
          this.loadingPets = false;
        },
      });
  }

  onPetsPageChange(page: number): void {
    this.petsPage = page;
    if (this.user) {
      this.loadUserPets(this.user.id, page);
    }
  }

  getPermissionDisplayName(permission: string): string {
    switch (permission) {
      case 'ADMIN':
        return 'Administrador';
      case 'ONG':
        return 'ONG';
      case 'ADOTANTE':
        return 'Adotante';
      case 'GESTOR_ONG':
        return 'Gestor ONG';
      case 'USUARIO_COMUM':
        return 'Colaborador';
      default:
        return permission;
    }
  }

  getPermissionSeverity(
    permission: string
  ):
    | 'success'
    | 'secondary'
    | 'info'
    | 'warn'
    | 'danger'
    | 'contrast'
    | undefined {
    switch (permission) {
      case 'ADMIN':
        return 'danger';
      case 'ONG':
        return 'info';
      case 'ADOTANTE':
        return 'success';
      case 'GESTOR_ONG':
        return 'warn';
      case 'USUARIO_COMUM':
        return 'contrast';
      default:
        return 'contrast';
    }
  }

  goBackToList(): void {
    if (this.isAdmin) {
      this.router.navigate(['/painel/dashboard/admin/users']);
    } else {
      this.router.navigate(['/painel/dashboard/home']);
    }
  }

  editProfile(): void {
    if (this.user && this.isCurrentUser) {
      this.router.navigate(['/painel/dashboard/profile/edit']);
    }
  }
}
