// reset-password.component.ts
import { NgClass } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlertService } from '@utils/services/alert.service';
import { DividerModule } from 'primeng/divider';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PasswordModule,
    DividerModule,
    NgClass,
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alert = inject(AlertService);

  isLoading = false;
  private passwordMatchValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    const password = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (
      password &&
      confirmPassword &&
      password.value !== confirmPassword.value
    ) {
      return { mismatch: true };
    }
    return null;
  };

  form: FormGroup = new FormGroup(
    {
      email: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validators.email,
      ]),
      token: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
      ]),
      newPassword: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    { validators: this.passwordMatchValidator }
  );

  ngOnInit() {
    // Preenche email e token da URL se existirem
    this.route.queryParams.subscribe((params) => {
      if (params['email']) {
        this.form.patchValue({ email: params['email'] });
      }
      if (params['token']) {
        this.form.patchValue({ token: params['token'] });
      }
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const { email, token, newPassword } = this.form.getRawValue();

    this.authService.resetPassword({ email, token, newPassword }).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (!res.success) {
          return this.alert.showMsg(
            'warn',
            'Senha',
            res.message || 'Erro ao redefinir senha.'
          );
        }

        this.alert.showMsg(
          'success',
          'Sucesso',
          'Senha redefinida com sucesso!'
        );
        this.router.navigate(['/login']);
      },

      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao redefinir senha:', err);

        this.alert.showMsg(
          'error',
          'Erro',
          'Erro ao redefinir senha. Verifique o código e tente novamente.'
        );
      },
    });
  }
}
