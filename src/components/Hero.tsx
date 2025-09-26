import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Twitter, Instagram, Facebook, ArrowRight, ChevronDown, Sparkles, Play } from 'lucide-react';

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section 
      id="hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background py-32"
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 h-full w-full object-cover transition-transform duration-100 ease-out"
        style={{ transform: `translateY(${scrollY * 0.5}px)` }}
      >
        <source src="https://framerusercontent.com/assets/1g8IkhtJmlWcC4zEYWKUmeGWzI.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Blue-tinted overlay for color scheme, no red tint */}
      <div 
        className="absolute inset-0 bg-gradient-to-b from-blue-900/15 via-transparent to-blue-900/30"
      />
      
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mx-auto">
        
        {/* Logo with enhanced fade-in and pulse */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full border border-blue-200 bg-card p-6 animate-pulse-slow">
            <Image
              src="https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=100&auto=format&fit=crop"
              alt="Qualen Logo"
              width={80}
              height={80}
              className="rounded-xl transition-transform duration-300 hover:scale-110"
            />
          </div>
        </div>

        {/* Status badge with slide-in and glow */}
        <div 
          className="mb-8 flex items-center gap-3 rounded-full border border-blue-200 bg-card py-3 pl-4 pr-5 animate-slide-in-right delay-200 drop-shadow-md"
        >
          <div className="relative flex h-2.5 w-2.5 animate-pulse">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500/75 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-blue-500"></span>
          </div>
          <p className="text-sm font-semibold text-blue-700">
            AI-Powered Platform
          </p>
        </div>

        {/* Heading with staggered letter animations */}
        <h1 
          className="mb-6 text-5xl md:text-7xl font-bold tracking-tight leading-tight"
        >
          <span className="inline-block animate-slide-in-left delay-400">AI-Powered Test Case</span>
          <br />
          <span className="inline-block animate-fade-in delay-600">Generation</span>
          <br />
          <span className="text-xl md:text-3xl text-muted-foreground animate-fade-in-up delay-800">
            for Healthcare Software
          </span>
        </h1>

        {/* Description with typewrite effect simulation */}
        <p 
          className="mb-10 max-w-[900px] text-xl md:text-2xl text-muted-foreground leading-relaxed animate-fade-in delay-1000 overflow-hidden"
          style={{ width: '0', whiteSpace: 'nowrap', animation: 'typewriter 3s steps(40) 1.5s 1 normal both' }}
        >
          Transform messy requirement documents into compliant, traceable, and ready-to-execute test cases — in minutes.
        </p>

        {/* CTA buttons with enhanced hover and stagger */}
        <div className="mb-12 flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-1200">
          <a
            href="/dashboard"
            className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-blue-600 px-10 py-5 text-lg font-semibold text-white transition-all duration-300 hover:bg-blue-700 hover:scale-105 hover:shadow-xl"
          >
            <span className="flex items-center gap-2">
              Get Started Free
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
            </span>
          </a>
          
          <a
            href="#demo"
            className="group inline-flex items-center justify-center gap-3 rounded-2xl border border-border bg-card px-10 py-5 text-lg font-semibold text-foreground transition-all duration-300 hover:bg-muted hover:scale-105 hover:shadow-md"
          >
            <Play className="h-5 w-5 transition-transform group-hover:rotate-90" />
            <span>Watch Demo</span>
          </a>
        </div>

        {/* Social links with enhanced stagger and spin hover */}
        <div 
          className="flex items-center gap-6 animate-fade-in delay-1400"
        >
          <a
            href="https://x.com/home"
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all duration-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 hover:scale-110 hover:rotate-180"
          >
            <Twitter className="h-5 w-5" />
          </a>
          <div className="h-6 w-px bg-border"></div>
          <a
            href="https://www.instagram.com/"
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all duration-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 hover:scale-110 hover:rotate-180"
          >
            <Instagram className="h-5 w-5" />
          </a>
          <div className="h-6 w-px bg-border"></div>
          <a
            href="https://www.facebook.com/"
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-all duration-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 hover:scale-110 hover:rotate-180"
          >
            <Facebook className="h-5 w-5" />
          </a>
        </div>
      </div>
      
      {/* Scroll indicator with enhanced bounce and fade */}
      <a
        href="#features"
        className="absolute bottom-8 z-10 flex flex-col items-center gap-2 text-muted-foreground hover:text-blue-600 transition-all duration-300 group"
      >
        <span className="text-sm font-medium animate-fade-in">Explore</span>
        <ChevronDown className="h-8 w-8 animate-bounce" />
      </a>
    </section>
  );
};

export default Hero;