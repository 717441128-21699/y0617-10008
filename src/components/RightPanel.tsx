import { useEditorStore } from '@/store/editorStore';
import CropTool from './CropTool';
import RotateTool from './RotateTool';
import AdjustTool from './AdjustTool';
import WatermarkTool from './WatermarkTool';
import { Wand2 } from 'lucide-react';

const TOOL_TITLES: Record<string, { title: string; desc: string }> = {
  crop: { title: '裁剪', desc: '选择区域进行裁剪' },
  rotate: { title: '旋转与翻转', desc: '调整图片方向' },
  adjust: { title: '色彩调整', desc: '调节亮度、对比度、饱和度' },
  watermark: { title: '文字水印', desc: '添加可拖拽的文字水印' },
};

export default function RightPanel() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const hasImage = useEditorStore((s) => s.originalImage !== null);

  let content: React.ReactNode = null;

  if (!hasImage) {
    content = (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="rounded-full bg-indigo-500/10 p-5">
          <Wand2 className="h-10 w-10 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">开始编辑</h3>
          <p className="mt-1 text-xs text-gray-400">
            请先在左侧上传一张图片
          </p>
        </div>
      </div>
    );
  } else if (!activeTool) {
    content = (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="rounded-full bg-gray-800 p-5">
          <Wand2 className="h-8 w-8 text-gray-500" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">选择工具</h3>
          <p className="mt-1 text-xs text-gray-400">
            点击左侧工具栏选择编辑工具
          </p>
        </div>
      </div>
    );
  } else {
    switch (activeTool) {
      case 'crop':
        content = <CropTool />;
        break;
      case 'rotate':
        content = <RotateTool />;
        break;
      case 'adjust':
        content = <AdjustTool />;
        break;
      case 'watermark':
        content = <WatermarkTool />;
        break;
    }
  }

  const toolInfo = activeTool ? TOOL_TITLES[activeTool] : null;

  return (
    <div className="flex h-full w-80 flex-col border-l border-gray-700/50 bg-gray-900/80 backdrop-blur">
      {toolInfo && (
        <div className="border-b border-gray-700/50 px-5 py-4">
          <h2 className="text-base font-semibold text-white">{toolInfo.title}</h2>
          <p className="mt-0.5 text-xs text-gray-400">{toolInfo.desc}</p>
        </div>
      )}
      <div className="flex-1 overflow-y-auto">{content}</div>
    </div>
  );
}
