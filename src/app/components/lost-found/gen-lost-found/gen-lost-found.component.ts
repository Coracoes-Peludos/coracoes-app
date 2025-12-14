import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LostFoundService } from '@components/lost-found/lost-found.service';
import { AddressForm, UFList } from '@components/ongs/models/Address';
import {
  getCorPredominante,
  getEspecie,
  getIdadeAproximada,
  getPorte,
  getStatusPetLostFound,
} from '@components/pets/models/Pet';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { QuillEditorComponent } from '@components/shared/quill-editor/quill-editor.component';
import { formatCep, formatPhoneNumber } from '@utils/formatters';
import { AlertService } from '@utils/services/alert.service';
import { CepService } from '@utils/services/cep.service';
import { stateCenters } from '@utils/utils';
import L from 'leaflet';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { finalize, map, Observable, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-gen-lost-found',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ConfirmDialogModule,
    MessageModule,
    QuillEditorComponent,
    LoadingComponent,
  ],
  templateUrl: './gen-lost-found.component.html',
  styleUrl: './gen-lost-found.component.css',
})
export class GenLostFoundComponent implements OnInit {
  private service = inject(LostFoundService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private confirmationService = inject(ConfirmationService);
  private alert = inject(AlertService);
  private authService = inject(AuthService);
  private cepService = inject(CepService);

  // Variáveis do componente
  isLoading = false;
  isSubmitting = false;
  previewItems: { url: string; file?: File; id?: string }[] = [];
  removedFileIds: string[] = [];
  isDragOver = false;
  isEdit = false;
  editingId: string | null = null;

  // Opções para selects
  status = getStatusPetLostFound();
  cor = getCorPredominante();
  porte = getPorte();
  especie = getEspecie();
  idade = getIdadeAproximada();
  ufs = UFList;

  // Variáveis para mapa e CEP
  map: L.Map | undefined;
  marker: L.Marker | undefined;
  isLoadingCep = false;
  isSearchingLocation = false;
  buttonSearchingLocation = false;
  showMap = false;

  msgMap = {
    severity: '',
    text: '',
    visible: false,
  };

  maxDate = new Date().toISOString().split('T')[0];
  descriptionTextLength = 0;

  form = new FormGroup({
    id: new FormControl(''),
    // Dados do Pet
    name: new FormControl('', [Validators.maxLength(100)]),
    breed: new FormControl('', [Validators.maxLength(100)]),
    species: new FormControl('', [
      Validators.required,
      Validators.maxLength(50),
    ]),
    gender: new FormControl('', [
      Validators.required,
      Validators.pattern('^[MF]$'),
    ]),
    size: new FormControl('', [Validators.maxLength(50)]),
    approximateAge: new FormControl('', [Validators.maxLength(50)]),
    mainColor: new FormControl('', [Validators.maxLength(50)]),
    description: new FormControl('', [
      Validators.required,
      Validators.maxLength(2000),
    ]),

    // Datas
    lastSeenDate: new FormControl(''),
    foundDate: new FormControl(''),
    status: new FormControl('PERDIDO', Validators.required),

    // Dados do Reportante
    reporterName: new FormControl('', [
      Validators.required,
      Validators.maxLength(150),
    ]),
    reporterEmail: new FormControl('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(150),
    ]),
    reporterPhone: new FormControl('', [
      Validators.required,
      Validators.maxLength(20),
    ]),
    userId: new FormControl(''),
    // Endereço
    address: new FormGroup({
      id: new FormControl(null),
      cep: new FormControl('', Validators.required),
      logradouro: new FormControl('', Validators.required),
      numero: new FormControl(''),
      complemento: new FormControl(''),
      bairro: new FormControl('', Validators.required),
      cidade: new FormControl('', Validators.required),
      uf: new FormControl('', Validators.required),
      no_numero: new FormControl(false),
      geo: new FormControl({ value: '', disabled: true }),
    }),
  });

  ngOnInit(): void {
    this.preloadUserData();
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.isEdit = true;
        this.editingId = id;
        this.loadData(id);
      }
    });

    this.form.get('description')?.valueChanges.subscribe((html) => {
      this.descriptionTextLength = this.stripHtml(html || '').length;
      if (this.descriptionTextLength === 0) {
        this.form.get('description')?.setErrors({ required: true });
      } else if (this.descriptionTextLength > 2000) {
        this.form.get('description')?.setErrors({ maxlength: true });
      } else {
        this.form.get('description')?.setErrors(null);
      }
    });
    this.form.controls.status.valueChanges.subscribe((status) => {
      this.updateFormForStatus(status);
    });
  }

  private loadData(id: string) {
    this.isLoading = true;
    this.service.getById(id).subscribe({
      next: (obj: any) => {
        if (obj.success) {
          const data = obj.data;

          this.form.patchValue({
            id: id,
            name: data.name,
            breed: data.breed,
            species: data.species,
            gender: data.gender,
            size: data.size,
            approximateAge: data.approximateAge,
            mainColor: data.mainColor,
            description: data.description,
            lastSeenDate: data.lastSeenDate,
            foundDate: data.foundDate,
            status: data.status,
            reporterName: data.reporterName,
            reporterEmail: data.reporterEmail,
            reporterPhone: data.reporterPhone,
            userId: data.userId,

            address: {
              cep: data.address?.cep,
              logradouro: data.address?.street, // street → logradouro
              numero: data.address?.number, // number → numero
              complemento: data.address?.complement, // complement → complemento
              bairro: data.address?.neighborhood, // neighborhood → bairro
              cidade: data.address?.city, // city → cidade
              uf: data.address?.uf,
              no_numero: data.address?.noNumero, // noNumero → no_numero
              geo: data.address?.geo,
            },
          });

          if (data.photos) {
            this.previewItems = data.photos.map((file: any) => ({
              url: file.url,
              id: file.id,
            }));
          }

          if (data.address?.geo) {
            const geo = JSON.parse(data.address.geo);
            this.initMap(geo.lat, geo.lng);
          }
          this.isLoading = false;
        } else {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error(err);
        this.alert.showMsg(
          'error',
          'Editar Report',
          'Erro ao carregar os dados.'
        );
        this.router.navigate(['/lost-found']);
      },
    });
  }

  private preloadUserData() {
    const currentUser = this.authService.getUser();
    if (currentUser) {
      this.form.patchValue({
        userId: currentUser.id || '',
        reporterName: currentUser.name || '',
        reporterEmail: currentUser.email || '',
        reporterPhone: currentUser.phone?.number || '',
      });
    }
  }

  private updateFormForStatus(status: string | null) {
    if (status === 'ACHADO') {
      this.form.get('foundDate')?.setValidators([Validators.required]);
    } else {
      this.form.get('foundDate')?.clearValidators();
      this.form.get('foundDate')?.setValue(null);
    }
    this.form.get('foundDate')?.updateValueAndValidity();
  }

  getReportTypeText(): string {
    const status = this.form.get('status')?.value;
    return status === 'PERDIDO' ? 'Perdido' : 'Achado';
  }

  stripHtml(html: string): string {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent?.trim() || tempDiv.innerText?.trim() || '';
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
  get address(): FormGroup<AddressForm> {
    return this.form.get('address') as FormGroup<AddressForm>;
  }

  // Métodos para endereço (adaptados do seu componente de ONG)
  onCepChange(): void {
    const cep = this.form.get('address.cep')?.value?.replace(/\D/g, '');
    if (cep && cep.length === 8) {
      this.isLoadingCep = true;

      this.cepService
        .getByCep(cep)
        .pipe(finalize(() => (this.isLoadingCep = false)))
        .subscribe({
          next: (data: any) => {
            this.address.patchValue({
              logradouro: data.street || null,
              bairro: data.neighborhood || null,
              cidade: data.city || null,
              uf: data.state || null,
            });
            const coords = data?.location?.coordinates;
            if (coords?.latitude && coords?.longitude) {
              this.initMap(Number(coords.latitude), Number(coords.longitude));
            } else {
              this.buttonSearchingLocation =
                this.form.get('address')?.valid ?? false;
            }
          },
          error: (error) => {
            console.error('Erro ao buscar CEP:', error);
          },
        });
    }
  }

  cepFormat(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCep(input.value);
    this.form.get('address.cep')?.setValue(formatted, { emitEvent: false });
  }

  toggleNoNumber(): void {
    const noNumber = this.form.get('address.no_numero')?.value;
    const numeroControl = this.form.get('address.numero');

    if (noNumber) {
      numeroControl?.setValue('S/N');
      numeroControl?.disable({ emitEvent: false });
    } else {
      numeroControl?.enable({ emitEvent: false });
      numeroControl?.setValue('');
    }
  }

  formatPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(input.value);
    this.form.get('reporterPhone')?.setValue(formatted, { emitEvent: false });
  }

  findLocationOnMap(): void {
    const address = this.form.get('address');
    if (address?.invalid) {
      return;
    }

    this.isSearchingLocation = true;
    const addressValue = address?.value;
    const { logradouro, numero, bairro, cidade, uf } = addressValue || {};

    // Tenta obter coordenadas em ordem de precisão
    this.getBestCoordinates(
      logradouro ?? '',
      numero ?? '',
      bairro ?? '',
      cidade ?? '',
      uf ?? ''
    )
      .pipe(finalize(() => (this.isSearchingLocation = false)))
      .subscribe({
        next: (result: {
          coords: { lat: number; lon: number } | null;
          precision: string;
        }) => {
          if (result.coords) {
            this.handleSuccess(result.coords, result.precision);
          } else {
            this.handleFallback(uf ?? '');
          }
        },
        error: () => this.handleFallback(uf ?? ''),
      });
  }

  private getBestCoordinates(
    logradouro?: string,
    numero?: string,
    bairro?: string,
    cidade?: string,
    uf?: string
  ): Observable<{ coords: any; precision: string }> {
    if (!cidade || !uf) {
      return of({ coords: null, precision: 'nenhuma' });
    }

    // Tenta endereço completo primeiro
    if (logradouro) {
      return this.cepService
        .getCoordinatesByAddress(logradouro, numero || '', cidade, uf)
        .pipe(
          map((coords) =>
            coords
              ? { coords, precision: 'endereço completo' }
              : this.tryBairro(bairro, cidade, uf)
          ),
          switchMap((result: any) =>
            result.coords ? of(result) : this.tryBairro(bairro, cidade, uf)
          )
        );
    }

    // Tenta bairro se não tiver logradouro
    return this.tryBairro(bairro, cidade, uf);
  }

  private tryBairro(
    bairro?: string,
    cidade?: string,
    uf?: string
  ): Observable<{ coords: any; precision: string }> {
    if (bairro && cidade && uf) {
      return this.cepService
        .getCoordinatesByAddress(bairro, '', cidade, uf)
        .pipe(
          map((coords) =>
            coords
              ? { coords, precision: 'bairro' }
              : this.tryCidade(cidade, uf)
          ),
          switchMap((result: any) =>
            result.coords ? of(result) : this.tryCidade(cidade, uf)
          )
        );
    }
    return this.tryCidade(cidade, uf);
  }

  private tryCidade(
    cidade?: string,
    uf?: string
  ): Observable<{ coords: any; precision: string }> {
    if (cidade && uf) {
      return this.cepService
        .getCoordinatesByAddress(cidade, '', cidade, uf)
        .pipe(
          map((coords) =>
            coords
              ? { coords, precision: 'centro da cidade' }
              : { coords: null, precision: 'nenhuma' }
          )
        );
    }
    return of({ coords: null, precision: 'nenhuma' });
  }

  private handleSuccess(
    coords: { lat: number; lon: number },
    precision: string
  ): void {
    this.showMapMessage(
      'info',
      `Localização encontrada (${precision}). Caso não corresponda, selecione manualmente no mapa.`
    );
    this.initMap(coords.lat, coords.lon);
  }

  private handleFallback(uf?: string): void {
    const center = this.getStateCenter(uf || '');
    this.showMapMessage(
      'warn',
      'Não foi possível localizar automaticamente. Selecione manualmente no mapa.'
    );
    this.initMap(center.lat, center.lng, true);
  }

  private getStateCenter(uf: string): { lat: number; lng: number } {
    return stateCenters[uf] || { lat: -14.235, lng: -51.9253 };
  }

  private initMap(lat: number, lng: number, manualMode = false): void {
    this.showMap = true;

    setTimeout(() => {
      this.map?.remove();

      this.map = L.map('map').setView([lat, lng], 15);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(this.map);

      this.marker = L.marker([lat, lng], {
        draggable: true,
        icon: L.icon({
          iconUrl:
            'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        }),
      }).addTo(this.map);

      this.updateGeoLocation(lat, lng);

      this.map.on('click', (e: L.LeafletMouseEvent) => {
        const clickedLat = e.latlng.lat;
        const clickedLng = e.latlng.lng;
        this.marker?.setLatLng([clickedLat, clickedLng]);
        this.updateGeoLocation(clickedLat, clickedLng);
      });

      this.marker.on('dragend', () => {
        if (this.marker) {
          const position = this.marker.getLatLng();
          this.updateGeoLocation(position.lat, position.lng);
        }
      });
    }, 500);
  }

  private updateGeoLocation(lat: number, lng: number): void {
    const geoString = JSON.stringify({ lat, lng });
    this.form.get('address.geo')?.setValue(geoString);
  }

  private showMapMessage(
    severity: 'info' | 'warn' | 'error',
    text: string
  ): void {
    this.msgMap = { severity, text, visible: true };
  }

  send() {
    this.isSubmitting = true;

    if (this.form.invalid || this.descriptionTextLength === 0) {
      this.form.markAllAsTouched();
      this.isSubmitting = false;
      return;
    }

    const formValue = this.form.getRawValue();
    const formData = new FormData();

    // Campos básicos
    Object.keys(formValue).forEach((key) => {
      if (key !== 'address') {
        const value = formValue[key as keyof typeof formValue];
        if (value !== null && value !== undefined) {
          formData.append(key, value as any);
        }
      }
    });

    // Endereço
    Object.keys(formValue.address || {}).forEach((key) => {
      const value = formValue.address[key as keyof typeof formValue.address];
      if (value !== null && value !== undefined) {
        formData.append(`address.${key}`, value as any);
      }
    });

    // Imagens novas
    this.previewItems
      .filter((p) => p.file)
      .forEach((p) => formData.append('Files', p.file!, p.file!.name));

    // Remoção de imagens existentes
    this.removedFileIds.forEach((id) => formData.append('FilesToRemove', id));

    // Decide entre criar ou editar
    const request$ = this.isEdit
      ? this.service.update(formData)
      : this.service.create(formData);

    request$.pipe(finalize(() => (this.isSubmitting = false))).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.confirmationService.confirm({
            key: 'confirmLostFoundDialog',
            message: this.isEdit
              ? 'Report atualizado com sucesso!'
              : `Pet ${this.getReportTypeText().toLowerCase()} reportado com sucesso!`,
            header: this.isEdit
              ? 'Atualização concluída!'
              : 'Report realizado!',
            icon: 'pi pi-check-circle text-green-500',
            closable: false,
            rejectVisible: false,
            acceptLabel: this.isEdit ? 'Voltar' : 'Ver meus reports',
            acceptButtonStyleClass: 'btn_success_custom',
            accept: () => this.navigate('/lost-found'),
          });
        }
      },
      error: (err) => {
        console.error(err);
        this.alert.showMsg(
          'error',
          this.isEdit ? 'Editar' : 'Reportar',
          this.isEdit
            ? 'Erro ao atualizar o report. Tente novamente.'
            : 'Erro ao reportar o pet. Tente novamente.'
        );
      },
    });
  }

  cancel() {
    this.navigate('/lost-found');
  }

  navigate(rota: string) {
    this.router.navigate([rota]);
  }
}
