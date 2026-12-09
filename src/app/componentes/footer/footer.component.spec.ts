import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('nao deve renderizar arco roxo e deve manter botao desabilitado sem texto', async () => {
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.arco-roxo-rodape')).toBeNull();
    const botao = el.querySelector('.btn-enviar-sugestao') as HTMLButtonElement;
    expect(botao.disabled).toBe(true);

    fixture.componentInstance.sugestaoTexto = '   ';
    fixture.componentInstance.enviarSugestao();
    httpMock.expectNone('http://localhost:3000/sugestoes');
  });

  it('deve enviar sugestao via POST e exibir confirmacao', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    component.sugestaoTexto = 'Mais sessoes em Belo Horizonte!';
    component.enviarSugestao();

    const req = httpMock.expectOne('http://localhost:3000/sugestoes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.texto).toBe('Mais sessoes em Belo Horizonte!');
    req.flush({
      id: 'sg10',
      texto: 'Mais sessoes em Belo Horizonte!',
      dataCriacao: req.request.body.dataCriacao
    });

    expect(component.sugestaoEnviada).toBe(true);
    expect(component.sugestaoTexto).toBe('');
    expect(component.erroEnvio).toBe('');
    expect(el.querySelector('.aviso-sugestao')?.textContent).toContain('Sugestão registrada');
    expect(el.querySelector('.erro-sugestao')).toBeNull();
  });

  it('deve exibir mensagem de erro quando o POST /sugestoes falhar', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    component.sugestaoTexto = 'Adicionar mostra japonesa';
    component.enviarSugestao();

    const req = httpMock.expectOne('http://localhost:3000/sugestoes');
    expect(req.request.method).toBe('POST');
    req.flush('Erro interno', { status: 500, statusText: 'Server Error' });

    expect(component.sugestaoEnviada).toBe(false);
    expect(component.enviando).toBe(false);
    expect(component.erroEnvio.length).toBeGreaterThan(0);
    expect(el.querySelector('.erro-sugestao')?.textContent).toContain('Não foi possível enviar');
    expect(el.querySelector('.aviso-sugestao')).toBeNull();
  });
});
