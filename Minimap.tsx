import { useEffect, useRef } from 'react';
import { DISTRICTS, HudSnapshot } from '../game/types';

interface MinimapProps {
  hud: HudSnapshot;
  size?: number;
}

export function Minimap({ hud, size = 144 }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const r = size / 2;
    const scale = 0.42; // world meters -> pixels

    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    // Dark map base
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, size, size);

    const toMap = (wx: number, wz: number) => ({
      x: r + (wx - hud.playerX) * scale,
      y: r + (wz - hud.playerZ) * scale,
    });

    // Roads grid
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5.5;
    [-160, -80, 0, 80, 160].forEach((coord) => {
      const vStart = toMap(coord, -250);
      const vEnd = toMap(coord, 250);
      ctx.beginPath();
      ctx.moveTo(vStart.x, vStart.y);
      ctx.lineTo(vEnd.x, vEnd.y);
      ctx.stroke();

      const hStart = toMap(-250, coord);
      const hEnd = toMap(250, coord);
      ctx.beginPath();
      ctx.moveTo(hStart.x, hStart.y);
      ctx.lineTo(hEnd.x, hEnd.y);
      ctx.stroke();
    });

    // District markers
    DISTRICTS.forEach((d) => {
      const pt = toMap(d.x, d.z);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Vehicles
    hud.vehicles.forEach((v) => {
      const pt = toMap(v.x, v.z);
      ctx.fillStyle = v.kind === 'scorpio_black' ? '#d4af37' : '#94a3b8';
      ctx.fillRect(pt.x - 2.5, pt.y - 2.5, 5, 5);
    });

    // Enemies
    hud.enemies.forEach((e) => {
      if (!e.alive) return;
      const pt = toMap(e.x, e.z);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active Mission Beacon
    if (hud.missionTarget) {
      const pt = toMap(hud.missionTarget.x, hud.missionTarget.z);
      // Clamp to minimap edge so direction is always visible
      const dx = pt.x - r;
      const dy = pt.y - r;
      const dist = Math.hypot(dx, dy);
      const maxDist = r - 9;
      const mx = dist > maxDist ? r + (dx / dist) * maxDist : pt.x;
      const my = dist > maxDist ? r + (dy / dist) * maxDist : pt.y;

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Player Arrow at Center
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(-hud.playerRotY + Math.PI);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Gold Radar Ring
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.stroke();
  }, [hud, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-full bg-[#0c1018] shadow-lg"
      aria-label="Garasiya City Minimap"
    />
  );
}
