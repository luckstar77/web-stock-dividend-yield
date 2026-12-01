import { screen } from '@testing-library/react';
import { createStockList } from '../test/fixtures';
import { mockFetch, ok, renderRoute } from '../test/render';

// What a phone sees when the connection drops while the page's script is being fetched.
vi.mock('../pages/StockPage', () => {
    throw new TypeError('Failed to fetch dynamically imported module');
});

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    mockFetch([{ path: '/v1/stocks', body: ok(createStockList()) }]);
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('routes', () => {
    it('offers a reload, inside the usual layout, when a page fails to load', async () => {
        renderRoute('/stock/2330?from=home');

        expect(await screen.findByRole('heading', { level: 1, name: '頁面載入失敗' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '重新整理' })).toHaveAttribute('href', '/stock/2330?from=home');
        expect(screen.getByRole('link', { name: '權息通首頁' })).toBeInTheDocument();
    });
});
