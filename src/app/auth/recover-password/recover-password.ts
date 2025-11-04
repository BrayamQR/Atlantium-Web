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
import { Router, RouterModule } from '@angular/router';
import { Button } from '../../shared/components/custom-buttons/button/button';
import { AlertService } from '../../core/services/genericservices/alert.service';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { finalize } from 'rxjs';
import { PatternsUtil } from '../../core/utils/patterns.util';

@Component({
  selector: 'app-recover-password',
  imports: [CustomTextField, ReactiveFormsModule, RouterModule, Button],
  templateUrl: './recover-password.html',
  styleUrl: './recover-password.css',
})
export default class RecoverPassword {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private alertService = inject(AlertService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);

  form: FormGroup = this.createForm();
  loading: boolean = false;
  patternsUtil = PatternsUtil;
  supportModalOpen = false;

  @ViewChild('TextFieldEmail') TextFieldEmail!: CustomTextField;
  @ViewChild('btnSupport') btnSupport!: ElementRef;

  private createForm(): FormGroup {
    return this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ValidForm() {
    this.TextFieldEmail.validate();
  }
  InitForm() {
    this.form.reset();
    this.TextFieldEmail.reset();
  }

  onSubmit() {
    if (!this.form.valid) {
      this.alertService.error('Error', 'Ingresa un correo válido');
      return;
    }
    this.loading = true;
    const email = this.form.value.email;

    this.usuarioService
      .verficationCode(email)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.router.navigate(['/verify-code'], {
            queryParams: { userIdentifier: email, action: 'reset-password' },
          });
        },
        error: (err) => {
          console.error('Error al enviar el código de verificación:', err);
          this.alertService.error('Error', err.error?.message || 'No se pudo enviar el código');
        },
      });
  }

  @HostListener('document:click', ['$event'])
  handleClickOutSide(event: Event) {
    const btnSupport = this.btnSupport?.nativeElement;
    if (!this.supportModalOpen) return;
    if (btnSupport && btnSupport.contains(event.target as Node)) return;
    this.supportModalOpen = !this.supportModalOpen;
  }
}
