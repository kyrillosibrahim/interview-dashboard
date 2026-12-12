import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css'],
})
export class NotificationsComponent implements OnInit {
  title = '';
  body = '';

  allEmails: string[] = [];
  allPhones: string[] = [];

  emailMode = 'all';
  whatsMode = 'all';

  isLoading = false;
  isSending = false;
  showConfirm = false;
  error = '';
  success = '';
  sendingStep = '';

  emailResults: { email: string; ok: boolean }[] = [];
  whatsResults: { phone: string; ok: boolean }[] = [];

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() { this.loadContacts(); }

  async loadContacts() {
    this.isLoading = true;
    try {
      const data = await this.api.getContacts();
      this.allEmails = data.emails;
      this.allPhones = data.phones;
    } catch {
      this.error = 'فشل في تحميل بيانات الاتصال';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  get selectedEmails(): string[] {
    return this.emailMode === 'all' ? this.allEmails : [];
  }

  get selectedPhones(): string[] {
    return this.whatsMode === 'all' ? this.allPhones : [];
  }

  get canSend(): boolean {
    return !!this.title.trim() && !!this.body.trim() &&
      (this.selectedEmails.length > 0 || this.selectedPhones.length > 0);
  }

  openConfirm() {
    if (!this.canSend) return;
    this.error = '';
    this.success = '';
    this.showConfirm = true;
  }

  closeConfirm() {
    this.showConfirm = false;
  }

  async confirmSend() {
    this.showConfirm = false;
    this.isSending = true;
    this.error = '';
    this.success = '';
    this.emailResults = [];
    this.whatsResults = [];

    try {
      // 1. Send emails via FormSubmit.co
      if (this.selectedEmails.length > 0) {
        this.sendingStep = 'جاري إرسال الإيميلات...';
        await this.sendEmails();
      }

      // 2. Send WhatsApp via backend API
      if (this.selectedPhones.length > 0) {
        this.sendingStep = 'جاري إرسال رسائل الواتساب...';
        await this.sendWhatsApp();
      }

      // Build success message
      const parts: string[] = [];
      if (this.emailResults.length > 0) {
        const ok = this.emailResults.filter(r => r.ok).length;
        parts.push(`تم إرسال ${ok}/${this.emailResults.length} إيميل`);
      }
      if (this.whatsResults.length > 0) {
        const ok = this.whatsResults.filter(r => r.ok).length;
        parts.push(`تم إرسال ${ok}/${this.whatsResults.length} رسالة واتساب`);
      }
      this.success = parts.join(' — ');
    } catch (err: any) {
      this.error = err?.message || 'حدث خطأ أثناء الإرسال';
    } finally {
      this.isSending = false;
      this.sendingStep = '';
      this.cdr.detectChanges();
    }
  }

  private async sendEmails() {
    const token = localStorage.getItem('hr_token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });

    for (const email of this.selectedEmails) {
      try {
        await firstValueFrom(
          this.http.post<{ success: boolean }>(`${this.api.apiUrl}/notifications/email`, {
            email,
            subject: this.title,
            message: this.body,
          }, { headers })
        );
        this.emailResults.push({ email, ok: true });
      } catch {
        this.emailResults.push({ email, ok: false });
      }
    }
  }

  private async sendWhatsApp() {
    const msg = `*${this.title}*\n\n${this.body}`;
    const token = localStorage.getItem('hr_token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });

    for (const phone of this.selectedPhones) {
      try {
        const res = await firstValueFrom(
          this.http.post<{ success: boolean; link: string }>(`${this.api.apiUrl}/notifications/whatsapp`, {
            phone,
            message: msg,
          }, { headers })
        );

        if (res.link) {
          window.open(res.link, '_blank');
        }
        this.whatsResults.push({ phone, ok: true });
      } catch {
        this.whatsResults.push({ phone, ok: false });
      }
    }
  }
}
