import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStockDividends } from '../../../test/fixtures';
import { mockScreen, renderWithTheme } from '../../../test/render';
import DividendTable from './DividendTable';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('DividendTable', () => {
    it('lists each ex-date in a table on a wide screen', async () => {
        const user = userEvent.setup();
        renderWithTheme(<DividendTable years={createStockDividends().years} />);

        await user.click(screen.getByRole('button', { name: '展開2026 年的 2 次除權息' }));

        const events = await screen.findByRole('table', { name: '各次除權息' });
        expect(within(events).getAllByRole('row')).toHaveLength(3);
    });

    it('stacks each ex-date on a phone, so the fill days show without scrolling sideways', async () => {
        mockScreen('phone');
        const user = userEvent.setup();
        renderWithTheme(<DividendTable years={createStockDividends().years} />);

        await user.click(screen.getByRole('button', { name: '展開2026 年的 2 次除權息' }));

        const events = await screen.findByRole('list', { name: '各次除權息' });
        expect(screen.queryByRole('table', { name: '各次除權息' })).not.toBeInTheDocument();
        const [filled, waiting] = within(events).getAllByRole('listitem');
        expect(filled).toHaveTextContent('2026/06/11');
        expect(filled).toHaveTextContent('除息');
        expect(filled).toHaveTextContent('1 天填權息');
        expect(filled).toHaveTextContent('現金 5.00');
        expect(filled).toHaveTextContent('除權息前收盤 1,050.00');
        expect(filled).toHaveTextContent('填權息日 2026/06/12');
        expect(waiting).toHaveTextContent('2026/09/16');
        expect(waiting).toHaveTextContent('尚未填權息');
    });

    it('marks an estimated stock dividend on a phone too', async () => {
        mockScreen('phone');
        const user = userEvent.setup();
        renderWithTheme(<DividendTable years={createStockDividends().years} />);

        await user.click(screen.getByRole('button', { name: '展開2005 年的 1 次除權息' }));

        const events = await screen.findByRole('list', { name: '各次除權息' });
        expect(within(events).getByRole('listitem')).toHaveTextContent('股票 0.50＊');
        expect(within(events).getByRole('listitem')).toHaveTextContent('15 天填權息');
    });
});
