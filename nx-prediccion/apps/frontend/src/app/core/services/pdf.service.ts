import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pdf {
  id_pdf: number;
  pdf: string;
  id_examen: number;
}

@Injectable({
  providedIn: 'root'
})
export class PdfService {
  private api = 'http://localhost:3000/api/pdf';

  constructor(private http: HttpClient) {}

  getAllPdfs(): Observable<Pdf[]> {
    return this.http.get<Pdf[]>(this.api);
  }

  getPdfsByExam(id_examen: number): Observable<Pdf[]> {
    return this.http.get<Pdf[]>(`${this.api}/examen/${id_examen}`);
  }

  addPdf(pdf: string, id_examen: number): Observable<Pdf> {
    return this.http.post<Pdf>(this.api, {
      pdf,
      id_examen,
    });
  }

  delete(id: number): Observable<Pdf> {
    return this.http.delete<Pdf>(`${this.api}/${id}`);
  }
}
