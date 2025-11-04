import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  inject,
  ViewChild,
} from '@angular/core';
import { CustomTextField } from '../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from '../../shared/components/custom-buttons/button/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { AlertService } from '../../core/services/genericservices/alert.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-reset-password',
  imports: [CustomTextField, ReactiveFormsModule, Button, RouterModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export default class ResetPassword {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private alertService = inject(AlertService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  form: FormGroup = this.createForm();
  userIdentifier: string = '';
  loading: boolean = false;
  supportModalOpen = false;
  @ViewChild('btnSupport') btnSupport!: ElementRef;

  @ViewChild('TextFieldPassword') TextFieldPassword!: CustomTextField;
  @ViewChild('TextFieldConfirmPassword') TextFieldConfirmPassword!: CustomTextField;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['userIdentifier']) {
        this.userIdentifier = params['userIdentifier'];
      }
    });

    console.log(this.userIdentifier);
  }

  private createForm(): FormGroup {
    return this.fb.group(
      {
        password: ['', [Validators.required]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.wrapPasswordValidator }
    );
  }

  InitForm() {
    this.form.reset();
    this.TextFieldPassword?.reset();
    this.TextFieldConfirmPassword?.reset();
  }
  ValidForm() {
    this.TextFieldPassword?.validate();
    this.TextFieldConfirmPassword?.validate();
  }

  onSubmit() {
    if (!this.form.valid) {
      this.alertService.error('Error', 'Ingresa el código de verificación');
      return;
    }
    this.loading = true;
    const nuevopassword = this.form.value.password;

    this.usuarioService
      .cambiarPassword(this.userIdentifier, nuevopassword)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.alertService.success('¡Éxito!', 'Contraseña modificada exitosamente');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          console.error('Error al modificar el passsword:', err);
          this.alertService.error(
            'Error',
            err.error?.message || 'Error al modificar la contraseña'
          );
        },
      });
  }

  passwordMatchValidator = (): boolean => {
    const password = this.form.get('password')?.value;
    const confirmPassword = this.form.get('confirmPassword')?.value;
    return password === confirmPassword;
  };

  private wrapPasswordValidator(control: FormGroup) {
    const passwordCtrl = control.get('password');
    const confirmCtrl = control.get('confirmPassword');

    if (!passwordCtrl || !confirmCtrl) return null;

    const password = passwordCtrl.value;
    const confirmPassword = confirmCtrl.value;

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const btnSupport = this.btnSupport?.nativeElement;
    if (!this.supportModalOpen) return;
    if (btnSupport && btnSupport.contains(event.target as Node)) return;
    this.supportModalOpen = !this.supportModalOpen;
  }
}
