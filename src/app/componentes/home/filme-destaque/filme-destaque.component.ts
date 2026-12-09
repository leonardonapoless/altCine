import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { FilmeService } from '../../../servicos/filme.service';
import { TrailerPopupComponent } from '../trailer-popup/trailer-popup.component';

@Component({
  selector: 'app-filme-destaque',
  imports: [RouterLink, TrailerPopupComponent],
  templateUrl: './filme-destaque.component.html',
  styleUrl: './filme-destaque.component.css'
})
export class FilmeDestaqueComponent implements OnChanges {
  @Input() filme!: Filme;
  @Input() trailerAberto = false;
  @Output() aoAbrirTrailer = new EventEmitter<Filme>();
  @Output() aoFecharTrailer = new EventEmitter<void>();

  private thumbStep = 0;

  ngOnChanges(changes: SimpleChanges): void {
    const mudanca = changes['filme'];
    if (mudanca) {
      const anterior = mudanca.previousValue as Filme | undefined;
      const atual = mudanca.currentValue as Filme | undefined;
      if (
        !anterior ||
        !atual ||
        anterior.id !== atual.id ||
        anterior.youtubeId !== atual.youtubeId ||
        anterior.trailerImg !== atual.trailerImg
      ) {
        this.thumbStep = 0;
      }
    }
  }

  abrirTrailer(): void {
    this.aoAbrirTrailer.emit(this.filme);
  }

  fecharTrailer(): void {
    this.aoFecharTrailer.emit();
  }

  urlThumbAtiva(): string {
    const candidatos = this.listaThumbsYoutube();
    if (this.thumbStep < candidatos.length) {
      return candidatos[this.thumbStep];
    }
    return 'img/trailer-sometimes.jpg';
  }

  isThumb4x3(): boolean {
    const url = this.urlThumbAtiva();
    return url.endsWith('/sddefault.jpg') || url.endsWith('/hqdefault.jpg');
  }

  aoCarregarThumb(evento: Event): void {
    const img = evento.target as HTMLImageElement | null;
    if (img && img.naturalWidth > 0 && img.naturalWidth <= 120) {
      this.avancarThumb();
    }
  }

  aoErrarThumb(): void {
    this.avancarThumb();
  }

  aoErrarCapa(evento: Event): void {
    FilmeService.aplicarCapaFallback(evento, this.filme);
  }

  private avancarThumb(): void {
    const limite = this.listaThumbsYoutube().length;
    if (this.thumbStep < limite) {
      this.thumbStep++;
    }
  }

  private listaThumbsYoutube(): string[] {
    const ytId = (this.filme?.youtubeId || '').trim();
    const lista: string[] = [];
    const custom = (this.filme?.trailerImg || '').trim();
    if (custom.startsWith('https://i.ytimg.com/')) {
      lista.push(custom);
    }
    if (ytId) {
      const encoded = encodeURIComponent(ytId);
      for (const variante of ['maxresdefault.jpg', 'sddefault.jpg', 'hqdefault.jpg']) {
        const url = `https://i.ytimg.com/vi/${encoded}/${variante}`;
        if (!lista.includes(url)) {
          lista.push(url);
        }
      }
    }
    if (custom && !custom.startsWith('https://i.ytimg.com/') && !lista.includes(custom)) {
      lista.push(custom);
    }
    return lista;
  }
}