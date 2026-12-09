import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject
} from '@angular/core';
import { Filme } from '../../../Filme';
import { YoutubePlayerComponent } from '../../youtube-player/youtube-player.component';

@Component({
  selector: 'app-trailer-popup',
  imports: [YoutubePlayerComponent],
  templateUrl: './trailer-popup.component.html',
  styleUrl: './trailer-popup.component.css'
})
export class TrailerPopupComponent implements OnChanges {
  @Input() filme: Filme | null = null;
  @Output() aoFechar = new EventEmitter<void>();

  private hostRef = inject(ElementRef<HTMLElement>);

  maximizado = false;
  popupLeftPx: number | null = null;
  tailLeftPx: number | null = null;
  tailInvertido = false;

  ngOnChanges(changes: SimpleChanges): void {
    const mudanca = changes['filme'];
    if (!mudanca) {
      return;
    }

    const anterior = mudanca.previousValue as Filme | null | undefined;
    const atual = mudanca.currentValue as Filme | null | undefined;

    if (!atual || anterior?.id !== atual.id) {
      this.maximizado = false;
    }

    if (!atual) {
      this.popupLeftPx = null;
      this.tailLeftPx = null;
      this.tailInvertido = false;
      return;
    }

    this.atualizarPosicao();
  }

  @HostListener('window:resize')
  aoRedimensionar(): void {
    if (this.filme) {
      this.atualizarPosicao();
    }
  }

  alternarMaximizar(): void {
    this.maximizado = !this.maximizado;
    this.atualizarPosicao();
  }

  fechar(): void {
    this.aoFechar.emit();
  }

  atualizarPosicao(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    const ancora = this.hostRef.nativeElement.parentElement;
    if (!ancora) {
      return;
    }
    const viewportW = document.documentElement?.clientWidth || window.innerWidth || 0;
    const anchorRect = ancora.getBoundingClientRect();
    if (viewportW <= 0 || anchorRect.width <= 0) {
      return;
    }

    const margem = this.maximizado ? 12 : 18;
    const larguraAlvo = this.maximizado ? 820 : viewportW <= 991 ? 560 : 640;
    const larguraPopup = Math.max(0, Math.min(larguraAlvo, viewportW - margem * 2));
    const centroAncoraX = anchorRect.left + anchorRect.width / 2;
    const leftIdeal = viewportW <= 991 ? centroAncoraX - larguraPopup / 2 : centroAncoraX - 46;
    const maxLeft = Math.max(margem, viewportW - margem - larguraPopup);
    const leftViewport = Math.min(Math.max(leftIdeal, margem), maxLeft);
    this.popupLeftPx = Math.round(leftViewport - anchorRect.left);

    const larguraCauda = 56;
    const margemCauda = 24;
    const ancoraRelPopup = centroAncoraX - leftViewport;
    this.tailInvertido = ancoraRelPopup > larguraPopup / 2;
    const tailIdeal = this.tailInvertido ? ancoraRelPopup - (larguraCauda - 2) : ancoraRelPopup - 2;
    const maxTailLeft = Math.max(margemCauda, larguraPopup - larguraCauda - margemCauda);
    this.tailLeftPx = Math.round(Math.min(Math.max(tailIdeal, margemCauda), maxTailLeft));
  }
}
