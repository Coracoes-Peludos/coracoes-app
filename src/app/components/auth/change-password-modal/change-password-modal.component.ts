import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { AlertService } from '@utils/services/alert.service';
import { DividerModule } from 'primeng/divider';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-change-password-modal',
  standalone: true,
  imports: [ReactiveFormsModule, PasswordModule, DividerModule, NgClass],
  templateUrl: './change-password-modal.component.html',
  styleUrl: './change-password-modal.component.css',
})
export class ChangePasswordModalComponent {
  private authService = inject(AuthService);
  private alert = inject(AlertService);

  @Output() closed = new EventEmitter<void>();
  @Output() passwordChanged = new EventEmitter<void>();

  isLoading = false;
  isVisible = true;

  passwordMatchValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (
      newPassword &&
      confirmPassword &&
      newPassword.value !== confirmPassword.value
    ) {
      return { mismatch: true };
    }
    return null;
  };

  form: FormGroup = new FormGroup(
    {
      currentPassword: new FormControl('', [Validators.required]),
      newPassword: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    { validators: this.passwordMatchValidator }
  );

  close() {
    this.isVisible = false;
    setTimeout(() => {
      this.closed.emit();
    }, 300);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const { currentPassword, newPassword } = this.form.value;

    this.authService
      .changePassword({ currentPassword, newPassword })
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.alert.showMsg(
              'success',
              'Sucesso',
              'Senha alterada com sucesso!'
            );
            this.passwordChanged.emit();
            this.close();
          } else {
            this.alert.showMsg(
              'error',
              'Erro',
              response.message || 'Erro ao alterar senha.'
            );
          }
        },
        error: (err) => {
          console.error('Erro ao alterar senha:', err);
          this.isLoading = false;
          this.alert.showMsg(
            'error',
            'Erro',
            'Erro ao alterar senha. Verifique a senha atual e tente novamente.'
          );
        },
      });
  }
}
