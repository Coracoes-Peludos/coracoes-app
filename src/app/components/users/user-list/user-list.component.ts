import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { Column } from '@components/shared/models/primeng';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { AlertService } from '@utils/services/alert.service';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { User } from '../models/user.model';
import { UserManagementService } from '../user-management.service';
import { UserModalComponent } from '../user-modal/user-modal.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    TagModule,
    IconFieldModule,
    InputTextModule,
    InputIconModule,
    SelectModule,
    TooltipModule,
    ConfirmDialogModule,
    LoadingComponent,
    UserModalComponent,
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css'],
})
export class UserListComponent implements OnInit {
  private userService = inject(UserManagementService);
  private paginationService = inject(PaginationService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private alert = inject(AlertService);
  private cr = inject(ChangeDetectorRef);

  @ViewChild('dt') dt: Table | undefined;
  @ViewChild('searchInput') searchInput:
    | ElementRef<HTMLInputElement>
    | undefined;

  users: User[] = [];
  totalRecords: number = 0;
  loading = false;
  loadingPaginator = false;
  modalVisible = false;
  userToView: User | null = null;

  first = 0;
  rows = 10;
  selectedStatus: boolean | null = null;
  selectedPermission: string | null = null;

  // Colunas da tabela
  cols: Column[] = [
    { field: 'name', header: 'Nome', isTag: false, isDate: false },
    { field: 'email', header: 'E-mail', isTag: false, isDate: false },
    { field: 'permissions', header: 'Permissões', isTag: true, isDate: false },
    { field: 'isActive', header: 'Status', isTag: true, isDate: false },
    { field: 'createdAt', header: 'Cadastrado em', isTag: false, isDate: true },
  ];

  // Opções de status
  statusOptions = [
    { label: 'Todos', value: null },
    { label: 'Ativos', value: true },
    { label: 'Inativos', value: false },
  ];

  // Opções de permissões
  permissionOptions = [
    { label: 'Todas', value: null },
    { label: 'Administrador', value: 'ADMIN' },
    { label: 'ONG', value: 'ONG' },
    { label: 'Adotante', value: 'ADOTANTE' },
    { label: 'Gestor ONG', value: 'GESTOR_ONG' },
    { label: 'Usuário Comum', value: 'USUARIO_COMUM' },
  ];

  // Ações disponíveis
  private actionsCache: any[] = [];

  ngOnInit(): void {
    this.loadUsers();
    this.actionsCache = this.getActions();
  }

  loadUsers(event?: {
    first: number;
    rows: number;
    sortField?: string;
    sortOrder?: number;
    globalFilter: string | undefined | null;
  }): void {
    this.loading = true;
    const pageNumber = event ? event.first / event.rows + 1 : 1;
    const pageSize = event ? event.rows : this.rows;

    // Construir filtros
    let filters: any = {};

    if (this.selectedStatus !== null) {
      filters.isActive = this.selectedStatus;
    }

    if (this.selectedPermission) {
      filters.permission = this.selectedPermission;
    }

    // Chamar o serviço de paginação com filtros
    this.paginationService
      .getPagedData<any>(
        'admin/users/paginated',
        pageNumber,
        pageSize,
        event?.globalFilter ?? '',
        filters // Passar filtros aqui
      )
      .subscribe({
        next: (response) => {
          this.users = response.data.map((user: any) => ({
            ...user,
            // Garantir que permissions seja sempre um array
            permissions: Array.isArray(user.permissions)
              ? user.permissions
              : [],
          }));
          this.totalRecords = response.totalCount;
          this.loading = false;
          this.loadingPaginator = false;
          this.cr.detectChanges();
        },
        error: (error) => {
          console.error('Erro ao carregar usuários:', error);
          this.loading = false;
          this.loadingPaginator = false;
          this.alert.showMsg(
            'error',
            'Erro',
            'Não foi possível carregar os usuários'
          );
        },
      });
  }

  onStatusFilterChange(): void {
    this.first = 0;
    this.loadUsers({
      first: 0,
      rows: this.rows,
      sortField: this.dt?.sortField ?? 'createdAt',
      sortOrder: this.dt?.sortOrder,
      globalFilter: this.searchInput?.nativeElement.value ?? '',
    });
  }

  onPermissionFilterChange(): void {
    this.first = 0;
    this.loadUsers({
      first: 0,
      rows: this.rows,
      sortField: this.dt?.sortField ?? 'createdAt',
      sortOrder: this.dt?.sortOrder,
      globalFilter: this.searchInput?.nativeElement.value ?? '',
    });
  }

  onPageChange(event: any): void {
    this.loadingPaginator = true;
    this.first = event.first;
    this.rows = event.rows;
    this.loadUsers(event);
  }

  clearFilters(): void {
    if (this.searchInput && this.searchInput.nativeElement) {
      this.searchInput.nativeElement.value = '';
    }
    if (this.dt) {
      this.dt.filterGlobal('', 'contains');
    }
    this.selectedStatus = null;
    this.selectedPermission = null;
    this.first = 0;
    this.loadUsers();
  }

  getSeverity(
    isActive: boolean
  ):
    | 'success'
    | 'secondary'
    | 'info'
    | 'warn'
    | 'danger'
    | 'contrast'
    | undefined {
    return isActive ? 'success' : 'danger';
  }

  getStatusName(isActive: boolean): string {
    return isActive ? 'Ativo' : 'Inativo';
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
        return undefined;
      default:
        return undefined;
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

  getFields(): string[] {
    return this.cols.map((col) => col.field);
  }

  getActions(): any[] {
    return [
      {
        label: 'Visualizar Usuário',
        icon: 'bi-eye-fill',
        method: (user: User, event: Event) => this.view(user),
        showIf: ['ATIVO', 'INATIVO'],
      },
      {
        label: 'Excluir Usuário',
        icon: 'bi-trash2-fill',
        method: (user: User, event: Event) => this.delete(user, event),
        showIf: ['INATIVO'],
      },
      {
        label: 'Ativar/Desativar Usuário',
        isSwitch: true,
        showIf: ['ATIVO', 'INATIVO'],
        method: (user: User, event: Event) =>
          this.toggleUserStatus(user, event),
      },
    ];
  }

  getFilteredActions(isActive: boolean): any[] {
    const status = isActive ? 'ATIVO' : 'INATIVO';
    return this.actionsCache.filter((action) => {
      if (!action.showIf) return true;
      return action.showIf.includes(status);
    });
  }

  getActionButtonClass(action: any): string {
    const baseClass = 'action-btn';
    const type = action.icon?.split('-').pop();
    return `${baseClass} ${type || 'default'}`;
  }

  edit(user: User): void {
    this.router.navigate(['/painel/dashboard/admin/users/edit', user.id]);
  }

  toggleUserStatus(user: User, event: Event): void {
    event.stopPropagation();
    const isChecked = (event.target as HTMLInputElement).checked;
    const newStatus = isChecked;

    this.confirmationService.confirm({
      key: 'user_list_dialog',
      header: isChecked ? 'Ativar Usuário' : 'Desativar Usuário',
      message: `
        <p>Você tem certeza que deseja ${
          isChecked ? 'ativar' : 'desativar'
        } o usuário 
        <strong>${user.name}</strong>?</p>
        ${
          !isChecked
            ? '<p>Usuários desativados não conseguirão acessar o sistema.</p>'
            : ''
        }
      `,
      acceptButtonProps: {
        label: isChecked ? 'Confirmar' : 'Desativar',
        icon: 'pi pi-check',
        size: 'small',
        severity: !isChecked ? 'danger' : undefined,
      },
      rejectButtonProps: {
        label: 'Cancelar',
        icon: 'pi pi-times',
        outlined: true,
        size: 'small',
      },
      accept: () => {
        this.userService.toggleUserStatus(user.id, isChecked).subscribe({
          next: () => {
            user.isActive = isChecked;
            this.alert.showMsg(
              'success',
              isChecked ? 'Ativação' : 'Desativação',
              `Usuário ${isChecked ? 'ativado' : 'desativado'} com sucesso!`
            );
            this.cr.detectChanges();
          },
          error: () => {
            (event.target as HTMLInputElement).checked = !isChecked;
            this.alert.showMsg(
              'error',
              isChecked ? 'Ativação' : 'Desativação',
              `Erro ao ${isChecked ? 'ativar' : 'desativar'} usuário`
            );
          },
        });
      },
      reject: () => {
        (event.target as HTMLInputElement).checked = !isChecked;
      },
    });
  }

  delete(user: User, event: Event): void {
    event.stopPropagation();

    this.confirmationService.confirm({
      key: 'user_list_dialog',
      header: 'Excluir Usuário',
      message: `
        <p>Tem certeza de que deseja <strong>excluir permanentemente</strong> o usuário 
        <strong>${user.name}</strong>?</p>
        <p><strong>Atenção:</strong> Esta ação não poderá ser desfeita.</p>
      `,
      acceptButtonProps: {
        label: 'Excluir',
        icon: 'pi pi-trash',
        size: 'small',
        severity: 'danger',
      },
      rejectButtonProps: {
        label: 'Cancelar',
        icon: 'pi pi-times',
        outlined: true,
        size: 'small',
      },
      accept: () => {
        this.userService.deleteUser(user.id).subscribe({
          next: () => {
            this.alert.showMsg(
              'success',
              'Usuário excluído',
              'O usuário foi excluído com sucesso!'
            );
            this.loadUsers();
          },
          error: () => {
            this.alert.showMsg(
              'error',
              'Erro',
              'Não foi possível excluir o usuário'
            );
          },
        });
      },
    });
  }

  goBackToHome(): void {
    this.router.navigate(['/painel/dashboard/home-admin']);
  }

  createNewUser(): void {
    // Aqui você deve obter o usuário logado atual
    // Por enquanto, vamos simular um usuário ADMIN
    // this.currentUser = {
    //   id: 'current-user-id',
    //   name: 'Administrador',
    //   email: 'admin@email.com',
    //   permissions: ['ADMIN'], // ou outra permissão para testar
    //   isActive: true
    // };

    this.modalVisible = true;
  }

  onUserCreated(user: User): void {}

  viewUser(user: User): void {
    this.userToView = user;
    this.modalVisible = true;
  }

  view(user: User): void {
    if (user.permissions.includes('ADMIN')) {
      this.viewUser(user);
    } else if (user.permissions.includes('USUARIO_COMUM')) {
      this.router.navigate(['/painel/dashboard/users/profile', user.id]);
    }
  }
}
