import {
    ActionFunctionArgs,
    Link,
    LoaderFunctionArgs,
    redirect,
    useLoaderData,
} from 'react-router';
import React from 'react';
import { HStack, VStack } from '@navikt/ds-react';
import { editLicenseEnforcement, fetchLicenseEnforcements } from '~/data/fetch-kodeverk';
import { ArrowRightIcon } from '@navikt/aksel-icons';
import { SETTINGS, SETTINGS_LICENSE_ENFORCEMENT } from '~/data/paths';
import { SettingsHeader } from '~/components/settings/SettingsHeader';
import { MappingList } from '~/components/settings/KodeverkMappingList/MappingList';
import { ResponseAlert } from '~/components/common/ResponseAlert';
import { validateName } from '~/utils/validators';
import { BASE_PATH } from '../../environment';

export const handle = {
    breadcrumb: () => (
        <HStack align={'start'}>
            <HStack justify={'center'} align={'center'}>
                <Link to={SETTINGS} className={'breadcrumb-link'}>
                    Innstillinger
                </Link>
                <ArrowRightIcon title="a11y-title" fontSize="1.5rem" />
                <Link to={SETTINGS_LICENSE_ENFORCEMENT} className={'breadcrumb-link'}>
                    Håndhevingstyper
                </Link>
            </HStack>
        </HStack>
    ),
};

export async function loader({ request }: LoaderFunctionArgs) {
    const { searchParams } = new URL(request.url);

    return {
        licenseEnforcements: await fetchLicenseEnforcements(request),
        basePath: BASE_PATH === '/' ? '' : BASE_PATH,
        responseCode: searchParams.get('responseCode') ?? undefined,
        correlationId: searchParams.get('correlationId') ?? undefined,
    };
}

function redirectWithResponse(status: number, correlationId?: string | null) {
    const params = new URLSearchParams({ responseCode: String(status) });
    if (correlationId) params.set('correlationId', correlationId);
    return redirect(`${SETTINGS_LICENSE_ENFORCEMENT}?${params}`, 303);
}

export async function action({ request }: ActionFunctionArgs) {
    const form = await request.formData();
    const submittedLabels = [...form.entries()].filter(([key]) => key.startsWith('fkLabel_'));
    if (submittedLabels.length === 0) return redirect(SETTINGS_LICENSE_ENFORCEMENT, 303);

    const token = request.headers.get('Authorization');
    const licenseEnforcements = await fetchLicenseEnforcements(request);
    const updates = new Map<string, string>();
    const newLabels = new Set<string>();

    for (const [key, value] of submittedLabels) {
        const id = key.slice('fkLabel_'.length);
        const item = licenseEnforcements.find((item) => String(item.id) === id);
        if (!item || typeof value !== 'string' || validateName(value)) {
            return redirectWithResponse(400);
        }

        const fkLabel = value.trim();
        if (fkLabel === item.fkLabel.trim()) continue;
        if (
            newLabels.has(fkLabel) ||
            licenseEnforcements.some(
                (other) => other.id !== item.id && other.fkLabel.trim() === fkLabel
            )
        ) {
            return redirectWithResponse(409);
        }

        updates.set(id, fkLabel);
        newLabels.add(fkLabel);
    }

    for (const [id, fkLabel] of updates) {
        try {
            const response = await editLicenseEnforcement(token, id, fkLabel);
            if (!response.ok) {
                return redirectWithResponse(
                    response.status,
                    response.headers.get('x-correlation-id')
                );
            }
        } catch {
            return redirectWithResponse(502);
        }
    }

    return redirectWithResponse(200);
}

export default function SettingsLicenceEnforcement() {
    const { licenseEnforcements, basePath, responseCode, correlationId } =
        useLoaderData<typeof loader>();

    return (
        <div className={'content'}>
            <VStack gap="space-12">
                <SettingsHeader
                    title={'Håndhevingstyper'}
                    text={
                        'FINT Kontroll har et sett ferdigdefinerte håndhevingstyper. ' +
                        'Disse bestemmer hvilke regler som skal gjelde for den bestemte ressursen. ' +
                        'For eksempel stopp av tildelinger når en grense har blitt nådd. ' +
                        'Her kan du endre navnet på disse håndhevingstypene som vises i FINT Kontroll. ' +
                        'I fremtiden vil det komme mer funksjonalitet knyttet til håndhevingstyper.'
                    }
                />
                {responseCode && (
                    <ResponseAlert
                        key={`${responseCode}-${correlationId}`}
                        responseCode={responseCode}
                        correlationId={correlationId}
                        basepath={basePath}
                        successText="Håndhevingstypene er oppdatert."
                        deleteText="Håndhevingstypene er oppdatert."
                        conflictText="Et navn er allerede i bruk, eller en håndhevingstype ble endret samtidig."
                    />
                )}
                <MappingList
                    listItems={licenseEnforcements}
                    name={'Håndhevingstype'}
                    duplicateErrorText="En håndhevingstype med samme navn eksisterer allerede."
                />
            </VStack>
        </div>
    );
}
