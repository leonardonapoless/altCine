import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import {
  CARREGAR_SEED_DB,
  USAR_API_ESTATICA,
  apiStaticFallbackInterceptor,
  resetarEstadoApiEstatica
} from './api-static-fallback.interceptor';

const SEED_MOCK = JSON.stringify({
  $schema: './node_modules/json-server/schema.json',
  filmes: [
    { id: 'f1', titulo: 'O Farol', categoria: 'INTERNACIONAL' },
    { id: 'f2', titulo: 'Bacurau', categoria: 'NACIONAL' }
  ],
  usuarios: [
    { id: 'u4', nomeUsuario: 'croiftop', senha: 'Cine@2026', planoId: 'cinefilo' },
    { id: 'u5', nomeUsuario: 'rBlue', senha: 'Cine@2026', planoId: 'cinefilo' }
  ],
  reviews: [{ id: 'r1', filmeId: 'f1', usuarioId: 'u4', nota: 5, texto: 'Excelente.' }]
});

describe('apiStaticFallbackInterceptor', () => {
  let http: HttpClient;

  beforeEach(() => {
    localStorage.clear();
    resetarEstadoApiEstatica();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiStaticFallbackInterceptor])),
        { provide: USAR_API_ESTATICA, useValue: true },
        { provide: CARREGAR_SEED_DB, useValue: async () => SEED_MOCK }
      ]
    });
    http = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    localStorage.clear();
    resetarEstadoApiEstatica();
  });

  it('lista colecao e filtra por query params (incluindo nomeUsuario case-insensitive)', async () => {
    const filmes = await firstValueFrom(http.get<Array<{ id: string }>>('http://localhost:3000/filmes'));
    expect(filmes.map((f) => f.id)).toEqual(['f1', 'f2']);

    const usuario = await firstValueFrom(
      http.get<Array<{ id: string }>>('http://localhost:3000/usuarios?nomeUsuario=rblue')
    );
    expect(usuario).toHaveLength(1);
    expect(usuario[0].id).toBe('u5');
  });

  it('retorna item por id e 404 quando inexistente', async () => {
    const filme = await firstValueFrom(http.get<{ titulo: string }>('http://localhost:3000/filmes/f2'));
    expect(filme.titulo).toBe('Bacurau');

    let statusErro = 0;
    try {
      await firstValueFrom(http.get('http://localhost:3000/filmes/nao-existe'));
    } catch (err) {
      statusErro = (err as HttpErrorResponse).status;
    }
    expect(statusErro).toBe(404);
  });

  it('executa POST, PATCH e DELETE persistindo no localStorage', async () => {
    const criado = await firstValueFrom(
      http.post<{ id: string; filmeId: string; texto: string }>('http://localhost:3000/reviews', {
        filmeId: 'f2',
        usuarioId: 'u4',
        nota: 5,
        texto: 'Original'
      })
    );
    expect(criado.id).toBeTruthy();

    const atualizado = await firstValueFrom(
      http.patch<{ id: string; texto: string }>(`http://localhost:3000/reviews/${criado.id}`, {
        texto: 'Editado'
      })
    );
    expect(atualizado.texto).toBe('Editado');

    // Simula reload da pagina limpando somente cache em memoria
    resetarEstadoApiEstatica();
    const aposReload = await firstValueFrom(
      http.get<Array<{ id: string; texto: string }>>('http://localhost:3000/reviews?filmeId=f2')
    );
    expect(aposReload).toHaveLength(1);
    expect(aposReload[0].texto).toBe('Editado');

    await firstValueFrom(http.delete(`http://localhost:3000/reviews/${criado.id}`));
    const aposDelete = await firstValueFrom(
      http.get<Array<{ id: string }>>('http://localhost:3000/reviews?filmeId=f2')
    );
    expect(aposDelete).toHaveLength(0);
  });
});
