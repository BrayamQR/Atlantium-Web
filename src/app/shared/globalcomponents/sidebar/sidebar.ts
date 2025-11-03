import { Component, ElementRef, HostListener, inject } from '@angular/core';

import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  private genericListService = inject(GenericListService);
  private usuarioService = inject(UsuarioService);
  private elementRef = inject(ElementRef);

  public menuItems = this.genericListService.getCleanedChildRoutes();
  public userDefUrl = 'assets/userdef.jpg';
  private justOpened = false;
  public isSidebarOpen = false;

  get userName(): string {
    return this.usuarioService.getNombreUsuario() ?? 'Usuario';
  }

  get perfilName(): string {
    return this.usuarioService.getNombrePerfil() ?? 'Perfil';
  }

  // Abrir/Cerrar menú
  toggleMenu() {
    this.isSidebarOpen = !this.isSidebarOpen;

    // ⭐ AGREGAR ESTO
    if (this.isSidebarOpen) {
      this.justOpened = true;
      setTimeout(() => {
        this.justOpened = false;
      }, 100);
    }
  }

  closeMenu() {
    this.isSidebarOpen = false;
    this.justOpened = false; // ⭐ AGREGAR ESTO
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (window.innerWidth >= 1024) return;
    if (!this.isSidebarOpen) return;
    if (this.justOpened) return; // ⭐ AGREGAR ESTO

    const clickedInside = this.elementRef.nativeElement.contains(event.target);

    if (!clickedInside) {
      this.closeMenu();
    }
  }
}
