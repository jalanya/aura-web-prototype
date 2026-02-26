export type User = {
  id: string;
  name: string;
  email: string;
};

// Mock user database
const mockUsers = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah@company.com', password: 'demo' },
  { id: '2', name: 'Mike Chen', email: 'mike@company.com', password: 'demo' },
  { id: '3', name: 'Alex Rivera', email: 'alex@company.com', password: 'demo' },
];

class MockAuthService {
  private currentUser: User | null = null;

  login(email: string, password: string): User | null {
    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      this.currentUser = userWithoutPassword;
      localStorage.setItem('aura_user', JSON.stringify(userWithoutPassword));
      return userWithoutPassword;
    }

    return null;
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('aura_user');
  }

  getCurrentUser(): User | null {
    if (this.currentUser) {
      return this.currentUser;
    }

    const savedUser = localStorage.getItem('aura_user');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      return this.currentUser;
    }

    return null;
  }
}

export const mockAuthService = new MockAuthService();
