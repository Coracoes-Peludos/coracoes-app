import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AlertService } from '@utils/services/alert.service';
import { AuthService } from '../auth.service';
import { UserDTO } from '../models/login';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private alert = inject(AlertService);
  isLoading = false;

  form: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  login() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.login(this.form.value).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (!res.success || !res.data) {
          return this.alert.showMsg(
            'warn',
            'Login',
            res.message || 'Erro ao realizar login!'
          );
        }

        const user: UserDTO = res.data.user;

        // ADMIN
        if (this.authService.hasPermission('ADMIN')) {
          return this.router.navigate(['/painel/dashboard/home-admin']);
        }

        // ONG
        if (this.authService.hasPermission('ONG')) {
          if (user.ongId && !user.ongActive) {
            return this.router.navigate([
              '/painel/dashboard/complete-cad',
              user.ongId,
              'finish-cad',
            ]);
          }
          return this.router.navigate(['/painel/dashboard/home']);
        }

        if (this.authService.hasPermission('USUARIO_COMUM')) {
          return this.router.navigate(['/lost-found']);
        }
      },

      error: (_) => {
        this.isLoading = false;
        this.alert.showMsg('error', 'Login', 'Erro ao realizar o login!');
      },
    });
  }
}
