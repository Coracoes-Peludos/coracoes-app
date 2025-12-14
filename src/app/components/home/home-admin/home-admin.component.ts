import { NgClass } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { DashboardService } from './dashboard.service';
import {
  AdminDashboardStats,
  getCards,
  getStatsItems,
} from './models/dashboard';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [RouterLink, NgClass, LoadingComponent],
  templateUrl: './home-admin.component.html',
  styleUrl: './home-admin.component.css',
})
export class HomeAdminComponent implements OnInit {
  private authService = inject(AuthService);
  private service = inject(DashboardService);
  protected userName = signal('');
  cards = getCards();

  statsItems = getStatsItems();
  protected readonly isLoading = signal(true);
  quickActions = [
    {
      label: 'Ver ONGs Pendentes',
      icon: 'pi pi-eye',
      route: '/painel/dashboard/gen-ongs',
      queryParams: { status: 'PENDENTE' },
      condition: () => this.dashboardStats.organizations.pending > 0,
      badge: () => this.dashboardStats.organizations.pending,
    },
    {
      label: 'Adoções Pendentes',
      icon: 'pi pi-inbox',
      route: '/painel/dashboard/adoptions',
      queryParams: null,
      condition: () => this.dashboardStats.adoptions.pending > 0,
      badge: () => this.dashboardStats.adoptions.pending,
    },
    {
      label: 'Adicionar Usuário',
      icon: 'pi pi-user-plus',
      route: '/painel/dashboard/gen-users',
      queryParams: null,
      condition: null,
      badge: null,
    },
  ];

  dashboardStats = {} as AdminDashboardStats;

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user?.name) {
      this.userName.set(user.name);
    }
    this.loadDashboardStats();
  }

  getStatValue(statKey: string): number {
    return (
      this.dashboardStats[statKey as keyof typeof this.dashboardStats]?.total ||
      0
    );
  }

  getStatSubtext(subtextKey: string): string {
    const subtextMap: { [key: string]: () => string } = {
      pending: () => `${this.dashboardStats.organizations.pending} pendentes`,
      admins: () => `${this.dashboardStats.users.admins} administradores`,
      adopted: () => `${this.dashboardStats.animals.adopted} adotados`,
      active: () => `${this.dashboardStats.lostFound.pending} pendentes`,
    };

    return subtextMap[subtextKey]?.() || '';
  }

  getStat(statKey: string): number {
    const statMap: { [key: string]: number } = {
      ongsCount: this.dashboardStats.organizations.total,
      usersCount: this.dashboardStats.users.total,
      animalsCount: this.dashboardStats.animals.available,
      adoptionsCount: this.dashboardStats.adoptions.total,
      lostFoundCount: this.dashboardStats.lostFound.total,
    };
    return statMap[statKey] || 0;
  }

  getBadgeCount(badgeKey: string): number {
    const badgeMap: { [key: string]: number } = {
      pendingOngs: this.dashboardStats.organizations.pending,
      pendingAdoptions: this.dashboardStats.adoptions.pending,
      activeReports: this.dashboardStats.lostFound.pending,
    };
    return badgeMap[badgeKey] || 0;
  }

  loadDashboardStats(): void {
    this.isLoading.set(true);
    this.service.getAdminStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.dashboardStats = res.data as AdminDashboardStats;
          this.isLoading.set(false);
        }
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }
}
