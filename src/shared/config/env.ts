export const env = {
  apiBaseUrl:          import.meta.env.VITE_API_BASE_URL as string,
  defaultDestination:  import.meta.env.VITE_DEFAULT_DESTINATION as string | undefined,
} as const;
