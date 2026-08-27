'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brain, Camera, Leaf, ArrowRight, ShieldAlert, BookOpen } from 'lucide-react';
import DissolvedTitle from '@/components/DissolvedTitle';

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden px-4">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 w-full h-full -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-blue-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob animation-delay-4000"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center z-10 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <DissolvedTitle />
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl leading-relaxed"
          >
            AI-Powered Smart Waste Classification for a Cleaner Tomorrow. Sort smarter, recycle better, and save the planet.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link 
              href="/dashboard"
              className="px-8 py-4 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-lg flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]"
            >
              Get Started <ArrowRight className="h-5 w-5" />
            </Link>
            <a 
              href="#features"
              className="px-8 py-4 rounded-full bg-gray-800 hover:bg-gray-700 text-white font-semibold text-lg flex items-center justify-center transition-all"
            >
              Learn More
            </a>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-950 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Our advanced AI model doesn't just classify waste; it understands context and provides actionable insights.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-emerald-500/50 transition-colors group">
              <div className="h-14 w-14 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Brain className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Smart Classification</h3>
              <p className="text-gray-400 leading-relaxed">
                Instantly identifies various types of waste including plastic, paper, metal, glass, and organic materials with high accuracy.
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-teal-500/50 transition-colors group">
              <div className="h-14 w-14 bg-teal-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ShieldAlert className="h-7 w-7 text-teal-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Edge Case Detection</h3>
              <p className="text-gray-400 leading-relaxed">
                Smart enough to detect and ignore humans, animals, or complex backgrounds to focus solely on the waste item.
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-blue-500/50 transition-colors group">
              <div className="h-14 w-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BookOpen className="h-7 w-7 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">AI Explanations</h3>
              <p className="text-gray-400 leading-relaxed">
                Powered by LLMs to provide detailed explanations, proper recycling methods, and environmental impact assessments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-gray-900 border-y border-gray-800 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-400 text-lg">Three simple steps to smarter recycling.</p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0 -z-10"></div>
            
            {[
              { icon: Camera, title: "1. Capture or Upload", desc: "Take a photo of the waste item using your webcam or upload an image." },
              { icon: Brain, title: "2. AI Analysis", desc: "Our vision model processes the image to identify the material and edge cases." },
              { icon: Leaf, title: "3. Get Insights", desc: "Receive classification results, recycling instructions, and ecological impact." }
            ].map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center max-w-xs relative bg-gray-900 p-6 rounded-2xl">
                <div className="h-20 w-20 bg-gray-800 border-2 border-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)]">
                  <step.icon className="h-8 w-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 py-12 border-t border-gray-900 text-center text-gray-500">
        <p>© {new Date().getFullYear()} Thooymai AI. Built for a cleaner future.</p>
      </footer>
    </div>
  );
}
