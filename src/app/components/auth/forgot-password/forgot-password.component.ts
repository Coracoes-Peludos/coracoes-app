// forgot-password.component.ts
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

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css',
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private alert = inject(AlertService);

  isLoading = false;
  submitted = false;

  form: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const { email } = this.form.value;

    this.authService.forgotPassword(email).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.submitted = true;
        this.alert.showMsg(
          'success',
          'Sucesso',
          'Se o email existir em nossa base, enviaremos instruções para redefinição de senha.'
        );
      },
      error: (err) => {
        console.error('Erro ao solicitar reset:', err);
        this.isLoading = false;
        this.alert.showMsg(
          'error',
          'Erro',
          'Erro ao solicitar recuperação de senha. Tente novamente.'
        );
      },
    });
  }
}
