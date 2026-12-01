import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import { Theme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Fragment, useState } from 'react';
import { DividendEventItem, DividendYear } from '../../../api/types';
import { formatAmount, formatDate, formatFillDays, formatKind, formatPercent } from '../../../utils/format';

const NUMERIC_CELL = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;
const STICKY_CELL = { position: 'sticky', left: 0, zIndex: 1, backgroundColor: 'background.paper' } as const;
/** Like Goodinfo and 財報狗: the recent years first, the full history on request. */
export const INITIAL_YEAR_COUNT = 10;
const COLUMN_COUNT = 8;
/** The horizontal padding MUI gives a table cell. */
const CELL_PADDING_X = 16;
/** A year row is tapped to expand it; 48px is a comfortable target for a finger. */
const TOUCH_ROW_HEIGHT = 48;
const STATUS_DOT_SIZE = 8;
const EVENTS_LABEL = '各次除權息';
const ESTIMATE_MARK = '＊';
const ESTIMATE_TITLE = '配股數由交易所表格推算';
/**
 * The table is wider than a phone and scrolls sideways. The details of a year stay pinned to the visible width
 * (100cqw is the width of the scrolling container), so they do not scroll away with the columns.
 */
const PINNED_DETAILS = { position: 'sticky', left: CELL_PADDING_X, width: `calc(100cqw - ${CELL_PADDING_X * 2}px)` } as const;

/** A year is filled once its last ex-date is filled, so the year takes the longest wait of its ex-dates. */
function yearFillDays(year: DividendYear): number | null {
    if(!year.isFilled) return null;
    return Math.max(...year.events.map((event) => event.fillDayCount ?? 0));
}

function FillChip({ filled }: { filled: boolean }) {
    return filled
        ? <Chip size="small" label="已填權息" color="secondary" variant="outlined" />
        : <Chip size="small" label="未填權息" color="warning" variant="outlined" />;
}

function EventRows({ events }: { events: DividendEventItem[] }) {
    return (
        <Table size="small" aria-label={EVENTS_LABEL}>
            <TableHead>
                <TableRow>
                    <TableCell>除權息日</TableCell>
                    <TableCell>類型</TableCell>
                    <TableCell align="right">除權息前收盤</TableCell>
                    <TableCell align="right">現金股利</TableCell>
                    <TableCell align="right">股票股利</TableCell>
                    <TableCell>填權息日</TableCell>
                    <TableCell align="right">填息天數</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {events.map((event, index) => (
                    // A stock could in theory have an ex-date in each market on the same day.
                    <TableRow key={`${event.exDate}-${index}`}>
                        <TableCell sx={NUMERIC_CELL}>{formatDate(event.exDate)}</TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatKind(event.kind)}</TableCell>
                        <TableCell align="right" sx={NUMERIC_CELL}>{formatAmount(event.preExClose)}</TableCell>
                        <TableCell align="right" sx={NUMERIC_CELL}>{formatAmount(event.cashDividend)}</TableCell>
                        <TableCell align="right" sx={NUMERIC_CELL}>
                            {formatAmount(event.stockDividend)}{event.isAmountEstimated && <sup title={ESTIMATE_TITLE}>{ESTIMATE_MARK}</sup>}
                        </TableCell>
                        <TableCell sx={NUMERIC_CELL}>{event.filledDate ? formatDate(event.filledDate) : '—'}</TableCell>
                        <TableCell align="right" sx={NUMERIC_CELL}>{formatFillDays(event.fillDayCount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function eventDetails(event: DividendEventItem): string[] {
    const details: string[] = [];
    if(event.cashDividend > 0) details.push(`現金 ${formatAmount(event.cashDividend)}`);
    if(event.stockDividend > 0) details.push(`股票 ${formatAmount(event.stockDividend)}${event.isAmountEstimated ? ESTIMATE_MARK : ''}`);
    details.push(`除權息前收盤 ${formatAmount(event.preExClose)}`);
    if(event.filledDate) details.push(`填權息日 ${formatDate(event.filledDate)}`);
    return details;
}

/** The dot carries the state by color; the words stay in the text color so they are readable in both themes. */
function FillStatus({ event }: { event: DividendEventItem }) {
    const isFilled = event.fillDayCount !== null;
    return (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, typography: 'body2', fontWeight: 500, whiteSpace: 'nowrap' }}>
            <Box
                component="span"
                aria-hidden
                sx={{ width: STATUS_DOT_SIZE, height: STATUS_DOT_SIZE, borderRadius: '50%', bgcolor: isFilled ? 'secondary.main' : 'warning.main' }}
            />
            {isFilled ? `${formatFillDays(event.fillDayCount)}填權息` : '尚未填權息'}
        </Box>
    );
}

/** Seven columns do not fit a phone: each ex-date becomes a short block, with the fill days in sight at once. */
function EventList({ events }: { events: DividendEventItem[] }) {
    return (
        <Box component="ul" aria-label={EVENTS_LABEL} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {events.map((event, index) => (
                <Box component="li" key={`${event.exDate}-${index}`} sx={{ py: 1, borderTop: index === 0 ? 0 : 1, borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
                        <Box component="span" sx={{ ...NUMERIC_CELL, fontWeight: 700 }}>
                            {formatDate(event.exDate)}
                            <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>{formatKind(event.kind)}</Typography>
                        </Box>
                        <FillStatus event={event} />
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, mt: 0.25, typography: 'body2', color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                        {eventDetails(event).map((detail) => <Box component="span" key={detail} sx={{ whiteSpace: 'nowrap' }}>{detail}</Box>)}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}

function YearRow({ year, isPhone }: { year: DividendYear; isPhone: boolean }) {
    const [open, setOpen] = useState(false);
    const isEstimated = year.events.some((event) => event.isAmountEstimated);
    const label = `${year.year} 年的 ${year.events.length} 次除權息`;

    return (
        <Fragment>
            <TableRow
                hover
                onClick={() => setOpen(!open)}
                sx={(theme) => ({
                    cursor: 'pointer',
                    '& > td': { borderBottom: open ? 'none' : undefined },
                    '@media (pointer: coarse)': { height: TOUCH_ROW_HEIGHT },
                    // The pinned year cell is opaque so that the columns can scroll under it; tint it like the rest of the row.
                    '@media (hover: hover)': {
                        '&:hover > td:first-of-type': {
                            backgroundImage: `linear-gradient(${(theme.vars ?? theme).palette.action.hover}, ${(theme.vars ?? theme).palette.action.hover})`,
                        },
                    },
                    // A tap leaves :hover on the last row touched.
                    '@media (hover: none)': { '&.MuiTableRow-hover:hover': { backgroundColor: 'transparent' } },
                })}
            >
                <TableCell sx={{ ...STICKY_CELL, ...NUMERIC_CELL, fontWeight: 700, py: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton size="small" aria-label={open ? `收合${label}` : `展開${label}`} aria-expanded={open}>
                            {open ? <KeyboardArrowUp fontSize="small" /> : <KeyboardArrowDown fontSize="small" />}
                        </IconButton>
                        {year.year}
                    </Box>
                </TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>{formatAmount(year.cashDividend)}</TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>
                    {formatAmount(year.stockDividend)}{isEstimated && <sup title={ESTIMATE_TITLE}>{ESTIMATE_MARK}</sup>}
                </TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>{formatPercent(year.cashYieldRatio)}</TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>{formatPercent(year.retroactiveYieldRatio)}</TableCell>
                <TableCell align="center"><FillChip filled={year.isFilled} /></TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>{formatFillDays(yearFillDays(year))}</TableCell>
                <TableCell align="right" sx={NUMERIC_CELL}>{year.events.length}</TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={COLUMN_COUNT} sx={{ py: 0, ...(open ? {} : { borderBottom: 'none' }) }}>
                    <Box sx={isPhone ? PINNED_DETAILS : undefined}>
                        <Collapse in={open} timeout="auto" unmountOnExit>
                            <Box sx={{ py: isPhone ? 0.5 : 1.5, pl: { sm: 5 } }}>
                                {isPhone ? <EventList events={year.events} /> : <EventRows events={year.events} />}
                            </Box>
                        </Collapse>
                    </Box>
                </TableCell>
            </TableRow>
        </Fragment>
    );
}

export default function DividendTable({ years }: { years: DividendYear[] }) {
    const [showAll, setShowAll] = useState(false);
    const isPhone = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
    const hasEstimate = years.some((year) => year.events.some((event) => event.isAmountEstimated));
    const hiddenCount = years.length - INITIAL_YEAR_COUNT;
    const shownYears = showAll || hiddenCount <= 0 ? years : years.slice(0, INITIAL_YEAR_COUNT);

    return (
        <Card>
            <CardContent sx={{ pb: 1 }}>
                <Typography variant="h6" component="h2">歷年除權息明細</Typography>
                <Typography variant="body2" color="text.secondary">點選年度可展開每一次除權息與填息天數</Typography>
            </CardContent>
            <TableContainer sx={{ containerType: 'inline-size' }}>
                <Table size="small" aria-label="歷年除權息明細" sx={{ minWidth: 720 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={STICKY_CELL}>年度</TableCell>
                            <TableCell align="right">現金股利</TableCell>
                            <TableCell align="right">股票股利</TableCell>
                            <TableCell align="right">現金殖利率</TableCell>
                            <TableCell align="right">還原殖利率</TableCell>
                            <TableCell align="center">填權息</TableCell>
                            <TableCell align="right">填息天數</TableCell>
                            <TableCell align="right">次數</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {shownYears.map((year) => <YearRow key={year.year} year={year} isPhone={isPhone} />)}
                    </TableBody>
                </Table>
            </TableContainer>
            {hiddenCount > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5 }}>
                    <Button onClick={() => setShowAll(!showAll)} endIcon={showAll ? <KeyboardArrowUp /> : <KeyboardArrowDown />}>
                        {showAll ? `只顯示最近 ${INITIAL_YEAR_COUNT} 年` : `顯示全部 ${years.length} 年`}
                    </Button>
                </Box>
            )}
            <CardContent sx={{ pt: 1.5 }}>
                <Typography variant="caption" color="text.secondary" component="p">
                    股利單位為元／股；股票股利以面額 10 元換算。填息天數為日曆天，一年有多次除權息時取最晚填權息的那次。
                    {hasEstimate && ' ＊ 交易所查無詳細資料，配股數由除權息計算結果表推算。'}
                </Typography>
            </CardContent>
        </Card>
    );
}
