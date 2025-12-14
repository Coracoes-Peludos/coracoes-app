import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LoginDto } from '@components/auth/models/login';
import { AlertService } from '@utils/services/alert.service';
import { passwordMatchValidator } from '@utils/utils';
import { DividerModule } from 'primeng/divider';
import { PasswordModule } from 'primeng/password';
import { SkeletonModule } from 'primeng/skeleton';
import { OngsServices } from '../ongs.service';

@Component({
  selector: 'app-ong-approved',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PasswordModule,
    DividerModule,
    SkeletonModule,
    NgClass,
  ],
  templateUrl: './ong-approved.component.html',
  styleUrl: './ong-approved.component.css',
})
export class OngApprovedComponent {
  private route = inject(ActivatedRoute);
  private service = inject(OngsServices);
  private authService = inject(AuthService);
  private router = inject(Router);
  private alert = inject(AlertService);

  ong!: any;
  codigo: string = '';
  isLoading = false;

  form: FormGroup = new FormGroup(
    {
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/),
      ]),
      confirmPass: new FormControl('', Validators.required),
    },
    { validators: passwordMatchValidator }
  );

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id_ong'];
      const codigo = params['codigo'];
      if (!id || !codigo) return;
      this.load(id, codigo);
    });
  }

  private load(id: string, codigo: string) {
    this.service.verifyOng(id, codigo).subscribe((p) => {
      if (p.success) {
        this.ong = p.data;
        this.codigo = codigo;
      }
    });
  }

  send() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const password = this.form.value.password;
    const confirm = this.form.value.confirmPass;

    if (password !== confirm) {
      this.form.setErrors({ passwordMismatch: true });
      return;
    }

    this.isLoading = true;
    const payload = {
      ongId: this.ong.ongId,
      password: password,
      codigo: this.codigo,
    };

    this.service.definePassword(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success) {
          this.alert.showMsg(
            'success',
            'Bem-vindo!',
            'Cadastro concluído com sucesso! Agora siga o passo a passo para finalizar seu perfil.'
          );
          this.login(res.data, password);
        }
      },
      error: () => {
        this.isLoading = false;
        this.alert.showMsg(
          'error',
          'Erro ao definir senha',
          'Não foi possível definir sua senha no momento. Tente novamente mais tarde. Caso o problema persista, entre em contato com o suporte.'
        );
      },
    });
  }

  private login(obj: any, password: string) {
    this.isLoading = true;

    const credentials: LoginDto = {
      email: obj.userDto.email,
      password,
    };

    this.authService.login(credentials).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (!res.success) {
          return console.warn('Falha ao fazer login:', res.message);
        }

        this.router.navigate([
          '/painel/dashboard/complete-cad',
          obj.ongId,
          'finish-cad',
        ]);
        console.log(credentials, obj);
      },

      error: (err) => {
        this.isLoading = false;
        console.error('Erro de login:', err);
      },
    });
  }
}
