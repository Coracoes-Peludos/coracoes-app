import { AbstractControl, ValidationErrors } from '@angular/forms';
import { Address } from '@components/ongs/models/Ong';

export function getFirstAddress(addresses: Address[]): string {
  if (!addresses || addresses.length === 0) return 'Endereço não informado';

  const a = addresses[0];

  const streetPart = a.street
    ? `${a.street}${a.noNumero ? '' : a.number ? `, ${a.number}` : ''}`
    : '';

  const cityStatePart = [a.city, a.uf].filter(Boolean).join(', ');

  const fullAddress = [streetPart, cityStatePart]
    .filter((part) => part && part.trim() !== '')
    .join(' - ');

  return fullAddress || 'Endereço não informado';
}

export function getSocialIcon(name: string): string {
  const map: Record<string, string> = {
    instagram: 'bi bi-instagram',
    facebook: 'bi bi-facebook',
    linkedin: 'bi bi-linkedin',
    twitter: 'bi bi-twitter-x',
    tiktok: 'bi bi-tiktok',
    youtube: 'bi bi-youtube',
    whatsapp: 'bi bi-whatsapp',
  };
  return map[name?.toLowerCase()] || 'bi bi-globe';
}

export const stateCenters: Record<string, { lat: number; lng: number }> = {
  AC: { lat: -9.97499, lng: -67.8243 },
  AL: { lat: -9.66599, lng: -35.735 },
  AM: { lat: -3.11866, lng: -60.0212 },
  AP: { lat: 0.03493, lng: -51.0694 },
  BA: { lat: -12.9718, lng: -38.5011 },
  CE: { lat: -3.71722, lng: -38.5433 },
  DF: { lat: -15.7801, lng: -47.9292 },
  ES: { lat: -20.3155, lng: -40.3128 },
  GO: { lat: -16.6864, lng: -49.2643 },
  MA: { lat: -2.53073, lng: -44.3068 },
  MG: { lat: -19.9167, lng: -43.9345 },
  MS: { lat: -20.4428, lng: -54.6464 },
  MT: { lat: -15.5989, lng: -56.0949 },
  PA: { lat: -1.45502, lng: -48.5024 },
  PB: { lat: -7.11509, lng: -34.8641 },
  PE: { lat: -8.04756, lng: -34.877 },
  PI: { lat: -5.08921, lng: -42.8016 },
  PR: { lat: -25.4284, lng: -49.2733 },
  RJ: { lat: -22.9068, lng: -43.1729 },
  RN: { lat: -5.79448, lng: -35.211 },
  RO: { lat: -8.76077, lng: -63.8999 },
  RR: { lat: 2.819, lng: -60.671 },
  RS: { lat: -30.0346, lng: -51.2177 },
  SC: { lat: -27.5954, lng: -48.548 },
  SE: { lat: -10.9472, lng: -37.0731 },
  SP: { lat: -23.5505, lng: -46.6333 },
  TO: { lat: -10.184, lng: -48.3336 },
};

export function getSeverityUtil(
  status: string
):
  | 'success'
  | 'secondary'
  | 'info'
  | 'warn'
  | 'danger'
  | 'contrast'
  | undefined {
  const map: Record<string, any> = {
    PENDENTE: 'warn',
    APROVADO: 'success',
    RECUSADO: 'danger',
    ATIVO: 'info',
    INATIVO: 'secondary',
    APROVADO_OBSERVACAO: 'success',
  };
  return map[status?.toUpperCase()] ?? 'contrast';
}

export function getStatusNameUtil(status: string) {
  const map: Record<string, any> = {
    APROVADO_OBSERVACAO: 'APROVADO COM OBSERVAÇÃO',
  };
  return map[status?.toUpperCase()] ?? status;
}

/**
 * Converte uma string de data ISO (ex: "2025-10-16T...") para o formato "dd-mm-aaaa".
 * * @param isoDateString A string de data no formato ISO 8601.
 * @returns A data formatada como string "dd-mm-aaaa".
 */
export function formatDateToBr(isoDateString: string): string {
  if (!isoDateString) {
    return '';
  }

  // 1. Cria um objeto Date a partir da string ISO
  const date = new Date(isoDateString);

  // 2. Extrai dia, mês e ano.
  // getUTCDate() e getUTCMonth() garantem que a hora 'Z' (Zulu/UTC) seja respeitada.
  const day = date.getUTCDate();
  // Mês é 0-baseado, então adicionamos 1
  const month = date.getUTCMonth() + 1;
  const year = date.getUTCFullYear();

  // 3. Formata para ter sempre dois dígitos (ex: 5 -> 05)
  const formattedDay = String(day).padStart(2, '0');
  const formattedMonth = String(month).padStart(2, '0');

  // 4. Retorna a string final
  return `${formattedDay}/${formattedMonth}/${year}`;
}

export function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPass')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

export interface TextChangeEvent {
  htmlValue: string | null;
  textValue: string | null;
  delta: any;
  source: string;
}

// Corrija sua função quillConfigsUtils() no arquivo @utils/utils
export function quillConfigsUtils() {
  return {
    toolbar: [
      [{ header: [1, 2, false] }], // Títulos (H1, H2) - Adicionado
      ['bold', 'italic', 'underline', 'strike'], // Formatação de texto - Adicionado
      [{ list: 'ordered' }, { list: 'bullet' }], // Listas - Adicionado
      ['link'], // Permite links - Adicionado
      ['clean'], // Remover formatação - Adicionado
    ],
    // Você não precisa aninhar o 'clipboard' em 'modules' se estiver usando a sintaxe de array
    // O PrimeNG geralmente espera que os módulos sejam definidos neste objeto de alto nível.
    clipboard: {
      matchVisual: false,
    },
  };
}
