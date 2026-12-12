import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

interface CvResultItem {
  id: string;
  candidateName: string;
  phone: string;
  email: string;
  atsScore: number;
  decision: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  matchReasons: string[];
  rejectionReasons: string[];
  improvements: string[];
  summary: string;
  jobTitle: string;
  fileName: string;
  timestamp: string;
}

@Component({
  selector: 'app-cv-results',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './cv-results.component.html',
  styleUrls: ['./cv-results.component.css'],
})
export class CvResultsComponent implements OnInit {
  results: CvResultItem[] = [];
  filteredResults: CvResultItem[] = [];
  searchQuery = '';
  decisionFilter = 'all';
  isLoading = false;
  error = '';

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.load(); }

  async load() {
    this.isLoading = true;
    this.error = '';
    try {
      this.results = await this.api.getCvResults();
      this.applyFilters();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل البيانات';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  applyFilters() {
    let list = [...this.results];
    if (this.decisionFilter !== 'all') {
      list = list.filter(r => r.decision === this.decisionFilter);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(r =>
        r.candidateName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    }
    this.filteredResults = list.sort((a, b) => b.atsScore - a.atsScore);
  }

  getDecisionLabel(d: string) {
    return ({ accept: 'مقبول', reject: 'مرفوض', maybe: 'مراجعة' } as any)[d] ?? d;
  }

  getDecisionClass(d: string) {
    return ({ accept: 'dec-accept', reject: 'dec-reject', maybe: 'dec-maybe' } as any)[d] ?? '';
  }

  getScoreColor(score: number) {
    if (score >= 70) return '#16a34a';
    if (score >= 50) return '#ca8a04';
    return '#dc2626';
  }

  formatDate(ts: string) {
    return new Date(ts).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // ── Detail Modal ──
  detailItem: CvResultItem | null = null;
  detailSection: 'all' | 'match' | 'reject' | 'improve' = 'all';

  openDetail(item: CvResultItem, section: 'all' | 'match' | 'reject' | 'improve') {
    this.detailItem = item;
    this.detailSection = section;
  }

  closeDetail() {
    this.detailItem = null;
  }

  // ── Delete ──
  deletingItem: CvResultItem | null = null;

  openDeleteConfirm(item: CvResultItem) {
    this.deletingItem = item;
  }

  closeDeleteConfirm() {
    this.deletingItem = null;
  }

  async confirmDelete() {
    if (!this.deletingItem) return;
    try {
      await this.api.deleteCvResult(this.deletingItem.id);
      this.closeDeleteConfirm();
      await this.load();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حذف النتيجة';
      this.closeDeleteConfirm();
    }
  }
}
