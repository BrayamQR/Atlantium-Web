import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  inject,
  ViewChild,
} from '@angular/core';
import { CustomTextField } from '../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { Button } from '../../shared/components/custom-buttons/button/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { AlertService } from '../../core/services/genericservices/alert.service';
import { CustomSelect } from '../../shared/components/custom-inputs/custom-select/custom-select';
import { CustomDatePicker } from '../../shared/components/custom-inputs/custom-date-picker/custom-date-picker';
import { CustomAutocomplete } from '../../shared/components/custom-inputs/custom-autocomplete/custom-autocomplete';
import { PatternsUtil } from '../../core/utils/patterns.util';
import { SelectOptions } from '../../core/interfaces/select-options';
import { GenericListService } from '../../core/services/genericservices/generic-list.service';
import { VariablesService } from '../../core/services/httpservices/variables.service';
import { UsuarioCompleto } from '../../core/models/usuario';
import { environment } from '../../../environments/environment';
import { SocketService } from '../../core/services/genericservices/socket.service';
import { loadDynamicRoutesManual, routes } from '../../app.routes';
import { finalize } from 'rxjs';
import { ButtonFab } from '../../shared/components/custom-buttons/button-fab/button-fab';
import { ExternalApisService } from '../../core/services/genericservices/external-apis.service';

export const passwordMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const passwordControl = control.get('password');
  const confirmPasswordControl = control.get('confirmPassword');

  if (!passwordControl || !confirmPasswordControl) return null;

  const password = passwordControl.value;
  const confirmPassword = confirmPasswordControl.value;

  if (password !== confirmPassword) {
    passwordControl.setErrors({ passwordMismatch: true });
    confirmPasswordControl.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  } else {
    // 👇 limpiar errores si coincide
    if (passwordControl.hasError('passwordMismatch')) {
      passwordControl.setErrors(null);
    }
    if (confirmPasswordControl.hasError('passwordMismatch')) {
      confirmPasswordControl.setErrors(null);
    }
    return null;
  }
};

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    CustomTextField,
    Button,
    RouterModule,
    CustomSelect,
    CustomDatePicker,
    CustomAutocomplete,
    ButtonFab,
  ],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export default class Register {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private genericListService = inject(GenericListService);
  private variablesService = inject(VariablesService);
  private route = inject(ActivatedRoute);
  private socketService = inject(SocketService);
  private externalApisServices = inject(ExternalApisService);

  form: FormGroup = this.createForm();
  patternsUtil = PatternsUtil;
  supportModalOpen = false;

  @ViewChild('btnSupport') btnSupport!: ElementRef;

  // Datos de acceso
  @ViewChild('SelectTipoPersona') SelectTipoPersona!: CustomSelect;
  @ViewChild('TextFieldEmail') TextFieldEmail!: CustomTextField;
  @ViewChild('TextFieldPassword') TextFieldPassword!: CustomTextField;
  @ViewChild('TextFieldConfirmPassword') TextFieldConfirmPassword!: CustomTextField;

  // Tipo Persona Natural - Datos Personales
  @ViewChild('TextFieldDNIPersona') TextFieldDNIPersona!: CustomTextField;
  @ViewChild('TextFieldRUCPersona') TextFieldRUCPersona!: CustomTextField;
  @ViewChild('TextFieldNomPersona') TextFieldNomPersona!: CustomTextField;
  @ViewChild('TextFieldApePersona') TextFieldApePersona!: CustomTextField;
  @ViewChild('DatePickerFechaNacimiento') DatePickerFechaNacimiento!: CustomDatePicker;
  @ViewChild('TextFieldDirPersona') TextFieldDirPersona!: CustomTextField;
  @ViewChild('TextFieldTelFijoPersona') TextFieldTelFijoPersona!: CustomTextField;
  @ViewChild('TextFieldCelPersona') TextFieldCelPersona!: CustomTextField;
  @ViewChild('AutocompleteDistritoPersona') AutocompleteDistritoPersona!: CustomAutocomplete;

  //Tipo Persona Natural - Datos Profesionales
  @ViewChild('TextFieldCipPersona') TextFieldCipPersona!: CustomTextField;
  @ViewChild('TextFieldEspecialidadPersona') TextFieldEspecialidadPersona!: CustomTextField;

  // Tipo Persona Juridica - Datos Empresa
  @ViewChild('TextFieldRUCEmpresa') TextFieldRUCEmpresa!: CustomTextField;
  @ViewChild('TextFieldRazonSocialEmpresa') TextFieldRazonSocialEmpresa!: CustomTextField;
  @ViewChild('TextFieldNomComercialEmpresa') TextFieldNomComercialEmpresa!: CustomTextField;
  @ViewChild('SelectTipoSociedad') SelectTipoSociedad!: CustomSelect;
  @ViewChild('TextFieldNroContactoEmpresa') TextFieldNroContactoEmpresa!: CustomTextField;
  @ViewChild('TextFieldDirFiscalEmpresa') TextFieldDirFiscalEmpresa!: CustomTextField;
  @ViewChild('AutocompleteDistritoEmpresa') AutocompleteDistritoEmpresa!: CustomAutocomplete;
  @ViewChild('TextFieldWebEmpresa') TextFieldWebEmpresa!: CustomTextField;

  // Tipo Persona Juridica - Datos Representante Legal
  @ViewChild('TextFieldDNIRepresentante') TextFieldDNIRepresentante!: CustomTextField;
  @ViewChild('TextFieldNomRepresentante') TextFieldNomRepresentante!: CustomTextField;
  @ViewChild('TextFieldApeRepresentante') TextFieldApeRepresentante!: CustomTextField;
  @ViewChild('TextFieldTelContactoRepresentante')
  TextFieldTelContactoRepresentante!: CustomTextField;
  @ViewChild('TextFieldEmailRepresentante') TextFieldEmailRepresentante!: CustomTextField;
  @ViewChild('TextFieldCargoRepresentante') TextFieldCargoRepresentante!: CustomTextField;

  tipoPersona: number | null = null;
  lstTipoSociedad: SelectOptions[] = [];
  lstTipoPersona: SelectOptions[] = [];
  lstUbigeo: SelectOptions[] = [];
  varCliente: string | number | boolean | null = null;
  usuario: UsuarioCompleto | null = null;
  token: string | null = null;
  docIdentidadIngresado: string = '';
  rucIngresado: string = '';
  loading: boolean = false;
  disabledEmail: boolean = false;

  async ngOnInit() {
    this.InitForm();
    this.lstTipoPersona = this.genericListService.getTipoCliente();
    this.lstTipoSociedad = await this.genericListService.getTipoSociedad();

    this.varCliente = await this.obtenerValorVariable('varCliente');
    await this.loadUbigeo();
    this.form.reset();

    this.route.queryParams.subscribe((params) => {
      if (params['user']) {
        try {
          this.usuario = JSON.parse(decodeURIComponent(params['user']));
          this.token = params['token'] || null;

          // AFTER: prellenar email en el formulario
          if (this.usuario?.emailUsuario) {
            this.form.get('email')?.setValue(this.usuario.emailUsuario);
            this.TextFieldEmail.validate();
            this.disabledEmail = true;
            this.cdr.detectChanges();
          }
        } catch (error) {
          console.error('Error parsing user desde query param:', error);
        }
      }
    });
  }

  private createForm(): FormGroup {
    return this.fb.group(
      {
        //Datos de acceso
        idTipoPersona: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required]],
        confirmPassword: ['', [Validators.required]],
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

  passwordMatchValidator = (): boolean => {
    const password = this.form.get('password')?.value;
    const confirmPassword = this.form.get('confirmPassword')?.value;
    return password === confirmPassword;
  };

  InitForm() {
    this.form.reset();
    this.tipoPersona = null;
    this.TextFieldEmail?.reset();
    this.TextFieldPassword?.reset();
    this.TextFieldConfirmPassword?.reset();
    this.SelectTipoPersona?.reset();
    this.TextFieldDNIPersona?.reset();
    this.TextFieldRUCPersona?.reset();
    this.TextFieldNomPersona?.reset();
    this.TextFieldApePersona?.reset();
    this.DatePickerFechaNacimiento?.reset();
    this.TextFieldDirPersona?.reset();
    this.TextFieldTelFijoPersona?.reset();
    this.TextFieldCelPersona?.reset();
    this.TextFieldCipPersona?.reset();
    this.TextFieldEspecialidadPersona?.reset();
    this.TextFieldRUCEmpresa?.reset();
    this.TextFieldRazonSocialEmpresa?.reset();
    this.TextFieldNomComercialEmpresa?.reset();
    this.SelectTipoSociedad?.reset();
    this.TextFieldNroContactoEmpresa?.reset();
    this.TextFieldDirFiscalEmpresa?.reset();
    this.TextFieldWebEmpresa?.reset();
    this.TextFieldDNIRepresentante?.reset();
    this.TextFieldNomRepresentante?.reset();
    this.TextFieldApeRepresentante?.reset();
    this.TextFieldTelContactoRepresentante?.reset();
    this.TextFieldEmailRepresentante?.reset();
    this.TextFieldCargoRepresentante?.reset();
    this.AutocompleteDistritoEmpresa?.reset();
    this.AutocompleteDistritoPersona?.reset();
  }

  ValidForm() {
    this.TextFieldEmail?.validate();
    this.TextFieldPassword?.validate();
    this.TextFieldConfirmPassword?.validate();
    this.SelectTipoPersona?.validate();
    this.TextFieldDNIPersona?.validate();
    this.TextFieldRUCPersona?.validate();
    this.TextFieldNomPersona?.validate();
    this.TextFieldApePersona?.validate();
    this.DatePickerFechaNacimiento?.validate();
    this.TextFieldDirPersona?.validate();
    this.TextFieldTelFijoPersona?.validate();
    this.TextFieldCelPersona?.validate();
    this.TextFieldCipPersona?.validate();
    this.TextFieldEspecialidadPersona?.validate();
    this.TextFieldRUCEmpresa?.validate();
    this.TextFieldRazonSocialEmpresa?.validate();
    this.TextFieldNomComercialEmpresa?.validate();
    this.SelectTipoSociedad?.validate();
    this.TextFieldNroContactoEmpresa?.validate();
    this.TextFieldDirFiscalEmpresa?.validate();
    this.TextFieldWebEmpresa?.validate();
    this.TextFieldDNIRepresentante?.validate();
    this.TextFieldNomRepresentante?.validate();
    this.TextFieldApeRepresentante?.validate();
    this.TextFieldTelContactoRepresentante?.validate();
    this.TextFieldEmailRepresentante?.validate();
    this.TextFieldCargoRepresentante?.validate();
    this.AutocompleteDistritoEmpresa?.validate();
    this.AutocompleteDistritoPersona?.validate();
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

    const formData = new FormData();
    // Campos comunes
    formData.append('idTipoPersona', this.form.value.idTipoPersona?.toString() || '');
    formData.append('emailUsuario', this.form.value.email || '');
    formData.append('passwordUsuario', this.form.value.password || '');
    formData.append('idPerfil', this.varCliente?.toString() || '');

    if (this.tipoPersona == 1) {
      // Persona Natural
      formData.append('docIdentidad', this.form.value.docIdentidad || '');
      formData.append('rucPersonaNatural', this.form.value.rucPersonaNatural || '');
      formData.append('nomPersona', this.form.value.nomPersona || '');
      formData.append('apePersona', this.form.value.apePersona || '');
      formData.append('fechaNacimiento', this.form.value.fechaNacimiento || '');
      formData.append('telPersona', this.form.value.telPersona || '');
      formData.append('celPersona', this.form.value.celPersona || '');
      formData.append('dirPersona', this.form.value.dirPersona || '');
      formData.append('idDistrito', this.form.value.distritoPersona?.toString() || '');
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

    if (this.usuario) {
      const idUsuario = this.usuario.idUsuario;
      this.loading = true;
      this.usuarioService
        .actualizarUsuarioGoogle(idUsuario, formData)
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: async (res) => {
            console.log('🟢 Respuesta del backend (actualizarUsuarioGoogle):', res);

            if (!this.token) {
              this.alertService.error(
                'Error',
                'Token no encontrado. Intente iniciar sesión nuevamente.'
              );
              return;
            }
            localStorage.removeItem(environment.tokenKey);
            const user = { token: this.token, usuario: res };
            localStorage.setItem(environment.tokenKey, JSON.stringify(user));

            if (res.idUsuario) {
              this.socketService.connect();
              this.socketService.registerUser(res.idUsuario);
            }
            this.alertService.success('¡Hola!', '¡Bienvenido al sistema!');
            await loadDynamicRoutesManual(this.genericListService, this.usuarioService);
            this.router.resetConfig(routes);
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            this.loading = false;
            console.error('Error al actualizar usuario:', err.error);
            const mensaje =
              err?.error?.message || err?.message || 'No se pudo registrar el usuario';

            this.alertService.error('Error', mensaje);
          },
        });
    } else {
      this.loading = true;
      this.usuarioService
        .crearUsuario(formData)
        .pipe(
          finalize(() => {
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (res) => {
            this.alertService.success('¡Exito!', 'Usuario registrado exitosamente');

            const emailUsuario = this.form.value.email;

            this.usuarioService
              .verficationCode(emailUsuario)
              .pipe(
                finalize(() => {
                  this.loading = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.router.navigate(['/verify-code'], {
                    queryParams: { userIdentifier: emailUsuario },
                  });
                },
                error: (err) => {
                  this.loading = false;
                  console.log('🧩 Error completo del backend:', err);

                  const mensaje =
                    err?.error?.message ||
                    err?.message ||
                    'No se pudo generar el codigo de verificación';

                  this.alertService.error('Error', mensaje);
                },
              });
          },
          error: (err) => {
            this.loading = false;
            console.log('Errores de validación del backend:', err.error);

            const mensaje =
              err?.error?.message || err?.message || 'No se pudo registrar el usuario';

            this.alertService.error('Error', mensaje);
          },
        });
    }
  }

  onSelectTipoPersona(value: number | null) {
    this.tipoPersona = value;
    this.ajustarFormulario(this.tipoPersona);
  }

  private wrapPasswordValidator(control: FormGroup) {
    const passwordCtrl = control.get('password');
    const confirmCtrl = control.get('confirmPassword');

    if (!passwordCtrl || !confirmCtrl) return null;

    const password = passwordCtrl.value;
    const confirmPassword = confirmCtrl.value;

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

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

    if (id === 1) {
      naturalFields.forEach((f) => this.form.get(f)?.enable());
      juridicaFields.forEach((f) => this.form.get(f)?.disable());
    } else if (id === 2) {
      juridicaFields.forEach((f) => this.form.get(f)?.enable());
      naturalFields.forEach((f) => this.form.get(f)?.disable());
    }

    this.cdr.detectChanges();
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
          this.alertService.info(
            '¡Atención!',
            'DNI no identificado, contacte a soporte para solucionar el problema'
          );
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
          this.alertService.info(
            '¡Atención!',
            'DNI no identificado, contacte a soporte para solucionar el problema'
          );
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
          this.alertService.info(
            '¡Atención!',
            'RUC no identificado, contacte a soporte para solucionar el problema'
          );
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

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const btnSupport = this.btnSupport?.nativeElement;
    if (!this.supportModalOpen) return;
    if (btnSupport && btnSupport.contains(event.target as Node)) return;
    this.supportModalOpen = !this.supportModalOpen;
  }
}
