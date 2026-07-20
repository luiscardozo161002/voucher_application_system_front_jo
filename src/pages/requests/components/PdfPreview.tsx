import { useRef } from 'react';
import { FileDown, Printer, X } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';

interface Props {
  url: string;
  folioFormatted?: string | null;
  filename: string;
  onClose: () => void;
}

export function PdfPreview({ url, folioFormatted, filename, onClose }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  function download() {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/80">
      <div className="flex items-center justify-between bg-white px-4 py-3 shadow-md">
        <span className="text-sm font-semibold text-gray-900">
          Vista previa — Folio {folioFormatted ?? ''}
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => iframeRef.current?.contentWindow?.print()}>
            <Printer className="h-4 w-4" />Imprimir
          </Button>
          <Button size="sm" variant="secondary" onClick={download}>
            <FileDown className="h-4 w-4" />Descargar
          </Button>
          <Button size="sm" variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />Cerrar
          </Button>
        </div>
      </div>
      <iframe ref={iframeRef} src={url} title="Vista previa del pedido" className="flex-1 w-full border-0" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals" />
    </div>
  );
}
