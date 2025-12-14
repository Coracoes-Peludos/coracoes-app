import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { Address } from '@components/ongs/models/Ong';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { MapViewComponent } from '@components/shared/map-view/map-view.component';
import { ageValidator, formatCPF, formatPhone } from '@utils/formatters';
import { AlertService } from '@utils/services/alert.service';
import { formatDateToBr, getFirstAddress, getSocialIcon } from '@utils/utils';
import { ConfirmationService } from 'primeng/api';
import { CarouselModule } from 'primeng/carousel';
import { CheckboxModule } from 'primeng/checkbox';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { finalize } from 'rxjs';
import {
  getIdadePet,
  getStatusPetClass,
  getStatusPetLabel,
  Pet,
} from '../models/Pet';
import { AdopterService } from '../services/adopter.service';
import { PetsService } from '../services/pets.service';

@Component({
  selector: 'app-pet-view',
  standalone: true,
  imports: [
    CommonModule,
    CarouselModule,
    MapViewComponent,
    DividerModule,
    CheckboxModule,
    DialogModule,
    ReactiveFormsModule,
    ConfirmPopupModule,
    ConfirmDialogModule,
    LoadingComponent,
    TooltipModule,
  ],
  templateUrl: './pet-view.component.html',
  styleUrl: './pet-view.component.css',
})
export class PetViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PetsService);
  private adopterService = inject(AdopterService);
  private alert = inject(AlertService);
  private confirmationService = inject(ConfirmationService);
  private sanitizer = inject(DomSanitizer);

  pet?: Pet;
  showAdoptionModal = false;
  isSubmitting = false;
  isOng = false;
  isLoading = false;
  rota = '';
  today = new Date();
  showSuccessModal = false;
  successMessage = '';

  adoptionForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    cpf: new FormControl('', [Validators.required]),
    birthDate: new FormControl('', [
      Validators.required,
      ageValidator.bind(this),
    ]),
    phone: new FormControl('', [Validators.required]),
    address: new FormControl('', [Validators.required]),
    agreesToTerms: new FormControl('', [Validators.required]),
    lgpdConsent: new FormControl('', [Validators.required]),
    animalId: new FormControl(''),
  });
  showRejectModal = false;

  rejectForm = new FormGroup({
    adoptionCancellationReason: new FormControl('', [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(1500),
    ]),
  });

  infoGerais = [
    {
      label: 'Espécie',
      field: 'species',
      transform: (v: any) =>
        v === 'CAO' ? 'Cão' : v === 'GATO' ? 'Gato' : '-',
    },
    { label: 'Raça', field: 'breed' },
    {
      label: 'Sexo',
      field: 'gender',
      transform: (v: any) => (v === 'M' ? 'Macho' : 'Fêmea'),
    },
    { label: 'Cor Predominante', field: 'mainColor' },
    { label: 'Porte', field: 'size' },
    {
      label: 'Idade Aproximada',
      field: 'approximateAge',
      transform: (v: any) => this.getIdade(v),
    },
  ];

  saudeCuidados = [
    {
      label: 'Castrado',
      field: 'neutered',
      transform: (v: boolean) => (v ? 'Sim' : 'Não'),
    },
    {
      label: 'Necessidades Especiais',
      field: 'specialNeeds',
      transform: (v: boolean) => (v ? 'Sim' : 'Não'),
    },
    {
      label: 'Vacinação Antirrábica',
      field: 'rabiesVaccination',
      transform: (v: string) => this.formatDate(v),
    },
    {
      label: 'Vermifugação',
      field: 'deworming',
      transform: (v: string) => this.formatDate(v),
    },
  ];

  ngOnInit(): void {
    const currentUrl = this.router.url;
    this.isOng = currentUrl.includes('gen-pets');
    this.rota = this.route.snapshot.queryParamMap.get('routeReturn') ?? '';

    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadPet(id);
  }

  loadPet(id: string) {
    this.isLoading = true;
    this.service.getById(id).subscribe({
      next: (res: GenericResponse) => {
        if (res.success) {
          this.pet = res.data as Pet;
          if (this.pet.adopters && this.pet.adopters?.length > 0) {
            this.pet.adopters.forEach((a) => {
              if (a.status == 'PENDENTE' || a.status == 'APROVADO') {
                if (this.pet) {
                  this.pet.adopter = a;
                }
              }
            });
          }
          this.adoptionForm.controls['animalId'].setValue(id);
          if (!this.pet.photos.length) {
            this.pet.photos.push({
              url: '@assets/img/banner_home.png',
              fileName: 'Imagem do PEt',
            });
          }
          this.isLoading = false;
        }
      },
      error: (error) => (this.isLoading = false),
    });
  }

  getIdade(idade: 'FILHOTE' | 'JOVEM' | 'ADULTO' | 'IDOSO') {
    return getIdadePet(idade);
  }

  // CORREÇÃO: Método para voltar usando a rota definida
  returnPage() {
    if (this.rota) {
      // Decodifica a rota se necessário (para casos como %2Fongs)
      const decodedRoute = decodeURIComponent(this.rota);
      console.log('Navegando para:', decodedRoute);
      this.router.navigate([decodedRoute]);
    } else {
      // Fallback baseado no tipo de usuário
      const fallbackRoute = this.isOng ? '/painel/dashboard/gen-pets' : '/pets';
      console.log('Navegando para fallback:', fallbackRoute);
      this.router.navigate([fallbackRoute]);
    }
  }

  navigate(id: any) {
    this.router.navigate([
      '/ong/view',
      id,
      'user',
      `/pets/view/${this.pet?.id}`,
    ]);
  }

  getStatusClass(
    status:
      | 'DISPONIVEL'
      | 'ADOTADO'
      | 'EMPROCESSO'
      | 'ATIVO'
      | 'INATIVO'
      | 'PERDIDO'
      | 'ENCONTRADO'
  ) {
    return getStatusPetClass(status);
  }

  getStatusLabel(
    status:
      | 'DISPONIVEL'
      | 'ADOTADO'
      | 'EMPROCESSO'
      | 'ATIVO'
      | 'INATIVO'
      | 'PERDIDO'
      | 'ENCONTRADO'
  ) {
    return getStatusPetLabel(status);
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    return formatDateToBr(dateStr);
  }

  capitalize(text?: string): string {
    if (!text) return '-';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  getAddress(addresses: Address[]): string {
    if (!addresses) return '-';
    return getFirstAddress(addresses);
  }

  getPhonesFormatted(): string {
    const phones = this.pet?.ong?.phones;
    if (!phones || phones.length === 0) return '-';

    return phones
      .map((p) => (p.isWhatsapp ? `${p.number} (WhatsApp)` : p.number))
      .join(' / ');
  }

  getIcon(name: string): string {
    return getSocialIcon(name);
  }

  openModal() {
    this.showAdoptionModal = true;
  }

  closeAdoptionModal() {
    this.showAdoptionModal = false;
  }

  onSubmit() {
    this.isSubmitting = true;
    this.adopterService
      .createAdopter(this.adoptionForm.getRawValue())
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response: any) => {
          if (response.success) {
            this.closeAdoptionModal();
            this.successMessage =
              'Parabéns! Pedido de adoção registrado com sucesso!';
            this.showSuccessModal = true;
            if (this.pet?.id) {
              setTimeout(() => {
                this.loadPet(this.pet?.id!);
              }, 1000);
            }
          }
        },
        error: (error) => {
          this.alert.showMsg(
            'error',
            'Pedido de Adoção',
            'Erro ao enviar pedido de adoção. Tente novamente.'
          );
        },
      });
  }
  closeSuccessModal() {
    this.showSuccessModal = false;
    this.successMessage = '';
  }
  onModalHide() {
    this.resetAdoptionForm();
  }

  onApproveAdoption() {
    const petName = this.pet?.name || 'este animal';

    this.confirmationService.confirm({
      key: 'confirmDialog',
      header: 'Confirmar Aprovação',
      message: `Tem certeza que deseja aprovar a adoção de <strong>${petName}</strong>?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim, aprovar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'btn_success_custom',
      rejectButtonStyleClass: 'btn_success_outline_custom',
      accept: () => {
        const obj = {
          animalId: this.pet?.id,
          adopterId: this.pet?.adopter?.id,
        };

        this.adopterService.approveAdoption(obj).subscribe({
          next: (res: any) => {
            if (res.success) {
              this.alert.showMsg(
                'success',
                'Adoção Aprovada',
                `A adoção de ${petName} foi aprovada com sucesso.`
              );
              this.loadPet(this.pet?.id!);
            } else {
              this.alert.showMsg(
                'warn',
                'Adoção',
                'Não foi possível aprovar a adoção.'
              );
            }
          },
          error: () => {
            this.alert.showMsg(
              'error',
              'Erro',
              'Ocorreu um erro ao aprovar a adoção. Tente novamente.'
            );
          },
        });
      },
    });
  }

  confirmRejectAdoption() {
    const petName = this.pet?.name || 'este animal';
    this.isSubmitting = true;

    const obj = {
      animalId: this.pet?.id,
      adopterId: this.pet?.adopter?.id,
      ...this.rejectForm.getRawValue(),
    };

    this.adopterService.cancelAdoption(obj).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.alert.showMsg(
            'success',
            'Adoção Recusada',
            `A solicitação de adoção para ${petName} foi recusada com sucesso.`
          );
          this.isSubmitting = false;
          this.showRejectModal = false;
          this.loadPet(this.pet?.id!);
        } else {
          this.isSubmitting = false;
          this.alert.showMsg(
            'warn',
            'Adoção',
            `Não foi possível recusar a solicitação de adoção.`
          );
        }
      },
      error: () => {
        this.isSubmitting = false;
        this.alert.showMsg(
          'error',
          'Erro',
          `Ocorreu um erro ao recusar a solicitação de adoção. Tente novamente.`
        );
      },
    });
  }

  validateBirthDate() {
    const birthDateControl = this.adoptionForm.get('birthDate');
    if (birthDateControl?.value) {
      const errors = ageValidator(birthDateControl as FormControl);
      birthDateControl.setErrors(errors);
    }
  }

  resetAdoptionForm() {
    this.adoptionForm.reset();
    Object.keys(this.adoptionForm.controls).forEach((key) => {
      const control = this.adoptionForm.get(key);
      control?.markAsPristine();
      control?.markAsUntouched();
    });
  }

  formatCPF(event: any) {
    let value = formatCPF(event);

    this.adoptionForm.patchValue({ cpf: value });
  }

  formatPhone(event: any) {
    let value = formatPhone(event);

    this.adoptionForm.patchValue({ phone: value });
  }

  get sanitizedContent(): SafeHtml {
    if (!this.pet?.description) return '';

    const cleanHtml = this.pet?.description
      .replace(/style="[^"]*"/g, '')
      .replace(/class="ql-[^"]*"/g, '')
      .replace(/<p><br><\/p>/g, '');

    return this.sanitizer.bypassSecurityTrustHtml(cleanHtml);
  }
}
