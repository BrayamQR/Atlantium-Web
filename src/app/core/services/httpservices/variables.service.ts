import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Variables } from '../../models/variables';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class VariablesService {
  private apiUrl = `${environment.apiUrl}/var`;
  private http = inject(HttpClient);

  findBYName(name: string): Observable<Variables & { valorConvertido: string | number | boolean }> {
    return this.http
      .get<Variables>(`${this.apiUrl}/${name}`)
      .pipe(map((variable) => this.convertirValor(variable)));
  }

  private convertirValor(
    variable: Variables
  ): Variables & { valorConvertido: string | number | boolean } {
    if (!variable) return variable as any;

    let valor: string | number | boolean;

    switch (variable.tipoVariable.toLowerCase()) {
      case 'int':
      case 'integer':
        valor = parseInt(variable.valorVariable, 10);
        break;
      case 'float':
      case 'double':
        valor = parseFloat(variable.valorVariable);
        break;
      case 'boolean':
      case 'bool':
        valor = variable.valorVariable.toLowerCase() === 'true';
        break;
      case 'string':
      default:
        valor = String(variable.valorVariable);
        break;
    }

    return {
      ...variable,
      valorConvertido: valor,
    };
  }
}
