import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { PacientesComponent } from '../../pacientes/pacientes.component';
import { Cliente } from 'apps/frontend/src/app/core/services/cliente.service';

@Component({
  selector: 'app-detalle-cliente',
  standalone: true,
  imports: [CommonModule, PacientesComponent],
  templateUrl: './detalle-cliente.component.html',
  styleUrls: ['./detalle-cliente.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DetalleClienteComponent implements OnChanges {
  @Input() cliente: Cliente | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    // Si se selecciona un nuevo cliente, simplemente se actualiza la entrada.
    // El componente PacientesComponent se encarga de filtrar sus pacientes.
  }
}
