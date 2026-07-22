import { useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { exportToExcel, exportToPdf, type ExportColumn } from '@/shared/hooks/useExport';

interface Props {
  fetchAll: () => Promise<Record<string, unknown>[]>;
  columns: ExportColumn[];
  title: string;
  filename: string;
}

export function ExportButtons({ fetchAll, columns, title, filename }: Props) {
  const [loading, setLoading] = useState<'excel' | 'pdf' | null>(null);

  async function handleExport(type: 'excel' | 'pdf') {
    setLoading(type);
    try {
      const rows = await fetchAll();
      if (type === 'excel') exportToExcel(rows, columns, filename);
      else exportToPdf(rows, columns, title, filename);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => handleExport('excel')}
        disabled={!!loading}
        title="Exportar Excel"
        className="flex items-center gap-1 rounded px-2 py-1.5 text-xs border-gray-400 border bg-gray-100 hover:bg-gray-200 shadow-xl"
      >
        <FileSpreadsheet className="h-4 w-4 text-green-600" />
        {loading === 'excel' ? '...' : 'Excel'}
      </button>
      <button
        type="button"
        onClick={() => handleExport('pdf')}
        disabled={!!loading}
        title="Exportar PDF"
        className="flex items-center gap-1 rounded px-2 py-1.5 text-xs border-gray-400 border bg-gray-100 hover:bg-gray-200 shadow-xl"
      >
        <FileText className="h-4 w-4 text-red-500" />
        {loading === 'pdf' ? '...' : 'PDF'}
      </button>
    </div>
  );
}
