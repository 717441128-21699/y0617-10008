## 1. 架构设计

```mermaid
graph TB
    A["React UI 层"] --> B["状态管理层 (Zustand)"]
    B --> C["Canvas 渲染引擎"]
    C --> D["HTML5 Canvas API"]
    A --> E["工具组件（裁剪/旋转/调色/水印）"]
    E --> B
    B --> F["导出模块"]
    F --> D
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **样式**：Tailwind CSS 3
- **状态管理**：Zustand
- **图标库**：Lucide React
- **核心技术**：HTML5 Canvas 2D API（所有图片处理在浏览器端完成）
- **后端**：无（纯前端应用，所有操作本地完成）

## 3. 目录结构

```
src/
├── components/
│   ├── Toolbar.tsx          # 左侧工具栏
│   ├── Canvas.tsx           # 主画布组件
│   ├── CropTool.tsx         # 裁剪工具面板
│   ├── RotateTool.tsx       # 旋转工具面板
│   ├── AdjustTool.tsx       # 调色工具面板
│   ├── WatermarkTool.tsx    # 水印工具面板
│   ├── ExportPanel.tsx      # 导出面板
│   └── ImageUploader.tsx    # 图片上传组件
├── hooks/
│   └── useImageEditor.ts    # 图片编辑核心逻辑Hook
├── store/
│   └── editorStore.ts       # Zustand状态管理
├── utils/
│   └── canvasUtils.ts       # Canvas工具函数
├── types/
│   └── index.ts             # TypeScript类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 状态管理模型

```typescript
interface EditorState {
  // 图片数据
  originalImage: HTMLImageElement | null;
  imageData: ImageData | null;
  
  // 变换参数
  rotation: number;           // 旋转角度（度）
  flipH: boolean;             // 水平翻转
  flipV: boolean;             // 垂直翻转
  
  // 调色参数
  brightness: number;         // -100 ~ 100
  contrast: number;           // -100 ~ 100
  saturation: number;         // -100 ~ 100
  
  // 裁剪区域
  crop: { x: number; y: number; w: number; h: number } | null;
  cropRatio: string | null;   // 'free' | '16:9' | '4:3' | '1:1' | '3:4' | '9:16'
  
  // 水印
  watermarks: Watermark[];
  
  // 当前选中工具
  activeTool: 'crop' | 'rotate' | 'adjust' | 'watermark' | null;
  
  // Actions
  setImage: (img: HTMLImageElement) => void;
  setRotation: (deg: number) => void;
  rotate90: (direction: 'cw' | 'ccw') => void;
  toggleFlip: (axis: 'h' | 'v') => void;
  setAdjustment: (key: 'brightness' | 'contrast' | 'saturation', value: number) => void;
  setCrop: (crop: Crop | null) => void;
  setCropRatio: (ratio: string | null) => void;
  addWatermark: (wm: Watermark) => void;
  updateWatermark: (id: string, updates: Partial<Watermark>) => void;
  removeWatermark: (id: string) => void;
  reset: () => void;
  export: (format: 'png' | 'jpeg', quality?: number) => Blob;
}
```

## 5. Canvas渲染流程

1. 清除画布
2. 保存上下文状态
3. 应用变换（平移到中心 → 旋转 → 翻转 → 缩放）
4. 应用滤镜（亮度、对比度、饱和度）
5. 绘制图片
6. 绘制裁剪框（如果激活裁剪工具）
7. 绘制所有水印文字
8. 恢复上下文状态
