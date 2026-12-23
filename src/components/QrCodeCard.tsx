import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';

interface QrCodeCardProps {
  value: string;
  titleTh: string;
  titleEn: string;
  subtitle?: string;
  filename: string;
  size?: number;
  darkColor?: string;
  accentLabel?: string;
  openHref?: string;
  openLabel?: string;
}

export function QrCodeCard({
  value,
  titleTh,
  titleEn,
  subtitle,
  filename,
  size = 240,
  darkColor = '#2b2118',
  accentLabel,
  openHref,
  openLabel = 'Open',
}: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const isInternalHash = openHref?.startsWith('#');

  useEffect(() => {
    let active = true;
    const target = value && value.trim().length > 0 ? value.trim() : 'https://songkhla.example.com';
    QRCode.toDataURL(target, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size, darkColor]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col justify-between bg-[#fffdf8] border border-[#d9c5a6] rounded-xl p-5 transition-colors hover:border-[#145a52]">
      <div>
        {accentLabel && (
          <p className="text-xs font-semibold text-[#9c3d28] mb-2">{accentLabel}</p>
        )}
        <div className="aspect-square w-full max-w-[196px] mx-auto bg-white border border-[#eadbc3] rounded-lg p-2.5 flex items-center justify-center mb-4">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR code for ${titleEn}`}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-[#665340]">
              Generating QR...
            </div>
          )}
        </div>
        <h3 className="font-display text-lg font-semibold text-[#2b2118] leading-snug text-center">
          {titleEn}
        </h3>
        {titleTh && titleTh !== titleEn && (
          <p className="text-xs text-[#665340] text-center mt-0.5">{titleTh}</p>
        )}
        {subtitle && (
          <p className="text-xs text-[#a86e18] text-center mt-1 font-mono tabular-nums">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 mt-4 pt-3 border-t border-[#eadbc3]">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2b2118] bg-[#f3e8d6] rounded hover:bg-[#e2efec] hover:text-[#145a52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>PNG</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2b2118] bg-[#f3e8d6] rounded hover:bg-[#e2efec] hover:text-[#145a52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#145a52]" strokeWidth={2} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Copy</span>
            </>
          )}
        </button>
        <a
          href={openHref || value}
          {...(isInternalHash ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#145a52] rounded hover:bg-[#0e433d] transition-colors whitespace-nowrap shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>{openLabel}</span>
        </a>
      </div>
    </div>
  );
}
