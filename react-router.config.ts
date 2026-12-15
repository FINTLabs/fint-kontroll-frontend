import type { Config } from '@react-router/dev/config';
import { BASE_PATH } from './environment';

export default {
    // Keep the index route's _.data request under the base path.
    basename: `${BASE_PATH.replace(/\/+$/, '')}/`,
} satisfies Config;
