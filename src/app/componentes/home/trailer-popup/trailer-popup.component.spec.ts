import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Filme } from '../../../Filme';
import { TrailerPopupComponent } from './trailer-popup.component';

describe('TrailerPopupComponent', () => {
  const filmeA: Filme = {
    id: 'f1',
    titulo: 'Sometimes I Think About Dying',
    categoria: 'INTERNACIONAL',
    dataDia: '23',
    dataMes: '05',
    dataAno: '2024',
    capa: 'img/capa-sometimes.jpg',
    trailerImg: 'img/trailer-sometimes.jpg',
    youtubeId: 'z9gIOmX1G-s',
    resenha: 'Resenha teste.'
  };

  const filmeB: Filme = {
    ...filmeA,
    id: 'f4',
    titulo: 'Aftersun',
    youtubeId: 'Yzfx9o3X-40'
  };

  const originalClientWidthDesc = Object.getOwnPropertyDescriptor(document.documentElement, 'clientWidth');

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalClientWidthDesc) {
      Object.defineProperty(document.documentElement, 'clientWidth', originalClientWidthDesc);
    } else {
      delete (document.documentElement as unknown as { clientWidth?: number }).clientWidth;
    }
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrailerPopupComponent],
      providers: [provideZoneChangeDetection()]
    }).compileComponents();
  });

  function configurarGeometria(anchorLeft: number, anchorWidth: number, viewportW = 1440): void {
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: viewportW
    });
    const hostEl = document.body;
    vi.spyOn(hostEl, 'getBoundingClientRect').mockReturnValue({
      left: anchorLeft,
      right: anchorLeft + anchorWidth,
      width: anchorWidth,
      top: 400,
      bottom: 640,
      height: 240,
      x: anchorLeft,
      y: 400,
      toJSON: () => ({})
    });
  }

  it('deve posicionar o popup na coluna esquerda mantendo a cauda padrão à esquerda', () => {
    configurarGeometria(100, 430, 1440);
    const fixture = TestBed.createComponent(TrailerPopupComponent);
    const comp = fixture.componentInstance;

    fixture.componentRef.setInput('filme', filmeA);
    fixture.detectChanges();

    expect(comp.popupLeftPx).toBe(169);
    expect(comp.tailLeftPx).toBe(44);
    expect(comp.tailInvertido).toBe(false);
  });

  it('deve manter o popup dentro da viewport na coluna direita e inverter a cauda apontando para a âncora', () => {
    configurarGeometria(1010, 320, 1440);
    const fixture = TestBed.createComponent(TrailerPopupComponent);
    const comp = fixture.componentInstance;

    fixture.componentRef.setInput('filme', filmeB);
    fixture.detectChanges();

    expect(comp.popupLeftPx).not.toBeNull();
    expect(1010 + (comp.popupLeftPx ?? 0) + 640).toBeLessThanOrEqual(1440 - 18);
    expect(comp.tailInvertido).toBe(true);
    const leftViewport = 1010 + (comp.popupLeftPx ?? 0);
    const pontaCaudaViewport = leftViewport + (comp.tailLeftPx ?? 0) + 54;
    expect(pontaCaudaViewport).toBe(1010 + 160);
  });

  it('deve maximizar dentro da viewport e preservar maximizado ao receber clone do mesmo filme', () => {
    configurarGeometria(1010, 320, 1440);
    const fixture = TestBed.createComponent(TrailerPopupComponent);
    const comp = fixture.componentInstance;

    fixture.componentRef.setInput('filme', filmeB);
    fixture.detectChanges();

    const maxBtn = fixture.nativeElement.querySelector(
      'button[aria-label*="Maximiz"]'
    ) as HTMLButtonElement;
    maxBtn.click();
    fixture.detectChanges();

    const janela = fixture.nativeElement.querySelector('.popup-janela') as HTMLElement;
    expect(janela.classList.contains('popup-maximizado')).toBe(true);
    expect(1010 + (comp.popupLeftPx ?? 0) + 820).toBeLessThanOrEqual(1440 - 12);

    const filmeBClone: Filme = { ...filmeB };
    fixture.componentRef.setInput('filme', filmeBClone);
    fixture.detectChanges();

    expect(comp.maximizado).toBe(true);
    expect(janela.classList.contains('popup-maximizado')).toBe(true);

    fixture.componentRef.setInput('filme', filmeA);
    fixture.detectChanges();
    expect(comp.maximizado).toBe(false);

    const maxBtnA = fixture.nativeElement.querySelector(
      'button[aria-label*="Maximiz"]'
    ) as HTMLButtonElement;
    maxBtnA.click();
    fixture.detectChanges();
    expect(comp.maximizado).toBe(true);

    fixture.componentRef.setInput('filme', null);
    fixture.detectChanges();
    expect(comp.maximizado).toBe(false);
  });
});
