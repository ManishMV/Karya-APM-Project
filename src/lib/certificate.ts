/**
 * "Download worker certificate": draws a simple certificate on a canvas and saves it as a PNG.
 * Made on the phone, nothing is uploaded. Marked as a prototype, with no Karya branding.
 */
export interface CertInfo {
  name: string;
  skill: string;
  lang: string;
  title: string;
  /** When it was earned (ms). Defaults to today. */
  date?: number;
}

/** Draws the certificate on a canvas (1400×990). */
function drawCertificate({ name, skill, lang, title, date }: CertInfo): HTMLCanvasElement | null {
  const W = 1400;
  const H = 990;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  if (!g) return null;
  const font = (size: number, weight = 400) => `${weight} ${size}px "Noto Sans Kannada", "Noto Sans", sans-serif`;

  g.fillStyle = '#F3FDFB';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#F2B233';
  g.lineWidth = 14;
  g.strokeRect(40, 40, W - 80, H - 80);
  g.strokeStyle = '#0A3A3B';
  g.lineWidth = 3;
  g.strokeRect(70, 70, W - 140, H - 140);

  // seal
  g.fillStyle = '#0A3A3B';
  g.beginPath();
  g.arc(W / 2, 250, 80, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#F2B233';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(W / 2 - 34, 252);
  g.lineTo(W / 2 - 8, 278);
  g.lineTo(W / 2 + 38, 226);
  g.stroke();

  g.textAlign = 'center';
  g.fillStyle = '#0A3A3B';
  g.font = font(64, 700);
  g.fillText(title, W / 2, 440);
  g.fillStyle = '#1B1F1E';
  g.font = font(56, 500);
  g.fillText(name, W / 2, 560);
  g.fillStyle = '#5C6563';
  g.font = font(40);
  g.fillText(skill, W / 2, 640);
  g.font = font(30);
  g.fillText(new Date(date || Date.now()).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 720);
  g.fillStyle = '#9AA5A3';
  g.font = font(22);
  g.fillText('Learn Hub · concept prototype', W / 2, H - 110);

  return c;
}

/** The certificate as an image, for viewing on the phone. */
export function certificateImage(info: CertInfo): string | null {
  return drawCertificate(info)?.toDataURL('image/png') ?? null;
}

export function downloadCertificate(info: CertInfo) {
  const c = drawCertificate(info);
  if (!c) return;
  c.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'worker-certificate.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
}
