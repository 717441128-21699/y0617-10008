export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Watermark {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

export type CropRatio = 'free' | '16:9' | '4:3' | '1:1' | '3:4' | '9:16';

export type Tool = 'crop' | 'rotate' | 'adjust' | 'watermark' | null;

export interface EditorState {
  originalImage: HTMLImageElement | null;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  crop: Crop | null;
  cropRatio: CropRatio;
  watermarks: Watermark[];
  activeTool: Tool;
  selectedWatermarkId: string | null;
}

export interface EditorActions {
  setImage: (img: HTMLImageElement | null) => void;
  setRotation: (deg: number) => void;
  rotate90: (direction: 'cw' | 'ccw') => void;
  toggleFlip: (axis: 'h' | 'v') => void;
  setAdjustment: (key: 'brightness' | 'contrast' | 'saturation', value: number) => void;
  setCrop: (crop: Crop | null) => void;
  setCropRatio: (ratio: CropRatio) => void;
  addWatermark: () => void;
  updateWatermark: (id: string, updates: Partial<Watermark>) => void;
  removeWatermark: (id: string) => void;
  setActiveTool: (tool: Tool) => void;
  setSelectedWatermarkId: (id: string | null) => void;
  reset: () => void;
}
