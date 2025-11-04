import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { PerfilService } from '../../../../core/services/httpservices/perfil.service';
import { NgxPaginationModule } from 'ngx-pagination';
import { CustomTextField } from '../../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { Button } from '../../../../shared/components/custom-buttons/button/button';
import { Divider } from '../../../../shared/globalcomponents/divider/divider';
import { Pagination } from '../../../../shared/globalcomponents/pagination/pagination';
import { UsuarioService } from '../../../../core/services/httpservices/usuario.service';
import { MenuService } from '../../../../core/services/httpservices/menu.service';
import { DialogModal } from '../../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertService } from '../../../../core/services/genericservices/alert.service';
import { PerfilCompleto } from '../../../../core/models/perfil';
import { CustomTextareaField } from '../../../../shared/components/custom-inputs/custom-textarea-field/custom-textarea-field';
import { DatePipe } from '@angular/common';
import { Menu } from '../../../../core/interfaces/menu';
import { PerfilPipe } from '../../../../shared/pipes/perfil-pipe';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-perfiles',
  imports: [
    NgxPaginationModule,
    CustomTextField,
    Button,
    Divider,
    Pagination,
    DialogModal,
    ReactiveFormsModule,
    CustomTextareaField,
    DatePipe,
    PerfilPipe,
  ],
  templateUrl: './perfiles.html',
  styleUrl: './perfiles.css',
})
export class Perfiles {
  private perfilService = inject(PerfilService);
  private usuarioService = inject(UsuarioService);
  private menuService = inject(MenuService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private alertService = inject(AlertService);
  private zone = inject(NgZone);

  @ViewChild('DialogModalNuevoPerfil') DialogModalNuevoPerfil!: DialogModal;
  @ViewChild('TextFieldNomPerfil') TextFieldNomPerfil!: CustomTextField;
  @ViewChild('DialogModalInfoPerfil') DialogModalInfoPerfil!: DialogModal;
  @ViewChild('TextAreaFieldDescripcion') TextAreaFieldDescripcion!: CustomTextareaField;

  lstPerfiles: PerfilCompleto[] = [];
  cantidadesPorPerfil: Record<number, number> = {};
  permisosCount: Record<number, number> = {};
  perfil?: PerfilCompleto | null;
  lstMenusByPerfil: Menu[] = [];

  itemsPerPage = 6;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  FilterText: string = '';
  loading: boolean = false;
  form: FormGroup = this.createForm();

  private createForm(): FormGroup {
    return this.fb.group({
      id: [''],
      nomPerfil: ['', [Validators.required]],
      descPerfil: ['', [Validators.required]],
    });
  }

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.perfilService.list().subscribe((data) => {
      this.lstPerfiles = data.slice();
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

  usuariosByPerfil(idPerfil: number) {
    if (this.cantidadesPorPerfil[idPerfil] !== undefined) {
      return this.cantidadesPorPerfil[idPerfil];
    }

    this.usuarioService.usuariosByPerfil(idPerfil).subscribe({
      next: (data) => {
        this.cantidadesPorPerfil[idPerfil] = data.length;
        this.cdr.detectChanges();
      },
      error: () => {
        this.cantidadesPorPerfil[idPerfil] = 0;
        this.cdr.detectChanges();
      },
    });

    return 0;
  }

  getPermisosCount(idPerfil: number): number {
    if (this.permisosCount[idPerfil] !== undefined) {
      return this.permisosCount[idPerfil];
    }

    this.menuService.listMenu(idPerfil).subscribe({
      next: (data) => {
        this.permisosCount[idPerfil] = data.length;
        this.cdr.detectChanges();
      },
      error: () => {
        this.permisosCount[idPerfil] = 0;
        this.cdr.detectChanges();
      },
    });

    return 0;
  }

  listarMenusByPerfil(id: number) {
    this.lstMenusByPerfil = [];
    this.cdr.detectChanges();
    this.menuService.listMenu(id).subscribe((data) => {
      this.lstMenusByPerfil = data.slice();
      this.permisosCount[id] = this.lstMenusByPerfil.length;
      this.cdr.detectChanges();
    });
  }

  mostrar(id: number) {
    this.perfilService.get(id).subscribe((perfil) => {
      this.form.patchValue({
        id: perfil.idPerfil,
        nomPerfil: perfil.nomPerfil,
        descPerfil: perfil.descPerfil,
      });
      this.ValidForm();
    });
  }

  openModal(id?: number) {
    this.InitForm();

    if (id != null) {
      this.form.reset();
      this.mostrar(id);
    } else {
      this.form.reset();
    }
    if (this.DialogModalNuevoPerfil) {
      this.DialogModalNuevoPerfil.openModal();
    }
  }

  openModalInfo(id: number) {
    this.perfil = null;
    if (this.DialogModalInfoPerfil) {
      this.DialogModalInfoPerfil.openModal();
    }
    this.perfilService.get(id).subscribe((perfil) => {
      this.zone.run(() => {
        this.perfil = perfil;
        this.listarMenusByPerfil(id);
        this.cdr.detectChanges();
      });
    });
  }

  closeModal() {
    if (this.DialogModalNuevoPerfil) {
      this.DialogModalNuevoPerfil.closeModal();
    }
  }

  closeModalInfo() {
    if (this.DialogModalInfoPerfil) {
      this.DialogModalInfoPerfil.closeModal();
    }
  }

  ValidForm() {
    this.TextFieldNomPerfil.validate();
    this.TextAreaFieldDescripcion.validate();
  }
  InitForm() {
    this.form.reset();
    this.TextFieldNomPerfil.reset();
    this.TextAreaFieldDescripcion.reset();
  }

  onSubmit() {
    if (this.form.valid) {
      const data = {
        nomPerfil: this.form.value.nomPerfil.trim(),
        descPerfil: this.form.value.descPerfil.trim(),
      };

      const id = this.form.value.id;
      this.loading = true;
      if (id) {
        this.perfilService
          .update(id, data)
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
              this.alertService.success('¡Éxito!', 'Perfíl actualizado correctamente');
            },
            error: (err) => {
              this.alertService.error(
                'Error',
                err.error?.message || 'No se pudo actualizar el perfíl'
              );
            },
          });
      } else {
        this.perfilService
          .register(data)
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
              this.alertService.success('¡Existo!', 'Perfíl registrado exitosamente');
            },
            error: (err) => {
              this.alertService.error(
                'Error',
                err.error?.message || 'No se pudo registrar el perfíl'
              );
            },
          });
      }
    } else {
      this.ValidForm();
      console.log('Formulario invalido');
    }
  }
  onDelete(id: number) {
    this.alertService
      .confirm('¿Estás seguro?', 'El registro será eliminado definitivamente')
      .then((result) => {
        if (!result) return;
        this.perfilService.delete(id).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'El perfíl se eliminó correctamente');
            this.listar();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo eliminar el perfíl.'
            );
          },
        });
      });
  }
  onToggleState(id: number) {
    this.alertService
      .confirm('¿Estas seguro?', 'El estado del perfil será modificado')
      .then((result) => {
        if (!result) return;
        this.perfilService.toggleState(id).subscribe({
          next: (res) => {
            this.alertService.success('¡Éxito!', 'El estado del perfíl se modificó correctamente');
            this.listar();
            this.closeModalInfo();
          },
          error: (err) => {
            this.alertService.error(
              '¡Error!',
              err.error?.message || 'No se pudo cambiar el estado del perfíl'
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
}
