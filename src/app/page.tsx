"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutDashboard, MonitorPlay, Presentation, Sparkles, ArrowRight } from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const cards = [
    {
      title: "Admin Workspace",
      description: "Manage tenants, screens, contents, and global settings from a centralized command center.",
      icon: LayoutDashboard,
      href: "/dashboard",
      color: "from-blue-500/20 to-cyan-500/20",
      iconColor: "text-blue-400",
      borderColor: "group-hover:border-blue-500/50"
    },
    {
      title: "Interactive Kiosk",
      description: "Launch the interactive touchscreen interface for users to explore news, schedules, and maps.",
      icon: MonitorPlay,
      href: "/screen/screen-001",
      color: "from-emerald-500/20 to-teal-500/20",
      iconColor: "text-emerald-400",
      borderColor: "group-hover:border-emerald-500/50"
    },
    {
      title: "Digital Signage",
      description: "Start the automated, auto-sliding content playlist designed for passive public viewing.",
      icon: Presentation,
      href: "/screen/screen-001", // Or an alternative route if digital signage mode is separate
      color: "from-purple-500/20 to-pink-500/20",
      iconColor: "text-purple-400",
      borderColor: "group-hover:border-purple-500/50"
    }
  ];

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-6 overflow-hidden bg-slate-950 text-white font-sans">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-emerald-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="z-10 w-full max-w-6xl mx-auto flex flex-col items-center text-center">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-16 flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span className="text-sm font-medium tracking-wide text-slate-300">Welcome to the Future of Broadcasting</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
            Smart <span className="text-transparent bg-clip-text bg-gradient-to-br from-brand-400 to-blue-600">PR Platform</span>
          </h1>
          
          <p className="max-w-2xl text-lg md:text-xl text-slate-400 font-light leading-relaxed">
            Enterprise Digital Signage and Content Management System. Seamlessly orchestrate your screens, content, and interactive experiences from one unified hub.
          </p>
        </motion.div>

        {/* Feature Cards Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full"
        >
          {cards.map((card, index) => (
            <motion.div key={index} variants={itemVariants} className="h-full">
              <Link href={card.href} className="block h-full outline-none">
                <div className={`group relative h-full flex flex-col rounded-3xl border border-white/10 bg-slate-900/40 p-8 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] ${card.borderColor} overflow-hidden cursor-pointer`}>
                  
                  {/* Card Background Gradient on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  {/* Content */}
                  <div className="relative z-10 flex-1 flex flex-col">
                    <div className="mb-6 inline-flex p-4 rounded-2xl bg-slate-800/80 shadow-inner border border-white/5 group-hover:scale-110 transition-transform duration-500 ease-out">
                      <card.icon className={`w-8 h-8 ${card.iconColor}`} />
                    </div>
                    
                    <h2 className="mb-4 text-2xl font-bold text-white tracking-wide">
                      {card.title}
                    </h2>
                    
                    <p className="text-slate-400 leading-relaxed mb-8 flex-1 group-hover:text-slate-300 transition-colors">
                      {card.description}
                    </p>
                    
                    <div className="mt-auto flex items-center gap-2 text-sm font-semibold tracking-wide text-white/50 group-hover:text-white transition-colors">
                      <span>ENTER MODULE</span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                  
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
        
      </div>
    </main>
  );
}
