import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, TrendingUp, Pill, AlertTriangle, Info, Camera, Loader } from "lucide-react";
import { getScanById, ScanResult } from "../utils/auth";
import { getAcneInfo } from "../utils/acneDetection";

export default function Results() {
  const { scanId } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScan = async () => {
      if (scanId) {
        try {
          const data = await getScanById(scanId);
          setScan(data);
        } catch (err) {
          console.error(err);
        }
      }
      setLoading(false);
    };
    fetchScan();
  }, [scanId]);

  if (loading) {
    return (
      <div className="min-h-screen py-12 flex items-center justify-center">
        <Loader className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-16 text-center">
            <AlertTriangle className="w-20 h-20 text-destructive mx-auto mb-6 opacity-50" />
            <h2 className="text-2xl mb-3 text-foreground">Scan Not Found</h2>
            <p className="text-muted-foreground mb-8">The requested scan could not be found</p>
            <Link
              to="/history"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple to-lavender text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to History</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const severityColor =
    scan.severity === "Mild"
      ? "from-blue to-muted"
      : scan.severity === "Moderate"
        ? "from-lavender to-purple"
        : "from-purple to-destructive";

  const severityBg =
    scan.severity === "Mild"
      ? "bg-blue/10 border-blue/20 text-blue"
      : scan.severity === "Moderate"
        ? "bg-lavender/10 border-lavender/20 text-purple"
        : "bg-destructive/10 border-destructive/20 text-destructive";

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-4xl mb-2 text-foreground">
            Analysis: You have {scan.severity} {scan.acneType}
          </h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{new Date(scan.timestamp).toLocaleDateString()}</span>
            <span>•</span>
            <span>{new Date(scan.timestamp).toLocaleTimeString()}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Image */}
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 overflow-hidden">
            <div className="aspect-square bg-muted/20">
              <img src={scan.imageData} alt="Scan" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Analysis */}
          <div className="space-y-6">
            {/* Detection Results */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-6">
              <h2 className="text-2xl mb-4 text-foreground">Detection Results</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Acne Type</label>
                  <p className="text-2xl text-foreground">{scan.acneType}</p>
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Severity</label>
                  <span className={`inline-block px-4 py-2 rounded-full border ${severityBg}`}>
                    {scan.severity}
                  </span>
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Confidence Score</label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-3 bg-muted/30 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${severityColor} transition-all`}
                        style={{ width: `${scan.confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-lg text-foreground flex items-center gap-1">
                      <TrendingUp className="w-5 h-5" />
                      {(scan.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* About This Acne Type */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-5 h-5 text-primary" />
                <h3 className="text-lg text-foreground">About {scan.acneType}</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">{getAcneInfo(scan.acneType)}</p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-8 bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-purple to-lavender p-2 rounded-xl">
              <Pill className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl text-foreground">Recommended Treatment</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {scan.recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-white/40 rounded-xl border border-purple/10"
              >
                <div className="bg-gradient-to-br from-purple to-lavender text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm">{index + 1}</span>
                </div>
                <p className="text-foreground leading-relaxed">{recommendation}</p>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="mt-6 p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm text-destructive mb-1">Medical Disclaimer</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This AI analysis is for educational purposes only and should not replace professional medical advice.
                  Please consult a board-certified dermatologist for proper diagnosis and treatment, especially for
                  severe or persistent acne.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/camera"
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple to-lavender text-white px-8 py-4 rounded-xl hover:shadow-lg transition-all"
          >
            <Camera className="w-5 h-5" />
            <span>New Scan</span>
          </Link>

          <Link
            to="/history"
            className="flex items-center justify-center gap-2 bg-white text-foreground px-8 py-4 rounded-xl border border-purple/20 hover:border-purple/40 transition-all"
          >
            <span>View History</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
