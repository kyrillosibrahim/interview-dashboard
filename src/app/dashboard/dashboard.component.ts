import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, UserData } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  users: UserData[] = [];
  isLoading = false;
  error = '';

  constructor(private api: ApiService, public auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.load(); }

  async load() {
    this.isLoading = true;
    try {
      this.users = await this.api.getUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل البيانات';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  get totalUsers() { return this.users.length; }
  get hrCount() { return this.users.filter(u => u.role === 'hr_manager').length; }
  get applicantCount() { return this.users.filter(u => u.role === 'applicant').length; }

  get recentUsers() { return [...this.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }

  formatDate(ts: string) {
    return new Date(ts).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  getRoleLabel(role: string) { return role === 'hr_manager' ? 'صاحب شركة' : 'متقدم لوظيفة'; }
}
