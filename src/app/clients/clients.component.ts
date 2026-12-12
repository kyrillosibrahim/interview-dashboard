import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, UserData } from '../services/api.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css'],
})
export class ClientsComponent implements OnInit {
  users: UserData[] = [];
  filteredUsers: UserData[] = [];
  searchQuery = '';
  roleFilter = 'all';
  isLoading = false;
  error = '';

  editingUser: UserData | null = null;
  editName = '';
  editEmail = '';
  editRole = 'applicant';

  viewingUser: UserData | null = null;
  deletingUser: UserData | null = null;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.loadUsers(); }

  async loadUsers() {
    this.isLoading = true;
    this.error = '';
    try {
      this.users = await this.api.getUsers();
      this.applyFilters();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل البيانات';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  applyFilters() {
    let list = [...this.users];
    if (this.roleFilter !== 'all') list = list.filter(u => u.role === this.roleFilter);
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    this.filteredUsers = list;
  }

  getRoleLabel(role: string) { return role === 'hr_manager' ? 'صاحب شركة' : 'متقدم لوظيفة'; }
  getRoleClass(role: string) { return role === 'hr_manager' ? 'role-hr' : 'role-app'; }
  formatDate(ts: string) {
    return new Date(ts).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  openView(u: UserData) { this.viewingUser = u; }
  closeView() { this.viewingUser = null; }

  openEdit(u: UserData) {
    this.editingUser = u;
    this.editName = u.name;
    this.editEmail = u.email;
    this.editRole = u.role;
  }
  closeEdit() { this.editingUser = null; }

  async saveEdit() {
    if (!this.editingUser) return;
    try {
      await this.api.updateUser(this.editingUser.id, {
        name: this.editName, email: this.editEmail,
        role: this.editRole as 'hr_manager' | 'applicant',
      });
      this.closeEdit();
      await this.loadUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحديث البيانات';
    }
  }

  openDelete(u: UserData) { this.deletingUser = u; }
  closeDelete() { this.deletingUser = null; }

  async confirmDelete() {
    if (!this.deletingUser) return;
    try {
      await this.api.deleteUser(this.deletingUser.id);
      this.closeDelete();
      await this.loadUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حذف المستخدم';
    }
  }
}
