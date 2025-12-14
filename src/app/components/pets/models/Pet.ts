import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Address, Ong } from '@components/ongs/models/Ong';

export interface Pet {
  id: string;
  name: string;
  breed: string;
  species: string;
  gender: 'M' | 'F';
  size: string;
  approximateAge: 'FILHOTE' | 'JOVEM' | 'ADULTO' | 'IDOSO';
  mainColor: string;
  neutered: boolean;
  specialNeeds: boolean;
  description: string;
  adoptionStatus:
    | 'DISPONIVEL'
    | 'ADOTADO'
    | 'EMPROCESSO'
    | 'ATIVO'
    | 'INATIVO'
    | 'PERDIDO'
    | 'ENCONTRADO';
  rabiesVaccination?: string;
  deworming?: string;
  admissionDate?: string;
  adoptedDate?: string;

  ongId: string;
  ong?: Ong;

  addressId: string;
  address: Address;

  photos: FilePet[];

  createBy: string;
  created: string;
  excluded: boolean;

  adopter?: Adopter;
  adopters?: Adopter[];
}
export interface LostFoundPet {
  id?: string;
  name?: string;
  breed?: string;
  species: 'CAO' | 'GATO';
  gender: 'M' | 'F';
  size: 'PEQUENO' | 'MEDIO' | 'GRANDE';
  approximateAge: 'FILHOTE' | 'JOVEM' | 'ADULTO' | 'IDOSO';
  mainColor?: string;
  description?: string;
  status:
    | 'DISPONIVEL'
    | 'ADOTADO'
    | 'EMPROCESSO'
    | 'ATIVO'
    | 'INATIVO'
    | 'PERDIDO'
    | 'REUNIDO'
    | 'ENCONTRADO';
  lastSeenDate?: string;
  foundDate?: string;

  reporterName?: string;
  reporterEmail?: string;
  reporterPhone?: string;

  addressId?: string;
  address?: Address;

  photos?: FilePet[];
}

export interface Adopter {
  id?: string;
  name: string;
  cpf: string;
  birthDate: string;
  email: string;
  created: string;
  animalId: string;
  address: string;
  phone: string;
  status: 'PENDENTE' | 'APROVADO' | 'RECUSADO';
}

export interface FilePet {
  id?: string;
  url: string;
  fileName: string;
}

export interface PetForm {
  status: FormControl<string | null>;
  dataCadastro: FormControl<string | null>;
  sexo: FormControl<string | null>;
  nome: FormControl<string | null>;
  corPredominante: FormControl<string | null>;
  porte: FormControl<string | null>;
  raca: FormControl<string | null>;
  idadeAproximada: FormControl<string | null>;
  especie: FormControl<string | null>;
  imagem: FormControl<File | null | string>;
  vermifugacao: FormControl<string | null>;
  antirrabica: FormControl<string | null>;
  castrado: FormControl<boolean | null>;
  necessidadesEspeciais: FormControl<boolean | null>;
  descricao: FormControl<string | null>;
  healthItems: FormArray<FormGroup<HealthItem>>;
  imagemFile: FormControl<File | null>;
}

export interface HealthItem {
  tipo: FormControl<string | null>;
  data: FormControl<string | null>;
  observacao: FormControl<string | null>;
}

export function getStatusPetLostFound() {
  return [
    { id: 'PERDIDO', label: 'Perdido' },
    { id: 'ENCONTRADO', label: 'Encontrado' },
    { id: 'REUNIDO', label: 'Reunido' },
  ];
}

export function getStatusPet() {
  return [
    { id: 'DISPONIVEL', label: 'Disponível' },
    { id: 'ADOTADO', label: 'Adotado' },
    { id: 'EMPROCESSO', label: 'Em processo' },
    { id: 'ATIVO', label: 'Ativo' },
    { id: 'INATIVO', label: 'Inativo' },
  ];
}
export function getHomeStatusPet() {
  return [
    { id: 'DISPONIVEL', label: 'Disponível' },
    { id: 'EMPROCESSO', label: 'Em processo' },
  ];
}

export function getCorPredominante() {
  return [
    { id: 'PRETO', label: 'Preto' },
    { id: 'BRANCO', label: 'Branco' },
    { id: 'MARROM', label: 'Marrom' },
    { id: 'CINZA', label: 'Cinza' },
    { id: 'CARAMELO', label: 'Caramelo' },
    { id: 'AMARELO', label: 'Amarelo' },
    { id: 'MISTO', label: 'Misto' },
    { id: 'OUTRA', label: 'Outra' },
  ];
}

export function getPorte() {
  return [
    { id: 'PEQUENO', label: 'Pequeno' },
    { id: 'MEDIO', label: 'Médio' },
    { id: 'GRANDE', label: 'Grande' },
  ];
}

export function getEspecie() {
  return [
    { id: 'CAO', label: 'Cão' },
    { id: 'GATO', label: 'Gato' },
  ];
}

export function getIdadeAproximada() {
  return [
    { id: 'FILHOTE', label: 'Filhote (0-1 ano)' },
    { id: 'JOVEM', label: 'Jovem (1-3 anos)' },
    { id: 'ADULTO', label: 'Adulto (3-7 anos)' },
    { id: 'IDOSO', label: 'Idoso (7+ anos)' },
  ];
}

export function getIdadePet(
  status: 'FILHOTE' | 'JOVEM' | 'ADULTO' | 'IDOSO'
): string {
  const map: Record<string, string> = {
    FILHOTE: 'Filhote (0-1 ano)',
    JOVEM: 'Jovem (1-3 anos)',
    ADULTO: 'Adulto (3-7 anos)',
    IDOSO: 'Idoso (7+ anos)',
  };

  return map[status] ?? status;
}

export function getStatusPetLabel(
  status:
    | 'DISPONIVEL'
    | 'ADOTADO'
    | 'EMPROCESSO'
    | 'ATIVO'
    | 'INATIVO'
    | 'REUNIDO'
    | 'PERDIDO'
    | 'ENCONTRADO'
): string {
  const map: Record<string, any> = {
    EMPROCESSO: 'EM PROCESSO',
  };
  return map[status] ?? status;
}

export function getStatusPetClass(
  status:
    | 'DISPONIVEL'
    | 'ADOTADO'
    | 'EMPROCESSO'
    | 'ATIVO'
    | 'INATIVO'
    | 'PERDIDO'
    | 'REUNIDO'
    | 'ENCONTRADO'
): string {
  const map: Record<string, any> = {
    DISPONIVEL: 'available_status',
    ENCONTRADO: 'adopted_status',
    ADOTADO: 'adopted_status',
    EMPROCESSO: 'in_adoption_status',
    PERDIDO: 'lost_status',
    REUNIDO: 'status-reunido',
  };
  return map[status] ?? status;
}

export function getPetFilterItems(isGen: boolean, isLost?: boolean) {
  return [
    {
      title: 'Espécie',
      expanded: false,
      items: getEspecie().map((e) => ({ id: e.id, title: e.label })),
    },
    {
      title: 'Idade aproximada',
      expanded: false,
      items: getIdadeAproximada().map((e) => ({ id: e.id, title: e.label })),
    },
    {
      title: 'Porte',
      expanded: false,
      items: getPorte().map((e) => ({ id: e.id, title: e.label })),
    },
    {
      title: 'Sexo',
      expanded: false,
      items: [
        { id: 'M', title: 'Macho' },
        { id: 'F', title: 'Fêmea' },
      ],
    },
    {
      title: 'Cor predominante',
      expanded: false,
      items: getCorPredominante().map((e) => ({ id: e.id, title: e.label })),
    },
    {
      title: 'Status',
      expanded: false,
      items: isLost
        ? getStatusPetLostFound().map((e) => ({ id: e.id, title: e.label }))
        : isGen
        ? getStatusPet().map((e) => ({ id: e.id, title: e.label }))
        : getHomeStatusPet().map((e) => ({ id: e.id, title: e.label })),
    },
  ];
}
