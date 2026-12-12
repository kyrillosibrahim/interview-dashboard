import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, UserData } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  profile: UserData | null = null;
  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  isSaving = false;
  error = '';
  success = '';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() { this.loadProfile(); }

  async loadProfile() {
    this.isLoading = true;
    try {
      this.profile = await this.api.getProfile();
      this.name = this.profile.name;
      this.email = this.profile.email;
      this.phone = this.profile.phone || '';
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل البيانات';
    } finally {
      this.isLoading = false;
    }
  }

  async save() {
    this.error = '';
    this.success = '';

    if (!this.name.trim()) { this.error = 'الاسم مطلوب'; return; }
    if (!this.email.trim() || !this.email.includes('@')) { this.error = 'بريد إلكتروني غير صحيح'; return; }
    if (this.password && this.password.length < 4) { this.error = 'كلمة المرور يجب أن تكون 4 أحرف على الأقل'; return; }
    if (this.password && this.password !== this.confirmPassword) { this.error = 'كلمة المرور غير متطابقة'; return; }

    this.isSaving = true;
    try {
      const data: any = { name: this.name, email: this.email, phone: this.phone };
      if (this.password) data.password = this.password;

      const updated = await this.api.updateProfile(data);

      // Update local auth state
      const user = this.auth.user;
      if (user) {
        user.name = updated.name;
        user.email = updated.email;
        localStorage.setItem('dash_user', JSON.stringify(user));
      }

      this.password = '';
      this.confirmPassword = '';
      this.success = 'تم تحديث البيانات بنجاح';
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حفظ البيانات';
    } finally {
      this.isSaving = false;
    }
  }
}
