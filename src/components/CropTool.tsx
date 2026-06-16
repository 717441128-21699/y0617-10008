import { useEditorStore } from '@/store/editorStore';
import type { CropRatio } from '@/types';
import { X, Check } from 'lucide-react';

const RATIOS: { id: CropRatio; label: string }[] = [
  { id: 'free', label: '自由' },
  { id: '16:9', label: '16:9' },
  { id: '4:3', label: '4:3' },
  { id: '1:1', label: '1:1' },
  { id: '3:4', label: '3:4' },
  { id: '9:16', label: '9:16' },
];

export default function CropTool() {
  const cropRatio = useEditorStore((s) => s.cropRatio);
  const setCropRatio = useEditorStore((s) => s.setCropRatio);
  const crop = useEditorStore((s) => s.crop);
  const setCrop = useEditorStore((s) => s.setCrop);

  return (
    <div className="flex flex-col gap-5 p-5">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">裁剪比例</h3>
        <div className="grid grid-cols-3 gap-2">
          {RATIOS.map((r) => (
            <button
              key={r.id}
              onClick={() => setCropRatio(r.id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                cropRatio === r.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {crop && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">裁剪信息</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-gray-800 p-2.5">
              <span className="text-gray-500">宽度</span>
              <p className="mt-0.5 font-mono text-white">
                {Math.round(crop.w)}px
              </p>
            </div>
            <div className="rounded-lg bg-gray-800 p-2.5">
              <span className="text-gray-500">高度</span>
              <p className="mt-0.5 font-mono text-white">
                {Math.round(crop.h)}px
              </p>
            </div>
            <div className="rounded-lg bg-gray-800 p-2.5">
              <span className="text-gray-500">X</span>
              <p className="mt-0.5 font-mono text-white">
                {Math.round(crop.x)}
              </p>
            </div>
            <div className="rounded-lg bg-gray-800 p-2.5">
              <span className="text-gray-500">Y</span>
              <p className="mt-0.5 font-mono text-white">
                {Math.round(crop.y)}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => setCrop(null)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-800 px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-700"
            >
              <X className="h-4 w-4" />
              清除
            </button>
            <button
              onClick={() => {
                useEditorStore.getState().setActiveTool(null);
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
            >
              <Check className="h-4 w-4" />
              应用
            </button>
          </div>
        </div>
      )}

      {!crop && (
        <p className="rounded-lg bg-gray-800/50 p-3 text-xs text-gray-400">
          在图片上拖拽鼠标绘制裁剪区域，可拖动边角调整大小
        </p>
      )}
    </div>
  );
}
