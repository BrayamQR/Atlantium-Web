import { Component } from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { RouterModule } from '@angular/router';
import Usuarios from './usuarios/usuarios';
import { Perfiles } from './perfiles/perfiles';
import { Permisos } from './permisos/permisos';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-administracion',
  imports: [PageTitle, RouterModule, Usuarios, Perfiles, Permisos, CommonModule],
  templateUrl: './administracion.html',
  styleUrl: './administracion.css',
})
export default class Administracion {
  selectedTab: 'usuarios' | 'perfiles' | 'permisos' = 'usuarios';

  ngOnInit() {
    const savedTab = localStorage.getItem('admin-selected-tab');
    if (savedTab === 'usuarios' || savedTab === 'perfiles' || savedTab === 'permisos') {
      this.selectedTab = savedTab;
    }
  }

  selectTab(tab: 'usuarios' | 'perfiles' | 'permisos') {
    this.selectedTab = tab;
    localStorage.setItem('admin-selected-tab', tab);
  }

  ngOnDestroy() {
    localStorage.removeItem('admin-selected-tab');
  }
}
