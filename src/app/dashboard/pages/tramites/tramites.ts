import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { Button } from '../../../shared/components/custom-buttons/button/button';
import { DialogModal } from '../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { CustomTextField } from '../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { CustomTextareaField } from '../../../shared/components/custom-inputs/custom-textarea-field/custom-textarea-field';
import { CustomInputFile } from '../../../shared/components/custom-inputs/custom-input-file/custom-input-file';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { TramiteService } from '../../../core/services/httpservices/tramite.service';
import { CustomSelect } from '../../../shared/components/custom-inputs/custom-select/custom-select';
import { Historial, TramiteCompleto, TramiteNuevo } from '../../../core/models/tramite';
import { Pagination } from '../../../shared/globalcomponents/pagination/pagination';
import { NgxPaginationModule } from 'ngx-pagination';
import { CommonModule, DatePipe } from '@angular/common';
import { Divider } from '../../../shared/globalcomponents/divider/divider';
import { ArchivoService } from '../../../core/services/httpservices/archivo.service';
import { ButtonFab } from '../../../shared/components/custom-buttons/button-fab/button-fab';
import { CustomCheckbox } from '../../../shared/components/custom-inputs/custom-checkbox/custom-checkbox';
import { SelectOptions } from '../../../core/interfaces/select-options';
import { UsuarioCompleto } from '../../../core/models/usuario';
import { UsuarioPipe } from '../../../shared/pipes/usuario-pipe';
import { EncargadoNuevo } from '../../../core/models/encargado';
import { Panel } from '../../../shared/globalcomponents/panel/panel';
import { ComentarioNuevo } from '../../../core/models/comentario';
import { ObservacionNueva } from '../../../core/models/observacion';
import { CustomNumericField } from '../../../shared/components/custom-inputs/custom-numeric-field/custom-numeric-field';
import { Etapa } from '../../../core/models/etapa';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';
import { CustomRadio } from '../../../shared/components/custom-inputs/custom-radio/custom-radio';
import { TramitePipe } from '../../../shared/pipes/tramite-pipe';
import { VariablesService } from '../../../core/services/httpservices/variables.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-tramites',
  imports: [
    PageTitle,
    Button,
    DialogModal,
    CustomTextField,
    CustomTextareaField,
    CustomInputFile,
    ReactiveFormsModule,
    CustomSelect,
    Pagination,
    NgxPaginationModule,
    DatePipe,
    Divider,
    ButtonFab,
    CustomCheckbox,
    UsuarioPipe,
    CommonModule,
    Panel,
    CustomNumericField,
    CustomRadio,
    TramitePipe,
  ],
  templateUrl: './tramites.html',
  styleUrl: './tramites.css',
})
export default class Tramites {
  private fb = inject(FormBuilder);
  private alertService = inject(AlertService);
  private usuarioService = inject(UsuarioService);
  private tramiteService = inject(TramiteService);
  private genericListService = inject(GenericListService);
  public archivoService = inject(ArchivoService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private variablesService = inject(VariablesService);
  private router = inject(Router);
  comentarios: { texto: string }[] = [];

  nowYear = new Date().getFullYear();

  form: FormGroup = this.createForm();
  formPago: FormGroup = this.createFormPago();
  formSolicitud: FormGroup = this.createFormSolicitud();
  loading: boolean = false;

  private createForm(): FormGroup {
    return this.fb.group({
      tipoTramite: ['', [Validators.required]],
      descTramite: ['', [Validators.required]],
      descComentario: [''],
      archivos: [[]],
    });
  }

  private createFormPago(): FormGroup {
    return this.fb.group({
      id: [''],
      montoPago: ['', [Validators.required]],
      descPago: ['', [Validators.minLength(20)]],
    });
  }

  private createFormSolicitud(): FormGroup {
    return this.fb.group({
      asuntoSolicitud: ['', [Validators.required]],
      descSolicitud: ['', [Validators.required]],
      archivos: [[]],
    });
  }

  @ViewChild('DialogModalNuevoTramite') DialogModalNuevoTramite!: DialogModal;
  @ViewChild('TextFieldTipoTramite') TextFieldTipoTramite!: CustomTextField;
  @ViewChild('TextAreaFieldDescripcion') TextAreaFieldDescripcion!: CustomTextareaField;
  @ViewChild('TextAreaFieldComentario') TextAreaFieldComentario!: CustomTextareaField;
  @ViewChild('InputFileTramite') InputFileTramite!: CustomInputFile;
  @ViewChild('DialogModalInfoTramite') DialogModalInfoTramite!: DialogModal;
  @ViewChild('DialogModalAsignarResponsable')
  DialogModalAsignarResponsable!: DialogModal;
  @ViewChild('SelectCategorias') SelectCategorias!: CustomSelect;
  @ViewChild('comentarioTextarea') comentarioTextarea!: CustomTextareaField;
  @ViewChild('observacionTextarea') observacionTextarea!: CustomTextareaField;
  @ViewChild('CheckBoxResolveObs') CheckBoxResolveObs!: CustomCheckbox;
  @ViewChild('DialogModalAsignarPago') DialogModalAsignarPago!: DialogModal;
  @ViewChild('DialogModalCambiarEtapa') DialogModalCambiarEtapa!: DialogModal;
  @ViewChild('NumericFieldMontoPago') NumericFieldMontoPago!: CustomNumericField;
  @ViewChild('TextAreaJustificacionPago') TextAreaJustificacionPago!: CustomTextareaField;
  @ViewChild('DialogModalAgregarSolicitud') DialogModalAgregarSolicitud!: DialogModal;
  @ViewChild('TextFieldAsuntoSolicitud') TextFieldAsuntoSolicitud!: CustomTextField;
  @ViewChild('TextAreaFieldDetalleSolicitud') TextAreaFieldDetalleSolicitud!: CustomTextareaField;
  @ViewChild('InputFileSolicitud') InputFileSolicitud!: CustomInputFile;
  @ViewChild('DialogModalHistorialCambios') DialogModalHistorialCambios!: DialogModal;
  @ViewChild('TextFieldSearchText') TextFieldSearchText!: CustomTextField;

  @ViewChild('DialogModalInfoUsuario') DialogModalInfoUsuario!: DialogModal;

  lstTramites: TramiteCompleto[] = [];
  itemsPerPage = 5;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  tramite?: TramiteCompleto | null;
  lstCategorias: SelectOptions[] = [];
  filtroCategoria: number | null = null;
  FilterText: string = '';
  lstProfecional: UsuarioCompleto[] = [];
  FilterProfesional: string = '';
  lstEncargadosSeleccionados: EncargadoNuevo[] = [];
  encargadosChecked = new Set<number>();
  etapaSeleccionada: number | null = null;
  comentarioTexto: string = '';
  observacionTexto: string = '';
  resolverObs: boolean = false;
  lstEtapa: Etapa[] = [];
  lstHistorial: Historial[] = [];
  idUsuario: number | null = null;
  idPefil: number | null = null;
  varAdministrador: string | number | boolean | null = null;
  usuario?: UsuarioCompleto | null;
  varProfesional: string | number | boolean | null = null;

  async ngOnInit() {
    this.lstCategorias = await this.genericListService.getEtapa();
    this.listar();
    this.varAdministrador = await this.obtenerValorVariable('varAdministrador');
    this.idUsuario = await this.usuarioService.getIdUsuario();
    this.idPefil = await this.usuarioService.getPerfilId();
  }
  ngAfterViewInit() {
    this.SelectCategorias.reset();
  }

  async openModal() {
    this.InitForm();
    if (this.DialogModalNuevoTramite) {
      this.DialogModalNuevoTramite.openModal();
    }
  }

  openModalInfo(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
      });

      if (this.DialogModalInfoTramite) {
        this.DialogModalInfoTramite?.openModal();
      }
      this.cdr.detectChanges();
    });
  }

  openModalAsignar(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });

      this.lstEncargadosSeleccionados = (this.tramite?.encargado ?? []).map(
        (enc) =>
          ({
            idTramite: enc.idTramite,
            idUsuario: enc.usuario.idUsuario,
          } as EncargadoNuevo)
      );

      this.loadProfesionales();
      if (this.DialogModalAsignarResponsable) {
        this.DialogModalAsignarResponsable?.openModal();
      }
    });
  }

  openModalPago(id: number) {
    this.tramite = null;
    this.tramiteService.get(id).subscribe((tramite) => {
      this.zone.run(() => {
        this.tramite = tramite;
        this.cdr.detectChanges();
      });
      if (tramite.pago) {
        this.formPago.patchValue({
          id: tramite.pago.idPago,
          montoPago: tramite.pago.montoPago,
          descPago: tramite.pago.descPago,
        });
        this.ValidFormPago();
      } else {
        this.InitFormPago();
      }
      if (this.DialogModalAsignarPago) {
        this.DialogModalAsignarPago.openModal();
      }
    });
  }

  async openModalEtapa(id: number) {
    try {
      this.tramite = null;
      this.lstEtapa = await this.genericListService.getEtapas();

      this.tramiteService.get(id).subscribe((tramite) => {
        this.zone.run(() => {
          this.tramite = tramite;
          this.cdr.detectChanges();

          // 🔹 Ahora que ya tenemos el trámite, abrimos el modal
          if (this.DialogModalCambiarEtapa) {
            this.DialogModalCambiarEtapa.openModal();
          }
        });
      });
    } catch (error) {
      console.error('❌ Error en openModalEtapa:', error);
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

  async openModalInfoUsuario(id: number) {
    this.usuario = null;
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

  closeModal() {
    if (this.DialogModalNuevoTramite) {
      this.DialogModalNuevoTramite.closeModal();
    }
  }

  closeModalInfo() {
    if (this.DialogModalInfoTramite) {
      this.DialogModalInfoTramite.closeModal();
    }
  }

  closeModalInfoUsuario() {
    if (this.DialogModalInfoUsuario) {
      this.DialogModalInfoUsuario.closeModal();
    }
  }

  closeModalAsignar() {
    if (this.DialogModalAsignarResponsable) {
      this.DialogModalAsignarResponsable.closeModal();
    }
  }

  closeModalPago() {
    if (this.DialogModalAsignarPago) {
      this.DialogModalAsignarPago.closeModal();
    }
  }
  closeModalEtapa() {
    if (this.DialogModalCambiarEtapa) {
      this.DialogModalCambiarEtapa.closeModal();
    }
  }

  closeModalAgregarSolicitud() {
    if (this.DialogModalAgregarSolicitud) {
      this.DialogModalAgregarSolicitud.closeModal();
    }
  }

  closeModalHistorialCambios() {
    if (this.DialogModalHistorialCambios) {
      this.DialogModalHistorialCambios.closeModal();
    }
  }

  ValidForm() {
    this.TextFieldTipoTramite.validate();
    this.TextAreaFieldDescripcion.validate();
    this.TextAreaFieldComentario.validate();
  }

  ValidFormPago() {
    this.NumericFieldMontoPago?.validate();
    this.TextAreaJustificacionPago?.validate();
  }
  ValidFormSolicitud() {
    this.TextFieldAsuntoSolicitud?.validate();
    this.TextAreaFieldDetalleSolicitud?.validate();
  }

  InitForm() {
    this.form.reset();
    this.comentarios = [];
    this.TextFieldTipoTramite.reset();
    this.TextAreaFieldDescripcion.reset();
    this.TextAreaFieldComentario.reset();
    this.InputFileTramite.reset();
  }

  InitFormPago() {
    this.formPago.reset();
    this.NumericFieldMontoPago?.reset();
    this.TextAreaJustificacionPago?.reset();
  }

  InitFormSolicitud() {
    this.formSolicitud.reset();
    this.TextFieldAsuntoSolicitud?.reset();
    this.TextAreaFieldDetalleSolicitud?.reset();
    this.InputFileSolicitud?.reset();
  }

  onFilesChange(files: File[]) {
    this.form.get('archivos')?.setValue(files);
    this.form.get('archivos')?.updateValueAndValidity();
  }

  onFilesSolicitudChange(files: File[]) {
    this.formSolicitud.get('archivos')?.setValue(files);
    this.formSolicitud.get('archivos')?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.form.valid) {
      const idUsuarioRaw = this.usuarioService.getIdUsuario();

      if (!idUsuarioRaw) {
        this.alertService.error('Error', 'Usuario no identificado');
        return;
      }

      const idUsuario = idUsuarioRaw;

      const formData = new FormData();
      formData.append('tipoTramite', this.form.value.tipoTramite);
      formData.append('descTramite', this.form.value.descTramite);
      formData.append('idUsuario', idUsuario.toString());

      if (this.comentarios.length > 0) {
        formData.append('comentarios', JSON.stringify(this.comentarios.map((c) => c.texto)));
      }
      const archivos: File[] = this.form.value.archivos || [];
      archivos.forEach((file) => formData.append('archivos', file));

      this.loading = true;
      this.tramiteService
        .register(formData)
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (res) => {
            this.closeModal();
            this.listar();
            this.alertService.success('¡Existo!', 'Trámite registrado exitosamente');
          },
          error: (err) => {
            this.alertService.error(
              'Error',
              err.error?.message || 'No se pudo registrar el usuario'
            );
          },
        });
    } else {
      this.ValidForm();
      console.log('Formulario invalido');
    }
  }

  onSubmitPago() {
    const idUsuario = this.usuarioService.getIdUsuario();
    if (this.formPago.valid) {
      const id = this.formPago.value.id;

      const data = {
        idTramite: this.tramite!.idTramite,
        idUsuario: idUsuario!,
        montoPago: this.formPago.value.montoPago,
        descPago: this.formPago.value.descPago.trim() ?? '',
      };

      this.loading = true;

      if (id) {
        this.tramiteService
          .updatePago(id, data)
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.closeModalPago();
              this.alertService.success('¡Éxito!', 'Pago modificado correctamente');
              this.cdr.detectChanges();
            },
            error: (err) => {
              console.error('Error completo backend:', err);
              this.alertService.error(
                'Error',
                err.error?.message || 'No se pudo modificar el pago'
              );
            },
          });
      } else {
        this.tramiteService
          .registerPago(data)
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.closeModalPago();
              this.alertService.success('¡Éxito!', 'Pago asignado correctamente');
              this.cdr.detectChanges();
            },
            error: (err) => {
              console.error('Error completo backend:', err);
              this.alertService.error('Error', err.error?.message || 'No se pudo asignar el pago');
            },
          });
      }
    } else {
      this.ValidFormPago();
      console.log('formulario pago invalido');
    }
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
      this.loading = true;
      this.tramiteService
        .registrarSolicitud(formData)
        .pipe(
          finalize(() => {
            this.cdr.detectChanges();
          })
        )
        .subscribe({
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
  onPageChange(event: number) {
    this.CurrentPage = event;
    this.actualizarRangoRegistros();
  }

  getFileIcon(nombreArchivo: string): string {
    if (nombreArchivo.toLowerCase().endsWith('.pdf')) {
      return 'bi bi-file-earmark-pdf dark:text-red-400 text-red-700 text-center text-xl bg-red-400/30 rounded-full';
    } else {
      return 'bi bi-file-earmark-image dark:text-blue-400 text-blue-700 text-center text-xl dark:bg-blue-950/50 bg-[#0d4bcf]/30 rounded-full';
    }
  }

  verArchivo(rutaArchivo: string | null) {
    if (!rutaArchivo) return;
    const url = this.archivoService.getArchivoUrl(rutaArchivo);
    window.open(url, '_blank');
  }

  onFilterTextChange(value: string) {
    this.CurrentPage = 1;
    this.actualizarRangoRegistros();
    this.FilterText = value;
  }

  onEtapaChange(value: number | null) {
    this.filtroCategoria = value;
  }

  loadProfesionales() {
    this.usuarioService.usuariosByPerfil(2).subscribe((data) => {
      this.lstProfecional = data.slice();
      this.cdr.detectChanges();
    });
  }

  checkUsuarioEncargado(id: number): boolean {
    return this.tramite?.encargado?.some((enc) => enc.usuario.idUsuario === id) ?? false;
  }

  checkEtapaActual(id: number): boolean {
    return this.tramite?.etapa.idEtapa === id;
  }

  onFilterProfesionalChange(value: string) {
    this.FilterProfesional = value;
  }

  onProfesionalToggle(idUsuario: number, checked: boolean) {
    idUsuario = Number(idUsuario);

    if (checked) {
      const exists = this.lstEncargadosSeleccionados.some((e) => e.idUsuario === idUsuario);
      if (!exists) {
        this.lstEncargadosSeleccionados.push({ idUsuario } as EncargadoNuevo);
      }
      this.encargadosChecked.add(idUsuario);
    } else {
      const idx = this.lstEncargadosSeleccionados.findIndex((e) => e.idUsuario === idUsuario);
      if (idx !== -1) {
        this.lstEncargadosSeleccionados.splice(idx, 1);
      }
      this.encargadosChecked.delete(idUsuario);
    }

    this.cdr.detectChanges();
  }

  asignarEncargados() {
    if (!this.tramite) return;

    const originalSet = new Set<number>(
      (this.tramite.encargado ?? []).map((e) => e.usuario.idUsuario)
    );

    const currentSet = new Set<number>(this.lstEncargadosSeleccionados.map((e) => e.idUsuario));

    const cambios: EncargadoNuevo[] = [];

    for (const id of currentSet) {
      if (!originalSet.has(id)) {
        cambios.push({
          idTramite: this.tramite.idTramite,
          idUsuario: id,
          vigenciaEncargado: true,
        } as EncargadoNuevo);
      }
    }

    for (const id of originalSet) {
      if (!currentSet.has(id)) {
        cambios.push({
          idTramite: this.tramite.idTramite,
          idUsuario: id,
          vigenciaEncargado: false,
        } as EncargadoNuevo);
      }
    }
    this.loading = true;
    this.alertService
      .confirm('¿Estás seguro?', 'Se asignaran los profesionales.')
      .then((result) => {
        if (!result) return;
        this.tramiteService
          .insertEncargado(cambios)
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.alertService.success('¡Éxito!', 'Asignaciones modificadas exitosamente.');
              this.closeModalAsignar();
            },
            error: (err) => {
              this.alertService.error(
                '¡Error!',
                err.error?.message || 'No se pudieron asignar los profesionales.'
              );
            },
          });
      });
  }
  agregarComentario() {
    const rawTexto = this.form.get('descComentario')?.value;
    const texto = rawTexto?.replace(/^\s*\n*/, '').trim();
    if (!texto) return;

    this.comentarios.push({ texto });
    this.TextAreaFieldComentario.reset();
  }

  eliminarComentario(index: number) {
    this.comentarios.splice(index, 1);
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
    this.loading = true;
    this.tramiteService
      .insertComentario(nuevoComentario)
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        })
      )
      .subscribe({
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
    this.loading = true;
    this.tramiteService
      .insertObservacion(nuevaObs)
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        })
      )
      .subscribe({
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

  onCleanFilters() {
    this.TextFieldSearchText.reset();
    this.SelectCategorias.reset();
  }

  actualizarTramite(id: number) {
    this.tramiteService
      .get(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.tramite = data;
          this.cdr.detectChanges();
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

  onEtapaSeleccionada(idEtapa: number) {
    this.etapaSeleccionada = idEtapa;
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

    this.loading = true;

    this.tramiteService
      .update(this.tramite!.idTramite, data)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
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

  goToChatConUsuario(idUsuario: number) {
    this.router.navigate(['/dashboard/chat'], {
      queryParams: { idUsuario: idUsuario },
    });
  }

  onDeleteFile(idFile: number, id: number) {
    this.alertService
      .confirm('¿Estás seguro?', 'El registro será eliminado definitivamente')
      .then((result) => {
        if (!result) return;
        this.archivoService.delete(idFile).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'El Archivo se eliminó correctamente');
            this.actualizarTramite(id);
            this.listar();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo eliminar el archivo.'
            );
          },
        });
      });
  }

  onDelete(id: number) {
    this.alertService
      .confirm('¿Estás seguro?', 'El registro será eliminado definitivamente')
      .then((result) => {
        if (!result) return;
        this.tramiteService.delete(id).subscribe({
          next: () => {
            this.alertService.success('¡Éxito!', 'El tramite se eliminó correctamente');
            this.listar();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo eliminar el tramite.'
            );
          },
        });
      });
  }
}
