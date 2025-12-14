import { FormControl } from '@angular/forms';

export class Address {
  constructor(
    public cep: string,
    public rua: string,
    public numero: string,
    public geo?: string
  ) {}
}

export const UFList = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
];

export type AddressForm = {
  id?: FormControl<string | null>;
  cep: FormControl<string | null>;
  logradouro: FormControl<string | null>;
  numero: FormControl<string | null>;
  no_numero: FormControl<boolean | null>;
  complemento: FormControl<string | null>;
  bairro: FormControl<string | null>;
  cidade: FormControl<string | null>;
  uf: FormControl<string | null>;
  geo: FormControl<string | null>;
};
