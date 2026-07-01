import { Badge } from './Badge';

interface ActiveBadgeProps {
  active: boolean;
  onToggle?: () => void;
  disabled?: boolean;
}

/**
 * Badge de estado Activo/Inactivo. Si se pasa `onToggle` se renderiza como
 * botón interactivo con tooltip; de lo contrario es solo visual.
 */
export function ActiveBadge({ active, onToggle, disabled }: ActiveBadgeProps) {
  const badge = (
    <Badge variant={active ? 'success' : 'default'}>
      {active ? 'Activo' : 'Inactivo'}
    </Badge>
  );

  if (!onToggle || disabled) return badge;

  return (
    <button
      type="button"
      title={active ? 'Clic para desactivar' : 'Clic para activar'}
      onClick={e => { e.stopPropagation(); onToggle(); }}
    >
      {badge}
    </button>
  );
}
