export interface AcneDetectionResult {
  acneType: string;
  severity: string;
  confidence: number;
  recommendations: string[];
}

/** Convert a base64 data-URL (image/jpeg or image/png) into a Blob */
function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Send the captured image to the FastAPI backend and return a structured result.
 * The Vite proxy rewrites /api/* → http://localhost:8000/* so no hardcoded URL is needed.
 */
export const detectAcne = async (imageData: string): Promise<AcneDetectionResult> => {
  const blob = dataUrlToBlob(imageData);

  const formData = new FormData();
  formData.append("file", blob, "scan.jpg");

  const response = await fetch("/api/predict", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Backend error ${response.status}: ${text}`);
  }

  const data = await response.json();

  return {
    acneType: data.acneType,
    severity: data.severity,
    confidence: data.confidence,
    recommendations: data.recommendations,
  };
};

export const getAcneInfo = (acneType: string) => {
  const descriptions: Record<string, string> = {
    "Comedonal Acne":
      "Characterized by blackheads and whiteheads caused by clogged pores. Usually appears on the forehead, nose, and chin.",
    "Inflammatory Acne":
      "Red, swollen pimples that may be tender to touch. Caused by bacteria, inflammation, and excess oil production.",
    "Cystic Acne":
      "Large, painful, pus-filled cysts deep under the skin. Most severe form that can cause scarring if not treated properly.",
    "Hormonal Acne":
      "Often appears around the jawline, chin, and neck. Related to hormonal fluctuations, especially during menstrual cycles.",
    "Fungal Acne":
      "Small, uniform bumps that are often itchy. Caused by yeast overgrowth rather than bacteria. Common in hot, humid environments.",
  };

  return descriptions[acneType] || "Unknown acne type";
};
