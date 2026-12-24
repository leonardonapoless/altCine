import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { YoutubePlayerComponent } from './youtube-player.component';

describe('YoutubePlayerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YoutubePlayerComponent],
      providers: [provideZoneChangeDetection()]
    }).compileComponents();
  });

  it('deve montar URL do embed com autoplay=1, mute=1, controls=0, enablejsapi=1 e aplicar iframeClass', () => {
    const fixture = TestBed.createComponent(YoutubePlayerComponent);
    const comp = fixture.componentInstance;
    comp.youtubeId = 'z9gIOmX1G-s';
    comp.cardRef = 'f1';
    comp.iframeClass = 'popup-iframe';
    comp.ngOnChanges({
      youtubeId: new SimpleChange(undefined, 'z9gIOmX1G-s', true)
    });
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe).not.toBeNull();
    expect(iframe.classList.contains('popup-iframe')).toBe(true);
    const src = iframe.getAttribute('src') || '';
    expect(src).toContain('youtube-nocookie.com/embed/z9gIOmX1G-s');
    expect(src).toContain('autoplay=1');
    expect(src).toContain('mute=1');
    expect(src).toContain('controls=0');
    expect(src).toContain('enablejsapi=1');
  });

  it('deve enviar comandos postMessage para play/pause, mudo/som e seek', () => {
    const fixture = TestBed.createComponent(YoutubePlayerComponent);
    const comp = fixture.componentInstance;
    comp.youtubeId = 'z9gIOmX1G-s';
    comp.ngOnChanges({
      youtubeId: new SimpleChange(undefined, 'z9gIOmX1G-s', true)
    });
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    const postMessageSpy = vi.fn();
    Object.defineProperty(iframe, 'contentWindow', {
      configurable: true,
      value: { postMessage: postMessageSpy }
    });

    const btnPlay = fixture.nativeElement.querySelector('.yt-ctrl-btn') as HTMLButtonElement;
    btnPlay.click();
    expect(comp.reproduzindo).toBe(false);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
      'https://www.youtube-nocookie.com'
    );

    btnPlay.click();
    expect(comp.reproduzindo).toBe(true);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
      'https://www.youtube-nocookie.com'
    );

    const btnSom = fixture.nativeElement.querySelector('.yt-ctrl-som') as HTMLButtonElement;
    btnSom.click();
    expect(comp.mutado).toBe(false);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
      'https://www.youtube-nocookie.com'
    );

    btnSom.click();
    expect(comp.mutado).toBe(true);
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'mute', args: [] }),
      'https://www.youtube-nocookie.com'
    );

    const range = fixture.nativeElement.querySelector('.yt-progresso') as HTMLInputElement;
    range.value = '42';
    range.dispatchEvent(new Event('input'));
    expect(postMessageSpy).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'seekTo', args: [42, true] }),
      'https://www.youtube-nocookie.com'
    );
  });

  it('deve atualizar pronto, estado, mudo e tempo via MessageEvent do YouTube', () => {
    const fixture = TestBed.createComponent(YoutubePlayerComponent);
    const comp = fixture.componentInstance;
    comp.youtubeId = 'z9gIOmX1G-s';
    comp.ngOnChanges({
      youtubeId: new SimpleChange(undefined, 'z9gIOmX1G-s', true)
    });
    fixture.detectChanges();

    const evento = new MessageEvent('message', {
      origin: 'https://www.youtube-nocookie.com',
      data: JSON.stringify({
        event: 'infoDelivery',
        info: {
          playerState: 1,
          currentTime: 12,
          duration: 78,
          muted: false
        }
      })
    });
    window.dispatchEvent(evento);
    fixture.detectChanges();

    expect(comp.pronto).toBe(true);
    expect(comp.reproduzindo).toBe(true);
    expect(comp.mutado).toBe(false);
    const tempo = fixture.nativeElement.querySelector('.yt-tempo') as HTMLElement;
    expect(tempo.textContent).toContain('0:12 / 1:18');
  });

  it('deve exibir poster quando autoplay=false e iniciar iframe com audio ao clicar', () => {
    const fixture = TestBed.createComponent(YoutubePlayerComponent);
    const comp = fixture.componentInstance;
    comp.youtubeId = 'z9gIOmX1G-s';
    comp.autoplay = false;
    comp.posterUrl = 'https://i.ytimg.com/vi/z9gIOmX1G-s/sddefault.jpg';
    comp.ngOnChanges({
      youtubeId: new SimpleChange(undefined, 'z9gIOmX1G-s', true),
      autoplay: new SimpleChange(true, false, true),
      posterUrl: new SimpleChange('', comp.posterUrl, true)
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('iframe')).toBeNull();
    const posterBtn = fixture.nativeElement.querySelector('.yt-poster-btn') as HTMLButtonElement;
    expect(posterBtn).not.toBeNull();
    const posterImg = posterBtn.querySelector('.yt-poster-img') as HTMLImageElement;
    expect(posterImg.getAttribute('src')).toBe('https://i.ytimg.com/vi/z9gIOmX1G-s/sddefault.jpg');

    posterBtn.click();
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe).not.toBeNull();
    const src = iframe.getAttribute('src') || '';
    expect(src).toContain('autoplay=1');
    expect(src).toContain('mute=0');
  });
});
