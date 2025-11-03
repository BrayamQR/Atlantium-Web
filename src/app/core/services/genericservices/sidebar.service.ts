import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  private _isOpen = signal(false);
  public isOpen = this._isOpen.asReadonly();

  toggle() {
    this._isOpen.update((v) => !v);
  }

  close() {
    this._isOpen.set(false);
  }

  open() {
    this._isOpen.set(true);
  }
}
