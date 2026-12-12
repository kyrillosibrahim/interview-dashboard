import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Hologram } from '../services/api.service';

interface QuestionItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-hologram-setup',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './hologram-setup.component.html',
  styleUrls: ['./hologram-setup.component.css'],
})
export class HologramSetupComponent implements OnInit {
  // Form state
  imageFile: File | null = null;
  imagePreview: string | null = null;
  audioFile: File | null = null;
  audioPreview: string | null = null;
  questions: QuestionItem[] = [{ question: '', answer: '' }];

  // Saved holograms
  holograms: Hologram[] = [];

  // UI state
  isLoading = false;
  isSaving = false;
  error = '';
  success = '';
  deletingItem: Hologram | null = null;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadHolograms();
  }

  async loadHolograms() {
    this.isLoading = true;
    this.error = '';
    try {
      this.holograms = await this.api.getHolograms();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في تحميل المجسمات';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // ── Image handling ──
  onImageSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.imageFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.imageFile = null;
    this.imagePreview = null;
  }

  // ── Audio handling ──
  onAudioSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.audioFile = file;
    this.audioPreview = URL.createObjectURL(file);
    this.cdr.detectChanges();
  }

  removeAudio() {
    if (this.audioPreview) {
      URL.revokeObjectURL(this.audioPreview);
    }
    this.audioFile = null;
    this.audioPreview = null;
  }

  // ── Questions handling ──
  addQuestion() {
    this.questions.push({ question: '', answer: '' });
  }

  removeQuestion(index: number) {
    if (this.questions.length > 1) {
      this.questions.splice(index, 1);
    }
  }

  // ── Save ──
  get isFormValid(): boolean {
    return !!(
      this.imageFile &&
      this.audioFile &&
      this.questions.length > 0 &&
      this.questions.every(q => q.question.trim() && q.answer.trim())
    );
  }

  async saveHologram() {
    if (!this.isFormValid || this.isSaving) return;

    this.isSaving = true;
    this.error = '';
    this.success = '';

    try {
      const formData = new FormData();
      formData.append('image', this.imageFile!);
      formData.append('audio', this.audioFile!);
      formData.append('questions', JSON.stringify(this.questions));

      await this.api.createHologram(formData);
      this.success = 'تم حفظ المجسم بنجاح!';
      this.resetForm();
      await this.loadHolograms();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حفظ المجسم';
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  resetForm() {
    this.removeImage();
    this.removeAudio();
    this.questions = [{ question: '', answer: '' }];
  }

  // ── Delete ──
  openDeleteConfirm(item: Hologram) {
    this.deletingItem = item;
  }

  closeDeleteConfirm() {
    this.deletingItem = null;
  }

  async confirmDelete() {
    if (!this.deletingItem) return;
    try {
      await this.api.deleteHologram(this.deletingItem.id);
      this.closeDeleteConfirm();
      await this.loadHolograms();
    } catch (err: any) {
      this.error = err?.error?.message || 'فشل في حذف المجسم';
      this.closeDeleteConfirm();
    }
  }

  formatDate(ts: string) {
    return new Date(ts).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
