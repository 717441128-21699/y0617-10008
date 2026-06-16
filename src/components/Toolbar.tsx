import { Crop, RotateCw, Sliders, Type, RotateCcw } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';

export default function Toolbar() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const reset = useEditorStore((s) => s.reset);
  const hasImage = useEditorStore((s) => s.originalImage !== null);

  const tools = [
    { id: 'crop' as const, icon: Crop, label: '裁剪' },
    { id: 'rotate' as const, icon: RotateCw, label: '旋转' },
    { id: 'adjust' as const, icon: Sliders, label: '调色' },
    { id: 'watermark' as const, icon: Type, label: '水印' },
  ];

  return (
    <div className="flex h-full w-20 flex-col items-center gap-2 border-r border-gray-700/50 bg-gray-900/80 py-4 backdrop-blur">
      {tools.map(({ id, icon: Icon, label }) => {
        const isActive = activeTool === id;
        return (
          <button
            key={id}
            onClick={() => setActiveTool(isActive ? null : id)}
            disabled={!hasImage && id !== 'crop'}
            className={`group relative flex w-14 flex-col items-center gap-1 rounded-xl p-2 transition-all ${
              isActive
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40'
                : hasImage
                ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
                : 'cursor-not-allowed text-gray-600'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        );
      })}

      <div className="mt-auto flex flex-col items-center gap-2">
        <button
          onClick={reset}
          disabled={!hasImage}
          className={`group relative flex w-14 flex-col items-center gap-1 rounded-xl p-2 transition-all ${
            hasImage
              ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
              : 'cursor-not-allowed text-gray-600'
          }`}
        >
          <RotateCcw className="h-5 w-5" />
          <span className="text-[10px] font-medium">重置</span>
        </button>
      </div>
    </div>
  );
}
