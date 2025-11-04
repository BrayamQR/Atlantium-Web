import { ChangeDetectorRef, Component, ElementRef, inject, ViewChild } from '@angular/core';
import { PerfilService } from '../../../../core/services/httpservices/perfil.service';
import { MenuService } from '../../../../core/services/httpservices/menu.service';
import { PerfilCompleto } from '../../../../core/models/perfil';
import { CommonModule } from '@angular/common';
import { Menu, Permiso } from '../../../../core/interfaces/menu';
import { CustomCheckbox } from '../../../../shared/components/custom-inputs/custom-checkbox/custom-checkbox';
import { Button } from '../../../../shared/components/custom-buttons/button/button';
import { AlertService } from '../../../../core/services/genericservices/alert.service';
import { CustomTextField } from '../../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { PerfilPipe } from '../../../../shared/pipes/perfil-pipe';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-permisos',
  imports: [CommonModule, CustomCheckbox, Button, CustomTextField, PerfilPipe],
  templateUrl: './permisos.html',
  styleUrl: './permisos.css',
})
export class Permisos {
  private perfilService = inject(PerfilService);
  private cdr = inject(ChangeDetectorRef);
  private menuService = inject(MenuService);
  private alertService = inject(AlertService);

  @ViewChild('permisosSection') permisosSection!: ElementRef;

  lstPerfiles: PerfilCompleto[] = [];
  lstMenus: Menu[] = [];
  lstMenusByPerfil: Menu[] = [];
  originalMenusByPerfil: Menu[] = [];
  selectedTab: number | null = null;
  perfil?: PerfilCompleto | null;
  menusChecked = new Set<number>();
  permisosCount: Record<number, number> = {};
  loading: boolean = false;
  FilterText: string = '';

  ngOnInit() {
    this.listarPerfil();
    this.listarMenu();
  }

  listarPerfil() {
    this.perfilService.list().subscribe((data) => {
      this.lstPerfiles = data.slice();

      const savedTab = localStorage.getItem('selectedPerfil');
      const savedId = savedTab ? Number(savedTab) : null;

      if (savedId && this.lstPerfiles.some((p) => p.idPerfil === savedId)) {
        this.selectedTab = savedId;
      } else if (this.lstPerfiles.length > 0) {
        this.selectedTab = this.lstPerfiles[0].idPerfil;
      }

      if (this.selectedTab !== null) {
        this.mostrarPerfil(this.selectedTab);
        this.cdr.detectChanges();
      }
      this.cdr.detectChanges();
    });
  }

  listarMenu() {
    this.menuService.listAll().subscribe((data) => {
      this.lstMenus = data.slice();
      this.cdr.detectChanges();
    });
  }

  listarMenusByPerfil(id: number) {
    this.lstMenusByPerfil = [];
    this.menuService.listMenu(id).subscribe((data) => {
      this.lstMenusByPerfil = data.slice();
      this.originalMenusByPerfil = JSON.parse(JSON.stringify(data));

      this.permisosCount[id] = this.lstMenusByPerfil.length;

      this.cdr.detectChanges();
    });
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

  selectTab(tab: number) {
    this.perfil = null;
    this.selectedTab = tab;
    localStorage.setItem('selectedPerfil', String(tab));
    this.mostrarPerfil(tab);
    this.cdr.detectChanges();
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        this.scrollToPermisos();
      }, 100);
    }
  }

  mostrarPerfil(id: number) {
    this.perfil = null;
    this.perfilService.get(id).subscribe((perfil) => {
      this.perfil = perfil;
      this.selectedTab = id;
      this.listarMenusByPerfil(id);
      this.cdr.detectChanges();
    });
  }
  isMenuChecked(idMenu: number): boolean {
    return this.lstMenusByPerfil.some((m) => m.idMenu === idMenu);
  }

  onMenuToggle(idMenu: number, checked: boolean) {
    idMenu = Number(idMenu);

    if (checked) {
      const exists = this.lstMenusByPerfil.some((m) => Number(m.idMenu) === idMenu);
      if (!exists) {
        this.lstMenusByPerfil.push({ idMenu } as Menu);
      }
      this.menusChecked.add(idMenu);
    } else {
      const idx = this.lstMenusByPerfil.findIndex((m) => Number(m.idMenu) === idMenu);
      if (idx !== -1) {
        this.lstMenusByPerfil.splice(idx, 1);
      }
      this.menusChecked.delete(idMenu);
    }

    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    localStorage.removeItem('selectedPerfil');
  }

  grabarPermisos() {
    if (!this.selectedTab) return;

    const originalSet = new Set<number>(this.originalMenusByPerfil.map((m) => Number(m.idMenu)));
    const currentSet = new Set<number>(this.lstMenusByPerfil.map((m) => Number(m.idMenu)));

    const cambios: Permiso[] = [];

    for (const id of currentSet) {
      if (!originalSet.has(id)) {
        cambios.push({
          idPerfil: this.selectedTab,
          idMenu: id,
          activarPermiso: true,
        });
      }
    }

    for (const id of originalSet) {
      if (!currentSet.has(id)) {
        cambios.push({
          idPerfil: this.selectedTab,
          idMenu: id,
          activarPermiso: false,
        });
      }
    }

    this.alertService
      .confirm('¿Estás seguro?', 'Se modificarán los permisos del perfíl.')
      .then((result) => {
        if (!result) return;
        this.loading = true;
        this.menuService
          .upsertPermissions(cambios)
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (res) => {
              this.alertService.success('¡Éxito!', 'Permisos actualizados correctamente.');
              this.listarMenusByPerfil(this.selectedTab!);
            },
            error: (err) => {
              this.alertService.error(
                '¡Error!',
                err.error?.message || 'No se pudieron actualizar los permisos.'
              );
            },
          });
      });
  }
  private scrollToPermisos() {
    if (this.permisosSection) {
      this.permisosSection.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }
  onFilterTextChange(value: string) {
    this.FilterText = value;
  }

  onRestoreValues(idMenu: number) {
    this.isMenuChecked(idMenu);
  }
}
