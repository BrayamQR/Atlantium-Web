import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from '../../../../core/services/genericservices/alert.service';

@Component({
  selector: 'app-pago-existoso',
  imports: [],
  templateUrl: './pago-existoso.html',
  styleUrl: './pago-existoso.css',
})
export default class PagoExistoso {
  private router = inject(Router);

  ngOnInit() {
    setTimeout(() => {
      this.router.navigate(['/dashboard/pagos']);
    }, 2000);
  }
}
