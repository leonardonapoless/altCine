import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { Filme } from '../Filme';
import { Sessao } from '../Sessao';

interface ImdbSuggestionItem {
  id?: string;
  l?: string;
  qid?: string;
  y?: number;
  i?: {
    imageUrl?: string;
    width?: number;
    height?: number;
  };
}

interface ImdbSuggestionResponse {
  d?: ImdbSuggestionItem[];
}

@Injectable({
  providedIn: 'root'
})
export class FilmeService {
  readonly urlAPI = 'http://localhost:3000/filmes';
  readonly urlSessoesAPI = 'http://localhost:3000/sessoes';
  private http = inject(HttpClient);

  static capaFallbackLocal(filme?: Filme | null): string {
    const id = String(filme?.id || 'f1');
    return /^f\d+$/.test(id) && id !== 'f1' ? `img/filmes/capa-${id}.jpg` : 'img/capa-sometimes.jpg';
  }

  static aplicarCapaFallback(evento: Event, filme?: Filme | null): void {
    const img = evento.target as HTMLImageElement | null;
    if (!img || img.dataset['fallbackAplicado'] === '1') {
      return;
    }
    img.dataset['fallbackAplicado'] = '1';
    img.src = FilmeService.capaFallbackLocal(filme);
  }

  getFilmes(): Observable<Filme[]> {
    return this.http.get<Filme[]>(this.urlAPI);
  }

  getFilmeById(id: string): Observable<Filme> {
    return this.http.get<Filme>(`${this.urlAPI}/${encodeURIComponent(id)}`);
  }

  getSessoes(): Observable<Sessao[]> {
    return this.http.get<Sessao[]>(this.urlSessoesAPI);
  }

  getSessoesPorFilme(filmeId: string): Observable<Sessao[]> {
    const params = new HttpParams().set('filmeId', filmeId);
    return this.http.get<Sessao[]>(this.urlSessoesAPI, { params });
  }

  incluirFilme(filme: Filme): Observable<Filme> {
    const dadosFilme: Filme = { ...filme };
    delete dadosFilme.id;
    return this.http.post<Filme>(this.urlAPI, dadosFilme);
  }

  atualizarFilme(id: string, dados: Partial<Filme>): Observable<Filme> {
    return this.http.patch<Filme>(`${this.urlAPI}/${encodeURIComponent(id)}`, dados);
  }

  excluirFilme(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlAPI}/${encodeURIComponent(id)}`);
  }

  incluirSessao(sessao: Omit<Sessao, 'id'> & { id?: string }): Observable<Sessao> {
    const dadosSessao: Omit<Sessao, 'id'> & { id?: string } = { ...sessao };
    delete dadosSessao.id;
    return this.http.post<Sessao>(this.urlSessoesAPI, dadosSessao);
  }

  atualizarSessao(id: string, dados: Partial<Sessao>): Observable<Sessao> {
    return this.http.patch<Sessao>(`${this.urlSessoesAPI}/${encodeURIComponent(id)}`, dados);
  }

  excluirSessao(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlSessoesAPI}/${encodeURIComponent(id)}`);
  }

  urlThumbYoutube(youtubeId?: string): string {
    const idLimpo = (youtubeId || '').trim();
    if (!idLimpo) {
      return 'img/trailer-sometimes.jpg';
    }
    return `https://i.ytimg.com/vi/${encodeURIComponent(idLimpo)}/maxresdefault.jpg`;
  }

  buscarCapaHD(titulo: string, ano?: string): Observable<string | null> {
    const termo = titulo.trim().toLowerCase();
    if (termo.length < 2) {
      return of(null);
    }
    const anoNum = Number(ano);
    const url = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(termo)}.json`;
    return this.http.get<ImdbSuggestionResponse>(url).pipe(
      map((res) => {
        const candidatos = (res?.d || []).filter((item) => item.qid === 'movie' && item.i?.imageUrl);
        if (candidatos.length === 0) {
          return null;
        }
        const matchAno = Number.isFinite(anoNum)
          ? candidatos.find((item) => item.y === anoNum || item.y === anoNum - 1 || item.y === anoNum + 1)
          : undefined;
        const escolhido = matchAno || candidatos[0];
        const rawUrl = escolhido.i?.imageUrl || '';
        if (!rawUrl) {
          return null;
        }
        const width = Number(escolhido.i?.width || 0);
        if (width > 1200 && rawUrl.includes('._V1_.jpg')) {
          return rawUrl.replace('._V1_.jpg', '._V1_FMjpg_UX1200_.jpg');
        }
        return rawUrl;
      }),
      catchError(() => of(null))
    );
  }
}
