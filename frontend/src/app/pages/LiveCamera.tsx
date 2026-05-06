import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Camera as CameraIcon, Square, StopCircle, Upload, ScanLine, Loader } from "lucide-react";
import { CameraFeed, CameraFeedRef } from "../components/camera/CameraFeed";
import { DetectionOverlay, DetectionOverlayRef, BoundingBox } from "../components/camera/DetectionOverlay";
import { saveScanResult } from "../utils/auth";

export default function LiveCamera() {
  const navigate = useNavigate();
  const [isActive, setIsActive] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cameraRef = useRef<CameraFeedRef>(null);
  const overlayRef = useRef<DetectionOverlayRef>(null);
  const animationFrameRef = useRef<number>(0);
  const lastDetectionTimeRef = useRef<number>(0);

  const mockBoxesRef = useRef<BoundingBox[]>([]);
  const checkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Helper to check if camera is covered (too dark)
  const isCameraDark = (video: HTMLVideoElement): boolean => {
    if (!checkCanvasRef.current) {
      checkCanvasRef.current = document.createElement("canvas");
      checkCanvasRef.current.width = 16;
      checkCanvasRef.current.height = 16;
    }
    const canvas = checkCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    // Draw a tiny version of the video
    ctx.drawImage(video, 0, 0, 16, 16);
    const imageData = ctx.getImageData(0, 0, 16, 16);
    let totalBrightness = 0;

    // Calculate average brightness
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];
      totalBrightness += (r + g + b) / 3;
    }

    const avgBrightness = totalBrightness / (16 * 16);
    return avgBrightness < 20; // threshold for "dark"
  };

  // Mock detection generator (simulates smooth tracking)
  const generateMockDetections = (video: HTMLVideoElement): BoundingBox[] => {
    // If the camera is covered, drop all detections
    if (isCameraDark(video)) {
      mockBoxesRef.current = [];
      return [];
    }

    let boxes = [...mockBoxesRef.current];

    // Randomly spawn a new box if we have fewer than 2, or rarely (5% chance)
    if (boxes.length === 0 || (boxes.length < 3 && Math.random() < 0.05)) {
      const size = 0.03 + Math.random() * 0.05;
      boxes.push({
        id: `mock-${Date.now()}-${Math.random()}`,
        x: 0.35 + Math.random() * 0.3, // Mostly centered
        y: 0.3 + Math.random() * 0.4,
        width: size,
        height: size,
        confidence: 0.75 + Math.random() * 0.24,
      });
    }

    // Randomly despawn a box (2% chance per frame)
    if (boxes.length > 0 && Math.random() < 0.02) {
      boxes.splice(Math.floor(Math.random() * boxes.length), 1);
    }

    // Smoothly jitter existing boxes to simulate ML tracking jitter
    boxes = boxes.map(box => {
      // Move by max +/- 0.5% per frame
      const dx = (Math.random() - 0.5) * 0.01;
      const dy = (Math.random() - 0.5) * 0.01;

      // Keep within the center 50% of the screen roughly
      const newX = Math.max(0.2, Math.min(0.8 - box.width, box.x + dx));
      const newY = Math.max(0.2, Math.min(0.8 - box.height, box.y + dy));

      return {
        ...box,
        x: newX,
        y: newY,
        confidence: Math.max(0.7, Math.min(0.99, box.confidence + (Math.random() - 0.5) * 0.05))
      };
    });

    mockBoxesRef.current = boxes;
    return boxes;
  };

  const detectionLoop = useCallback((timestamp: number) => {
    if (!isDetecting) return;

    // Throttle to roughly 10 FPS (100ms per frame)
    if (timestamp - lastDetectionTimeRef.current >= 100) {
      if (overlayRef.current) {
        const video = cameraRef.current?.videoElement;
        if (video) {
          const mockBoxes = generateMockDetections(video);
          overlayRef.current.drawBoxes(mockBoxes);
        }
      }
      lastDetectionTimeRef.current = timestamp;
    }

    animationFrameRef.current = requestAnimationFrame(detectionLoop);
  }, [isDetecting]);

  useEffect(() => {
    if (isDetecting) {
      animationFrameRef.current = requestAnimationFrame(detectionLoop);
    } else {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (overlayRef.current) overlayRef.current.clear();
    }

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isDetecting, detectionLoop]);

  const toggleCamera = () => {
    if (isActive) {
      setIsDetecting(false);
      setIsActive(false);
      setError("");
    } else {
      setIsActive(true);
      setError("");
    }
  };

  const toggleDetection = () => {
    setIsDetecting(!isDetecting);
  };

  const dataURItoBlob = (dataURI: string) => {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  };

  const analyzeAndSave = async (imageData: string) => {
    // 1. Convert imageData (base64) to Blob
    const blob = dataURItoBlob(imageData);
    const formData = new FormData();
    formData.append("file", blob, "scan.jpg");

    // 2. Call the backend ML predict endpoint
    const predictRes = await fetch("/api/predict", {
      method: "POST",
      body: formData,
      // Note: Do NOT set Content-Type header here, let the browser set it with the boundary
    });

    if (!predictRes.ok) {
      throw new Error("Failed to analyze image with ML model");
    }

    const prediction = await predictRes.json();

    // 3. Save the result to the database
    const savedScan = await saveScanResult({
      imageData,
      acneType: prediction.acneType,
      severity: prediction.severity,
      confidence: prediction.confidence,
      recommendations: prediction.recommendations,
    });

    return savedScan.id;
  };

  const handleCapture = async () => {
    const video = cameraRef.current?.videoElement;
    if (!video) return;

    setIsAnalyzing(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not create canvas context");

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL("image/jpeg", 0.9); // Quality 0.9

      const scanId = await analyzeAndSave(imageData);
      navigate(`/results/${scanId}`);
    } catch (err: any) {
      setError(err.message || "Failed to analyze photo");
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError("");
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const imageData = event.target?.result as string;
        const scanId = await analyzeAndSave(imageData);
        navigate(`/results/${scanId}`);
      } catch (err: any) {
        setError(err.message || "Failed to analyze photo");
        setIsAnalyzing(false);
      }
    };
    reader.onerror = () => {
      setError("Failed to read file");
      setIsAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  if (isAnalyzing) {
    return (
      <div className="min-h-screen py-12 flex flex-col items-center justify-center">
        <Loader className="w-12 h-12 text-primary animate-spin mb-4" />
        <h2 className="text-2xl text-foreground">Analyzing Image...</h2>
        <p className="text-muted-foreground mt-2">Our AI is detecting acne types and severities.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col h-[80vh]">
        <div className="mb-8 text-center flex-shrink-0">
          <h1 className="text-4xl mb-2 text-foreground">Live Acne Detection</h1>
          <p className="text-muted-foreground">Real-time mock tracking or capture a photo for full ML analysis.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm text-center">
            {error}
          </div>
        )}

        <div className="flex-1 relative bg-white/60 backdrop-blur-sm rounded-3xl border border-purple/10 overflow-hidden shadow-2xl flex flex-col">
          {/* Camera Viewport */}
          <div className="flex-1 relative bg-black">
            <CameraFeed
              ref={cameraRef}
              isActive={isActive}
            />
            <DetectionOverlay
              ref={overlayRef}
              isActive={isDetecting}
            />

            {/* Overlay Controls */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center flex-wrap gap-4 z-30 px-4">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all bg-white text-foreground hover:bg-muted/80 border border-border"
              >
                <Upload className="w-5 h-5" />
                Upload Image
              </button>

              <button
                onClick={toggleCamera}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all ${isActive
                    ? 'bg-white text-destructive hover:bg-destructive/10'
                    : 'bg-gradient-to-r from-purple to-lavender text-white hover:scale-105'
                  }`}
              >
                {isActive ? <StopCircle className="w-5 h-5" /> : <CameraIcon className="w-5 h-5" />}
                {isActive ? 'Stop Camera' : 'Start Camera'}
              </button>

              {isActive && (
                <>
                  <button
                    onClick={toggleDetection}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all ${isDetecting
                        ? 'bg-destructive text-white hover:bg-destructive/90'
                        : 'bg-primary text-white hover:bg-primary/90'
                      }`}
                  >
                    <Square className="w-5 h-5" />
                    {isDetecting ? 'Stop Tracking' : 'Start Tracking'}
                  </button>

                  <button
                    onClick={handleCapture}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all bg-gradient-to-r from-purple to-blue text-white hover:scale-105"
                  >
                    <ScanLine className="w-5 h-5" />
                    Analyze Full Photo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
