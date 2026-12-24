import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  inject
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-youtube-player',
  imports: [],
  templateUrl: './youtube-player.component.html',
  styleUrl: './youtube-player.component.css'
})
export class YoutubePlayerComponent implements OnInit, OnChanges, OnDestroy {
  @Input() youtubeId = 'z9gIOmX1G-s';
  @Input() cardRef: string | number = 'f1';
  @Input() titulo = 'Trailer YouTube';
  @Input() iframeClass = '';
  @Input() autoplay = true;
  @Input() posterUrl = '';

  @ViewChild('playerWrap') wrapRef?: ElementRef<HTMLDivElement>;
  @ViewChild('playerIframe') iframeRef?: ElementRef<HTMLIFrameElement>;

  urlSeguraTrailer: SafeResourceUrl | null = null;
  hasStarted = false;
  posterFallbackUsed = false;
  pronto = false;
  reproduzindo = true;
  mutado = true;
  telaCheia = false;
  tempoAtual = 0;
  duracao = 0;

  get resolvedPosterUrl(): string {
    const id = encodeURIComponent((this.youtubeId || 'z9gIOmX1G-s').trim());
    if (!this.posterFallbackUsed && this.posterUrl.trim()) {
      return this.posterUrl.trim();
    }
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }

  private static contadorId = 0;
  private readonly playerId = ++YoutubePlayerComponent.contadorId;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);

  private readonly onMessageBound = (evento: MessageEvent) => this.onMessage(evento);
  private readonly onFullscreenBound = () => {
    if (typeof document !== 'undefined') {
      this.telaCheia = Boolean(document.fullscreenElement);
      this.cdr.detectChanges();
    }
  };

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', this.onMessageBound);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('fullscreenchange', this.onFullscreenBound);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['youtubeId'] || changes['cardRef'] || changes['autoplay'] || changes['posterUrl']) {
      this.limparTimers();
      this.pronto = false;
      this.reproduzindo = true;
      this.mutado = this.autoplay;
      this.tempoAtual = 0;
      this.duracao = 0;
      this.posterFallbackUsed = false;

      if (this.autoplay) {
        this.hasStarted = true;
        this.buildEmbedUrl(true);
      } else {
        this.hasStarted = false;
        this.urlSeguraTrailer = null;
      }
    }
  }

  startPlayback(): void {
    this.hasStarted = true;
    this.pronto = false;
    this.reproduzindo = true;
    this.mutado = false;
    this.buildEmbedUrl(false);
    this.cdr.detectChanges();
  }

  onPosterError(): void {
    if (!this.posterFallbackUsed) {
      this.posterFallbackUsed = true;
    }
  }

  private buildEmbedUrl(muted: boolean): void {
    const id = (this.youtubeId || 'z9gIOmX1G-s').trim();
    const ref = encodeURIComponent(String(this.cardRef || 'f1'));
    const origemRaw = typeof window !== 'undefined' ? window.location?.origin || '' : '';
    const origem =
      origemRaw.startsWith('http://') || origemRaw.startsWith('https://')
        ? `&origin=${encodeURIComponent(origemRaw)}`
        : '';
    const muteFlag = muted ? '1' : '0';
    const url = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=${muteFlag}&controls=0&iv_load_policy=3&rel=0&playsinline=1&enablejsapi=1${origem}&card=${ref}`;
    this.urlSeguraTrailer = this.sanitizer.bypassSecurityTrustResourceUrl(url);

    this.limparTimers();
    this.timers.push(
      setTimeout(() => {
        this.pronto = true;
        this.cdr.detectChanges();
      }, 1800)
    );
  }

  ngOnDestroy(): void {
    this.limparTimers();
    if (typeof window !== 'undefined') {
      window.removeEventListener('message', this.onMessageBound);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', this.onFullscreenBound);
    }
  }

  aoCarregarIframe(): void {
    const registrar = () => {
      this.enviarMensagem({ event: 'listening', id: this.playerId });
      this.desligarLegendas();
    };
    registrar();
    this.timers.push(setTimeout(registrar, 350));
    this.timers.push(setTimeout(registrar, 900));
  }

  alternarPlay(): void {
    if (this.reproduzindo) {
      this.enviarComando('pauseVideo');
      this.reproduzindo = false;
    } else {
      this.enviarComando('playVideo');
      this.reproduzindo = true;
      this.pronto = true;
    }
  }

  alternarMudo(): void {
    if (this.mutado) {
      this.enviarComando('unMute');
      this.mutado = false;
    } else {
      this.enviarComando('mute');
      this.mutado = true;
    }
  }

  aoBuscar(evento: Event): void {
    const segundos = Number((evento.target as HTMLInputElement).value);
    this.tempoAtual = segundos;
    this.enviarComando('seekTo', [segundos, true]);
  }

  alternarTelaCheia(): void {
    if (typeof document === 'undefined') {
      return;
    }
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      this.wrapRef?.nativeElement?.requestFullscreen?.().catch(() => {});
    }
  }

  formatarTempo(seg: number): string {
    const seguro = Number.isFinite(seg) && seg > 0 ? seg : 0;
    const min = Math.floor(seguro / 60);
    const resto = Math.floor(seguro % 60);
    return `${min}:${String(resto).padStart(2, '0')}`;
  }

  private enviarMensagem(payload: Record<string, unknown>): void {
    const targetWindow = this.iframeRef?.nativeElement?.contentWindow;
    if (!targetWindow) {
      return;
    }
    targetWindow.postMessage(JSON.stringify(payload), 'https://www.youtube-nocookie.com');
  }

  private enviarComando(func: string, args: unknown[] = []): void {
    this.enviarMensagem({ event: 'command', func, args });
  }

  private desligarLegendas(): void {
    this.enviarComando('unloadModule', ['captions']);
    this.enviarComando('unloadModule', ['cc']);
  }

  private onMessage(evento: MessageEvent): void {
    if (
      evento.origin !== 'https://www.youtube-nocookie.com' &&
      evento.origin !== 'https://www.youtube.com'
    ) {
      return;
    }
    const iframeWindow = this.iframeRef?.nativeElement?.contentWindow;
    if (iframeWindow && evento.source && evento.source !== iframeWindow) {
      return;
    }
    let data: {
      event?: string;
      info?: {
        playerState?: number;
        currentTime?: number;
        duration?: number;
        muted?: boolean;
      };
    } | null = null;
    try {
      data = typeof evento.data === 'string' ? JSON.parse(evento.data) : evento.data;
    } catch {
      return;
    }
    if (!data) {
      return;
    }
    if (data.event === 'onReady') {
      this.desligarLegendas();
    }
    if (data.info) {
      if (typeof data.info.playerState === 'number') {
        this.reproduzindo = data.info.playerState === 1 || data.info.playerState === 3;
        if (data.info.playerState === 1 && !this.pronto) {
          this.pronto = true;
          this.desligarLegendas();
        }
      }
      if (typeof data.info.currentTime === 'number') {
        this.tempoAtual = data.info.currentTime;
      }
      if (typeof data.info.duration === 'number' && data.info.duration > 0) {
        this.duracao = data.info.duration;
      }
      if (typeof data.info.muted === 'boolean') {
        this.mutado = data.info.muted;
      }
      this.cdr.detectChanges();
    }
  }

  private limparTimers(): void {
    for (const timer of this.timers) {
      clearTimeout(timer);
    }
    this.timers = [];
  }
}
