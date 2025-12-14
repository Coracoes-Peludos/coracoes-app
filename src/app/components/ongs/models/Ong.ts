import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { FilePet } from '@components/pets/models/Pet';

export interface Ong {
  id?: string;
  name: string;
  email: string;
  description: string;
  observation: string;
  dateCreated: string;
  logoUrl?: string | null;
  coordenadorName: string;
  completedCad: boolean;
  stepProgress: number;
  status: string;
  coordenador: Coordenador;
  addresses: Address[];
  socialMedias: SocialMedia[];
  phones: PhoneNumber[];
  profilePicture?: FilePet;
  phoneNumber: string;
  created: string;
  updated: string;
  excluded: boolean;
  hasBranches?: boolean;
  branches?: Branch[];
}

export interface Branch {
  id?: string;
  name: string;
  description?: string;
  active: boolean;
  addresses: Address[];
  phones: PhoneNumber[];
  socials?: SocialMedia[];
}
export interface ActiveOng {
  ongId: string;
  isApproved: boolean;
  rejectionReason?: string;
  observation?: string | null;
}

export interface EnableDisableOng {
  id: string;
  isActive: boolean;
  inactiveReason?: string | null;
}

export interface Coordenador {
  id?: string;
  name: string;
  email: string;
  phone: PhoneNumber;
}

export interface PhoneNumber {
  id?: string;
  number: string;
  isWhatsapp: boolean;
  label: string;
}

export interface MapMessage {
  severity?: 'info' | 'warn' | 'error';
  icon?: string;
  text?: string;
  visible?: boolean;
}

export interface AppVariables {
  msg: MapMessage;
  msgMap: MapMessage;
  observation: { text: string; hasObservation: boolean };
  maxDate: string;
  ufs: string[];
  showMap: boolean;
  isLoadingCep: boolean;
  showCustomNameSocial: boolean;
  isSearchingLocation: boolean;
  buttonSearchingLocation: boolean;
}
export interface Address {
  id?: string;
  cep: string;
  uf: string;
  noNumero: boolean;
  city: string;
  neighborhood: string;
  street: string;
  number: string;
  complement: string | null;
  geo: string | null;
}

export interface SocialMedia {
  id?: string;
  name: string;
  link: string;
}

export type OngForm = {
  name: FormControl<string | null>;
  created_date: FormControl<string | null>;
  email: FormControl<string | null>;
  tel: FormControl<string | null>;
  isWhatsapp: FormControl<boolean | null>;
  description: FormControl<string | null>;
};

export type CoordenadorForm = {
  name: FormControl<string | null>;
  email: FormControl<string | null>;
  tel: FormControl<string | null>;
  isWhatsapp: FormControl<boolean | null>;
};

export function getOngColuns() {
  return [
    { field: 'name', header: 'Nome' },
    { field: 'email', header: 'Email' },
    { field: 'coordenadorName', header: 'Coordenador' },
    { field: 'created', header: 'Data Inscrição', isDate: true },
    { field: 'status', header: 'Status', isTag: true },
  ];
}

export function mapOngToForm(form: FormGroup, ong: Ong): void {
  form.patchValue({
    coordenador: {
      id: ong.coordenador?.id ?? '',
      name: ong.coordenador?.name ?? '',
      email: ong.coordenador?.email ?? '',
      tel: ong.coordenador?.phone?.number ?? '',
      isWhatsapp: ong.coordenador?.phone?.isWhatsapp ?? false,
    },
    ong: {
      id: ong.id,
      name: ong.name ?? '',
      created_date: ong.dateCreated ?? null,
      email: ong.email ?? '',
      status: ong.status ?? '',
      completedCad: ong.completedCad ?? false,
      stepProgress: ong.stepProgress ?? 1,
      description: ong.description ?? '',
      hasBranches: ong.hasBranches ?? (ong.branches ?? [])?.length > 0,
    },
  });

  // --------------------------
  // Telefones
  // --------------------------
  const phonesFormArray = form.get('ong')?.get('phones') as FormArray;
  phonesFormArray.clear();

  if (ong.phones?.length) {
    ong.phones.forEach((p) => {
      phonesFormArray.push(
        new FormGroup({
          id: new FormControl(p.id ?? ''),
          number: new FormControl(p.number ?? '', [
            Validators.required,
            Validators.minLength(14),
          ]),
          isWhatsapp: new FormControl(p.isWhatsapp ?? false),
        })
      );
    });
  } else {
    phonesFormArray.push(
      new FormGroup({
        number: new FormControl('', [
          Validators.required,
          Validators.minLength(14),
        ]),
        isWhatsapp: new FormControl(false),
      })
    );
  }

  // --------------------------
  // Redes Sociais
  // --------------------------
  const socialsFormArray = form.get('socials') as FormArray;
  socialsFormArray.clear();

  if (ong.socialMedias?.length) {
    ong.socialMedias.forEach((social) => {
      socialsFormArray.push(
        new FormGroup({
          id: new FormControl(social.id ?? ''),
          name: new FormControl(social.name ?? ''),
          link: new FormControl(social.link ?? ''),
        })
      );
    });
  }

  // --------------------------
  // Endereço
  // --------------------------
  const addressGroup = form.get('address') as FormGroup;
  addressGroup.reset(); // limpa valores antigos

  if (ong.addresses && ong.addresses.length > 0) {
    const addr = ong.addresses[0];
    addressGroup.patchValue({
      id: addr.id ?? '',
      cep: addr.cep ?? '',
      logradouro: addr.street ?? '',
      numero: addr.number ?? '',
      no_numero: addr.noNumero ?? false,
      complemento: addr.complement ?? '',
      bairro: addr.neighborhood ?? '',
      cidade: addr.city ?? '',
      uf: addr.uf ?? '',
      geo: addr.geo ?? '',
    });
  }

  // 🔥 NOVO: Mapear branches
  const branchesFormArray = form.get('branches') as FormArray;
  branchesFormArray.clear();

  if (ong.branches?.length) {
    ong.branches.forEach((branch) => {
      const isNoNumero = branch.addresses?.[0]?.noNumero ?? false;

      const branchGroup = new FormGroup({
        id: new FormControl(branch.id ?? ''),
        name: new FormControl(branch.name ?? '', Validators.required),
        description: new FormControl(branch.description ?? ''),
        active: new FormControl(branch.active ?? true),

        // Endereço
        cep: new FormControl(branch.addresses?.[0]?.cep ?? '', [
          Validators.required,
          Validators.pattern(/^\d{5}-?\d{3}$/),
        ]),
        logradouro: new FormControl(
          branch.addresses?.[0]?.street ?? '',
          Validators.required
        ),
        // 🔥 LÓGICA DO NO_NUMERO APLICADA NA CRIAÇÃO
        numero: new FormControl({
          value: branch.addresses?.[0]?.number ?? '',
          disabled: isNoNumero, // Se true, o campo nasce desativado
        }),
        no_numero: new FormControl(isNoNumero),

        complemento: new FormControl(branch.addresses?.[0]?.complement ?? ''),
        bairro: new FormControl(
          branch.addresses?.[0]?.neighborhood ?? '',
          Validators.required
        ),
        cidade: new FormControl(
          branch.addresses?.[0]?.city ?? '',
          Validators.required
        ),
        uf: new FormControl(
          branch.addresses?.[0]?.uf ?? '',
          Validators.required
        ),
        // 🔥 GEO DESATIVADO POR PADRÃO
        geo: new FormControl({
          value: branch.addresses?.[0]?.geo ?? '',
          disabled: true,
        }),

        isLoadingCep: new FormControl(false),
        // Se tem Geo, já marcamos para mostrar o mapa (a renderização ocorre no component)
        showMap: new FormControl(!!branch.addresses?.[0]?.geo),
        isSearchingLocation: new FormControl(false),
        msgMap: new FormControl(null),

        phones: new FormArray([]),
        socials: new FormArray([]),
      });

      // Mapear telefones da branch
      const branchPhonesArray = branchGroup.get('phones') as FormArray;
      if (branch.phones?.length) {
        branch.phones.forEach((phone) => {
          branchPhonesArray.push(
            new FormGroup({
              number: new FormControl(phone.number ?? '', [
                Validators.required,
                Validators.minLength(14),
              ]),
              isWhatsapp: new FormControl(phone.isWhatsapp ?? false),
            })
          );
        });
      } else {
        branchPhonesArray.push(
          new FormGroup({
            number: new FormControl('', [
              Validators.required,
              Validators.minLength(14),
            ]),
            isWhatsapp: new FormControl(false),
          })
        );
      }

      const branchSocialsArray = branchGroup.get('socials') as FormArray;
      if (branch.socials?.length) {
        branch.socials.forEach((social) => {
          branchSocialsArray.push(
            new FormGroup({
              id: new FormControl(social.id ?? ''),
              name: new FormControl(social.name ?? '', Validators.required),
              link: new FormControl(social.link ?? '', [
                Validators.required,
                Validators.pattern(/^https?:\/\/.+/),
              ]),
            })
          );
        });
      }

      branchesFormArray.push(branchGroup);
    });
  }

  form
    .get('ong.hasBranches')
    ?.setValue(ong.branches && ong.branches?.length > 0);
}

export function createForm(): FormGroup {
  return new FormGroup({
    coordenador: new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      tel: new FormControl('', [Validators.required, Validators.minLength(14)]),
      isWhatsapp: new FormControl(false),
    }),
    ong: new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', Validators.required),
      created_date: new FormControl(null, Validators.required),
      email: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validators.email,
      ]),
      status: new FormControl(''),
      phones: new FormArray([
        new FormGroup({
          id: new FormControl(''),
          number: new FormControl('', [
            Validators.required,
            Validators.minLength(14),
          ]),
          isWhatsapp: new FormControl(false),
        }),
      ]),
      hasBranches: new FormControl(false),
      completedCad: new FormControl(false),
      stepProgress: new FormControl(1),
      description: new FormControl('', [
        Validators.required,
        Validators.maxLength(3500),
      ]),
    }),
    socials: new FormArray([]),
    branches: new FormArray([]),
    address: new FormGroup({
      id: new FormControl(''),
      cep: new FormControl(null, [
        Validators.required,
        Validators.pattern(/^\d{5}-?\d{3}$/),
      ]),
      logradouro: new FormControl(null, Validators.required),
      numero: new FormControl(null),
      no_numero: new FormControl(null),
      complemento: new FormControl(null),
      bairro: new FormControl(null, Validators.required),
      cidade: new FormControl(null, Validators.required),
      uf: new FormControl(null, Validators.required),
      geo: new FormControl({ value: null, disabled: true }),
    }),
  });
}

export interface BranchForm {
  id: FormControl<string | null>;
  name: FormControl<string | null>;
  description: FormControl<string | null>;
  active: FormControl<boolean | null>;
  cep: FormControl<string | null>;
  logradouro: FormControl<string | null>;
  numero: FormControl<string | null>;
  no_numero: FormControl<boolean | null>;
  complemento: FormControl<string | null>;
  bairro: FormControl<string | null>;
  cidade: FormControl<string | null>;
  uf: FormControl<string | null>;
  geo: FormControl<string | null>;
  isLoadingCep: FormControl<boolean | null>;
  showMap: FormControl<boolean | null>;
  isSearchingLocation: FormControl<boolean | null>;
  msgMap: FormControl<any>;
  phones: FormArray;
  socials: FormArray;
}
