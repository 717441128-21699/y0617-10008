import { useEditorStore } from '@/store/editorStore';
import { Plus, Trash2, Type } from 'lucide-react';

export default function WatermarkTool() {
  const watermarks = useEditorStore((s) => s.watermarks);
  const addWatermark = useEditorStore((s) => s.addWatermark);
  const updateWatermark = useEditorStore((s) => s.updateWatermark);
  const removeWatermark = useEditorStore((s) => s.removeWatermark);
  const selectedWatermarkId = useEditorStore((s) => s.selectedWatermarkId);
  const setSelectedWatermarkId = useEditorStore((s) => s.setSelectedWatermarkId);

  const selected = watermarks.find((w) => w.id === selectedWatermarkId);

  return (
    <div className="flex flex-col gap-5 p-5">
      <button
        onClick={addWatermark}
        className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/30 transition-colors hover:bg-indigo-500"
      >
        <Plus className="h-4 w-4" />
        添加文字水印
      </button>

      {watermarks.length === 0 ? (
        <p className="rounded-lg bg-gray-800/50 p-3 text-xs text-gray-400">
          点击上方按钮添加水印，添加后可在画布上拖拽调整位置
        </p>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white">水印列表</h3>
          {watermarks.map((wm) => (
            <div
              key={wm.id}
              onClick={() => setSelectedWatermarkId(wm.id)}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 transition-all ${
                wm.id === selectedWatermarkId
                  ? 'bg-indigo-600/20 ring-1 ring-indigo-500'
                  : 'bg-gray-800 hover:bg-gray-700'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Type className="h-4 w-4 shrink-0 text-gray-400" />
                <span className="truncate text-sm text-white">{wm.text}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeWatermark(wm.id);
                }}
                className="rounded p-1 text-gray-400 transition-colors hover:bg-red-500/20 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="space-y-4 border-t border-gray-700/50 pt-4">
          <h3 className="text-sm font-semibold text-white">编辑水印</h3>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-400">
              文字内容
            </label>
            <input
              type="text"
              value={selected.text}
              onChange={(e) =>
                updateWatermark(selected.id, { text: e.target.value })
              }
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-indigo-500"
              placeholder="输入水印文字"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-400">
              字体大小
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="12"
                max="120"
                value={selected.fontSize}
                onChange={(e) =>
                  updateWatermark(selected.id, {
                    fontSize: Number(e.target.value),
                  })
                }
                className="flex-1 accent-indigo-500"
              />
              <span className="w-12 rounded-md bg-gray-800 px-2 py-0.5 text-center font-mono text-xs text-indigo-400">
                {selected.fontSize}
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-400">
              字体颜色
            </label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) =>
                    updateWatermark(selected.id, { color: e.target.value })
                  }
                  className="h-10 w-10 cursor-pointer rounded-lg border border-gray-700 bg-gray-800"
                />
              </div>
              <input
                type="text"
                value={selected.color}
                onChange={(e) =>
                  updateWatermark(selected.id, { color: e.target.value })
                }
                className="flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 font-mono text-sm text-white outline-none transition-colors focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
