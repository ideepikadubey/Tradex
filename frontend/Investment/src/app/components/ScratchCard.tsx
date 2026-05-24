import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface ScratchCardProps {
  amount: number;
  onComplete: () => void;
  isUnlocked: boolean;
}

export function ScratchCard({ amount, onComplete, isUnlocked }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratched, setIsScratched] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isUnlocked || isScratched) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill with modern gradient cover
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1E293B');
    gradient.addColorStop(1, '#0F172A');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add pattern
    ctx.fillStyle = '#334155';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch Here', canvas.width / 2, canvas.height / 2);

    // Configuration for erasing
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 40;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

  }, [isUnlocked, isScratched]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isUnlocked || isScratched) return;
    setIsDrawing(true);
    scratch(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isUnlocked || isScratched) return;
    scratch(e);
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    checkScratchCompletion();
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const checkScratchCompletion = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparentPixels = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 50) {
        transparentPixels++;
      }
    }

    const totalPixels = pixels.length / 4;
    const percentScratched = (transparentPixels / totalPixels) * 100;

    if (percentScratched > 50 && !isScratched) {
      setIsScratched(true);
      onComplete();
    }
  };

  return (
    <div className="relative w-full aspect-[2/1] max-w-sm mx-auto rounded-xl overflow-hidden glass-panel border-[var(--gold)] border-opacity-30">
      {/* Underlying Reward */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
        {!isUnlocked ? (
          <p className="text-muted-foreground text-sm">Collect daily to unlock</p>
        ) : (
          <motion.div
            initial={isScratched ? { scale: 0.8, opacity: 0 } : false}
            animate={isScratched ? { scale: 1, opacity: 1 } : false}
            className="flex flex-col items-center"
          >
            <Sparkles className="w-8 h-8 text-[var(--gold)] mb-2" />
            <p className="text-xs text-[var(--gold)] uppercase tracking-wider font-semibold mb-1">
              Today's Earnings
            </p>
            <h3 className="text-4xl font-bold font-mono tracking-tight text-[var(--gold)]" style={{ textShadow: '0 0 20px rgba(255, 215, 0, 0.5)' }}>
              ${amount.toFixed(2)}
            </h3>
          </motion.div>
        )}
      </div>

      {/* Scratch Canvas Overlay */}
      {isUnlocked && !isScratched && (
        <canvas
          ref={canvasRef}
          width={400}
          height={200}
          className="absolute inset-0 w-full h-full cursor-pointer touch-none z-10"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      )}
    </div>
  );
}
