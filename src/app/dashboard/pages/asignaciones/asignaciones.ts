import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { CustomTextField } from '../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { CustomSelect } from '../../../shared/components/custom-inputs/custom-select/custom-select';
import { Etapa } from '../../../core/models/etapa';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';
import { SelectOptions } from '../../../core/interfaces/select-options';
import { Historial, TramiteCompleto, TramiteNuevo } from '../../../core/models/tramite';
import { TramiteService } from '../../../core/services/httpservices/tramite.service';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { CommonModule } from '@angular/common';
import { Pagination } from '../../../shared/globalcomponents/pagination/pagination';
import { NgxPaginationModule } from 'ngx-pagination';
import { Divider } from '../../../shared/globalcomponents/divider/divider';
import { Button } from '../../../shared/components/custom-buttons/button/button';
import { DialogModal } from '../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { ButtonFab } from '../../../shared/components/custom-buttons/button-fab/button-fab';
import { ArchivoService } from '../../../core/services/httpservices/archivo.service';
import { CustomTextareaField } from '../../../shared/components/custom-inputs/custom-textarea-field/custom-textarea-field';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputFile } from '../../../shared/components/custom-inputs/custom-input-file/custom-input-file';
import { CustomCheckbox } from '../../../shared/components/custom-inputs/custom-checkbox/custom-checkbox';
import { ComentarioNuevo } from '../../../core/models/comentario';
import { ObservacionNueva } from '../../../core/models/observacion';
import { Panel } from '../../../shared/globalcomponents/panel/panel';
import { CustomRadio } from '../../../shared/components/custom-inputs/custom-radio/custom-radio';
import { TramitePipe } from '../../../shared/pipes/tramite-pipe';
import { VariablesService } from '../../../core/services/httpservices/variables.service';
import { Variables } from '../../../core/models/variables';

@Component({
  selector: 'app-asignaciones',
  imports: [
    PageTitle,
    CustomTextField,
    CustomSelect,
    CommonModule,
    Pagination,
    NgxPaginationModule,
    Divider,
    Button,
    DialogModal,
    ButtonFab,
    CustomTextareaField,
    ReactiveFormsModule,
    CustomCheckbox,
    Panel,
    CustomInputFile,
    CustomRadio,
    TramitePipe,
  ],
  templateUrl: './asignaciones.html',
  styleUrl: './asignaciones.css',
})
export default class Asignaciones {
  private fb = inject(FormBuilder);
  private genericListService = inject(GenericListService);
  private tramiteService = inject(TramiteService);
  private usuarioService = inject(UsuarioService);
  private alertService = inject(AlertService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private archivoService = inject(ArchivoService);

  @ViewChild('DialogModalInfoTramite') DialogModalInfoTramite!: DialogModal;
  @ViewChild('DialogModalAgregarSolicitud') DialogModalAgregarSolicitud!: DialogModal;
  @ViewChild('DialogModalCambiarEtapa') DialogModalCambiarEtapa!: DialogModal;
  @ViewChild('DialogModalHistorialCambios') DialogModalHistorialCambios!: DialogModal;

  @ViewChild('TextFieldAsuntoSolicitud') TextFieldAsuntoSolicitud!: CustomTextField;
  @ViewChild('TextAreaFieldDetalleSolicitud') TextAreaFieldDetalleSolicitud!: CustomTextareaField;
  @ViewChild('InputFileSolicitud') InputFileSolicitud!: CustomInputFile;

  @ViewChild('comentarioTextarea') comentarioTextarea!: CustomTextareaField;
  @ViewChild('observacionTextarea') observacionTextarea!: CustomTextareaField;
  @ViewChild('CheckBoxResolveObs') CheckBoxResolveObs!: CustomCheckbox;
  @ViewChild('TextFieldSearchText') TextFieldSearchText!: CustomTextField;
  @ViewChild('SelectCategorias') SelectCategorias!: CustomSelect;

  filtroCategoria: number | null = null;
  FilterText: string = '';
  lstCategorias: SelectOptions[] = [];
  lstTramites: TramiteCompleto[] = [];
  tramite?: TramiteCompleto | null;
  itemsPerPage = 5;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  nowYear = new Date().getFullYear();
  comentarioTexto: string = '';
  formSolicitud: FormGroup = this.createFormSolicitud();
  observacionTexto: string = '';
  resolverObs: boolean = false;
  lstEtapa: Etapa[] = [];
  etapaSeleccionada: number | null = null;
  lstHistorial: Historial[] = [];
  idUsuario: number | null = null;

  private createFormSolicitud(): FormGroup {
    return this.fb.group({
      asuntoSolicitud: ['', [Validators.required]],
      descSolicitud: ['', [Validators.required]],
      archivos: [[]],
    });
  }

  async ngOnInit() {
    this.lstCategorias = await this.genericListService.getEtapa();
    this.listar();
    this.idUsuario = await this.usuarioService.getIdUsuario();
  }

  onFilterTextChange(value: string) {
    this.CurrentPage = 1;
    this.actualizarRangoRegistros();
    this.FilterText = value;
  }

  onEtapaChange(value: number | null) {
    this.filtroCategoria = value;
  }

  listar() {
    const idUsuarioRaw = this.usuarioService.getIdUsuario();

    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const idUsuario = idUsuarioRaw;

    this.tramiteService.listByEncargado(idUsuario).subscribe((data) => {
      this.lstTramites = data.slice();
      this.cdr.detectChanges();
      this.actualizarRangoRegistros();
    });
  }

  actualizarRangoRegistros() {
    this.inicioRegistro = (this.CurrentPage - 1) * this.itemsPerPage + 1;
  }

  onPageChange(event: number) {
    this.CurrentPage = event;
    this.actualizarRangoRegistros();
  }

  openModalInfo(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });

      if (this.DialogModalInfoTramite) {
        this.DialogModalInfoTramite?.openModal();
      }
    });
  }

  closeModalInfo() {
    if (this.DialogModalInfoTramite) {
      this.DialogModalInfoTramite.closeModal();
    }
  }

  async openModalEtapa(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });
    });

    this.lstEtapa = await this.genericListService.getEtapas();
    if (this.DialogModalCambiarEtapa) {
      this.DialogModalCambiarEtapa.openModal();
    }
    this.cdr.detectChanges();
  }

  closeModalEtapa() {
    if (this.DialogModalCambiarEtapa) {
      this.DialogModalCambiarEtapa.closeModal();
    }
  }

  verArchivo(rutaArchivo: string) {
    const url = this.archivoService.getArchivoUrl(rutaArchivo);
    window.open(url, '_blank');
  }
  getFileIcon(nombreArchivo: string): string {
    if (nombreArchivo.toLowerCase().endsWith('.pdf')) {
      return 'bi bi-file-earmark-pdf dark:text-red-400 text-red-700 text-center text-xl bg-red-400/30 rounded-full';
    } else {
      return 'bi bi-file-earmark-image dark:text-blue-400 text-blue-700 text-center text-xl dark:bg-blue-950/50 bg-[#0d4bcf]/30 rounded-full';
    }
  }

  openModalAgregarSolicitud(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });
      this.InitFormSolicitud();
      if (this.DialogModalAgregarSolicitud) {
        this.DialogModalAgregarSolicitud.openModal();
      }
    });
  }

  closeModalAgregarSolicitud() {
    if (this.DialogModalAgregarSolicitud) {
      this.DialogModalAgregarSolicitud.closeModal();
    }
  }

  openModalHistorialCambios(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });
      this.tramiteService.historialCambios(tramite.idTramite).subscribe((historial) => {
        this.zone.run(() => {
          this.lstHistorial = historial.slice();
          this.cdr.detectChanges();
        });
      });

      if (this.DialogModalHistorialCambios) {
        this.DialogModalHistorialCambios.openModal();
      }
    });
  }

  closeModalHistorialCambios() {
    if (this.DialogModalHistorialCambios) {
      this.DialogModalHistorialCambios.closeModal();
    }
  }

  InitFormSolicitud() {
    this.formSolicitud.reset();
    this.TextFieldAsuntoSolicitud?.reset();
    this.TextAreaFieldDetalleSolicitud?.reset();
    this.InputFileSolicitud?.reset();
  }

  ValidFormSolicitud() {
    this.TextFieldAsuntoSolicitud?.validate();
    this.TextAreaFieldDetalleSolicitud?.validate();
  }

  onComentarioChange(value: string) {
    this.comentarioTexto = value;
  }

  onObservacionChange(value: string) {
    this.observacionTexto = value;
  }

  onResolverChange(value: boolean) {
    this.resolverObs = value;
  }

  onFilesSolicitudChange(files: File[]) {
    this.formSolicitud.get('archivos')?.setValue(files);
    this.formSolicitud.get('archivos')?.updateValueAndValidity();
  }

  checkEtapaActual(id: number): boolean {
    return this.tramite?.etapa.idEtapa === id;
  }

  onEtapaSeleccionada(idEtapa: number) {
    this.etapaSeleccionada = idEtapa;
  }

  registrarComentario(id: number) {
    const texto = this.comentarioTexto.trim();
    if (!texto) {
      this.alertService.warning('Atención', 'Debe ingresar un comentario.');
      return;
    }

    const idUsuario = this.usuarioService.getIdUsuario();

    if (!idUsuario) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const nuevoComentario: ComentarioNuevo = {
      descComentario: texto,
      idTramite: id,
      idUsuario: idUsuario,
    };

    this.tramiteService.insertComentario(nuevoComentario).subscribe({
      next: (next) => {
        this.comentarioTextarea.reset();
        this.actualizarTramite(id);
      },
      error: (err) => {
        console.error(err);
        this.alertService.error(
          'Error',
          err.error?.message || 'No se pudo registrar el comentario.'
        );
      },
    });
  }

  registrarObservacion(id: number) {
    const texto = this.observacionTexto.trim();
    if (!texto) {
      this.alertService.warning('Atención', 'Debe ingresar una observación.');
      return;
    }
    const idUsuario = this.usuarioService.getIdUsuario();

    if (!idUsuario) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const nuevaObs: ObservacionNueva = {
      descObservacion: texto,
      idTramite: id,
      idUsuario: idUsuario,
      idEstado: this.resolverObs ? 2 : 1,
    };

    this.tramiteService.insertObservacion(nuevaObs).subscribe({
      next: (next) => {
        this.observacionTextarea.reset();
        this.CheckBoxResolveObs.reset();
        this.actualizarTramite(id);
      },
      error: (err) => {
        console.error(err);
        this.alertService.error(
          'Error',
          err.error?.message || 'No se pudo registrar la observacion.'
        );
      },
    });
  }

  onSubmitSolicitud() {
    if (this.formSolicitud.valid) {
      const idUsuarioRaw = this.usuarioService.getIdUsuario();

      if (!idUsuarioRaw) {
        this.alertService.error('Error', 'Usuario no identificado');
        return;
      }

      const idUsuario = idUsuarioRaw;

      const formData = new FormData();
      formData.append('idUsuario', idUsuario.toString());
      formData.append('idTramite', this.tramite!.idTramite.toString());
      formData.append('asuntoSolicitud', this.formSolicitud.value.asuntoSolicitud);
      formData.append('descSolicitud', this.formSolicitud.value.descSolicitud);

      const archivos: File[] = this.formSolicitud.value.archivos || [];
      archivos.forEach((file) => formData.append('archivos', file));

      this.tramiteService.registrarSolicitud(formData).subscribe({
        next: (res) => {
          this.closeModalAgregarSolicitud();
          this.actualizarTramite(this.tramite!.idTramite);
          this.alertService.success('¡Existo!', 'Solicitud registrada exitosamente');
        },
        error: (err) => {
          this.alertService.error(
            'Error',
            err.error?.message || 'No se pudo registrar la solicitud'
          );
        },
      });
    } else {
      this.ValidFormSolicitud();
      console.log('Formulario solicitud invalido');
    }
  }

  onEnviarEtapa() {
    if (!this.etapaSeleccionada) {
      return;
    }

    const idUsuario = this.usuarioService.getIdUsuario();

    if (!idUsuario) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const data: TramiteNuevo = {
      idEtapa: this.etapaSeleccionada,
      idUsuario: idUsuario,
    };

    this.tramiteService.update(this.tramite!.idTramite, data).subscribe({
      next: (res) => {
        this.closeModalEtapa();
        this.listar();
        this.alertService.success('¡Éxito!', 'Se cambió la etapa correctamente');
      },
      error: (err) => {
        this.alertService.error('Error', err.error?.message || 'No se pudo cambiar la etapa');
      },
    });
  }

  getIconoEtapa(itemId: number): string {
    const etapaActualId = this.tramite?.etapa?.idEtapa;
    const ultimaEtapaId = this.lstEtapa?.[this.lstEtapa.length - 1]?.idEtapa;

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

  puedeCambiarAEtapa(idEtapa: number): boolean {
    if (!this.tramite || !this.tramite.etapa) return false;

    const etapaActual = this.tramite.etapa.idEtapa;
    return idEtapa === etapaActual || idEtapa === etapaActual + 1;
  }

  actualizarTramite(id: number) {
    this.tramiteService.get(id).subscribe({
      next: (data) => {
        this.tramite = data;
        this.cdr.detectChanges();
      },
    });
  }

  onCleanFilters() {
    this.TextFieldSearchText.reset();
    this.SelectCategorias.reset();
  }
}
