import { Routes } from '@angular/router';
import { About } from '@components/about/about';
import { Adopted } from '@components/adopted/adopted';
import { ForgotPasswordComponent } from '@components/auth/forgot-password/forgot-password.component';
import { LoginComponent } from '@components/auth/login/login.component';
import { ResetPasswordComponent } from '@components/auth/reset-password/reset-password.component';
import { Home } from '@components/home/home';
import { HomeAdminComponent } from '@components/home/home-admin/home-admin.component';
import { HomeLostFoundComponent } from '@components/home/home-lost-found/home-lost-found.component';
import { HomeOngComponent } from '@components/home/home-ong/home-ong.component';
import { GenLostFoundComponent } from '@components/lost-found/gen-lost-found/gen-lost-found.component';
import { LostFoundViewComponent } from '@components/lost-found/lost-found-view/lost-found-view.component';
import { LostFoundComponent } from '@components/lost-found/lost-found.component';
import { CompleteCadComponent } from '@components/ongs/complete-cad/complete-cad.component';
import { ListOngComponent } from '@components/ongs/list-ong/list-ong.component';
import { OngApprovedComponent } from '@components/ongs/ong-approved/ong-approved.component';
import { OngRegisterComponent } from '@components/ongs/ong-register/ong-register.component';
import { OngViewComponent } from '@components/ongs/ong-view/ong-view.component';
import { Ongs } from '@components/ongs/ongs';
import { PetAddComponent } from '@components/pets/pet-add/pet-add.component';
import { PetViewComponent } from '@components/pets/pet-view/pet-view.component';
import { Pets } from '@components/pets/pets';
import { PetsGenComponent } from '@components/pets/pets-gen/pets-gen.component';
import { UserListComponent } from '@components/users/user-list/user-list.component';
import { UserProfileComponent } from '@components/users/user-profile/user-profile.component';
import { Layout } from '@layout/layout';
import { authGuard } from '@utils/auth/auth.guard';
import { permissionGuard } from '@utils/auth/permission.guard';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'login', component: LoginComponent },
      { path: 'forgot-password', component: ForgotPasswordComponent },
      { path: 'reset-password', component: ResetPasswordComponent },
      {
        path: 'pets',
        children: [
          { path: '', component: Pets },
          { path: 'view/:id', component: PetViewComponent },
        ],
      },
      {
        path: 'ong',
        children: [
          { path: '', component: Ongs },
          { path: 'register', component: OngRegisterComponent },
          {
            path: 'view/:id/:typeView/:routeReturn',
            component: OngViewComponent,
          },
          {
            path: 'approved_ong',
            component: OngApprovedComponent,
          },
        ],
      },
      { path: 'adopted', component: Adopted },
      {
        path: 'lost-found',
        children: [
          { path: '', component: LostFoundComponent },
          { path: 'view/:id', component: LostFoundViewComponent },
        ],
      },
      { path: 'about', component: About },
      {
        path: 'painel',
        canActivate: [authGuard],
        children: [
          {
            path: '',
            redirectTo: 'dashboard',
            pathMatch: 'full',
          },
          {
            path: 'dashboard',
            children: [
              {
                path: 'home-admin',
                component: HomeAdminComponent,
                canActivate: [permissionGuard(['ADMIN'])],
              },
              {
                path: 'gen-ongs',
                component: ListOngComponent,
                canActivate: [permissionGuard(['ADMIN'])],
              },
              {
                path: 'gen-pets',
                canActivate: [permissionGuard(['ADMIN', 'ONG'])],
                children: [
                  { path: '', component: PetsGenComponent },
                  { path: 'add', component: PetAddComponent },
                  { path: 'edit/:id', component: PetAddComponent },
                  { path: 'view/:id', component: PetViewComponent },
                ],
              },
              {
                path: 'view-ong/:id/:typeView/:routeReturn',
                component: OngViewComponent,
                canActivate: [permissionGuard(['ADMIN'])],
              },
              {
                path: 'home',
                component: HomeOngComponent,
                canActivate: [permissionGuard(['ONG', 'ADMIN'])],
              },
              {
                path: 'complete-cad/:id/:type',
                component: CompleteCadComponent,
                canActivate: [permissionGuard(['ONG', 'ADMIN'])],
              },
              {
                path: 'home-lost-found',
                component: HomeLostFoundComponent,
                canActivate: [permissionGuard(['USUARIO_COMUM', 'ADMIN'])],
              },
              {
                path: 'gen-lost-found',
                canActivate: [permissionGuard(['USUARIO_COMUM', 'ONG'])],
                children: [
                  { path: 'add', component: GenLostFoundComponent },
                  { path: 'edit/:id', component: GenLostFoundComponent },
                  { path: 'view/:id', component: LostFoundViewComponent },
                ],
              },
              {
                path: 'gen-users',
                component: UserListComponent,
                canActivate: [permissionGuard(['ADMIN'])],
              },
              {
                path: 'users/profile/:id',
                component: UserProfileComponent,
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
