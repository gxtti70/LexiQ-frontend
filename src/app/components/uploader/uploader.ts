import {
  Component,
  HostListener,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-uploader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './uploader.html',
})
export class UploaderComponent {
  private readonly api = inject(ApiService);

  isDragging = signal(false);
  selectedFile = signal<File | null>(null);
  isUploading = signal(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  canUpload = computed(
    () => !!this.selectedFile() && !this.isUploading()
  );

  @HostListener('window:dragover', ['$event'])
  onWindowDragOver(event: DragEvent) {
    event.preventDefault();
  }

  @HostListener('window:drop', ['$event'])
  onWindowDrop(event: DragEvent) {
    event.preventDefault();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.setFile(file);
    }
  }

  onFileInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file) {
      this.setFile(file);
    }
  }

  private setFile(file: File) {
    this.selectedFile.set(file);
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  upload() {
    const file = this.selectedFile();
    if (!file || this.isUploading()) return;

    this.isUploading.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.api.uploadDocument(file).subscribe({
      next: () => {
        this.isUploading.set(false);
        this.successMessage.set(
          'Documento subido y procesado correctamente.'
        );
      },
      error: (err) => {
        this.isUploading.set(false);
        console.error(err);
        this.errorMessage.set(
          'Ocurrió un error al subir el documento. Inténtalo de nuevo.'
        );
      },
    });
  }
}