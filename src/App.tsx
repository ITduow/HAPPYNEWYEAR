import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [showGreeting, setShowGreeting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const isGreetingShown = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowGreeting(true);
      isGreetingShown.current = true;
    }, 10000); 
    return () => clearTimeout(timer);
  }, []);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles: any[] = [];
    let fireworks: any[] = [];

    class Firework {
      x: number; y: number; tx: number; ty: number; 
      speed: number; angle: number; brightness: number;

      constructor(sx: number, sy: number, tx: number, ty: number) {
        this.x = sx; this.y = sy; 
        this.tx = tx; this.ty = ty;
        this.speed = 3; 
        this.angle = Math.atan2(ty - sy, tx - sx);
        this.brightness = Math.random() * 50 + 50;
      }
      
      update(index: number) {
        this.speed *= 1.05; 
        const vx = Math.cos(this.angle) * this.speed;
        const vy = Math.sin(this.angle) * this.speed;
        this.x += vx;
        this.y += vy;
        
        const distance = Math.hypot(this.tx - this.x, this.ty - this.y);
        if (distance < this.speed) {
          createParticles(this.tx, this.ty);
          fireworks.splice(index, 1);
        }
      }
      
      draw() {
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx!.fillStyle = `hsl(45, 100%, ${this.brightness}%)`;
        ctx!.fill();
      }
    }

    class Particle {
      x: number; y: number; angle: number; speed: number;
      friction: number; gravity: number; alpha: number; decay: number;
      hue: number; size: number;

      constructor(x: number, y: number) {
        this.x = x; this.y = y;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 15 + 2; 
        this.friction = 0.94; 
        this.gravity = 0.15; 
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.hue = Math.random() * 360; 
        this.size = Math.random() * 3 + 1.5; 
      }
      
      update(index: number) {
        this.speed *= this.friction;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.alpha -= this.decay;
        if (this.alpha <= 0) particles.splice(index, 1);
      }
      
      draw() {
        ctx!.globalAlpha = this.alpha;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fillStyle = `hsl(${this.hue}, 100%, 60%)`;
        ctx!.fill();
      }
    }

    const createParticles = (x: number, y: number) => {
      let count = 120; 
      while (count--) particles.push(new Particle(x, y));
    };

    const animate = () => {
      ctx!.globalCompositeOperation = 'destination-out';
      ctx!.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx!.fillRect(0, 0, canvas!.width, canvas!.height);
      ctx!.globalCompositeOperation = 'lighter';

      fireworks.forEach((f, i) => { f.update(i); f.draw(); });
      particles.forEach((p, i) => { p.update(i); p.draw(); });

      const fireRate = isGreetingShown.current ? 0.03 : 0.15; 
      
      if (Math.random() < fireRate) {
        const startX = Math.random() * canvas!.width;
        const startY = canvas!.height;
        const targetX = startX + (Math.random() - 0.5) * 300;
        const targetY = Math.random() * (canvas!.height / 2);
        fireworks.push(new Firework(startX, startY, targetX, targetY));
      }

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if(canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    const handleMousedown = (e: MouseEvent) => {
      if(canvas) {
        fireworks.push(new Firework(e.clientX, canvas.height, e.clientX, e.clientY));
      }
    };
    const handleTouchstart = (e: TouchEvent) => {
      if(canvas) {
        const touch = e.touches[0];
        fireworks.push(new Firework(touch.clientX, canvas.height, touch.clientX, touch.clientY));
      }
    };
    
    canvas.addEventListener('mousedown', handleMousedown);
    canvas.addEventListener('touchstart', handleTouchstart, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      if(canvas) {
        canvas.removeEventListener('mousedown', handleMousedown);
        canvas.removeEventListener('touchstart', handleTouchstart);
      }
    };
  }, []); 

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden flex items-center justify-center font-sans">
      <audio ref={audioRef} loop src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" />

      <canvas ref={canvasRef} className="absolute inset-0 z-0 cursor-crosshair" />

      <button 
        onClick={toggleMusic}
        className="absolute top-6 right-6 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] text-white text-sm md:text-base font-medium flex items-center gap-2"
      >
        {isPlaying ? "🔇 Tắt nhạc" : "🎵 Bật nhạc"}
      </button>

      <AnimatePresence>
        {!showGreeting && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
            className="absolute bottom-12 z-20 pointer-events-none w-full text-center"
          >
            <motion.span 
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block bg-black/40 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20 text-white/90 text-sm md:text-base font-medium shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              👆 Chạm vào màn hình để tự bắn pháo hoa nhé! 🎇
            </motion.span> {/* Đã sửa lỗi thẻ đóng ở dòng này */}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGreeting && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 2, ease: "easeOut" }} 
            className="z-10 text-center select-none px-4 w-full max-w-4xl"
          >
            <h1 className="text-7xl md:text-9xl font-black mb-8 tracking-tighter drop-shadow-[0_0_25px_rgba(255,255,255,0.6)]">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-red-500">
                2026
              </span>
            </h1>
            
            <motion.div 
              animate={{ y: [0, -10, 0] }} 
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="bg-black/40 backdrop-blur-xl p-8 md:p-14 rounded-[40px] border border-white/10 shadow-[0_0_50px_rgba(236,72,153,0.2)] relative"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-yellow-300 mb-6 drop-shadow-md">
                Happy New Year! ✨
              </h2>
              <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light">
                Chúc cậu một năm mới rực rỡ như pháo hoa, <br className="hidden md:block" />
                bình an, hạnh phúc và vạn sự như ý nhé! ❤️
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;