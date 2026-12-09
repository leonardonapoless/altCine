import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Filme } from '../../../Filme';
import { CategoriaVitrineComponent } from './categoria-vitrine.component';

describe('CategoriaVitrineComponent', () => {
  const filmesInternacionais: Filme[] = [
    {
      id: 'f1',
      titulo: 'Sometimes I Think About Dying',
      diretor: 'Rachel Lambert',
      pais: 'Estados Unidos',
      duracaoMin: 91,
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      youtubeId: 'z9gIOmX1G-s',
      resenha: 'Fran trabalha em um escritório comum.'
    },
    {
      id: 'f3',
      titulo: 'Vidas Passadas',
      diretor: 'Celine Song',
      pais: 'Estados Unidos / Coreia do Sul',
      duracaoMin: 106,
      categoria: 'INTERNACIONAL',
      dataDia: '25',
      dataMes: '01',
      dataAno: '2024',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      youtubeId: 'WJTnve_kdu0',
      resenha: 'Nora e Hae Sung se reencontram em Nova York.'
    },
    {
      id: 'f4',
      titulo: 'Aftersun',
      diretor: 'Charlotte Wells',
      pais: 'Reino Unido / Estados Unidos',
      duracaoMin: 102,
      categoria: 'INTERNACIONAL',
      dataDia: '01',
      dataMes: '12',
      dataAno: '2022',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      youtubeId: 'Yzfx9o3X-40',
      resenha: 'Sophie reflete sobre férias com seu pai.'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriaVitrineComponent],
      providers: [provideZoneChangeDetection(), provideRouter([])]
    }).compileComponents();
  });

  it('deve manter o popup maximizado após ciclos de detecção de mudanças e restaurar no segundo clique', () => {
    const fixture = TestBed.createComponent(CategoriaVitrineComponent);
    fixture.componentRef.setInput('categoria', 'INTERNACIONAL');
    fixture.componentRef.setInput('filmes', filmesInternacionais);
    fixture.componentRef.setInput('sessoes', []);
    fixture.detectChanges();

    const triggers = fixture.nativeElement.querySelectorAll('.mini-player-card') as NodeListOf<HTMLElement>;
    expect(triggers.length).toBe(3);

    triggers[1].click();
    fixture.detectChanges();

    const janela = fixture.nativeElement.querySelector('.popup-janela') as HTMLElement;
    expect(janela).not.toBeNull();
    expect(janela.classList.contains('popup-maximizado')).toBe(false);

    const maxBtn = fixture.nativeElement.querySelector(
      'button[aria-label*="Maximiz"], button[aria-label*="Restaur"]'
    ) as HTMLButtonElement;
    expect(maxBtn).not.toBeNull();

    maxBtn.click();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(janela.classList.contains('popup-maximizado')).toBe(true);

    maxBtn.click();
    fixture.detectChanges();

    expect(janela.classList.contains('popup-maximizado')).toBe(false);
  });

  it('deve filtrar por múltiplos termos, exibir estado vazio e restaurar ao limpar filtros', () => {
    const fixture = TestBed.createComponent(CategoriaVitrineComponent);
    const comp = fixture.componentInstance;
    fixture.componentRef.setInput('categoria', 'INTERNACIONAL');
    fixture.componentRef.setInput('filmes', filmesInternacionais);
    fixture.componentRef.setInput('sessoes', []);
    fixture.detectChanges();

    comp.atualizarTermoBusca('celine 2024');
    fixture.detectChanges();
    expect(comp.filmesExibidos().length).toBe(1);
    expect(comp.filmesExibidos()[0].id).toBe('f3');
    expect(fixture.nativeElement.querySelector('.cat-btn-limpar-input')).not.toBeNull();

    comp.atualizarTermoBusca('termo-inexistente-xyz');
    fixture.detectChanges();
    expect(comp.filmesExibidos().length).toBe(0);
    expect(fixture.nativeElement.querySelector('.cat-vazio-card')).not.toBeNull();

    const limparBtn = fixture.nativeElement.querySelector('.cat-vazio-card .btn-atalho-sessao') as HTMLButtonElement;
    limparBtn.click();
    fixture.detectChanges();
    expect(comp.filmesExibidos().length).toBe(3);
    expect(comp.termoBusca()).toBe('');
  });

  it('deve ordenar corretamente e resetar filtros ao trocar de categoria', () => {
    const fixture = TestBed.createComponent(CategoriaVitrineComponent);
    const comp = fixture.componentInstance;
    fixture.componentRef.setInput('categoria', 'INTERNACIONAL');
    fixture.componentRef.setInput('filmes', filmesInternacionais);
    fixture.componentRef.setInput('sessoes', []);
    fixture.detectChanges();

    comp.selecionarOrdenacao('az');
    fixture.detectChanges();
    expect(comp.filmesExibidos().map((f) => f.titulo)).toEqual([
      'Aftersun',
      'Sometimes I Think About Dying',
      'Vidas Passadas'
    ]);

    comp.selecionarOrdenacao('classicos');
    fixture.detectChanges();
    expect(comp.filmesExibidos()[0].id).toBe('f4');

    comp.atualizarTermoBusca('Aftersun');
    fixture.detectChanges();
    expect(comp.filmesExibidos().length).toBe(1);

    fixture.componentRef.setInput('categoria', 'THROWBACKS');
    fixture.detectChanges();
    expect(comp.termoBusca()).toBe('');
    expect(comp.ordenacao()).toBe('curadoria');
    expect(comp.filtroRapido()).toBe('todos');
  });
});
