import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit, inject } from '@angular/core';
import { VacunaComponent } from '../../vacuna/vacuna.component';
import { ConsultaComponent } from '../../consulta/consulta.component';
import { Cliente, ClienteService } from 'apps/frontend/src/app/core/services/cliente.service';
import { ConsultaService } from 'apps/frontend/src/app/core/services/consulta.service';
import { VacunaService } from 'apps/frontend/src/app/core/services/vacuna.service';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-detalle-paciente',
  standalone: true,
  imports: [
    CommonModule, VacunaComponent,
    ConsultaComponent,
    MatCardModule,
    MatTabsModule
  ],
  templateUrl: './detalle-paciente.component.html',
  styleUrls: ['./detalle-paciente.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetallePacienteComponent implements OnInit {
  @Input() paciente: any;
  cliente?: Cliente;

  private clienteService = inject(ClienteService);
  private vacunaService = inject(VacunaService);
  private consultaService = inject(ConsultaService);

  vacunas: any[] = [];
  consultas: any[] = [];

  ngOnInit() {
    if (this.paciente) {
      this.cargarDatos();
    }
  }

  cargarDatos() {
    // Obtener datos del cliente
    this.clienteService.getAll().subscribe(clientes => {
      this.cliente = clientes.find(c => c.id_cliente === this.paciente.id_cliente);
    });

    // Filtrar vacunas del paciente
    this.vacunaService.getAll().subscribe(vs => {
      this.vacunas = vs.filter(v => v.id_paciente === this.paciente.id_paciente);
    });

    // Filtrar consultas del paciente
    this.consultaService.getAll().subscribe(cs => {
      this.consultas = cs.filter(c => c.id_paciente === this.paciente.id_paciente);
    });
  }
}
