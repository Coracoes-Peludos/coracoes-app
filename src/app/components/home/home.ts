import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Address } from '@components/ongs/models/Ong';
import { OngsServices } from '@components/ongs/ongs.service';
import { Pet } from '@components/pets/models/Pet';
import { PetCardComponent } from '@components/pets/pet-card/pet-card.component';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { MapViewComponent } from '@components/shared/map-view/map-view.component';
import { PaginationService } from '@components/shared/pagination/pagination.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MapViewComponent, PetCardComponent, RouterLink, LoadingComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private service = inject(OngsServices);
  private paginationService = inject(PaginationService);

  ongAddressesList: Address[] = [];
  pets: Pet[] = [];

  isLoading = signal(true);

  async ngOnInit(): Promise<void> {
    this.loadData();
  }

  private loadData(): void {
    this.isLoading.set(true);
    Promise.all([this.loadPets(), this.loadOngAddresses()]).finally(() =>
      this.isLoading.set(false)
    );
  }

  private loadOngAddresses(): Promise<void> {
    return new Promise((resolve) => {
      this.service.getAllOngAddresses().subscribe({
        next: (res: any) => {
          if (res?.success && Array.isArray(res.data)) {
            this.ongAddressesList = res.data;
          } else {
            this.ongAddressesList = [];
          }
          resolve();
        },
        error: () => {
          this.ongAddressesList = [];
          resolve();
        },
      });
    });
  }

  private loadPets(): Promise<void> {
    return new Promise((resolve) => {
      this.pets = [];

      this.paginationService
        .getPagedData<Pet>('animals/paginated', 1, 3, '', {
          statuses: 'DISPONIVEL',
        })
        .subscribe({
          next: (response) => {
            this.pets = response.data;
            resolve();
          },
          error: () => {
            this.pets = [];
            resolve();
          },
        });
    });
  }
}
