import { ChangeDetectorRef, Component, inject, NgZone, ViewChild } from '@angular/core';
import { PageTitle } from '../../../shared/globalcomponents/page-title/page-title';
import { CustomTextField } from '../../../shared/components/custom-inputs/custom-text-field/custom-text-field';
import { SelectOptions } from '../../../core/interfaces/select-options';
import { CustomSelect } from '../../../shared/components/custom-inputs/custom-select/custom-select';
import { Button } from '../../../shared/components/custom-buttons/button/button';
import { TramiteByPago } from '../../../core/models/pago';
import { NgxPaginationModule } from 'ngx-pagination';
import { CommonModule } from '@angular/common';
import { PagoPipe } from '../../../shared/pipes/pago-pipe';
import { UsuarioService } from '../../../core/services/httpservices/usuario.service';
import { AlertService } from '../../../core/services/genericservices/alert.service';
import { PagoService } from '../../../core/services/httpservices/pago.service';
import { GenericListService } from '../../../core/services/genericservices/generic-list.service';
import { Divider } from '../../../shared/globalcomponents/divider/divider';
import { DialogModal } from '../../../shared/globalcomponents/dialog-modal/dialog-modal';
import { firstValueFrom } from 'rxjs';

declare const MercadoPago: any;

@Component({
  selector: 'app-pagos',
  imports: [
    PageTitle,
    CustomTextField,
    CustomSelect,
    Button,
    NgxPaginationModule,
    CommonModule,
    PagoPipe,
    Divider,
    DialogModal,
  ],
  templateUrl: './pagos.html',
  styleUrl: './pagos.css',
})
export default class Pagos {
  private usuarioService = inject(UsuarioService);
  private alertService = inject(AlertService);
  private pagoService = inject(PagoService);
  private genericListService = inject(GenericListService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  @ViewChild('TextFieldSearchText') TextFieldSearchText!: CustomTextField;
  @ViewChild('SelectEstados') SelectEstados!: CustomSelect;
  @ViewChild('DialogModalInfoPago') DialogModalInfoPago!: DialogModal;
  @ViewChild('DialogModalRealizarPago') DialogModalRealizarPago!: DialogModal;

  FilterText: string = '';
  itemsPerPage = 5;
  inicioRegistro: number = 1;
  CurrentPage: number = 1;
  lstEstados: SelectOptions[] = [];
  lstTramitesByPago: TramiteByPago[] = [];
  filtroEstado: number | null = null;
  pago?: TramiteByPago | null;
  comision: number = 0;
  lstTipoDocumento: SelectOptions[] = [];
  loading: boolean = false;

  async ngOnInit() {
    this.lstEstados = await this.genericListService.getEstado();
    this.listar();
  }

  openModal(id: number) {
    this.pago = null;
    this.pagoService.get(id).subscribe((pago) => {
      this.zone.run(() => {
        this.pago = pago;
        this.cdr.detectChanges();
      });
      if (this.DialogModalInfoPago) {
        this.DialogModalInfoPago.openModal();
      }
    });
  }

  openModalRealizarPago(id: number) {
    this.pago = null;
    this.lstTipoDocumento = this.genericListService.getTipoDocumento();
    this.pagoService.get(id).subscribe((pago) => {
      this.zone.run(() => {
        this.pago = pago;
        this.cdr.detectChanges();
      });
      if (this.DialogModalRealizarPago) {
        this.DialogModalRealizarPago.openModal();
      }
    });
  }

  closeModal() {
    if (this.DialogModalInfoPago) {
      this.DialogModalInfoPago.closeModal();
    }
  }
  closeModalRealizarPago() {
    if (this.DialogModalRealizarPago) {
      this.DialogModalRealizarPago.closeModal();
    }
  }

  onFilterTextChange(value: string) {
    this.CurrentPage = 1;
    this.actualizarRangoRegistros();
    this.FilterText = value;
  }

  onEstadoChange(value: number | null) {
    this.filtroEstado = value;
  }

  actualizarRangoRegistros() {
    this.inicioRegistro = (this.CurrentPage - 1) * this.itemsPerPage + 1;
  }

  onCleanFilters() {
    this.TextFieldSearchText.reset();
    this.SelectEstados.reset();
  }

  listar() {
    const idUsuarioRaw = this.usuarioService.getIdUsuario();

    if (!idUsuarioRaw) {
      this.alertService.error('Error', 'Usuario no identificado');
      return;
    }

    const idUsuario = idUsuarioRaw;

    this.pagoService.listPagosByUsuario(idUsuario).subscribe((data) => {
      this.lstTramitesByPago = data.slice();
      this.cdr.detectChanges();
      this.actualizarRangoRegistros();
    });
  }

  async initMercadoPago() {
    if (!this.pago) return;
    this.loading = true;
    this.cdr.detectChanges();
    try {
      const body = {
        monto: this.pago.pago.montoPago + this.comision,
        descripcion: this.pago.pago.descPago || 'Pago sin descripción',
        idPago: this.pago.pago.idPago,
      };

      const response: any = await firstValueFrom(this.pagoService.creaPreferencia(body));

      const mp = new MercadoPago('APP_USR-a86eaa0f-c9c7-4180-afd7-8c24c751b4ba', {
        locale: 'es-PE',
        test: true,
      });

      mp.checkout({
        preference: {
          id: response.preferenceId,
        },
        autoOpen: true,
      });
    } catch (error) {
      this.alertService.error('Error', 'No se pudo iniciar el pago');
      console.error(error);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}
