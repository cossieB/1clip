import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { companyId: int }
} satisfies RouteDefinition;

export { AdminCompanyRoute as default } from '~/features/companies/routes/admin.company[id]';
