import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, HologramEvaluation } from '../services/api.service';

@Component({
  selector: 'app-hologram-evaluations',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './hologram-evaluations.component.html',
  styleUrls: ['./hologram-evaluations.component.css'],
})
export class HologramEvaluationsComponent implements OnInit {
  evaluations: HologramEvaluation[] = [];
  filteredEvaluations: HologramEvaluation[] = [];
  searchQuery = '';
  isLoading = false;
  error = '';

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.load(); }

  async load() {
    this.isLoading = true;
    this.error = '';
    try {
      this.evaluations = await this.api.getHologramEvaluations();
      this.applyFilters();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل التقييمات';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  applyFilters() {
    let list = [...this.evaluations];
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(e =>
        e.candidateName.toLowerCase().includes(q) ||
        e.candidateEmail.toLowerCase().includes(q) ||
        e.candidatePhone.includes(q)
      );
    }
    this.filteredEvaluations = list.sort((a, b) =>
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  }

  getScoreColor(score: number): string {
    if (score >= 70) return '#16a34a';
    if (score >= 50) return '#ca8a04';
    return '#dc2626';
  }

  getScoreLabel(score: number): string {
    if (score >= 70) return 'ممتاز';
    if (score >= 50) return 'متوسط';
    return 'ضعيف';
  }

  getScoreClass(score: number): string {
    if (score >= 70) return 'score-high';
    if (score >= 50) return 'score-mid';
    return 'score-low';
  }

  formatDate(ts: string): string {
    return new Date(ts).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  // ── Detail Modal ──
  detailItem: HologramEvaluation | null = null;

  openDetail(item: HologramEvaluation) {
    this.detailItem = item;
  }

  closeDetail() {
    this.detailItem = null;
  }

  // ── Delete ──
  deletingItem: HologramEvaluation | null = null;

  openDeleteConfirm(item: HologramEvaluation) {
    this.deletingItem = item;
  }

  closeDeleteConfirm() {
    this.deletingItem = null;
  }

  async confirmDelete() {
    if (!this.deletingItem) return;
    try {
      await this.api.deleteHologramEvaluation(this.deletingItem.id);
      this.closeDeleteConfirm();
      await this.load();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حذف التقييم';
      this.closeDeleteConfirm();
    }
  }
}
