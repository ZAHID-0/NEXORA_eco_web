import initialUsers from '../../data/manal/users.json';

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  role: 'shopper' | 'seller';
  name: string;
  email: string;
  password?: string;
  phone: string;
  avatar?: string | null;
  memberSince?: string;
  storeId?: string;
  addresses: Address[];
}

const USERS_STORAGE_KEY = 'nexora_users_db';
const CURRENT_USER_KEY = 'nexora_current_user';

function getStoredUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
      return initialUsers as User[];
    }
    return JSON.parse(raw);
  } catch {
    return initialUsers as User[];
  }
}

function saveUsers(users: User[]) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users to localStorage', e);
  }
}

export const authService = {
  getUsers(): User[] {
    return getStoredUsers();
  },

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // fallback
    }
    // Default to Avery Morgan as initial active user if nothing saved yet,
    // so user immediately sees rich, styled account state matching style PDF
    const users = getStoredUsers();
    const defaultUser = users[0] || null;
    if (defaultUser) {
      this.setCurrentUser(defaultUser);
    }
    return defaultUser;
  },

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  login(email: string, password: string): { success: boolean; user?: User; error?: string } {
    const users = getStoredUsers();
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return { success: false, error: 'No account found with this email address.' };
    }

    if (user.password && user.password !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    this.setCurrentUser(user);
    return { success: true, user };
  },

  register(userData: {
    name: string;
    email: string;
    password: string;
    role: 'shopper' | 'seller';
    phone?: string;
  }): { success: boolean; user?: User; error?: string } {
    const users = getStoredUsers();
    const cleanEmail = userData.email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: 'u_' + Date.now(),
      role: userData.role,
      name: userData.name,
      email: cleanEmail,
      password: userData.password,
      phone: userData.phone || '',
      avatar: null,
      memberSince: 'Today',
      addresses: [
        {
          id: 'a_' + Date.now(),
          label: 'Home',
          street: '123 Main Street',
          city: 'New York, NY',
          postalCode: '10001',
          country: 'United States',
          isDefault: true,
        },
      ],
    };

    users.push(newUser);
    saveUsers(users);
    this.setCurrentUser(newUser);

    return { success: true, user: newUser };
  },

  updateProfile(userId: string, data: Partial<User>): User | null {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) return null;

    users[index] = { ...users[index], ...data };
    saveUsers(users);

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      this.setCurrentUser(users[index]);
    }

    return users[index];
  },

  updatePassword(userId: string, newPassword: string): boolean {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) return false;

    users[index].password = newPassword;
    saveUsers(users);

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      this.setCurrentUser(users[index]);
    }
    return true;
  },

  addAddress(userId: string, address: Omit<Address, 'id'>): Address | null {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) return null;

    const user = users[index];
    const newAddress: Address = {
      ...address,
      id: 'addr_' + Date.now(),
    };

    if (newAddress.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => (a.isDefault = false));
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    saveUsers(users);
    this.setCurrentUser(user);
    return newAddress;
  },

  updateAddress(userId: string, addressId: string, updated: Partial<Address>): boolean {
    const users = getStoredUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) return false;

    const user = users[userIndex];
    const addrIndex = user.addresses.findIndex((a) => a.id === addressId);
    if (addrIndex === -1) return false;

    if (updated.isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
    }

    user.addresses[addrIndex] = {
      ...user.addresses[addrIndex],
      ...updated,
    };

    saveUsers(users);
    this.setCurrentUser(user);
    return true;
  },

  deleteAddress(userId: string, addressId: string): boolean {
    const users = getStoredUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) return false;

    const user = users[userIndex];
    const deletedWasDefault = user.addresses.find((a) => a.id === addressId)?.isDefault;
    user.addresses = user.addresses.filter((a) => a.id !== addressId);

    if (deletedWasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    saveUsers(users);
    this.setCurrentUser(user);
    return true;
  },

  setDefaultAddress(userId: string, addressId: string): boolean {
    const users = getStoredUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) return false;

    const user = users[userIndex];
    user.addresses.forEach((a) => {
      a.isDefault = a.id === addressId;
    });

    saveUsers(users);
    this.setCurrentUser(user);
    return true;
  },

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  },
};
