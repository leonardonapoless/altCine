import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { Coordenada, LocalizacaoService, OrigemLocalizacao } from '../../../servicos/localizacao.service';
import { CinemaPinGrupo } from '../filmes.types';

export interface PinoProjetado {
  grupo: CinemaPinGrupo;
  indice: number;
  x: number;
  y: number;
  visivel: boolean;
}

export interface OrigemProjetada {
  x: number;
  y: number;
  rotulo: string;
  visivel: boolean;
}

@Component({
  selector: 'app-mapa-cinemas',
  standalone: true,
  imports: [],
  templateUrl: './mapa-cinemas.component.html',
  styleUrl: './mapa-cinemas.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MapaCinemasComponent implements AfterViewInit, OnDestroy {
  private localizacaoService = inject(LocalizacaoService);

  grupos = input<CinemaPinGrupo[]>([]);
  cinemaSelecionadoId = input<string | null>(null);
  origem = input<OrigemLocalizacao>(null);
  raioKm = input<number>(25);
  temaEscuro = input<boolean>(false);
  rotuloBusca = input<string>('');
  escopoFilme = input<'ativo' | 'todos'>('ativo');

  selecionarCinema = output<string>();

  canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('mapaCanvas');
  palcoRef = viewChild<ElementRef<HTMLDivElement>>('mapaPalco');

  centroLat = signal(-19.93);
  centroLng = signal(-43.94);
  zoom = signal(13);
  larguraPx = signal(640);
  alturaPx = signal(380);
  arrastando = signal(false);

  private ultimoPonteiro: { x: number; y: number } | null = null;
  private tileCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();
  private resizeObserver: ResizeObserver | null = null;
  private chaveUltimoEnquadramento = '';
  private rafId = 0;

  origemCoord = computed<Coordenada | null>(() => {
    const orig = this.origem();
    if (!orig) {
      return null;
    }
    if (orig.tipo === 'gps' || orig.tipo === 'cep') {
      return { lat: orig.lat, lng: orig.lng };
    }
    return this.localizacaoService.buscarCoordenadaCidade(orig.uf, orig.cidade);
  });

  origemRotuloCurto = computed<string>(() => {
    const orig = this.origem();
    if (!orig) {
      return '';
    }
    if (orig.tipo === 'gps') {
      return 'VOCÊ (GPS)';
    }
    if (orig.tipo === 'cep') {
      return orig.cep ? `CEP ${orig.cep}` : 'SEU PONTO';
    }
    return orig.cidade ? `CENTRO DE ${orig.cidade.toUpperCase()}` : 'CENTRO';
  });

  grupoSelecionado = computed<CinemaPinGrupo | null>(() => {
    const lista = this.grupos();
    if (lista.length === 0) {
      return null;
    }
    const ativoId = this.cinemaSelecionadoId();
    return lista.find((g) => g.id === ativoId) || lista[0];
  });

  pinosProjetados = computed<PinoProjetado[]>(() => {
    const lista = this.grupos();
    const w = this.larguraPx();
    const h = this.alturaPx();
    const z = this.zoom();
    const cLat = this.centroLat();
    const cLng = this.centroLng();

    const projetados = lista.map((grupo, idx) => {
      const pt = this.projetarParaPalco(grupo.lat, grupo.lng, cLat, cLng, z, w, h);
      const visivel = pt.x >= -36 && pt.x <= w + 36 && pt.y >= -36 && pt.y <= h + 36;
      return {
        grupo,
        indice: idx + 1,
        x: Math.round(pt.x),
        y: Math.round(pt.y),
        visivel
      };
    });

    for (let i = 0; i < projetados.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = projetados[i];
        const b = projetados[j];
        if (Math.abs(a.x - b.x) < 150 && Math.abs(a.y - b.y) < 30) {
          a.y = b.y - 32;
        }
      }
    }

    return projetados;
  });

  origemProjetada = computed<OrigemProjetada | null>(() => {
    const coord = this.origemCoord();
    if (!coord) {
      return null;
    }
    const w = this.larguraPx();
    const h = this.alturaPx();
    const pt = this.projetarParaPalco(
      coord.lat,
      coord.lng,
      this.centroLat(),
      this.centroLng(),
      this.zoom(),
      w,
      h
    );
    const visivel = pt.x >= -24 && pt.x <= w + 24 && pt.y >= -24 && pt.y <= h + 24;
    return {
      x: Math.round(pt.x),
      y: Math.round(pt.y),
      rotulo: this.origemRotuloCurto(),
      visivel
    };
  });

  constructor() {
    effect(() => {
      const lista = this.grupos();
      const orig = this.origemCoord();
      const chave = `${lista.map((g) => `${g.id}:${g.lat.toFixed(4)},${g.lng.toFixed(4)}`).join('|')}__${
        orig ? `${orig.lat.toFixed(4)},${orig.lng.toFixed(4)}` : 'none'
      }`;
      if (chave !== this.chaveUltimoEnquadramento) {
        this.chaveUltimoEnquadramento = chave;
        this.ajustarTodos();
      }
    });

    effect(() => {
      this.centroLat();
      this.centroLng();
      this.zoom();
      this.larguraPx();
      this.alturaPx();
      this.temaEscuro();
      this.grupos();
      this.cinemaSelecionadoId();
      this.origemCoord();
      this.raioKm();
      this.agendarDesenho();
    });
  }

  ngAfterViewInit(): void {
    this.atualizarDimensoes();
    const palco = this.palcoRef()?.nativeElement;
    if (palco && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.atualizarDimensoes();
      });
      this.resizeObserver.observe(palco);
    }
    this.agendarDesenho();
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
    }
  }

  private atualizarDimensoes(): void {
    const palco = this.palcoRef()?.nativeElement;
    if (!palco) {
      return;
    }
    const rect = palco.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.larguraPx.set(Math.round(rect.width));
      this.alturaPx.set(Math.round(rect.height));
    }
  }

  ajustarTodos(): void {
    const lista = this.grupos();
    const orig = this.origemCoord();
    const pontos: Coordenada[] = lista.map((g) => ({ lat: g.lat, lng: g.lng }));
    if (orig) {
      pontos.push(orig);
    }
    if (pontos.length === 0) {
      return;
    }
    if (pontos.length === 1) {
      this.centroLat.set(pontos[0].lat);
      this.centroLng.set(pontos[0].lng);
      this.zoom.set(14);
      return;
    }

    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of pontos) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    }

    const cLat = (minLat + maxLat) / 2;
    const cLng = (minLng + maxLng) / 2;
    this.centroLat.set(cLat);
    this.centroLng.set(cLng);

    const w = Math.max(260, this.larguraPx() - 72);
    const h = Math.max(190, this.alturaPx() - 72);

    let melhorZoom = 14;
    for (let z = 15; z >= 5; z--) {
      const a = this.latLngParaMundo(maxLat, minLng, z);
      const b = this.latLngParaMundo(minLat, maxLng, z);
      const spanX = Math.abs(b.x - a.x);
      const spanY = Math.abs(b.y - a.y);
      if (spanX <= w && spanY <= h) {
        melhorZoom = z;
        break;
      }
      melhorZoom = z;
    }
    this.zoom.set(melhorZoom);
  }

  aproximar(): void {
    this.zoom.update((z) => Math.min(16, z + 1));
  }

  afastar(): void {
    this.zoom.update((z) => Math.max(5, z - 1));
  }

  focarCinema(grupo: CinemaPinGrupo): void {
    this.selecionarCinema.emit(grupo.id);
    this.centroLat.set(grupo.lat);
    this.centroLng.set(grupo.lng);
    if (this.zoom() < 13) {
      this.zoom.set(13);
    }
  }

  aoRodaMouse(evento: WheelEvent): void {
    evento.preventDefault();
    if (evento.deltaY < 0) {
      this.aproximar();
    } else if (evento.deltaY > 0) {
      this.afastar();
    }
  }

  aoPressionarPonteiro(evento: PointerEvent): void {
    const alvo = evento.target as HTMLElement | null;
    if (alvo && alvo.closest('button, a')) {
      return;
    }
    this.arrastando.set(true);
    this.ultimoPonteiro = { x: evento.clientX, y: evento.clientY };
  }

  aoMoverPonteiro(evento: PointerEvent): void {
    if (!this.arrastando() || !this.ultimoPonteiro) {
      return;
    }
    const dx = evento.clientX - this.ultimoPonteiro.x;
    const dy = evento.clientY - this.ultimoPonteiro.y;
    this.ultimoPonteiro = { x: evento.clientX, y: evento.clientY };

    const z = this.zoom();
    const centroMundo = this.latLngParaMundo(this.centroLat(), this.centroLng(), z);
    const novoCentro = this.mundoParaLatLng(centroMundo.x - dx, centroMundo.y - dy, z);
    this.centroLat.set(novoCentro.lat);
    this.centroLng.set(novoCentro.lng);
  }

  aoSoltarPonteiro(): void {
    this.arrastando.set(false);
    this.ultimoPonteiro = null;
  }

  rotuloPinoCurto(cinema: string): string {
    return cinema.length > 22 ? `${cinema.slice(0, 20).trim()}…` : cinema;
  }

  private latLngParaMundo(lat: number, lng: number, z: number): { x: number; y: number } {
    const escala = 256 * Math.pow(2, z);
    const x = ((lng + 180) / 360) * escala;
    const latLimitada = Math.max(-85, Math.min(85, lat));
    const sinLat = Math.sin((latLimitada * Math.PI) / 180);
    const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * escala;
    return { x, y };
  }

  private mundoParaLatLng(x: number, y: number, z: number): Coordenada {
    const escala = 256 * Math.pow(2, z);
    const lng = (x / escala) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * y) / escala;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat, lng };
  }

  private projetarParaPalco(
    lat: number,
    lng: number,
    cLat: number,
    cLng: number,
    z: number,
    w: number,
    h: number
  ): { x: number; y: number } {
    const p = this.latLngParaMundo(lat, lng, z);
    const c = this.latLngParaMundo(cLat, cLng, z);
    return {
      x: w / 2 + (p.x - c.x),
      y: h / 2 + (p.y - c.y)
    };
  }

  private agendarDesenho(): void {
    if (typeof requestAnimationFrame === 'function') {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = requestAnimationFrame(() => {
        this.rafId = 0;
        this.desenharCanvas();
      });
      return;
    }
    this.desenharCanvas();
  }

  private desenharCanvas(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) {
      return;
    }
    const w = this.larguraPx();
    const h = this.alturaPx();
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const escuro = this.temaEscuro();
    ctx.fillStyle = escuro ? '#181622' : '#f5f2e1';
    ctx.fillRect(0, 0, w, h);

    this.desenharGradeZine(ctx, w, h, escuro);
    this.desenharTilesSlippy(ctx, w, h, escuro);
    this.desenharRaioEConexao(ctx, w, h, escuro);

    ctx.restore();
  }

  private desenharGradeZine(ctx: CanvasRenderingContext2D, w: number, h: number, escuro: boolean): void {
    ctx.strokeStyle = escuro ? 'rgba(172, 132, 255, 0.14)' : 'rgba(82, 24, 126, 0.12)';
    ctx.lineWidth = 1;
    const passo = 36;
    for (let x = 0; x <= w; x += passo) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += passo) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    ctx.strokeStyle = escuro ? 'rgba(253, 251, 169, 0.12)' : 'rgba(17, 17, 17, 0.12)';
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  }

  private desenharTilesSlippy(ctx: CanvasRenderingContext2D, w: number, h: number, escuro: boolean): void {
    const podeCarregar =
      typeof Image !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      navigator.onLine !== false &&
      !/jsdom/i.test(navigator.userAgent || '');
    if (!podeCarregar) {
      return;
    }

    const z = this.zoom();
    const centroMundo = this.latLngParaMundo(this.centroLat(), this.centroLng(), z);
    const topoEsqX = centroMundo.x - w / 2;
    const topoEsqY = centroMundo.y - h / 2;

    const minTileX = Math.floor(topoEsqX / 256);
    const maxTileX = Math.floor((topoEsqX + w) / 256);
    const minTileY = Math.floor(topoEsqY / 256);
    const maxTileY = Math.floor((topoEsqY + h) / 256);
    const maxIndex = Math.pow(2, z);

    ctx.save();
    if (escuro) {
      ctx.filter = 'invert(0.92) hue-rotate(195deg) contrast(0.92) saturate(0.68)';
    }

    for (let ty = minTileY; ty <= maxTileY; ty++) {
      if (ty < 0 || ty >= maxIndex) {
        continue;
      }
      for (let tx = minTileX; tx <= maxTileX; tx++) {
        const txWrapped = ((tx % maxIndex) + maxIndex) % maxIndex;
        const chave = `osm/${z}/${txWrapped}/${ty}`;
        const cached = this.tileCache.get(chave);
        const dx = Math.round(tx * 256 - topoEsqX);
        const dy = Math.round(ty * 256 - topoEsqY);

        if (cached && cached !== 'loading' && cached !== 'error') {
          ctx.drawImage(cached, dx, dy, 256, 256);
        } else if (!cached) {
          this.carregarTile(chave, z, txWrapped, ty);
        }
      }
    }

    ctx.restore();
  }

  private carregarTile(chave: string, z: number, x: number, y: number): void {
    if (this.tileCache.size > 140) {
      this.tileCache.clear();
    }
    this.tileCache.set(chave, 'loading');
    const img = new Image();
    img.onload = () => {
      this.tileCache.set(chave, img);
      this.agendarDesenho();
    };
    img.onerror = () => {
      this.tileCache.set(chave, 'error');
    };
    img.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
  }

  private desenharRaioEConexao(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    escuro: boolean
  ): void {
    const orig = this.origemCoord();
    if (!orig) {
      return;
    }

    const z = this.zoom();
    const ptOrig = this.projetarParaPalco(orig.lat, orig.lng, this.centroLat(), this.centroLng(), z, w, h);
    const raio = this.raioKm();

    if (raio > 0) {
      const metersPerPx =
        (156543.03392 * Math.cos((orig.lat * Math.PI) / 180)) / Math.pow(2, z);
      const raioPx = (raio * 1000) / Math.max(0.1, metersPerPx);
      if (raioPx > 8 && raioPx < 4000) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ptOrig.x, ptOrig.y, raioPx, 0, Math.PI * 2);
        ctx.fillStyle = escuro ? 'rgba(172, 132, 255, 0.10)' : 'rgba(172, 132, 255, 0.13)';
        ctx.fill();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = escuro ? '#ac84ff' : '#52187e';
        ctx.stroke();
        ctx.restore();
      }
    }

    const sel = this.grupoSelecionado();
    if (sel) {
      const ptDest = this.projetarParaPalco(sel.lat, sel.lng, this.centroLat(), this.centroLng(), z, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.moveTo(ptOrig.x, ptOrig.y);
      ctx.lineTo(ptDest.x, ptDest.y);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#e43636';
      ctx.stroke();
      ctx.restore();
    }
  }
}
