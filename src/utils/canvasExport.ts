import QRCode from 'qrcode';
import {
  ATTRACTIONS,
  ProjectSettings,
  Attraction,
  getEffectiveEvaluationUrl,
  getEffectiveWebsiteUrl,
  isValidGoogleFormUrl,
} from '../data/songkhlaData';
import { resolveCustomPhotoSync } from './customPhotos';

async function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = resolveCustomPhotoSync(src);
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawTileBand(ctx: CanvasRenderingContext2D, y: number, width: number) {
  const step = 32;
  for (let x = 0; x < width; x += step) {
    ctx.fillStyle = '#145A52';
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x + 16, y + 6);
    ctx.lineTo(x + 8, y + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#9C3D28';
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 6);
    ctx.lineTo(x + 24, y);
    ctx.lineTo(x + 32, y + 6);
    ctx.lineTo(x + 24, y + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#A86E18';
    ctx.beginPath();
    ctx.arc(x + 8, y + 6, 2, 0, Math.PI * 2);
    ctx.arc(x + 24, y + 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      linesDrawn++;
      if (linesDrawn >= maxLines - 1) {
        const remaining = [line, ...words.slice(i + 1)].join(' ');
        ctx.fillText(
          remaining.length > 85 ? remaining.slice(0, 82) + '…' : remaining,
          x,
          currentY
        );
        return currentY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export interface ExportSlideOptions {
  slideNumber: string;
  totalSlides: string;
  kicker: string;
  titleTh: string;
  titleEn: string;
  bodyTh: string;
  bodyEn: string;
  footerRight: string;
  imageSrc?: string;
  metaLine?: string;
  qrUrl?: string;
  qrCaption?: string;
}

export async function downloadSlideAsPng(
  options: ExportSlideOptions,
  filename: string
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm Southern Thai sandstone background
  ctx.fillStyle = '#FCF7EE';
  ctx.fillRect(0, 0, 1920, 1080);

  // Decorative woven tile strip
  drawTileBand(ctx, 0, 1920);
  ctx.fillStyle = '#145A52';
  ctx.fillRect(0, 12, 1920, 6);

  const hasRightVisual = Boolean(options.imageSrc || options.qrUrl);
  const leftWidth = hasRightVisual ? 860 : 1680;

  ctx.fillStyle = '#9C3D28';
  ctx.font = '600 22px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(options.kicker, 110, 130);

  ctx.strokeStyle = '#D9C5A6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 158);
  ctx.lineTo(110 + leftWidth, 158);
  ctx.stroke();

  // Primary English headline
  ctx.fillStyle = '#2B2118';
  ctx.font = '600 58px "Playfair Display", Georgia, serif';
  const afterTitleEn = wrapText(ctx, options.titleEn, 110, 250, leftWidth, 70, 3);

  // English body
  ctx.fillStyle = '#665340';
  ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
  const afterBodyEn = wrapText(ctx, options.bodyEn, 110, afterTitleEn + 48, leftWidth, 44, 7);

  if (options.metaLine) {
    ctx.strokeStyle = '#D9C5A6';
    ctx.beginPath();
    ctx.moveTo(110, Math.min(afterBodyEn + 34, 870));
    ctx.lineTo(110 + leftWidth, Math.min(afterBodyEn + 34, 870));
    ctx.stroke();

    ctx.fillStyle = '#A86E18';
    ctx.font = '500 22px "JetBrains Mono", "Noto Sans Thai", monospace';
    ctx.fillText(options.metaLine, 110, Math.min(afterBodyEn + 76, 912));
  }

  if (options.imageSrc) {
    const img = await loadImg(options.imageSrc);
    const frameX = 1040;
    const frameY = 120;
    const frameW = 770;
    const frameH = 770;

    ctx.save();
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 20);
    ctx.clip();

    if (img) {
      const scale = Math.max(frameW / img.width, frameH / img.height);
      const sw = frameW / scale;
      const sh = frameH / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, frameX, frameY, frameW, frameH);
    } else {
      ctx.fillStyle = '#E2EFEC';
      ctx.fillRect(frameX, frameY, frameW, frameH);
    }
    ctx.restore();

    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 20);
    ctx.strokeStyle = '#D9C5A6';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (options.qrUrl) {
    const qrDataUrl = await QRCode.toDataURL(options.qrUrl, {
      width: 520,
      margin: 2,
      color: { dark: '#145A52', light: '#FFFFFF' },
    });
    const qrImg = await loadImg(qrDataUrl);
    drawRoundedRect(ctx, 1140, 210, 560, 620, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9C5A6';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (qrImg) {
      ctx.drawImage(qrImg, 1200, 255, 440, 440);
    }
    ctx.fillStyle = '#2B2118';
    ctx.font = '500 24px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(options.qrCaption || 'Scan QR Code', 1420, 755);
    ctx.textAlign = 'left';
  }

  ctx.strokeStyle = '#D9C5A6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 965);
  ctx.lineTo(1810, 965);
  ctx.stroke();

  ctx.fillStyle = '#665340';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Songkhla for First Time Tourists', 110, 1018);

  ctx.textAlign = 'right';
  ctx.fillText(`${options.footerRight}  ·  ${options.slideNumber} / ${options.totalSlides}`, 1810, 1018);
  ctx.textAlign = 'left';

  triggerDownload(canvas.toDataURL('image/png'), filename);
}

export async function downloadQrPosterA4(settings: ProjectSettings): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1654;
  canvas.height = 2339;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const websiteUrl = getEffectiveWebsiteUrl(settings.websiteUrl);
  const evalUrl = getEffectiveEvaluationUrl(settings);
  const hasGoogleForm = isValidGoogleFormUrl(settings.googleFormUrl);

  ctx.fillStyle = '#FCF7EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header band in Peranakan jade
  ctx.fillStyle = '#145A52';
  ctx.fillRect(0, 0, canvas.width, 320);
  drawTileBand(ctx, 320, canvas.width);

  ctx.fillStyle = '#F5DFB3';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Southern Thailand Coastal Heritage Guide', 827, 94);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 66px "Playfair Display", Georgia, serif';
  ctx.fillText('Songkhla for First Time Tourists', 827, 178);

  ctx.fillStyle = '#E2EFEC';
  ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Scan to explore the website, Google Maps routes, and visitor survey', 827, 248);

  const primaryCards = [
    {
      x: 110,
      labelTop: '1. Project Website',
      labelEn: 'Visit Full Travel Guide',
      url: websiteUrl,
      sub: 'English guide with audio narration',
      color: '#145A52',
    },
    {
      x: 864,
      labelTop: hasGoogleForm ? '2. Google Form Survey' : '2. Visitor Survey',
      labelEn: 'Share Your Feedback',
      url: evalUrl,
      sub: hasGoogleForm ? 'External Google Form' : 'Online satisfaction survey',
      color: '#9C3D28',
    },
  ];

  for (const card of primaryCards) {
    drawRoundedRect(ctx, card.x, 395, 680, 610, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9C5A6';
    ctx.lineWidth = 3;
    ctx.stroke();

    const qrUrl = await QRCode.toDataURL(card.url, {
      width: 420,
      margin: 2,
      color: { dark: card.color, light: '#FFFFFF' },
    });
    const qrImg = await loadImg(qrUrl);
    if (qrImg) ctx.drawImage(qrImg, card.x + 140, 445, 400, 400);

    ctx.fillStyle = '#2B2118';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.labelTop, card.x + 340, 895);

    ctx.fillStyle = card.color;
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.labelEn, card.x + 340, 936);

    ctx.fillStyle = '#665340';
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.sub, card.x + 340, 974);
  }

  ctx.fillStyle = '#2B2118';
  ctx.font = '600 36px "Playfair Display", serif';
  ctx.fillText('Google Maps QR Codes · 5 Top Attractions', 827, 1085);

  ctx.fillStyle = '#665340';
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Scan any code with your phone camera for instant directions', 827, 1130);

  const positions = [
    { x: 110, y: 1185 },
    { x: 597, y: 1185 },
    { x: 1084, y: 1185 },
    { x: 354, y: 1660 },
    { x: 841, y: 1660 },
  ];

  for (let i = 0; i < ATTRACTIONS.length; i++) {
    const place: Attraction = ATTRACTIONS[i];
    const pos = positions[i];
    drawRoundedRect(ctx, pos.x, pos.y, 460, 440, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9C5A6';
    ctx.lineWidth = 2;
    ctx.stroke();

    const qrData = await QRCode.toDataURL(place.directionsUrl, {
      width: 280,
      margin: 1,
      color: { dark: '#2B2118', light: '#FFFFFF' },
    });
    const qrImg = await loadImg(qrData);
    if (qrImg) ctx.drawImage(qrImg, pos.x + 95, pos.y + 30, 270, 270);

    ctx.fillStyle = '#145A52';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Stop ${place.order}`, pos.x + 230, pos.y + 338);

    ctx.fillStyle = '#665340';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(place.nameEn, pos.x + 230, pos.y + 372);

    ctx.fillStyle = '#A86E18';
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillText(
      `${place.coordinates.lat.toFixed(4)}° N, ${place.coordinates.lng.toFixed(4)}° E`,
      pos.x + 230,
      pos.y + 408
    );
  }

  ctx.strokeStyle = '#D9C5A6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 2175);
  ctx.lineTo(1544, 2175);
  ctx.stroke();

  ctx.fillStyle = '#2B2118';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(settings.schoolNameEn, 827, 2228);

  ctx.fillStyle = '#665340';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Songkhla for First Time Tourists  ·  ${settings.academicYear}`, 827, 2272);

  triggerDownload(canvas.toDataURL('image/png'), 'songkhla-qr-poster-a4.png');
}
