import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';

import { Paciente, PacienteService } from '../../../../core/services/paciente.service';
import { TipoVacuna, TipoVacunaService } from '../../../../core/services/tipo-vacuna.service';
import { Vacuna, VacunaService } from '../../../../core/services/vacuna.service';
import { Cliente, ClienteService } from '../../../../core/services/cliente.service';
import { AlertaComponent } from '../../../../shared/components/alerta/alerta.component';
import { TipoVacunaComponent } from './tipo-vacuna/tipo-vacuna.component';

@Component({
  selector: 'app-vacuna-edit-add',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'es-PE' }],
  templateUrl: './vacuna-edit-add.component.html',
  styleUrls: ['./vacuna-edit-add.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VacunaEditAddComponent implements OnInit {

  vacuna: Vacuna = {
    id_vacuna: 0,
    temperatura_vacuna: '',
    fc_vacuna: '',
    fr_vacuna: '',
    mucosa_vacuna: '',
    aplicacion_vacuna: '',
    fecha_vacuna: new Date(),
    proxima_vacuna: new Date(),
    estado_vacuna: 0,
    id_tipo_vacuna: [],
    id_paciente: 0,
  };

  modo: 'add' | 'edit' = 'add';

  tiposVacuna = signal<TipoVacuna[]>([]);
  pacientes: Paciente[] = [];
  clientes: Cliente[] = [];
  pacientesFiltrados: Paciente[] = [];

  clienteSeleccionado: number | null = null;
  aplicacionesDisponibles: string[] = [];

  datosListos = signal<boolean>(false);

  constructor(
    private vacunaService: VacunaService,
    private tipoVacunaService: TipoVacunaService,
    private pacienteService: PacienteService,
    private clienteService: ClienteService,
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<VacunaEditAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { vacuna?: Vacuna, id_paciente?: number, ultimaVacuna?: Vacuna }
  ) {}

  ngOnInit(): void {
    Promise.all([
      this.tipoVacunaService.getAll().toPromise(),
      this.pacienteService.getAll().toPromise(),
      this.clienteService.getAll().toPromise(),
    ]).then(([tipos, pacientes, clientes]) => {

      this.tiposVacuna.set(tipos || []);
      this.pacientes = pacientes || [];
      this.clientes = clientes || [];

      // ============================================================
      // 🔥 MODO EDICIÓN
      // ============================================================
      if (this.data?.vacuna) {
        this.modo = 'edit';

        const v = structuredClone(this.data.vacuna);
        v.fecha_vacuna = new Date(v.fecha_vacuna);
        v.proxima_vacuna = new Date(v.proxima_vacuna);

        this.vacuna = v;

        const pac = this.pacientes.find(p => p.id_paciente === v.id_paciente);
        if (pac) {
          this.clienteSeleccionado = pac.id_cliente;
          this.filtrarPacientesPorCliente(pac.id_cliente);
          this.actualizarAplicacionesPorEspecie();
        }

        this.datosListos.set(true);
        return;
      }

      // ============================================================
      // 🔥 MODO CREACIÓN (desde DetallePaciente)
      // ============================================================
      if (this.data?.id_paciente) {

        this.modo = 'add';
        this.vacuna.id_paciente = this.data.id_paciente;

        const pac = this.pacientes.find(p => p.id_paciente === this.data.id_paciente);
        if (pac) {
          this.clienteSeleccionado = pac.id_cliente;
          this.filtrarPacientesPorCliente(pac.id_cliente);
          this.actualizarAplicacionesPorEspecie();
        }

        // ========================================================
        // 🔥 AUTOCOMPLETAR CON LA ÚLTIMA VACUNA
        // ========================================================
        if (this.data?.ultimaVacuna) {
          const last = this.data.ultimaVacuna;

          this.vacuna.temperatura_vacuna = last.temperatura_vacuna;
          this.vacuna.fc_vacuna = last.fc_vacuna;
          this.vacuna.fr_vacuna = last.fr_vacuna;
          this.vacuna.mucosa_vacuna = last.mucosa_vacuna;
        }

        this.vacuna.fecha_vacuna = new Date();
        this.vacuna.proxima_vacuna = new Date();

        this.datosListos.set(true);
        return;
      }

      this.datosListos.set(true);
    });
  }

  filtrarPacientesPorCliente(idCliente: number) {
    this.clienteSeleccionado = idCliente;
    this.pacientesFiltrados = this.pacientes.filter(p => p.id_cliente === idCliente);
  }

  actualizarAplicacionesPorEspecie() {
    const paciente = this.pacientes.find(p => p.id_paciente === this.vacuna.id_paciente);
    if (!paciente) return;

    if (paciente.especie.toLowerCase() === 'perro') {
      this.aplicacionesDisponibles = [
        'Puppy Plus',
        'Cuádruple',
        'Quíntuple',
        'Séxtuple',
        'Refuerzo anual',
        'Antirrábica',
      ];
    } else {
      this.aplicacionesDisponibles = [
        'Triple felina',
        'Leucemia',
        'Antirrábica'
      ];
    }
  }

  actualizarTiposPorAplicacion() {
    if (this.modo === 'edit') return;

    const app = this.vacuna.aplicacion_vacuna.toLowerCase();
    const tipos = this.tiposVacuna();

    const seleccion: number[] = [];

    const agregar = (nombres: string[]) => {
      tipos
        .filter(t =>
          nombres.some(n =>
            t.tipo_vacuna.toLowerCase().includes(n.toLowerCase())
          )
        )
        .forEach(t => seleccion.push(t.id_tipo_vacuna));
    };

    if (app.includes('puppy plus')) agregar(['distemper', 'parvovirus']);
    if (app.includes('cuádruple') || app.includes('cuadruple'))
      agregar(['distemper', 'parvovirus', 'hepatitis', 'parainfluenza']);
    if (app.includes('quíntuple') || app.includes('quintuple'))
      agregar(['distemper', 'parvovirus', 'hepatitis', 'parainfluenza', 'leptospira']);
    if (app.includes('séxtuple') || app.includes('sextuple'))
      agregar(['distemper', 'parvovirus', 'hepatitis', 'parainfluenza', 'leptospira', 'rabia']);
    if (app.includes('refuerzo anual'))
      agregar(['distemper', 'parvovirus', 'hepatitis', 'parainfluenza', 'leptospira', 'rabia']);

    if (app.includes('triple felina')) agregar(['rinotraqueitis', 'calicivirus', 'panleucopenia']);
    if (app.includes('leucemia')) agregar(['leucemia']);
    if (app.includes('antirrábica') || app.includes('antirrabica')) agregar(['rabia']);

    this.vacuna.id_tipo_vacuna = seleccion;
  }

  editarTipo(tipo: TipoVacuna) {
    this.dialog.open(TipoVacunaComponent, {
      width: '400px',
      data: { tipo }
    }).afterClosed().subscribe(editado => {
      if (editado) {
        this.tiposVacuna.update(t =>
          t.map(x => x.id_tipo_vacuna === editado.id_tipo_vacuna ? editado : x)
        );
      }
    });
  }

  eliminarTipo(tipo: TipoVacuna) {
    this.dialog.open(AlertaComponent, {
      data: { mensaje: `¿Deseas eliminar "${tipo.tipo_vacuna}"?` }
    }).afterClosed().subscribe(c => {
      if (!c) return;

      this.tipoVacunaService.delete(tipo.id_tipo_vacuna).subscribe(() => {
        this.tiposVacuna.update(t => t.filter(x => x.id_tipo_vacuna !== tipo.id_tipo_vacuna));
        this.vacuna.id_tipo_vacuna =
          this.vacuna.id_tipo_vacuna.filter(id => id !== tipo.id_tipo_vacuna);
      });
    });
  }

  guardarVacuna() {
    const payload = {
      aplicacion_vacuna: this.vacuna.aplicacion_vacuna,
      temperatura_vacuna: this.vacuna.temperatura_vacuna,
      fc_vacuna: this.vacuna.fc_vacuna,
      fr_vacuna: this.vacuna.fr_vacuna,
      mucosa_vacuna: this.vacuna.mucosa_vacuna,
      fecha_vacuna: this.vacuna.fecha_vacuna,
      proxima_vacuna: this.vacuna.proxima_vacuna,
      estado_vacuna: this.vacuna.estado_vacuna,
      id_paciente: this.vacuna.id_paciente,

      tipos_vacuna: this.vacuna.id_tipo_vacuna.map(id => ({ id_tipo_vacuna: id })),
    };

    if (this.modo === 'add') {
      this.vacunaService.add(payload).subscribe(r => this.dialogRef.close(r));

    } else {
      this.vacunaService.update({
        id_vacuna: this.vacuna.id_vacuna,
        ...payload
      }).subscribe(r => this.dialogRef.close(r));
    }
  }

  cancelar() {
    this.dialogRef.close();
  }

  abrirAgregarNuevoTipo() {
    const dialogRef = this.dialog.open(TipoVacunaComponent, {
      width: '400px',
      data: { tipo: null }
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (!resultado) return;

      this.tiposVacuna.update(ts => [...ts, resultado]);

      if (!this.vacuna.id_tipo_vacuna.includes(resultado.id_tipo_vacuna)) {
        this.vacuna.id_tipo_vacuna.push(resultado.id_tipo_vacuna);
      }
    });
  }
}
