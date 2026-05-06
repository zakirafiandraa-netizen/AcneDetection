import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

export interface BoundingBox {
  id: string;
  x: number; // percentage (0-1)
  y: number; // percentage (0-1)
  width: number; // percentage (0-1)
  height: number; // percentage (0-1)
  confidence: number;
}

export interface DetectionOverlayRef {
  drawBoxes: (boxes: BoundingBox[]) => void;
  clear: () => void;
}

interface DetectionOverlayProps {
  isActive: boolean;
}

export const DetectionOverlay = forwardRef<DetectionOverlayRef, DetectionOverlayProps>(
  ({ isActive }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      drawBoxes: (boxes: BoundingBox[]) => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Match canvas internal resolution to its display size
        const { width, height } = container.getBoundingClientRect();
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }

        ctx.clearRect(0, 0, width, height);

        if (!isActive) return;

        boxes.forEach(box => {
          const px = box.x * width;
          const py = box.y * height;
          const pw = box.width * width;
          const ph = box.height * height;

          // Draw semi-transparent background
          ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'; // Red with low opacity
          ctx.fillRect(px, py, pw, ph);

          // Draw thin border
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
          ctx.lineWidth = 2;
          ctx.strokeRect(px, py, pw, ph);

          // Draw label background
          const labelText = `acne ${(box.confidence * 100).toFixed(0)}%`;
          ctx.font = '12px Inter, sans-serif';
          const textMetrics = ctx.measureText(labelText);
          const labelWidth = textMetrics.width + 8;
          const labelHeight = 20;

          // Position label below the box
          const labelY = py + ph;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
          ctx.beginPath();
          ctx.roundRect(px, labelY, labelWidth, labelHeight, [0, 0, 4, 4]);
          ctx.fill();

          // Draw label text
          ctx.fillStyle = '#ffffff';
          ctx.fillText(labelText, px + 4, labelY + 14);
        });
      },
      clear: () => {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }));

    // Handle window resize
    useEffect(() => {
      const handleResize = () => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (canvas && container) {
          const { width, height } = container.getBoundingClientRect();
          canvas.width = width;
          canvas.height = height;
        }
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
      <div ref={containerRef} className="absolute inset-0 pointer-events-none z-20">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
    );
  }
);
