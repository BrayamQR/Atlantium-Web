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
import { ButtonFab } from '../../components/custom-buttons/button-fab/button-fab';
import { CustomTextField } from '../../components/custom-inputs/custom-text-field/custom-text-field';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { PatternsUtil } from '../../../core/utils/patterns.util';
import { CustomDatePicker } from '../../components/custom-inputs/custom-date-picker/custom-date-picker';
import { ExternalApisService } from '../../../core/services/genericservices/external-apis.service';
import { TipopersonaService } from '../../../core/services/httpservices/tipopersona.service';
import { CustomAutocomplete } from '../../components/custom-inputs/custom-autocomplete/custom-autocomplete';
import { SelectOptions } from '../../../core/interfaces/select-options';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';
import { CustomSelect } from '../../components/custom-inputs/custom-select/custom-select';
import { Panel } from '../panel/panel';
import { CustomInputFile } from '../../components/custom-inputs/custom-input-file/custom-input-file';

@Component({
  selector: 'app-header',
  imports: [
    DialogModal,
    Button,
    DatePipe,
    CommonModule,
    ButtonFab,
    CustomTextField,
    ReactiveFormsModule,
    CustomAutocomplete,
    CustomDatePicker,
    CustomSelect,
    Panel,
    CustomInputFile,
  ],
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
  private externalApisServices = inject(ExternalApisService);
  private tipoPersonaService = inject(TipopersonaService);
  private genericListService = inject(GenericListService);
  private fb = inject(FormBuilder);
  @Output() toggleSidebarEvent = new EventEmitter<void>();
  formVerificar: FormGroup = this.createFormVerificar();
  formModificarEmail: FormGroup = this.createFormModificarEmail();
  formCambiarPassword: FormGroup = this.createFormCambiarPassword();
  formPN: FormGroup = this.createFormPN();
  formProf: FormGroup = this.createFormProf();
  formPJ: FormGroup = this.createFormPJ();
  formRL: FormGroup = this.createFormRL();
  formPortafolio: FormGroup = this.createFormArchivo();

  @ViewChild('DialogModalInfoPerfil') DialogModalInfoPerfil!: DialogModal;
  @ViewChild('DialogModalVerificarEmail') DialogModalVerificarEmail!: DialogModal;
  @ViewChild('DialogModalModificarEmail') DialogModalModificarEmail!: DialogModal;
  @ViewChild('DialogModalCambiarPassword') DialogModalCambiarPassword!: DialogModal;
  @ViewChild('DialogModalEditPN') DialogModalEditPN!: DialogModal;
  @ViewChild('DialogModalEditProfesional') DialogModalEditProfesional!: DialogModal;
  @ViewChild('DialogModalEditEmpresa') DialogModalEditEmpresa!: DialogModal;
  @ViewChild('DialogModalEditRepresentante') DialogModalEditRepresentante!: DialogModal;
  @ViewChild('DialogModalAgregarProtafolio') DialogModalAgregarProtafolio!: DialogModal;
  @ViewChild('TextFieldCodigoVerificacion') TextFieldCodigoVerificacion!: CustomTextField;
  @ViewChild('TextFieldEmail') TextFieldEmail!: CustomTextField;
  @ViewChild('TextFieldPassword') TextFieldPassword!: CustomTextField;
  @ViewChild('TextFieldNewPassword') TextFieldNewPassword!: CustomTextField;
  @ViewChild('TextFieldConfirmPassword') TextFieldConfirmPassword!: CustomTextField;
  @ViewChild('TextFieldDNIPersona') TextFieldDNIPersona!: CustomTextField;
  @ViewChild('TextFieldRUCPersona') TextFieldRUCPersona!: CustomTextField;
  @ViewChild('TextFieldNomPersona') TextFieldNomPersona!: CustomTextField;
  @ViewChild('TextFieldApePersona') TextFieldApePersona!: CustomTextField;
  @ViewChild('DatePickerFechaNacimiento') DatePickerFechaNacimiento!: CustomDatePicker;
  @ViewChild('TextFieldDirPersona') TextFieldDirPersona!: CustomTextField;
  @ViewChild('TextFieldTelFijoPersona') TextFieldTelFijoPersona!: CustomTextField;
  @ViewChild('TextFieldCelPersona') TextFieldCelPersona!: CustomTextField;
  @ViewChild('AutocompleteDistritoPersona') AutocompleteDistritoPersona!: CustomAutocomplete;
  @ViewChild('TextFieldCipPersona') TextFieldCipPersona!: CustomTextField;
  @ViewChild('TextFieldEspecialidadPersona') TextFieldEspecialidadPersona!: CustomTextField;
  @ViewChild('TextFieldRUCEmpresa') TextFieldRUCEmpresa!: CustomTextField;
  @ViewChild('TextFieldRazonSocialEmpresa') TextFieldRazonSocialEmpresa!: CustomTextField;
  @ViewChild('TextFieldNomComercialEmpresa') TextFieldNomComercialEmpresa!: CustomTextField;
  @ViewChild('SelectTipoSociedad') SelectTipoSociedad!: CustomSelect;
  @ViewChild('TextFieldNroContactoEmpresa') TextFieldNroContactoEmpresa!: CustomTextField;
  @ViewChild('TextFieldDirFiscalEmpresa') TextFieldDirFiscalEmpresa!: CustomTextField;
  @ViewChild('TextFieldWebEmpresa') TextFieldWebEmpresa!: CustomTextField;
  @ViewChild('AutocompleteDistritoEmpresa') AutocompleteDistritoEmpresa!: CustomAutocomplete;
  @ViewChild('TextFieldDNIRepresentante') TextFieldDNIRepresentante!: CustomTextField;
  @ViewChild('TextFieldNomRepresentante') TextFieldNomRepresentante!: CustomTextField;
  @ViewChild('TextFieldApeRepresentante') TextFieldApeRepresentante!: CustomTextField;
  @ViewChild('TextFieldTelContactoRepresentante')
  TextFieldTelContactoRepresentante!: CustomTextField;
  @ViewChild('TextFieldEmailRepresentante') TextFieldEmailRepresentante!: CustomTextField;
  @ViewChild('TextFieldCargoRepresentante') TextFieldCargoRepresentante!: CustomTextField;
  @ViewChild('InputFilePersona') InputFilePersona!: CustomInputFile;
  @ViewChild('avatar') avatar!: ElementRef;

  isDropdownOpen = false;
  usuario: UsuarioCompleto | null = null;
  rutaPortafolio?: string = '';
  varProfesional: string | number | boolean | null = null;
  userIdentifier: string = '';
  loading: boolean = false;
  patternsUtil = PatternsUtil;
  actionForm: string = '';
  docIdentidadIngresado: string = '';
  rucIngresado: string = '';
  lstUbigeo: SelectOptions[] = [];
  lstTipoSociedad: SelectOptions[] = [];

  async ngOnInit() {
    this.varProfesional = await this.obtenerValorVariable('varProfesional');
  }

  private createFormVerificar(): FormGroup {
    return this.fb.group({
      code: ['', [Validators.required]],
    });
  }

  private createFormModificarEmail(): FormGroup {
    return this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  private createFormCambiarPassword(): FormGroup {
    return this.fb.group(
      {
        password: ['', [Validators.required]],
        newPassword: ['', [Validators.required]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.wrapPasswordValidator }
    );
  }

  private createFormPN(): FormGroup {
    return this.fb.group({
      id: [],
      docIdentidad: ['', [Validators.required, Validators.minLength(8)]],
      rucPersonaNatural: ['', [Validators.minLength(11)]],
      nomPersona: ['', [Validators.required]],
      apePersona: ['', [Validators.required]],
      fechaNacimiento: ['', [Validators.required]],
      telPersona: ['', [Validators.minLength(6)]],
      celPersona: ['', [Validators.required, Validators.minLength(9)]],
      dirPersona: ['', [Validators.required]],
      distritoPersona: ['', [Validators.required]],
    });
  }

  private createFormPJ(): FormGroup {
    return this.fb.group({
      id: [],
      rucPersonaJuridica: ['', [Validators.required, Validators.minLength(11)]],
      razonSocial: ['', [Validators.required]],
      nomComercio: [''],
      idTipoSociedad: ['', [Validators.required]],
      telContacto: ['', [Validators.minLength(6)]],
      dirLegal: ['', [Validators.required]],
      distritoEmpresa: ['', [Validators.required]],
      webEmpresarial: [''],
    });
  }

  private createFormProf(): FormGroup {
    return this.fb.group({
      id: [],
      cipProfesional: ['', [Validators.required]],
      espeProfesional: ['', [Validators.required]],
    });
  }

  private createFormRL(): FormGroup {
    return this.fb.group({
      id: [],
      docIdentidadRep: ['', [Validators.required, Validators.minLength(8)]],
      nomRepresentante: ['', [Validators.required]],
      apeRepresentante: ['', [Validators.required]],
      celContacto: ['', [Validators.minLength(9)]],
      emailRepresentante: ['', [Validators.email]],
      cargoRepresentante: ['', [Validators.required]],
    });
  }

  private createFormArchivo(): FormGroup {
    return this.fb.group({
      id: [],
      portafolio: [[]],
    });
  }

  toggleMenu() {
    this.toggleSidebarEvent.emit();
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

  openModalCambiarPassword() {
    this.InitFormCambiarPassword();
    if (this.DialogModalCambiarPassword) {
      this.DialogModalCambiarPassword.openModal();
    }
  }
  closeModalCambiarPassword() {
    if (this.DialogModalCambiarPassword) {
      this.DialogModalCambiarPassword.closeModal();
    }
  }

  openModalModificarEmail() {
    this.InitFormModificarEmail();
    if (this.DialogModalModificarEmail) {
      this.DialogModalModificarEmail.openModal();
    }
  }
  closeModalModificarEmail() {
    if (this.DialogModalModificarEmail) {
      this.DialogModalModificarEmail.closeModal();
    }
  }

  openModalVerificarEmail(email: string, action?: string) {
    this.InitFormVerificarEmail();
    this.userIdentifier = email;
    if (action) {
      this.actionForm = action;
    }
    if (!this.userIdentifier) return;

    this.loading = true;

    this.usuarioService
      .verficationCode(this.userIdentifier)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (this.DialogModalVerificarEmail) {
            this.DialogModalVerificarEmail.openModal();
          }
        },
        error: (err) => {
          console.error('Error al enviar el código de verificación:', err);
          this.alertService.error('Error', err.error?.message || 'No se pudo enviar el código');
        },
      });
  }
  closeModalVerificarEmail() {
    if (this.DialogModalVerificarEmail) {
      this.DialogModalVerificarEmail.closeModal();
    }
  }

  async openModalEditPN(id: number) {
    await this.loadUbigeo();
    this.InitFormPN();
    this.mostrarPN(id);
    if (this.DialogModalEditPN) {
      this.DialogModalEditPN.openModal();
    }
  }
  closeModalEditPN() {
    if (this.DialogModalEditPN) {
      this.DialogModalEditPN.closeModal();
    }
  }

  openModalEditProfesional(id: number) {
    this.InitFormProf();
    this.mostrarProf(id);
    if (this.DialogModalEditProfesional) {
      this.DialogModalEditProfesional.openModal();
    }
  }

  closeModalEditProfesional() {
    if (this.DialogModalEditProfesional) {
      this.DialogModalEditProfesional.closeModal();
    }
  }

  async openModalEditEmpresa(id: number) {
    await this.loadUbigeo();
    this.lstTipoSociedad = await this.genericListService.getTipoSociedad();
    this.InitFormPJ();
    this.mostrarPJ(id);
    if (this.DialogModalEditEmpresa) {
      this.DialogModalEditEmpresa.openModal();
    }
  }

  closeModalEditEmpresa() {
    if (this.DialogModalEditEmpresa) {
      this.DialogModalEditEmpresa.closeModal();
    }
  }

  openModalEditRepresentante(id: number) {
    this.InitFormRL();
    this.mostrarRL(id);
    if (this.DialogModalEditRepresentante) {
      this.DialogModalEditRepresentante.openModal();
    }
  }

  closeModalEditRepresentante() {
    if (this.DialogModalEditRepresentante) {
      this.DialogModalEditRepresentante.closeModal();
    }
  }

  openModalPortafolio(id: number) {
    this.InitFormArchivo();
    this.mostrarPortafolio(id);
    if (this.DialogModalAgregarProtafolio) {
      this.DialogModalAgregarProtafolio.openModal();
    }
  }

  closeModalPortafolio() {
    if (this.DialogModalAgregarProtafolio) {
      this.DialogModalAgregarProtafolio.closeModal();
    }
  }

  onSubmitVerificarEmail() {
    if (!this.formVerificar.valid) {
      this.ValidateFormVerificarEmail();
      return;
    }

    this.loading = true;
    const codigo = this.formVerificar.value.code;
    if (this.actionForm == 'edit') {
      this.usuarioService
        .validarUsuario(this.userIdentifier, codigo)
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'Usuario verificado exitosamente');
            this.closeModalVerificarEmail();
            this.openModalModificarEmail();
          },
          error: (err) => {
            console.error('Error verificando usuario:', err);
            this.alertService.error('Error', err.error?.message || 'Código inválido o expirado');
          },
        });
    } else if (!this.actionForm) {
      const idUsuarioRaw = this.usuarioService.getIdUsuario();
      if (!idUsuarioRaw) {
        this.alertService.error('Error', 'Usuario no identificado');
        return;
      }
      const idUsuario = idUsuarioRaw;

      this.usuarioService
        .validarUsuario(this.userIdentifier, codigo)
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'Usuario verificado exitosamente');
            this.closeModalVerificarEmail();
            this.actualizarUsuario(idUsuario);
          },
          error: (err) => {
            console.error('Error verificando usuario:', err);
            this.alertService.error('Error', err.error?.message || 'Código inválido o expirado');
          },
        });
    }
  }

  onSubmitModificarEmail() {
    if (!this.formModificarEmail.valid) {
      this.ValidateFormModificarEmail();
      return;
    }
    this.loading = true;

    const email = this.formModificarEmail.value.email;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;

    this.usuarioService
      .update(idUsuario, email, '', '')
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.alertService.success('¡Éxito!', 'Email modificado con exito');
          this.closeModalModificarEmail();
          this.actualizarUsuario(idUsuario);
        },
        error: (err) => {
          console.error('Error verificando usuario:', err);
          this.alertService.error('Error', err.error?.message || 'No se pudo modificar el email');
        },
      });
  }

  onSubmitCambiarPassword() {
    if (!this.formCambiarPassword.valid) {
      this.ValidateFormCambiarPassword();
      return;
    }
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;
    this.loading = true;

    const password = this.formCambiarPassword.value.password;
    const newPassword = this.formCambiarPassword.value.newPassword;
    this.alertService
      .confirm('¿Está seguro?', 'La sesion de cerrar despues de cambiar la contraseña')
      .then((result) => {
        if (!result) return;
        this.usuarioService
          .update(idUsuario, '', newPassword, password)
          .pipe(
            finalize(() => {
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.alertService.success('¡Éxito!', 'Contraseña modificada exitosamente');
              this.closeModalCambiarPassword();
              this.actualizarUsuario(idUsuario);
              this.authService.logout();
            },
            error: (err) => {
              this.loading = false;
              console.error('Error verificando usuario:', err);
              this.alertService.error(
                'Error',
                err.error?.message || 'No se pudo modificar el email'
              );
            },
          });
      });
  }

  onSubmitEditPN() {
    if (!this.formPN.valid) {
      this.ValidateFormPN();
      return;
    }

    this.loading = true;
    const id = this.formPN.value.id;
    const data = {
      docIdentidad: this.formPN.value.docIdentidad,
      rucPersonaNatural: this.formPN.value.rucPersonaNatural,
      nomPersona: this.formPN.value.nomPersona,
      apePersona: this.formPN.value.apePersona,
      fechaNacimiento: this.formPN.value.fechaNacimiento,
      telPersona: this.formPN.value.telPersona,
      celPersona: this.formPN.value.celPersona,
      dirPersona: this.formPN.value.dirPersona,
      idDistrito: this.formPN.value.distritoPersona?.toString(),
    };
    if (!id) return;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;
    this.tipoPersonaService
      .updatePN(id, data)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.closeModalEditPN();
          this.actualizarUsuario(idUsuario);
          this.alertService.success('¡Éxito!', 'Datos actualizados correctamente');
        },
        error: (err) => {
          this.alertService.error('Error', err.error?.message || 'No se pudo actualizar los datos');
          this.loading = false;
        },
      });
  }

  onSubmitEditPJ() {
    if (!this.formPJ.valid) {
      this.ValidateFormPN();
      return;
    }

    this.loading = true;
    const id = this.formPJ.value.id;
    const data = {
      rucPersonaJuridica: this.formPJ.value.rucPersonaJuridica,
      razonSocial: this.formPJ.value.razonSocial,
      nomComercio: this.formPJ.value.nomComercio,
      idTipoSociedad: this.formPJ.value.idTipoSociedad.toString(),
      telContacto: this.formPJ.value.telContacto,
      dirLegal: this.formPJ.value.dirLegal,
      idDistrito: this.formPJ.value.distritoEmpresa.toString(),
      webEmpresarial: this.formPJ.value.webEmpresarial,
    };

    if (!id) return;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;
    this.tipoPersonaService
      .updatePJ(id, data)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.closeModalEditEmpresa();
          this.actualizarUsuario(idUsuario);
          this.alertService.success('¡Éxito!', 'Datos actualizados correctamente');
        },
        error: (err) => {
          this.alertService.error('Error', err.error?.message || 'No se pudo actualizar los datos');
          this.loading = false;
        },
      });
  }

  onSubmitEditRL() {
    if (!this.formRL.valid) {
      this.ValidateFormPN();
      return;
    }

    this.loading = true;
    const id = this.formRL.value.id;
    const data = {
      docIdentidad: this.formRL.value.docIdentidadRep,
      nomRepresentante: this.formRL.value.nomRepresentante,
      apeRepresentante: this.formRL.value.apeRepresentante,
      celContacto: this.formRL.value.celContacto,
      emailRepresentante: this.formRL.value.emailRepresentante,
      cargoRepresentante: this.formRL.value.cargoRepresentante,
    };

    if (!id) return;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;
    this.tipoPersonaService
      .updateRL(id, data)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.closeModalEditRepresentante();
          this.actualizarUsuario(idUsuario);
          this.alertService.success('¡Éxito!', 'Datos actualizados correctamente');
        },
        error: (err) => {
          this.alertService.error('Error', err.error?.message || 'No se pudo actualizar los datos');
          this.loading = false;
        },
      });
  }

  onSubmitEditProfesional() {
    if (!this.formProf.valid) {
      this.ValidateFormProf();
      return;
    }

    this.loading = true;
    const id = this.formProf.value.id;
    const data = {
      cipProfesional: this.formProf.value.cipProfesional,
      espeProfesional: this.formProf.value.espeProfesional,
    };

    if (!id) return;
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;
    this.tipoPersonaService
      .updatePN(id, data)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.closeModalEditProfesional();
          this.actualizarUsuario(idUsuario);
          this.alertService.success('¡Éxito!', 'Datos actualizados correctamente');
        },
        error: (err) => {
          this.alertService.error('Error', err.error?.message || 'No se pudo actualizar los datos');
          this.loading = false;
        },
      });
  }

  onDeleteFile(idFile: number) {
    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;

    this.alertService
      .confirm('¿Estás seguro?', 'El registro será eliminado definitivamente')
      .then((result) => {
        if (!result) return;
        this.archivoService
          .delete(idFile)
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.alertService.success('¡Éxito!', 'El Archivo se eliminó correctamente');
              this.actualizarUsuario(idUsuario);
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

  onSubmitPortaforlio() {
    this.loading = true;
    const formData = new FormData();
    formData.append('idPersonaNatural', this.formPortafolio.value.id);
    const portafolioArray: File[] = this.formPortafolio.value.portafolio;
    if (portafolioArray && portafolioArray.length > 0) {
      formData.append('portafolio', portafolioArray[0]);
    }

    const idUsuarioRaw = this.usuarioService.getIdUsuario();
    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }
    const idUsuario = idUsuarioRaw;

    this.archivoService
      .createPortafolio(formData)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.alertService.success('¡Éxito!', 'El Archivo se subio exitosamente');
          this.actualizarUsuario(idUsuario);
          this.closeModalPortafolio();
        },
        error: (err) => {
          console.error('🟥 Error al subir portafolio:', err);
          this.alertService.error('¡Error!', err.error?.message || 'No se pudo subir el archivo.');
        },
      });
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

  sendVerificationCode() {
    if (!this.userIdentifier) return;
    this.loading = true;
    this.usuarioService
      .sendVerificationCode(this.userIdentifier)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.alertService.success('¡Éxito!', 'Se envió el código de verificación a su correo');
        },
        error: (err) => {
          console.error('Error al enviar codigo:', err);
          this.alertService.error(
            'Error',
            err.error?.message || 'Codigo de verificación no enviado'
          );
        },
      });
  }

  InitFormVerificarEmail() {
    this.formVerificar.reset();
    this.TextFieldCodigoVerificacion?.reset();
  }

  ValidateFormVerificarEmail() {
    this.TextFieldCodigoVerificacion?.validate();
  }

  InitFormModificarEmail() {
    this.formModificarEmail.reset();
    this.TextFieldEmail?.reset();
  }

  ValidateFormModificarEmail() {
    this.TextFieldEmail?.validate();
  }

  InitFormCambiarPassword() {
    this.formCambiarPassword.reset();
    this.TextFieldPassword?.reset();
    this.TextFieldNewPassword?.reset();
    this.TextFieldConfirmPassword?.reset();
  }

  ValidateFormCambiarPassword() {
    this.TextFieldPassword?.validate();
    this.TextFieldNewPassword?.validate();
    this.TextFieldConfirmPassword?.validate();
  }
  actualizarUsuario(id: number) {
    this.usuarioService
      .get(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.usuario = data;
          this.cdr.detectChanges();
        },
      });
  }

  passwordMatchValidator = (): boolean => {
    const password = this.formCambiarPassword.get('newPassword')?.value;
    const confirmPassword = this.formCambiarPassword.get('confirmPassword')?.value;
    return password === confirmPassword;
  };

  private wrapPasswordValidator(control: FormGroup) {
    const passwordCtrl = control.get('newPassword');
    const confirmCtrl = control.get('confirmPassword');

    if (!passwordCtrl || !confirmCtrl) return null;

    const newPassword = passwordCtrl.value;
    const confirmPassword = confirmCtrl.value;

    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  onDNIValue(value: string) {
    this.docIdentidadIngresado = value;
  }

  onRUCValue(value: string) {
    this.rucIngresado = value;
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
          this.formPN.patchValue({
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
          this.formPJ.patchValue({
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
          this.formRL.patchValue({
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

  mostrarPN(id: number) {
    this.loading = true;
    this.tipoPersonaService
      .getPN(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((persona) => {
        this.formPN.patchValue({
          id: persona.idPersonaNatural,
          docIdentidad: persona.docIdentidad,
          rucPersonaNatural: persona.rucPersonaNatural,
          nomPersona: persona.nomPersona,
          apePersona: persona.apePersona,
          fechaNacimiento: persona.fechaNacimiento,
          telPersona: persona.telPersona,
          celPersona: persona.celPersona,
          dirPersona: persona.dirPersona,
          distritoPersona: persona.distrito.idDistrito,
        });

        this.ValidateFormPN();
      });
  }

  mostrarPJ(id: number) {
    this.loading = true;
    this.tipoPersonaService
      .getPJ(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((persona) => {
        this.formPJ.patchValue({
          id: persona.idPersonaJuridica,
          rucPersonaJuridica: persona.rucPersonaJuridica,
          razonSocial: persona.razonSocial,
          nomComercio: persona.nomComercio,
          idTipoSociedad: persona.tipoSociedad?.idTipoSociedad,
          telContacto: persona.telContacto,
          dirLegal: persona.dirLegal,
          distritoEmpresa: persona.distrito.idDistrito,
          webEmpresarial: persona.webEmpresarial,
        });

        this.validateFormPJ();
      });
  }

  mostrarProf(id: number) {
    this.loading = true;
    this.tipoPersonaService
      .getPN(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((persona) => {
        this.formProf.patchValue({
          id: persona.idPersonaNatural,
          cipProfesional: persona.cipProfesional,
          espeProfesional: persona.espeProfesional,
        });

        this.ValidateFormProf();
      });
  }

  mostrarRL(id: number) {
    this.loading = true;
    this.tipoPersonaService
      .getRL(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((persona) => {
        this.formRL.patchValue({
          id: persona.idRepresentante,
          docIdentidadRep: persona.docIdentidad,
          nomRepresentante: persona.nomRepresentante,
          apeRepresentante: persona.apeRepresentante,
          celContacto: persona.celContacto,
          emailRepresentante: persona.emailRepresentante,
          cargoRepresentante: persona.cargoRepresentante,
        });

        this.ValidateFormRL();
      });
  }

  mostrarPortafolio(id: number) {
    this.loading = true;
    this.tipoPersonaService
      .getPN(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((persona) => {
        this.formPortafolio.patchValue({
          id: persona.idPersonaNatural,
        });
      });
  }

  InitFormPN() {
    this.formPN.reset();
    this.TextFieldDNIPersona?.reset();
    this.TextFieldRUCPersona?.reset();
    this.TextFieldNomPersona?.reset();
    this.TextFieldApePersona?.reset();
    this.DatePickerFechaNacimiento?.reset();
    this.TextFieldDirPersona?.reset();
    this.TextFieldTelFijoPersona?.reset();
    this.TextFieldCelPersona?.reset();
    this.AutocompleteDistritoPersona?.reset();
  }

  ValidateFormPN() {
    this.TextFieldDNIPersona?.validate();
    this.TextFieldRUCPersona?.validate();
    this.TextFieldNomPersona?.validate();
    this.TextFieldApePersona?.validate();
    this.DatePickerFechaNacimiento?.validate();
    this.TextFieldDirPersona?.validate();
    this.TextFieldTelFijoPersona?.validate();
    this.TextFieldCelPersona?.validate();
    this.AutocompleteDistritoPersona?.validate();
  }

  InitFormProf() {
    this.TextFieldCipPersona?.reset();
    this.TextFieldEspecialidadPersona?.reset();
  }
  ValidateFormProf() {
    this.TextFieldCipPersona?.validate();
    this.TextFieldEspecialidadPersona?.validate();
  }

  InitFormPJ() {
    this.formPJ.reset();
    this.TextFieldRUCEmpresa?.reset();
    this.TextFieldRazonSocialEmpresa?.reset();
    this.TextFieldNomComercialEmpresa?.reset();
    this.SelectTipoSociedad?.reset();
    this.TextFieldNroContactoEmpresa?.reset();
    this.TextFieldDirFiscalEmpresa?.reset();
    this.TextFieldWebEmpresa?.reset();
    this.AutocompleteDistritoEmpresa?.reset();
  }
  validateFormPJ() {
    this.TextFieldRUCEmpresa?.validate();
    this.TextFieldRazonSocialEmpresa?.validate();
    this.TextFieldNomComercialEmpresa?.validate();
    this.SelectTipoSociedad?.validate();
    this.TextFieldNroContactoEmpresa?.validate();
    this.TextFieldDirFiscalEmpresa?.validate();
    this.TextFieldWebEmpresa?.validate();
    this.AutocompleteDistritoEmpresa?.validate();
  }

  InitFormRL() {
    this.formRL.reset();
    this.TextFieldDNIRepresentante?.reset();
    this.TextFieldNomRepresentante?.reset();
    this.TextFieldApeRepresentante?.reset();
    this.TextFieldTelContactoRepresentante?.reset();
    this.TextFieldEmailRepresentante?.reset();
    this.TextFieldCargoRepresentante?.reset();
  }

  ValidateFormRL() {
    this.TextFieldDNIRepresentante?.validate();
    this.TextFieldNomRepresentante?.validate();
    this.TextFieldApeRepresentante?.validate();
    this.TextFieldTelContactoRepresentante?.validate();
    this.TextFieldEmailRepresentante?.validate();
    this.TextFieldCargoRepresentante?.validate();
  }

  InitFormArchivo() {
    this.formPortafolio.reset();
    this.InputFilePersona?.reset();
  }

  async loadUbigeo() {
    this.loading = true;
    try {
      const ubigeo = await this.genericListService.getUbigeo();
      this.lstUbigeo = ubigeo;
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error al obtener la lista: ', error);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onFileChange(files: File[]) {
    this.formPortafolio.get('portafolio')?.setValue(files);
    this.formPortafolio.get('portafolio')?.updateValueAndValidity();
  }
}
