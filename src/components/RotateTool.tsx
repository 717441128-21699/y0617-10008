import { useEditorStore } from '@/store/editorStore';
import {
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
} from 'lucide-react';

export default function RotateTool() {
  const rotation = useEditorStore((s) => s.rotation);
  const setRotation = useEditorStore((s) => s.setRotation);
  const rotate90 = useEditorStore((s) => s.rotate90);
  const flipH = useEditorStore((s) => s.flipH);
  const flipV = useEditorStore((s) => s.flipV);
  const toggleFlip = useEditorStore((s) => s.toggleFlip);

  const normalizedRotation = ((rotation % 360) + 360) % 360;

  return (
    <div className="flex flex-col gap-5 p-5">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">快速旋转</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => rotate90('ccw')}
            className="flex items-center justify-center gap-2 rounded-lg bg-gray-800 px-3 py-3 text-sm font-medium text-gray-300 transition-all hover:bg-gray-700 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            向左 90°
          </button>
          <button
            onClick={() => rotate90('cw')}
            className="flex items-center justify-center gap-2 rounded-lg bg-gray-800 px-3 py-3 text-sm font-medium text-gray-300 transition-all hover:bg-gray-700 hover:text-white"
          >
            <RotateCw className="h-4 w-4" />
            向右 90°
          </button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">镜像翻转</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => toggleFlip('h')}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-medium transition-all ${
              flipH
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <FlipHorizontal className="h-4 w-4" />
            水平
          </button>
          <button
            onClick={() => toggleFlip('v')}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-medium transition-all ${
              flipV
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <FlipVertical className="h-4 w-4" />
            垂直
          </button>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">任意角度</h3>
          <span className="rounded-md bg-gray-800 px-2 py-0.5 font-mono text-xs text-indigo-400">
            {normalizedRotation}°
          </span>
        </div>
        <input
          type="range"
          min="-180"
          max="180"
          value={rotation}
          onChange={(e) => setRotation(Number(e.target.value))}
          className="w-full accent-indigo-500"
        />
        <div className="mt-1 flex justify-between text-[10px] text-gray-500">
          <span>-180°</span>
          <span>0°</span>
          <span>180°</span>
        </div>
      </div>

      <button
        onClick={() => {
          setRotation(0);
          if (flipH) toggleFlip('h');
          if (flipV) toggleFlip('v');
        }}
        className="rounded-lg bg-gray-800 px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-700"
      >
        重置旋转与翻转
      </button>
    </div>
  );
}
