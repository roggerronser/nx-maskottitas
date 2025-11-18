import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ExamenService, Examen } from 'apps/frontend/src/app/core/services/examen.service';
import { PdfService } from 'apps/frontend/src/app/core/services/pdf.service';
import { AlertaComponent } from 'apps/frontend/src/app/shared/components/alerta/alerta.component';

@Component({
  selector: 'app-examen-edit-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './examen-edit-add.component.html',
  styleUrls: ['./examen-edit-add.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamenEditAddComponent implements OnInit {
  form!: FormGroup;
  archivosSeleccionados: File[] = [];
  pdfsAsociados: string[] = [];
  titulo = signal<string>('Agregar Examen');

  constructor(
    private fb: FormBuilder,
    private examenService: ExamenService,
    private pdfService: PdfService,
    private dialogRef: MatDialogRef<ExamenEditAddComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: { examen?: Examen; id_consulta: number }
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      tipo_examen: [this.data.examen?.tipo_examen || '', Validators.required],
      diagnt_presuntivo: [this.data.examen?.diagnt_presuntivo || '', Validators.required],
    });

    if (this.data.examen) {
      this.titulo.set('Editar Examen');

      this.pdfService.getPdfsByExam(this.data.examen.id_examen).subscribe(pdfs => {
        this.pdfsAsociados = pdfs.map(p => p.pdf);
      });
    }
  }

  onArchivosSeleccionados(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      Array.from(input.files).forEach(file => {
        this.archivosSeleccionados.push(file);
        this.pdfsAsociados.push(file.name);
      });
    }
  }

  quitarPdf(index: number) {
    this.archivosSeleccionados.splice(index, 1);
    this.pdfsAsociados.splice(index, 1);
  }

  guardar() {
    if (this.form.invalid) return;

    const accion = this.data.examen ? 'editar' : 'agregar';

    const confirmRef = this.dialog.open(AlertaComponent, {
      data: {
        mensaje:
          accion === 'editar'
            ? '¿Desea guardar los cambios del examen y sus archivos?'
            : '¿Desea agregar este nuevo examen con sus archivos?',
      },
    });

    confirmRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado) return;

      if (this.data.examen) this.guardarExamenExistente();
      else this.guardarNuevoExamen();
    });
  }

  private guardarNuevoExamen() {
    const body: Omit<Examen, 'id_examen'> = {
      tipo_examen: this.form.value.tipo_examen,
      diagnt_presuntivo: this.form.value.diagnt_presuntivo,
      id_consulta: this.data.id_consulta,
    };

    // BACKEND CREA EL EXAMEN Y DEVUELVE EL ID
    this.examenService.create(body).subscribe(examenCreado => {
      this.subirYGuardarPdfs(examenCreado.id_examen);
      this.dialogRef.close(true);
    });
  }

  private guardarExamenExistente() {
    const examenData: Examen = {
      ...this.form.value,
      id_examen: this.data.examen!.id_examen,
      id_consulta: this.data.id_consulta,
    };

    this.examenService.update(examenData.id_examen, examenData).subscribe(() => {
      this.subirYGuardarPdfs(examenData.id_examen);
      this.dialogRef.close(true);
    });
  }

  private subirYGuardarPdfs(id_examen: number) {
    this.archivosSeleccionados.forEach(file => {
      // simula upload o usa real
      this.examenService.upload(file).subscribe(res => {
        this.pdfService.addPdf(res.filename, id_examen).subscribe();
      });
    });
  }

  cancelar() {
    this.dialogRef.close(false);
  }
}
