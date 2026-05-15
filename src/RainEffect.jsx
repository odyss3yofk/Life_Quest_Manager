import React, { useEffect, useRef } from 'react';

export default function RainEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    const particleCount = 180;

    let mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    
    window.addEventListener('mousemove', handleMouseMove);

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', resize);
    resize();

    class Particle {
      constructor() {
        this.reset();
        this.y = Math.random() * canvas.height; // initial random y
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.size = Math.random() * 1.5 + 0.5; // very small dots
        this.speedY = Math.random() * 3 + 2.5; // moderate vertical speed
        this.speedX = (Math.random() - 0.5) * 0.3; // slight horizontal
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        this.color = Math.random() > 0.4 ? 'rgba(0, 240, 255, ' : 'rgba(255, 255, 255, '; // light cyan and white
        this.alpha = Math.random() * 0.4 + 0.1; // subtle
        this.isLine = Math.random() > 0.6; // mix of dots and lines
        this.length = Math.random() * 6 + 4; // short lines
        this.baseX = this.x;
      }
      update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;

        // Mouse repel interaction (bubble effect)
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 120;
        
        let pushX = 0;
        let pushY = 0;

        if (distance < maxDistance) {
          const force = (maxDistance - distance) / maxDistance;
          pushX = -(dx / distance) * force * 4;
          pushY = -(dy / distance) * force * 4;
        }

        this.x += pushX;
        this.y += pushY;

        // Reset if out of bounds
        if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
          this.reset();
        }
      }
      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = this.color + this.alpha + ')';
        ctx.strokeStyle = this.color + this.alpha + ')';
        ctx.lineWidth = this.size;

        if (this.isLine) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, this.length);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[5]" 
    />
  );
}
