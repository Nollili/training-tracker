export const ACCESS_COOKIE_NAME = "plab_access";
export const REFRESH_COOKIE_NAME = "plab_refresh";

export const ACCESS_TOKEN_TTL_SECONDS = 60 * 15;
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

export const AUTH_PROTECTED_PREFIXES = ["/app", "/dashboard"];
export const AUTH_ADMIN_ONLY_PREFIXES = ["/dashboard/admin", "/app/admin"];
