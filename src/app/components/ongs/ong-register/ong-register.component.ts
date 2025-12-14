import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { QuillEditorComponent } from '@components/shared/quill-editor/quill-editor.component';
import { formatCep, formatPhoneNumber } from '@utils/formatters';
import { AlertService } from '@utils/services/alert.service';
import { CepService } from '@utils/services/cep.service';
import { getSocialIcon, stateCenters } from '@utils/utils';
import * as L from 'leaflet';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { MessageModule } from 'primeng/message';
import { finalize, Subject, takeUntil } from 'rxjs';
import { AddressForm, UFList } from '../models/Address';
import { CoordenadorForm, OngForm } from '../models/Ong';
import { SocialForm } from '../models/SocialMedia';
import { OngsServices } from '../ongs.service';

@Component({
  selector: 'app-ong-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgClass,
    MessageModule,
    ConfirmPopupModule,
    ConfirmDialogModule,
    QuillEditorComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './ong-register.component.html',
  styleUrl: './ong-register.component.css',
})
export class OngRegisterComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private service = inject(OngsServices);
  private cepService = inject(CepService);
  private confirmationService = inject(ConfirmationService);
  private alert = inject(AlertService);
  private destroy$ = new Subject<void>();
  descriptionTextLength = 0;
  vars = {
    bols: {
      showCustomName: false,
      showMsgInfoMap: false,
      isSearchingLocation: false,
      buttonSearchingLocation: false,
      showMap: false,
      isSubmitting: false,
      isLoadingCep: false,
    },
    msgMap: {
      severity: '',
      text: '',
      visible: false,
    },
    position: 'bottom',
    maxDate: new Date().toISOString().split('T')[0],
    ufs: UFList,
  };
  map: L.Map | undefined;
  marker: L.Marker | undefined;

  ngOnInit(): void {
    this.handleSocialTypeChange();
    this.setupDescriptionValidation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  form: FormGroup = new FormGroup({
    coordenador: new FormGroup<CoordenadorForm>({
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      tel: new FormControl('', [Validators.required, Validators.minLength(14)]),
      isWhatsapp: new FormControl(false),
    }),
    ong: new FormGroup<OngForm>({
      name: new FormControl('', Validators.required),
      created_date: new FormControl(null, Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      tel: new FormControl('', [Validators.required, Validators.minLength(14)]),
      isWhatsapp: new FormControl(false),
      description: new FormControl('', [
        Validators.required,
        Validators.maxLength(3500),
      ]),
    }),
    socials: new FormArray<FormGroup>([]),
    address: new FormGroup<AddressForm>({
      cep: new FormControl('', [
        Validators.required,
        Validators.pattern(/^\d{5}-?\d{3}$/),
      ]),
      logradouro: new FormControl(null, Validators.required),
      numero: new FormControl(null),
      no_numero: new FormControl(false),
      complemento: new FormControl(null),
      bairro: new FormControl(null, Validators.required),
      cidade: new FormControl(null, Validators.required),
      uf: new FormControl(null, Validators.required),
      geo: new FormControl({
        value: null,
        disabled: true,
      }),
    }),
  });

  newSocialForm: FormGroup<SocialForm> = new FormGroup<SocialForm>({
    type: new FormControl('', Validators.required),
    customName: new FormControl(''),
    link: new FormControl('', [
      Validators.required,
      Validators.pattern(/^https?:\/\/.+/),
    ]),
  });

  get socials(): FormArray {
    return this.form.get('socials') as FormArray;
  }

  get address(): FormGroup<AddressForm> {
    return this.form.get('address') as FormGroup<AddressForm>;
  }

  private handleSocialTypeChange(): void {
    this.newSocialForm.controls.type.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.vars.bols.showCustomName = value === 'outro';
        const customNameControl = this.newSocialForm.controls.customName;

        if (this.vars.bols.showCustomName) {
          customNameControl.setValidators([
            Validators.required,
            Validators.minLength(2),
          ]);
          customNameControl.enable();
        } else {
          customNameControl.clearValidators();
          customNameControl.setValue('');
          customNameControl.disable();
        }
        customNameControl.updateValueAndValidity();
      });
  }

  private setupDescriptionValidation(): void {
    this.form.get('ong.description')?.valueChanges.subscribe((html) => {
      this.descriptionTextLength = this.stripHtml(html || '').length;

      if (this.descriptionTextLength === 0) {
        this.form.get('ong.description')?.setErrors({ required: true });
      } else if (this.descriptionTextLength > 3500) {
        this.form.get('ong.description')?.setErrors({ maxlength: true });
      } else {
        const currentErrors = this.form.get('ong.description')?.errors;
        if (currentErrors) {
          delete currentErrors['required'];
          delete currentErrors['maxlength'];
          if (Object.keys(currentErrors).length === 0) {
            this.form.get('ong.description')?.setErrors(null);
          }
        }
      }
    });
  }
  private stripHtml(html: string): string {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent?.trim() || tempDiv.innerText?.trim() || '';
  }

  formatPhone(event: Event, formGroupKey: 'coordenador' | 'ong'): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(input.value);

    (this.form.get(formGroupKey) as FormGroup)?.controls['tel'].setValue(
      formatted,
      { emitEvent: false }
    );
  }

  cepFormat(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCep(input.value);
    this.address.get('cep')?.setValue(formatted, { emitEvent: false });
  }

  toggleNoNumber(): void {
    const noNumber = this.address.get('no_numero')?.value;

    const numeroControl = this.address.get('numero');

    if (noNumber) {
      numeroControl?.setValue('S/N');
      numeroControl?.disable({ emitEvent: false });
    } else {
      numeroControl?.enable({ emitEvent: false });
      numeroControl?.setValue('');
    }
  }

  addSocial(): void {
    if (this.newSocialForm.invalid) {
      this.newSocialForm.markAllAsTouched();
      this.alert.showMsg(
        'warn',
        'Salvar ONG',
        'Preencha os campos da rede social corretamente.'
      );
      return;
    }

    const { type, customName, link } = this.newSocialForm.value;
    const name = type === 'outro' ? customName : type;

    if (!name || !link) return;

    const socialGroup = new FormGroup({
      name: new FormControl(name),
      link: new FormControl(link),
    });

    this.socials.push(socialGroup);
    this.newSocialForm.reset({ type: '', customName: '', link: '' });
    this.vars.bols.showCustomName = false;
  }

  removeSocial(index: number): void {
    this.socials.removeAt(index);
  }

  getIcon(name: string): string {
    return getSocialIcon(name);
  }

  protected onCepChange(): void {
    const cep = this.address.get('cep')?.value?.replace(/\D/g, '');

    if (cep && cep.length === 8) {
      this.vars.bols.isLoadingCep = true;

      this.cepService
        .getByCep(cep)
        .pipe(finalize(() => (this.vars.bols.isLoadingCep = false)))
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
              this.vars.bols.buttonSearchingLocation = this.address.valid;
            }
          },
          error: (error) => {
            console.error('Erro ao buscar CEP:', error);
            this.alert.showMsg(
              'error',
              'Salvar ONG',
              'Erro ao buscar CEP. Preencha os dados manualmente.'
            );
          },
        });
    }
  }

  findLocationOnMap(): void {
    if (this.address.invalid) {
      this.alert.showMsg(
        'warn',
        'Buscar localização',
        'Preencha logradouro, cidade e UF para buscar a localização.'
      );
      return;
    }

    this.vars.bols.isSearchingLocation = true;
    const { logradouro, numero, cidade, uf } = this.address.value as any;
    const center = stateCenters[uf ?? ''] || { lat: -14.235, lng: -51.9253 };
    this.cepService
      .getCoordinatesByAddress(logradouro, numero, cidade, uf)
      .pipe(finalize(() => (this.vars.bols.isSearchingLocation = false)))
      .subscribe({
        next: (coords: { lat: number; lon: number } | null) => {
          if (coords) {
            this.showMapMessage(
              'info',
              'Caso a localização no mapa não corresponda ao endereço digitado, verifique se o endereço está correto ou selecione manualmente a localização no mapa.'
            );
            this.initMap(coords.lat, coords.lon);
          } else {
            this.showMapMessage(
              'warn',
              'Não foi possível localizar automaticamente o endereço. Selecione o ponto manualmente no mapa.'
            );
            this.initMap(center.lat, center.lng, true);
          }
        },
        error: (error: any) => {
          console.error('Erro ao buscar localização:', error);
          this.showMapMessage(
            'error',
            'O serviço de geolocalização está indisponível no momento. Selecione o ponto manualmente no mapa.'
          );
          this.initMap(center.lat, center.lng, true);
        },
      });
  }

  private initMap(lat: number, lng: number, manualMode = false): void {
    this.vars.bols.showMap = true;

    setTimeout(() => {
      this.vars.bols.showMsgInfoMap = true;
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

      // Permitir clique no mapa para selecionar ponto manualmente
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
    this.address.get('geo')?.setValue(geoString);
  }

  private showMapMessage(
    severity: 'info' | 'warn' | 'error',
    text: string
  ): void {
    this.vars.msgMap = { severity, text, visible: true };
  }

  send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.vars.bols.isSubmitting = true;
    this.vars.position = 'center';

    this.service
      .createOng(this.form.getRawValue())
      .pipe(finalize(() => (this.vars.bols.isSubmitting = false)))
      .subscribe({
        next: (response: any) => {
          if (response.success) {
            this.alert.showMsg(
              'success',
              'Salvar ONG',
              'ONG cadastrada com sucesso!'
            );
            this.confirmationService.confirm({
              message:
                'Em breve entraremos em contato com a analise do seu cadastro',
              header: 'Cadastro da Ong Realizado com sucesso',
              icon: 'pi pi-info-circle',
              closable: false,
              rejectVisible: false,
              acceptButtonProps: {
                label: 'Continuar',
                text: true,
              },
              accept: () => {
                this.router.navigate(['ong']);
              },
              reject: () => {},
              key: 'positionDialog',
            });
          }
        },
        error: (error) => {
          console.error('Erro ao cadastrar ONG:', error);
          this.alert.showMsg(
            'error',
            'Salvar ONG',
            'Erro ao cadastrar ONG. Tente novamente.'
          );
        },
      });
  }

  cancel(): void {
    this.vars.position = 'bottom';
    this.confirmationService.confirm({
      message:
        'Tem certeza que deseja sair? As informações digitadas serão descartadas.',
      header: 'Sair do cadastro',
      icon: 'pi pi-info-circle',
      closable: false,
      rejectButtonStyleClass: 'p-button-text',
      rejectButtonProps: {
        label: 'Continuar',
        severity: 'secondary',
        text: true,
      },
      acceptButtonProps: {
        label: 'Sair assim mesmo',
        severity: 'warn',
        text: true,
      },
      accept: () => {
        this.router.navigate(['ong']);
      },
      reject: () => {},
      key: 'positionDialog',
    });
  }
}
