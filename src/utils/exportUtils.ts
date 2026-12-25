import type { Celebration, Memory, Person, Reminder, UserProfile } from '../types';
import { buildIcsContent, getPersonFullName } from './countdown';

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportBackupJson(payload: {
  profile: UserProfile;
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
}) {
  const data = JSON.stringify(
    {
      app: 'memorAn',
      exportedAt: new Date().toISOString(),
      ...payload,
    },
    null,
    2
  );
  downloadTextFile(`memorAn-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, data, 'application/json');
}

export function exportPeopleCsv(people: Person[]) {
  const headers = ['Prénom', 'Nom', 'Jour', 'Mois', 'Année', 'Relation', 'Groupe', 'Téléphone', 'E-mail', 'Préférence', 'Notes'];
  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = people.map((p) =>
    [
      p.firstName,
      p.lastName,
      String(p.birthDay),
      String(p.birthMonth),
      p.birthYear ? String(p.birthYear) : '',
      p.relation,
      p.group,
      p.phone,
      p.email,
      p.commPreference,
      p.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );
  const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
  downloadTextFile(`memorAn-contacts-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportCalendarIcs(people: Person[]) {
  const ics = buildIcsContent(people);
  downloadTextFile(`memorAn-anniversaires-${new Date().getFullYear()}.ics`, ics, 'text/calendar;charset=utf-8');
}

export async function compressImageToDataUrl(file: File, maxSize = 360, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Image decoding failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function renderBirthdayCardToDataUrl(params: {
  personName: string;
  dateLabel: string;
  message: string;
  senderName: string;
  theme: 'midnight' | 'ivory' | 'gold';
}): string {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palettes = {
    midnight: { bg: '#101D2C', inner: '#152538', accent: '#D8B66C', text: '#F8F7F3', muted: '#9DA7B3' },
    ivory: { bg: '#F8F7F3', inner: '#FFFFFF', accent: '#B89347', text: '#101D2C', muted: '#69727D' },
    gold: { bg: '#2B2418', inner: '#362D1E', accent: '#E5C67E', text: '#FAF6EC', muted: '#C8B898' },
  };
  const pal = palettes[params.theme];

  // Outer background
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle double hairline frame
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, width - 144, height - 144);
  ctx.globalAlpha = 1;

  // Emblem mark (crescent + star)
  ctx.save();
  ctx.translate(width / 2, 220);
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0.25 * Math.PI, 1.75 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brand top label
  ctx.fillStyle = pal.accent;
  ctx.font = '500 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('memorAn', width / 2, 310);

  // Date label
  ctx.fillStyle = pal.muted;
  ctx.font = '400 24px system-ui, sans-serif';
  ctx.fillText(params.dateLabel, width / 2, 375);

  // Recipient heading
  ctx.fillStyle = pal.text;
  ctx.font = '600 68px Georgia, serif';
  ctx.fillText(params.personName, width / 2, 490);

  // Divider line
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, 540);
  ctx.lineTo(width / 2 + 90, 540);
  ctx.stroke();

  // Wrapped message text
  ctx.fillStyle = pal.text;
  ctx.font = 'italic 36px Georgia, serif';
  const maxTextWidth = width - 240;
  const paragraphs = params.message.split(/\n+/).filter(Boolean);
  let y = 635;
  const lineHeight = 56;

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let line = '';
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxTextWidth && line) {
        if (y < 1070) {
          ctx.fillText(line, width / 2, y);
        }
        line = word;
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line && y < 1070) {
      ctx.fillText(line, width / 2, y);
      y += lineHeight + 22;
    }
  }

  // Signature
  if (params.senderName.trim()) {
    ctx.fillStyle = pal.accent;
    ctx.font = '500 30px Georgia, serif';
    ctx.fillText(`Avec toute mon affection, ${params.senderName.trim()}`, width / 2, 1145);
  }

  // Footer slogan
  ctx.fillStyle = pal.muted;
  ctx.font = '400 20px system-ui, sans-serif';
  ctx.fillText('Les dates passent. Les souvenirs restent.', width / 2, 1215);

  return canvas.toDataURL('image/png');
}

export function getQuickWishShareUrl(channel: 'whatsapp' | 'sms' | 'email', message: string, person?: Person): string {
  const encoded = encodeURIComponent(message);
  if (channel === 'whatsapp') {
    const cleanPhone = person?.phone ? person.phone.replace(/[^\d]/g, '') : '';
    return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }
  if (channel === 'sms') {
    const cleanPhone = person?.phone ? person.phone.replace(/[^\d+]/g, '') : '';
    return cleanPhone ? `sms:${cleanPhone}?body=${encoded}` : `sms:?body=${encoded}`;
  }
  const subject = encodeURIComponent(person ? `Joyeux anniversaire ${getPersonFullName(person)}` : 'Une pensée pour toi');
  const email = person?.email ? encodeURIComponent(person.email) : '';
  return `mailto:${email}?subject=${subject}&body=${encoded}`;
}
