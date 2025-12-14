import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LostFoundService } from '@components/lost-found/lost-found.service';
import { LostFoundPet, getIdadePet } from '@components/pets/models/Pet';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { MapViewComponent } from '@components/shared/map-view/map-view.component';
import { AlertService } from '@utils/services/alert.service';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-lost-found-view',
  standalone: true,
  imports: [
    CommonModule,
    TooltipModule,
    DialogModule,
    LoadingComponent,
    MapViewComponent,
  ],
  templateUrl: './lost-found-view.component.html',
  styleUrl: './lost-found-view.component.css',
})
export class LostFoundViewComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private alert = inject(AlertService);
  private service = inject(LostFoundService);
  private sanitizer = inject(DomSanitizer);

  pet = signal<LostFoundPet | null>(null);
  isLoading = signal(true);
  currentImageIndex = signal(0);
  showContactModal = false;
  showAllPhotos = signal(false);

  isUserLoggedIn = signal(false);
  isPetOwner = signal(false);

  ngOnInit(): void {
    this.checkAuthStatus();
    this.loadPetDetails();
  }

  private checkAuthStatus(): void {
    this.isUserLoggedIn.set(
      this.authService.isLoggedIn() &&
        this.authService.hasPermission(['ADMIN', 'USUARIO_COMUM'])
    );
  }

  private loadPetDetails(): void {
    const petId = this.route.snapshot.paramMap.get('id');

    if (!petId) {
      this.alert.showMsg('error', 'Erro', 'ID do pet não encontrado');
      this.router.navigate(['/achados-perdidos']);
      return;
    }

    this.service.getById(petId).subscribe({
      next: (pet) => {
        this.pet.set(pet.data as LostFoundPet);
        this.checkPetOwnership(pet.data as LostFoundPet);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar pet:', error);
        this.alert.showMsg(
          'error',
          'Erro',
          'Não foi possível carregar os detalhes do pet'
        );
        this.isLoading.set(false);
        this.router.navigate(['/achados-perdidos']);
      },
    });
  }

  private checkPetOwnership(pet: LostFoundPet): void {
    if (!this.isUserLoggedIn()) return;

    const currentUser = this.authService.getUser();
    // Verificar se o usuário atual é o dono do pet
    // Ajuste esta lógica conforme sua implementação de autenticação
    this.isPetOwner.set(true);
  }

  // Métodos de navegação de imagens
  nextImage(): void {
    const currentPet = this.pet();
    if (!currentPet?.photos?.length) return;

    this.currentImageIndex.set(
      (this.currentImageIndex() + 1) % currentPet.photos.length
    );
  }

  previousImage(): void {
    const currentPet = this.pet();
    if (!currentPet?.photos?.length) return;

    this.currentImageIndex.set(
      (this.currentImageIndex() - 1 + currentPet.photos.length) %
        currentPet.photos.length
    );
  }

  setImageIndex(index: number): void {
    this.currentImageIndex.set(index);
  }

  // Métodos de status e informações
  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  getStatusLabel(status: string): string {
    const statusMap: { [key: string]: string } = {
      PERDIDO: 'Perdido',
      ENCONTRADO: 'Encontrado',
      REUNIDO: 'Reunido',
    };
    return statusMap[status] || status;
  }

  getIdade(idade: string): string {
    return getIdadePet(idade as any);
  }

  getGenderText(gender: string): string {
    return gender === 'F' ? 'Fêmea' : 'Macho';
  }

  getLocationInfo(): string {
    const address = this.pet()?.address;
    if (!address) return 'Localização não informada';

    const parts = [
      address.street,
      address.number,
      address.neighborhood,
      address.city,
      address.uf,
    ].filter((part) => part && part.trim() !== '');

    return parts.join(', ');
  }

  getDateInfo(): string {
    const date = this.pet()?.lastSeenDate;
    if (!date) return 'Data não informada';

    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  // Métodos de ação
  contactOwner(): void {
    const pet = this.pet();
    if (!pet) return;

    this.showContactModal = true;
  }

  sendMessage(type: 'WhatsApp' | 'Email' | 'Telefone'): void {
    const pet = this.pet();
    if (!pet) return;

    let url = '';
    const phone = pet.reporterPhone?.replace(/\D/g, '');
    const message = `Olá ${pet.reporterName}, vi o anúncio sobre ${
      pet.name || 'o pet'
    } no site e gostaria de ajudar.`;

    switch (type) {
      case 'WhatsApp':
        url = `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
        break;
      case 'Email':
        url = `mailto:${pet.reporterEmail}?subject=Sobre ${
          pet.name || 'o pet'
        }&body=${encodeURIComponent(message)}`;
        window.location.href = url;
        break;
      case 'Telefone':
        url = `tel:${phone}`;
        window.location.href = url;
        break;
    }

    // this.showContactModal.set(false);
  }

  editPet(): void {
    const pet = this.pet();
    if (!pet) return;

    this.router.navigate(['/editar-pet', pet.id]);
  }

  markAsReunited(): void {
    const pet = this.pet();
    if (!pet) return;

    this.alert
      .showConfirm(
        'Marcar como Reunido',
        `Deseja marcar ${pet.name || 'este pet'} como reunido com seu dono?`,
        'Sim, marcar',
        'Cancelar'
      )
      .then((confirmed: any) => {
        if (confirmed) {
          // Implementar chamada API para atualizar status
          // this.service.updateStatus(pet.id, 'REUNIDO').subscribe({
          //   next: () => {
          //     this.alert.showMsg(
          //       'success',
          //       'Sucesso',
          //       'Pet marcado como reunido!'
          //     );
          //     // Atualizar localmente
          //     this.pet.update((current: any) =>
          //       current ? { ...current, status: 'REUNIDO' } : null
          //     );
          //   },
          //   error: () => {
          //     this.alert.showMsg(
          //       'error',
          //       'Erro',
          //       'Não foi possível atualizar o status'
          //     );
          //   },
          // });
        }
      });
  }

  sharePet(): void {
    const pet = this.pet();
    if (!pet) return;

    if (navigator.share) {
      navigator.share({
        title: `${pet.name || 'Pet'} - ${this.getStatusLabel(pet.status)}`,
        text: `Ajude a encontrar ${pet.name || 'este pet'}! ${pet.description
          ?.replace(/<[^>]*>/g, '')
          .substring(0, 100)}...`,
        url: window.location.href,
      });
    } else {
      // Fallback para copiar link
      navigator.clipboard.writeText(window.location.href);
      this.alert.showMsg(
        'success',
        'Sucesso',
        'Link copiado para a área de transferência!'
      );
    }
  }

  goBack(): void {
    this.router.navigate(['/lost-found']);
  }

  sanitizedContent(): SafeHtml {
    const description = this.pet()?.description;
    if (!description) return '';

    const cleanHtml = description
      .replace(/style="[^"]*"/g, '')
      .replace(/class="ql-[^"]*"/g, '')
      .replace(/<p><br><\/p>/g, '');

    return this.sanitizer.bypassSecurityTrustHtml(cleanHtml);
  }
}
