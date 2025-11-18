import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-pdf',
  standalone: true,
  imports: [
    CommonModule,
  ],
  templateUrl: './pdf.component.html',
  styleUrl: './pdf.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfComponent { }
