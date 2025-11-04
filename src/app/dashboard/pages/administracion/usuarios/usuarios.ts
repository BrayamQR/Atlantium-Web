import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { CustomTextField } from '../../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { Button } from '../../../../shared/components/custom-buttons/button/button';
import { UsuarioService } from '../../../../core/services/httpservices/usuario.service';
import { UsuarioCompleto } from '../../../../core/models/usuario';
import { NgxPaginationModule } from 'ngx-pagination';
import { CommonModule, DatePipe } from '@angular/common';
import { Divider } from '../../../../shared/globalcomponents/divider/divider';
import { Pagination } from '../../../../shared/globalcomponents/pagination/pagination';
import { DialogModal } from '../../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { CustomSelect } from '../../../../shared/components/custom-inputs/custom-select/custom-select';
import { CustomInputFile } from '../../../../shared/components/custom-inputs/custom-input-file/custom-input-file';
import { CustomDatePicker } from '../../../../shared/components/custom-inputs/custom-date-picker/custom-date-picker';
import { Panel } from '../../../../shared/globalcomponents/panel/panel';
import { SelectOptions } from '../../../../core/interfaces/select-options';
import { GenericListService } from '../../../../core/services/genericservices/generic-list.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AlertService } from '../../../../core/services/genericservices/alert.service';
import { ButtonFab } from '../../../../shared/components/custom-buttons/button-fab/button-fab';
import { UsuarioPipe } from '../../../../shared/pipes/usuario-pipe';
import { CustomAutocomplete } from '../../../../shared/components/custom-inputs/custom-autocomplete/custom-autocomplete';
import { VariablesService } from '../../../../core/services/httpservices/variables.service';
import { ArchivoService } from '../../../../core/services/httpservices/archivo.service';
import { getInicialDeNombre } from '../../../../core/utils/string.util';
import { PatternsUtil } from '../../../../core/utils/patterns.util';
import { finalize } from 'rxjs';
import { ExternalApisService } from '../../../../core/services/genericservices/external-apis.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CustomTextField,
    Button,
    NgxPaginationModule,
    DatePipe,
    Divider,
    Pagination,
    DialogModal,
    CustomSelect,
    CustomInputFile,
    CustomDatePicker,
    Panel,
    ReactiveFormsModule,
    CustomAutocomplete,
    ButtonFab,
    UsuarioPipe,
    CommonModule,
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export default class Usuarios {
  private usuarioService = inject(UsuarioService);
  private genericListService = inject(GenericListService);
  private alertService = inject(AlertService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private zone = inject(NgZone);
  private variablesService = inject(VariablesService);
  private archivoService = inject(ArchivoService);
  private externalApisServices = inject(ExternalApisService);

  lstUsuarios: UsuarioCompleto[] = [];
  itemsPerPage = 6;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  lstTipoPersona: SelectOptions[] = [];
  form: FormGroup = this.createForm();
  tipoPersona: number | null = null;
  lstPerfil: SelectOptions[] = [];
  lstTipoSociedad: SelectOptions[] = [];
  lstUbigeo: SelectOptions[] = [];
  isEditing: boolean = false;
  usuario?: UsuarioCompleto | null;
  formEdit?: number = 0;
  FilterText: string = '';
  idUsuario: number | null = null;
  varCliente: string | number | boolean | null = null;
  varProfesional: string | number | boolean | null = null;
  isProfesional: boolean = false;
  patternsUtil = PatternsUtil;
  loading: boolean = false;
  docIdentidadIngresado: string = '';
  rucIngresado: string = '';

  // Datos de acceso
  @ViewChild('DialogModalFormUsuario') DialogModalFormUsuario!: DialogModal;
  @ViewChild('DialogModalInfoUsuario') DialogModalInfoUsuario!: DialogModal;
  @ViewChild('SelectTipoPersona') SelectTipoPersona!: CustomSelect;
  @ViewChild('TextFieldEmailUsuario') TextFieldEmailUsuario!: CustomTextField;
  @ViewChild('TextFieldPasswordUsuario') TextFieldPasswordUsuario!: CustomTextField;
  @ViewChild('TextFieldConfirmPasswordUsuario') TextFieldConfirmPasswordUsuario!: CustomTextField;
  @ViewChild('SelectPerfil') SelectPerfil!: CustomSelect;

  // Tipo Persona Natural - Datos Personales
  @ViewChild('TextFieldDNIPersona') TextFieldDNIPersona!: CustomTextField;
  @ViewChild('TextFieldRUCPersona') TextFieldRUCPersona!: CustomTextField;
  @ViewChild('TextFieldNomPersona') TextFieldNomPersona!: CustomTextField;
  @ViewChild('TextFieldApePersona') TextFieldApePersona!: CustomTextField;
  @ViewChild('DatePickerFechaNacimiento') DatePickerFechaNacimiento!: CustomDatePicker;
  @ViewChild('TextFieldDirPersona') TextFieldDirPersona!: CustomTextField;
  @ViewChild('TextFieldTelFijoPersona') TextFieldTelFijoPersona!: CustomTextField;
  @ViewChild('TextFieldCelPersona') TextFieldCelPersona!: CustomTextField;

  //Tipo Persona Natural - Datos Profesionales
  @ViewChild('TextFieldCipPersona') TextFieldCipPersona!: CustomTextField;
  @ViewChild('TextFieldEspecialidadPersona') TextFieldEspecialidadPersona!: CustomTextField;
  @ViewChild('InputFilePersona') InputFilePersona!: CustomInputFile;

  // Tipo Persona Juridica - Datos Empresa
  @ViewChild('TextFieldRUCEmpresa') TextFieldRUCEmpresa!: CustomTextField;
  @ViewChild('TextFieldRazonSocialEmpresa') TextFieldRazonSocialEmpresa!: CustomTextField;
  @ViewChild('TextFieldNomComercialEmpresa') TextFieldNomComercialEmpresa!: CustomTextField;
  @ViewChild('SelectTipoSociedad') SelectTipoSociedad!: CustomSelect;
  @ViewChild('TextFieldNroContactoEmpresa') TextFieldNroContactoEmpresa!: CustomTextField;
  @ViewChild('TextFieldDirFiscalEmpresa') TextFieldDirFiscalEmpresa!: CustomTextField;
  @ViewChild('TextFieldWebEmpresa') TextFieldWebEmpresa!: CustomTextField;

  // Tipo Persona Juridica - Datos Representante Legal
  @ViewChild('TextFieldDNIRepresentante') TextFieldDNIRepresentante!: CustomTextField;
  @ViewChild('TextFieldNomRepresentante') TextFieldNomRepresentante!: CustomTextField;
  @ViewChild('TextFieldApeRepresentante') TextFieldApeRepresentante!: CustomTextField;
  @ViewChild('TextFieldTelContactoRepresentante')
  TextFieldTelContactoRepresentante!: CustomTextField;
  @ViewChild('TextFieldEmailRepresentante') TextFieldEmailRepresentante!: CustomTextField;
  @ViewChild('TextFieldCargoRepresentante') TextFieldCargoRepresentante!: CustomTextField;
  @ViewChild('AutocompleteDistritoPersona') AutocompleteDistritoPersona!: CustomAutocomplete;
  @ViewChild('AutocompleteDistritoEmpresa') AutocompleteDistritoEmpresa!: CustomAutocomplete;

  async ngOnInit() {
    this.idUsuario = this.usuarioService.getIdUsuario();
    this.varCliente = await this.obtenerValorVariable('varCliente');
    this.varProfesional = await this.obtenerValorVariable('varProfesional');
    this.listar();
  }

  private createForm(): FormGroup {
    return this.fb.group(
      {
        //Datos de acceso
        id: [''],
        idTipoPersona: ['', [Validators.required]],
        emailUsuario: ['', [Validators.required, Validators.email]],
        passwordUsuario: ['', [Validators.required]],
        confirmPasswordUsuario: ['', [Validators.required]],
        idPerfil: ['', [Validators.required]],
        //Datos personales
        docIdentidad: ['', [Validators.required, Validators.minLength(8)]],
        rucPersonaNatural: ['', [Validators.minLength(11)]],
        nomPersona: ['', [Validators.required]],
        apePersona: ['', [Validators.required]],
        fechaNacimiento: ['', [Validators.required]],
        telPersona: ['', [Validators.minLength(6)]],
        celPersona: ['', [Validators.required, Validators.minLength(9)]],
        dirPersona: ['', [Validators.required]],
        distritoPersona: ['', [Validators.required]],
        //Datos profecionales
        cipProfesional: ['', [Validators.required]],
        espeProfesional: ['', [Validators.required]],
        portafolio: [[]],
        //Datos de la empresa
        rucPersonaJuridica: ['', [Validators.required, Validators.minLength(11)]],
        razonSocial: ['', [Validators.required]],
        nomComercio: [''],
        idTipoSociedad: ['', [Validators.required]],
        telContacto: ['', [Validators.minLength(6)]],
        dirLegal: ['', [Validators.required]],
        distritoEmpresa: ['', [Validators.required]],
        webEmpresarial: [''],
        //Datos del representante legal
        docIdentidadRep: ['', [Validators.required, Validators.minLength(8)]],
        nomRepresentante: ['', [Validators.required]],
        apeRepresentante: ['', [Validators.required]],
        celContacto: ['', [Validators.minLength(9)]],
        emailRepresentante: ['', [Validators.email]],
        cargoRepresentante: ['', [Validators.required]],
      },
      { validators: this.wrapPasswordValidator }
    );
  }

  listar() {
    this.usuarioService.list().subscribe((data) => {
      this.lstUsuarios = data.slice();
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

  async openModal() {
    this.lstTipoPersona = this.genericListService.getTipoCliente();
    this.lstPerfil = await this.genericListService.getPerfil();
    this.lstTipoSociedad = await this.genericListService.getTipoSociedad();
    await this.loadUbigeo();
    this.InitForm();

    this.form.reset();

    if (this.DialogModalFormUsuario) {
      this.DialogModalFormUsuario.openModal();
    }
    this.cdr.detectChanges();
  }

  async openModalInfo(id: number) {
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
    if (this.DialogModalFormUsuario) {
      this.DialogModalFormUsuario.closeModal();
    }
  }

  closeModalInfo() {
    if (this.DialogModalInfoUsuario) {
      this.DialogModalInfoUsuario.closeModal();
    }
  }

  loadGenericList() {
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

  onSelectTipoPersona(value: number | null) {
    this.tipoPersona = value;
    this.ajustarFormulario(this.tipoPersona);
  }
  onSelectPerfil(value: number | null) {
    if (this.varProfesional == value) {
      this.isProfesional = true;
    } else {
      this.isProfesional = false;
    }
    this.ajustarFormulario(this.tipoPersona);
  }

  InitForm() {
    this.form.reset();
    this.tipoPersona = null;
    this.SelectTipoPersona.reset();
    this.TextFieldEmailUsuario.reset();
    this.TextFieldPasswordUsuario.reset();
    this.TextFieldConfirmPasswordUsuario.reset();
    this.SelectPerfil.reset();
    this.TextFieldDNIPersona.reset();
    this.TextFieldRUCPersona.reset();
    this.TextFieldNomPersona.reset();
    this.TextFieldApePersona.reset();
    this.DatePickerFechaNacimiento.reset();
    this.TextFieldDirPersona.reset();
    this.TextFieldTelFijoPersona.reset();
    this.TextFieldCelPersona.reset();
    this.TextFieldCipPersona.reset();
    this.TextFieldEspecialidadPersona.reset();
    this.InputFilePersona.reset();
    this.TextFieldRUCEmpresa.reset();
    this.TextFieldRazonSocialEmpresa.reset();
    this.TextFieldNomComercialEmpresa.reset();
    this.SelectTipoSociedad.reset();
    this.TextFieldNroContactoEmpresa.reset();
    this.TextFieldDirFiscalEmpresa.reset();
    this.TextFieldWebEmpresa.reset();
    this.TextFieldDNIRepresentante.reset();
    this.TextFieldNomRepresentante.reset();
    this.TextFieldApeRepresentante.reset();
    this.TextFieldTelContactoRepresentante.reset();
    this.TextFieldEmailRepresentante.reset();
    this.TextFieldCargoRepresentante.reset();
    this.AutocompleteDistritoEmpresa.reset();
    this.AutocompleteDistritoPersona.reset();
  }

  ValidForm() {
    this.SelectTipoPersona.validate();
    this.TextFieldEmailUsuario.validate();
    this.TextFieldPasswordUsuario.validate();
    this.TextFieldConfirmPasswordUsuario.validate();
    this.SelectPerfil.validate();
    this.TextFieldDNIPersona.validate();
    this.TextFieldRUCPersona.validate();
    this.TextFieldNomPersona.validate();
    this.TextFieldApePersona.validate();
    this.DatePickerFechaNacimiento.validate();
    this.TextFieldDirPersona.validate();
    this.TextFieldTelFijoPersona.validate();
    this.TextFieldCelPersona.validate();
    this.TextFieldCipPersona.validate();
    this.TextFieldEspecialidadPersona.validate();
    this.TextFieldRUCEmpresa.validate();
    this.TextFieldRazonSocialEmpresa.validate();
    this.TextFieldNomComercialEmpresa.validate();
    this.SelectTipoSociedad.validate();
    this.TextFieldNroContactoEmpresa.validate();
    this.TextFieldDirFiscalEmpresa.validate();
    this.TextFieldWebEmpresa.validate();
    this.TextFieldDNIRepresentante.validate();
    this.TextFieldNomRepresentante.validate();
    this.TextFieldApeRepresentante.validate();
    this.TextFieldTelContactoRepresentante.validate();
    this.TextFieldEmailRepresentante.validate();
    this.TextFieldCargoRepresentante.validate();
    this.AutocompleteDistritoEmpresa.validate();
    this.AutocompleteDistritoPersona.validate();
  }

  onSubmit() {
    if (!this.form.valid) {
      this.ValidForm();
      console.log('Formulario invalido', this.form.value);
      Object.keys(this.form.controls).forEach((key) => {
        const control = this.form.get(key);
        if (control && control.invalid) {
          console.log(`Campo inválido: ${key}`, control.errors);
        }
      });
      return;
    }
    this.loading = true;
    const formData = new FormData();

    // Campos comunes
    formData.append('idTipoPersona', this.form.value.idTipoPersona?.toString() || '');
    formData.append('emailUsuario', this.form.value.emailUsuario || '');
    formData.append('passwordUsuario', this.form.value.passwordUsuario || '');
    formData.append('idPerfil', this.form.value.idPerfil?.toString() || '');

    if (this.tipoPersona == 1) {
      // Persona Natural
      formData.append('docIdentidad', this.form.value.docIdentidad || '');
      formData.append('rucPersonaNatural', this.form.value.rucPersonaNatural || '');
      formData.append('nomPersona', this.form.value.nomPersona || '');
      formData.append('apePersona', this.form.value.apePersona || '');
      formData.append('fechaNacimiento', this.form.value.fechaNacimiento || ''); // formato YYYY-MM-DD
      formData.append('telPersona', this.form.value.telPersona || '');
      formData.append('celPersona', this.form.value.celPersona || '');
      formData.append('dirPersona', this.form.value.dirPersona || '');
      formData.append('idDistrito', this.form.value.distritoPersona?.toString() || '');
      formData.append('cipProfesional', this.form.value.cipProfesional || '');
      formData.append('espeProfesional', this.form.value.espeProfesional || '');

      // Solo un archivo
      const portafolioArray: File[] = this.form.value.portafolio;
      if (portafolioArray && portafolioArray.length > 0) {
        formData.append('portafolio', portafolioArray[0]);
      }
    } else {
      // Persona Jurídica
      formData.append('rucPersonaJuridica', this.form.value.rucPersonaJuridica || '');
      formData.append('razonSocial', this.form.value.razonSocial || '');
      formData.append('nomComercio', this.form.value.nomComercio || '');
      formData.append('idTipoSociedad', this.form.value.idTipoSociedad?.toString() || '');
      formData.append('telContacto', this.form.value.telContacto || '');
      formData.append('dirLegal', this.form.value.dirLegal || '');
      formData.append('idDistrito', this.form.value.distritoEmpresa?.toString() || '');
      formData.append('webEmpresarial', this.form.value.webEmpresarial || '');
      formData.append('docIdentidad', this.form.value.docIdentidadRep || '');
      formData.append('nomRepresentante', this.form.value.nomRepresentante || '');
      formData.append('apeRepresentante', this.form.value.apeRepresentante || '');
      formData.append('celContacto', this.form.value.celContacto || '');
      formData.append('emailRepresentante', this.form.value.emailRepresentante || '');
      formData.append('cargoRepresentante', this.form.value.cargoRepresentante || '');
    }

    this.usuarioService
      .crearUsuario(formData)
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
          this.alertService.success('¡Exito!', 'Usuario registrado exitosamente');
        },
        error: (err) => {
          console.log('Errores de validación del backend:', err.error);
          const mensajes = (err.error?.errors as { campo: string; mensaje: string }[])
            .map((e) => `${e.campo}: ${e.mensaje}`)
            .join('\n');
          this.alertService.error('Error', mensajes || 'No se pudo registrar el usuario');
        },
      });
  }

  private wrapPasswordValidator(control: FormGroup) {
    const passwordCtrl = control.get('passwordUsuario');
    const confirmCtrl = control.get('confirmPasswordUsuario');

    if (!passwordCtrl || !confirmCtrl) return null;

    const password = passwordCtrl.value;
    const confirmPassword = confirmCtrl.value;

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  passwordMatchValidator = (): boolean => {
    const password = this.form.get('passwordUsuario')?.value;
    const confirmPassword = this.form.get('confirmPasswordUsuario')?.value;
    return password === confirmPassword;
  };

  private ajustarFormulario(id: number | null): void {
    const naturalFields = [
      'docIdentidad',
      'rucPersonaNatural',
      'nomPersona',
      'apePersona',
      'fechaNacimiento',
      'telPersona',
      'celPersona',
      'dirPersona',
      'distritoPersona',
    ];

    const juridicaFields = [
      'rucPersonaJuridica',
      'razonSocial',
      'nomComercio',
      'idTipoSociedad',
      'telContacto',
      'dirLegal',
      'distritoEmpresa',
      'webEmpresarial',
      'docIdentidadRep',
      'nomRepresentante',
      'apeRepresentante',
      'celContacto',
      'emailRepresentante',
      'cargoRepresentante',
    ];

    const profesionalFields = ['cipProfesional', 'espeProfesional', 'portafolio'];

    if (id === 1) {
      naturalFields.forEach((f) => this.form.get(f)?.enable());
      profesionalFields.forEach((f) => {
        if (this.isProfesional) {
          this.form.get(f)?.enable();
        } else {
          this.form.get(f)?.disable();
        }
      });
      juridicaFields.forEach((f) => this.form.get(f)?.disable());
    } else if (id === 2) {
      juridicaFields.forEach((f) => this.form.get(f)?.enable());
      naturalFields.forEach((f) => this.form.get(f)?.disable());
      profesionalFields.forEach((f) => this.form.get(f)?.disable());
    }

    this.cdr.detectChanges();
  }

  onFileChange(files: File[]) {
    this.form.get('portafolio')?.setValue(files);
    this.form.get('portafolio')?.updateValueAndValidity();
  }

  async loadUbigeo() {
    try {
      const ubigeo = await this.genericListService.getUbigeo();
      this.lstUbigeo = ubigeo;
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error al obtener la lista: ', error);
    }
  }

  verArchivo(rutaArchivo: string | null) {
    if (!rutaArchivo) return;
    const url = this.archivoService.getArchivoUrl(rutaArchivo);
    window.open(url, '_blank');
  }
  onToggleState(id: number) {
    this.alertService
      .confirm('¿Estas seguro?', 'El estado del usuario será modificado')
      .then((result) => {
        if (!result) return;
        this.usuarioService.toggleState(id).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'El estado del usuario se modificó correctamente');
            this.listar();
            this.closeModalInfo();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo cambiar el estado del usuario'
            );
          },
        });
      });
  }
  onRestorePassword(id: number) {
    this.alertService
      .confirm('¿Estas seguro?', 'La contraseña se restablecerá a los valores por defecto')
      .then((result) => {
        if (!result) return;
        this.usuarioService.restorePassword(id).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'La contraseña se restableció correctamente');
            this.listar();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo restablecer la contraseña'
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
        this.usuarioService.delete(id).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'El usuario se eliminó correctamente');
            this.listar();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo eliminar el usuario.'
            );
          },
        });
      });
  }

  onFilterTextChange(value: string) {
    this.CurrentPage = 1;
    this.actualizarRangoRegistros();
    this.FilterText = value;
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

  getInicialDeNombre(nombre: string): string {
    return getInicialDeNombre(nombre);
  }

  onBuscarDNI() {
    if (!this.docIdentidadIngresado) return;
    this.loading = true;
    this.externalApisServices
      .consultaDNI(this.docIdentidadIngresado)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            nomPersona: data.nombres || '',
            apePersona: data.apellidoPaterno + ' ' + data.apellidoMaterno || '',
          });
          this.TextFieldNomPersona.validate();
          this.TextFieldApePersona.validate();
        },
        error: (err) => {
          this.alertService.info('¡Atención!', 'DNI no identificado');
          this.TextFieldNomPersona.reset();
          this.TextFieldApePersona.reset();
          this.TextFieldDNIPersona.reset();

          console.error('Error al consultar DNI', err);
        },
      });
  }

  onBuscarDNIRepresentante() {
    if (!this.docIdentidadIngresado) return;
    this.loading = true;
    this.externalApisServices
      .consultaDNI(this.docIdentidadIngresado)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            nomRepresentante: data.nombres || '',
            apeRepresentante: data.apellidoPaterno + ' ' + data.apellidoMaterno || '',
          });
          this.TextFieldNomRepresentante.validate();
          this.TextFieldApeRepresentante.validate();
        },
        error: (err) => {
          this.alertService.info('¡Atención!', 'DNI no identificado');
          this.TextFieldNomRepresentante.reset();
          this.TextFieldApeRepresentante.reset();
          this.TextFieldDNIRepresentante.reset();
          console.error('Error al consultar DNI', err);
        },
      });
  }

  onBuscarRUC() {
    if (!this.rucIngresado) return;
    this.loading = true;
    this.externalApisServices
      .consultaRUC(this.rucIngresado)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.form.patchValue({
            razonSocial: data.razonSocial || '',
          });
          this.TextFieldRazonSocialEmpresa.validate();
        },
        error: (err) => {
          this.alertService.info('¡Atención!', 'RUC no identificado');
          this.TextFieldRazonSocialEmpresa.reset();
          this.TextFieldRUCEmpresa.reset();
          console.error('Error al consultar RUC', err);
        },
      });
  }

  onDNIValue(value: string) {
    this.docIdentidadIngresado = value;
  }

  onRUCValue(value: string) {
    this.rucIngresado = value;
  }
}
