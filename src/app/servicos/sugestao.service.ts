import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Sugestao } from '../Sugestao';

@Injectable({
  providedIn: 'root'
})
export class SugestaoService {
  readonly urlAPI = 'http://localhost:3000/sugestoes';
  private http = inject(HttpClient);

  getSugestoes(): Observable<Sugestao[]> {
    return this.http.get<Sugestao[]>(this.urlAPI);
  }

  enviarSugestao(sugestao: Sugestao): Observable<Sugestao> {
    const dadosSugestao: Sugestao = {
      ...sugestao,
      dataCriacao: sugestao.dataCriacao || new Date().toISOString()
    };
    delete dadosSugestao.id;
    return this.http.post<Sugestao>(this.urlAPI, dadosSugestao);
  }

  excluirSugestao(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlAPI}/${encodeURIComponent(id)}`);
  }
}
