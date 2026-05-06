import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Camera, TrendingUp, Calendar, AlertCircle, CheckCircle2, Loader } from "lucide-react";
import { getUserScans, ScanResult } from "../utils/auth";

export default function Dashboard() {
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const data = await getUserScans();
        setScans(data);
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

  const totalScans = scans.length;
  const recentScans = [...scans].slice(-5).reverse();

  // Calculate stats
  const severityCount = scans.reduce(
    (acc, scan) => {
      acc[scan.severity] = (acc[scan.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const acneTypeCount = scans.reduce(
    (acc, scan) => {
      acc[scan.acneType] = (acc[scan.acneType] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const mostCommonType = Object.entries(acneTypeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl mb-2 text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Track your skin health journey</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-purple/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gradient-to-br from-purple to-lavender p-2 rounded-lg">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-muted-foreground">Total Scans</span>
            </div>
            <p className="text-3xl text-foreground">{totalScans}</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-purple/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gradient-to-br from-lavender to-blue p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-muted-foreground">Most Common</span>
            </div>
            <p className="text-lg text-foreground truncate">{mostCommonType}</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-purple/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gradient-to-br from-blue to-purple p-2 rounded-lg">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-muted-foreground">Severe Cases</span>
            </div>
            <p className="text-3xl text-foreground">{severityCount["Severe"] || 0}</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-purple/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gradient-to-br from-purple to-blue p-2 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-muted-foreground">Mild Cases</span>
            </div>
            <p className="text-3xl text-foreground">{severityCount["Mild"] || 0}</p>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-purple/10 mb-12">
          <h2 className="text-2xl mb-6 text-foreground">Severity Distribution</h2>
          <div className="space-y-4">
            {["Mild", "Moderate", "Severe"].map((severity) => {
              const count = severityCount[severity] || 0;
              const percentage = totalScans > 0 ? (count / totalScans) * 100 : 0;

              return (
                <div key={severity}>
                  <div className="flex justify-between mb-2">
                    <span className="text-foreground">{severity}</span>
                    <span className="text-muted-foreground">
                      {count} ({percentage.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-3 bg-muted/30 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        severity === "Mild"
                          ? "bg-gradient-to-r from-blue to-muted"
                          : severity === "Moderate"
                            ? "bg-gradient-to-r from-lavender to-purple"
                            : "bg-gradient-to-r from-purple to-destructive"
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Scans */}
        <div className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-purple/10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl text-foreground">Recent Scans</h2>
            <Link to="/history" className="text-primary hover:underline">
              View All
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="text-center py-12">
              <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">No scans yet</p>
              <Link
                to="/camera"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple to-lavender text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
              >
                <Camera className="w-5 h-5" />
                <span>Start Your First Scan</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentScans.map((scan) => (
                <Link
                  key={scan.id}
                  to={`/results/${scan.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/40 hover:bg-white/60 border border-purple/10 hover:border-purple/30 transition-all group"
                >
                  <img
                    src={scan.imageData}
                    alt="Scan"
                    className="w-16 h-16 rounded-lg object-cover border border-purple/20"
                  />
                  <div className="flex-1">
                    <h3 className="text-foreground group-hover:text-primary transition-colors">{scan.acneType}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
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
                        <Calendar className="w-3 h-3" />
                        {new Date(scan.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className="text-lg text-foreground">{(scan.confidence * 100).toFixed(0)}%</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
