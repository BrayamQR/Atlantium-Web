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
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Button } from '../../shared/components/custom-buttons/button/button';
import { AlertService } from '../../core/services/genericservices/alert.service';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-verify-code',
  imports: [CustomTextField, ReactiveFormsModule, RouterModule, Button],
  templateUrl: './verify-code.html',
  styleUrl: './verify-code.css',
})
export default class VerifyCode {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private alertService = inject(AlertService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  form: FormGroup = this.createForm();
  userIdentifier: string = '';
  action: string = '';
  loading: boolean = false;
  supportModalOpen = false;

  @ViewChild('btnSupport') btnSupport!: ElementRef;

  private createForm(): FormGroup {
    return this.fb.group({
      code: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['userIdentifier']) {
        this.userIdentifier = params['userIdentifier'];
      }
      if (params['action']) {
        this.action = params['action'];
      }
    });
  }

  onSubmit() {
    if (!this.form.valid) {
      this.alertService.error('Error', 'Ingresa el código de verificación');
      return;
    }
    this.loading = true;
    const codigo = this.form.value.code;

    if (this.action === 'reset-password') {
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
            this.router.navigate(['/reset-password'], {
              queryParams: { userIdentifier: this.userIdentifier },
            });
          },
          error: (err) => {
            console.error('Error verificando usuario:', err);
            this.alertService.error('Error', err.error?.message || 'Código inválido o expirado');
          },
        });
    } else {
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
            this.router.navigate(['/login']);
          },
          error: (err) => {
            console.error('Error verificando usuario:', err);
            this.alertService.error('Error', err.error?.message || 'Código inválido o expirado');
          },
        });
    }
  }

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const btnSupport = this.btnSupport?.nativeElement;
    if (!this.supportModalOpen) return;
    if (btnSupport && btnSupport.contains(event.target as Node)) return;
    this.supportModalOpen = !this.supportModalOpen;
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
}
