import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse
} from '@angular/common/http';
import { InjectionToken, inject, isDevMode } from '@angular/core';
import { Observable, from, of, shareReplay, switchMap, throwError } from 'rxjs';

const PREFIXO_API_LOCAL = 'http://localhost:3000/';
const CHAVE_STORAGE = 'altcine-db-static-v1';

type Registro = Record<string, unknown> & { id?: string };
type BancoEstatico = Record<string, Registro[]>;

interface EnvelopeStorage {
  seedHash: string;
  dados: BancoEstatico;
}

export function deveUsarFallbackEstatico(): boolean {
  if (!isDevMode()) {
    return true;
  }
  if (typeof window === 'undefined' || !window.location?.hostname) {
    return false;
  }
  const host = window.location.hostname.toLowerCase();
  return (
    host !== 'localhost' &&
    host !== '127.0.0.1' &&
    host !== '::1' &&
    host !== '[::1]' &&
    host !== '0.0.0.0'
  );
}

export const USAR_API_ESTATICA = new InjectionToken<boolean>('USAR_API_ESTATICA', {
  providedIn: 'root',
  factory: deveUsarFallbackEstatico
});

export const CARREGAR_SEED_DB = new InjectionToken<() => Promise<string>>('CARREGAR_SEED_DB', {
  providedIn: 'root',
  factory: () => async () => {
    const urlSeed =
      typeof document !== 'undefined' && document.baseURI
        ? new URL('db.json', document.baseURI).toString()
        : '/db.json';
    const resposta = await fetch(urlSeed, { cache: 'no-cache' });
    if (!resposta.ok) {
      throw new Error(`Falha ao carregar db.json (${resposta.status})`);
    }
    return resposta.text();
  }
});

let bancoEmMemoria: BancoEstatico | null = null;
let seedHashAtual = '';
let carregamento$: Observable<BancoEstatico> | null = null;

export function resetarEstadoApiEstatica(): void {
  bancoEmMemoria = null;
  seedHashAtual = '';
  carregamento$ = null;
}

function clonar<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

function hashTexto(texto: string): string {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) {
    h = ((h << 5) + h) ^ texto.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

function extrairColecoes(bruto: unknown): BancoEstatico {
  const resultado: BancoEstatico = {};
  if (!bruto || typeof bruto !== 'object') {
    return resultado;
  }
  for (const [chave, valor] of Object.entries(bruto as Record<string, unknown>)) {
    if (Array.isArray(valor)) {
      resultado[chave] = clonar(valor as Registro[]);
    }
  }
  return resultado;
}

function lerStorage(seedHashEsperado: string): BancoEstatico | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (!salvo) {
      return null;
    }
    const parsed = JSON.parse(salvo) as Partial<EnvelopeStorage>;
    if (parsed.seedHash !== seedHashEsperado || !parsed.dados || typeof parsed.dados !== 'object') {
      return null;
    }
    return extrairColecoes(parsed.dados);
  } catch {
    return null;
  }
}

function salvarStorage(dados: BancoEstatico): void {
  if (typeof localStorage === 'undefined' || !seedHashAtual) {
    return;
  }
  try {
    const envelope: EnvelopeStorage = { seedHash: seedHashAtual, dados };
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(envelope));
  } catch {
    // Quota excedida ou modo privado: mantém alterações em memória na sessão atual.
  }
}

function gerarId(colecao: Registro[]): string {
  const existentes = new Set(colecao.map((item) => String(item.id ?? '')));
  let candidato = '';
  do {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      candidato = crypto.randomUUID().slice(0, 8);
    } else {
      candidato = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    }
  } while (existentes.has(candidato));
  return candidato;
}

function obterBanco(carregarSeed: () => Promise<string>): Observable<BancoEstatico> {
  if (bancoEmMemoria) {
    return of(bancoEmMemoria);
  }
  if (!carregamento$) {
    carregamento$ = from(
      carregarSeed().then((textoSeed) => {
        seedHashAtual = hashTexto(textoSeed);
        const persistido = lerStorage(seedHashAtual);
        if (persistido) {
          bancoEmMemoria = persistido;
          return bancoEmMemoria;
        }
        bancoEmMemoria = extrairColecoes(JSON.parse(textoSeed));
        salvarStorage(bancoEmMemoria);
        return bancoEmMemoria;
      })
    ).pipe(shareReplay(1));
  }
  return carregamento$;
}

function erro404(url: string): Observable<never> {
  return throwError(
    () =>
      new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found',
        url
      })
  );
}

export const apiStaticFallbackInterceptor: HttpInterceptorFn = (req, next) => {
  const usarEstatico = inject(USAR_API_ESTATICA);
  if (!usarEstatico || !req.url.startsWith(PREFIXO_API_LOCAL)) {
    return next(req);
  }

  const carregarSeed = inject(CARREGAR_SEED_DB);
  const parsedUrl = new URL(req.urlWithParams);
  const segmentos = parsedUrl.pathname
    .split('/')
    .filter(Boolean)
    .map((s) => decodeURIComponent(s));

  const colecaoNome = segmentos[0];
  const itemId = segmentos[1];

  if (!colecaoNome) {
    return erro404(req.urlWithParams);
  }

  return obterBanco(carregarSeed).pipe(
    switchMap((banco) => {
      const lista = banco[colecaoNome];
      if (!Array.isArray(lista)) {
        return erro404(req.urlWithParams);
      }

      const metodo = req.method.toUpperCase();

      if (metodo === 'GET') {
        if (itemId !== undefined) {
          const encontrado = lista.find((item) => String(item.id) === itemId);
          if (!encontrado) {
            return erro404(req.urlWithParams);
          }
          return of(new HttpResponse({ status: 200, body: clonar(encontrado), url: req.urlWithParams }));
        }

        const filtros = Array.from(parsedUrl.searchParams.entries());
        const filtrados =
          filtros.length === 0
            ? lista
            : lista.filter((item) =>
                filtros.every(([chave, valorEsperado]) => {
                  const valorAtual = item[chave];
                  if (valorAtual === undefined || valorAtual === null) {
                    return false;
                  }
                  if (chave === 'nomeUsuario') {
                    return String(valorAtual).trim().toLowerCase() === valorEsperado.trim().toLowerCase();
                  }
                  return String(valorAtual) === valorEsperado;
                })
              );

        return of(new HttpResponse({ status: 200, body: clonar(filtrados), url: req.urlWithParams }));
      }

      if (metodo === 'POST') {
        const corpo =
          req.body && typeof req.body === 'object' ? clonar(req.body as Registro) : ({} as Registro);
        const novoItem: Registro = {
          ...corpo,
          id: corpo.id ? String(corpo.id) : gerarId(lista)
        };
        lista.push(novoItem);
        salvarStorage(banco);
        return of(new HttpResponse({ status: 201, body: clonar(novoItem), url: req.urlWithParams }));
      }

      if ((metodo === 'PATCH' || metodo === 'PUT') && itemId !== undefined) {
        const indice = lista.findIndex((item) => String(item.id) === itemId);
        if (indice === -1) {
          return erro404(req.urlWithParams);
        }
        const corpo =
          req.body && typeof req.body === 'object' ? clonar(req.body as Registro) : ({} as Registro);
        const atualizado: Registro =
          metodo === 'PUT'
            ? { ...corpo, id: itemId }
            : { ...lista[indice], ...corpo, id: itemId };
        lista[indice] = atualizado;
        salvarStorage(banco);
        return of(new HttpResponse({ status: 200, body: clonar(atualizado), url: req.urlWithParams }));
      }

      if (metodo === 'DELETE' && itemId !== undefined) {
        const indice = lista.findIndex((item) => String(item.id) === itemId);
        if (indice === -1) {
          return erro404(req.urlWithParams);
        }
        const [removido] = lista.splice(indice, 1);
        salvarStorage(banco);
        return of(new HttpResponse({ status: 200, body: clonar(removido), url: req.urlWithParams }));
      }

      return erro404(req.urlWithParams);
    })
  );
};
