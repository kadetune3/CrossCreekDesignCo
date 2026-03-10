"use client";

import { useRef } from "react";
import { useScroll, useSpring, motion, MotionValue, useTransform } from "framer-motion";
import PillowCanvas from "@/components/PillowCanvas";
import { ChevronDown } from "lucide-react";

function ScrollyBeat({
  progress,
  range,
  title,
  subtitle,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  title: string;
  subtitle: string;
}) {
  const [start, end] = range;
  
  // Opacity: [start, start + 0.1, end - 0.1, end] -> [0, 1, 1, 0]
  const opacity = useTransform(
    progress,
    [start, start + 0.1, end - 0.1, end],
    [0, 1, 1, 0]
  );
  
  // Y-axis translation: [start, start + 0.1, end - 0.1, end] -> [20, 0, 0, -20]
  const y = useTransform(
    progress,
    [start, start + 0.1, end - 0.1, end],
    [20, 0, 0, -20]
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className="absolute top-1/2 left-6 md:left-24 lg:left-32 -translate-y-1/2 max-w-sm md:max-w-md pointer-events-none z-10"
    >
      <h2 className="text-3xl md:text-5xl font-semibold text-neutral-900/90 mb-4 tracking-tight">
        {title}
      </h2>
      <p className="text-base md:text-lg text-neutral-900/60 leading-relaxed font-light">
        {subtitle}
      </p>
    </motion.div>
  );
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Scroll to explore indicator opacity
  const exploreOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  return (
    <>
      <main ref={containerRef} className="relative h-[400vh] bg-[#f3f3f1]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <PillowCanvas progress={smoothProgress} />
          
          {/* Scroll To Explore Indicator */}
          <motion.div 
            style={{ opacity: exploreOpacity }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-10"
          >
            <span className="text-sm font-medium tracking-widest uppercase text-[#e9b8c7]">Scroll to Explore</span>
            <ChevronDown className="w-5 h-5 text-[#e9b8c7] animate-bounce" />
          </motion.div>

          {/* Beats */}
          <ScrollyBeat 
            progress={smoothProgress}
            range={[0, 0.20]}
            title="Cross Creek Design Co."
            subtitle="Handcrafted pillows made with heart, home, and a touch of sweetness."
          />
          <ScrollyBeat 
            progress={smoothProgress}
            range={[0.25, 0.45]}
            title="Meet Jill"
            subtitle="A 22-year-old Arkansas grad who turned a simple sewing hobby into her dream business."
          />
          <ScrollyBeat 
            progress={smoothProgress}
            range={[0.50, 0.70]}
            title="Stitched With Love"
            subtitle="From early days of learning to sew to running her own cozy creative studio."
          />
          <ScrollyBeat 
            progress={smoothProgress}
            range={[0.75, 0.95]}
            title="Create Your Cozy"
            subtitle="Custom designs crafted just for your home, with joy in every stitch."
          />

          {/* Call to Action Buttons - Fade in at the very end */}
          <motion.div
            style={{ opacity: useTransform(smoothProgress, [0.85, 0.95], [0, 1]) }}
            className="absolute bottom-16 md:bottom-24 left-6 md:left-24 lg:left-32 z-20 flex flex-col sm:flex-row gap-4 pointer-events-auto"
          >
            <button className="px-6 py-3 bg-[#e9b8c7] text-white font-medium rounded-full shadow-md hover:bg-[#d8a8b7] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              Shop Now
            </button>
            <button className="px-6 py-3 bg-white text-[#e9b8c7] font-medium rounded-full shadow-md border border-[#e9b8c7]/30 hover:bg-neutral-50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              Contact Jill
            </button>
          </motion.div>
        </div>
      </main>

      {/* Jill Intro Section */}
      <section className="bg-white py-24 px-6 md:px-24">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="w-full md:w-1/2">
            <img 
              src="/jill.jpg" 
              alt="Jill organizing pillows" 
              className="rounded-2xl shadow-2xl w-full h-auto object-cover max-h-[600px] object-top"
            />
          </div>
          <div className="w-full md:w-1/2 space-y-6">
            <h2 className="text-4xl md:text-5xl font-semibold text-neutral-900/90 tracking-tight">
              Meet the Maker
            </h2>
            <div className="w-20 h-1 bg-[#e9b8c7] rounded-full"></div>
            <p className="text-lg text-neutral-900/60 leading-relaxed font-light">
              Hi, I'm Jill! I'm a 22-year-old Arkansas grad who turned a simple sewing hobby into a dream business. 
              Every pillow is handcrafted with love, from my early days of learning to sew to now running my own cozy creative studio.
            </p>
            <p className="text-lg text-neutral-900/60 leading-relaxed font-light">
              My mission is to help you create your cozy with custom designs crafted just for your home, with joy in every stitch. 
              Thank you for supporting my small business!
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
