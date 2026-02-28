import React, { useEffect, useRef } from 'react';
import { useMedia } from './MediaProvider';
import { cn } from '../lib/utils';

export const Visualizer: React.FC<{ className?: string }> = ({ className }) => {
  const { audioContextRef, videoRef, eqNodesRef, isPlaying } = useMedia();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>(null);

  useEffect(() => {
    if (!audioContextRef.current || !canvasRef.current || !isPlaying) return;

    const ctx = audioContextRef.current;
    const analyzer = ctx.createAnalyser();
    analyzer.fftSize = 256;
    
    // Connect to the last EQ node or source
    const lastEqNode = eqNodesRef.current[eqNodesRef.current.length - 1];
    if (lastEqNode) {
      lastEqNode.connect(analyzer);
    }

    analyzerRef.current = analyzer;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d')!;

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyzer.getByteFrequencyData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        
        const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0.8)');
        
        canvasCtx.fillStyle = gradient;
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (analyzerRef.current) analyzerRef.current.disconnect();
    };
  }, [audioContextRef, eqNodesRef, isPlaying]);

  return (
    <canvas 
      ref={canvasRef} 
      className={cn("w-full h-32 opacity-50 pointer-events-none", className)}
      width={600}
      height={150}
    />
  );
};
