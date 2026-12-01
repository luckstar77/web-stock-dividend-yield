import LinearProgress from '@mui/material/LinearProgress';
import { RouteObject } from 'react-router';
import Layout from '../components/layout/Layout';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import RouteErrorPage from '../pages/RouteErrorPage';

export const routes: RouteObject[] = [
    {
        path: '/',
        element: <Layout />,
        // Shown while a lazy page loads on the first visit.
        hydrateFallbackElement: <LinearProgress aria-label="載入中" />,
        children: [
            {
                // A page that fails to load keeps the header and the footer around the message.
                errorElement: <RouteErrorPage />,
                children: [
                    { index: true, element: <HomePage /> },
                    {
                        path: 'stock/:stockId',
                        // The chart library is only needed on this page, so it loads with it.
                        lazy: async () => ({ Component: (await import('../pages/StockPage')).default }),
                    },
                    { path: '*', element: <NotFoundPage /> },
                ],
            },
        ],
    },
];
