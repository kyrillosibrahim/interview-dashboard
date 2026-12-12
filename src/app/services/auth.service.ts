import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'hr_manager' | 'applicant';
}

const USER_KEY = 'dash_user';
const TOKEN_KEY = 'hr_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user: User | null = null;

  constructor(private router: Router, private api: ApiService) {
    const saved = localStorage.getItem(USER_KEY);
    if (saved) {
      try { this._user = JSON.parse(saved); } catch { this._user = null; }
    }
  }

  get user(): User | null { return this._user; }
  get isLoggedIn(): boolean { return !!this._user; }

  async login(phone: string, password: string): Promise<void> {
    const res = await this.api.login(phone, password);
    this._user = { id: res.user.id, name: res.user.name, email: res.user.email, phone: res.user.phone || phone, role: res.user.role };
    localStorage.setItem(USER_KEY, JSON.stringify(this._user));
    localStorage.setItem(TOKEN_KEY, res.token);
  }

  logout() {
    this._user = null;
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    this.router.navigate(['/login']);
  }
}
