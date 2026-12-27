import type { Address } from '../../types/manal';
import { apiRequest } from '../zahid/api';

export interface BackendAddress {
  id: number;
  user_id: number;
  label: string;
  street: string;
  city: string;
  postal_code?: string | null;
  country: string;
  is_default: boolean;
}

export interface AddressInput {
  label: string;
  street: string;
  city: string;
  postal_code?: string;
  country?: string;
  is_default?: boolean;
}

function mapAddress(raw: BackendAddress): Address {
  return {
    id: String(raw.id),
    label: raw.label,
    street: raw.street,
    city: raw.city,
    postalCode: raw.postal_code ?? '',
    country: raw.country || 'Morocco',
    isDefault: Boolean(raw.is_default),
  };
}

export async function fetchAddresses(): Promise<Address[]> {
  const data = await apiRequest<{ addresses?: BackendAddress[] }>('/api/addresses');
  return (data.addresses ?? []).map(mapAddress);
}

export async function createAddress(payload: AddressInput): Promise<Address> {
  const data = await apiRequest<{ address: BackendAddress }>('/api/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return mapAddress(data.address);
}

export async function updateAddress(id: string, payload: Partial<AddressInput>): Promise<Address> {
  const data = await apiRequest<{ address: BackendAddress }>(`/api/addresses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return mapAddress(data.address);
}

export async function deleteAddress(id: string): Promise<void> {
  await apiRequest<{ successMsg: string }>(`/api/addresses/${id}`, {
    method: 'DELETE',
  });
}
