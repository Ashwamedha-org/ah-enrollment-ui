/**
 * Build-time configuration. Vite inlines VITE_* variables at build time, so these
 * are PUBLIC values (tenant id, client ids) — never put secrets in a VITE_ variable.
 */
const read = (value: string | undefined): string => value?.trim() ?? '';

export const env = {
  tenantId: read(import.meta.env.VITE_TENANT_ID),
  spaClientId: read(import.meta.env.VITE_SPA_CLIENT_ID),
  apiClientId: read(import.meta.env.VITE_API_CLIENT_ID),
} as const;

/** Names of required variables that are empty; main.tsx shows a setup page instead of crashing. */
export const missingEnv: string[] = Object.entries({
  VITE_TENANT_ID: env.tenantId,
  VITE_SPA_CLIENT_ID: env.spaClientId,
  VITE_API_CLIENT_ID: env.apiClientId,
})
  .filter(([, value]) => value === '')
  .map(([name]) => name);
