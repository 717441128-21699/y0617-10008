import { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';

export default function ImageUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const setImage = useEditorStore((s) => s.setImage);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    [setImage]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      className={`flex h-full w-full items-center justify-center transition-all ${
        isDragging ? 'bg-indigo-500/10' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <label className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-gray-600 bg-gray-800/50 px-16 py-12 transition-all hover:border-indigo-500 hover:bg-gray-800/80">
        <div className="rounded-full bg-indigo-500/20 p-5">
          <Upload className="h-10 w-10 text-indigo-400" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-white">拖拽图片到此处</p>
          <p className="mt-1 text-sm text-gray-400">或点击选择文件</p>
          <p className="mt-3 text-xs text-gray-500">支持 JPG、PNG、WebP 等常见格式</p>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/30 transition-colors hover:bg-indigo-500">
          <ImageIcon className="h-4 w-4" />
          选择图片
        </div>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleInput}
        />
      </label>
    </div>
  );
}
