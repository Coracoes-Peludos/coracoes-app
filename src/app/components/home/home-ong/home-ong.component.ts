import { NgClass } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { DashboardService } from '../home-admin/dashboard.service';
import {
  DashboardCard,
  OngDashboardStats,
  QuickAction,
  StatItem,
} from '../home-admin/models/dashboard';
@Component({
  selector: 'app-home-ong',
  standalone: true,
  imports: [LoadingComponent, NgClass, RouterLink],
  templateUrl: './home-ong.component.html',
  styleUrl: './home-ong.component.css',
})
export class HomeOngComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private service = inject(DashboardService);

  isLoading = signal(true);
  name = signal('');
  dashboardStats = signal<OngDashboardStats | null>(null);
  cards = signal<DashboardCard[]>([]);

  statsItems: StatItem[] = [
    {
      key: 'totalPets',
      label: 'Pets cadastrados',
      icon: 'pi pi-paw',
      iconClass: 'warning',
    },
    {
      key: 'availablePets',
      label: 'Pets para Adoção',
      icon: 'pi pi-heart',
      iconClass: 'info',
    },
    {
      key: 'adoptedPets',
      label: 'Adoções Realizadas',
      icon: 'pi pi-check-circle',
      iconClass: 'primary',
    },
  ];

  quickActions: QuickAction[] = [
    {
      label: 'Adicionar Novo Pet',
      icon: 'pi pi-plus',
      route: '/painel/dashboard/gen-pets/add',
      queryParams: null,
    },
  ];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    const user = this.authService.getUser();
    this.name.set(user?.name || 'Gestor');

    if (!user?.ongId) {
      this.isLoading.set(false);
      return;
    }

    this.service.getOngStats(user.ongId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.dashboardStats.set(res.data);
          this.updateCardsWithRealData(res.data);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar estatísticas:', error);
        this.isLoading.set(false);
      },
    });
  }

  updateCardsWithRealData(stats: OngDashboardStats) {
    this.cards.set([
      {
        title: 'Gerenciar Pets',
        description:
          'Adicione, edite e visualize todos os pets sob sua responsabilidade',
        img: '@assets/svg/pets_card.svg',
        color: '#10b981',
        route: '/painel/dashboard/gen-pets',
        stat: 'totalPets',
        queryParams: null,
      },
      {
        title: 'Dados da ONG',
        description: 'Atualize as informações da sua organização',
        img: '@assets/svg/ongs_card.svg',
        color: '#407BFF',
        route: `/painel/dashboard/complete-cad/${
          this.authService.getUser()?.ongId
        }/ong-edit`,
        queryParams: null,
      },
      {
        title: 'Gerenciar Adoções',
        description: 'Acompanhe o processo de adoção dos seus pets',
        img: '@assets/svg/adoption_card.svg',
        color: '#8B5CF6',
        stat: 'pendingAdoptions',
        route: '/painel/dashboard/gen-pets',
        queryParams: { status: 'EMPROCESSO' },
      },
    ]);
  }

  getStat(statKey: string): string {
    const stats = this.dashboardStats();
    if (!stats) return '0';

    const map: Record<string, number> = {
      totalPets: stats.animals.total,
      availablePets: stats.animals.available,
      adoptedPets: stats.animals.adopted,
      totalAdoptions: stats.adoptions.total,
      pendingAdoptions: stats.adoptions.pending,
      approvedAdoptions: stats.adoptions.approved,
      rejectedAdoptions: stats.adoptions.rejected,
    };

    return map[statKey]?.toString() ?? '0';
  }

  getStatValue(statKey: string): string {
    return this.getStat(statKey);
  }

  getBadgeCount(badgeKey: string): string {
    return this.getStat(badgeKey);
  }

  getStatSubtext(subtextKey: string): string {
    return '';
  }

  getPendingAdoptionsCount(): number {
    return this.dashboardStats()?.adoptions.pending || 0;
  }

  navigateToPets() {
    this.router.navigate(['/painel/dashboard/gen-pets']);
  }

  goToProfile() {
    const user = this.authService.getUser();
    if (user?.ongId) {
      this.router.navigate([
        '/painel/dashboard/complete-cad',
        user.ongId,
        'ong-edit',
      ]);
    }
  }

  goToReports() {
    this.router.navigate(['/painel/dashboard/reports']);
  }
}
