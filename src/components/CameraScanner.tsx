import { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraScannerProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export default function CameraScanner({ onCapture, onClose }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' }, 
          audio: false 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.");
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        onCapture(base64);
        onClose();
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
    >
      <div className="relative w-full max-w-lg aspect-[3/4] bg-neutral-900 overflow-hidden rounded-2xl shadow-2xl">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white text-center">
            <Smartphone className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">{error}</p>
            <button 
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-white text-black rounded-full font-medium"
            >
              Quay lại
            </button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-2 border-white/20 pointer-events-none flex items-center justify-center">
              <div className="w-64 h-64 border-2 border-white/40 rounded-3xl" />
            </div>
          </>
        )}
      </div>

      <div className="mt-8 flex items-center gap-8">
        <button 
          onClick={onClose}
          className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
        
        <button 
          onClick={captureImage}
          disabled={!!error}
          className="w-20 h-20 rounded-full bg-white border-8 border-white/30 flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50"
        >
          <div className="w-full h-full rounded-full border-2 border-black/10 flex items-center justify-center">
             <Camera className="w-8 h-8 text-black" />
          </div>
        </button>

        <div className="w-14" /> {/* Spacer */}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  );
}
