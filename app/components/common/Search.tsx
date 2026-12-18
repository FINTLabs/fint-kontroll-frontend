import { Search as AkselSearch } from '@navikt/ds-react';
import React, { useEffect, useState } from 'react';
import { Form, useSearchParams } from 'react-router';
import { useLoadingState } from '~/utils/customHooks';

type SearchInputProps = {
    label: string;
    id: string;
};

export const Search = ({ label, id }: SearchInputProps) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeSearch = searchParams.get('search') ?? '';
    const [searchString, setSearchString] = useState(activeSearch);
    const { searching } = useLoadingState();

    useEffect(() => {
        setSearchString(activeSearch);
    }, [activeSearch]);

    const updateSearch = (value: string) => {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set('search', value);
        } else {
            params.delete('search');
        }
        params.delete('page');
        setSearchParams(params);
    };

    return (
        <Form
            onSubmit={(event) => {
                event.preventDefault();
                updateSearch(searchString);
            }}
        >
            <AkselSearch
                role="search"
                id={id}
                label={label}
                hideLabel={false}
                variant="secondary"
                value={searchString}
                onChange={(event) => setSearchString(event)}
                onClear={() => updateSearch('')}
            >
                {' '}
                <AkselSearch.Button loading={searching} />
            </AkselSearch>
        </Form>
    );
};
