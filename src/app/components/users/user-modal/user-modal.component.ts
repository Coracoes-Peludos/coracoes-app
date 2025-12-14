import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AlertService } from '@utils/services/alert.service';
import { passwordMatchValidator } from '@utils/utils';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { InputSwitchModule } from 'primeng/inputswitch';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TagModule } from 'primeng/tag';
import { User, UserPermission } from '../models/user.model';
import { UserManagementService } from '../user-management.service';

@Component({
  selector: 'app-user-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    InputSwitchModule,
    InputMaskModule,
    TagModule,
    ButtonModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './user-modal.component.html',
  styleUrls: ['./user-modal.component.css'],
})
export class UserModalComponent implements OnInit, OnChanges {
  private userService = inject(UserManagementService);
  private alert = inject(AlertService);

  @Input() visible: boolean = false;
  @Input() mode: 'create' | 'view' = 'create';
  @Input() userToView: User | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() userCreated = new EventEmitter<User>();

  userForm!: FormGroup;
  loading: boolean = false;

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes);
    this.initForm();
  }

  initForm(): void {
    this.userForm = new FormGroup(
      {
        name: new FormControl('', [
          Validators.required,
          Validators.minLength(3),
        ]),
        email: new FormControl('', [Validators.required, Validators.email]),
        phoneNumber: new FormControl('', Validators.required),
        isWhatsapp: new FormControl(true),
        sendWelcomeEmail: new FormControl(true),
        password: new FormControl('', [
          Validators.minLength(6),
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/),
        ]),
        confirmPassword: new FormControl(''),
      },
      { validators: passwordMatchValidator }
    );
    console.log(this.mode, this.userToView);
    // Se for modo visualização, carrega os dados
    if (this.mode === 'view' && this.userToView) {
      this.loadUserData();
    }

    // Se for modo visualização, desabilita o formulário
    if (this.mode === 'view') {
      this.userForm.disable();
    }
  }

  loadUserData(): void {
    if (!this.userToView) return;

    this.userForm.patchValue({
      name: this.userToView.name,
      email: this.userToView.email,
      phoneNumber: this.userToView.phoneNumber,
      isWhatsapp: this.userToView.isWhatsapp || true,
    });
  }

  get title(): string {
    return this.mode === 'create'
      ? 'Cadastrar Novo Administrador'
      : 'Visualizar Administrador';
  }

  get isFormValid(): boolean {
    return this.userForm.valid;
  }

  onHide(): void {
    this.visibleChange.emit(false);
    this.resetForm();
  }

  resetForm(): void {
    this.userForm.reset({
      isWhatsapp: true,
      sendWelcomeEmail: true,
    });
    this.userForm.enable();
  }

  onSubmit(): void {
    if (!this.isFormValid || this.loading) return;

    this.loading = true;

    const formValue = this.userForm.value;
    const userData = {
      name: formValue.name,
      email: formValue.email,
      phoneNumber: formValue.phoneNumber,
      isWhatsapp: formValue.isWhatsapp,
      permissions: [UserPermission.ADMIN],
      password: formValue.password || null,
      sendWelcomeEmail: formValue.sendWelcomeEmail,
      isActive: true,
    };

    this.userService.createUser(userData).subscribe({
      next: (response: any) => {
        this.alert.showMsg(
          'success',
          'Administrador Criado',
          'Novo administrador cadastrado com sucesso!'
        );

        // Emite o novo usuário criado
        const newUser: User = {
          id: response.data?.userId || this.generateTempId(),
          name: userData.name,
          email: userData.email,
          phoneNumber: userData.phoneNumber,
          permissions: userData.permissions,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        this.userCreated.emit(newUser);
        this.onHide();
      },
      error: (error) => {
        console.error('Erro ao criar administrador:', error);
        this.alert.showMsg(
          'error',
          'Erro',
          error.error?.message || 'Não foi possível criar o administrador.'
        );
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  private generateTempId(): string {
    return 'temp_' + Math.random().toString(36).substr(2, 9);
  }
}
