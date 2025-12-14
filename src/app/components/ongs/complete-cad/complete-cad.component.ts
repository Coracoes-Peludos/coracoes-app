import { NgClass } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';
import { LoadingComponent } from '@components/shared/loading/loading.component';
import { QuillEditorComponent } from '@components/shared/quill-editor/quill-editor.component';
import { formatCep, formatPhoneNumber } from '@utils/formatters';
import { AlertService } from '@utils/services/alert.service';
import { CepService } from '@utils/services/cep.service';
import { getSocialIcon, stateCenters } from '@utils/utils';
import * as L from 'leaflet';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmPopup } from 'primeng/confirmpopup';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PanelModule } from 'primeng/panel';
import { StepperModule } from 'primeng/stepper';
import { finalize, Subject } from 'rxjs';
import { AddressForm, UFList } from '../models/Address';
import { AppVariables, createForm, mapOngToForm } from '../models/Ong';
import { OngsServices } from '../ongs.service';

@Component({
  selector: 'app-complete-cad',
  standalone: true,
  imports: [
    StepperModule,
    ButtonModule,
    PanelModule,
    MessageModule,
    InputTextModule,
    ReactiveFormsModule,
    FormsModule,
    NgClass,
    QuillEditorComponent,
    LoadingComponent,
    ConfirmPopup,
  ],
  templateUrl: './complete-cad.component.html',
  styleUrl: './complete-cad.component.css',
})
export class CompleteCadComponent implements OnInit, OnDestroy {
  // Services
  private route = inject(ActivatedRoute);
  private service = inject(OngsServices);
  private alert = inject(AlertService);
  private cd = inject(ChangeDetectorRef);
  private cepService = inject(CepService);
  private router = inject(Router);
  private auth = inject(AuthService);
  private confirm = inject(ConfirmationService);

  // Form & State
  form!: FormGroup;
  newSocialForm!: FormGroup;
  branchAuxForms: FormGroup[] = [];
  activeStep = 1;
  ongLoaded = false;
  isLoading = false;
  type = '';

  // File handling
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isDragOver = false;

  // Maps
  private map?: L.Map;
  private marker?: L.Marker;
  private branchMaps = new Map<number, L.Map>();
  private branchMarkers = new Map<number, L.Marker>();
  private destroy$ = new Subject<void>();

  // UI
  title = signal('Finalização do cadastro');
  descriptionTextLength = 0;

  // Variables
  vars: AppVariables = {
    msg: {
      severity: 'info',
      icon: 'pi pi-exclamation-triangle',
      text: 'Atenção: revise todos os dados...',
      visible: true,
    },
    msgMap: { severity: 'info', text: '', visible: false },
    observation: { text: '', hasObservation: false },
    maxDate: new Date().toISOString().split('T')[0],
    ufs: UFList,
    showMap: false,
    isLoadingCep: false,
    showCustomNameSocial: false,
    isSearchingLocation: false,
    buttonSearchingLocation: false,
  };

  // Lifecycle
  ngOnInit() {
    this.type = this.route.snapshot.paramMap.get('type') ?? '';
    const id = this.route.snapshot.paramMap.get('id');

    this.form = createForm();
    this.initNewSocialForm();
    this.handleSocialTypeChange();
    this.setupDescriptionValidation();

    if (id) this.loadOng(id);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.cleanupMaps();
  }

  // Getters
  get descriptionControl(): FormControl {
    return this.ong.controls['description'] as FormControl;
  }

  get socials(): FormArray {
    return this.form.get('socials') as FormArray;
  }

  get ong(): FormGroup {
    return this.form.get('ong') as FormGroup;
  }

  get address(): FormGroup<AddressForm> {
    return this.form.get('address') as FormGroup<AddressForm>;
  }

  get branches(): FormArray {
    return this.form.get('branches') as FormArray;
  }

  getPhones(): FormArray {
    return this.ong.get('phones') as FormArray;
  }

  getBranchPhones(branchIndex: number): FormArray {
    return this.branches.at(branchIndex).get('phones') as FormArray;
  }

  getBranchSocials(branchIndex: number): FormArray {
    return (this.branches.at(branchIndex) as FormGroup).get(
      'socials'
    ) as FormArray;
  }

  getBranchNewSocialForm(branchIndex: number): FormGroup {
    while (this.branchAuxForms.length <= branchIndex) {
      this.branchAuxForms.push(this.createAuxSocialForm());
    }
    return this.branchAuxForms[branchIndex];
  }

  private createAuxSocialForm(): FormGroup {
    const form = new FormGroup({
      type: new FormControl('', Validators.required),
      customName: new FormControl({ value: '', disabled: true }),
      link: new FormControl('', [
        Validators.required,
        Validators.pattern(/^https?:\/\/.+/),
      ]),
    });
    form.get('type')?.valueChanges.subscribe((value) => {
      const showCustomName = value === 'outro';
      const customNameControl = form.get('customName');

      if (showCustomName) {
        customNameControl?.setValidators([
          Validators.required,
          Validators.minLength(2),
        ]);
        customNameControl?.enable();
      } else {
        customNameControl?.clearValidators();
        customNameControl?.setValue('');
        customNameControl?.disable();
      }
      customNameControl?.updateValueAndValidity();
      this.cd.detectChanges();
    });

    return form;
  }

  getBranchNewSocialControl(
    branchIndex: number,
    controlName: string
  ): FormControl {
    return this.getBranchNewSocialForm(branchIndex).get(
      controlName
    ) as FormControl;
  }

  private initNewSocialForm(): void {
    this.newSocialForm = new FormGroup({
      type: new FormControl('', Validators.required),
      customName: new FormControl({ value: '', disabled: true }),
      link: new FormControl('', [
        Validators.required,
        Validators.pattern(/^https?:\/\/.+/),
      ]),
    });
  }

  private handleSocialTypeChange(): void {
    this.newSocialForm.controls['type'].valueChanges.subscribe((value) => {
      this.vars.showCustomNameSocial = value === 'outro';
      const customNameControl = this.newSocialForm.controls['customName'];

      if (this.vars.showCustomNameSocial) {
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
      this.cd.detectChanges();
    });
  }

  private setupDescriptionValidation(): void {
    const descriptionControl = this.descriptionControl;
    if (!descriptionControl) {
      console.error('Campo description não encontrado no formulário!');
      return;
    }

    descriptionControl.valueChanges.subscribe((html) => {
      this.descriptionTextLength = this.stripHtml(html || '').length;

      if (this.descriptionTextLength === 0) {
        descriptionControl.setErrors({ required: true });
      } else if (this.descriptionTextLength > 3500) {
        descriptionControl.setErrors({ maxlength: true });
      } else {
        const currentErrors = descriptionControl.errors;
        if (currentErrors) {
          delete currentErrors['required'];
          delete currentErrors['maxlength'];
          if (Object.keys(currentErrors).length === 0) {
            descriptionControl.setErrors(null);
          }
        }
      }
    });
  }

  // Data Loading
  private async loadOng(id: string) {
    this.service.getById(id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          if (res.data?.observation) {
            this.vars.observation.hasObservation = true;
            this.vars.observation.text = res.data?.observation;
          }
          if (res.data.profilePicture?.url) {
            this.previewUrl = res.data.profilePicture.url;
            this.setUser();
          }
          // 1. Mapeia os dados (O Ong.ts já cuidou do 'disabled' do numero e do geo)
          mapOngToForm(this.form, res.data);

          // Reset dos formulários auxiliares
          this.branchAuxForms = [];

          const step =
            this.type === 'ong-edit' ? 1 : res.data?.stepProgress ?? 1;

          if (this.type === 'ong-edit') {
            this.title.set('Editar dados da ONG');
            this.vars.msg.text =
              'Revise e atualize os dados da sua organização...';
          }
          if (this.type === 'finish-cad') {
            this.vars.msg.text =
              'Atenção: verifique todos os dados preenchidos antes de concluir o cadastro da ONG.';
          }

          // Mapa do endereço principal
          if (res.data?.addresses[0]?.geo && step === 4) {
            this.setGeoMap(res.data.addresses[0].geo);
          }

          // 🔥 NOVO: Inicializar mapas das filiais se existirem coordenadas
          if (this.branches.length > 0) {
            this.branches.controls.forEach((control, index) => {
              const geo = control.get('geo')?.value;
              if (geo) {
                try {
                  const coords = JSON.parse(geo);
                  if (coords.lat && coords.lng) {
                    // Inicializa o mapa da filial
                    this.initBranchMap(index, coords.lat, coords.lng);
                  }
                } catch (e) {
                  console.error(`Erro ao parsear GEO da filial ${index}`, e);
                }
              }
            });
          }
          this.ongLoaded = true;
          this.toggleNoNumber();
          this.cd.detectChanges();
        }
      },
      error: (error) => console.error('Erro ao carregar ONG:', error),
    });
  }

  onStepChange(step: number | undefined) {
    this.activeStep = step ?? 1;
    if (step == 4 && this.address.controls['geo'] != null) {
      this.setGeoMap(this.address.controls['geo'].value ?? '');
    }
  }

  async nextStep(step: number) {
    const controls = ['ong', 'coordenador', 'socials', 'address', 'branches'];
    const current = controls[this.activeStep - 1];
    const group = this.form.get(current) as FormGroup | FormArray;

    if (!group.valid) {
      group.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.ong.controls['stepProgress'].setValue(step);
    this.saveForm(step, false);
  }

  prevStep(step: number) {
    this.activeStep = step;
    if (step == 4 && this.address.controls['geo'] != null) {
      this.setGeoMap(this.address.controls['geo'].value ?? '');
    }
  }

  // Phone Management
  addPhone(): void {
    this.getPhones().push(
      new FormGroup({
        number: new FormControl('', [
          Validators.required,
          Validators.minLength(14),
        ]),
        isWhatsapp: new FormControl(false),
      })
    );
  }

  removePhone(index: number): void {
    this.getPhones().removeAt(index);
  }

  formatPhone(
    event: Event,
    formGroupKey: 'coordenador' | 'ong',
    index?: number
  ): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(input.value);

    if (formGroupKey === 'ong' && index !== undefined) {
      this.getPhones()
        .at(index)
        .get('number')
        ?.setValue(formatted, { emitEvent: false });
    } else {
      (this.form.get(formGroupKey) as FormGroup)?.controls['tel'].setValue(
        formatted,
        { emitEvent: false }
      );
    }
  }

  // Social Media Management
  addSocial(): void {
    if (this.newSocialForm.invalid) {
      this.newSocialForm.markAllAsTouched();
      return;
    }

    const { type, customName, link } = this.newSocialForm.value;
    const name = type === 'outro' ? customName : type;

    if (!name || !link) return;

    const socialGroup = new FormGroup({
      id: new FormControl(null),
      name: new FormControl(name, Validators.required),
      link: new FormControl(link, [
        Validators.required,
        Validators.pattern(/^https?:\/\/.+/),
      ]),
    });

    this.socials.push(socialGroup);
    this.newSocialForm.reset({ type: '', customName: '', link: '' });
    this.vars.showCustomNameSocial = false;
  }

  removeSocial(index: number): void {
    this.socials.removeAt(index);
  }

  getIcon(name: string | null): string {
    return getSocialIcon(name || '');
  }

  // Address & Map Management
  private setGeoMap(geolocalization: string) {
    if (geolocalization) {
      const geo = JSON.parse(geolocalization);
      if (geo.lat && geo.lng) {
        this.showMapMessage(
          'info',
          'Caso a localização no mapa não corresponda ao endereço digitado, verifique se o endereço está correto ou selecione manualmente a localização no mapa.'
        );
        this.initMap(geo.lat, geo.lng);
      }
    }
  }

  private initMap(lat: number, lng: number, manualMode = false): void {
    this.vars.showMap = true;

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
    this.address.get('geo')?.setValue(geoString);
  }

  protected onCepChange(): void {
    const cep = this.address.get('cep')?.value?.replace(/\D/g, '');

    if (cep && cep.length === 8) {
      this.vars.isLoadingCep = true;

      this.cepService
        .getByCep(cep)
        .pipe(finalize(() => (this.vars.isLoadingCep = false)))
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
              this.vars.buttonSearchingLocation = this.address.valid;
            }
          },
          error: (error) => {
            console.error('Erro ao buscar CEP:', error);
          },
        });
    }
  }

  findLocationOnMap(): void {
    if (this.address.invalid) return;

    this.vars.isSearchingLocation = true;
    const { logradouro, numero, cidade, uf } = this.address.value as any;
    const center = stateCenters[uf ?? ''] || { lat: -14.235, lng: -51.9253 };

    this.cepService
      .getCoordinatesByAddress(logradouro, numero, cidade, uf)
      .pipe(finalize(() => (this.vars.isSearchingLocation = false)))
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
            'O serviço de geolocalização está indisponível...'
          );
          this.initMap(center.lat, center.lng, true);
        },
      });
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

  cepFormat(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCep(input.value);
    this.address.get('cep')?.setValue(formatted, { emitEvent: false });
  }

  // File Handling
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
    this.handleFile(event.dataTransfer.files[0]);
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (!files?.length) return;
    this.handleFile(files[0]);
  }

  private handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      this.alert.showMsg(
        'error',
        'Erro',
        'Por favor, selecione apenas arquivos de imagem.'
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.alert.showMsg('error', 'Erro', 'A imagem deve ter no máximo 5MB.');
      return;
    }

    this.selectedFile = null;
    this.previewUrl = null;
    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.previewUrl = e.target.result;
      this.setUser();
      this.cd.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  private setUser() {
    var user = this.auth.getUser();
    if (user) {
      user.photo = this.previewUrl ?? '';
      this.auth.saveUser(user);
    }
  }

  removePhoto() {
    this.selectedFile = null;
    this.previewUrl = null;
    this.setUser();
    this.cd.detectChanges();
  }

  // Form Submission
  async submitForm(step: number) {
    this.isLoading = true;
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.alert.showMsg(
        'warn',
        'Atenção',
        'Preencha todos os campos obrigatórios antes de finalizar.'
      );
      return;
    }

    this.ong.controls['completedCad']?.setValue(true);

    var user = this.auth.getUser();
    if (user) {
      user.photo = this.previewUrl ?? '';
      user.ongActive = true;
      this.auth.saveUser(user);
    }

    await this.saveForm(step, true);
  }

  async saveAndFinish(step: number) {
    const controls = ['ong', 'coordenador', 'socials', 'address'];
    const currentStepControl = controls[step - 1];
    const currentGroup = this.form.get(currentStepControl) as
      | FormGroup
      | FormArray;

    if (!currentGroup.valid) {
      currentGroup.markAllAsTouched();
      this.alert.showMsg(
        'warn',
        'Atenção',
        'Preencha todos os campos obrigatórios antes de salvar.'
      );
      return;
    }

    this.isLoading = true;
    this.ong.controls['stepProgress']?.setValue(step);

    try {
      await this.saveForm(step, false, true);
      this.alert.showMsg(
        'success',
        'Sucesso',
        'Alterações salvas com sucesso!'
      );
    } catch (error) {
      console.error('Erro ao salvar:', error);
      this.alert.showMsg('error', 'Erro', 'Erro ao salvar as alterações.');
    } finally {
      this.isLoading = false;
    }
  }

  private saveForm(
    step: number,
    isFinish: boolean,
    isPartialSave: boolean = false
  ) {
    const formData = this.service.buildFormData(
      this.form.getRawValue(),
      this.selectedFile
    );

    this.service
      .updateOng(formData)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            if (!isFinish) {
              this.activeStep = step;
              if (step == 4 && this.address.controls['geo'] != null) {
                this.setGeoMap(this.address.controls['geo'].value ?? '');
              }
            } else {
              const message =
                this.type === 'ong-edit'
                  ? 'Edição da ONG finalizada com sucesso!'
                  : 'Cadastro da ONG finalizado com sucesso!';
              this.alert.showMsg('success', 'Sucesso', message);
              this.router.navigate(['/painel/dashboard/home']);
            }
          }
        },
        error: (error) => {
          console.error('Erro ao salvar ONG:', error);
          const message =
            this.type === 'ong-edit'
              ? 'Erro ao salvar as alterações.'
              : 'Erro ao cadastrar ONG.';
          this.alert.showMsg('error', 'Erro', message);
        },
      });
  }

  // Branch Management
  onHasBranchesChange(): void {
    const hasBranches = this.ong.get('hasBranches')?.value;
    if (!hasBranches) {
      this.branches.clear();
    }
  }

  addBranch(): void {
    this.branches.push(this.createBranchFormGroup());
  }

  private createBranchFormGroup(): FormGroup {
    const branchGroup = new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', Validators.required),
      description: new FormControl(''),
      active: new FormControl(true),
      cep: new FormControl('', [
        Validators.required,
        Validators.pattern(/^\d{5}-?\d{3}$/),
      ]),
      logradouro: new FormControl('', Validators.required),
      numero: new FormControl(''),
      no_numero: new FormControl(false),
      complemento: new FormControl(''),
      bairro: new FormControl('', Validators.required),
      cidade: new FormControl('', Validators.required),
      uf: new FormControl('', Validators.required),
      geo: new FormControl({ value: '', disabled: true }),
      isLoadingCep: new FormControl(false),
      showMap: new FormControl(false),
      isSearchingLocation: new FormControl(false),
      msgMap: new FormControl({ severity: '', text: '', visible: false }),
      phones: new FormArray([
        new FormGroup({
          number: new FormControl('', [
            Validators.required,
            Validators.minLength(14),
          ]),
          isWhatsapp: new FormControl(false),
        }),
      ]),
      socials: new FormArray([]),
    });

    return branchGroup;
  }

  removeBranch(index: number, event: Event): void {
    this.confirm.confirm({
      target: event.target as EventTarget,
      message: 'Tem certeza que deseja remover a filial ?',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Remover',
        severity: 'danger',
      },
      accept: () => {
        this.cleanupBranchMap(index);
        if (index < this.branchAuxForms.length) {
          this.branchAuxForms.splice(index, 1);
        }
        this.branches.removeAt(index);
        this.reindexBranchMaps();
      },
      reject: () => {},
    });
  }

  // Branch Address & Map
  branchCepFormat(event: Event, branchIndex: number): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCep(input.value);
    this.branches
      .at(branchIndex)
      .get('cep')
      ?.setValue(formatted, { emitEvent: false });
  }

  onBranchCepChange(branchIndex: number): void {
    const branch = this.branches.at(branchIndex);
    const cep = branch.get('cep')?.value?.replace(/\D/g, '');

    if (cep && cep.length === 8) {
      branch.get('isLoadingCep')?.setValue(true);

      this.cepService
        .getByCep(cep)
        .pipe(finalize(() => branch.get('isLoadingCep')?.setValue(false)))
        .subscribe({
          next: (data: any) => {
            branch.patchValue({
              logradouro: data.street || null,
              bairro: data.neighborhood || null,
              cidade: data.city || null,
              uf: data.state || null,
            });

            const coords = data?.location?.coordinates;
            if (coords?.latitude && coords?.longitude) {
              this.showBranchMapMessage(
                branchIndex,
                'info',
                'Endereço preenchido automaticamente...'
              );
              this.initBranchMap(
                branchIndex,
                Number(coords.latitude),
                Number(coords.longitude)
              );
            }
          },
          error: (error) => {
            console.error('Erro ao buscar CEP da filial:', error);
            branch.get('showMap')?.setValue(true);
          },
        });
    }
  }

  findBranchLocationOnMap(branchIndex: number): void {
    const branch = this.branches.at(branchIndex);

    if (this.isBranchAddressInvalid(branchIndex)) {
      this.showBranchMapMessage(
        branchIndex,
        'warn',
        'Preencha logradouro, cidade e UF para buscar a localização.'
      );
      return;
    }

    branch.get('isSearchingLocation')?.setValue(true);
    const { logradouro, numero, cidade, uf } = branch.value;
    const center = stateCenters[uf ?? ''] || { lat: -14.235, lng: -51.9253 };

    this.cepService
      .getCoordinatesByAddress(logradouro, numero, cidade, uf)
      .pipe(finalize(() => branch.get('isSearchingLocation')?.setValue(false)))
      .subscribe({
        next: (coords: { lat: number; lon: number } | null) => {
          if (coords) {
            this.showBranchMapMessage(
              branchIndex,
              'info',
              'Caso a localização no mapa não corresponda ao endereço digitado, verifique se o endereço está correto ou selecione manualmente a localização no mapa.'
            );
            this.initBranchMap(branchIndex, coords.lat, coords.lon);
          } else {
            this.showBranchMapMessage(
              branchIndex,
              'warn',
              'Não foi possível localizar automaticamente o endereço. Selecione o ponto manualmente no mapa.'
            );
            this.initBranchMap(branchIndex, center.lat, center.lng, true);
          }
        },
        error: (error: any) => {
          console.error('Erro ao buscar localização da filial:', error);
          this.showBranchMapMessage(
            branchIndex,
            'error',
            'O serviço de geolocalização está indisponível...'
          );
          this.initBranchMap(branchIndex, center.lat, center.lng, true);
        },
      });
  }

  private initBranchMap(
    branchIndex: number,
    lat: number,
    lng: number,
    manualMode = false
  ): void {
    const branch = this.branches.at(branchIndex);
    branch.get('showMap')?.setValue(true);

    setTimeout(() => {
      const mapId = `branch-map-${branchIndex}`;
      this.cleanupBranchMap(branchIndex);

      const map = L.map(mapId).setView([lat, lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: L.icon({
          iconUrl:
            'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        }),
      }).addTo(map);

      this.updateBranchGeoLocation(branchIndex, lat, lng);

      map.on('click', (e: L.LeafletMouseEvent) => {
        const clickedLat = e.latlng.lat;
        const clickedLng = e.latlng.lng;
        marker.setLatLng([clickedLat, clickedLng]);
        this.updateBranchGeoLocation(branchIndex, clickedLat, clickedLng);
      });

      marker.on('dragend', () => {
        const position = marker.getLatLng();
        this.updateBranchGeoLocation(branchIndex, position.lat, position.lng);
      });

      this.branchMaps.set(branchIndex, map);
      this.branchMarkers.set(branchIndex, marker);
    }, 500);
  }

  // Branch Phone Management
  addBranchPhone(branchIndex: number): void {
    this.getBranchPhones(branchIndex).push(
      new FormGroup({
        number: new FormControl('', [
          Validators.required,
          Validators.minLength(14),
        ]),
        isWhatsapp: new FormControl(false),
      })
    );
  }

  removeBranchPhone(branchIndex: number, phoneIndex: number): void {
    this.getBranchPhones(branchIndex).removeAt(phoneIndex);
  }

  formatBranchPhone(
    event: Event,
    branchIndex: number,
    phoneIndex: number
  ): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(input.value);
    this.getBranchPhones(branchIndex)
      .at(phoneIndex)
      .get('number')
      ?.setValue(formatted, { emitEvent: false });
  }

  toggleBranchNoNumber(branchIndex: number): void {
    const branch = this.branches.at(branchIndex);
    const noNumber = branch.get('no_numero')?.value;
    const numeroControl = branch.get('numero');

    if (noNumber) {
      numeroControl?.setValue('S/N');
      numeroControl?.disable({ emitEvent: false });
    } else {
      numeroControl?.enable({ emitEvent: false });
      numeroControl?.setValue('');
    }
  }

  addBranchSocial(branchIndex: number): void {
    const socialGroup = new FormGroup({
      id: new FormControl(null),
      name: new FormControl('', Validators.required),
      link: new FormControl('', [
        Validators.required,
        Validators.pattern(/^https?:\/\/.+/),
      ]),
    });

    this.getBranchSocials(branchIndex).push(socialGroup);
  }

  removeBranchSocial(branchIndex: number, socialIndex: number): void {
    this.getBranchSocials(branchIndex).removeAt(socialIndex);
  }

  addBranchSocialFromForm(branchIndex: number): void {
    const newSocialForm = this.getBranchNewSocialForm(branchIndex);

    if (newSocialForm.invalid) {
      newSocialForm.markAllAsTouched();
      return;
    }

    const { type, customName, link } = newSocialForm.value;
    const name = type === 'outro' ? customName : type;

    if (!name || !link) return;

    const socialGroup = new FormGroup({
      id: new FormControl(null),
      name: new FormControl(name, Validators.required),
      link: new FormControl(link, [
        Validators.required,
        Validators.pattern(/^https?:\/\/.+/),
      ]),
    });

    this.getBranchSocials(branchIndex).push(socialGroup);
    newSocialForm.reset({ type: '', customName: '', link: '' });
    this.cd.detectChanges();
  }

  // Utility Methods
  hasBranchSocials(branchIndex: number): boolean {
    return this.getBranchSocials(branchIndex).length > 0;
  }

  private stripHtml(html: string): string {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent?.trim() || tempDiv.innerText?.trim() || '';
  }

  private showMapMessage(
    severity: 'info' | 'warn' | 'error',
    text: string
  ): void {
    this.vars.msgMap = { severity, text, visible: true };
  }

  private showBranchMapMessage(
    branchIndex: number,
    severity: 'info' | 'warn' | 'error',
    text: string
  ): void {
    const branch = this.branches.at(branchIndex);
    branch.get('msgMap')?.setValue({ severity, text, visible: true });
  }

  private updateBranchGeoLocation(
    branchIndex: number,
    lat: number,
    lng: number
  ): void {
    const branch = this.branches.at(branchIndex);
    const geoString = JSON.stringify({ lat, lng });
    branch.get('geo')?.setValue(geoString);
  }

  private isBranchAddressInvalid(branchIndex: number): boolean {
    const branch = this.branches.at(branchIndex);
    return (
      !branch.get('logradouro')?.value ||
      !branch.get('cidade')?.value ||
      !branch.get('uf')?.value
    );
  }

  private cleanupMaps(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }

    this.branchMaps.forEach((map) => map.remove());
    this.branchMaps.clear();
    this.branchMarkers.clear();
  }

  private cleanupBranchMap(branchIndex: number): void {
    const map = this.branchMaps.get(branchIndex);
    if (map) {
      map.remove();
      this.branchMaps.delete(branchIndex);
    }
    this.branchMarkers.delete(branchIndex);
  }

  private reindexBranchMaps(): void {
    this.branchMaps.forEach((map, oldIndex) => {
      if (oldIndex >= this.branches.length) {
        map.remove();
        this.branchMaps.delete(oldIndex);
        this.branchMarkers.delete(oldIndex);
      }
    });
  }

  goBackToHome() {
    this.router.navigate(['/painel/dashboard/home']);
  }

  logout() {
    this.auth.logout();
  }
}
