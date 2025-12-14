import { FormControl } from '@angular/forms';

/**
 * Remove tudo que não for número
 */
function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Formata número de telefone brasileiro (fixo ou celular)
 * Ex: (99) 98765-4321
 */
export function formatPhoneNumber(value: string): string {
  let digits = onlyDigits(value);

  if (digits.length > 11) digits = digits.substring(0, 11);

  if (digits.length === 11) {
    // celular
    return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  } else if (digits.length === 10) {
    // fixo
    return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  } else if (digits.length > 6) {
    return digits.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
  } else if (digits.length > 2) {
    return digits.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
  } else {
    return digits;
  }
}

/**
 * Formata CEP brasileiro
 * Ex: 12345-678
 */
export function formatCep(value: string): string {
  let digits = onlyDigits(value);
  if (digits.length > 8) digits = digits.substring(0, 8);
  if (digits.length > 5) {
    return digits.replace(/^(\d{5})(\d{0,3})$/, '$1-$2');
  }
  return digits;
}

/**
 * Formata CPF
 * Ex: 123.456.789-09
 */
export function formatCpf(value: string): string {
  let digits = onlyDigits(value);
  if (digits.length > 11) digits = digits.substring(0, 11);

  if (digits.length > 9) {
    return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2})$/, '$1.$2.$3-$4');
  } else if (digits.length > 6) {
    return digits.replace(/^(\d{3})(\d{3})(\d{0,3})$/, '$1.$2.$3');
  } else if (digits.length > 3) {
    return digits.replace(/^(\d{3})(\d{0,3})$/, '$1.$2');
  }
  return digits;
}

/**
 * Formata CNPJ
 * Ex: 12.345.678/0001-99
 */
export function formatCnpj(value: string): string {
  let digits = onlyDigits(value);
  if (digits.length > 14) digits = digits.substring(0, 14);

  if (digits.length > 12) {
    return digits.replace(
      /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2})$/,
      '$1.$2.$3/$4-$5'
    );
  } else if (digits.length > 8) {
    return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{0,4})$/, '$1.$2.$3/$4');
  } else if (digits.length > 5) {
    return digits.replace(/^(\d{2})(\d{3})(\d{0,3})$/, '$1.$2.$3');
  } else if (digits.length > 2) {
    return digits.replace(/^(\d{2})(\d{0,3})$/, '$1.$2');
  }
  return digits;
}

export function formatCPF(event: any) {
  let value = event.target.value.replace(/\D/g, '');
  if (value.length > 11) value = value.substring(0, 11);

  if (value.length > 9) {
    value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  } else if (value.length > 6) {
    value = value.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
  } else if (value.length > 3) {
    value = value.replace(/(\d{3})(\d{1,3})/, '$1.$2');
  }

  return value;
}

export function formatPhone(event: any) {
  let value = event.target.value.replace(/\D/g, '');
  if (value.length > 11) value = value.substring(0, 11);

  if (value.length > 10) {
    value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (value.length > 6) {
    value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  } else if (value.length > 2) {
    value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
  }

  return value;
}

export function ageValidator(
  control: FormControl
): { [key: string]: any } | null {
  if (!control.value) {
    return null;
  }

  const birthDate = new Date(control.value);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  if (age < 18) {
    return { underage: true };
  }

  return null;
}
