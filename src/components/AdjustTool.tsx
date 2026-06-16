import { useEditorStore } from '@/store/editorStore';
import { Sun, Contrast, Droplets, RotateCcw } from 'lucide-react';

interface SliderProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}

function Slider({ label, icon: Icon, value, onChange, min = -100, max = 100 }: SliderProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-white">{label}</span>
        </div>
        <span className="rounded-md bg-gray-800 px-2 py-0.5 font-mono text-xs text-indigo-400">
          {value > 0 ? `+${value}` : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-500"
      />
      <div className="mt-1 flex justify-between text-[10px] text-gray-500">
        <span>{min}</span>
        <span>0</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export default function AdjustTool() {
  const brightness = useEditorStore((s) => s.brightness);
  const contrast = useEditorStore((s) => s.contrast);
  const saturation = useEditorStore((s) => s.saturation);
  const setAdjustment = useEditorStore((s) => s.setAdjustment);

  const hasChanges = brightness !== 0 || contrast !== 0 || saturation !== 0;

  return (
    <div className="flex flex-col gap-5 p-5">
      <Slider
        label="亮度"
        icon={Sun}
        value={brightness}
        onChange={(v) => setAdjustment('brightness', v)}
      />
      <Slider
        label="对比度"
        icon={Contrast}
        value={contrast}
        onChange={(v) => setAdjustment('contrast', v)}
      />
      <Slider
        label="饱和度"
        icon={Droplets}
        value={saturation}
        onChange={(v) => setAdjustment('saturation', v)}
      />

      {hasChanges && (
        <button
          onClick={() => {
            setAdjustment('brightness', 0);
            setAdjustment('contrast', 0);
            setAdjustment('saturation', 0);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-gray-800 px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-700"
        >
          <RotateCcw className="h-4 w-4" />
          重置调色
        </button>
      )}
    </div>
  );
}
