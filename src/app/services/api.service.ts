import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'hr_manager' | 'applicant';
  createdAt: string;
}

export interface ProfileUpdate {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

export interface HologramQuestion {
  question: string;
  answer: string;
}

export interface Hologram {
  id: string;
  imageUrl: string;
  audioUrl: string;
  questions: HologramQuestion[];
  createdAt: string;
}

export interface EvaluationAnswer {
  question: string;
  expectedAnswer: string;
  candidateAnswer: string;
  accuracy: number;
}

export interface HologramEvaluation {
  id: string;
  hologramId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  answers: EvaluationAnswer[];
  overallScore: number;
  completedAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserData;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  readonly apiUrl = environment.apiUrl;
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private get headers(): HttpHeaders {
    const token = localStorage.getItem('hr_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
  }

  async login(phone: string, password: string): Promise<AuthResponse> {
    return firstValueFrom(
      this.http.post<AuthResponse>(`${this.base}/auth/login`, { phone, password })
    );
  }

  // CV Results
  async getCvResults(): Promise<any[]> {
    return firstValueFrom(
      this.http.get<any[]>(`${this.base}/cv-results`, { headers: this.headers })
    );
  }

  async deleteCvResult(id: string): Promise<{ message: string }> {
    return firstValueFrom(
      this.http.delete<{ message: string }>(`${this.base}/cv-results/${id}`, { headers: this.headers })
    );
  }

  async getUsers(): Promise<UserData[]> {
    return firstValueFrom(
      this.http.get<UserData[]>(`${this.base}/users`, { headers: this.headers })
    );
  }

  async getUser(id: string): Promise<UserData> {
    return firstValueFrom(
      this.http.get<UserData>(`${this.base}/users/${id}`, { headers: this.headers })
    );
  }

  async updateUser(id: string, data: Partial<UserData>): Promise<UserData> {
    return firstValueFrom(
      this.http.put<UserData>(`${this.base}/users/${id}`, data, { headers: this.headers })
    );
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return firstValueFrom(
      this.http.delete<{ message: string }>(`${this.base}/users/${id}`, { headers: this.headers })
    );
  }

  // Contacts (for notifications)
  async getContacts(): Promise<{ emails: string[]; phones: string[] }> {
    return firstValueFrom(
      this.http.get<{ emails: string[]; phones: string[] }>(`${this.base}/users/contacts`, { headers: this.headers })
    );
  }

  // Profile
  async getProfile(): Promise<UserData> {
    return firstValueFrom(
      this.http.get<UserData>(`${this.base}/users/me`, { headers: this.headers })
    );
  }

  async updateProfile(data: ProfileUpdate): Promise<UserData> {
    return firstValueFrom(
      this.http.put<UserData>(`${this.base}/users/me`, data, { headers: this.headers })
    );
  }

  // Holograms
  async createHologram(formData: FormData): Promise<Hologram> {
    const token = localStorage.getItem('hr_token');
    const headers = new HttpHeaders({
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
    return firstValueFrom(
      this.http.post<Hologram>(`${this.base}/holograms`, formData, { headers })
    );
  }

  async getHolograms(): Promise<Hologram[]> {
    return firstValueFrom(
      this.http.get<Hologram[]>(`${this.base}/holograms`, { headers: this.headers })
    );
  }

  async deleteHologram(id: string): Promise<{ message: string }> {
    return firstValueFrom(
      this.http.delete<{ message: string }>(`${this.base}/holograms/${id}`, { headers: this.headers })
    );
  }

  // Hologram Evaluations
  async getHologramEvaluations(): Promise<HologramEvaluation[]> {
    return firstValueFrom(
      this.http.get<HologramEvaluation[]>(`${this.base}/hologram-evaluations`, { headers: this.headers })
    );
  }

  async deleteHologramEvaluation(id: string): Promise<{ message: string }> {
    return firstValueFrom(
      this.http.delete<{ message: string }>(`${this.base}/hologram-evaluations/${id}`, { headers: this.headers })
    );
  }
}
