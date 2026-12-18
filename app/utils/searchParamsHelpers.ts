// Discovers all query params and formats them. Returns a string prepared for insertion in an url.
import { SetURLSearchParams } from 'react-router';

export const prepareQueryParams = (searchParams: URLSearchParams): string => {
    const search = searchParams.get('search');
    const page = searchParams.get('page');
    const status = searchParams.get('status');
    const orgunit = searchParams.get('orgunit'); // These are used in tandem since some apis don't use capitalization the same way
    const orgUnit = searchParams.get('orgUnit'); // These are used in tandem since some apis don't use capitalization the same way
    const name = searchParams.get('name');
    // const responseCode = searchParams.get("responseCode")

    const queryParams = [
        search && `search=${encodeURIComponent(search)}`,
        page && `page=${encodeURIComponent(page)}`,
        status && `status=${encodeURIComponent(status)}`,
        orgunit && `orgunit=${encodeURIComponent(orgunit)}`,
        orgUnit && `orgUnit=${encodeURIComponent(orgUnit)}`,
        name && `name=${encodeURIComponent(name)}`,
        // responseCode && `responseCode=${encodeURIComponent(responseCode)}`
    ]
        .filter(Boolean)
        .join('&');

    return queryParams ? `?${queryParams}` : '';
};
export const prepareQueryParamsWithResponseCode = (searchParams: URLSearchParams): string => {
    const search = searchParams.get('search');
    const page = searchParams.get('page');
    const orgunit = searchParams.get('orgunit'); // These are used in tandem since some apis don't use capitalization the same way
    const orgUnit = searchParams.get('orgUnit'); // These are used in tandem since some apis don't use capitalization the same way
    const name = searchParams.get('name');
    const responseCode = searchParams.get('responseCode');
    const correlationId = searchParams.get('correlationId');

    const queryParams = [
        search && `search=${encodeURIComponent(search)}`,
        page && `page=${encodeURIComponent(page)}`,
        orgunit && `orgunit=${encodeURIComponent(orgunit)}`,
        orgUnit && `orgUnit=${encodeURIComponent(orgUnit)}`,
        name && `name=${encodeURIComponent(name)}`,
        responseCode && `responseCode=${encodeURIComponent(responseCode)}`,
        correlationId && `correlationId=${encodeURIComponent(correlationId)}`,
    ]
        .filter(Boolean)
        .join('&');

    return queryParams ? `?${queryParams}` : '';
};
// When any filter is changed, reset "page" query param
export const filterResetPageParam = (
    pageParam: string | null,
    setSearchParams: SetURLSearchParams
) => {
    pageParam
        ? setSearchParams((prev) => {
              prev.get('page') ? prev.delete('page') : null;
              return prev;
          })
        : null;
};
