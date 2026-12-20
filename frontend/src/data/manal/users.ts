// Import the URL of the static users.json file without inlining it
import usersUrl from './users.json?url&no-inline';
// Import the User type definition
import type { User } from '../../types/manal';
// Import the shared helper that fetches and parses JSON files
import { fetchJson } from '../fetchJson';

// Load the list of demo users from users.json
export function fetchUsers(): Promise<User[]> {
  // Fetch and return the typed User array
  return fetchJson<User[]>(usersUrl);
}
