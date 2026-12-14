import type { LoaderFunctionArgs } from 'react-router';
import {
    Links,
    LinksFunction,
    Meta,
    MetaFunction,
    Outlet,
    Scripts,
    ScrollRestoration,
    useLoaderData,
    useMatches,
    useRouteError,
    useRouteLoaderData,
} from 'react-router';
import '@navikt/ds-css';
import { fetchMeInfo } from '~/data/fetch-me-info';
import { Box, HStack, Page, Theme } from '@navikt/ds-react';
import { AppBar } from '~/components/app-bar/AppBar';
import { BASE_PATH } from '../environment';
import React, { ReactElement } from 'react';
import { ArrowRightIcon } from '@navikt/aksel-icons';
import { NovariIKS } from '~/components/images/NovariIKS';
import { ErrorMessage } from '~/components/common/ErrorMessage';
import { IMeInfo } from '~/data/types/userTypes';
import { fetchResourceDataSource } from '~/data/fetch-kodeverk';
import '~/tailwind.css';
import themeUrl from '~/novari-theme.css?url';
import styles from '~/styles/main.css?url';
import meStyles from '~/components/app-bar/appBar.css?url';
import { MaintenancePage } from '~/components/common/MaintenancePage';
import { cspNonceContext } from '~/context';

export const meta: MetaFunction = () => {
    return [
        {
            charset: 'utf-8',
        },
        {
            name: 'viewport',
            content: 'width=device-width,initial-scale=1',
        },
        { title: 'FINT Kontroll' },
        {
            property: 'og:title',
            content: 'FINT Kontroll',
        },
        {
            name: 'description',
            content: 'FINT Kontroll',
        },
    ];
};

export const links: LinksFunction = () => [
    { rel: 'stylesheet', href: themeUrl },
    { rel: 'stylesheet', href: meStyles },
    { rel: 'stylesheet', href: styles },
];

export function useNonce() {
    const rootData = useRouteLoaderData('root') as { cspNonce: string };
    return rootData.cspNonce;
}

export async function loader({ request, context }: LoaderFunctionArgs) {
    const me = await fetchMeInfo(request);
    const source = await fetchResourceDataSource(request);
    const maintenanceMode = process.env.MAINTENANCE_MODE === 'true' || false;

    return {
        me,
        source,
        basePath: BASE_PATH === '/' ? '' : BASE_PATH,
        cspNonce: context.get(cspNonceContext),
        maintenanceMode: maintenanceMode,
    };
}

export default function App() {
    const { me, source, basePath, maintenanceMode } = useLoaderData<typeof loader>();
    const matches = useMatches();
    const nonce = useNonce();
    return (
        <html lang="no">
            <head>
                <Meta />
                <Links />
                <link rel="icon" type="image/svg+xml" href={`${basePath}/Novari_Favikon.svg`} />
            </head>
            <body>
                {maintenanceMode ? (
                    <MaintenancePage />
                ) : (
                    <Theme className={'novari'}>
                        <Layout me={me} basePath={basePath} source={source}>
                            {matches.find((match) => {
                                // @ts-ignore
                                return match.handle?.breadcrumb;
                            }) && (
                                <HStack paddingBlock={'space-4'}>
                                    {matches
                                        .filter(
                                            (match: any) => match.handle && match.handle.breadcrumb
                                        )
                                        .map((match: any, index) => (
                                            <span key={index}>
                                                {match.handle.breadcrumb(match)}
                                            </span>
                                        ))
                                        // Use reducer to add separator between each breadcrumb element
                                        .reduce(
                                            (
                                                acc: ReactElement[],
                                                curr: ReactElement,
                                                index,
                                                array
                                            ) => {
                                                if (index < array.length - 1) {
                                                    return acc.concat(
                                                        curr,
                                                        <ArrowRightIcon
                                                            key={`sep-${index}`}
                                                            title="a11y-title"
                                                            fontSize="1.5rem"
                                                        />
                                                    );
                                                } else {
                                                    return acc.concat(curr);
                                                }
                                            },
                                            []
                                        )}
                                </HStack>
                            )}
                            <Outlet />
                        </Layout>
                    </Theme>
                )}
                <ScrollRestoration getKey={(location) => location.pathname} nonce={nonce} />
                <Scripts nonce={nonce} />
            </body>
        </html>
    );
}

interface LayoutProps {
    children: React.ReactNode;
    me?: IMeInfo;
    basePath?: string;
    source?: string;
}

const Layout = ({ children, me, basePath, source }: LayoutProps) => {
    return (
        <Page
            footer={
                <Box className={'novari-footer'} padding="space-4" as="footer">
                    <NovariIKS width={'9em'} />
                </Box>
            }
        >
            <AppBar me={me} basePath={basePath} source={source} />
            <Page.Block as={'main'} gutters>
                {children}
            </Page.Block>
        </Page>
    );
};

export function ErrorBoundary() {
    const error: any = useRouteError();
    console.error(error);

    return (
        <html lang="no">
            <head>
                <Meta />
                <Links />
            </head>
            <body data-theme="novari">
                <Layout>
                    <div className={'content'}>
                        <ErrorMessage error={error} />
                    </div>
                </Layout>
            </body>
        </html>
    );
}
