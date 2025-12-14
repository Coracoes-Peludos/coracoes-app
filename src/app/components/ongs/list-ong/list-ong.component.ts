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
import { ActivatedRoute, Router } from '@angular/router';
import {
  ActiveOng,
  EnableDisableOng,
  getOngColuns,
  Ong,
} from '@components/ongs/models/Ong';
import { OngsServices } from '@components/ongs/ongs.service';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { Column } from '@components/shared/models/primeng';
import {
  PagedResponse,
  PaginationService,
} from '@components/shared/pagination/pagination.service';
import { AlertService } from '@utils/services/alert.service';
import { getSeverityUtil, getStatusNameUtil } from '@utils/utils';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-list-ong',
  standalone: true,
  imports: [
    TableModule,
    TagModule,
    IconFieldModule,
    InputTextModule,
    InputIconModule,
    MultiSelectModule,
    TooltipModule,
    SelectModule,
    CommonModule,
    ConfirmDialogModule,
    FormsModule,
    LoadingComponent,
  ],
  templateUrl: './list-ong.component.html',
  styleUrls: ['./list-ong.component.css'],
})
export class ListOngComponent implements OnInit {
  private service = inject(OngsServices);
  private paginationService = inject(PaginationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private alert = inject(AlertService);
  private cr = inject(ChangeDetectorRef);
  selectedStatus: string | null = null;

  @ViewChild('dt') dt: Table | undefined;
  @ViewChild('searchInput') searchInput:
    | ElementRef<HTMLInputElement>
    | undefined;

  cols: Column[] = getOngColuns();
  ongs: Ong[] = [];
  totalRecords: number = 0;
  loading = false;
  loadingPaginator = false;

  first = 0;
  rows = 5;
  addObservation: boolean = false;
  observationText: string = '';
  currentAction:
    | 'approve'
    | 'reject'
    | 'activate'
    | 'disable'
    | 'delete'
    | null = null;
  private actionsCache: any[] = [];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const status = params['status'];

      if (status) {
        this.selectedStatus = status;
        this.loadOngs();
      } else {
        this.selectedStatus = null;
      }
    });
    this.actionsCache = this.getActions();
    this.loadOngs();
  }

  statuses = [
    { label: 'PENDENTE', value: 'PENDENTE' },
    { label: 'APROVADO', value: 'APROVADO' },
    { label: 'RECUSADO', value: 'RECUSADO' },
    { label: 'ATIVO', value: 'ATIVO' },
    { label: 'INATIVO', value: 'INATIVO' },
    { label: 'APROVADO COM OBSERVAÇÃO', value: 'APROVADO_OBSERVACAO' },
  ];

  loadOngs(event?: {
    first: number;
    rows: number;
    sortField?: string;
    sortOrder?: number;
    globalFilter: string | undefined | null;
  }) {
    this.loading = true;
    const pageNumber = event ? event.first / event.rows + 1 : 1;
    const pageSize = event ? event.rows : this.rows;
    this.paginationService
      .getPagedData<Ong>(
        'organizations/paginated',
        pageNumber,
        pageSize,
        event?.globalFilter ?? '',
        {
          sortBy: event?.sortField,
          sortDescending: event?.sortOrder === -1,
          status: this.selectedStatus ?? null,
        }
      )
      .subscribe({
        next: (response: PagedResponse<Ong>) => {
          this.ongs = response.data;
          this.totalRecords = response.totalCount;
          this.loading = false;
          this.loadingPaginator = false;
          this.cr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.loadingPaginator = false;
        },
      });
  }

  onStatusFilterChange() {
    this.first = 0;
    this.loadOngs({
      first: 0,
      rows: this.rows,
      sortField: this.dt?.sortField ?? 'name',
      sortOrder: this.dt?.sortOrder,
      globalFilter: this.searchInput?.nativeElement.value ?? '',
    });
  }

  getFilteredActions(ongStatus: string): any[] {
    return this.actionsCache.filter((action) => {
      if (!action.showIf) return true;
      return action.showIf.includes(ongStatus);
    });
  }

  onPageChange(event: any) {
    this.loadingPaginator = true;
    this.first = event.first;
    this.rows = event.rows;
    this.loadOngs(event);
  }

  clearFilters() {
    if (this.searchInput && this.searchInput.nativeElement) {
      this.searchInput.nativeElement.value = '';
    }
    if (this.dt) {
      this.dt.filterGlobal('', 'contains');
    }
  }

  getSeverity(status: string) {
    return getSeverityUtil(status);
  }

  getStatusName(status: string) {
    return getStatusNameUtil(status);
  }

  getFields() {
    return this.cols.map((col) => col.field);
  }

  getActions() {
    return [
      {
        label: 'Visualizar ONG',
        icon: 'bi-eye-fill',
        method: (ong: Ong, event: Event) => this.view(ong),
      },
      {
        label: 'Aprovar ONG',
        icon: 'bi-check-circle',
        showIf: ['PENDENTE'],
        method: (ong: Ong, event: Event) => this.approve(ong, event),
      },
      {
        label: 'Recusar ONG',
        icon: 'bi-x-circle',
        showIf: ['PENDENTE'],
        method: (ong: Ong, event: Event) => this.reject(ong, event),
      },
      {
        label: 'Excluír ONG',
        icon: 'bi-trash2-fill',
        showIf: ['RECUSADO'],
        method: (ong: Ong, event: Event) => this.delete(ong, event),
      },
      {
        label: 'Ativar/Desativar ONG',
        isSwitch: true,
        showIf: ['ATIVO', 'INATIVO'],
        method: (ong: Ong, event: Event) => this.toggleOngStatus(ong, event),
      },
    ];
  }

  view(ong: Ong) {
    this.router.navigate([
      '/painel/dashboard/view-ong',
      ong.id,
      'admin',
      '/painel/dashboard/gen-ongs',
    ]);
  }

  getActionButtonClass(action: any): string {
    const baseClass = 'action-btn';
    const type = action.icon?.split('-').pop();
    return `${baseClass} ${type || 'default'}`;
  }

  goBackToHome() {
    this.router.navigate(['/painel/dashboard/home-admin']);
  }

  approve(ong: Ong, event: Event) {
    event.stopPropagation();
    this.currentAction = 'approve';
    this.addObservation = false;
    this.observationText = '';

    this.confirmationService.confirm({
      key: 'lis_ong_dialog',
      header: 'Aprovar cadastro da ONG',
      message: `
      <p>Você tem certeza que deseja aprovar o cadastro da ONG 
      <strong>${ong.name}</strong>?</p>
      <p>Certifique-se de que todas as informações foram revisadas antes de confirmar.</p>
    `,
      acceptButtonProps: {
        label: 'Confirmar',
        icon: 'pi pi-check',
        size: 'small',
      },
      rejectButtonProps: {
        label: 'Cancelar',
        icon: 'pi pi-times',
        outlined: true,
        size: 'small',
      },
      accept: () => {
        const obj: ActiveOng = {
          ongId: ong.id ?? '',
          isApproved: true,
          observation: this.addObservation ? this.observationText : null,
        };

        this.service.activeOng(obj).subscribe({
          next: (p: any) => {
            if (p.success) {
              this.alert.showMsg(
                'success',
                'Aprovação',
                'Cadastro da ONG aprovado com sucesso!'
              );
              this.loadOngs();
            } else {
              this.alert.showMsg(
                'error',
                'Aprovação',
                'Erro ao aprovar o cadastro da ONG!'
              );
            }
          },
          error: () => console.error('Erro ao aprovar ONG'),
        });
      },
    });
  }

  reject(ong: Ong, event: Event) {
    event.stopPropagation();
    this.currentAction = 'reject';
    this.addObservation = true;
    this.observationText = '';

    this.confirmationService.confirm({
      key: 'lis_ong_dialog',
      header: 'Recusar cadastro da ONG',
      message: `
      <p>Você tem certeza que deseja <strong>recusar</strong> o cadastro da ONG 
      <strong>${ong.name}</strong>?</p>
      <p><strong>É obrigatório informar o motivo da recusa.</strong></p>
    `,
      acceptButtonProps: {
        label: 'Recusar',
        icon: 'pi pi-times',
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
        if (!this.observationText || this.observationText.trim() === '') {
          this.alert.showMsg(
            'warn',
            'Observação obrigatória',
            'Por favor, informe o motivo da recusa antes de confirmar.'
          );
          return;
        }

        const obj: ActiveOng = {
          ongId: ong.id ?? '',
          isApproved: false,
          rejectionReason: this.observationText,
        };

        this.service.activeOng(obj).subscribe({
          next: (p: any) => {
            if (p.success) {
              this.alert.showMsg(
                'success',
                'Recusa',
                'Cadastro da ONG recusado com sucesso!'
              );
              this.loadOngs();
            } else {
              this.alert.showMsg(
                'error',
                'Recusa',
                'Erro ao recusar o cadastro da ONG!'
              );
            }
          },
          error: () => console.error('Erro ao recusar ONG'),
        });
      },
    });
  }

  toggleOngStatus(ong: Ong, event: Event) {
    event.stopPropagation();
    const isChecked = (event.target as HTMLInputElement).checked;
    this.observationText = '';
    this.currentAction = isChecked ? 'activate' : 'disable';

    this.confirmationService.confirm({
      key: 'lis_ong_dialog',
      header: isChecked ? 'Ativar ONG' : 'Desativar ONG',
      message: `
      <p>Você tem certeza que deseja ${
        isChecked ? 'ativar' : 'desativar'
      } a ONG 
      <strong>${ong.name}</strong>?</p>
      ${
        !isChecked
          ? '<p>É obrigatório informar o motivo da desativação.</p>'
          : ''
      }
    `,
      acceptButtonProps: {
        label: isChecked ? 'Confirmar' : 'Desativar',
        icon: 'pi pi-check',
        size: 'small',
      },
      rejectButtonProps: {
        label: 'Cancelar',
        icon: 'pi pi-times',
        outlined: true,
        size: 'small',
      },
      accept: () => {
        if (
          !isChecked &&
          (!this.observationText || this.observationText.trim() === '')
        ) {
          this.alert.showMsg(
            'warn',
            'Atenção',
            'É obrigatório informar uma observação para desativar a ONG.'
          );
          (event.target as HTMLInputElement).checked = true;
          return;
        }

        const obj: EnableDisableOng = {
          id: ong.id ?? '',
          isActive: isChecked,
          inactiveReason: !isChecked ? this.observationText : null,
        };

        this.service.enableDisableOng(obj).subscribe({
          next: (res: any) => {
            if (res.success) {
              this.alert.showMsg(
                'success',
                isChecked ? 'Ativação' : 'Desativação',
                `ONG ${isChecked ? 'ativada' : 'desativada'} com sucesso!`
              );
              this.loadOngs();
            } else {
              this.alert.showMsg(
                'error',
                isChecked ? 'Ativação' : 'Desativação',
                `Erro ao ${isChecked ? 'ativar' : 'desativar'} a ONG!`
              );
              (event.target as HTMLInputElement).checked = !isChecked;
            }
          },
          error: () => {
            (event.target as HTMLInputElement).checked = !isChecked;
          },
        });
      },
      reject: () => {
        (event.target as HTMLInputElement).checked = !isChecked;
      },
    });
  }

  delete(ong: Ong, event: Event) {
    event.stopPropagation();
    this.currentAction = 'delete';
    this.observationText = '';
    this.confirmationService.confirm({
      key: 'lis_ong_dialog',
      header: 'Excluir ONG',
      message: `
      <p>Tem certeza de que deseja <strong>excluir</strong> a ONG 
      <strong>${ong.name}</strong>?</p>
      <p><strong>Atenção:</strong> Essa ação não poderá ser desfeita.</p>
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
        if (!ong.id) return;

        this.loading = true;
        this.service.deleteOng(ong.id).subscribe({
          next: (p: any) => {
            if (p.success) {
              this.alert.showMsg(
                'success',
                'ONG excluída',
                'A ONG foi excluída com sucesso!'
              );
              this.loadOngs();
            } else {
              this.alert.showMsg(
                'error',
                'Erro ao excluir',
                'Não foi possível excluir a ONG. Tente novamente mais tarde.'
              );
            }
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.alert.showMsg(
              'error',
              'Erro',
              'Ocorreu um erro ao processar a exclusão.'
            );
          },
        });
      },
    });
  }
}
