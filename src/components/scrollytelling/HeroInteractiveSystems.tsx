import React, { useState, useRef, useEffect } from 'react';
import { MarvelHeroMeta } from '../../types';
import { soundEngine } from '../../services/soundEngine';
import {
  Zap,
  Activity,
  Flame,
  Crosshair,
  Sliders,
  Shield,
  RotateCcw,
  Sparkles,
  Swords,
  HeartPulse,
} from 'lucide-react';

interface HeroInteractiveSystemsProps {
  hero: MarvelHeroMeta;
}

export const HeroInteractiveSystems: React.FC<HeroInteractiveSystemsProps> = ({ hero }) => {
  // 1. Iron Man Arc Reactor
  const [arcCharge, setArcCharge] = useState(0);
  const [isChargingArc, setIsChargingArc] = useState(false);
  const [unibeamFired, setUnibeamFired] = useState(false);
  const [repulsorPulse, setRepulsorPulse] = useState(false);
  const chargeIntervalRef = useRef<number | null>(null);

  // 2. Spider-Man Web Lab
  const [webFluidReserve, setWebFluidReserve] = useState(100);
  const [spiderSenseActive, setSpiderSenseActive] = useState(false);
  const spideyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const websRef = useRef<{ x1: number; y1: number; x2: number; y2: number; alpha: number }[]>([]);

  // 3. Captain America Shield Simulator
  const capCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shieldRef = useRef({ x: 240, y: 128, vx: 0, vy: 0, spinning: false, angle: 0 });
  const isRecallingRef = useRef(false);
  const capSparksRef = useRef<{ x: number; y: number; vx: number; vy: number; alpha: number; color: string }[]>([]);
  const capShockwavesRef = useRef<{ x: number; y: number; radius: number; maxRadius: number; alpha: number }[]>([]);

  // 4. Thor Lightning Arena
  const thorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightningBoltsRef = useRef<{ branches: { x: number; y: number }[]; alpha: number }[]>([]);
  const [thorVoltage, setThorVoltage] = useState(1.21);
  const [bifrostActive, setBifrostActive] = useState(false);
  const bifrostBeamsRef = useRef<{ x: number; width: number; alpha: number }[]>([]);
  const thorSparksRef = useRef<{ x: number; y: number; vx: number; vy: number; alpha: number; color: string }[]>([]);

  // 5. Wolverine Berserker Rage & Interactive Adamantium Slash Arena
  const [clawsDrawn, setClawsDrawn] = useState(false);
  const [rageLevel, setRageLevel] = useState(20);
  const [comboCount, setComboCount] = useState(0);
  const [isCardShaking, setIsCardShaking] = useState(false);
  const wolvCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const slashesRef = useRef<
    Array<{
      id: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      cx: number;
      cy: number;
      alpha: number;
      heat: number;
      spacing: number;
      isXSlash?: boolean;
    }>
  >([]);
  const wolvSparksRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      life: number;
      maxLife: number;
      color: string;
    }>
  >([]);
  const comicBadgesRef = useRef<
    Array<{
      id: number;
      text: string;
      x: number;
      y: number;
      vx: number;
      vy: number;
      scale: number;
      alpha: number;
      color: string;
      rotation: number;
    }>
  >([]);
  const screenFlashRef = useRef<number>(0);
  const lastSlashTimeRef = useRef<number>(0);
  const alternateSlashRef = useRef<boolean>(false);
  const isDraggingWolvRef = useRef<boolean>(false);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);

  // --- IRON MAN CHARGE & REPULSOR LOGIC ---
  const handleStartArcCharge = () => {
    setIsChargingArc(true);
    soundEngine.playArcReactorCharge();
    chargeIntervalRef.current = window.setInterval(() => {
      setArcCharge((prev) => {
        if (prev >= 100) {
          if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
          return 100;
        }
        return prev + 5;
      });
    }, 50);
  };

  const handleReleaseArcCharge = () => {
    if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
    if (!isChargingArc) return;
    setIsChargingArc(false);
    if (arcCharge >= 70) {
      soundEngine.playUnibeam();
      setUnibeamFired(true);
      setTimeout(() => setUnibeamFired(false), 900);
    } else {
      soundEngine.playRepulsor();
      setRepulsorPulse(true);
      setTimeout(() => setRepulsorPulse(false), 350);
    }
    setArcCharge(0);
  };

  const handleInstantRepulsor = () => {
    soundEngine.playRepulsor();
    setRepulsorPulse(true);
    setTimeout(() => setRepulsorPulse(false), 350);
  };

  const handleInstantUnibeam = () => {
    soundEngine.playUnibeam();
    setUnibeamFired(true);
    setArcCharge(100);
    setTimeout(() => {
      setUnibeamFired(false);
      setArcCharge(0);
    }, 900);
  };

  // --- SPIDER-MAN WEB CANVAS LOOP ---
  useEffect(() => {
    if (hero.id !== 'spiderman') return;
    const canvas = spideyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw web grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Spider-Sense Radial Danger Waves & Threat Reticles
      if (spiderSenseActive) {
        const cx = canvas.width / 2;
        const cy = canvas.height - 20;

        // Radiating wavy danger arcs
        for (let r = 1; r <= 4; r++) {
          const radius = ((frame * 3 + r * 50) % 200) + 20;
          const alpha = Math.max(0, 1 - radius / 220);

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.strokeStyle =
            r % 2 === 0
              ? `rgba(250, 204, 21, ${alpha * 0.9})`
              : `rgba(239, 68, 68, ${alpha * 0.9})`;
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#FACC15';
          ctx.shadowBlur = 10;
          ctx.setLineDash([8, 6]);
          ctx.stroke();
          ctx.restore();
        }

        // Tactical Threat Target Reticles
        const targets = [
          { x: 120, y: 70 },
          { x: 360, y: 85 },
          { x: 240, y: 50 },
        ];
        targets.forEach((t, i) => {
          const pulse = Math.sin(frame * 0.1 + i) * 3;
          ctx.save();
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#EF4444';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 14 + pulse, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#FACC15';
          ctx.font = '9px monospace';
          ctx.fillText('⚠ THREAT', t.x - 22, t.y - 18);
          ctx.restore();
        });
      }

      // Draw webs
      for (let i = websRef.current.length - 1; i >= 0; i--) {
        const w = websRef.current[i];
        w.alpha -= 0.015;

        ctx.strokeStyle = `rgba(255, 255, 255, ${w.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#00B4D8';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        ctx.fillStyle = `rgba(0, 180, 216, ${w.alpha})`;
        ctx.beginPath();
        ctx.arc(w.x2, w.y2, 3, 0, Math.PI * 2);
        ctx.fill();

        if (w.alpha <= 0) {
          websRef.current.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id, spiderSenseActive]);

  const handleSpideyCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (webFluidReserve <= 0) {
      soundEngine.playHudClick();
      return;
    }
    const canvas = spideyCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    soundEngine.playWebShoot();
    setWebFluidReserve((r) => Math.max(0, r - 5));

    websRef.current.push({
      x1: canvas.width / 2,
      y1: canvas.height,
      x2: x,
      y2: y,
      alpha: 1,
    });
  };

  const handleWebBurst = () => {
    if (webFluidReserve <= 0) {
      soundEngine.playHudClick();
      return;
    }
    const canvas = spideyCanvasRef.current;
    if (!canvas) return;

    soundEngine.playWebShoot();
    setWebFluidReserve((r) => Math.max(0, r - 15));

    const count = 5;
    for (let i = 0; i < count; i++) {
      const spreadX = (canvas.width / (count + 1)) * (i + 1);
      websRef.current.push({
        x1: canvas.width / 2,
        y1: canvas.height,
        x2: spreadX + (Math.random() - 0.5) * 40,
        y2: Math.random() * 80 + 35,
        alpha: 1.0,
      });
    }
  };

  // --- CAPTAIN AMERICA SHIELD CANVAS LOOP ---
  useEffect(() => {
    if (hero.id !== 'captainamerica') return;
    const canvas = capCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const s = shieldRef.current;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update shield physics
      if (isRecallingRef.current) {
        const dockX = canvas.width / 2;
        const dockY = canvas.height - 36;
        const dx = dockX - s.x;
        const dy = dockY - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 18) {
          s.x = dockX;
          s.y = dockY;
          s.vx = 0;
          s.vy = 0;
          s.spinning = false;
          isRecallingRef.current = false;
        } else {
          s.vx = (dx / dist) * 22;
          s.vy = (dy / dist) * 22;
          s.x += s.vx;
          s.y += s.vy;
          s.angle += 0.35;
        }
      } else if (s.spinning) {
        s.x += s.vx;
        s.y += s.vy;
        s.angle += 0.25;

        // Bounce off walls
        const r = 24;
        let bounced = false;
        let bounceX = s.x;
        let bounceY = s.y;

        if (s.x - r < 0) {
          s.x = r;
          s.vx = -s.vx * 0.96;
          bounced = true;
          bounceX = 0;
        } else if (s.x + r > canvas.width) {
          s.x = canvas.width - r;
          s.vx = -s.vx * 0.96;
          bounced = true;
          bounceX = canvas.width;
        }
        if (s.y - r < 0) {
          s.y = r;
          s.vy = -s.vy * 0.96;
          bounced = true;
          bounceY = 0;
        } else if (s.y + r > canvas.height) {
          s.y = canvas.height - r;
          s.vy = -s.vy * 0.96;
          bounced = true;
          bounceY = canvas.height;
        }

        if (bounced) {
          soundEngine.playShieldClang();
          // Wall sparks
          for (let k = 0; k < 12; k++) {
            const spd = Math.random() * 6 + 2;
            const ang = Math.random() * Math.PI * 2;
            capSparksRef.current.push({
              x: bounceX,
              y: bounceY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              alpha: 1.0,
              color: Math.random() > 0.5 ? '#FFFFFF' : '#38BDF8',
            });
          }
          capShockwavesRef.current.push({
            x: bounceX,
            y: bounceY,
            radius: 4,
            maxRadius: 28,
            alpha: 0.8,
          });
        }

        s.vx *= 0.992;
        s.vy *= 0.992;
        if (Math.abs(s.vx) < 0.25 && Math.abs(s.vy) < 0.25) {
          s.spinning = false;
        }
      }

      // Render Cap Shockwaves
      for (let sw = capShockwavesRef.current.length - 1; sw >= 0; sw--) {
        const ring = capShockwavesRef.current[sw];
        ring.radius += 2.5;
        ring.alpha -= 0.04;
        ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, ring.alpha)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        if (ring.alpha <= 0) {
          capShockwavesRef.current.splice(sw, 1);
        }
      }

      // Render Cap Sparks
      for (let sp = capSparksRef.current.length - 1; sp >= 0; sp--) {
        const p = capSparksRef.current[sp];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.04;
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.5, p.y - p.vy * 1.5);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        if (p.alpha <= 0) {
          capSparksRef.current.splice(sp, 1);
        }
      }

      // Render Vibranium Shield Disc
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      // Outer Red Ring
      ctx.fillStyle = '#E23636';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      // White Ring
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      // Inner Red Ring
      ctx.fillStyle = '#E23636';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();

      // Blue Center Disc
      ctx.fillStyle = '#0055A5';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Center Silver Star
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, 0.5);

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id]);

  const handleThrowShield = (targetX?: number, targetY?: number) => {
    soundEngine.playShieldThrow();
    isRecallingRef.current = false;
    const s = shieldRef.current;
    if (targetX !== undefined && targetY !== undefined) {
      const dx = targetX - s.x;
      const dy = targetY - s.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      s.vx = (dx / dist) * 22;
      s.vy = (dy / dist) * 22;
    } else {
      s.vx = (Math.random() - 0.5) * 24;
      s.vy = -(Math.random() * 14 + 10);
    }
    s.spinning = true;
  };

  const handleMagneticRecall = () => {
    isRecallingRef.current = true;
    soundEngine.playMagneticRecall();
  };

  const handleShieldSlam = () => {
    isRecallingRef.current = false;
    soundEngine.playShieldSlam();
    const canvas = capCanvasRef.current;
    const s = shieldRef.current;
    if (canvas) {
      s.x = canvas.width / 2;
      s.y = canvas.height / 2;
      s.vx = (Math.random() - 0.5) * 26;
      s.vy = (Math.random() - 0.5) * 26;
      s.spinning = true;
      capShockwavesRef.current.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: 10,
        maxRadius: 220,
        alpha: 1.0,
      });
    }
  };

  const handleCapCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = capCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const targetX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const targetY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    handleThrowShield(targetX, targetY);
  };

  // --- THOR LIGHTNING & BIFROST CANVAS LOOP ---
  useEffect(() => {
    if (hero.id !== 'thor') return;
    const canvas = thorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render Bifrost Beams
      for (let b = bifrostBeamsRef.current.length - 1; b >= 0; b--) {
        const beam = bifrostBeamsRef.current[b];
        beam.alpha -= 0.015;

        // Prismatic multi-color gradients
        const grad = ctx.createLinearGradient(beam.x - beam.width / 2, 0, beam.x + beam.width / 2, 0);
        grad.addColorStop(0, `rgba(236, 72, 153, ${beam.alpha * 0.7})`);
        grad.addColorStop(0.25, `rgba(168, 85, 247, ${beam.alpha * 0.9})`);
        grad.addColorStop(0.5, `rgba(59, 130, 246, ${beam.alpha})`);
        grad.addColorStop(0.75, `rgba(6, 182, 212, ${beam.alpha * 0.9})`);
        grad.addColorStop(1, `rgba(234, 179, 8, ${beam.alpha * 0.7})`);

        ctx.fillStyle = grad;
        ctx.fillRect(beam.x - beam.width / 2, 0, beam.width, canvas.height);

        // Core white-hot pillar
        ctx.fillStyle = `rgba(255, 255, 255, ${beam.alpha * 0.8})`;
        ctx.fillRect(beam.x - 8, 0, 16, canvas.height);

        if (beam.alpha <= 0) {
          bifrostBeamsRef.current.splice(b, 1);
        }
      }

      // Render Lightning Bolts
      for (let i = lightningBoltsRef.current.length - 1; i >= 0; i--) {
        const bolt = lightningBoltsRef.current[i];
        bolt.alpha -= 0.04;

        ctx.strokeStyle = `rgba(56, 189, 248, ${bolt.alpha})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 18;

        ctx.beginPath();
        bolt.branches.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        if (bolt.alpha <= 0) {
          lightningBoltsRef.current.splice(i, 1);
        }
      }

      // Render Thor Sparks
      for (let sp = thorSparksRef.current.length - 1; sp >= 0; sp--) {
        const p = thorSparksRef.current[sp];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.alpha -= 0.035;

        ctx.strokeStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.5, p.y - p.vy * 1.5);
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        if (p.alpha <= 0) {
          thorSparksRef.current.splice(sp, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id]);

  const handleSummonLightning = (e?: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = thorCanvasRef.current;
    if (!canvas) return;

    soundEngine.playThunderClap();
    setThorVoltage((v) => +(v + (Math.random() * 2 + 1)).toFixed(2));

    let targetX = canvas.width / 2 + (Math.random() - 0.5) * 80;
    let targetY = canvas.height - 30;

    if (e) {
      const rect = canvas.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      targetY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    }

    const startX = targetX + (Math.random() - 0.5) * 80;
    const startY = 0;
    const steps = 14;
    const branches = [{ x: startX, y: startY }];

    for (let i = 1; i <= steps; i++) {
      const prog = i / steps;
      const curX = startX + (targetX - startX) * prog + (Math.random() - 0.5) * 40;
      const curY = startY + (targetY - startY) * prog;
      branches.push({ x: curX, y: curY });
    }

    lightningBoltsRef.current.push({ branches, alpha: 1.0 });

    // Sparks at strike ground
    for (let k = 0; k < 18; k++) {
      const spd = Math.random() * 7 + 3;
      const ang = Math.random() * Math.PI * 2;
      thorSparksRef.current.push({
        x: targetX,
        y: targetY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3,
        alpha: 1.0,
        color: Math.random() > 0.4 ? '#38BDF8' : '#FDE047',
      });
    }
  };

  const handleOpenBifrost = () => {
    soundEngine.playBifrostBeam();
    setBifrostActive(true);
    setThorVoltage((v) => +(v + 10.0).toFixed(2));
    const canvas = thorCanvasRef.current;
    if (canvas) {
      bifrostBeamsRef.current.push({
        x: canvas.width / 2,
        width: 75,
        alpha: 1.0,
      });
    }
    setTimeout(() => setBifrostActive(false), 1800);
  };

  const handleStormbreakerCyclone = () => {
    soundEngine.playMjolnirSpin();
    setThorVoltage((v) => +(v + 5.5).toFixed(2));
    const canvas = thorCanvasRef.current;
    if (!canvas) return;

    [0.2, 0.4, 0.6, 0.8].forEach((ratio) => {
      const targetX = canvas.width * ratio + (Math.random() - 0.5) * 30;
      const targetY = canvas.height - 20;
      const startX = targetX + (Math.random() - 0.5) * 60;
      const steps = 12;
      const branches = [{ x: startX, y: 0 }];
      for (let i = 1; i <= steps; i++) {
        const prog = i / steps;
        branches.push({
          x: startX + (targetX - startX) * prog + (Math.random() - 0.5) * 35,
          y: targetY * prog,
        });
      }
      lightningBoltsRef.current.push({ branches, alpha: 1.0 });
    });
  };

  // --- WOLVERINE CANVAS RENDER LOOP ---
  useEffect(() => {
    if (hero.id !== 'wolverine') return;
    const canvas = wolvCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Titanium ballistic plate background
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle industrial carbon/rivet grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Target reticle
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.lineWidth = 1;
      ctx.strokeRect(canvas.width / 2 - 80, canvas.height / 2 - 50, 160, 100);
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, canvas.height / 2 - 60);
      ctx.lineTo(canvas.width / 2, canvas.height / 2 + 60);
      ctx.moveTo(canvas.width / 2 - 90, canvas.height / 2);
      ctx.lineTo(canvas.width / 2 + 90, canvas.height / 2);
      ctx.stroke();

      // 2. Render Adamantium Slashes
      for (let i = slashesRef.current.length - 1; i >= 0; i--) {
        const s = slashesRef.current[i];
        s.alpha -= 0.005;
        s.heat = Math.max(0, s.heat - 0.015);

        // Vector calculations for 3 parallel claw lacerations
        const dx = s.x2 - s.x1;
        const dy = s.y2 - s.y1;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        // Render 3 parallel claw lacerations (-1, 0, 1)
        [-1, 0, 1].forEach((multiplier) => {
          const offX = nx * s.spacing * multiplier;
          const offY = ny * s.spacing * multiplier;

          const startX = s.x1 + offX;
          const startY = s.y1 + offY;
          const endX = s.x2 + offX;
          const endY = s.y2 + offY;
          const ctrlX = s.cx + offX;
          const ctrlY = s.cy + offY;

          // Outer fiery molten glow
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.strokeStyle =
            s.heat > 0.4
              ? `rgba(239, 68, 68, ${s.alpha * 0.45})`
              : `rgba(90, 90, 100, ${s.alpha * 0.25})`;
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.shadowColor = s.heat > 0.4 ? '#EF4444' : '#52525B';
          ctx.shadowBlur = s.heat > 0.4 ? 14 : 3;
          ctx.stroke();

          // Mid molten channel
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.strokeStyle =
            s.heat > 0.5
              ? `rgba(250, 204, 21, ${s.alpha * 0.85})`
              : s.heat > 0.2
              ? `rgba(220, 38, 38, ${s.alpha * 0.65})`
              : `rgba(45, 45, 50, ${s.alpha * 0.5})`;
          ctx.lineWidth = 4;
          ctx.stroke();

          // Core hot adamantium cut
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.strokeStyle =
            s.heat > 0.6
              ? `rgba(255, 255, 255, ${s.alpha})`
              : s.heat > 0.3
              ? `rgba(254, 240, 138, ${s.alpha * 0.9})`
              : `rgba(212, 212, 216, ${s.alpha * 0.7})`;
          ctx.lineWidth = 1.8;
          ctx.shadowBlur = 0;
          ctx.stroke();
        });

        if (s.alpha <= 0) {
          slashesRef.current.splice(i, 1);
        }
      }

      // 3. Render Sparks Particle Simulation
      for (let j = wolvSparksRef.current.length - 1; j >= 0; j--) {
        const sp = wolvSparksRef.current[j];
        sp.life += 1;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.22; // Gravity
        sp.vx *= 0.96; // Drag
        sp.vy *= 0.96;
        sp.alpha = 1 - sp.life / sp.maxLife;

        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.lineWidth = sp.size;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 2, sp.y - sp.vy * 2);
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        if (sp.life >= sp.maxLife) {
          wolvSparksRef.current.splice(j, 1);
        }
      }

      // 4. Render Floating Comic Badges
      for (let b = comicBadgesRef.current.length - 1; b >= 0; b--) {
        const badge = comicBadgesRef.current[b];
        badge.x += badge.vx;
        badge.y += badge.vy;
        badge.alpha -= 0.025;
        badge.scale = Math.max(0.8, badge.scale - 0.01);

        ctx.save();
        ctx.translate(badge.x, badge.y);
        ctx.rotate((badge.rotation * Math.PI) / 180);
        ctx.scale(badge.scale, badge.scale);
        ctx.globalAlpha = Math.max(0, badge.alpha);

        ctx.font = '900 24px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Outer stroke
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 5;
        ctx.strokeText(badge.text, 0, 0);

        // Fill
        ctx.fillStyle = badge.color;
        ctx.fillText(badge.text, 0, 0);

        ctx.restore();

        if (badge.alpha <= 0) {
          comicBadgesRef.current.splice(b, 1);
        }
      }

      // 5. Screen Flash Impact
      if (screenFlashRef.current > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${screenFlashRef.current})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        screenFlashRef.current = Math.max(0, screenFlashRef.current - 0.05);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id]);

  // Wolverine Rage Auto-decay
  useEffect(() => {
    if (hero.id !== 'wolverine') return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      if (now - lastSlashTimeRef.current > 3200) {
        setRageLevel((prev) => {
          if (prev <= 15) return 15;
          return Math.max(15, prev - 4);
        });
        setComboCount((c) => (c > 0 ? Math.max(0, c - 1) : 0));
      }
    }, 450);

    return () => clearInterval(interval);
  }, [hero.id]);

  // --- WOLVERINE CLAW TOGGLE & SLASH TRIGGERS ---
  const handleToggleClaws = () => {
    const nextState = !clawsDrawn;
    setClawsDrawn(nextState);
    if (nextState) {
      soundEngine.playClawSnikt();
      setRageLevel((r) => Math.min(100, r + 35));
    } else {
      soundEngine.playWhoosh(1.5);
    }
  };

  const triggerSlashStrike = (
    customStart?: { x: number; y: number },
    customEnd?: { x: number; y: number }
  ) => {
    const canvas = wolvCanvasRef.current;
    if (!canvas) return;

    // Automatically unsheathe if concealed
    if (!clawsDrawn) {
      setClawsDrawn(true);
      soundEngine.playClawSnikt();
    }

    const isOverdrive = rageLevel >= 90;
    const nextCombo = comboCount + 1;
    setComboCount(nextCombo);
    setRageLevel((r) => Math.min(100, r + (isOverdrive ? 20 : 15)));
    lastSlashTimeRef.current = Date.now();

    // Container recoil shake
    setIsCardShaking(true);
    setTimeout(() => setIsCardShaking(false), 160);

    // Audio & flash
    soundEngine.playBerserkerSlash(isOverdrive);
    screenFlashRef.current = isOverdrive ? 0.35 : 0.2;

    const w = canvas.width;
    const h = canvas.height;

    const spawnSingleSlash = (x1: number, y1: number, x2: number, y2: number, isX = false) => {
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const curveAmount = (Math.random() - 0.5) * 45;

      slashesRef.current.push({
        id: Date.now() + Math.random(),
        x1,
        y1,
        x2,
        y2,
        cx: midX + (-dy / len) * curveAmount,
        cy: midY + (dx / len) * curveAmount,
        alpha: 1.0,
        heat: 1.0,
        spacing: 16,
        isXSlash: isX,
      });

      // Spawn Sparks
      const sparkCount = isX ? 45 : 30;
      for (let s = 0; s < sparkCount; s++) {
        const t = Math.random();
        const px = x1 + dx * t + (Math.random() - 0.5) * 16;
        const py = y1 + dy * t + (Math.random() - 0.5) * 16;
        const spd = Math.random() * 9 + 4;
        const ang = Math.random() * Math.PI * 2;
        wolvSparksRef.current.push({
          x: px,
          y: py,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3,
          size: Math.random() * 2.5 + 1.2,
          alpha: 1.0,
          life: 0,
          maxLife: Math.floor(Math.random() * 20 + 15),
          color: Math.random() > 0.4 ? '#FDE047' : '#EF4444',
        });
      }
    };

    if (customStart && customEnd) {
      spawnSingleSlash(customStart.x, customStart.y, customEnd.x, customEnd.y);
      if (isOverdrive) {
        const midX = (customStart.x + customEnd.x) / 2;
        const midY = (customStart.y + customEnd.y) / 2;
        const dx = customEnd.x - customStart.x;
        const dy = customEnd.y - customStart.y;
        spawnSingleSlash(midX - dy / 2, midY + dx / 2, midX + dy / 2, midY - dx / 2, true);
      }
    } else {
      alternateSlashRef.current = !alternateSlashRef.current;
      const margin = 40;
      if (isOverdrive) {
        spawnSingleSlash(margin, margin, w - margin, h - margin, true);
        spawnSingleSlash(w - margin, margin, margin, h - margin, true);
      } else if (alternateSlashRef.current) {
        spawnSingleSlash(w - margin, margin, margin, h - margin);
      } else {
        spawnSingleSlash(margin, margin, w - margin, h - margin);
      }
    }

    // Comic Badges
    const badgeText = isOverdrive
      ? ['BERSERKER X-CUT!', 'ADAMANTIUM TEAR!', 'MAXIMUM RAGE!'][Math.floor(Math.random() * 3)]
      : nextCombo >= 3
      ? `COMBO x${nextCombo}!`
      : ['SNIKT!', 'SHRRRK!', 'SLASH!', 'RIIIP!'][Math.floor(Math.random() * 4)];

    comicBadgesRef.current.push({
      id: Date.now() + Math.random(),
      text: badgeText,
      x: customEnd ? customEnd.x : w / 2,
      y: customEnd ? customEnd.y : h / 2,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -(Math.random() * 2 + 1.5),
      scale: 1.3,
      alpha: 1.0,
      color: isOverdrive ? '#EF4444' : nextCombo >= 3 ? '#FACC15' : '#FFFFFF',
      rotation: (Math.random() - 0.5) * 20,
    });
  };

  const handleWolvCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = wolvCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    isDraggingWolvRef.current = true;
    lastDragPosRef.current = { x, y };
  };

  const handleWolvCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingWolvRef.current || !lastDragPosRef.current) return;
    const canvas = wolvCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const dx = x - lastDragPosRef.current.x;
    const dy = y - lastDragPosRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 35) {
      triggerSlashStrike(lastDragPosRef.current, { x, y });
      lastDragPosRef.current = { x, y };
    }
  };

  const handleWolvCanvasMouseUp = () => {
    isDraggingWolvRef.current = false;
    lastDragPosRef.current = null;
  };

  const handleWolvCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = wolvCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const angle = ((Math.random() * 60 + 30) * Math.PI) / 180;
    const len = 90;
    const x1 = cx - Math.cos(angle) * len;
    const y1 = cy - Math.sin(angle) * len;
    const x2 = cx + Math.cos(angle) * len;
    const y2 = cy + Math.sin(angle) * len;
    triggerSlashStrike({ x: x1, y: y1 }, { x: x2, y: y2 });
  };

  const handleHealingFactor = () => {
    soundEngine.playWhoosh(1.2);
    slashesRef.current.forEach((s) => {
      s.alpha = 0.2;
      s.heat = 0;
    });
    setRageLevel(15);
    setComboCount(0);
    const canvas = wolvCanvasRef.current;
    if (canvas) {
      for (let i = 0; i < 40; i++) {
        wolvSparksRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 2,
          vy: -(Math.random() * 3 + 1),
          size: Math.random() * 2 + 1,
          alpha: 1.0,
          life: 0,
          maxLife: 35,
          color: '#2DD4BF',
        });
      }
      comicBadgesRef.current.push({
        id: Date.now(),
        text: 'HEALING FACTOR ACTIVE',
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: 0,
        vy: -1,
        scale: 1.1,
        alpha: 1.0,
        color: '#2DD4BF',
        rotation: 0,
      });
    }
  };

  return (
    <section className="relative w-full py-20 px-6 md:px-12 bg-black border-t border-white/10 text-white overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono uppercase tracking-widest text-zinc-400 mb-2">
              <Sliders className="w-3.5 h-3.5" style={{ color: hero.primaryColor }} />
              <span>{hero.alias} // TACTICAL LAB &amp; WEAPONS BENCH</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
              {hero.signatureSystems.systemName}
            </h2>
            <p className="text-zinc-400 text-sm md:text-base max-w-2xl mt-2 leading-relaxed">
              {hero.signatureSystems.systemDescription}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-500 uppercase">SUIT LINEAGE:</span>
            <div className="flex flex-wrap gap-1.5">
              {hero.suits.slice(0, 2).map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 1. IRON MAN INTERACTIVE WORKBENCH */}
        {hero.id === 'ironman' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/80 border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Tri-Beam Chest Arc Reactor (2.84 GW)
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide">
                Unibeam Particle Lance Capacitor
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Click and hold to spin up the repulsor core capacitors, or fire rapid palm repulsors and instant Unibeam discharges!
              </p>

              <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-75"
                  style={{
                    width: `${arcCharge}%`,
                    backgroundColor: arcCharge >= 70 ? '#00F0FF' : '#E62429',
                    boxShadow: arcCharge >= 70 ? '0 0 15px #00F0FF' : 'none',
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">CAPACITOR CHARGE:</span>
                <span className="font-bold text-cyan-400">{arcCharge}% GIGAWATTS</span>
              </div>

              {/* Iron Man Tactical Controls */}
              <div className="flex flex-col gap-3">
                <button
                  onMouseDown={handleStartArcCharge}
                  onMouseUp={handleReleaseArcCharge}
                  onMouseLeave={handleReleaseArcCharge}
                  onTouchStart={handleStartArcCharge}
                  onTouchEnd={handleReleaseArcCharge}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-mono text-xs sm:text-sm font-bold tracking-widest uppercase transition active:scale-95 shadow-xl select-none flex items-center justify-center gap-2"
                >
                  <Zap
                    className={`w-4 h-4 ${
                      isChargingArc ? 'text-yellow-300 animate-spin' : 'text-cyan-300'
                    }`}
                  />
                  <span>
                    {isChargingArc
                      ? `CHARGING (${arcCharge}%) ... RELEASE TO FIRE!`
                      : 'HOLD TO CHARGE UNIBEAM'}
                  </span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleInstantRepulsor}
                    className="flex-1 py-3 px-4 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 hover:border-cyan-400 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>REPULSOR BLAST</span>
                  </button>
                  <button
                    onClick={handleInstantUnibeam}
                    className="flex-1 py-3 px-4 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 hover:border-red-400 text-xs font-mono font-bold uppercase tracking-wider text-red-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>MAX UNIBEAM</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Arc Reactor Visualizer Pod */}
            <div
              onClick={handleInstantRepulsor}
              title="Click Arc Reactor to fire Repulsor Pulse"
              className="relative h-64 bg-black/80 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer group"
            >
              {unibeamFired && (
                <div className="absolute inset-0 bg-cyan-400/40 animate-ping pointer-events-none" />
              )}
              {repulsorPulse && (
                <div className="absolute inset-0 bg-cyan-300/20 animate-pulse pointer-events-none" />
              )}
              {/* Outer Reactor Ring */}
              <div
                className={`w-36 h-36 rounded-full border-4 border-dashed border-cyan-400/40 group-hover:border-cyan-300 flex items-center justify-center transition-all duration-700 ${
                  isChargingArc ? 'animate-spin scale-110' : ''
                }`}
              >
                {/* Inner Core */}
                <div
                  className="w-24 h-24 rounded-full border-2 border-cyan-300 flex items-center justify-center shadow-[0_0_40px_#00F0FF] transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: `rgba(0, 240, 255, ${0.2 + arcCharge * 0.008})`,
                  }}
                >
                  <span className="text-xs font-mono font-black text-white">
                    {arcCharge > 0 ? `${arcCharge}%` : 'STARK'}
                  </span>
                </div>
              </div>
              <div className="absolute bottom-3 text-[9px] font-mono text-zinc-500 uppercase tracking-widest pointer-events-none">
                CLICK POD FOR REPULSOR PULSE
              </div>
            </div>
          </div>
        )}

        {/* 2. SPIDER-MAN INTERACTIVE WORKBENCH */}
        {hero.id === 'spiderman' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/80 border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-[#00B4D8] flex items-center gap-2">
                <Crosshair className="w-4 h-4" />
                Twin Pneumatic Web-Shooter Test Bench
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide">
                155,400 PSI Polymer Fluid Ballistics
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Click the canvas to shoot web anchors, fire rapid web-burst nets, or trigger Spider-Sense radar to detect incoming threats.
              </p>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">CARTRIDGE CAPACITY:</span>
                <span className="font-bold text-[#00B4D8]">{webFluidReserve}% FLUID</span>
              </div>

              {/* Spider-Man Action Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    soundEngine.playSpiderSense();
                    setSpiderSenseActive(true);
                    setTimeout(() => setSpiderSenseActive(false), 2000);
                  }}
                  className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl font-mono text-xs font-bold uppercase transition flex items-center justify-center gap-2 border ${
                    spiderSenseActive
                      ? 'bg-red-600 text-white border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.6)] animate-pulse'
                      : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Activity
                    className={`w-3.5 h-3.5 ${
                      spiderSenseActive ? 'text-yellow-300 animate-spin' : 'text-yellow-400'
                    }`}
                  />
                  <span>{spiderSenseActive ? 'RADAR ACTIVE!' : 'SPIDER-SENSE'}</span>
                </button>

                <button
                  onClick={handleWebBurst}
                  className="py-3 px-4 rounded-xl bg-cyan-950/50 hover:bg-cyan-900/70 border border-cyan-500/40 hover:border-cyan-400 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>WEB-BURST (THWIP!)</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playHudClick();
                    setWebFluidReserve(100);
                  }}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono transition"
                  title="Reload Cartridges"
                >
                  <RotateCcw className="w-4 h-4 text-cyan-400" />
                </button>
              </div>
            </div>

            {/* Spidey Interactive Web Canvas */}
            <div className="relative h-64 bg-black/90 rounded-2xl border border-white/10 overflow-hidden cursor-crosshair">
              <canvas
                ref={spideyCanvasRef}
                width={480}
                height={256}
                onClick={handleSpideyCanvasClick}
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span>CLICK CANVAS TO FIRE WEB ANCHOR</span>
              </div>
              {webFluidReserve <= 0 && (
                <div className="absolute inset-0 bg-red-950/70 backdrop-blur-sm flex items-center justify-center text-xs font-mono font-bold text-red-400 uppercase tracking-widest border border-red-500 pointer-events-none">
                  CARTRIDGE EMPTY // CLICK RELOAD
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. CAPTAIN AMERICA INTERACTIVE WORKBENCH */}
        {hero.id === 'captainamerica' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/80 border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-[#0055A5] flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" />
                Wakandan Vibranium Kinetic Damping
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide">
                Kinetic Ricochet &amp; Gauntlet Bench
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Throw the 12-lb Vibranium disc, recall it via Stark magnetic gauntlet, or slam it into the deck for a massive kinetic shockwave.
              </p>

              {/* Cap Action Controls */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handleThrowShield()}
                  className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs sm:text-sm font-bold tracking-widest uppercase transition active:scale-95 shadow-xl flex items-center justify-center gap-2 border border-blue-400/40"
                >
                  <Shield className="w-4 h-4" />
                  <span>THROW VIBRANIUM SHIELD</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleMagneticRecall}
                    className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold uppercase tracking-wider text-blue-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                    <span>MAGNETIC RECALL</span>
                  </button>
                  <button
                    onClick={handleShieldSlam}
                    className="flex-1 py-3 px-4 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 hover:border-red-400 text-xs font-mono font-bold uppercase tracking-wider text-red-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Flame className="w-3.5 h-3.5 text-red-400" />
                    <span>SHIELD SLAM</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Cap Shield Physics Arena */}
            <div className="relative h-64 bg-black/90 rounded-2xl border border-white/10 overflow-hidden cursor-crosshair">
              <canvas
                ref={capCanvasRef}
                width={480}
                height={256}
                onClick={handleCapCanvasClick}
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                <span>CLICK CHAMBER TO AIM &amp; THROW SHIELD</span>
              </div>
            </div>
          </div>
        )}

        {/* 4. THOR INTERACTIVE WORKBENCH */}
        {hero.id === 'thor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/80 border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-sky-400 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                Stormbreaker &amp; Mjolnir Bifrost Catalyst
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide">
                Stellar Lightning Storm Harness
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Channel stellar thunderbolts from the heavens, open the cosmic Bifrost portal, or summon an Asgardian tempest cyclone.
              </p>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">POTENTIAL DIFFERENCE:</span>
                <span className="font-bold text-sky-400">{thorVoltage} GIGAVOLTS</span>
              </div>

              {/* Thor Action Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => handleSummonLightning()}
                  className="flex-1 min-w-[160px] py-4 rounded-2xl bg-gradient-to-r from-sky-600 via-cyan-500 to-sky-600 hover:from-sky-500 hover:to-cyan-400 text-white font-mono text-xs font-bold tracking-widest uppercase transition active:scale-95 shadow-xl flex items-center justify-center gap-2 border border-sky-300/40"
                >
                  <Zap className="w-4 h-4 text-yellow-300" />
                  <span>SUMMON LIGHTNING</span>
                </button>

                <button
                  onClick={handleOpenBifrost}
                  className={`py-4 px-4 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-2 border ${
                    bifrostActive
                      ? 'bg-purple-600 text-white border-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.7)] animate-pulse'
                      : 'bg-purple-950/50 hover:bg-purple-900/70 border-purple-500/40 text-purple-300 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>BIFROST PORTAL</span>
                </button>

                <button
                  onClick={handleStormbreakerCyclone}
                  className="py-4 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold uppercase tracking-wider text-sky-300 hover:text-white transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <Flame className="w-4 h-4 text-yellow-400" />
                  <span>CYCLONE</span>
                </button>
              </div>
            </div>

            {/* Thor Lightning & Bifrost Canvas */}
            <div className="relative h-64 bg-black/90 rounded-2xl border border-white/10 overflow-hidden cursor-crosshair">
              <canvas
                ref={thorCanvasRef}
                width={480}
                height={256}
                onClick={handleSummonLightning}
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                <span>CLICK TEMPEST ARENA TO STRIKE</span>
              </div>
            </div>
          </div>
        )}

        {/* 5. WOLVERINE INTERACTIVE WORKBENCH */}
        {hero.id === 'wolverine' && (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/90 border p-8 rounded-3xl shadow-2xl transition-all duration-150 ${
              isCardShaking ? 'translate-x-1 -translate-y-0.5 scale-[1.008]' : ''
            } ${
              rageLevel >= 100
                ? 'border-red-500/80 shadow-[0_0_35px_rgba(239,68,68,0.5)]'
                : 'border-white/10'
            }`}
          >
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-yellow-400 flex items-center gap-2">
                <Flame
                  className={`w-4 h-4 ${
                    rageLevel >= 100 ? 'text-red-500 animate-bounce' : 'text-yellow-500'
                  }`}
                />
                Weapon X Adamantium Extraction &amp; Senses
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide flex items-center justify-between">
                <span>Indestructible Adamantium Claws</span>
                {rageLevel >= 100 && (
                  <span className="text-xs px-2.5 py-1 bg-red-600/30 border border-red-500 text-red-300 font-mono rounded-full animate-pulse">
                    BERSERKER OVERDRIVE
                  </span>
                )}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Click <strong className="text-red-400">SLASH!</strong> or drag across the ballistic test plate to tear through titanium with razor-sharp Adamantium claws. Chain strikes to fill adrenaline and trigger <strong className="text-yellow-400">Berserker Rage Overdrive</strong>!
              </p>

              {/* Berserker Adrenaline Bar */}
              <div className="flex flex-col gap-2">
                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      rageLevel >= 100
                        ? 'bg-gradient-to-r from-red-600 via-yellow-400 to-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)] animate-pulse'
                        : 'bg-gradient-to-r from-yellow-500 to-red-600'
                    }`}
                    style={{ width: `${rageLevel}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500">ADRENALINE:</span>
                    <span
                      className={`font-black ${
                        rageLevel >= 100 ? 'text-yellow-300 animate-pulse' : 'text-red-400'
                      }`}
                    >
                      {rageLevel}% {rageLevel >= 100 ? 'MAXIMUM BERSERKER' : 'COMBAT SURGE'}
                    </span>
                  </div>
                  {comboCount > 0 && (
                    <span className="text-yellow-400 font-black animate-pulse">
                      COMBO x{comboCount}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleToggleClaws}
                  className={`flex-1 min-w-[160px] py-4 rounded-2xl font-mono text-xs font-bold tracking-widest uppercase transition active:scale-95 shadow-xl flex items-center justify-center gap-2 ${
                    clawsDrawn
                      ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] border border-red-400'
                      : 'bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 hover:border-white/20'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{clawsDrawn ? 'SHEATHE CLAWS' : 'UNSHEATHE CLAWS (SNIKT!)'}</span>
                </button>

                <button
                  onClick={() => triggerSlashStrike()}
                  className={`py-4 px-6 rounded-2xl font-mono font-black text-xs uppercase tracking-wider transition active:scale-95 shadow-xl flex items-center justify-center gap-2 ${
                    rageLevel >= 100
                      ? 'bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white border-2 border-yellow-300 shadow-[0_0_25px_rgba(239,68,68,0.8)] animate-pulse'
                      : 'bg-red-600/20 hover:bg-red-600/40 border border-red-500/60 text-red-300 hover:text-white hover:border-red-400'
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    {rageLevel >= 100
                      ? `X-SLASH! (${comboCount}x)`
                      : `SLASH! ${comboCount > 0 ? `(${comboCount}x)` : ''}`}
                  </span>
                </button>

                <button
                  onClick={handleHealingFactor}
                  title="Trigger Logan's mutant cellular regeneration to heal wounds and calm rage"
                  className="p-4 rounded-2xl bg-white/5 hover:bg-emerald-950/40 border border-white/10 hover:border-emerald-500/50 text-zinc-400 hover:text-emerald-400 transition active:scale-95 flex items-center justify-center"
                >
                  <HeartPulse className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Wolverine Claws & Ballistic Slash Arena Canvas */}
            <div className="relative h-72 md:h-80 bg-black rounded-2xl border border-white/15 overflow-hidden group select-none shadow-inner">
              <canvas
                ref={wolvCanvasRef}
                width={560}
                height={340}
                onMouseDown={handleWolvCanvasMouseDown}
                onMouseMove={handleWolvCanvasMouseMove}
                onMouseUp={handleWolvCanvasMouseUp}
                onClick={handleWolvCanvasClick}
                className="w-full h-full block cursor-crosshair"
              />

              {/* Telemetry Header Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-2 text-[10px] font-mono text-zinc-400 uppercase pointer-events-none bg-black/70 px-2.5 py-1 rounded-lg border border-white/10">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span>WEAPON-X BALLISTIC PLATE // DRAG TO SLICE</span>
              </div>

              {/* Claws Visualizer Dock in Corner */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2.5 bg-black/80 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 pointer-events-none">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`w-1.5 rounded-full bg-gradient-to-b from-white via-zinc-300 to-zinc-600 shadow-[0_0_8px_rgba(255,255,255,0.7)] transition-all duration-300 ${
                        clawsDrawn ? 'h-7' : 'h-2 opacity-30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase">
                  {clawsDrawn ? 'CLAWS EXTENDED' : 'CLAWS SHEATHED'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
