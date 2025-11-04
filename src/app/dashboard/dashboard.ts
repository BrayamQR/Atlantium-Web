import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  inject,
  ViewChild,
} from '@angular/core';
import { Header } from '../shared/globalcomponents/header/header';
import { Sidebar } from '../shared/globalcomponents/sidebar/sidebar';
import { Router, RouterModule } from '@angular/router';
import { SocketService } from '../core/services/genericservices/socket.service';
import { UsuarioService } from '../core/services/httpservices/usuario.service';
import { CommonModule } from '@angular/common';
import { Button } from '../shared/components/custom-buttons/button/button';

@Component({
  selector: 'app-dashboard',
  imports: [Header, Sidebar, RouterModule, CommonModule, Button],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export default class Dashboard {
  private socketService = inject(SocketService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  supportModalOpen = false;
  animate = false;

  @ViewChild('btnSupport') btnSupport!: ElementRef;

  ngOnInit(): void {
    this.socketService.connect();

    const idUsuario = this.usuarioService.getIdUsuario();
    if (idUsuario) {
      this.socketService.registerUser(idUsuario);
    }
  }
  ngAfterViewInit() {
    this.triggerAnimation();
  }

  triggerAnimation() {
    this.animate = false;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.animate = true;
      this.cdr.detectChanges();
    }, 0);
  }

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const btnSupport = this.btnSupport?.nativeElement;
    if (!this.supportModalOpen) return;
    if (btnSupport && btnSupport.contains(event.target as Node)) return;
    this.supportModalOpen = !this.supportModalOpen;
  }

  goToChatConUsuario(idUsuario: number) {
    this.router.navigate(['/dashboard/chat'], {
      queryParams: { idUsuario: idUsuario },
    });
  }
}
