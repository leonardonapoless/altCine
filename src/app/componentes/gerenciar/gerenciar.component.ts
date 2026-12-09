import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Filme } from '../../Filme';
import { Sessao } from '../../Sessao';
import { Sugestao } from '../../Sugestao';
import { FilmeService } from '../../servicos/filme.service';
import { SugestaoService } from '../../servicos/sugestao.service';
import { VALIDACAO_DIRECTIVES } from '../../validadores/validacao.directives';
import {
  correspondeBusca,
  extrairYoutubeId,
  validarDataCalendario
} from '../../validadores/validacao.util';

interface FilmeFormulario {
  titulo: string;
  diretor: string;
  pais: string;
  duracaoMin: number | null;
  classificacao: string;
  categoria: 'NACIONAL' | 'INTERNACIONAL' | 'THROWBACKS';
  dataDia: string;
  dataMes: string;
  dataAno: string;
  capa: string;
  trailerImg: string;
  youtubeId: string;
  resenha: string;
  destaqueHome: boolean;
}

interface SessaoFormulario {
  filmeId: string;
  estado: string;
  cidade: string;
  cinema: string;
  endereco: string;
  horario: string;
  formato: string;
  distanciaKm: number | null;
}

@Component({
  selector: 'app-gerenciar',
  imports: [FormsModule, RouterLink, ...VALIDACAO_DIRECTIVES],
  templateUrl: './gerenciar.component.html',
  styleUrl: './gerenciar.component.css'
})
export class GerenciarComponent implements OnInit {
  private filmeService = inject(FilmeService);
  private sugestaoService = inject(SugestaoService);
  private cdr = inject(ChangeDetectorRef);

  abaAtiva: 'filmes' | 'sessoes' | 'sugestoes' = 'filmes';

  filmes: Filme[] = [];
  sessoes: Sessao[] = [];
  sugestoes: Sugestao[] = [];

  termoBusca = '';
  termoBuscaSessao = '';

  editandoFilmeId: string | null = null;
  salvandoFilme = false;
  buscandoCapa = false;
  mensagemFilme = '';
  erroFilme = '';
  filmeConfirmandoId: string | null = null;
  excluindoFilmeId: string | null = null;

  editandoSessaoId: string | null = null;
  salvandoSessao = false;
  mensagemSessao = '';
  erroSessao = '';
  sessaoConfirmandoId: string | null = null;
  excluindoSessaoId: string | null = null;

  mensagemSugestao = '';
  erroSugestao = '';
  sugestaoConfirmandoId: string | null = null;
  excluindoSugestaoId: string | null = null;

  filmeModelo: FilmeFormulario = this.criarFilmePadrao();
  sessaoModelo: SessaoFormulario = this.criarSessaoPadrao();

  ngOnInit(): void {
    this.carregarDados();
  }

  get filmesFiltrados(): Filme[] {
    if (!this.termoBusca.trim()) {
      return this.filmes;
    }
    return this.filmes.filter((filme) =>
      correspondeBusca(
        `${filme.titulo} ${filme.diretor || ''} ${filme.pais || ''} ${filme.categoria} ${filme.dataAno}`,
        this.termoBusca
      )
    );
  }

  get sessoesFiltradas(): Sessao[] {
    if (!this.termoBuscaSessao.trim()) {
      return this.sessoes;
    }
    return this.sessoes.filter((sessao) =>
      correspondeBusca(
        `${this.obterTituloFilme(sessao.filmeId)} ${sessao.cinema} ${sessao.cidade} ${sessao.estado} ${sessao.horario} ${sessao.formato} ${sessao.endereco}`,
        this.termoBuscaSessao
      )
    );
  }

  selecionarAba(aba: 'filmes' | 'sessoes' | 'sugestoes'): void {
    this.abaAtiva = aba;
  }

  aoTeclarAba(event: KeyboardEvent, atual: 'filmes' | 'sessoes' | 'sugestoes'): void {
    const ordem: Array<'filmes' | 'sessoes' | 'sugestoes'> = ['filmes', 'sessoes', 'sugestoes'];
    const indice = ordem.indexOf(atual);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.abaAtiva = ordem[(indice + 1) % ordem.length];
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.abaAtiva = ordem[(indice - 1 + ordem.length) % ordem.length];
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.abaAtiva = ordem[0];
    } else if (event.key === 'End') {
      event.preventDefault();
      this.abaAtiva = ordem[ordem.length - 1];
    }
  }

  salvarFilme(form: NgForm): void {
    this.erroFilme = '';
    this.mensagemFilme = '';

    if (form.invalid || this.salvandoFilme) {
      form.control.markAllAsTouched();
      this.erroFilme = 'Preencha todos os campos obrigatórios do filme corretamente.';
      return;
    }

    const duracao = Number(this.filmeModelo.duracaoMin);
    if (!Number.isFinite(duracao) || duracao < 1 || duracao > 600) {
      this.erroFilme = 'A duração deve estar entre 1 e 600 minutos.';
      return;
    }

    if (
      !validarDataCalendario(
        this.filmeModelo.dataDia.trim(),
        this.filmeModelo.dataMes.trim(),
        this.filmeModelo.dataAno.trim()
      )
    ) {
      this.erroFilme = 'Data de lançamento inválida no calendário (verifique dia/mês/ano).';
      return;
    }

    const youtubeLimpo = extrairYoutubeId(this.filmeModelo.youtubeId);

    const payload: Filme = {
      titulo: this.filmeModelo.titulo.trim(),
      diretor: this.filmeModelo.diretor.trim(),
      pais: this.filmeModelo.pais.trim(),
      duracaoMin: duracao,
      classificacao: this.filmeModelo.classificacao,
      categoria: this.filmeModelo.categoria,
      dataDia: this.filmeModelo.dataDia.trim(),
      dataMes: this.filmeModelo.dataMes.trim(),
      dataAno: this.filmeModelo.dataAno.trim(),
      capa: this.filmeModelo.capa.trim(),
      trailerImg: this.filmeModelo.trailerImg.trim(),
      youtubeId: youtubeLimpo,
      resenha: this.filmeModelo.resenha.trim(),
      destaqueHome: Boolean(this.filmeModelo.destaqueHome)
    };

    this.salvandoFilme = true;

    if (this.editandoFilmeId) {
      const id = this.editandoFilmeId;
      this.filmeService.atualizarFilme(id, payload).subscribe({
        next: (atualizado) => {
          this.filmes = this.filmes.map((f) => (String(f.id) === id ? atualizado : f));
          this.salvandoFilme = false;
          this.mensagemFilme = 'Filme "' + atualizado.titulo + '" atualizado com sucesso.';
          this.cancelarEdicaoFilme(form);
          this.cdr.detectChanges();
        },
        error: () => {
          this.salvandoFilme = false;
          this.erroFilme = 'Não foi possível atualizar o filme no momento.';
          this.cdr.detectChanges();
        }
      });
      return;
    }

    this.filmeService.incluirFilme(payload).subscribe({
      next: (criado) => {
        this.filmes = [...this.filmes, criado];
        this.salvandoFilme = false;
        this.mensagemFilme = 'Filme "' + criado.titulo + '" cadastrado com sucesso.';
        this.cancelarEdicaoFilme(form);
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoFilme = false;
        this.erroFilme = 'Não foi possível cadastrar o filme no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  editarFilme(filme: Filme): void {
    this.erroFilme = '';
    this.mensagemFilme = '';
    this.filmeConfirmandoId = null;
    this.editandoFilmeId = filme.id !== undefined ? String(filme.id) : null;
    this.filmeModelo = {
      titulo: filme.titulo || '',
      diretor: filme.diretor || '',
      pais: filme.pais || '',
      duracaoMin: filme.duracaoMin ?? 90,
      classificacao: filme.classificacao || '14',
      categoria: filme.categoria || 'NACIONAL',
      dataDia: filme.dataDia || '',
      dataMes: filme.dataMes || '',
      dataAno: filme.dataAno || '',
      capa: filme.capa || 'img/capa-sometimes.jpg',
      trailerImg: filme.trailerImg || 'img/trailer-sometimes.jpg',
      youtubeId: filme.youtubeId || '',
      resenha: filme.resenha || '',
      destaqueHome: Boolean(filme.destaqueHome)
    };
  }

  buscarCapaHD(): void {
    const titulo = this.filmeModelo.titulo.trim();
    if (titulo.length < 2 || this.buscandoCapa) {
      return;
    }

    this.buscandoCapa = true;
    this.erroFilme = '';
    this.mensagemFilme = '';

    this.filmeService.buscarCapaHD(titulo, this.filmeModelo.dataAno).subscribe({
      next: (url) => {
        this.buscandoCapa = false;
        if (url) {
          this.filmeModelo.capa = url;
          this.mensagemFilme = 'Capa HD encontrada e aplicada.';
        } else {
          this.erroFilme = 'Nenhuma capa HD encontrada para este título.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.buscandoCapa = false;
        this.erroFilme = 'Erro ao buscar capa HD.';
        this.cdr.detectChanges();
      }
    });
  }

  aoMudarYoutubeId(valor: string): void {
    const extraido = extrairYoutubeId(valor);
    this.filmeModelo.youtubeId = extraido;
    if (
      !this.filmeModelo.trailerImg ||
      this.filmeModelo.trailerImg === 'img/trailer-sometimes.jpg' ||
      this.filmeModelo.trailerImg.startsWith('https://i.ytimg.com/vi/')
    ) {
      this.filmeModelo.trailerImg = this.filmeService.urlThumbYoutube(extraido);
    }
  }

  cancelarEdicaoFilme(form?: NgForm): void {
    this.editandoFilmeId = null;
    this.filmeModelo = this.criarFilmePadrao();
    if (form) {
      form.resetForm(this.filmeModelo);
    }
  }

  solicitarExclusaoFilme(id: string | number): void {
    this.erroFilme = '';
    this.mensagemFilme = '';
    this.filmeConfirmandoId = String(id);
  }

  cancelarExclusaoFilme(): void {
    this.filmeConfirmandoId = null;
  }

  confirmarExclusaoFilme(id: string | number): void {
    const idTexto = String(id);
    if (this.excluindoFilmeId) {
      return;
    }
    this.erroFilme = '';
    this.mensagemFilme = '';
    this.excluindoFilmeId = idTexto;

    this.filmeService.excluirFilme(idTexto).subscribe({
      next: () => {
        this.filmes = this.filmes.filter((f) => String(f.id) !== idTexto);
        this.filmeConfirmandoId = null;
        this.excluindoFilmeId = null;
        if (this.editandoFilmeId === idTexto) {
          this.cancelarEdicaoFilme();
        }
        this.mensagemFilme = 'Filme excluído com sucesso.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.excluindoFilmeId = null;
        this.erroFilme = 'Não foi possível excluir o filme no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  salvarSessao(form: NgForm): void {
    this.erroSessao = '';
    this.mensagemSessao = '';

    if (form.invalid || this.salvandoSessao) {
      form.control.markAllAsTouched();
      this.erroSessao = 'Preencha todos os campos obrigatórios da sessão corretamente.';
      return;
    }

    const distancia = Number(this.sessaoModelo.distanciaKm);
    if (!Number.isFinite(distancia) || distancia < 1 || distancia > 500) {
      this.erroSessao = 'A distância deve estar entre 1 e 500 km.';
      return;
    }

    const payload: Omit<Sessao, 'id'> = {
      filmeId: this.sessaoModelo.filmeId,
      estado: this.sessaoModelo.estado.trim().toUpperCase(),
      cidade: this.sessaoModelo.cidade.trim(),
      cinema: this.sessaoModelo.cinema.trim(),
      endereco: this.sessaoModelo.endereco.trim(),
      horario: this.sessaoModelo.horario.trim(),
      formato: this.sessaoModelo.formato.trim(),
      distanciaKm: distancia
    };

    this.salvandoSessao = true;

    if (this.editandoSessaoId) {
      const id = this.editandoSessaoId;
      this.filmeService.atualizarSessao(id, payload).subscribe({
        next: (atualizada) => {
          this.sessoes = this.sessoes.map((s) => (s.id === id ? atualizada : s));
          this.salvandoSessao = false;
          this.mensagemSessao = 'Sessão em "' + atualizada.cinema + '" atualizada com sucesso.';
          this.cancelarEdicaoSessao(form);
          this.cdr.detectChanges();
        },
        error: () => {
          this.salvandoSessao = false;
          this.erroSessao = 'Não foi possível atualizar a sessão no momento.';
          this.cdr.detectChanges();
        }
      });
      return;
    }

    this.filmeService.incluirSessao(payload).subscribe({
      next: (criada) => {
        this.sessoes = [...this.sessoes, criada];
        this.salvandoSessao = false;
        this.mensagemSessao = 'Sessão em "' + criada.cinema + '" cadastrada com sucesso.';
        this.cancelarEdicaoSessao(form);
        this.cdr.detectChanges();
      },
      error: () => {
        this.salvandoSessao = false;
        this.erroSessao = 'Não foi possível cadastrar a sessão no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  editarSessao(sessao: Sessao): void {
    this.erroSessao = '';
    this.mensagemSessao = '';
    this.sessaoConfirmandoId = null;
    this.editandoSessaoId = sessao.id;
    this.sessaoModelo = {
      filmeId: sessao.filmeId || '',
      estado: sessao.estado || '',
      cidade: sessao.cidade || '',
      cinema: sessao.cinema || '',
      endereco: sessao.endereco || '',
      horario: sessao.horario || '',
      formato: sessao.formato || '',
      distanciaKm: sessao.distanciaKm ?? 5
    };
  }

  cancelarEdicaoSessao(form?: NgForm): void {
    this.editandoSessaoId = null;
    this.sessaoModelo = this.criarSessaoPadrao();
    if (form) {
      form.resetForm(this.sessaoModelo);
    }
  }

  solicitarExclusaoSessao(id: string): void {
    this.erroSessao = '';
    this.mensagemSessao = '';
    this.sessaoConfirmandoId = id;
  }

  cancelarExclusaoSessao(): void {
    this.sessaoConfirmandoId = null;
  }

  confirmarExclusaoSessao(id: string): void {
    if (this.excluindoSessaoId) {
      return;
    }
    this.erroSessao = '';
    this.mensagemSessao = '';
    this.excluindoSessaoId = id;

    this.filmeService.excluirSessao(id).subscribe({
      next: () => {
        this.sessoes = this.sessoes.filter((s) => s.id !== id);
        this.sessaoConfirmandoId = null;
        this.excluindoSessaoId = null;
        if (this.editandoSessaoId === id) {
          this.cancelarEdicaoSessao();
        }
        this.mensagemSessao = 'Sessão excluída com sucesso.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.excluindoSessaoId = null;
        this.erroSessao = 'Não foi possível excluir a sessão no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  solicitarExclusaoSugestao(id: string): void {
    this.erroSugestao = '';
    this.mensagemSugestao = '';
    this.sugestaoConfirmandoId = id;
  }

  cancelarExclusaoSugestao(): void {
    this.sugestaoConfirmandoId = null;
  }

  confirmarExclusaoSugestao(id: string): void {
    if (this.excluindoSugestaoId) {
      return;
    }
    this.erroSugestao = '';
    this.mensagemSugestao = '';
    this.excluindoSugestaoId = id;

    this.sugestaoService.excluirSugestao(id).subscribe({
      next: () => {
        this.sugestoes = this.sugestoes.filter((sg) => sg.id !== id);
        this.sugestaoConfirmandoId = null;
        this.excluindoSugestaoId = null;
        this.mensagemSugestao = 'Sugestão excluída com sucesso.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.excluindoSugestaoId = null;
        this.erroSugestao = 'Não foi possível excluir a sugestão no momento.';
        this.cdr.detectChanges();
      }
    });
  }

  obterTituloFilme(filmeId: string): string {
    const encontrado = this.filmes.find((f) => String(f.id) === String(filmeId));
    return encontrado ? encontrado.titulo : filmeId;
  }

  formatarDataSugestao(iso: string): string {
    if (!iso) {
      return '';
    }
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) {
      return iso;
    }
    return data.toLocaleDateString('pt-BR');
  }

  private carregarDados(): void {
    this.filmeService.getFilmes().subscribe({
      next: (filmes) => {
        this.filmes = filmes;
        if (!this.sessaoModelo.filmeId && filmes.length > 0 && filmes[0].id !== undefined) {
          this.sessaoModelo.filmeId = String(filmes[0].id);
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.filmes = [];
        this.cdr.detectChanges();
      }
    });

    this.filmeService.getSessoes().subscribe({
      next: (sessoes) => {
        this.sessoes = sessoes;
        this.cdr.detectChanges();
      },
      error: () => {
        this.sessoes = [];
        this.cdr.detectChanges();
      }
    });

    this.sugestaoService.getSugestoes().subscribe({
      next: (sugestoes) => {
        this.sugestoes = sugestoes;
        this.cdr.detectChanges();
      },
      error: () => {
        this.sugestoes = [];
        this.cdr.detectChanges();
      }
    });
  }

  private criarFilmePadrao(): FilmeFormulario {
    return {
      titulo: '',
      diretor: '',
      pais: '',
      duracaoMin: 90,
      classificacao: '14',
      categoria: 'NACIONAL',
      dataDia: '',
      dataMes: '',
      dataAno: '',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      youtubeId: '',
      resenha: '',
      destaqueHome: false
    };
  }

  private criarSessaoPadrao(): SessaoFormulario {
    return {
      filmeId: this.filmes.length > 0 && this.filmes[0].id !== undefined ? String(this.filmes[0].id) : '',
      estado: '',
      cidade: '',
      cinema: '',
      endereco: '',
      horario: '',
      formato: '',
      distanciaKm: 5
    };
  }

  private normalizarTexto(valor: string): string {
    return (valor || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
