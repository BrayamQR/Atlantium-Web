import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgxDropzoneModule } from 'ngx-dropzone';

@Component({
  selector: 'app-custom-input-file',
  imports: [NgxDropzoneModule, CommonModule],
  templateUrl: './custom-input-file.html',
  styleUrl: './custom-input-file.css',
})
export class CustomInputFile {
  @Input() multiple: boolean = true;
  @Input() Class?: any;
  @Input() name: any;
  @Output() filesChange = new EventEmitter<File[]>();
  files: File[] = [];
  errorMessage: string = '';

  private fileUrls = new Map<File, string>();

  onFilesSelected(event: any) {
    const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg'];

    if (event.rejectedFiles?.length) {
      this.errorMessage = `El archivo seleccionado no tiene un formato permitido.`;
      return;
    }

    for (let file of event.addedFiles) {
      if (!this.multiple) {
        this.reset();
      }

      if (!this.multiple && this.files.length > 0) {
        this.errorMessage = `Solo se permite subir un archivo.`;
        continue;
      }

      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      const isValidType = allowedExtensions.includes(ext);
      const isValidSize = file.size <= 10 * 1024 * 1024;
      const isDuplicate = this.files.some((f) => f.name === file.name && f.size === file.size);

      if (!isValidType) {
        this.errorMessage = `El archivo ${file.name} no tiene un formato permitido.`;
        continue;
      }

      if (!isValidSize) {
        this.errorMessage = `El archivo ${file.name} supera los 10 MB.`;
        continue;
      }

      if (isDuplicate) {
        this.errorMessage = `El archivo ${file.name} ya fue agregado.`;
        continue;
      }

      this.files.push(file);
      if (file.type.startsWith('image/')) {
        this.fileUrls.set(file, URL.createObjectURL(file));
      }
      this.errorMessage = '';
    }
    this.filesChange.emit(this.files);
  }

  removeFile(file: File) {
    const index = this.files.indexOf(file);
    if (index >= 0) {
      // Liberar URL temporal si es imagen
      if (file.type.startsWith('image/')) {
        const url = this.fileUrls.get(file);
        if (url) {
          URL.revokeObjectURL(url);
          this.fileUrls.delete(file);
        }
      }
      this.files.splice(index, 1);
    }
    this.filesChange.emit(this.files);
  }

  fileURL(file: File): string {
    if (!file.type.startsWith('image/')) return '';
    return this.fileUrls.get(file) || '';
  }

  reset() {
    this.fileUrls.forEach((url) => URL.revokeObjectURL(url));
    this.fileUrls.clear();
    this.files = [];
    this.errorMessage = '';
    this.filesChange.emit(this.files);
  }
}
