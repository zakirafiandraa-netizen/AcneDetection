import { Link } from "react-router-dom";
import { Camera, Sparkles, TrendingUp, Shield, Zap } from "lucide-react";
import { getCurrentUser } from "../utils/auth";

export default function Home() {
  const user = getCurrentUser();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple/10 via-lavender/10 to-blue/10"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(155,142,199,0.1),transparent_70%)]"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-purple/20 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">AI-Powered Skin Analysis</span>
            </div>

            <h1 className="text-5xl md:text-6xl mb-6 text-foreground">
              Hello, <span className="text-primary">{user?.name}</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              Get instant, accurate acne detection and personalized skincare recommendations powered by advanced AI
              technology.
            </p>

            <Link
              to="/camera"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-purple to-lavender text-white px-8 py-4 rounded-2xl hover:shadow-2xl transition-all group text-lg"
            >
              <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span>Start Scan</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-purple/10 hover:border-purple/30 transition-all hover:shadow-lg">
              <div className="bg-gradient-to-br from-purple to-lavender p-3 rounded-xl w-fit mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl mb-3 text-foreground">Instant Analysis</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get real-time acne detection results in seconds with our advanced AI model trained on thousands of
                dermatological images.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-purple/10 hover:border-purple/30 transition-all hover:shadow-lg">
              <div className="bg-gradient-to-br from-lavender to-blue p-3 rounded-xl w-fit mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl mb-3 text-foreground">Accurate Detection</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our AI identifies different types of acne including comedonal, inflammatory, cystic, hormonal, and
                fungal acne with high precision.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-purple/10 hover:border-purple/30 transition-all hover:shadow-lg">
              <div className="bg-gradient-to-br from-blue to-purple p-3 rounded-xl w-fit mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl mb-3 text-foreground">Track Progress</h3>
              <p className="text-muted-foreground leading-relaxed">
                Monitor your skin health over time with detailed history tracking and personalized treatment
                recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl text-center mb-16 text-foreground">How It Works</h2>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Capture",
                description: "Take a clear photo of the affected area using your device camera",
              },
              {
                step: "02",
                title: "Analyze",
                description: "Our AI analyzes your image to detect acne type and severity",
              },
              {
                step: "03",
                title: "Results",
                description: "Receive detailed analysis with acne type classification and confidence score",
              },
              {
                step: "04",
                title: "Treatment",
                description: "Get personalized skincare and medication recommendations",
              },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="bg-gradient-to-br from-purple to-lavender text-white rounded-2xl w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-xl">{item.step}</span>
                </div>
                <h3 className="text-lg mb-2 text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-purple via-lavender to-blue rounded-3xl p-12 text-center text-white shadow-2xl">
            <h2 className="text-4xl mb-4">Ready to Get Started?</h2>
            <p className="text-lg mb-8 opacity-90">
              Take control of your skin health with AI-powered acne detection
            </p>
            <Link
              to="/camera"
              className="inline-flex items-center gap-3 bg-white text-primary px-8 py-4 rounded-2xl hover:shadow-xl transition-all group text-lg"
            >
              <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span>Start Your First Scan</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
