export interface OngDashboardStats {
  animals: AnimalStats;
  adoptions: AdoptionStats;
}
export interface AdminDashboardStats {
  organizations: OrganizationStats;
  users: UserStats;
  animals: AnimalStats;
  adoptions: AdoptionStats;
  lostFound: LostFoundStats;
}

export interface OrganizationStats {
  total: number;
  pending: number;
  active: number;
  inactive: number;
}

export interface UserStats {
  total: number;
  admins: number;
  active: number;
}

export interface AnimalStats {
  total: number;
  available: number;
  adopted: number;
}

export interface AdoptionStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface LostFoundStats {
  total: number;
  pending: number;
  resolved: number;
}

export interface DashboardCard {
  title: string;
  description: string;
  img: string;
  color: string;
  route: string;
  stat?: string;
  badge?: string;
  queryParams?: any;
}

export interface StatItem {
  key: string;
  label: string;
  icon: string;
  iconClass: string;
  subtext?: string;
}

export interface QuickAction {
  label: string;
  icon: string;
  route: string;
  queryParams?: any;
  condition?: () => boolean;
  badge?: () => number;
}

export function getStatsItems() {
  return [
    {
      key: 'organizations',
      label: 'ONGs Cadastradas',
      icon: 'pi pi-building',
      iconClass: 'primary',
      subtext: 'pending',
    },
    {
      key: 'users',
      label: 'Usuários Ativos',
      icon: 'pi pi-users',
      iconClass: 'success',
      subtext: 'admins',
    },
    {
      key: 'animals',
      label: 'Animais para Adoção',
      icon: 'pi pi-paw',
      iconClass: 'warning',
      subtext: 'adopted',
    },
    {
      key: 'adoptions',
      label: 'Processos de Adoção',
      icon: 'pi pi-heart',
      iconClass: 'info',
      subtext: 'pending',
    },
    {
      key: 'lostFound',
      label: 'Achados e Perdidos',
      icon: 'pi pi-map-marker',
      iconClass: 'danger',
      subtext: 'active',
    },
  ];
}

export function getCards() {
  return [
    {
      title: 'Gerenciar ONGs',
      description:
        'Aprove, reprove e gerencie organizações cadastradas na plataforma.',
      color: '#407BFF',
      rote: '/painel/dashboard/gen-ongs',
      img: '@assets/svg/ongs_card.svg',
      stat: 'ongsCount',
      badge: 'pendingOngs',
    },
    {
      title: 'Gerenciar Usuários',
      description:
        'Controle acesso de usuários e gerencie permissões do sistema.',
      color: '#FFC727',
      rote: '/painel/dashboard/gen-users',
      img: '@assets/svg/users_card.svg',
      stat: 'usersCount',
    },
    {
      title: 'Animais para Adoção',
      description: 'Visualize todos os pets disponíveis para adoção.',
      color: '#10B981',
      rote: '/painel/dashboard/animals',
      img: '@assets/svg/pets_card.svg',
      stat: 'animalsCount',
    },
    {
      title: 'Processos de Adoção',
      description: 'Acompanhe solicitações de adoção em andamento.',
      color: '#8B5CF6',
      rote: '/painel/dashboard/adoptions',
      img: '@assets/svg/adoption_card.svg',
      stat: 'adoptionsCount',
      badge: 'pendingAdoptions',
    },
    {
      title: 'Achados e Perdidos',
      description: 'Gerencie reports de pets perdidos e encontrados.',
      color: '#F59E0B',
      rote: '/painel/dashboard/lost-found',
      img: '@assets/svg/lost_found_card.svg',
      stat: 'lostFoundCount',
      badge: 'activeReports',
    },
  ];
}
