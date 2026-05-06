import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Camera, Calendar, TrendingUp, Loader } from "lucide-react";
import { getUserScans, ScanResult } from "../utils/auth";

export default function History() {
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const data = await getUserScans();
        setScans(data.reverse()); // Most recent first
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchScans();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen py-12 flex items-center justify-center">
        <Loader className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl mb-2 text-foreground">Scan History</h1>
          <p className="text-muted-foreground">View all your previous acne scans and track your progress</p>
        </div>

        {scans.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-16 text-center">
            <Camera className="w-20 h-20 text-muted-foreground mx-auto mb-6 opacity-50" />
            <h2 className="text-2xl mb-3 text-foreground">No Scans Yet</h2>
            <p className="text-muted-foreground mb-8">Start your skin health journey by taking your first scan</p>
            <Link
              to="/camera"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple to-lavender text-white px-8 py-4 rounded-xl hover:shadow-lg transition-all"
            >
              <Camera className="w-5 h-5" />
              <span>Take Your First Scan</span>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scans.map((scan) => (
              <Link
                key={scan.id}
                to={`/results/${scan.id}`}
                className="bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 hover:border-purple/30 overflow-hidden transition-all hover:shadow-xl group"
              >
                <div className="aspect-square overflow-hidden bg-muted/20">
                  <img
                    src={scan.imageData}
                    alt="Scan"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="p-5">
                  <h3 className="text-lg text-foreground group-hover:text-primary transition-colors mb-2">
                    {scan.acneType}
                  </h3>

                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full ${
                        scan.severity === "Mild"
                          ? "bg-blue/20 text-blue"
                          : scan.severity === "Moderate"
                            ? "bg-lavender/20 text-purple"
                            : "bg-destructive/20 text-destructive"
                      }`}
                    >
                      {scan.severity}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {(scan.confidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(scan.timestamp).toLocaleDateString()}</span>
                    <span className="mx-1">•</span>
                    <span>{new Date(scan.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {scans.length > 0 && (
          <div className="mt-12 bg-white/60 backdrop-blur-sm rounded-2xl border border-purple/10 p-8 text-center">
            <h3 className="text-xl mb-3 text-foreground">Ready for another scan?</h3>
            <p className="text-muted-foreground mb-6">Track your skin health progress over time</p>
            <Link
              to="/camera"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple to-lavender text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
            >
              <Camera className="w-5 h-5" />
              <span>New Scan</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
