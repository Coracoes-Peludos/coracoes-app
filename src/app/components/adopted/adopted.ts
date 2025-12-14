import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { Pet } from '@components/pets/models/Pet';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import {
  getDefaultPaginationConfig,
  PaginationConfig,
} from '@components/shared/models/paginationConfig';
import { PaginationComponent } from '@components/shared/pagination/pagination.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { PetCardComponent } from "@components/pets/pet-card/pet-card.component";

@Component({
  selector: 'app-adopted',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    PaginationComponent,
    LoadingComponent,
    PetCardComponent
],
  templateUrl: './adopted.html',
  styleUrl: './adopted.css',
})
export class Adopted implements OnInit {
  private userService = inject(AuthService);
  private paginationService = inject(PaginationService);
  private cr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Dados
  adoptedPets: Pet[] = [];
  isLoading: boolean = false;
  searchTerm: string = '';
  rota = '';

  // Estatísticas
  totalAdoptions: number = 0;

  // Paginação
  paginationConfig: PaginationConfig = {
    ...getDefaultPaginationConfig(),
    pageSize: 8,
  };
  pageSizeOptions: number[] = [8, 16, 24, 32];
  private searchSubject = new Subject<string>();

  // Patinhas animadas
  paws: Array<{
    top: string;
    left: string;
    rotate: string;
    delay: string;
  }> = [];

  ngOnInit(): void {
    this.isLoading = true;
    this.rota = this.route.snapshot.queryParamMap.get('routeReturn') ?? '';
    // Configurar busca com debounce
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.paginationConfig.pageNumber = 1;
        this.loadAdoptedPets();
      });

    this.loadAdoptedPets();
    this.generateRandomPaws();
  }

  private loadAdoptedPets(): void {
    this.isLoading = true;

    const user = this.userService.getUser();
    const params: any = {
      statuses: 'ADOTADO',
      ...(user?.ongId && { ongIds: [user.ongId] }),
      ...(this.searchTerm && { search: this.searchTerm }),
    };

    this.paginationService
      .getPagedData<Pet>(
        'animals/paginated',
        this.paginationConfig.pageNumber,
        this.paginationConfig.pageSize,
        this.searchTerm,
        params
      )
      .subscribe({
        next: (response) => {
          const data = response.data;
          this.paginationConfig =
            this.paginationService.createPaginationConfig(response);
          this.totalAdoptions = response.totalCount || data.length;

          // Processar os dados para extrair o adotante aprovado
          data.forEach((pet) => {
            if (pet.adopters && pet.adopters.length > 0) {
              const approvedAdopter = pet.adopters.find(
                (a) => a.status === 'APROVADO'
              );
              if (approvedAdopter) {
                // Adicionar o adotante aprovado ao pet
                pet.adopter = approvedAdopter;
              }
            }
          });

          this.adoptedPets = data;
          this.isLoading = false;
          this.cr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  // Métodos auxiliares para exibição dos dados
  getPetImage(pet: Pet): string {
    if (pet.photos && pet.photos.length > 0) {
      // Retorna a primeira foto do pet
      return pet.photos[0].url;
    }
    return '@assets/img/banner_dogs_cats_1.png';
  }

  getSpeciesIcon(species: string): string {
    const iconMap: { [key: string]: string } = {
      CAO: 'ci pi-dog',
      GATO: 'ci pi-cat',
    };
    return iconMap[species] || 'pi pi-paw';
  }

  getAdopterName(pet: Pet): string {
    if (pet.adopter) {
      return pet.adopter.name;
    }
    // Fallback para quando não há adotante (ambiente de dev)
    return 'Família amorosa';
  }

  getAgeDisplay(age: string): string {
    const ageMap: { [key: string]: string } = {
      FILHOTE: 'Filhote',
      JOVEM: 'Jovem',
      ADULTO: 'Adulto',
      IDOSO: 'Idoso',
    };
    return ageMap[age] || age;
  }

  getSpeciesDisplay(species: string): string {
    const speciesMap: { [key: string]: string } = {
      CAO: 'Cachorro',
      GATO: 'Gato',
      OUTROS: 'Outros',
    };
    return speciesMap[species] || species;
  }

  getDescriptionPreview(description: string | undefined): string {
    if (!description) {
      return 'Este pet encontrou um lar amoroso!';
    }
    const plainText = description.replace(/<[^>]*>/g, '');
    const cleanText = plainText.replace(/&nbsp;/g, ' ');
    const singleSpacedText = cleanText.replace(/\s+/g, ' ');
    if (singleSpacedText.length > 120) {
      return singleSpacedText.substring(0, 120) + '...';
    }

    return singleSpacedText;
  }

  // Event Handlers
  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onPageChange(page: number): void {
    this.paginationConfig.pageNumber = page;
    this.loadAdoptedPets();
  }

  onPageSizeChange(pageSize: number): void {
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.pageNumber = 1;
    this.loadAdoptedPets();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.paginationConfig.pageNumber = 1;
    this.loadAdoptedPets();
  }

  // Gerar patinhas animadas
  generateRandomPaws() {
    const numberOfPaws = 25;

    this.paws = Array.from({ length: numberOfPaws }).map(() => ({
      top: Math.floor(Math.random() * 100) + '%',
      left: Math.floor(Math.random() * 100) + '%',
      rotate: Math.floor(Math.random() * 360) + 'deg',
      delay: Math.random() * 3 + 's',
    }));
  }

  returnPage() {
    if (this.rota) {
      // Decodifica a rota se necessário (para casos como %2Fongs)
      const decodedRoute = decodeURIComponent(this.rota);
      console.log('Navegando para:', decodedRoute);
      this.router.navigate([decodedRoute]);
    } else {
      this.router.navigate(['/pets']);
    }
  }
}
