import type { Crop, Watermark, EditorState } from '@/types';

export function getFilterString(state: EditorState): string {
  const filters: string[] = [];
  if (state.brightness !== 0) {
    filters.push(`brightness(${100 + state.brightness}%)`);
  }
  if (state.contrast !== 0) {
    filters.push(`contrast(${100 + state.contrast}%)`);
  }
  if (state.saturation !== 0) {
    filters.push(`saturate(${100 + state.saturation}%)`);
  }
  return filters.length > 0 ? filters.join(' ') : 'none';
}

export function renderImageToCanvas(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  state: EditorState,
  forExport: boolean = false
): void {
  if (!state.originalImage) return;

  const img = state.originalImage;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  let drawW = img.width;
  let drawH = img.height;
  let offsetX = 0;
  let offsetY = 0;

  const normalizedRotation = ((state.rotation % 360) + 360) % 360;
  const isRotated90 = normalizedRotation === 90 || normalizedRotation === 270;

  if (isRotated90) {
    [drawW, drawH] = [drawH, drawW];
  }

  let crop = state.crop;
  if (forExport && crop) {
    const scaleX = drawW / canvas.width;
    const scaleY = drawH / canvas.height;
    crop = {
      x: crop.x * scaleX,
      y: crop.y * scaleY,
      w: crop.w * scaleX,
      h: crop.h * scaleY,
    };
  }

  let targetW = forExport && crop ? crop.w : drawW;
  let targetH = forExport && crop ? crop.h : drawH;

  if (forExport) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const cw = forExport ? targetW : canvas.width;
  const ch = forExport ? targetH : canvas.height;

  const scale = forExport
    ? 1
    : Math.min(cw / drawW, ch / drawH, 1);

  const finalW = drawW * scale;
  const finalH = drawH * scale;

  const centerX = cw / 2;
  const centerY = ch / 2;

  ctx.translate(centerX, centerY);
  ctx.rotate((state.rotation * Math.PI) / 180);
  ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);

  ctx.filter = getFilterString(state);

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (forExport && crop && state.crop) {
    const origScaleX = img.width / drawW;
    const origScaleY = img.height / drawH;
    const isRot = normalizedRotation === 90 || normalizedRotation === 270;
    const ox = isRot ? origScaleY : origScaleX;
    const oy = isRot ? origScaleX : origScaleY;
    
    if (normalizedRotation === 0) {
      sx = state.crop.x * ox;
      sy = state.crop.y * oy;
      sw = state.crop.w * ox;
      sh = state.crop.h * oy;
    } else if (normalizedRotation === 90) {
      sx = state.crop.y * ox;
      sy = (drawW - state.crop.x - state.crop.w) * oy;
      sw = state.crop.h * ox;
      sh = state.crop.w * oy;
    } else if (normalizedRotation === 180) {
      sx = (drawW - state.crop.x - state.crop.w) * ox;
      sy = (drawH - state.crop.y - state.crop.h) * oy;
      sw = state.crop.w * ox;
      sh = state.crop.h * oy;
    } else if (normalizedRotation === 270) {
      sx = (drawH - state.crop.y - state.crop.h) * ox;
      sy = state.crop.x * oy;
      sw = state.crop.h * ox;
      sh = state.crop.w * oy;
    }
    
    ctx.drawImage(img, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
  } else {
    const dx = -finalW / 2 + offsetX;
    const dy = -finalH / 2 + offsetY;
    ctx.drawImage(img, dx, dy, finalW, finalH);
  }

  ctx.filter = 'none';
  ctx.restore();

  if (state.watermarks.length > 0) {
    ctx.save();
    state.watermarks.forEach((wm) => {
      const wx = forExport && crop
        ? wm.x - (crop?.x ?? 0)
        : wm.x;
      const wy = forExport && crop
        ? wm.y - (crop?.y ?? 0)
        : wm.y;
      ctx.font = `${wm.fontSize}px sans-serif`;
      ctx.fillStyle = wm.color;
      ctx.fillText(wm.text, wx, wy);
    });
    ctx.restore();
  }
}

export function exportImage(
  state: EditorState,
  format: 'png' | 'jpeg',
  quality: number = 0.9
): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (!state.originalImage) {
      resolve(null);
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(null);
      return;
    }

    renderImageToCanvas(ctx, canvas, state, true);

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    canvas.toBlob(
      (blob) => resolve(blob),
      mimeType,
      format === 'jpeg' ? quality : undefined
    );
  });
}

export function getDisplayTransform(
  state: EditorState,
  canvasWidth: number,
  canvasHeight: number
): { offsetX: number; offsetY: number; scale: number; displayW: number; displayH: number } {
  if (!state.originalImage) {
    return { offsetX: 0, offsetY: 0, scale: 1, displayW: 0, displayH: 0 };
  }
  const img = state.originalImage;
  let w = img.width;
  let h = img.height;
  const rot = ((state.rotation % 360) + 360) % 360;
  if (rot === 90 || rot === 270) {
    [w, h] = [h, w];
  }
  const scale = Math.min(canvasWidth / w, canvasHeight / h, 1);
  const displayW = w * scale;
  const displayH = h * scale;
  const offsetX = (canvasWidth - displayW) / 2;
  const offsetY = (canvasHeight - displayH) / 2;
  return { offsetX, offsetY, scale, displayW, displayH };
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}
