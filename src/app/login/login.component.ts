import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  phone = '';
  password = '';
  error = '';
  showPassword = false;
  isLoading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isLoggedIn) this.router.navigate(['/dashboard']);
  }

  async submit() {
    this.error = '';
    if (!this.phone.trim() || this.phone.length < 8) {
      this.error = 'من فضلك ادخل رقم تليفون صحيح';
      return;
    }
    if (!this.password.trim() || this.password.length < 4) {
      this.error = 'كلمة المرور يجب أن تكون 4 أحرف على الأقل';
      return;
    }

    this.isLoading = true;
    try {
      await this.auth.login(this.phone, this.password);
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.error?.message || 'بيانات الدخول غير صحيحة أو الخادم غير متصل';
    } finally {
      this.isLoading = false;
    }
  }
}
