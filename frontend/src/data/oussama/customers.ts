import customersUrl from './costumors.json?url&no-inline';
import type { Customer } from '../../types/oussama';
import { fetchJson } from '../fetchJson';

export function fetchCustomers(): Promise<Customer[]> {
  return fetchJson<Customer[]>(customersUrl);
}
