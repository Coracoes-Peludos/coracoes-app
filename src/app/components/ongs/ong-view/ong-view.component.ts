import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { MapViewComponent } from '@components/shared/map-view/map-view.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { SafeHtmlPipe } from '@utils/pipes/html-sanitizer.pipe';
import { AlertService } from '@utils/services/alert.service';
import {
  getFirstAddress,
  getSeverityUtil,
  getSocialIcon,
  getStatusNameUtil,
} from '@utils/utils';
import { ConfirmationService } from 'primeng/api';
import { CarouselModule } from 'primeng/carousel';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { Pet } from '../../pets/models/Pet';
import { PetCardComponent } from '../../pets/pet-card/pet-card.component';
import { GenericResponse } from '../models/GenericResponse';
import { ActiveOng, Address, Ong, PhoneNumber } from '../models/Ong';
import { OngsServices } from '../ongs.service';

@Component({
  selector: 'app-ong-view',
  standalone: true,
  imports: [
    MapViewComponent,
    CommonModule,
    CarouselModule,
    ConfirmDialog,
    FormsModule,
    TooltipModule,
    TagModule,
    MessageModule,
    LoadingComponent,
    SafeHtmlPipe,
    PetCardComponent,
    RouterLink,
  ],
  templateUrl: './ong-view.component.html',
  styleUrl: './ong-view.component.css',
})
export class OngViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(OngsServices);
  private alert = inject(AlertService);
  private paginationService = inject(PaginationService);
  private confirmationService = inject(ConfirmationService);

  ong?: Ong;
  pets: Pet[] = [];
  allAddresses: Address[] = [];

  isAdmin = false;
  rota = '';

  addObservation: boolean = false;
  observationText: string = '';
  currentAction:
    | 'approve'
    | 'reject'
    | 'activate'
    | 'disable'
    | 'delete'
    | null = null;

  isLoading = false;
  loading = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const typeViewFromParams = this.route.snapshot.paramMap.get('typeView');
    const typeViewFromQuery = this.route.snapshot.queryParamMap.get('typeView');
    this.isAdmin =
      typeViewFromParams === 'admin' || typeViewFromQuery === 'admin';
    this.rota =
      this.route.snapshot.queryParamMap.get('routeReturn') ??
      this.route.snapshot.paramMap.get('routeReturn') ??
      '';
    if (id) {
      this.loadOng(id);
    }
  }

  async loadOng(id: string) {
    this.isLoading = true;
    this.service.getById(id).subscribe({
      next: (res: GenericResponse) => {
        if (res.success) {
          this.ong = res.data as Ong;
          this.allAddresses = this.getListAddres();
          this.loadPets();
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  private loadPets(): void {
    if (!this.ong?.id) return;

    this.paginationService
      .getPagedData<Pet>('animals/paginated', 1, 3, '', {
        // statuses: 'DISPONIVEL',
        ongIds: [this.ong.id],
      })
      .subscribe({
        next: (response) => {
          this.pets = response.data || [];
        },
        error: () => {
          this.pets = [];
        },
      });
  }

  getActionButtonClass(action: any): string {
    const baseClass = 'action-btn';
    const type = action.icon?.split('-').pop();
    return `${baseClass} ${type || 'default'}`;
  }

  getAddress(addresses: Address[]): string {
    return getFirstAddress(addresses);
  }

  getPhoneNumbers(phones: PhoneNumber[]): string {
    if (!phones || phones.length === 0) return 'Não informado';
    return phones.map((phone) => phone.number).join(', ');
  }

  getIcon(name: string): string {
    return getSocialIcon(name);
  }

  getSeverity(status: string) {
    return getSeverityUtil(status);
  }

  getStatusName(status: string) {
    return getStatusNameUtil(status);
  }

  returnPage() {
    if (this.rota) {
      const decodedRoute = decodeURIComponent(this.rota);
      this.router.navigate([decodedRoute]);
    } else {
      this.router.navigate(['/ongs']);
    }
  }

  getActions() {
    return [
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
    ];
  }

  getListAddres(): Address[] {
    if (!this.ong) return [];

    const allAddresses: Address[] = [];

    // Adiciona endereços principais da ONG
    if (this.ong.addresses && this.ong.addresses.length > 0) {
      allAddresses.push(...this.ong.addresses);
    }

    // Adiciona endereços das filiais
    if (this.ong.branches && this.ong.branches.length > 0) {
      this.ong.branches.forEach((branch) => {
        if (branch.addresses && branch.addresses.length > 0) {
          // Marcar os endereços das filiais para identificação no mapa
          const branchAddresses = branch.addresses.map((address) => ({
            ...address,
            // Adiciona propriedade para identificar que é de filial
            branchName: branch.name,
          })) as Address[];
          allAddresses.push(...branchAddresses);
        }
      });
    }

    return allAddresses;
  }

  approve(ong: Ong, event: Event) {
    this.currentAction = 'approve';
    this.addObservation = false;
    this.observationText = '';

    this.confirmationService.confirm({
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
              if (this.ong?.id) this.loadOng(this.ong.id);
            } else {
              this.alert.showMsg(
                'error',
                'Aprovação',
                'Erro ao aprovar o cadastro da ONG!'
              );
            }
            this.loading = false;
          },
          error: () => (this.loading = false),
        });
      },
    });
  }

  reject(ong: Ong, event: Event) {
    this.currentAction = 'reject';
    this.addObservation = true;
    this.observationText = '';

    this.confirmationService.confirm({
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
              if (this.ong?.id) this.loadOng(this.ong.id);
            } else {
              this.alert.showMsg(
                'error',
                'Recusa',
                'Erro ao recusar o cadastro da ONG!'
              );
            }
            this.loading = false;
          },
          error: () => (this.loading = false),
        });
      },
    });
  }
}
