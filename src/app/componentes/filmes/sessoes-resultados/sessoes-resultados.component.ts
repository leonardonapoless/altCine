import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Filme } from '../../../Filme';
import { OrigemLocalizacao } from '../../../servicos/localizacao.service';
import { CinemaPinGrupo } from '../filmes.types';
import { MapaCinemasComponent } from '../mapa-cinemas/mapa-cinemas.component';

@Component({
  selector: 'app-sessoes-resultados',
  standalone: true,
  imports: [RouterLink, MapaCinemasComponent],
  templateUrl: './sessoes-resultados.component.html',
  styleUrl: './sessoes-resultados.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SessoesResultadosComponent {
  filmePrincipal = input<Filme | null>(null);
  escopoFilme = input<'ativo' | 'todos'>('ativo');
  gruposConfirmados = input<CinemaPinGrupo[]>([]);
  salasOutrasExibicoes = input<CinemaPinGrupo[]>([]);
  cinemaSelecionadoId = input<string | null>(null);
  resumoRegiao = input<string>('região selecionada');
  raioKm = input<number>(25);
  origem = input<OrigemLocalizacao>(null);
  temaEscuro = input<boolean>(false);

  selecionarCinema = output<string>();
  verTodosNaRegiao = output<void>();
  trocarFilme = output<string>();

  totalSessoesConfirmadas = computed(() =>
    this.gruposConfirmados().reduce((acc, g) => acc + g.sessoes.length, 0)
  );

  aoSelecionarCinema(id: string): void {
    this.selecionarCinema.emit(id);
  }
}
