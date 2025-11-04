import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  inject,
  NgZone,
  ViewChild,
} from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { CustomTextField } from '../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { CommonModule } from '@angular/common';
import { ButtonFab } from '../../../shared/components/custom-buttons/button-fab/button-fab';
import { UsuarioCompleto } from '../../../core/models/usuario';
import { ChatCompleto, Mensaje } from '../../../core/models/chat';
import { ChatService } from '../../../core/services/httpservices/chat.service';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { UsuarioPipe } from '../../../shared/pipes/usuario-pipe';
import { SocketService } from '../../../core/services/genericservices/socket.service';
import { FormsModule } from '@angular/forms';
import { ArchivoService } from '../../../core/services/httpservices/archivo.service';
import { getInicialDeNombre } from '../../../core/utils/string.util';
import { ActivatedRoute } from '@angular/router';
import { Button } from '../../../shared/components/custom-buttons/button/button';
import { DialogModal } from '../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { VariablesService } from '../../../core/services/httpservices/variables.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-chat',
  imports: [
    PageTitle,
    CustomTextField,
    CommonModule,
    ButtonFab,
    UsuarioPipe,
    FormsModule,
    Button,
    DialogModal,
  ],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export default class Chat {
  private chatService = inject(ChatService);
  private usuarioService = inject(UsuarioService);
  private alertService = inject(AlertService);
  private cdr = inject(ChangeDetectorRef);
  private socketService = inject(SocketService);
  private zone = inject(NgZone);
  public archivoService = inject(ArchivoService);
  private route = inject(ActivatedRoute);
  private variablesService = inject(VariablesService);

  @ViewChild('chatContainer') chatContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('archivoInput') archivoInput!: ElementRef<HTMLInputElement>;
  @ViewChild('mensajeInput') mensajeInput!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('TextFieldSearchChats') TextFieldSearchChats!: CustomTextField;

  @ViewChild('DialogModalInfoUsuario') DialogModalInfoUsuario!: DialogModal;

  showOptions: boolean = false;
  FilterText: string = '';
  mostrarLista = true;
  esMovil = false;
  archivosAdjuntos: File[] = [];
  mensajeTexto: string = '';
  dragging: boolean = false;
  idUsuario?: number;
  totalNoLeidos: number = 0;
  usuario?: UsuarioCompleto | null;
  varProfesional: string | number | boolean | null = null;
  usuarios: UsuarioCompleto[] = [];
  conversaciones: ChatCompleto[] = [];
  chatSeleccionado: ChatCompleto | null = null;
  lstUsuariosFiltrados: UsuarioCompleto[] = [];
  loading: boolean = false;

  ngOnInit(): void {
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    this.idUsuario = idUsuarioRaw;

    this.route.queryParams.subscribe((params) => {
      const idDestino = Number(params['idUsuario']);
      if (idDestino && !isNaN(idDestino)) {
        this.usuarioService.list().subscribe((usuarios) => {
          const usuarioDestino = usuarios.find((u) => u.idUsuario === idDestino);
          if (usuarioDestino) {
            this.abrirChatConUsuario(usuarioDestino);
          }
        });
      }
    });

    this.socketService.on('nuevo_mensaje', (data: ChatCompleto) => {
      if (!data || !data.mensaje) return;
      this.actualizarConversacion(data);
    });

    this.socketService.on('nuevo_mensaje_general', (data: ChatCompleto) => {
      if (!data || !data.mensaje) return;
      this.actualizarConversacion(data);
    });

    this.socketService.on(
      'usuario_escribiendo',
      (data: { idUsuario: number; escribiendo: boolean }) => {
        if (!this.chatSeleccionado) return;
        const otro = this.chatSeleccionado.participante.find(
          (p) => p.usuario.idUsuario !== this.idUsuario
        );
        if (otro && otro.usuario.idUsuario === data.idUsuario) {
          this.chatSeleccionado.escribiendo = data.escribiendo;
          this.cdr.detectChanges();
        }
      }
    );

    this.socketService.onlineUsers$.subscribe((online) => {
      this.conversaciones.forEach((chat) => {
        chat.participante.forEach((p) => {
          p.online = online[p.usuario.idUsuario] || false;
        });
      });

      if (this.chatSeleccionado) {
        this.chatSeleccionado.participante.forEach((p) => {
          p.online = online[p.usuario.idUsuario] || false;
        });
      }

      this.cdr.detectChanges();
    });

    this.verificarPantalla();

    this.listar();
    this.listarUsuarios();
  }

  listar() {
    if (!this.idUsuario) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    this.chatService.list(this.idUsuario).subscribe((data) => {
      this.conversaciones = data.slice();
      this.cantidadMensajesNoLeidosByChat();
      this.cantidadTotalMensajesNoLeidos();
      this.cdr.detectChanges();
    });
  }

  listarUsuarios() {
    this.usuarioService.list().subscribe((data) => {
      this.usuarios = data.slice();
      const usuariosFiltrados = data.filter((u) => u.idUsuario !== this.idUsuario);
      this.lstUsuariosFiltrados = usuariosFiltrados.slice();
      this.cdr.detectChanges();
    });
  }

  ngAfterViewInit(): void {
    this.scrollAlFinal();
  }

  scrollAlFinal() {
    if (this.chatContainer) {
      this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.verificarPantalla();
  }

  verificarPantalla() {
    this.esMovil = window.innerWidth < 1024;
    if (!this.esMovil) {
      this.mostrarLista = true;
    }
  }
  getNombreOtroParticipante(chat: ChatCompleto): string {
    if (!this.idUsuario) return '';
    const otro = chat.participante.find((p) => p.usuario.idUsuario !== this.idUsuario);
    if (!otro) return 'Sin nombre';
    if (otro.usuario.personaNatural) {
      return otro.usuario.personaNatural.nomPersona + ' ' + otro.usuario.personaNatural.apePersona;
    } else if (otro.usuario.personaJuridica) {
      return otro.usuario.personaJuridica.razonSocial;
    }
    return 'Sin nombre';
  }

  getIdOtroParticipante(chat: ChatCompleto): number {
    if (!this.idUsuario) return 0;

    const otro = chat.participante.find((p) => p.usuario.idUsuario !== this.idUsuario);

    if (!otro) return 0;

    return otro.usuario.idUsuario;
  }

  getInicialOtroParticipante(chat: ChatCompleto): string {
    if (!this.idUsuario) return '';
    const otro = chat.participante.find((p) => p.usuario.idUsuario !== this.idUsuario);
    if (!otro) return '';
    if (otro.usuario.personaNatural) {
      return this.getInicialDeNombre(otro.usuario.personaNatural.nomPersona);
    } else if (otro.usuario.personaJuridica) {
      return this.getInicialDeNombre(otro.usuario.personaJuridica.razonSocial);
    }
    return '';
  }

  getInicialDeNombre(nombre: string): string {
    return getInicialDeNombre(nombre);
  }

  getUltimoMensaje(chat: ChatCompleto): string {
    if (!chat.mensaje || chat.mensaje.length === 0) return '';

    // Obtener el último mensaje por fecha
    const ultimo = chat.mensaje.reduce((prev, curr) => {
      return new Date(curr.fechaHora) > new Date(prev.fechaHora) ? curr : prev;
    }, chat.mensaje[0]);

    // Prioridad: mostrar mensaje si existe
    if (ultimo.mensaje && ultimo.mensaje.trim().length > 0) {
      return ultimo.mensaje;
    }

    // Si no hay mensaje pero hay archivos
    if (ultimo.archivo && ultimo.archivo.length > 0) {
      return '📎Archivo adjunto';
    }

    return '';
  }

  getFechaUltimoMensaje(chat: ChatCompleto): string {
    if (!chat.mensaje || chat.mensaje.length === 0) return '';

    const ultimo = chat.mensaje.reduce((prev, curr) => {
      return new Date(curr.fechaHora) > new Date(prev.fechaHora) ? curr : prev;
    }, chat.mensaje[0]);

    const fecha = new Date(ultimo.fechaHora);
    const ahora = new Date();
    const diffMs = ahora.getTime() - fecha.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Ahora';
    if (diffMin < 60) return `${diffMin} min`;
    if (diffHour < 24) return `${diffHour} hora${diffHour > 1 ? 's' : ''}`;
    if (diffDay <= 7) return `${diffDay} día${diffDay > 1 ? 's' : ''}`;

    const day = fecha.getDate().toString().padStart(2, '0');
    const month = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const year = fecha.getFullYear().toString().slice(-2);

    return `${day}/${month}/${year}`;
  }

  seleccionarChat(id: number) {
    this.chatSeleccionado = null;
    this.loading = true;
    this.chatService
      .get(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (chat: ChatCompleto) => {
          this.chatSeleccionado = chat;
          if (this.chatSeleccionado?.idChat) {
            this.socketService.emit('join_chat', { idChat: this.chatSeleccionado.idChat });
          }
          if (this.idUsuario) {
            this.marcarMensajesComoLeidos(this.chatSeleccionado.idChat);
          }
          if (this.esMovil) this.mostrarLista = false;
          this.cdr.detectChanges();
          setTimeout(() => this.scrollAlFinal(), 0);
        },
        error: (err) => {
          this.alertService.error('Error', 'No se pudo obtener el chat');
          console.error(err);
        },
      });
  }

  crearNuevoChatConUsuario(usuario: UsuarioCompleto) {
    if (!this.idUsuario) return;

    const usuarioActual = this.usuarios.find((u) => u.idUsuario === this.idUsuario);
    if (!usuarioActual) return;

    const nuevoChat: ChatCompleto = {
      idChat: 0,
      participante: [
        { idParticipante: 0, usuario: usuarioActual, vigenciaParticipante: true },
        { idParticipante: 0, usuario: usuario, vigenciaParticipante: true },
      ],
      mensaje: [],
      fechaCreacion: new Date(),
      vigenciaChat: true,
    };

    this.chatSeleccionado = nuevoChat;

    if (this.esMovil) this.mostrarLista = false;
    this.cdr.detectChanges();
    setTimeout(() => this.scrollAlFinal(), 0);
  }

  abrirChatConUsuario(usuario: UsuarioCompleto) {
    if (!this.idUsuario) return;
    this.loading = true;
    this.chatService
      .getByParticipantes(this.idUsuario, usuario.idUsuario)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (chat: ChatCompleto | null) => {
          if (chat && chat.idChat && chat.idChat > 0) {
            this.seleccionarChat(chat.idChat);
            this.TextFieldSearchChats?.reset();
            this.showOptions = false;
          } else {
            this.crearNuevoChatConUsuario(usuario);
            this.TextFieldSearchChats.reset();
            this.showOptions = false;
          }
        },
        error: (err) => {
          console.error(err);
          this.crearNuevoChatConUsuario(usuario);
          this.TextFieldSearchChats?.reset();
          this.showOptions = false;
        },
      });
  }

  volverALista() {
    this.chatSeleccionado = null;
    if (this.esMovil) this.mostrarLista = true;
  }

  enviarMensaje() {
    if (!this.chatSeleccionado || !this.idUsuario) return;
    if (!this.mensajeTexto.trim() && this.archivosAdjuntos.length === 0) return;

    const receptor = this.chatSeleccionado.participante.find(
      (p) => p.usuario.idUsuario !== this.idUsuario
    );
    if (!receptor) return;

    const formData = new FormData();
    formData.append('idEmisor', this.idUsuario.toString());
    formData.append('idReceptor', receptor.usuario.idUsuario.toString());
    if (this.mensajeTexto.trim()) formData.append('mensaje', this.mensajeTexto);

    this.archivosAdjuntos.forEach((archivo) => {
      formData.append('archivos', archivo, archivo.name);
    });

    this.chatService.sendMessage(formData).subscribe({
      next: (chatReal) => {
        this.mensajeTexto = '';
        this.archivosAdjuntos = [];
        if (this.chatSeleccionado && this.chatSeleccionado.idChat === 0) {
          this.chatSeleccionado = chatReal;
          const index = this.conversaciones.findIndex((c) => c.idChat === 0);
          if (index !== -1) {
            this.conversaciones[index] = chatReal;
          } else {
            this.conversaciones.unshift(chatReal);
          }
          this.socketService.emit('join_chat', { idChat: chatReal.idChat });
        } else {
          const chatExistente = this.conversaciones.find((c) => c.idChat === chatReal.idChat);
          if (chatExistente) {
            const mensajesNuevos = chatReal.mensaje.filter(
              (m) => !chatExistente.mensaje.some((existing) => existing.idMensaje === m.idMensaje)
            );
            chatExistente.mensaje.push(...mensajesNuevos);
          }
        }

        this.cdr.detectChanges();
        setTimeout(() => this.scrollAlFinal(), 0);
      },
      error: (err) => {
        console.error('❌ Error al enviar mensaje:', err);
        this.alertService.error('Error', 'No se pudo enviar el mensaje');
      },
    });
  }

  abrirSelectorArchivos() {
    this.archivoInput.nativeElement.click();
  }

  archivoSeleccionado(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const files = Array.from(input.files);
      files.forEach((f) => {
        const exists = this.archivosAdjuntos.some((a) => a.name === f.name && a.size === f.size);
        if (!exists) this.archivosAdjuntos.push(f);
      });
      input.value = '';
    }
  }
  autoExpand(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = '10px';
    const newHeight = Math.max(textarea.scrollHeight, 40);
    textarea.style.height = newHeight + 'px';
    if (this.chatSeleccionado && this.idUsuario) {
      const escribiendo = this.mensajeTexto.trim().length > 0;
      this.socketService.emit('usuario_escribiendo', {
        idChat: this.chatSeleccionado.idChat,
        idUsuario: this.idUsuario,
        escribiendo,
      });
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.dragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging = false;

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const files = Array.from(event.dataTransfer.files);
      files.forEach((f) => {
        const exists = this.archivosAdjuntos.some((a) => a.name === f.name && a.size === f.size);
        if (!exists) this.archivosAdjuntos.push(f);
      });
      event.dataTransfer.clearData();
    }
  }

  onFilterTextChange(value: string) {
    this.FilterText = value;
    this.showOptions = this.FilterText.trim().length > 0;
  }

  esNuevoDia(msg: Mensaje, index: number, chat: ChatCompleto): boolean {
    if (!msg || !msg.fechaHora) return false;
    if (index === 0) return true;
    const prev = chat?.mensaje?.[index - 1];
    if (!prev || !prev.fechaHora) return true;
    const msgDate = new Date(msg.fechaHora).toDateString();
    const prevDate = new Date(prev.fechaHora).toDateString();
    return msgDate !== prevDate;
  }

  getTextoSeparador(msg: Mensaje): string {
    if (!msg || !msg.fechaHora) return '';
    const fecha = new Date(msg.fechaHora);
    const hoy = new Date();
    const ayer = new Date();
    ayer.setDate(hoy.getDate() - 1);

    if (fecha.toDateString() === hoy.toDateString()) return 'Hoy';
    if (fecha.toDateString() === ayer.toDateString()) return 'Ayer';

    const year = fecha.getFullYear() % 100;
    return `${fecha.getDate()}/${fecha.getMonth() + 1}/${year}`;
  }

  formatearFechaHora(msg: Mensaje): string {
    if (!msg || !msg.fechaHora) return '';
    const fechaMsg = new Date(msg.fechaHora);
    const hoy = new Date();
    const ayer = new Date();
    ayer.setDate(hoy.getDate() - 1);
    const anteayer = new Date();
    anteayer.setDate(hoy.getDate() - 2);

    const mismoDia = fechaMsg.toDateString() === hoy.toDateString();
    const esAyer = fechaMsg.toDateString() === ayer.toDateString();
    const esAnteayer = fechaMsg.toDateString() === anteayer.toDateString();
    const mismoAnio = fechaMsg.getFullYear() === hoy.getFullYear();

    let horas = fechaMsg.getHours();
    const minutos = fechaMsg.getMinutes().toString().padStart(2, '0');
    const ampm = horas >= 12 ? 'p.m.' : 'a.m.';
    horas = horas % 12;
    horas = horas ? horas : 12;

    const hora12 = `${horas}:${minutos} ${ampm}`;

    const day = fechaMsg.getDate().toString().padStart(2, '0');
    const month = (fechaMsg.getMonth() + 1).toString().padStart(2, '0');
    const year = fechaMsg.getFullYear().toString().slice(-2);

    if (mismoDia) {
      return hora12;
    } else if (esAyer) {
      return `Ayer ${hora12}`;
    } else if (esAnteayer) {
      return `${day}/${month}`;
    } else if (mismoAnio) {
      return `${day}/${month}`;
    } else {
      return `${day}/${month}/${year}`;
    }
  }

  getOnlineOtroParticipante(): boolean {
    if (!this.chatSeleccionado || !this.idUsuario) return false;
    const otro = this.chatSeleccionado.participante.find(
      (p) => p.usuario.idUsuario !== this.idUsuario
    );
    return otro?.online ?? false;
  }

  private actualizarConversacion(data: ChatCompleto) {
    if (this.chatSeleccionado && data.idChat === this.chatSeleccionado.idChat) {
      const mensajesNuevos = data.mensaje.filter(
        (m) =>
          !this.chatSeleccionado!.mensaje.some((existing) => existing.idMensaje === m.idMensaje)
      );
      if (mensajesNuevos.length) {
        this.zone.run(() => {
          this.chatSeleccionado!.mensaje.push(...mensajesNuevos);
          setTimeout(() => this.scrollAlFinal(), 50);
        });
      }
    }

    let chatExistente = this.conversaciones.find((c) => c.idChat === data.idChat);
    if (chatExistente) {
      const mensajesNuevos = data.mensaje.filter(
        (m) => !chatExistente!.mensaje.some((existing) => existing.idMensaje === m.idMensaje)
      );
      if (mensajesNuevos.length) chatExistente.mensaje.push(...mensajesNuevos);
    } else {
      const nuevoChat: ChatCompleto = {
        idChat: data.idChat,
        participante: data.participante || [],
        mensaje: [...data.mensaje],
        fechaCreacion: new Date(),
        vigenciaChat: true,
      };
      this.conversaciones.unshift(nuevoChat);
    }
    this.cantidadMensajesNoLeidosByChat();
    this.cantidadTotalMensajesNoLeidos();
    this.cdr.detectChanges();
  }

  cantidadMensajesNoLeidosByChat() {
    if (!this.idUsuario) return;

    this.conversaciones.forEach((chat) => {
      this.chatService.getMensajesNoLeidosPorChat(chat.idChat, this.idUsuario!).subscribe({
        next: (res) => {
          chat.noLeidos = res.noLeidos;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error al obtener mensajes no leídos', err),
      });
    });
  }

  cantidadTotalMensajesNoLeidos() {
    if (!this.idUsuario) return;
    this.chatService.getTotalMensajesNoLeidos(this.idUsuario!).subscribe({
      next: (res) => {
        this.totalNoLeidos = res.noLeidos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al obtener total de mensajes no leídos', err),
    });
  }

  marcarMensajesComoLeidos(idChat: number) {
    this.chatService.marcarMensajesComoLeidos(idChat, this.idUsuario!).subscribe({
      next: () => {
        this.cantidadMensajesNoLeidosByChat();
        this.cantidadTotalMensajesNoLeidos();
      },
      error: (err) => console.error('Error al marcar mensajes como leídos', err),
    });
  }

  verArchivo(rutaArchivo: string) {
    const url = this.archivoService.getArchivoUrl(rutaArchivo);
    window.open(url, '_blank');
  }

  async openModalInfo(id: number) {
    this.usuario = null;
    this.varProfesional = await this.obtenerValorVariable('varProfesional');
    await this.usuarioService.get(id).subscribe((usuario) => {
      this.zone.run(() => {
        this.usuario = usuario;
        this.cdr.detectChanges();
      });
    });
    if (this.DialogModalInfoUsuario) {
      this.DialogModalInfoUsuario.openModal();
    }
  }

  closeModalInfo() {
    if (this.DialogModalInfoUsuario) {
      this.DialogModalInfoUsuario.closeModal();
    }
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
