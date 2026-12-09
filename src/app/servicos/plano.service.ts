import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Plano } from '../Plano';

@Injectable({
  providedIn: 'root'
})
export class PlanoService {
  readonly urlAPI = 'http://localhost:3000/planos';
  private http = inject(HttpClient);

  getPlanos(): Observable<Plano[]> {
    return this.http.get<Plano[]>(this.urlAPI).pipe(
      map((planos) => [...planos].sort((a, b) => a.ordem - b.ordem))
    );
  }
}
