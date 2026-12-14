import type { Config } from '@react-router/dev/config';
import { BASE_PATH } from './environment';

export default {
    basename: `${BASE_PATH === '/' ? '' : BASE_PATH}`,
    future: {
        v8_middleware: true,
        v8_splitRouteModules: true,
        v8_viteEnvironmentApi: true,
        v8_passThroughRequests: true,
        v8_trailingSlashAwareDataRequests: true,
    },
} satisfies Config;
