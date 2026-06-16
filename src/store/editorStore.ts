import { create } from 'zustand';
import type { EditorState, EditorActions, CropRatio, Watermark } from '@/types';
import { generateId } from '@/utils/canvasUtils';

const initialState: EditorState = {
  originalImage: null,
  rotation: 0,
  flipH: false,
  flipV: false,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  crop: null,
  cropRatio: 'free',
  watermarks: [],
  activeTool: null,
  selectedWatermarkId: null,
};

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  ...initialState,

  setImage: (img) => set({ originalImage: img, crop: null, watermarks: [] }),

  setRotation: (deg) => set({ rotation: deg }),

  rotate90: (direction) =>
    set((state) => ({
      rotation: direction === 'cw' ? state.rotation + 90 : state.rotation - 90,
    })),

  toggleFlip: (axis) =>
    set((state) => ({
      flipH: axis === 'h' ? !state.flipH : state.flipH,
      flipV: axis === 'v' ? !state.flipV : state.flipV,
    })),

  setAdjustment: (key, value) => set({ [key]: value } as Partial<EditorState>),

  setCrop: (crop) => set({ crop }),

  setCropRatio: (ratio: CropRatio) => set({ cropRatio: ratio }),

  addWatermark: () => {
    const state = get();
    const newWm: Watermark = {
      id: generateId(),
      text: '水印文字',
      x: 50,
      y: 100,
      fontSize: 32,
      color: '#ffffff',
    };
    set({
      watermarks: [...state.watermarks, newWm],
      selectedWatermarkId: newWm.id,
    });
  },

  updateWatermark: (id, updates) =>
    set((state) => ({
      watermarks: state.watermarks.map((wm) =>
        wm.id === id ? { ...wm, ...updates } : wm
      ),
    })),

  removeWatermark: (id) =>
    set((state) => ({
      watermarks: state.watermarks.filter((wm) => wm.id !== id),
      selectedWatermarkId:
        state.selectedWatermarkId === id ? null : state.selectedWatermarkId,
    })),

  setActiveTool: (tool) => set({ activeTool: tool }),

  setSelectedWatermarkId: (id) => set({ selectedWatermarkId: id }),

  reset: () =>
    set({
      ...initialState,
      originalImage: get().originalImage,
    }),
}));
