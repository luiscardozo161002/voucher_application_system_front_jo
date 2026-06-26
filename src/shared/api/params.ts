/**
 * Construye un URLSearchParams a partir de un objeto,
 * omitiendo automáticamente los valores undefined y null.
 */
export function buildParams(
  values: Record<string, string | number | boolean | undefined | null>,
): URLSearchParams {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  }

  return params;
}
