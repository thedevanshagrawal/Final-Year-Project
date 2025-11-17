"use client"
import React, { useState, useEffect } from 'react';
import { Shield, FileSignature, Users, Database, Lock, CheckCircle, BarChart3, Globe, ArrowRight, Menu, X, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: <FileSignature className="h-6 w-6" />,
      title: "Multi-Sample Registration",
      description: "Register with multiple signature samples to ensure maximum accuracy and reliability in verification."
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Variation Tolerance",
      description: "Handles up to 30% natural variation in signatures while maintaining security and authenticity."
    },
    {
      icon: <Lock className="h-6 w-6" />,
      title: "Encrypted Storage",
      description: "Advanced encryption protects your signature data with secure hash storage and feature extraction."
    },
    {
      icon: <CheckCircle className="h-6 w-6" />,
      title: "Detailed Verification",
      description: "Comprehensive reports with similarity scores from multiple algorithms for transparent results."
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Register Signatures",
      description: "Upload multiple signature samples to create your secure signature profile."
    },
    {
      number: "02",
      title: "Smart Processing",
      description: "System preprocesses and encrypts signatures, storing unique hashes and features securely."
    },
    {
      number: "03",
      title: "Advanced Verification",
      description: "Compare signatures using blockhash, dHash, and cosine similarity algorithms."
    },
    {
      number: "04",
      title: "Instant Results",
      description: "Get detailed verification reports with 20-30% natural variation tolerance."
    }
  ];

  const targetUsers = [
    { icon: "🏦", title: "Banks", description: "Secure transaction verification" },
    { icon: "🏢", title: "Organizations", description: "Document authentication" },
    { icon: "🎓", title: "Colleges", description: "Academic record verification" },
    { icon: "👤", title: "Individuals", description: "Personal signature security" }
  ];

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">

      {/* Hero Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center relative z-10">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-2 bg-gray-900/50 backdrop-blur-sm border border-amber-400/20 rounded-full px-4 py-2 mb-8">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="text-sm text-gray-300">Next-Gen Security Technology</span>
              </div>

              <h1 className="text-6xl sm:text-8xl font-extralight text-white mb-6 tracking-tight leading-none">
                Secure Signature
                <br />
                <span className="font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
                  Verification
                </span>
              </h1>

              <p className="text-xl text-gray-400 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
                A smart platform to register and verify handwritten signatures securely using advanced algorithms
                and machine learning technology
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button className="group relative bg-gradient-to-r from-amber-400 to-orange-400 text-gray-950 px-10 py-4 rounded-full text-base font-semibold hover:shadow-2xl hover:shadow-amber-400/50 transition-all duration-300 hover:scale-105">
                  Start Verification
                  <ArrowRight className="inline-block ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="text-gray-300 px-10 py-4 rounded-full text-base font-medium hover:bg-gray-900/50 backdrop-blur-sm transition-all border border-gray-800 hover:border-amber-400/50">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-block mb-4">
              <span className="text-amber-400 text-sm font-semibold tracking-wider uppercase">Features</span>
            </div>
            <h2 className="text-5xl sm:text-6xl font-extralight text-white mb-4 tracking-tight">
              Powerful Features
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
              Advanced technology meets user-friendly design for the most secure signature verification experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-800 hover:border-amber-400/50 transition-all duration-500 hover:transform hover:-translate-y-2"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400/0 to-orange-400/0 group-hover:from-amber-400/5 group-hover:to-orange-400/5 rounded-2xl transition-all duration-500" />

                <div className="relative">
                  <div className="text-amber-400 mb-6 transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-medium text-white mb-3">{feature.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed font-light">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gray-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-block mb-4">
              <span className="text-amber-400 text-sm font-semibold tracking-wider uppercase">Process</span>
            </div>
            <h2 className="text-5xl sm:text-6xl font-extralight text-white mb-4 tracking-tight">
              How It Works
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
              Our intelligent verification process combines multiple algorithms for unmatched accuracy and security
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="group flex items-start space-x-6 p-6 rounded-2xl hover:bg-gray-900/50 transition-all duration-300"
                >
                  <div className="relative">
                    <div className="text-6xl font-extralight bg-gradient-to-br from-amber-400 to-orange-400 bg-clip-text text-transparent">
                      {step.number}
                    </div>
                    <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-amber-400 to-transparent" />
                  </div>
                  <div className="flex-1 pt-2">
                    <h3 className="text-xl font-medium text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed font-light">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 to-orange-400/10 rounded-3xl blur-2xl" />
              <div className="relative bg-gray-900/50 backdrop-blur-sm p-8 rounded-3xl border border-gray-800">
                <div className="space-y-4">
                  <div className="bg-gray-950/50 p-6 rounded-2xl border border-gray-800 hover:border-amber-400/30 transition-all duration-300 hover:transform hover:scale-105">
                    <h4 className="font-semibold text-white mb-2 text-base">🧠 Advanced Algorithms</h4>
                    <p className="text-sm text-gray-400 font-light">Blockhash, dHash, and cosine similarity working together</p>
                  </div>
                  <div className="bg-gray-950/50 p-6 rounded-2xl border border-gray-800 hover:border-amber-400/30 transition-all duration-300 hover:transform hover:scale-105" style={{ transitionDelay: '100ms' }}>
                    <h4 className="font-semibold text-white mb-2 text-base">📊 Variation Tolerance</h4>
                    <p className="text-sm text-gray-400 font-light">Handles 20-30% natural signature variation</p>
                  </div>
                  <div className="bg-gray-950/50 p-6 rounded-2xl border border-gray-800 hover:border-amber-400/30 transition-all duration-300 hover:transform hover:scale-105" style={{ transitionDelay: '200ms' }}>
                    <h4 className="font-semibold text-white mb-2 text-base">🔒 Secure Storage</h4>
                    <p className="text-sm text-gray-400 font-light">MongoDB with encrypted hashes and features</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Target Users Section */}
      <section id="users" className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-block mb-4">
              <span className="text-amber-400 text-sm font-semibold tracking-wider uppercase">For Everyone</span>
            </div>
            <h2 className="text-5xl sm:text-6xl font-extralight text-white mb-4 tracking-tight">
              Perfect For
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
              Trusted by organizations and individuals who demand the highest level of signature security
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {targetUsers.map((user, index) => (
              <div
                key={index}
                className="group relative bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl text-center border border-gray-800 hover:border-amber-400/50 transition-all duration-500 hover:transform hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400/0 to-orange-400/0 group-hover:from-amber-400/5 group-hover:to-orange-400/5 rounded-2xl transition-all duration-500" />

                <div className="relative">
                  <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">{user.icon}</div>
                  <h3 className="text-xl font-medium text-white mb-2">{user.title}</h3>
                  <p className="text-sm text-gray-400 font-light">{user.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500" />

        <div className="relative max-w-5xl mx-auto text-center">
          <h2 className="text-5xl sm:text-6xl font-extralight text-gray-950 mb-6 tracking-tight">
            Ready to Secure Your Signatures?
          </h2>
          <p className="text-lg text-gray-900 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Join thousands of organizations already protecting their documents with our advanced verification system
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="group bg-gray-950 text-white px-10 py-4 rounded-full text-base font-semibold hover:bg-gray-900 transition-all duration-300 hover:scale-105 hover:shadow-2xl">
              Start Free Trial
              <ArrowRight className="inline-block ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="border-2 border-gray-950 text-gray-950 px-10 py-4 rounded-full text-base font-semibold hover:bg-gray-950 hover:text-white transition-all duration-300 hover:scale-105">
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      
    </div>
  );
}