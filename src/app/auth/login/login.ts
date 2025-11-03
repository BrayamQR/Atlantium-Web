import { Component, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from '../../shared/components/custom-buttons/button/button';
import { CustomTextField } from '../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { Router, RouterModule } from '@angular/router';
import { CustomCheckbox } from '../../shared/components/custom-inputs/custom-checkbox/custom-checkbox';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { AlertService } from '../../core/services/genericservices/alert.service';
import { environment } from '../../../environments/environment';
import { routes } from '../../app.routes';
import { GenericListService } from '../../core/services/genericservices/generic-list.service';
import { SocketService } from '../../core/services/genericservices/socket.service';
import { AuthService } from '../../core/services/genericservices/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, Button, CustomTextField, RouterModule, CustomCheckbox],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export default class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  form: FormGroup = this.createForm();

  // Inputs
  @ViewChild('TextFieldUsuario') TextFieldUsuario!: CustomTextField;
  @ViewChild('TextFieldPassword') TextFieldPassword!: CustomTextField;

  private createForm(): FormGroup {
    return this.fb.group({
      usuario: ['', [Validators.required]],
      password: ['', [Validators.required]],
      rememberMe: [true],
    });
  }

  ValidForm() {
    this.TextFieldUsuario.validate();
    this.TextFieldPassword.validate();
  }

  InitForm() {
    this.form.reset();
    this.TextFieldUsuario.reset();
    this.TextFieldPassword.reset();
  }

  async onSubmit() {
    if (!this.form.valid) {
      this.ValidForm();
      console.log('Formulario no válido');
      return;
    }

    const { usuario, password, rememberMe } = this.form.value;

    await this.authService.login(usuario, password, rememberMe);
  }

  loginWithGoogle() {
    this.authService.loginWithGoogle();
  }
}
