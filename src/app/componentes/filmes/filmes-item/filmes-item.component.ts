import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { FilmeService } from '../../../servicos/filme.service';

@Component({
  selector: 'app-filmes-item',
  imports: [RouterLink],
  templateUrl: './filmes-item.component.html',
  styleUrl: './filmes-item.component.css'
})
export class FilmesItemComponent {
  @Input() filme!: Filme;

  aoErrarCapa(evento: Event): void {
    FilmeService.aplicarCapaFallback(evento, this.filme);
  }
}
