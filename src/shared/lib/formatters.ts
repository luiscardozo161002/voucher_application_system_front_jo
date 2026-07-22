const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
});

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency', currency: 'MXN',
});

export function formatDateTime(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}
