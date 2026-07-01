import { Pencil, Trash2 } from 'lucide-react';

interface RowActionsProps {
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RowActions({ onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {onEdit && (
        <button
          type="button"
          title="Editar"
          onClick={e => { e.stopPropagation(); onEdit(); }}
          className="text-gray-400 hover:text-gray-700 rounded-full p-1.5 border border-gray-400 bg-gray-100 hover:bg-gray-200 hover:shadow-md transition-shadow"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          title="Eliminar"
          onClick={e => { e.stopPropagation(); onDelete(); }}
          className="text-red-400 hover:text-red-600 rounded-full p-1.5 border border-red-300 bg-red-50 hover:bg-red-100 hover:shadow-md transition-shadow"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
