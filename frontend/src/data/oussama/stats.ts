import statsUrl from './stats.json?url&no-inline';
import type { SellerStats } from '../../types/oussama';
import { fetchJson } from '../fetchJson';

export function fetchStats(): Promise<SellerStats> {
  return fetchJson<SellerStats>(statsUrl);
}
