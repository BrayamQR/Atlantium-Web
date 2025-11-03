import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  NgZone,
  Output,
  ViewChild,
} from '@angular/core';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { getInicialDeNombre } from '../../../core/utils/string.util';
import { AuthService } from '../../../core/services/genericservices/auth.service';
import { Router } from '@angular/router';
import { DialogModal } from '../dialog-modal/dialog-modal';
import { UsuarioCompleto } from '../../../core/models/usuario';
import { Button } from '../../components/custom-buttons/button/button';
import { CommonModule, DatePipe } from '@angular/common';
import { environment } from '../../../../environments/environment';
import { ArchivoService } from '../../../core/services/httpservices/archivo.service';
import { VariablesService } from '../../../core/services/httpservices/variables.service';

@Component({
  selector: 'app-header',
  imports: [DialogModal, Button, DatePipe, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  logoUrl = 'assets/logo.png';
  userimg = 'assets/userdef.jpg';
  private usuarioService = inject(UsuarioService);
  private alertService = inject(AlertService);
  private authService = inject(AuthService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);
  private archivoService = inject(ArchivoService);
  private variablesService = inject(VariablesService);
  @Output() toggleSidebarEvent = new EventEmitter<void>();

  @ViewChild('DialogModalInfoPerfil') DialogModalInfoPerfil!: DialogModal;

  @ViewChild('avatar') avatar!: ElementRef;

  isDropdownOpen = false;
  usuario: UsuarioCompleto | null = null;
  rutaPortafolio?: string = '';
  varProfesional: string | number | boolean | null = null;

  async ngOnInit() {
    this.varProfesional = await this.obtenerValorVariable('varProfesional');
  }

  // ⭐ AGREGAR ESTO

  toggleMenu() {
    this.toggleSidebarEvent.emit(); // ⭐ CAMBIAR ESTO (elimina document.querySelector)
  }
  toggleDropdown() {
    const dropdown = document.querySelector('.drop-down');
    if (!dropdown) return;
    const isVisible = dropdown.classList.contains('visible');
    if (isVisible) {
      dropdown.classList.remove('opacity-100', 'visible');
      dropdown.classList.add('opacity-0', 'invisible');
      this.isDropdownOpen = false;
    } else {
      dropdown.classList.remove('opacity-0', 'invisible');
      dropdown.classList.add('opacity-100', 'visible');
      this.isDropdownOpen = true;
    }
  }

  openModalInfoPerfil() {
    this.usuario = null;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;

    this.usuarioService.get(idUsuario).subscribe((usuario) => {
      this.zone.run(() => {
        this.usuario = usuario;
        if (usuario.personaNatural && usuario.personaNatural.archivo) {
          this.rutaPortafolio =
            environment.uploadsUrl + '' + usuario.personaNatural.archivo.rutaArchivo;
        }
        this.cdr.detectChanges();
      });
    });

    if (this.DialogModalInfoPerfil) {
      this.DialogModalInfoPerfil.openModal();
    }
  }

  closeModalInfoPerfil() {
    if (this.DialogModalInfoPerfil) {
      this.DialogModalInfoPerfil.closeModal();
    }
  }

  logout() {
    this.alertService.confirm('Cerrar sesión', '¿Deseas cerrar sesión?').then((confirmed) => {
      if (confirmed) {
        this.authService.logout();
      }
    });
  }

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const avatar = this.avatar?.nativeElement;
    if (!this.isDropdownOpen) return;
    if (avatar && avatar.contains(event.target as Node)) return;
    this.toggleDropdown();
  }

  get userName(): string {
    return this.usuarioService.getNombreUsuario() ?? 'Usuario';
  }

  get userApellido(): string {
    return this.usuarioService.getApellido() ?? '';
  }

  getInicialDeNombre(nombre: string): string {
    return getInicialDeNombre(nombre);
  }

  verArchivo(rutaArchivo: string | null) {
    if (!rutaArchivo) return;
    const url = this.archivoService.getArchivoUrl(rutaArchivo);
    window.open(url, '_blank');
  }

  async obtenerValorVariable(name: string): Promise<string | number | boolean | null> {
    return new Promise((resolve) => {
      this.variablesService.findBYName(name).subscribe({
        next: (variable) => resolve(variable.valorConvertido),
        error: (err) => {
          console.error(`Error al obtener la variable ${name}:`, err);
          resolve(null);
        },
      });
    });
  }
}
