import html from '../index.html?raw';
import { mockScreen } from './test/render';

const FONT_HOST = 'fonts.googleapis.com';

function fontLinks(): HTMLLinkElement[] {
    return [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter((link) => link.href.includes(FONT_HOST));
}

/** Runs the inline script of index.html that decides whether to load the web font. */
function runFontLoader() {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const script = page.querySelector('script[data-purpose="web-font"]');
    if(!script?.textContent) throw new Error('index.html has no web-font script');
    new Function(script.textContent)();
}

afterEach(() => {
    vi.unstubAllGlobals();
    document.head.querySelectorAll('link[href*="fonts.g"]').forEach((link) => link.remove());
});

describe('index.html', () => {
    it('never blocks the first paint on the web font stylesheet', () => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const blocking = [...page.querySelectorAll('link[rel="stylesheet"]')].filter((link) => link.getAttribute('href')?.includes(FONT_HOST));

        expect(blocking).toEqual([]);
    });

    it('skips the web font on a phone, which already has a Traditional Chinese font', () => {
        mockScreen('phone');

        runFontLoader();

        expect(fontLinks()).toHaveLength(0);
    });

    it('loads the web font on a mouse-driven screen', () => {
        mockScreen('desktop');

        runFontLoader();

        expect(fontLinks()).toHaveLength(1);
        expect(fontLinks()[0].href).toContain('family=Noto+Sans+TC');
    });
});
