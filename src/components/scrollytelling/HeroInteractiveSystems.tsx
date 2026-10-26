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
  const chargeIntervalRef = useRef<number | null>(null);

  // 2. Spider-Man Web Lab
  const [webFluidReserve, setWebFluidReserve] = useState(100);
  const [spiderSenseActive, setSpiderSenseActive] = useState(false);
  const spideyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const websRef = useRef<{ x1: number; y1: number; x2: number; y2: number; alpha: number }[]>([]);

  // 3. Captain America Shield Simulator
  const capCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shieldRef = useRef({ x: 200, y: 150, vx: 0, vy: 0, spinning: false, angle: 0 });

  // 4. Thor Lightning Arena
  const thorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightningBoltsRef = useRef<{ branches: { x: number; y: number }[]; alpha: number }[]>([]);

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

  // --- IRON MAN CHARGE LOGIC ---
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
    setIsChargingArc(false);
    if (arcCharge >= 70) {
      soundEngine.playUnibeam();
      setUnibeamFired(true);
      setTimeout(() => setUnibeamFired(false), 800);
    } else {
      soundEngine.playRepulsor();
    }
    setArcCharge(0);
  };

  // --- SPIDER-MAN WEB CANVAS LOOP ---
  useEffect(() => {
    if (hero.id !== 'spiderman') return;
    const canvas = spideyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const render = () => {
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

        if (w.alpha <= 0) {
          websRef.current.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id]);

  const handleSpideyCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = spideyCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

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
      if (s.spinning) {
        s.x += s.vx;
        s.y += s.vy;
        s.angle += 0.25;

        // Bounce off walls
        const r = 24;
        let bounced = false;
        if (s.x - r < 0) {
          s.x = r;
          s.vx = -s.vx * 0.95;
          bounced = true;
        } else if (s.x + r > canvas.width) {
          s.x = canvas.width - r;
          s.vx = -s.vx * 0.95;
          bounced = true;
        }
        if (s.y - r < 0) {
          s.y = r;
          s.vy = -s.vy * 0.95;
          bounced = true;
        } else if (s.y + r > canvas.height) {
          s.y = canvas.height - r;
          s.vy = -s.vy * 0.95;
          bounced = true;
        }

        if (bounced) {
          soundEngine.playShieldClang();
        }

        // Friction slow down
        s.vx *= 0.99;
        s.vy *= 0.99;
        if (Math.abs(s.vx) < 0.2 && Math.abs(s.vy) < 0.2) {
          s.spinning = false;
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

  const handleThrowShield = () => {
    soundEngine.playShieldThrow();
    const s = shieldRef.current;
    s.vx = (Math.random() - 0.5) * 22;
    s.vy = -(Math.random() * 12 + 10);
    s.spinning = true;
  };

  // --- THOR LIGHTNING CANVAS LOOP ---
  useEffect(() => {
    if (hero.id !== 'thor') return;
    const canvas = thorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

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

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [hero.id]);

  const handleSummonLightning = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = thorCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const targetX = e.clientX - rect.left;
    const targetY = e.clientY - rect.top;

    soundEngine.playThunderClap();

    // Generate jagged lightning branch
    const startX = targetX + (Math.random() - 0.5) * 60;
    const startY = 0;
    const steps = 12;
    const branches = [{ x: startX, y: startY }];

    for (let i = 1; i <= steps; i++) {
      const prog = i / steps;
      const curX = startX + (targetX - startX) * prog + (Math.random() - 0.5) * 35;
      const curY = startY + (targetY - startY) * prog;
      branches.push({ x: curX, y: curY });
    }

    lightningBoltsRef.current.push({ branches, alpha: 1.0 });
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
                Click and hold the Arc Reactor to spin up the repulsor core capacitors. Release above 70% to unleash a full concentrated Unibeam plasma blast!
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

              <button
                onMouseDown={handleStartArcCharge}
                onMouseUp={handleReleaseArcCharge}
                onTouchStart={handleStartArcCharge}
                onTouchEnd={handleReleaseArcCharge}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-mono text-sm font-bold tracking-widest uppercase transition active:scale-95 shadow-xl select-none"
              >
                {isChargingArc ? `CHARGING (${arcCharge}%) ... RELEASE TO FIRE!` : 'HOLD TO CHARGE UNIBEAM'}
              </button>
            </div>

            {/* Arc Reactor Visualizer Pod */}
            <div className="relative h-64 bg-black/80 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden">
              {unibeamFired && (
                <div className="absolute inset-0 bg-cyan-400/30 animate-ping pointer-events-none" />
              )}
              {/* Outer Reactor Ring */}
              <div
                className={`w-36 h-36 rounded-full border-4 border-dashed border-cyan-400/40 flex items-center justify-center transition-transform duration-700 ${
                  isChargingArc ? 'animate-spin' : ''
                }`}
              >
                {/* Inner Core */}
                <div
                  className="w-24 h-24 rounded-full border-2 border-cyan-300 flex items-center justify-center shadow-[0_0_40px_#00F0FF]"
                  style={{
                    backgroundColor: `rgba(0, 240, 255, ${0.2 + arcCharge * 0.008})`,
                  }}
                >
                  <span className="text-xs font-mono font-black text-white">
                    {arcCharge > 0 ? `${arcCharge}%` : 'STARK'}
                  </span>
                </div>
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
                Click anywhere on the targeting canvas to fire high-tensile elastic web strands with authentic pneumatic sound synthesis.
              </p>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">CARTRIDGE CAPACITY:</span>
                <span className="font-bold text-[#00B4D8]">{webFluidReserve}% FLUID</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    soundEngine.playSpiderSense();
                    setSpiderSenseActive(true);
                    setTimeout(() => setSpiderSenseActive(false), 1500);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-2"
                >
                  <Activity className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{spiderSenseActive ? 'RADAR ACTIVE!' : 'TRIGGER SPIDER-SENSE'}</span>
                </button>
                <button
                  onClick={() => setWebFluidReserve(100)}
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
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none">
                CLICK TO FIRE WEB ANCHOR
              </div>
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
                Kinetic Ricochet Simulator
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Click the launch button to throw Captain America’s 12-lb Vibranium disc. Listen as it bounces off boundaries with zero kinetic deformation and harmonic ringing clangs!
              </p>

              <button
                onClick={handleThrowShield}
                className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-sm font-bold tracking-widest uppercase transition active:scale-95 shadow-xl flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                <span>THROW VIBRANIUM SHIELD</span>
              </button>
            </div>

            {/* Cap Shield Physics Arena */}
            <div className="relative h-64 bg-black/90 rounded-2xl border border-white/10 overflow-hidden">
              <canvas
                ref={capCanvasRef}
                width={480}
                height={256}
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none">
                VIBRANIUM KINETIC BOUNCE CHAMBER
              </div>
            </div>
          </div>
        )}

        {/* 4. THOR INTERACTIVE WORKBENCH */}
        {hero.id === 'thor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-zinc-950/80 border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-mono uppercase tracking-widest text-sky-400 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Stormbreaker Bifrost Catalyst
              </span>
              <h3 className="text-2xl font-bold uppercase tracking-wide">
                Stellar Lightning Storm Harness
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Click anywhere on the celestial tempest arena to channel stellar lightning strikes from the heavens through enchanted Nidavellir Uru metal!
              </p>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">POTENTIAL DIFFERENCE:</span>
                <span className="font-bold text-sky-400">1.21 BILLION VOLTS</span>
              </div>
            </div>

            {/* Thor Lightning Canvas */}
            <div className="relative h-64 bg-black/90 rounded-2xl border border-white/10 overflow-hidden cursor-pointer">
              <canvas
                ref={thorCanvasRef}
                width={480}
                height={256}
                onClick={handleSummonLightning}
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-zinc-500 uppercase pointer-events-none">
                CLICK TO SUMMON LIGHTNING STRIKE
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
