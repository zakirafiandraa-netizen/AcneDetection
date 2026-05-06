import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { Camera, Loader } from 'lucide-react';

export interface CameraFeedRef {
  videoElement: HTMLVideoElement | null;
}

interface CameraFeedProps {
  isActive: boolean;
  onCameraReady?: () => void;
  onError?: (error: string) => void;
}

export const CameraFeed = forwardRef<CameraFeedRef, CameraFeedProps>(
  ({ isActive, onCameraReady, onError }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isInitializing, setIsInitializing] = useState(false);
    const streamRef = useRef<MediaStream | null>(null);

    useImperativeHandle(ref, () => ({
      get videoElement() {
        return videoRef.current;
      }
    }));

    useEffect(() => {
      let isMounted = true;

      const startCamera = async () => {
        if (!isActive) return;

        setIsInitializing(true);
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }
          });

          if (!isMounted) {
            stream.getTracks().forEach(track => track.stop());
            return;
          }

          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            // Need to wait for video to start playing to be ready for canvas
            videoRef.current.onloadedmetadata = () => {
              videoRef.current?.play().then(() => {
                if (onCameraReady) onCameraReady();
                setIsInitializing(false);
              }).catch(e => {
                console.error("Error playing video:", e);
                setIsInitializing(false);
              });
            };
          }
        } catch (err: any) {
          console.error("Camera access error:", err);
          setIsInitializing(false);
          if (onError) onError(err.message || "Unable to access camera.");
        }
      };

      const stopCamera = () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      };

      if (isActive) {
        startCamera();
      } else {
        stopCamera();
      }

      return () => {
        isMounted = false;
        stopCamera();
      };
    }, [isActive, onCameraReady, onError]);

    return (
      <div className="relative w-full h-full bg-black/90 overflow-hidden flex items-center justify-center">
        {!isActive && !isInitializing && (
          <div className="flex flex-col items-center justify-center text-white/50 p-8 text-center">
            <Camera className="w-16 h-16 mb-4 opacity-50" />
            <p>Camera is off. Click "Start Detection" to begin.</p>
          </div>
        )}

        {isInitializing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white z-10">
            <Loader className="w-10 h-10 animate-spin mb-4 text-primary" />
            <p>Initializing camera...</p>
          </div>
        )}

        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${!isActive ? 'hidden' : 'block'}`}
          playsInline
          muted
        />
      </div>
    );
  }
);
