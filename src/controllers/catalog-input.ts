import { DomainError } from '../errors/domain.error';

export function object(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new DomainError('VALIDATION_ERROR', 'Se esperaba un objeto.');
  }
  const data = value as Record<string, unknown>;
  if (Object.keys(data).some(key => !keys.includes(key))) {
    throw new DomainError('VALIDATION_ERROR', 'La petición contiene campos desconocidos.');
  }
  return data;
}

export function text(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new DomainError('VALIDATION_ERROR', `${field} debe tener entre 1 y ${max} caracteres.`);
  }
  return value.trim();
}

export function option<T extends string>(value: unknown, choices: readonly T[], field: string): T {
  const match = choices.find(choice => choice === value);
  if (match === undefined) {
    throw new DomainError('VALIDATION_ERROR', `${field} debe ser uno de: ${choices.join(', ')}.`);
  }
  return match;
}

export function uuid(value: unknown, field = 'id'): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new DomainError('VALIDATION_ERROR', `${field} debe ser un UUID válido.`);
  }
  return value.toLowerCase();
}
