import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { OngsServices } from '@components/ongs/ongs.service';
import { QuillEditorComponent } from '@components/shared/quill-editor/quill-editor.component';
import { AlertService } from '@utils/services/alert.service';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { finalize } from 'rxjs';
import {
  getCorPredominante,
  getEspecie,
  getIdadeAproximada,
  getPorte,
  getStatusPet,
} from '../models/Pet';
import { PetsService } from '../services/pets.service';
@Component({
  selector: 'app-pet-add',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ConfirmPopupModule,
    ConfirmDialogModule,
    QuillEditorComponent,
  ],
  templateUrl: './pet-add.component.html',
  styleUrl: './pet-add.component.css',
})
export class PetAddComponent implements OnInit {
  private userService = inject(AuthService);
  private OngService = inject(OngsServices);
  private service = inject(PetsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private confirmationService = inject(ConfirmationService);
  private alert = inject(AlertService);

  isSubmitting = false;
  previewItems: { url: string; file?: File; id?: string }[] = [];
  removedFileIds: string[] = [];
  isDragOver = false;
  status = getStatusPet();
  cor = getCorPredominante();
  porte = getPorte();
  especie = getEspecie();
  idade = getIdadeAproximada();
  address: any = [];

  descriptionTextLength = 0;
  quillModules = {
    toolbar: {
      container: [
        ['bold', 'italic', 'underline'],
        [{ list: 'ordered' }, { list: 'bullet' }],
      ],
    },
  };
  maxDate = new Date().toISOString().split('T')[0];
  form = new FormGroup({
    id: new FormControl(null),
    name: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    breed: new FormControl('', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    species: new FormControl('', [
      Validators.required,
      Validators.maxLength(50),
    ]),
    gender: new FormControl('', [
      Validators.required,
      Validators.pattern('^[MFmf]$'),
    ]),
    size: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    approximateAge: new FormControl('', [
      Validators.required,
      Validators.maxLength(50),
    ]),
    mainColor: new FormControl('', [
      Validators.required,
      Validators.maxLength(50),
    ]),

    adoptionStatus: new FormControl('', Validators.required),

    neutered: new FormControl(false),
    specialNeeds: new FormControl(false),

    description: new FormControl('', [
      Validators.required,
      Validators.maxLength(2000),
    ]),

    rabiesVaccination: new FormControl<string | null>(null),
    deworming: new FormControl<string | null>(null),
    admissionDate: new FormControl<string | null>(null),
    adoptedDate: new FormControl<string | null>(null),

    ongId: new FormControl('', Validators.required),
    addressId: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    const user = this.userService.getUser();
    const id = this.route.snapshot.paramMap.get('id');

    if (user?.ongId) {
      this.form.patchValue({ ongId: user.ongId });
      this.getAddres(user.ongId);
    }

    if (id) {
      this.getPet(id);
    }

    this.form.get('description')?.valueChanges.subscribe((html) => {
      this.descriptionTextLength = this.stripHtml(html || '').length;

      if (this.descriptionTextLength > 2000) {
        this.form.get('description')?.setErrors({ maxlength: true });
      }
    });

    this.form.controls.adoptionStatus.valueChanges.subscribe((p) => {
      const adoptedDateControl = this.form.get('adoptedDate');
      if (p === 'ADOTADO') {
        adoptedDateControl?.setValidators([Validators.required]);
      } else {
        adoptedDateControl?.clearValidators();
        adoptedDateControl?.setValue(null);
      }
      adoptedDateControl?.updateValueAndValidity();
    });
  }

  // Método para remover HTML e obter texto puro
  private stripHtml(html: string): string {
    if (!html) return '';

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  getPet(id: any) {
    this.service.getById(id).subscribe((p) => {
      if (p.success) {
        this.form.patchValue(p.data);

        const description = p.data.description || '';
        this.descriptionTextLength = this.stripHtml(description).length;

        if (p.data.photos && Array.isArray(p.data.photos)) {
          this.previewItems = p.data.photos.map((photo: any) => ({
            id: photo.id,
            url: photo.url,
          }));
        }
      }
    });
  }

  getAddres(ongId: string) {
    this.OngService.getOngAddresses(ongId).subscribe((p) => {
      if (p.success && p.data) {
        this.address = [
          ...p.data.map((a: any) => ({
            id: a.id,
            label: `${a.street ?? ''}, ${a.number ?? ''} - ${
              a.neighborhood ?? ''
            }, ${a.city ?? ''} - ${a.cep ?? ''} / ${a.uf}`,
          })),
        ];
      } else {
        this.address = [{ id: '', label: 'Nenhum endereço encontrado' }];
      }
    });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;

    if (!event.dataTransfer?.files?.length) return;

    const files = event.dataTransfer.files;
    this.handleFiles(files);
  }

  onFilesSelected(event: any) {
    const files: FileList = event.target.files;
    if (!files?.length) return;
    this.handleFiles(files);
  }

  private handleFiles(files: FileList) {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!file.type.startsWith('image/')) continue;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewItems.push({
          url: e.target.result,
          file: file,
        });
      };

      reader.readAsDataURL(file);
    }
  }

  removePhoto(index: number) {
    const item = this.previewItems[index];

    if (item.id) {
      this.removedFileIds.push(item.id);
    }

    this.previewItems.splice(index, 1);
  }

  send() {
    this.isSubmitting = true;
    const descriptionValue = this.form.get('description')?.value || '';
    const plainText = this.stripHtml(descriptionValue);

    if (plainText.length > 2000) {
      this.form.get('description')?.setErrors({ maxlength: true });
      this.form.markAllAsTouched();
      this.isSubmitting = false;
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.isSubmitting = false;
      return;
    }

    const formValue = this.form.getRawValue();
    const formData = new FormData();

    Object.keys(formValue).forEach((key) => {
      const value = formValue[key as keyof typeof formValue];
      if (value !== null && value !== undefined) {
        formData.append(key, value as any);
      }
    });

    // novas imagens
    this.previewItems
      .filter((p) => p.file)
      .forEach((p) => {
        formData.append('Files', p.file!, p.file!.name);
      });

    // imagens removidas
    this.removedFileIds.forEach((id) => {
      formData.append('RemovedFileIds', id);
    });

    const id = this.route.snapshot.paramMap.get('id');
    const request$ = id
      ? this.service.updatePet(formData)
      : this.service.createPet(formData);

    request$.pipe(finalize(() => (this.isSubmitting = false))).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.confirmationService.confirm({
            key: 'confirmPetDialog',
            message: id
              ? 'Dados do PET atualizado com sucesso!'
              : 'O pet foi cadastrado com sucesso no sistema!',
            header: id
              ? 'Dados salvo com sucesso'
              : 'Cadastro de Pet realizado',
            icon: 'pi pi-check-circle text-green-500',
            closable: false,
            rejectVisible: false,
            acceptLabel: 'Ver pets',
            acceptButtonStyleClass: 'btn_success_custom',
            accept: () => this.navigate('/painel/dashboard/gen-pets'),
          });
        }
      },
      error: (err) => {
        console.error(err);
        this.alert.showMsg(
          'error',
          'Salvar PET',
          'Erro ao salvar os dados do PET. Tente novamente.'
        );
      },
    });
  }

  cancel() {
    this.navigate('/painel/dashboard/gen-pets');
  }

  navigate(rota: string) {
    this.router.navigate([rota]);
  }
}
