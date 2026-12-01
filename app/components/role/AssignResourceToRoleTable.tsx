import { Checkbox, CheckboxGroup, HStack, Table, Tag } from '@navikt/ds-react';
import React, { useState } from 'react';
import { Outlet, useSearchParams } from 'react-router';
import { TableSkeleton } from '~/components/common/Table/TableSkeleton';
import { TablePagination } from '~/components/common/Table/TablePagination';
import { useLoadingState } from '~/utils/customHooks';
import { getConfirmRoleAssignmentUrl } from '~/data/paths';
import { IResourceForList } from '~/data/types/resourceTypes';
import { prepareQueryParams } from '~/utils/searchParamsHelpers';
import { AssignButton } from '~/components/common/Table/buttons/AssignButton';

interface AssignResourceToRoleTableProps {
    isAssignedResources: IResourceForList[];
    size: string;
    roleId: number;
    totalPages?: number;
    currentPage: number;
    orgId: string;
    totalItems: number;
}

export const AssignResourceToRoleTable = ({
    isAssignedResources,
    size,
    roleId,
    totalPages,
    currentPage,
    orgId,
    totalItems,
}: AssignResourceToRoleTableProps) => {
    const [searchParams] = useSearchParams();
    const { fetching } = useLoadingState();

    return (
        <div>
            <Outlet />

            <Table>
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell scope="col">Ressurs</Table.HeaderCell>
                        <Table.HeaderCell scope="col" align={'center'}></Table.HeaderCell>
                        <Table.HeaderCell scope="col" align={'left'} style={{ width: '20%' }}>
                            Tildelinger
                        </Table.HeaderCell>
                    </Table.Row>
                </Table.Header>

                <Table.Body>
                    {fetching ? (
                        <TableSkeleton columns={2} />
                    ) : (
                        isAssignedResources.map((resource: IResourceForList) => (
                            <Table.Row key={resource.id}>
                                <Table.HeaderCell scope="row">
                                    {resource.resourceName}{' '}
                                </Table.HeaderCell>
                                <Table.DataCell align={'center'}>
                                    {resource.status === 'PENDING_ACTIVE' && (
                                        <Tag
                                            variant="warning"
                                            size="small"
                                            className="navds-tag-in-table ml-4"
                                        >
                                            Behandles
                                        </Tag>
                                    )}
                                </Table.DataCell>
                                <Table.DataCell align={'left'}>
                                    {resource.assigned ? (
                                        <Tag
                                            variant="success"
                                            size="small"
                                            className="navds-tag-in-table"
                                        >
                                            Er tildelt
                                        </Tag>
                                    ) : (
                                        /*<CheckboxGroup
                                            legend="Ressurser til tildeling"
                                            hideLegend
                                            size={'small'}
                                            disabled={resource.status === 'PENDING_ACTIVE'}
                                            onChange={() => setChecked(true)}
                                        >
                                            <Checkbox value={resource.id}>Tildel</Checkbox>
                                        </CheckboxGroup>*/
                                        <AssignButton
                                            id={`assignResource-${resource.id}`}
                                            url={`${getConfirmRoleAssignmentUrl(roleId, resource.id, orgId)}${prepareQueryParams(searchParams)}`}
                                            resourceStatus={resource.status}
                                        />
                                    )}
                                </Table.DataCell>
                            </Table.Row>
                        ))
                    )}
                </Table.Body>
            </Table>

            <TablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                size={size}
                totalItems={totalItems}
            />
        </div>
    );
};
