import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import { useLocation, useRouteError } from 'react-router';
import { useDocumentTitle } from '../utils/use-document-title';

/** Shown when a page cannot load, most often because the connection dropped while its script was being fetched. */
export default function RouteErrorPage() {
    const error = useRouteError();
    const { pathname, search } = useLocation();
    useDocumentTitle('頁面載入失敗');

    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <Container maxWidth="sm" sx={{ py: { xs: 6, md: 10 } }}>
            <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
                <Typography variant="h4" component="h1">頁面載入失敗</Typography>
                <Typography color="text.secondary">可能是網路連線不穩定，請確認連線後重新整理。</Typography>
                {/* A plain link to the same address reloads the page, which also fetches the newest version of the site. */}
                <Button variant="contained" href={`${pathname}${search}`}>重新整理</Button>
            </Stack>
        </Container>
    );
}
