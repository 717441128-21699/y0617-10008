import { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { exportImage } from '@/utils/canvasUtils';
import { Download, FileImage, Loader2 } from 'lucide-react';

export default function ExportPanel() {
  const hasImage = useEditorStore((s) => s.originalImage !== null);
  const state = useEditorStore();
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = useState(0.9);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!hasImage) return;
    setExporting(true);
    try {
      const blob = await exportImage(state, format, quality);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const ext = format === 'png' ? 'png' : 'jpg';
        a.download = `edited-image.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error('导出失败', e);
      alert('导出失败，请重试');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex items-center gap-4 border-t border-gray-700/50 bg-gray-900/90 px-6 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-400">格式:</span>
        <div className="flex overflow-hidden rounded-lg border border-gray-700">
          {(['png', 'jpeg'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-3 py-1.5 text-xs font-medium uppercase transition-colors ${
                format === f
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {format === 'jpeg' && (
        <div className="flex w-64 items-center gap-3">
          <span className="whitespace-nowrap text-xs font-medium text-gray-400">
            质量:
          </span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="flex-1 accent-indigo-500"
          />
          <span className="w-10 rounded-md bg-gray-800 px-1.5 py-0.5 text-center font-mono text-xs text-indigo-400">
            {Math.round(quality * 100)}%
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-3">
        {hasImage && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <FileImage className="h-3.5 w-3.5" />
            <span>
              {state.originalImage?.width} × {state.originalImage?.height}
            </span>
          </div>
        )}
        <button
          onClick={handleExport}
          disabled={!hasImage || exporting}
          className={`flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all ${
            hasImage && !exporting
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/40 hover:from-indigo-500 hover:to-violet-500'
              : 'cursor-not-allowed bg-gray-700 text-gray-500'
          }`}
        >
          {exporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              导出中...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              导出图片
            </>
          )}
        </button>
      </div>
    </div>
  );
}
