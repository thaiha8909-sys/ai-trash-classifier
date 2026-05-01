import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Camera, 
  Upload, 
  Leaf, 
  Recycle, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  Search,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeWaste, WasteAnalysisResult } from '../services/geminiService';
import CameraScanner from './CameraScanner';

const CATEGORY_MAP = {
  Recyclable: {
    label: "Rác Tái Chế",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    icon: Recycle
  },
  Organic: {
    label: "Rác Hữu Cơ",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: Leaf
  },
  Hazardous: {
    label: "Rác Thải Nguy Hại",
    color: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: AlertTriangle
  },
  Unknown: {
    label: "Không xác định",
    color: "text-zinc-500",
    bg: "bg-zinc-500/10",
    border: "border-zinc-500/30",
    icon: Info
  }
};

export default function WasteClassifier() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WasteAnalysisResult | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processImage = async (base64: string, mimeType: string) => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeWaste(base64, mimeType);
      setResult(analysis);
    } catch (err) {
      setError("Có lỗi xảy ra trong quá trình phân tích. Vui lòng thử lại.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        processImage(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });

  const handleCameraCapture = (base64: string) => {
    setImage(`data:image/jpeg;base64,${base64}`);
    processImage(base64, 'image/jpeg');
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="w-full">
      <AnimatePresence>
        {showCamera && (
          <CameraScanner 
            onCapture={handleCameraCapture} 
            onClose={() => setShowCamera(false)} 
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-6">
        {!image ? (
          <div className="grid md:grid-cols-12 gap-4 h-[500px]">
             <div className="md:col-span-8 bento-card p-12 flex flex-col items-center justify-center text-center">
                <h2 className="text-3xl font-bold text-white mb-4">Hệ Thống Phân Tích Rác Thải AI</h2>
                <p className="text-zinc-400 max-w-md mb-8">Nghiên cứu và phân loại vật liệu theo quy trình EcoScan v4.2. Hãy tải tệp lên hoặc sử dụng camera.</p>
                <div 
                  {...getRootProps()} 
                  className={`
                    w-full max-w-sm h-40 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-6 transition-all cursor-pointer
                    ${isDragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-800/50'}
                  `}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-8 h-8 text-zinc-500 mb-3" />
                  <p className="text-sm font-bold uppercase tracking-widest text-zinc-300">Tải tệp chất thải</p>
                </div>
             </div>
             <button 
                onClick={() => setShowCamera(true)}
                className="md:col-span-4 bento-card group relative flex flex-col items-center justify-center p-8 transition-all hover:bg-emerald-500 cursor-pointer"
             >
                <div className="p-4 bg-emerald-500/20 rounded-2xl mb-4 group-hover:bg-white group-hover:scale-110 transition-all">
                  <Camera className="w-8 h-8 text-emerald-500 group-hover:text-emerald-500" />
                </div>
                <p className="font-bold text-white uppercase tracking-widest group-hover:text-black">Kích hoạt Camera</p>
                <p className="text-[10px] text-zinc-500 mt-2 uppercase tracking-tight group-hover:text-black/60">Quét mẫu tại hiện trường</p>
             </button>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-12 md:grid-rows-6 gap-4 min-h-[600px]"
          >
            {/* Main Visual Input (Bento 01) */}
            <div className="md:col-span-7 md:row-span-4 bento-card relative">
              <img src={image} alt="Waste source" className="w-full h-full object-cover opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
                  {loading ? (
                    <div className="flex items-center gap-3 font-mono">
                       <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
                       <span className="text-xs uppercase tracking-widest font-bold text-emerald-500 animate-pulse">Scanning Molecular Structure...</span>
                    </div>
                  ) : result && (
                    <div className="space-y-2">
                       <div className="bg-emerald-500 text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter w-fit inline-block">Mẫu số #{(result.confidence * 1000).toFixed(0)}</div>
                       <h3 className="text-3xl font-black text-white uppercase italic">{result.objectName}</h3>
                    </div>
                  )}
              </div>
              <button 
                onClick={reset}
                className="absolute top-4 left-4 p-2 bg-black/50 hover:bg-black rounded-full text-white backdrop-blur-sm transition-colors"
                title="Quay lại"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Classification Summary (Bento 02) */}
            <div className={`md:col-span-5 md:row-span-2 bento-card p-6 ${result ? CATEGORY_MAP[result.category].bg : 'bg-zinc-900'} ${result ? CATEGORY_MAP[result.category].border : 'border-zinc-800'}`}>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-zinc-500">Phân loại mẫu vật</h3>
              {result ? (
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl ${CATEGORY_MAP[result.category].bg}`}>
                     {(() => {
                        const Icon = CATEGORY_MAP[result.category].icon;
                        return <Icon className={`w-10 h-10 ${CATEGORY_MAP[result.category].color}`} />;
                     })()}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white uppercase italic leading-none mb-1">{CATEGORY_MAP[result.category].label}</h2>
                    <p className="text-[10px] text-zinc-400 font-mono tracking-tight uppercase">Độ tin cậy: {(result.confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>
              ) : error ? (
                 <p className="text-red-500 text-sm font-bold uppercase">{error}</p>
              ) : (
                 <div className="h-20 flex items-center justify-center italic text-zinc-600 text-xs">Phân tích đang chạy...</div>
              )}
            </div>

            {/* Protocol Card (Bento 03) */}
            <div className="md:col-span-5 md:row-span-4 bento-card p-6 flex flex-col">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-500">Quy trình xử lý (Protocol)</h3>
              <div className="space-y-3 flex-grow overflow-y-auto pr-2">
                {result?.handlingInstructions.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-center p-3 bg-white/5 rounded-2xl border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-black text-[10px] text-emerald-400 border border-emerald-400/20 shrink-0">0{idx + 1}</div>
                    <p className="text-xs font-medium text-zinc-300 leading-relaxed">{step}</p>
                  </div>
                )) || <div className="h-40 flex items-center justify-center text-zinc-700 italic text-xs uppercase tracking-widest">Đang tải dữ liệu...</div>}
              </div>
              <button className="mt-6 w-full py-4 bg-zinc-100 text-black font-black rounded-2xl hover:bg-emerald-500 transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                Xuất báo cáo nghiên cứu
              </button>
            </div>

            {/* Metrics (Bento 04) */}
            <div className="md:col-span-3 md:row-span-2 bento-card p-5 flex flex-col justify-between">
               <span className="text-[10px] font-black uppercase tracking-[0.15em] text-zinc-600">Metric Hiện tại</span>
               <div>
                  <div className="text-2xl font-black text-white">0.92 <span className="text-[10px] text-zinc-500 font-bold underline decoration-emerald-500/50 decoration-2 italic">kg CO₂</span></div>
                  <p className="text-[10px] text-zinc-600 mt-1 uppercase tracking-tight font-mono">Dấu chân Carbon tiềm năng</p>
               </div>
            </div>

            {/* Additional Info (Bento 05) */}
            <div className="md:col-span-4 md:row-span-2 bento-card p-5 flex items-center gap-4">
               <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Leaf className="w-6 h-6 text-emerald-500" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Mục tiêu môi trường</p>
                  <p className="text-xs text-zinc-300 leading-snug">Rác thải nếu được xử lý đúng như Protocol sẽ giảm 80% gánh nặng chôn lấp.</p>
               </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
