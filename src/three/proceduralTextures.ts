import * as THREE from 'three';

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark asphalt base
  ctx.fillStyle = '#2d3440';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt aggregate noise
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 35 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer shoulder lines (solid white)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(14, 0, 10, 512);
  ctx.fillRect(488, 0, 10, 512);

  // Subtle shoulder rumble strip
  ctx.fillStyle = '#94a3b8';
  for (let y = 0; y < 512; y += 32) {
    ctx.fillRect(4, y, 6, 16);
    ctx.fillRect(502, y, 6, 16);
  }

  // 3-lane road: 2 inner dashed divider lines (at 1/3 and 2/3 of 512)
  ctx.fillStyle = '#f8fafc';
  const lane1X = Math.round(512 / 3) - 4;
  const lane2X = Math.round((512 * 2) / 3) - 4;
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(lane1X, y, 8, 72);
    ctx.fillRect(lane2X, y, 8, 72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPoliceDecalTexture(
  text: string,
  bgHex: string,
  fgHex: string,
  stripeHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  // Top & bottom racing police stripes
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 14, 512, 14);
  ctx.fillRect(0, 164, 512, 14);

  // Bold POLISI lettering
  ctx.fillStyle = fgHex;
  ctx.font = '900 96px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMysteryBoxTexture(
  variant: 'blue' | 'gold',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  if (variant === 'blue') {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(1, '#0284c7');
  } else {
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(1, '#d97706');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp inner frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 220, 220);

  // Corner bolts
  ctx.fillStyle = '#ffffff';
  const corners = [
    [34, 34],
    [222, 34],
    [34, 222],
    [222, 222],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Big '?' mark with drop shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.font = '900 156px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 132, 138);

  ctx.fillStyle = '#ffffff';
  ctx.fillText('?', 126, 132);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 24, 128, 128, 126);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
