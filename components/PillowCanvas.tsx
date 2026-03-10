"use client";

import { useEffect, useRef, useState } from "react";
import { MotionValue } from "framer-motion";

interface PillowCanvasProps {
  progress: MotionValue<number>;
}

export default function PillowCanvas({ progress }: PillowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Preload images
  useEffect(() => {
    let loadedCount = 0;
    const totalFrames = 120;
    const loadedImages: HTMLImageElement[] = new Array(totalFrames);

    for (let i = 0; i < totalFrames; i++) {
      const img = new Image();
      img.src = `/sequence/frame_${i}.webp`;
      img.onload = () => {
        loadedCount++;
        setLoadingProgress((loadedCount / totalFrames) * 100);
        if (loadedCount === totalFrames) {
          setImages(loadedImages);
          setLoading(false);
          // Draw first frame immediately
          drawFrame(0, loadedImages);
        }
      };
      loadedImages[i] = img;
    }
  }, []);

  const drawFrame = (frameIndex: number, imgs: HTMLImageElement[] = images) => {
    if (!imgs[frameIndex]) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false }); // Optimization
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Draw background color strictly (so it doesn't look weird during resize or edge cases)
    ctx.fillStyle = "#f3f3f1";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const img = imgs[frameIndex];

    // Maintain aspect ratio with "contain" behavior
    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    let renderWidth, renderHeight, x, y;

    if (canvasRatio > imgRatio) {
      renderHeight = canvas.height;
      renderWidth = img.width * (renderHeight / img.height);
      x = (canvas.width - renderWidth) / 2;
      y = 0;
    } else {
      renderWidth = canvas.width;
      renderHeight = img.height * (renderWidth / img.width);
      x = 0;
      y = (canvas.height - renderHeight) / 2;
    }

    // Set high quality rendering using defaults
    ctx.drawImage(img, x, y, renderWidth, renderHeight);
  };

  useEffect(() => {
    if (loading) return;

    const unsubscribe = progress.on("change", (latest) => {
      const frameIndex = Math.floor(latest * 119);
      drawFrame(frameIndex);
    });
    
    // Handle window resize properly
    const handleResize = () => {
      const currentProgress = progress.get();
      const frameIndex = Math.floor(currentProgress * 119);
      drawFrame(frameIndex);
    };
    
    window.addEventListener("resize", handleResize);

    return () => {
      unsubscribe();
      window.removeEventListener("resize", handleResize);
    };
  }, [loading, images, progress]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f3f3f1] z-50 font-sans tracking-wide">
          <div className="w-10 h-10 rounded-full border-4 border-[#e9b8c7]/30 border-t-[#e9b8c7] animate-spin mb-6" />
          <p className="text-[#e9b8c7] text-sm md:text-base font-medium animate-pulse">Fluffing your pillows...</p>
          <div className="w-48 md:w-64 h-1 bg-[#e9b8c7]/20 rounded-full mt-5 overflow-hidden">
            <div 
              className="h-full bg-[#e9b8c7] transition-all duration-300 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
