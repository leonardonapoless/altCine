import { TestBed } from '@angular/core/testing';
import { LogoAltcineComponent } from './logo-altcine.component';

describe('LogoAltcineComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoAltcineComponent]
    }).compileComponents();
  });

  it('deve renderizar o SVG inline com viewBox e ids unicos por instancia', () => {
    const fixtureA = TestBed.createComponent(LogoAltcineComponent);
    const fixtureB = TestBed.createComponent(LogoAltcineComponent);
    fixtureA.detectChanges();
    fixtureB.detectChanges();

    const svgA = (fixtureA.nativeElement as HTMLElement).querySelector('svg.logo-svg');
    const svgB = (fixtureB.nativeElement as HTMLElement).querySelector('svg.logo-svg');

    expect(svgA).toBeTruthy();
    expect(svgB).toBeTruthy();
    expect(svgA?.getAttribute('viewBox')).toBe('0 0 349 282');
    expect(fixtureA.componentInstance.uid).not.toBe(fixtureB.componentInstance.uid);

    const clipA = svgA?.querySelector('clipPath')?.getAttribute('id');
    const clipB = svgB?.querySelector('clipPath')?.getAttribute('id');
    expect(clipA).toBeTruthy();
    expect(clipA).not.toBe(clipB);
  });

  it('deve marcar paths de overflow de mascara para nao interceptar cliques', () => {
    const fixture = TestBed.createComponent(LogoAltcineComponent);
    fixture.detectChanges();

    const overflowPaths = (fixture.nativeElement as HTMLElement).querySelectorAll('path.mascara-overflow');
    expect(overflowPaths.length).toBe(3);
  });

  it('deve expor data-tema e marcar apenas texto Cine e linha escura para adaptacao de cor', () => {
    const fixture = TestBed.createComponent(LogoAltcineComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const svg = el.querySelector('svg.logo-svg');
    expect(svg?.getAttribute('data-tema')).toBe('auto');

    fixture.componentRef.setInput('tema', 'escuro');
    fixture.detectChanges();
    expect(svg?.getAttribute('data-tema')).toBe('escuro');

    fixture.componentRef.setInput('tema', 'claro');
    fixture.detectChanges();
    expect(svg?.getAttribute('data-tema')).toBe('claro');

    expect(el.querySelectorAll('path.logo-texto-cine').length).toBe(1);
    expect(el.querySelectorAll('path.logo-linha-cine').length).toBe(1);

    const linhaAmarela = el.querySelector('path[stroke="#FFF500"]');
    expect(linhaAmarela).toBeTruthy();
    expect(linhaAmarela?.classList.contains('logo-linha-cine')).toBe(false);
  });
});
