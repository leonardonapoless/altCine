import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Review } from '../Review';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  readonly urlAPI = 'http://localhost:3000/reviews';
  private http = inject(HttpClient);

  getReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(this.urlAPI);
  }

  getReviewsPorFilme(filmeId: string): Observable<Review[]> {
    const params = new HttpParams().set('filmeId', filmeId);
    return this.http.get<Review[]>(this.urlAPI, { params });
  }

  getReviewsPorUsuario(usuarioId: string): Observable<Review[]> {
    const params = new HttpParams().set('usuarioId', usuarioId);
    return this.http.get<Review[]>(this.urlAPI, { params });
  }

  incluirReview(review: Review): Observable<Review> {
    const dadosReview: Review = { ...review };
    delete dadosReview.id;
    return this.http.post<Review>(this.urlAPI, dadosReview);
  }

  atualizarReview(id: string, dados: Partial<Review>): Observable<Review> {
    return this.http.patch<Review>(`${this.urlAPI}/${encodeURIComponent(id)}`, dados);
  }

  excluirReview(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlAPI}/${encodeURIComponent(id)}`);
  }
}
