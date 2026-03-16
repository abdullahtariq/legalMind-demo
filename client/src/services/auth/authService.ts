import type { AuthService } from '@/services/api/contracts';
import type { AuthUser } from '@/types/auth';

export class BrowserAuthService implements AuthService {
  constructor(private readonly getUser: () => AuthUser | null) {}

  async getCurrentUser(): Promise<AuthUser | null> {
    return this.getUser();
  }
}
