import { NgClass, NgOptimizedImage } from '@angular/common';
import { Component, HostListener, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { ChangePasswordModalComponent } from '@components/auth/change-password-modal/change-password-modal.component';
import { filter } from 'rxjs';

interface ToolbarMenuItem {
  path?: string;
  icon?: string;
  label: string;
  action?: () => void;
}

@Component({
  selector: 'app-toolbar',
  imports: [
    NgOptimizedImage,
    RouterLink,
    RouterLinkActive,
    NgClass,
    ChangePasswordModalComponent,
  ],
  standalone: true,
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.css',
})
export class Toolbar {
  private router = inject(Router);
  private authService = inject(AuthService);

  protected USER_MENU_DROP: ToolbarMenuItem[] = [];

  // Menus base
  private PUBLIC_MENU: ToolbarMenuItem[] = [
    { path: '/home', label: 'Home' },
    { path: '/pets', label: 'Pets' },
    { path: '/ong', label: 'Ongs' },
    { path: '/lost-found', label: 'Achados e Perdidos' },
  ];

  private PRIVATE_MENU: ToolbarMenuItem[] = [
    { path: '/painel/dashboard/home', label: 'Home' },
    { path: '/painel/dashboard/gen-pets', label: 'Pets' },
  ];

  private PRIVATE_MENU_ADMIN: ToolbarMenuItem[] = [
    { path: '/painel/dashboard/home-admin', label: 'Home' },
    { path: '/painel/dashboard/gen-ongs', label: 'Ongs' },
    { path: '/painel/dashboard/home-admin/users', label: 'Usuarios' },
  ];

  menuItem = signal<ToolbarMenuItem[]>(this.PUBLIC_MENU);
  isMenuOpen = signal(false);
  isDash = signal(false);
  isProfileMenuOpen = signal(false);
  showChangePasswordModal = signal(false);

  constructor() {
    this.setupMenuWatcher();
    this.setupResizeListener();
  }

  setupMenuWatcher() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateMenuBasedOnRoute();
      });

    this.updateMenuBasedOnRoute();
  }

  updateMenuBasedOnRoute() {
    const url = this.router.url;
    const isAdmin = this.authService.hasPermission('ADMIN');
    const isLostFound = this.authService.hasPermission('USUARIO_COMUM');
    const logged = this.isLoggedIn();
    const user = this.authService.getUser();
    const isOng = this.authService.hasPermission('ONG');

    let currentMenu: ToolbarMenuItem[] = [];

    if (url.includes('approved_ong') || url.includes('finish-cad')) {
      this.isDash.set(url.includes('finish-cad'));
    } else if (url.startsWith('/painel') && !isLostFound) {
      currentMenu = isAdmin
        ? [...this.PRIVATE_MENU_ADMIN]
        : [...this.PRIVATE_MENU];
      this.isDash.set(true);
    } else {
      currentMenu = [...this.PUBLIC_MENU];
      if (!this.isMobile() && !logged)
        currentMenu.push({ path: '/login', label: 'Entrar' });
      this.isDash.set(false);
    }

    const isInPainelRoute = url.startsWith('/painel');

    if (logged && isOng && user?.ongActive === false) {
      this.USER_MENU_DROP = [
        {
          icon: 'bi bi-check2-circle',
          label: 'Completar Cadastro',
          action: () =>
            this.router.navigate([
              '/painel/dashboard/complete-cad',
              user.ongId,
              'finish-cad',
            ]),
        },
      ];
      this.menuItem.set(currentMenu);
      return;
    }
    this.USER_MENU_DROP = logged
      ? [
          ...(isInPainelRoute
            ? [
                {
                  icon: 'bi bi-house-fill',
                  label: 'Voltar',
                  action: () => this.gotToHome(),
                },
              ]
            : [
                {
                  icon: 'bi bi-person-lines-fill',
                  label: 'Painel',
                  action: () => this.navigate(),
                },
              ]),
          ...(!isAdmin
            ? [
                {
                  icon: 'bi bi-person-lines-fill',
                  label: 'Alterar Dados',
                  action: () => this.goToMyData(),
                },
              ]
            : []),
          {
            icon: 'bi bi-key-fill',
            label: 'Alterar Senha',
            action: () => this.changePass(),
          },
          {
            icon: 'bi bi-box-arrow-left',
            label: 'Sair',
            action: () => this.logout(),
          },
        ]
      : [];

    this.menuItem.set(currentMenu);
  }

  isMobile(): boolean {
    return window.innerWidth <= 768;
  }

  setupResizeListener() {
    window.addEventListener('resize', () => {
      this.updateMenuBasedOnRoute();
    });
  }

  changePass(): void {
    this.closeProfileMenu();
    this.showChangePasswordModal.set(true);
  }
  onPasswordModalClosed(): void {
    this.showChangePasswordModal.set(false);
  }

  // Verifica se o usuário está logado
  isLoggedIn(): boolean {
    const currentUrl = this.router.url;
    return this.authService.isLoggedIn() && !currentUrl.includes('finish-cad');
  }

  getProfilePhoto(): string {
    return (
      this.authService.getUserProfilePhoto() || '@assets/img/default-avatar.png'
    );
  }

  // Alterna o menu do perfil
  toggleProfileMenu() {
    this.isProfileMenuOpen.update((open) => !open);
  }

  // Fecha o menu do perfil
  closeProfileMenu() {
    this.isProfileMenuOpen.set(false);
  }

  // Navega para meus dados
  goToMyData() {
    this.closeProfileMenu();
    if (!this.authService.hasPermission('ADMIN')) {
      var user = this.authService.getUser();

      this.router.navigate([
        '/painel/dashboard/complete-cad',
        user?.ongId,
        'ong-edit',
      ]);
    } else {
      this.router.navigate(['/painel/dashboard/profile']);
    }
  }

  // Faz logout
  logout() {
    this.closeProfileMenu();
    this.authService.logout();
    this.updateMenuBasedOnRoute();
  }

  gotToHome() {
    this.router.navigate(['/home']);
  }

  handleMenuItemClick(item: ToolbarMenuItem) {
    this.closeMenu();

    if (item.action) {
      item.action();
    } else if (item.path) {
      this.router.navigate([item.path]);
    }
  }

  toggleMenu() {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  handleEscape() {
    this.closeMenu();
    this.closeProfileMenu();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    if (event.target.innerWidth > 768) {
      this.closeMenu();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.profile-menu') && !target.closest('.profile-icon')) {
      this.closeProfileMenu();
    }
  }

  navigate() {
    this.closeProfileMenu();
    if (this.authService.hasPermission('ADMIN')) {
      this.router.navigate(['/painel/dashboard/home-admin']);
    } else {
      this.router.navigate(['/painel/dashboard/home']);
    }
  }
}
