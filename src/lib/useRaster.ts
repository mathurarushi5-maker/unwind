import { useEffect, useState } from 'react';

const cache = new Map<string, Promise<HTMLCanvasElement>>();

// Filtered SVGs are expensive to redraw every frame, so render each one to a canvas once.
const rasterize = (url: string, scale: number) => {
  const key = `${url}@${scale}`;
  let job = cache.get(key);
  if (!job) {
    job = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas);
      };
      img.onerror = reject;
      img.src = url;
    });
    job.catch(() => cache.delete(key));
    cache.set(key, job);
  }
  return job;
};

export const useRaster = (url: string, scale = 2) => {
  const [canvas, setCanvas] = useState<HTMLCanvasElement>();
  useEffect(() => {
    let live = true;
    setCanvas(undefined);
    rasterize(url, scale).then((c) => live && setCanvas(c), () => {});
    return () => {
      live = false;
    };
  }, [url, scale]);
  return canvas;
};
