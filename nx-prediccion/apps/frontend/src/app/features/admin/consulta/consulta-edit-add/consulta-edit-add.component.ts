// apps/frontend/src/app/features/admin/consulta/consulta-edit-add/consulta-edit-add.component.ts

import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  Inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialog,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import { ClienteService, Cliente } from '../../../../core/services/cliente.service';
import { ConsultaService, Consulta } from '../../../../core/services/consulta.service';
import { PacienteService, Paciente } from '../../../../core/services/paciente.service';
import { SintomaService, Sintoma } from '../../../../core/services/sintoma.service';

import { SintomaEditAddComponent } from './sintoma-edit-add/sintoma-edit-add.component';
import { AlertaComponent } from 'apps/frontend/src/app/shared/components/alerta/alerta.component';

@Component({
  selector: 'app-consulta-edit-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './consulta-edit-add.component.html',
  styleUrls: ['./consulta-edit-add.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsultaEditAddComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private pacienteService = inject(PacienteService);
  private consultaService = inject(ConsultaService);
  private sintomaService = inject(SintomaService);
  private dialogRef = inject(MatDialogRef<ConsultaEditAddComponent>);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);

  /**
   * Puede recibir:
   * - Consulta para editar
   * - id_paciente para autollenado desde DetallePaciente
   * - ultimaConsulta para autocompletar signos
   */
  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { consulta?: Consulta; id_paciente?: number; ultimaConsulta?: Consulta } | null
  ) {}

  form!: FormGroup;
  clientes: Cliente[] = [];
  pacientes: Paciente[] = [];
  sintomas: Sintoma[] = [];
  modoEditar = false;

  ngOnInit(): void {
    this.cargarDatosBase();
    this.configurarFormulario();
  }

  // ================================================================
  // 🔹 Cargar clientes y síntomas
  // ================================================================
  private cargarDatosBase(): void {
    this.clienteService.getAll().subscribe((c) => (this.clientes = c));
    this.sintomaService.getAll().subscribe((s) => (this.sintomas = s));
  }

  // ================================================================
  // 🔹 CONFIGURAR FORMULARIO
  // ================================================================
  private configurarFormulario(): void {
    this.form = this.fb.group({
      id_consulta: [null],
      id_cliente: [null, Validators.required],
      id_paciente: [null, Validators.required],
      fecha_consulta: ['', Validators.required],
      estado_consulta: [0, Validators.required],

      edad: ['', Validators.required],
      temperatura: ['', Validators.required],
      fc: ['', Validators.required],
      fr: ['', Validators.required],
      hidratacion: ['', Validators.required],
      mucosas: ['', Validators.required],
      tiempo_relleno_capilar: ['', Validators.required],
      spo2: ['', Validators.required],
      glucosa: ['', Validators.required],
      presion_arterial: ['', Validators.required],

      anamnesis: ['', Validators.required],
      caracteristica: ['', Validators.required],

      id_sintoma: [[], Validators.required],
      otros: [''],
    });

    // ================================================================
    // 🔥 MODO EDITAR
    // ================================================================
    if (this.data?.consulta) {
      this.modoEditar = true;

      const c = this.data.consulta;
      const fecha = new Date(c.fecha_consulta).toISOString().substring(0, 10);

      this.form.patchValue({
        ...c,
        fecha_consulta: fecha,
      });

      this.pacienteService.getById(c.id_paciente).subscribe((p) => {
        if (p) {
          this.form.patchValue({ id_cliente: p.id_cliente });
          this.cargarPacientes(p.id_cliente);
        }
      });

      return;
    }

    // ================================================================
    // 🔥 MODO NUEVO DESDE LISTA NORMAL
    // ================================================================
    if (!this.data?.id_paciente) {
      const hoy = new Date().toISOString().substring(0, 10);
      this.form.patchValue({ fecha_consulta: hoy });
      return;
    }

    // ================================================================
    // 🔥 MODO NUEVO DESDE DetallePaciente → AUTOCOMPLETAR
    // ================================================================
    const idPaciente = this.data.id_paciente;
    this.form.patchValue({ id_paciente: idPaciente });

    this.pacienteService.getById(idPaciente).subscribe((p) => {
      if (!p) return;

      this.form.patchValue({ id_cliente: p.id_cliente });
      this.cargarPacientes(p.id_cliente);
    });

    // Autollenado de fecha
    const hoy = new Date().toISOString().substring(0, 10);
    this.form.patchValue({ fecha_consulta: hoy });

    // Autollenado de signos vitales desde última consulta
    if (this.data?.ultimaConsulta) {
      const u = this.data.ultimaConsulta;

      this.form.patchValue({
        edad: u.edad,
        temperatura: u.temperatura,
        fc: u.fc,
        fr: u.fr,
        hidratacion: u.hidratacion,
        mucosas: u.mucosas,
        tiempo_relleno_capilar: u.tiempo_relleno_capilar,
        spo2: u.spo2,
        glucosa: u.glucosa,
        presion_arterial: u.presion_arterial,
      });
    }

    // No tocamos síntomas ni anamnesis
  }

  // ================================================================
  // 🔹 Cargar pacientes por cliente
  // ================================================================
  private cargarPacientes(clienteId: number): void {
    this.pacienteService.getAll().subscribe((p) => {
      this.pacientes = p.filter((pa) => pa.id_cliente === clienteId);
    });
  }

  // ================================================================
  // 🔹 CRUD Síntomas
  // ================================================================
  crearSintoma(): void {
    const dialogRef = this.dialog.open(SintomaEditAddComponent, {
      width: '400px',
      data: null,
    });

    dialogRef.afterClosed().subscribe((nuevo: Sintoma | null) => {
      if (nuevo) this.sintomaService.getAll().subscribe((s) => (this.sintomas = s));
    });
  }

  editarSintoma(s: Sintoma, event: Event): void {
    event.stopPropagation();
    const dialogRef = this.dialog.open(SintomaEditAddComponent, {
      width: '400px',
      data: { ...s },
    });

    dialogRef.afterClosed().subscribe((editado: Sintoma | null) => {
      if (editado) this.sintomaService.getAll().subscribe((s) => (this.sintomas = s));
    });
  }

  eliminarSintoma(s: Sintoma, event: Event): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(AlertaComponent, {
      data: {
        mensaje: `¿Deseas eliminar el síntoma "${s.sintoma}"?`,
        tipo: 'confirmacion',
      },
      width: '400px',
    });

    dialogRef.afterClosed().subscribe((confirmado) => {
      if (!confirmado) return;

      this.sintomaService.delete(s.id_sintoma).subscribe(() => {
        this.sintomas = this.sintomas.filter((x) => x.id_sintoma !== s.id_sintoma);
      });
    });
  }

  // ================================================================
  // 🔹 GUARDAR CONSULTA
  // ================================================================
  guardar(): void {
    if (this.form.invalid) {
      this.dialog.open(AlertaComponent, {
        data: {
          titulo: 'Formulario incompleto',
          mensaje: 'Completa todos los campos.',
          tipo: 'advertencia',
        },
        width: '400px',
      });
      return;
    }

    const fv = this.form.value;

    const body = {
      edad: Number(fv.edad),
      temperatura: Number(fv.temperatura),
      fc: Number(fv.fc),
      fr: Number(fv.fr),
      spo2: Number(fv.spo2),
      glucosa: Number(fv.glucosa),

      hidratacion: fv.hidratacion,
      mucosas: fv.mucosas,
      tiempo_relleno_capilar: fv.tiempo_relleno_capilar,

      presion_arterial: fv.presion_arterial,
      anamnesis: fv.anamnesis,
      caracteristica: fv.caracteristica,
      otros: fv.otros,

      fecha_consulta: fv.fecha_consulta,
      estado_consulta: Number(fv.estado_consulta),
      id_paciente: Number(fv.id_paciente),

      id_sintoma: fv.id_sintoma,
    };

    if (this.modoEditar && fv.id_consulta) {
      this.consultaService
        .update(fv.id_consulta, body)
        .subscribe(() => this.dialogRef.close(true));
    } else {
      this.consultaService.add(body).subscribe(() => this.dialogRef.close(true));
    }
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
