import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';
import { Usuario } from '../Usuario';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  readonly urlAPI = 'http://localhost:3000/usuarios';
  private readonly chaveSessao = 'altcine-usuario';
  private http = inject(HttpClient);
  private usuarioAtualSubject = new BehaviorSubject<Usuario | null>(this.lerSessao());
  usuarioAtual$: Observable<Usuario | null> = this.usuarioAtualSubject.asObservable();

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.urlAPI);
  }

  login(nomeUsuario: string, senha: string): Observable<Usuario | null> {
    const nomeLimpo = nomeUsuario.trim().toLowerCase();
    const senhaLimpa = senha.trim();

    if (!nomeLimpo || !senhaLimpa) {
      return of(null);
    }

    const params = new HttpParams().set('nomeUsuario', nomeLimpo);
    return this.http.get<Usuario[]>(this.urlAPI, { params }).pipe(
      map((usuarios) => {
        const encontrado = usuarios.find(
          (u) => u.nomeUsuario.trim().toLowerCase() === nomeLimpo && u.senha === senhaLimpa
        );
        if (!encontrado) {
          return null;
        }
        this.salvarSessao(encontrado);
        this.usuarioAtualSubject.next(encontrado);
        return encontrado;
      })
    );
  }

  incluirUsuario(usuario: Usuario): Observable<Usuario> {
    const novoUsuario: Usuario = {
      ...usuario,
      nomeCompleto: usuario.nomeCompleto.trim(),
      nomeUsuario: usuario.nomeUsuario.trim().toLowerCase(),
      email: usuario.email.trim().toLowerCase(),
      planoId: usuario.planoId || 'normie'
    };
    delete novoUsuario.id;
    return this.http.post<Usuario>(this.urlAPI, novoUsuario).pipe(
      tap((criado) => {
        this.salvarSessao(criado);
        this.usuarioAtualSubject.next(criado);
      })
    );
  }

  atualizarPlanoUsuario(id: string, planoId: string): Observable<Usuario> {
    const atual = this.getUsuarioLogado();
    const mockAtualizado = atual && String(atual.id) === id ? { ...atual, planoId } : null;
    if (mockAtualizado) {
      this.salvarSessao(mockAtualizado);
      this.usuarioAtualSubject.next(mockAtualizado);
    }
    return this.atualizarUsuario(id, { planoId }).pipe(
      catchError(() => (mockAtualizado ? of(mockAtualizado) : of({} as Usuario)))
    );
  }

  readonly adminUsuario = 'admin';

  isAuthenticated(): boolean {
    return this.getUsuarioLogado() !== null;
  }

  isAdmin(usuario: Usuario | null = this.getUsuarioLogado()): boolean {
    return Boolean(usuario?.nomeUsuario?.trim().toLowerCase() === this.adminUsuario);
  }

  getUsuarioById(id: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.urlAPI}/${encodeURIComponent(id)}`);
  }

  atualizarUsuario(id: string, dados: Partial<Usuario>): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.urlAPI}/${encodeURIComponent(id)}`, dados).pipe(
      tap((usuarioAtualizado) => this.sincronizarSessaoSeAtual(usuarioAtualizado, id)),
      catchError((err: unknown) => {
        const atual = this.getUsuarioLogado();
        const isNotFound = err instanceof HttpErrorResponse && err.status === 404;
        if (!isNotFound || !atual) {
          return throwError(() => err);
        }
        const nomeLimpo = (atual.nomeUsuario || '').trim().toLowerCase();
        const params = new HttpParams().set('nomeUsuario', nomeLimpo);
        return this.http.get<Usuario[]>(this.urlAPI, { params }).pipe(
          switchMap((lista) => {
            const existente = lista.find((u) => u.nomeUsuario.trim().toLowerCase() === nomeLimpo);
            if (existente?.id) {
              return this.http
                .patch<Usuario>(`${this.urlAPI}/${encodeURIComponent(existente.id)}`, dados)
                .pipe(tap((u) => this.sincronizarSessaoSeAtual(u, id)));
            }
            const novo: Usuario = { ...atual, ...dados };
            delete novo.id;
            return this.http
              .post<Usuario>(this.urlAPI, novo)
              .pipe(tap((u) => this.sincronizarSessaoSeAtual(u, id)));
          })
        );
      })
    );
  }

  private sincronizarSessaoSeAtual(usuarioAtualizado: Usuario, idOriginal?: string): void {
    const atual = this.getUsuarioLogado();
    if (
      atual &&
      (atual.id === usuarioAtualizado.id ||
        (idOriginal && atual.id === idOriginal) ||
        atual.nomeUsuario.trim().toLowerCase() === usuarioAtualizado.nomeUsuario.trim().toLowerCase())
    ) {
      this.salvarSessao(usuarioAtualizado);
      this.usuarioAtualSubject.next(usuarioAtualizado);
    }
  }

  excluirUsuario(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlAPI}/${encodeURIComponent(id)}`).pipe(
      tap(() => {
        const atual = this.getUsuarioLogado();
        if (atual && atual.id === id) {
          this.sair();
        }
      })
    );
  }

  getUsuarioLogado(): Usuario | null {
    return this.usuarioAtualSubject.getValue();
  }

  sair(): void {
    this.salvarSessao(null);
    this.usuarioAtualSubject.next(null);
  }

  private lerSessao(): Usuario | null {
    try {
      if (typeof localStorage === 'undefined') {
        return null;
      }
      const salvo = localStorage.getItem(this.chaveSessao);
      if (!salvo) {
        return null;
      }
      return JSON.parse(salvo) as Usuario;
    } catch {
      return null;
    }
  }

  private salvarSessao(usuario: Usuario | null): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      if (usuario) {
        localStorage.setItem(this.chaveSessao, JSON.stringify(usuario));
      } else {
        localStorage.removeItem(this.chaveSessao);
      }
    } catch {
      return;
    }
  }
}
