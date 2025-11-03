import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { CustomTextField } from '../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { Divider } from '../../../shared/globalcomponents/divider/divider';
import { Button } from '../../../shared/components/custom-buttons/button/button';
import { DialogModal } from '../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { CommonModule, DatePipe } from '@angular/common';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';
import { SelectOptions } from '../../../core/interfaces/select-options';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { TramiteService } from '../../../core/services/httpservices/tramite.service';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { TramiteCompleto } from '../../../core/models/tramite';
import { Etapa } from '../../../core/models/etapa';
import { TramitePipe } from '../../../shared/pipes/tramite-pipe';
import { Pagination } from '../../../shared/globalcomponents/pagination/pagination';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-seguimiento',
  imports: [
    PageTitle,
    CustomTextField,
    Divider,
    Button,
    DialogModal,
    CommonModule,
    DatePipe,
    TramitePipe,
    Pagination,
    NgxPaginationModule,
  ],
  templateUrl: './seguimiento.html',
  styleUrl: './seguimiento.css',
})
export default class Seguimiento {
  private genericListService = inject(GenericListService);
  private usuarioService = inject(UsuarioService);
  private tramiteService = inject(TramiteService);
  private alertService = inject(AlertService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  tramiteSeleccionado?: TramiteCompleto | null;
  lstEtapas: Etapa[] = [];
  lstTramites: TramiteCompleto[] = [];
  itemsPerPage = 5;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  FilterText: string = '';

  async ngOnInit() {
    this.lstEtapas = await this.genericListService.getEtapas();
    this.listar();
  }

  @ViewChild('DialogModalInfoSeguimiento') DialogModalInfoSeguimiento!: DialogModal;

  async openModal(id: number) {
    this.tramiteSeleccionado = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramiteSeleccionado = tramite;
        this.cdr.detectChanges();
      });
      if (this.DialogModalInfoSeguimiento) {
        this.DialogModalInfoSeguimiento.openModal();
      }
    });
  }

  closeModal() {
    if (this.DialogModalInfoSeguimiento) {
      this.DialogModalInfoSeguimiento.closeModal();
    }
  }

  listar() {
    const idUsuarioRaw = this.usuarioService.getIdUsuario();

    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const idUsuario = idUsuarioRaw;

    this.tramiteService.list(idUsuario).subscribe((data) => {
      this.lstTramites = data.slice();
      this.cdr.detectChanges();
      this.actualizarRangoRegistros();
    });
  }

  actualizarRangoRegistros() {
    this.inicioRegistro = (this.CurrentPage - 1) * this.itemsPerPage + 1;
  }

  getUltimoEncargado(tramiteId: number): { nombre: string; fecha: Date | null } {
    const tramite = this.lstTramites.find((t) => t.idTramite === tramiteId);

    if (!tramite || !tramite.seguimiento || tramite.seguimiento.length === 0) {
      return { nombre: 'Sin registros', fecha: null };
    }

    const segsOrdenados = [...tramite.seguimiento].sort(
      (a, b) => new Date(b.fechaRegistro).getTime() - new Date(a.fechaRegistro).getTime()
    );
    const ultimo = segsOrdenados[0];

    const encargado = tramite.seguimiento?.find(
      (e) => e.usuario.idUsuario === ultimo.usuario.idUsuario
    );

    const nombre = encargado?.usuario?.personaNatural
      ? `${encargado.usuario.personaNatural.nomPersona} ${encargado.usuario.personaNatural.apePersona}`
      : encargado?.usuario?.personaJuridica?.razonSocial || 'Desconocido';
    return { nombre, fecha: new Date(ultimo.fechaRegistro) };
  }

  getTiempoTranscurrido(fecha: Date | null): string {
    if (!fecha) return '—';

    const ahora = new Date();
    const diffMs = ahora.getTime() - fecha.getTime();

    const horas = Math.floor(diffMs / (1000 * 60 * 60));
    const dias = Math.floor(horas / 24);
    const semanas = Math.floor(dias / 7);
    const meses = Math.floor(dias / 30);

    if (horas < 24) return `hace ${horas} hora${horas !== 1 ? 's' : ''}`;
    if (dias < 7) return `hace ${dias} día${dias !== 1 ? 's' : ''}`;
    if (semanas < 4) return `hace ${semanas} semana${semanas !== 1 ? 's' : ''}`;
    return `hace ${meses} mes${meses !== 1 ? 'es' : ''}`;
  }
  getPorcentajeAvance(idEtapa: number): string {
    if (!this.lstEtapas || this.lstEtapas.length === 0) return '0%';

    const totalEtapas = this.lstEtapas.length;
    const indice = this.lstEtapas.findIndex((e) => e.idEtapa === idEtapa) + 1;

    const porcentaje = (indice / totalEtapas) * 100;
    return Math.min(porcentaje, 100) + '%';
  }

  onFilterTextChange(value: string) {
    this.CurrentPage = 1;
    this.actualizarRangoRegistros();
    this.FilterText = value;
  }

  onPageChange(event: number) {
    this.CurrentPage = event;
    this.actualizarRangoRegistros();
  }

  getIconoEtapa(itemId: number): string {
    const etapaActualId = this.tramiteSeleccionado?.etapa?.idEtapa;
    const ultimaEtapaId = this.lstEtapas?.[this.lstEtapas.length - 1]?.idEtapa;

    if (!etapaActualId) return 'bi bi-circle text-neutral-700 dark:text-neutral-400';

    if (itemId < etapaActualId) {
      return 'bi bi-check-circle-fill text-green-500 dark:text-green-500';
    } else if (itemId === etapaActualId && itemId === ultimaEtapaId) {
      return 'bi bi-trophy-fill text-yellow-500 dark:text-yellow-400';
    } else if (itemId === etapaActualId && itemId !== ultimaEtapaId) {
      return 'bi bi-clock-history text-blue-400 animate-pulse';
    }

    return 'bi bi-circle text-neutral-700 dark:text-neutral-400';
  }
}
