import QRCode from 'qrcode';

export interface QrOptions {
  text: string;
  size: number;
  darkColor: string;
  lightColor: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
}

export const defaultOptions: QrOptions = {
  text: 'https://github.com/watermelontip',
  size: 300,
  darkColor: '#000000',
  lightColor: '#ffffff',
  errorCorrectionLevel: 'M',
  margin: 4,
};

export async function generateQrDataUrl(opts: QrOptions): Promise<string> {
  return QRCode.toDataURL(opts.text, {
    width: opts.size,
    margin: opts.margin,
    color: { dark: opts.darkColor, light: opts.lightColor },
    errorCorrectionLevel: opts.errorCorrectionLevel,
  });
}

export async function generateQrSvg(opts: QrOptions): Promise<string> {
  return QRCode.toString(opts.text, {
    type: 'svg',
    width: opts.size,
    margin: opts.margin,
    color: { dark: opts.darkColor, light: opts.lightColor },
    errorCorrectionLevel: opts.errorCorrectionLevel,
  });
}

export async function downloadQrPng(opts: QrOptions, filename: string = 'qrcode.png'): Promise<void> {
  const dataUrl = await generateQrDataUrl(opts);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export async function downloadQrSvg(opts: QrOptions, filename: string = 'qrcode.svg'): Promise<void> {
  const svg = await generateQrSvg(opts);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

export function getDataUrlSize(dataUrl: string): string {
  const bytes = Math.round((dataUrl.length - 'data:image/png;base64,'.length) * 3 / 4);
  if (bytes < 1024) return bytes + ' B';
  return (bytes / 1024).toFixed(1) + ' KB';
}