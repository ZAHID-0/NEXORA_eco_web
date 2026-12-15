import usersUrl from './users.json?url&no-inline';
import type { User } from '../../types/manal';
import { fetchJson } from '../fetchJson';

export function fetchUsers(): Promise<User[]> {
  return fetchJson<User[]>(usersUrl);
}
