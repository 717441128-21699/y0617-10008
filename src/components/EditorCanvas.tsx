import { useEffect, useRef, useState, useCallback } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { renderImageToCanvas, getDisplayTransform } from '@/utils/canvasUtils';
import ImageUploader from './ImageUploader';
import type { Crop } from '@/types';

type DragMode =
  | null
  | { type: 'crop-create'; startX: number; startY: number }
  | { type: 'crop-move'; startX: number; startY: number; origCrop: Crop }
  | {
      type: 'crop-resize';
      handle: string;
      startX: number;
      startY: number;
      origCrop: Crop;
    }
  | {
      type: 'watermark-drag';
      id: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    };

const CROP_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', x: 0, y: 0 },
  { id: 'n', cursor: 'ns-resize', x: 0.5, y: 0 },
  { id: 'ne', cursor: 'nesw-resize', x: 1, y: 0 },
  { id: 'e', cursor: 'ew-resize', x: 1, y: 0.5 },
  { id: 'se', cursor: 'nwse-resize', x: 1, y: 1 },
  { id: 's', cursor: 'ns-resize', x: 0.5, y: 1 },
  { id: 'sw', cursor: 'nesw-resize', x: 0, y: 1 },
  { id: 'w', cursor: 'ew-resize', x: 0, y: 0.5 },
];

function getRatioMultiplier(ratio: string): number | null {
  switch (ratio) {
    case '16:9':
      return 16 / 9;
    case '4:3':
      return 4 / 3;
    case '1:1':
      return 1;
    case '3:4':
      return 3 / 4;
    case '9:16':
      return 9 / 16;
    default:
      return null;
  }
}

export default function EditorCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const originalImage = useEditorStore((s) => s.originalImage);
  const state = useEditorStore();
  const activeTool = useEditorStore((s) => s.activeTool);
  const setCrop = useEditorStore((s) => s.setCrop);
  const cropRatio = useEditorStore((s) => s.cropRatio);
  const watermarks = useEditorStore((s) => s.watermarks);
  const updateWatermark = useEditorStore((s) => s.updateWatermark);
  const setSelectedWatermarkId = useEditorStore((s) => s.setSelectedWatermarkId);
  const selectedWatermarkId = useEditorStore((s) => s.selectedWatermarkId);

  const [drag, setDrag] = useState<DragMode>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [cursorStyle, setCursorStyle] = useState<string>('default');

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setSize({ w: Math.floor(rect.width), h: Math.floor(rect.height) });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderImageToCanvas(ctx, canvas, state, false);

    if (originalImage && activeTool === 'crop' && state.crop) {
      const { offsetX, offsetY } = getDisplayTransform(state, size.w, size.h);
      const cx = offsetX + state.crop.x;
      const cy = offsetY + state.crop.y;
      const cw = state.crop.w;
      const ch = state.crop.h;

      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(offsetX, offsetY, size.w, size.h);
      ctx.clearRect(cx, cy, cw, ch);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);

      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + (cw * i) / 3, cy);
        ctx.lineTo(cx + (cw * i) / 3, cy + ch);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + (ch * i) / 3);
        ctx.lineTo(cx + cw, cy + (ch * i) / 3);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      CROP_HANDLES.forEach((h) => {
        const hx = cx + cw * h.x - 6;
        const hy = cy + ch * h.y - 6;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(hx, hy, 12, 12);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  }, [state, size, activeTool, originalImage]);

  const getCanvasPos = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    []
  );

  const hitTestHandle = useCallback(
    (x: number, y: number): string | null => {
      if (!state.crop || activeTool !== 'crop') return null;
      const { offsetX, offsetY } = getDisplayTransform(state, size.w, size.h);
      const cx = offsetX + state.crop.x;
      const cy = offsetY + state.crop.y;
      const cw = state.crop.w;
      const ch = state.crop.h;
      for (const h of CROP_HANDLES) {
        const hx = cx + cw * h.x;
        const hy = cy + ch * h.y;
        if (Math.abs(x - hx) <= 10 && Math.abs(y - hy) <= 10) {
          return h.id;
        }
      }
      return null;
    },
    [state, size, activeTool]
  );

  const hitTestCrop = useCallback(
    (x: number, y: number): boolean => {
      if (!state.crop || activeTool !== 'crop') return false;
      const { offsetX, offsetY } = getDisplayTransform(state, size.w, size.h);
      const cx = offsetX + state.crop.x;
      const cy = offsetY + state.crop.y;
      return x >= cx && x <= cx + state.crop.w && y >= cy && y <= cy + state.crop.h;
    },
    [state, size, activeTool]
  );

  const hitTestWatermark = useCallback(
    (x: number, y: number): string | null => {
      if (activeTool !== 'watermark') return null;
      for (let i = watermarks.length - 1; i >= 0; i--) {
        const wm = watermarks[i];
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) continue;
        ctx.font = `${wm.fontSize}px sans-serif`;
        const metrics = ctx.measureText(wm.text);
        const w = metrics.width;
        const h = wm.fontSize;
        if (x >= wm.x && x <= wm.x + w && y >= wm.y - h && y <= wm.y) {
          return wm.id;
        }
      }
      return null;
    },
    [watermarks, activeTool]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!originalImage) return;
      const { x, y } = getCanvasPos(e);
      const { offsetX, offsetY, displayW, displayH } = getDisplayTransform(
        state,
        size.w,
        size.h
      );

      if (activeTool === 'crop') {
        const handle = hitTestHandle(x, y);
        if (handle && state.crop) {
          setDrag({
            type: 'crop-resize',
            handle,
            startX: x,
            startY: y,
            origCrop: { ...state.crop },
          });
          return;
        }
        if (hitTestCrop(x, y) && state.crop) {
          setDrag({
            type: 'crop-move',
            startX: x,
            startY: y,
            origCrop: { ...state.crop },
          });
          return;
        }
        if (
          x >= offsetX &&
          x <= offsetX + displayW &&
          y >= offsetY &&
          y <= offsetY + displayH
        ) {
          const startX = Math.max(offsetX, Math.min(offsetX + displayW, x));
          const startY = Math.max(offsetY, Math.min(offsetY + displayH, y));
          setDrag({ type: 'crop-create', startX, startY });
          setCrop({
            x: startX - offsetX,
            y: startY - offsetY,
            w: 1,
            h: 1,
          });
        }
      } else if (activeTool === 'watermark') {
        const wmId = hitTestWatermark(x, y);
        if (wmId) {
          const wm = watermarks.find((w) => w.id === wmId);
          setSelectedWatermarkId(wmId);
          if (wm) {
            setDrag({
              type: 'watermark-drag',
              id: wmId,
              startX: x,
              startY: y,
              origX: wm.x,
              origY: wm.y,
            });
          }
        } else {
          setSelectedWatermarkId(null);
        }
      }
    },
    [
      originalImage,
      activeTool,
      state,
      size,
      getCanvasPos,
      hitTestHandle,
      hitTestCrop,
      hitTestWatermark,
      watermarks,
      setCrop,
      setSelectedWatermarkId,
    ]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!drag) return;
      const { x, y } = getCanvasPos(e);
      const { offsetX, offsetY, displayW, displayH } = getDisplayTransform(
        state,
        size.w,
        size.h
      );
      const ratioMult = getRatioMultiplier(cropRatio);

      if (drag.type === 'crop-create' || drag.type === 'crop-resize' || drag.type === 'crop-move') {
        if (drag.type === 'crop-move') {
          const dx = x - drag.startX;
          const dy = y - drag.startY;
          let nx = drag.origCrop.x + dx;
          let ny = drag.origCrop.y + dy;
          nx = Math.max(0, Math.min(displayW - drag.origCrop.w, nx));
          ny = Math.max(0, Math.min(displayH - drag.origCrop.h, ny));
          setCrop({ ...drag.origCrop, x: nx, y: ny });
        } else {
          let origX: number, origY: number, origW: number, origH: number, curX: number, curY: number;

          if (drag.type === 'crop-create') {
            origX = drag.startX - offsetX;
            origY = drag.startY - offsetY;
            curX = Math.max(offsetX, Math.min(offsetX + displayW, x)) - offsetX;
            curY = Math.max(offsetY, Math.min(offsetY + displayH, y)) - offsetY;
          } else {
            origX = drag.origCrop.x;
            origY = drag.origCrop.y;
            origW = drag.origCrop.w;
            origH = drag.origCrop.h;
            const h = drag.handle;

            let nx1 = origX;
            let ny1 = origY;
            let nx2 = origX + origW;
            let ny2 = origY + origH;

            const localX = x - offsetX;
            const localY = y - offsetY;

            if (h.includes('w')) nx1 = localX;
            if (h.includes('e')) nx2 = localX;
            if (h.includes('n')) ny1 = localY;
            if (h.includes('s')) ny2 = localY;

            curX = Math.max(0, Math.min(displayW, nx1));
            curY = Math.max(0, Math.min(displayH, ny1));
            origX = Math.max(0, Math.min(displayW, nx2));
            origY = Math.max(0, Math.min(displayH, ny2));
          }

          let rx = Math.min(origX, curX);
          let ry = Math.min(origY, curY);
          let rw = Math.abs(curX - origX);
          let rh = Math.abs(curY - origY);

          if (ratioMult) {
            if (rw / rh > ratioMult) {
              rw = rh * ratioMult;
              if (curX < origX) rx = origX - rw;
            } else {
              rh = rw / ratioMult;
              if (curY < origY) ry = origY - rh;
            }
          }

          rx = Math.max(0, Math.min(displayW - rw, rx));
          ry = Math.max(0, Math.min(displayH - rh, ry));

          if (rw > 5 && rh > 5) {
            setCrop({ x: rx, y: ry, w: rw, h: rh });
          }
        }
      } else if (drag.type === 'watermark-drag') {
        const dx = x - drag.startX;
        const dy = y - drag.startY;
        updateWatermark(drag.id, {
          x: drag.origX + dx,
          y: drag.origY + dy,
        });
      }
    },
    [drag, getCanvasPos, state, size, cropRatio, setCrop, updateWatermark]
  );

  const handleMouseUp = useCallback(() => {
    setDrag(null);
  }, []);

  useEffect(() => {
    if (drag) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [drag, handleMouseMove, handleMouseUp]);

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!originalImage) {
        setCursorStyle('default');
        return;
      }
      if (activeTool === 'crop') {
        const { x, y } = getCanvasPos(e);
        const handle = hitTestHandle(x, y);
        if (handle) {
          const found = CROP_HANDLES.find((h) => h.id === handle);
          setCursorStyle(found?.cursor || 'default');
          return;
        }
        if (hitTestCrop(x, y)) {
          setCursorStyle('move');
          return;
        }
        setCursorStyle('crosshair');
        return;
      }
      if (activeTool === 'watermark') {
        const { x, y } = getCanvasPos(e);
        if (hitTestWatermark(x, y)) {
          setCursorStyle('move');
          return;
        }
      }
      setCursorStyle('default');
    },
    [originalImage, activeTool, getCanvasPos, hitTestHandle, hitTestCrop, hitTestWatermark]
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#0d0d1a]"
      style={{
        backgroundImage:
          'linear-gradient(45deg, #1a1a2e 25%, transparent 25%), linear-gradient(-45deg, #1a1a2e 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1a2e 75%), linear-gradient(-45deg, transparent 75%, #1a1a2e 75%)',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
      }}
    >
      {!originalImage ? (
        <ImageUploader />
      ) : (
        <canvas
          ref={canvasRef}
          width={size.w}
          height={size.h}
          onMouseDown={handleMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={() => setCursorStyle('default')}
          style={{ cursor: cursorStyle }}
          className="block h-full w-full"
        />
      )}
      {activeTool === 'watermark' && watermarks.length > 0 && (
        <div className="pointer-events-none absolute inset-0">
          {watermarks.map((wm) => {
            const ctx = canvasRef.current?.getContext('2d');
            let w = 100;
            if (ctx) {
              ctx.font = `${wm.fontSize}px sans-serif`;
              w = ctx.measureText(wm.text).width;
            }
            const isSelected = wm.id === selectedWatermarkId;
            return (
              <div
                key={wm.id}
                className={`absolute border-2 transition-colors ${
                  isSelected ? 'border-indigo-500' : 'border-dashed border-white/40'
                }`}
                style={{
                  left: wm.x,
                  top: wm.y - wm.fontSize,
                  width: w,
                  height: wm.fontSize,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
