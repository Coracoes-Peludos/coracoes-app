import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { formatPhoneNumber } from '@utils/formatters';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { Divider } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { TabViewModule } from 'primeng/tabview';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    TabViewModule,
    MessageModule,
    Divider,
  ],
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class LoginModalComponent {
  @Output() loginSuccess = new EventEmitter<any>();
  @Output() registerSuccess = new EventEmitter<any>();
  @Output() closeModal = new EventEmitter<void>();
  private service = inject(AuthService);

  visible = true;
  activeTabIndex = 0;

  // Dados do login
  loginData = {
    email: '',
    password: '',
  };

  // Dados do cadastro
  registerData = {
    name: '',
    email: '',
    phone: '',
    isWhatsapp: false,
    password: '',
    confirmPassword: '',
    permission: 'USUARIO_COMUM',
    isActive: true,
  };

  loading = false;
  errorMessage = '';

  onLogin() {
    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Por favor, preencha todos os campos.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.service.login(this.loginData).subscribe({
      next: (res) => {
        if (res.success) {
          this.loading = false;
          this.loginSuccess.emit(res);
          this.visible = false;
        } else {
          this.loading = false;
          this.errorMessage = `Erro ao realizar login: ${res.message}`;
          return;
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err?.error?.message || 'Erro ao realizar login. Tente novamente.';
      },
    });
  }

  onRegister() {
    if (
      !this.registerData.name ||
      !this.registerData.email ||
      !this.registerData.phone ||
      !this.registerData.password
    ) {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios.';
      return;
    }

    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.errorMessage = 'As senhas não coincidem.';
      return;
    }

    if (this.registerData.password.length < 8) {
      this.errorMessage = 'A senha deve ter pelo menos 8 caracteres.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.service.register(this.registerData).subscribe({
      next: (res) => {
        this.registerSuccess.emit(res);
        const loginPayload = {
          email: this.registerData.email,
          password: this.registerData.password,
        };

        this.service.login(loginPayload).subscribe({
          next: (loginRes) => {
            this.loading = false;
            this.loginSuccess.emit(loginRes);
            this.visible = false;
          },
          error: (loginErr) => {
            this.loading = false;
            this.errorMessage =
              loginErr?.error?.message ||
              'Cadastro realizado, mas ocorreu um erro ao efetuar login.';
          },
        });
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err?.error?.message || 'Erro ao realizar cadastro. Tente novamente.';
      },
    });
  }

  onHide() {
    this.closeModal.emit();
  }

  clearErrors() {
    this.errorMessage = '';
  }

  formatPhoneLoginModal(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(input.value);

    this.registerData.phone = formatted;
  }
}
