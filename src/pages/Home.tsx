import Toolbar from '@/components/Toolbar';
import EditorCanvas from '@/components/EditorCanvas';
import RightPanel from '@/components/RightPanel';
import ExportPanel from '@/components/ExportPanel';
import { Image as ImageIcon, Sparkles } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';

export default function Home() {
  const hasImage = useEditorStore((s) => s.originalImage !== null);
  const reset = useEditorStore((s) => s.reset);
  const setImage = useEditorStore((s) => s.setImage);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0a0a14] text-white">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-700/50 bg-gray-900/90 px-5 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/30">
            <ImageIcon className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">Pixel Studio</h1>
            <p className="text-[10px] text-gray-500">浏览器端图片编辑器</p>
          </div>
          <span className="ml-2 flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400">
            <Sparkles className="h-3 w-3" />
            本地处理 · 隐私安全
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasImage && (
            <button
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const img = new Image();
                      img.onload = () => setImage(img);
                      img.src = ev.target?.result as string;
                    };
                    reader.readAsDataURL(file);
                  }
                };
                input.click();
              }}
              className="rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
            >
              更换图片
            </button>
          )}
          {hasImage && (
            <button
              onClick={reset}
              className="rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
            >
              重置所有
            </button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <Toolbar />
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <EditorCanvas />
          </div>
          <ExportPanel />
        </main>
        <RightPanel />
      </div>
    </div>
  );
}
