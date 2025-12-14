import { DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LostFoundService } from '@components/lost-found/lost-found.service';
import { Address } from '@components/ongs/models/Ong';
import { AlertService } from '@utils/services/alert.service';
import { getFirstAddress } from '@utils/utils';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import {
  getIdadePet,
  getStatusPetClass,
  getStatusPetLabel,
  LostFoundPet,
  Pet,
} from '../models/Pet';
import { PetsService } from '../services/pets.service';

@Component({
  selector: 'app-pet-card',
  standalone: true,
  imports: [TooltipModule, NgClass, DatePipe, DialogModule],
  templateUrl: './pet-card.component.html',
  styleUrl: './pet-card.component.css',
})
export class PetCardComponent implements OnInit {
  private router = inject(Router);
  private lostFoundService = inject(LostFoundService);
  private alertService = inject(AlertService);
  private petService = inject(PetsService);

  @Input() pet?: Pet;
  @Input() lost_found?: LostFoundPet;
  @Input() showAdoptedInfos? = false;
  @Input() typeButtonsLostFound?: 'simple' | 'all' = 'simple';
  @Input() cardType: 'default' | 'compact' | 'lost-found' | 'adopted' =
    'default';

  imageUrl = signal('@assets/img/banner_home.png');
  isExpanded = signal(false);
  showReunitedModal = false;

  // Variáveis para os modais de confirmação
  showDeletePetModal = false;
  showDeleteLostFoundModal = false;
  petToDelete: Pet | null = null;
  lostFoundToDelete: LostFoundPet | null = null;

  actions = [
    {
      icon: 'bi-eye-fill',
      cssClass: 'icon_view',
      tooltip: 'Visualizar',
      action: () => this.openDetailsAdmin(),
    },
    {
      icon: 'bi-pencil-square',
      cssClass: 'icon_success',
      tooltip: 'Editar',
      action: () => this.editPet(),
    },
    {
      icon: 'bi-trash3',
      cssClass: 'icon_del',
      tooltip: 'Excluir',
      action: () => this.confirmDeletePet(),
    },
  ];

  ngOnInit() {
    this.setPetImage();
  }

  private setPetImage() {
    const fallback = '@assets/img/banner_dogs_cats_1.png';

    const photos =
      this.cardType === 'lost-found'
        ? this.lost_found?.photos
        : this.pet?.photos;

    if (photos?.length) {
      const randomIndex = Math.floor(Math.random() * photos.length);
      this.imageUrl.set(photos[randomIndex].url);
    } else {
      this.imageUrl.set(fallback);
    }
  }

  toggleExpand() {
    this.isExpanded.set(!this.isExpanded());
  }

  openDetailsAdmin() {
    this.router.navigate(['/painel/dashboard/gen-pets/view', this.pet?.id]);
  }

  openPetDetails() {
    this.router.navigate(['/pets/view', this.pet?.id]);
  }

  openLostFoundDetails() {
    this.router.navigate(['/lost-found/view', this.lost_found?.id]);
  }

  editPet() {
    this.router.navigate(['/painel/dashboard/gen-pets/edit', this.pet?.id]);
  }

  // Métodos para LostFound
  confirmDeleteLostFound() {
    this.lostFoundToDelete = this.lost_found || null;
    this.showDeleteLostFoundModal = true;
  }

  deleteLostFound() {
    if (!this.lostFoundToDelete?.id) return;

    this.lostFoundService.delete(this.lostFoundToDelete.id).subscribe({
      next: (response) => {
        this.alertService.showMsg(
          'success',
          'Sucesso',
          'Registro excluído com sucesso!'
        );
        this.closeDeleteLostFoundModal();
        // Emitir evento ou recarregar a lista
        window.location.reload(); // Ou usar um EventEmitter
      },
      error: (error) => {
        console.error('Erro ao excluir:', error);
        this.alertService.showMsg(
          'error',
          'Erro',
          'Não foi possível excluir o registro'
        );
        this.closeDeleteLostFoundModal();
      },
    });
  }

  closeDeleteLostFoundModal() {
    this.showDeleteLostFoundModal = false;
    this.lostFoundToDelete = null;
  }

  editLostFound() {
    this.router.navigate([
      '/painel/dashboard/gen-lost-found/edit',
      this.lost_found?.id,
    ]);
  }

  view() {
    this.router.navigate(['/pets/view', this.pet?.id], {
      queryParams: { routeReturn: '/adopted' },
    });
  }

  // Métodos para Pet
  confirmDeletePet() {
    this.petToDelete = this.pet || null;
    this.showDeletePetModal = true;
  }

  deletePet() {
    if (!this.petToDelete?.id) return;

    // Aqui você precisaria injetar o PetService e chamar o método delete
    // Exemplo:
    this.petService.deletePet(this.petToDelete.id).subscribe({
      next: (response) => {
        this.alertService.showMsg(
          'success',
          'Sucesso',
          'Pet excluído com sucesso!'
        );
        this.closeDeletePetModal();
        window.location.reload();
      },
      error: (error) => {
        console.error('Erro ao excluir:', error);
        this.alertService.showMsg(
          'error',
          'Erro',
          'Não foi possível excluir o pet'
        );
        this.closeDeletePetModal();
      },
    });
    this.closeDeletePetModal();
  }

  closeDeletePetModal() {
    this.showDeletePetModal = false;
    this.petToDelete = null;
  }

  getStatusClass(
    status:
      | 'DISPONIVEL'
      | 'ADOTADO'
      | 'EMPROCESSO'
      | 'ATIVO'
      | 'INATIVO'
      | 'PERDIDO'
      | 'REUNIDO'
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
      | 'REUNIDO'
      | 'ENCONTRADO'
  ) {
    return getStatusPetLabel(status);
  }

  getIdade(idade: 'FILHOTE' | 'JOVEM' | 'ADULTO' | 'IDOSO') {
    return getIdadePet(idade);
  }

  getAddress(address: Address | undefined): string {
    if (!address) return 'Endereço não informado';
    return getFirstAddress([address]);
  }

  getAdopterName(): string {
    if (this.pet?.adopters && this.pet.adopters.length > 0) {
      return this.pet.adopters[0].name;
    }
    return 'Não informado';
  }

  getAdoptionDate(): string {
    return this.pet?.adoptedDate ?? 'Data não informada';
  }

  getGenderText(gender: string): string {
    return gender === 'F' ? 'Fêmea' : 'Macho';
  }

  getSpeciesText(species: string): string {
    return species === 'CAO' ? 'Cachorro' : 'Gato';
  }

  // Adicionar novo método para marcar como reunido
  reunitedPet() {
    if (!this.lost_found?.id) return;

    this.lostFoundService
      .changeStatus(this.lost_found.id, 'REUNIDO')
      .subscribe({
        next: (response) => {
          this.alertService.showMsg(
            'success',
            'Sucesso',
            'Pet marcado como reunido com sucesso!'
          );
          // Atualizar o status localmente
          if (this.lost_found) {
            this.lost_found.status = 'REUNIDO';
          }
        },
        error: (error) => {
          console.error('Erro ao marcar como reunido:', error);
          this.alertService.showMsg(
            'error',
            'Erro',
            'Não foi possível marcar o pet como reunido'
          );
        },
      });
  }

  confirmReunited() {
    this.showReunitedModal = true;
  }

  closeReunitedModal() {
    this.showReunitedModal = false;
  }
}
