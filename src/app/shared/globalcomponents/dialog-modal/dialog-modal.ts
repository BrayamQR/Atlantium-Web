import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, ViewChild } from '@angular/core';

@Component({
  selector: 'app-dialog-modal',
  imports: [CommonModule],
  templateUrl: './dialog-modal.html',
  styleUrl: './dialog-modal.css',
})
export class DialogModal {
  @Input() TitleModal?: any;
  @Input() Size?: any;
  @Input() Descripcion?: any;
  @Input() Icon?: any;

  @ViewChild('modalOverlay') modalOverlay!: ElementRef<HTMLDivElement>;
  @ViewChild('modalContent') modalContent!: ElementRef<HTMLDivElement>;

  openModal() {
    const modal_overlay = this.modalOverlay.nativeElement;
    const modal = this.modalContent.nativeElement;
    if (modal_overlay) {
      document.body.style.overflow = 'hidden';

      setTimeout(() => {
        modal?.classList.remove('opacity-0');
        modal?.classList.remove('-translate-y-full');
      }, 100);
      modal_overlay.classList.remove('hidden');
      this.fadeIn(modal_overlay);
    }
  }

  closeModal() {
    const modal_overlay = this.modalOverlay.nativeElement;
    const modal = this.modalContent.nativeElement;
    if (modal_overlay) {
      modal?.classList.add('-translate-y-full');
      setTimeout(() => {
        modal?.classList.add('opacity-0');
      }, 100);
      setTimeout(() => {
        modal_overlay.classList.add('hidden');
        document.body.style.overflow = '';
      }, 300);
      this.fadeOut(modal_overlay);
    }
  }

  private fadeOut(el: HTMLElement): void {
    let opacity = 1;
    el.style.display = 'flex';

    const fade = () => {
      opacity -= 0.1;
      if (opacity <= 0) {
        setTimeout(() => (el.style.display = 'none'), 300);
      } else {
        setTimeout(() => (el.style.opacity = opacity.toString()), 300);
        requestAnimationFrame(fade);
      }
    };

    fade();
  }

  private fadeIn(el: HTMLElement, display: string = 'flex'): void {
    let opacity = 0;
    el.style.display = display;
    el.style.opacity = '0';

    const fade = () => {
      opacity += 0.1;
      if (opacity >= 1) {
        el.style.opacity = '1';
      } else {
        el.style.opacity = opacity.toString();
        requestAnimationFrame(fade);
      }
    };

    fade();
  }
}
