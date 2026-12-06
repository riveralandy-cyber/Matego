import { jsPDF } from 'jspdf';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { Question } from '../types';

export const MATECLIC_LOGO_PATH =
  '/assets/aistudio/Logo_Mateclic___19_Nov_2026__11.16_am_fde2aa63.png';

export interface PrintableQuizMeta {
  title: string;
  oaCode: string;
  gradeLabel: string;
  courseSection?: string;
  schoolName: string;
  rbd: string;
  commune: string;
  academicYear: number;
  teacherName: string;
  timeLimitMinutes?: number;
  code?: string;
}

interface RasterImage {
  dataUrl: string;
  bytes: Uint8Array;
  width: number;
  height: number;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_\-\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return cleaned || 'Evaluacion_MateClic';
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function loadLogoPng(): Promise<RasterImage | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Logo load failed'));
      img.src = MATECLIC_LOGO_PATH;
    });
    const canvas = document.createElement('canvas');
    const size = 256;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    const dataUrl = canvas.toDataURL('image/png');
    return {
      dataUrl,
      bytes: dataUrlToUint8Array(dataUrl),
      width: size,
      height: size,
    };
  } catch {
    return null;
  }
}

async function svgElementToPng(svg: SVGSVGElement, targetScale = 3): Promise<RasterImage | null> {
  try {
    const vb = svg.viewBox?.baseVal;
    const rect = svg.getBoundingClientRect();
    const baseW = vb && vb.width > 0 ? vb.width : rect.width > 0 ? rect.width : 300;
    const baseH = vb && vb.height > 0 ? vb.height : rect.height > 0 ? rect.height : 160;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(baseW));
    clone.setAttribute('height', String(baseH));
    if (!clone.getAttribute('viewBox')) {
      clone.setAttribute('viewBox', `0 0 ${baseW} ${baseH}`);
    }
    clone.setAttribute('style', 'font-family: Arial, Helvetica, sans-serif;');

    const serialized = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG image render failed'));
        img.src = url;
      });
      const outW = Math.round(baseW * targetScale);
      const outH = Math.round(baseH * targetScale);
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, 0, 0, outW, outH);
      const dataUrl = canvas.toDataURL('image/png');
      return {
        dataUrl,
        bytes: dataUrlToUint8Array(dataUrl),
        width: baseW,
        height: baseH,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

function buildFractionBarPng(numerator: number, denominator: number): RasterImage | null {
  const safeDen = Math.max(1, Math.min(20, denominator));
  const safeNum = Math.max(0, Math.min(safeDen, numerator));
  const w = 520;
  const h = 92;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const barX = 20;
  const barY = 12;
  const barW = 480;
  const barH = 48;
  const cellW = barW / safeDen;

  for (let i = 0; i < safeDen; i++) {
    ctx.fillStyle = i < safeNum ? '#0ea5e9' : '#f8fafc';
    ctx.fillRect(barX + i * cellW, barY, cellW, barH);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX + i * cellW, barY, cellW, barH);
  }

  ctx.fillStyle = '#475569';
  ctx.font = '600 16px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${safeDen} partes iguales, ${safeNum} sombreadas`, w / 2, 80);

  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, bytes: dataUrlToUint8Array(dataUrl), width: 260, height: 46 };
}

function buildGridMultPng(rows: number, cols: number): RasterImage | null {
  const r = Math.min(Math.max(1, rows), 8);
  const c = Math.min(Math.max(1, cols), 10);
  const gap = 26;
  const pad = 28;
  const w = c * gap + pad * 2;
  const h = r * gap + pad * 2 + 24;
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(8, 8, w - 16, r * gap + pad - 4);
  ctx.strokeRect(8, 8, w - 16, r * gap + pad - 4);

  for (let ri = 0; ri < r; ri++) {
    for (let ci = 0; ci < c; ci++) {
      const cx = pad + ci * gap + gap / 2 - 4;
      const cy = pad / 2 + 12 + ri * gap + gap / 2 - 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#6366f1';
      ctx.fill();
      ctx.strokeStyle = '#4338ca';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Arreglo de ${rows} filas por ${cols} columnas`, w / 2, h - 8);

  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, bytes: dataUrlToUint8Array(dataUrl), width: w, height: h };
}

async function collectVisualImages(
  previewRoot: HTMLElement | null,
  questions: Question[]
): Promise<Map<number, RasterImage[]>> {
  const map = new Map<number, RasterImage[]>();
  for (let idx = 0; idx < questions.length; idx++) {
    const q = questions[idx];
    if (!q.visualType || q.visualType === 'none') continue;

    if (q.visualType === 'fraction_bar' && q.visualData) {
      const img = buildFractionBarPng(
        Number(q.visualData.numerator ?? 1),
        Number(q.visualData.denominator ?? 4)
      );
      if (img) map.set(idx, [img]);
      continue;
    }

    if (q.visualType === 'grid_multiplication' && q.visualData) {
      const img = buildGridMultPng(
        Number(q.visualData.rows ?? 3),
        Number(q.visualData.cols ?? 4)
      );
      if (img) map.set(idx, [img]);
      continue;
    }

    if (previewRoot) {
      const container = previewRoot.querySelector(`[data-quiz-visual-idx="${idx}"]`);
      if (container) {
        const svgs = Array.from(container.querySelectorAll('svg'));
        if (svgs.length > 0) {
          const imgs: RasterImage[] = [];
          for (const svg of svgs) {
            const img = await svgElementToPng(svg, 3);
            if (img) imgs.push(img);
          }
          if (imgs.length > 0) {
            map.set(idx, imgs);
          }
        }
      }
    }
  }
  return map;
}

function getPieLegendLines(q: Question): string[] {
  if (q.visualType !== 'pie_chart' || !q.visualData) return [];
  const rawItems = q.visualData.items || q.visualData.slices || [];
  const displayMode = q.visualData.displayMode || 'percent';
  const suffix = displayMode === 'percent' ? '%' : displayMode === 'degrees' ? '°' : '';
  return rawItems.map((it: any) => `${it.label}: ${it.isUnknown ? `?${suffix}` : `${it.value}${suffix}`}`);
}

function getTableRepresentation(q: Question): {
  title?: string;
  headers: string[];
  rows: string[][];
  footerNote?: string;
  chipsLine?: string;
} | null {
  if (!q.visualData) return null;

  if (q.visualType === 'table_data') {
    return {
      title: q.visualData.title,
      headers: q.visualData.headers || [],
      rows: q.visualData.rows || [],
    };
  }

  if (q.visualType === 'stem_leaf') {
    const vd = q.visualData;
    const isDouble =
      vd.mode === 'double' ||
      (vd.rows || []).some((r: any) => Array.isArray(r.leftLeaves) || Array.isArray(r.rightLeaves));
    if (isDouble) {
      return {
        title: vd.title || 'Diagrama de Tallo y Hojas',
        headers: [
          `${vd.leftLabel ? `${vd.leftLabel} (${vd.leafHeader || 'Hojas'})` : vd.leafHeader || 'Hojas'}`,
          vd.stemHeader || 'Tallo',
          `${vd.rightLabel ? `${vd.rightLabel} (${vd.leafHeader || 'Hojas'})` : vd.leafHeader || 'Hojas'}`,
        ],
        rows: (vd.rows || []).map((r: any) => [
          (r.leftLeaves || []).length > 0 ? r.leftLeaves.join('  ') : '—',
          String(r.stem),
          (r.rightLeaves || []).length > 0 ? r.rightLeaves.join('  ') : '—',
        ]),
        footerNote: vd.keyLabel,
      };
    }
    return {
      title: vd.title || 'Diagrama de Tallo y Hojas',
      headers: [vd.stemHeader || 'Tallos', vd.leafHeader || 'Hojas'],
      rows: (vd.rows || []).map((r: any) => [
        String(r.stem),
        (r.leaves || []).length > 0 ? r.leaves.join('  ') : '—',
      ]),
      footerNote: vd.keyLabel,
    };
  }

  if (q.visualType === 'stem_leaf_builder') {
    const vd = q.visualData;
    const dataset: number[] = vd.dataset || [];
    return {
      title: vd.title || 'Diagrama de Tallo y Hojas',
      chipsLine: dataset.length > 0 ? `Datos: ${dataset.join('  ·  ')}` : undefined,
      headers: [vd.stemHeader || 'Tallos', vd.leafHeader || 'Hojas'],
      rows: (vd.rows || []).map((r: any) => [
        String(r.stem),
        r.locked ? (r.targetLeaves || []).join('  ') || '—' : '______________________________',
      ]),
      footerNote: vd.keyLabel,
    };
  }

  if (q.visualType === 'pictogram_builder') {
    const vd = q.visualData;
    const icon = vd.icon || '★';
    return {
      title: `${vd.title || 'Pictograma'} (Clave: ${icon} = ${vd.unitValue ?? 1} ${vd.unitLabel || 'elemento'})`,
      headers: ['Categoría', 'Representación en el pictograma'],
      rows: (vd.rows || []).map((r: any) => {
        const count = r.locked ? r.targetCount : r.initialCount || 0;
        const symbols = count > 0 ? Array(count).fill(icon).join(' ') : '';
        return [
          r.label,
          r.locked
            ? `${symbols} (${count})`
            : symbols
              ? `${symbols}  __________________`
              : '_________________________________',
        ];
      }),
    };
  }

  return null;
}

// =========================================================================
// EXPORT TO PDF (jsPDF)
// =========================================================================
export async function exportQuizToPdf(
  meta: PrintableQuizMeta,
  questions: Question[],
  includeAnswerKey: boolean,
  previewRoot: HTMLElement | null
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 15;

  const [logo, visualImages] = await Promise.all([
    loadLogoPng(),
    collectVisualImages(previewRoot, questions),
  ]);

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // --- OFFICIAL MEMBRETE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('REPÚBLICA DE CHILE · MINISTERIO DE EDUCACIÓN', margin, y);

  if (logo) {
    doc.addImage(logo.dataUrl, 'PNG', pageW - margin - 18, y - 3, 18, 18);
  }

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  const schoolTitle =
    meta.schoolName && meta.schoolName !== 'Mi Establecimiento'
      ? meta.schoolName.toUpperCase()
      : 'ESTABLECIMIENTO EDUCACIONAL';
  const schoolLines = doc.splitTextToSize(schoolTitle, contentW - 22);
  doc.text(schoolLines, margin, y);
  y += schoolLines.length * 5.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const rbdDisplay = meta.rbd && meta.rbd !== '-' ? meta.rbd : '-';
  const communeDisplay = meta.commune && meta.commune !== 'Chile' ? meta.commune : 'Chile';
  doc.text(
    `RBD: ${rbdDisplay}   ·   Comuna / Territorio: ${communeDisplay}   ·   Año Escolar: ${meta.academicYear}`,
    margin,
    y
  );
  y += 5;

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  // Exam Title & MateClic Subtitle
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(meta.title.toUpperCase(), contentW);
  doc.text(titleLines, pageW / 2, y, { align: 'center' });
  y += titleLines.length * 5.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const subtitleParts = [
    'MateClic Escolar · Currículum Nacional MINEDUC',
    meta.gradeLabel,
    meta.oaCode,
    meta.timeLimitMinutes && meta.timeLimitMinutes > 0
      ? `Tiempo sugerido: ${meta.timeLimitMinutes} min`
      : null,
  ].filter(Boolean);
  doc.text(subtitleParts.join('   ·   '), pageW / 2, y, { align: 'center' });
  y += 5;

  // Student Info Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentW, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Nombre del Estudiante: ____________________________________________', margin + 3, y + 6.5);
  doc.text(
    `Curso: ${meta.courseSection || meta.gradeLabel}`,
    margin + contentW * 0.68,
    y + 6.5
  );
  doc.text('Fecha: ____ / ____ / ________', margin + 3, y + 13.5);
  doc.text(`Docente: Prof. ${meta.teacherName || 'Docente'}`, margin + 62, y + 13.5);
  doc.text(`Puntaje: ____ / ${questions.length}    Nota: ______`, margin + contentW * 0.64, y + 13.5);
  y += 23;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Instrucciones: Lee atentamente cada pregunta, realiza tus cálculos y marca la alternativa correcta o escribe tu respuesta.',
    margin,
    y
  );
  y += 7;

  // --- QUESTIONS ---
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const promptLines = doc.splitTextToSize(`${i + 1}. ${q.prompt}`, contentW - 4);
    const estHeight = 14 + promptLines.length * 4.5 + (q.visualType !== 'none' ? 42 : 0) + 18;
    ensureSpace(Math.min(estHeight, 95));

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(promptLines, margin, y);
    y += promptLines.length * 4.6 + 1.5;

    if (q.context) {
      doc.setFont('courier', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(67, 56, 202);
      const ctxLines = doc.splitTextToSize(q.context, contentW - 12);
      const boxH = ctxLines.length * 5 + 4;
      ensureSpace(boxH + 4);
      doc.setDrawColor(199, 210, 254);
      doc.setFillColor(238, 242, 255);
      doc.roundedRect(margin + 4, y, contentW - 8, boxH, 1.5, 1.5, 'FD');
      doc.text(ctxLines, pageW / 2, y + 4.5, { align: 'center' });
      y += boxH + 3;
    }

    // Visual Diagram
    const imgs = visualImages.get(i);
    if (imgs && imgs.length > 0) {
      if (q.visualType === 'dot_plot' && q.visualData?.title) {
        ensureSpace(7);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        const keyStr = q.visualData.keyLabel ? `  (${q.visualData.keyLabel})` : '';
        doc.text(`${q.visualData.title}${keyStr}`, pageW / 2, y + 2, { align: 'center' });
        y += 5;
      } else if (
        (q.visualType === 'bar_chart' ||
          q.visualType === 'double_bar_chart' ||
          q.visualType === 'line_chart' ||
          q.visualType === 'pie_chart') &&
        q.visualData?.title
      ) {
        ensureSpace(6);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text(String(q.visualData.title), pageW / 2, y + 2, { align: 'center' });
        y += 5;
      }

      for (const img of imgs) {
        const maxDrawW =
          q.visualType === 'pie_chart'
            ? 46
            : q.visualType === 'clock' || q.visualType === 'fraction_circle'
              ? 44
              : q.visualType === 'angle_figure'
                ? 76
                : 96;
        const ratio = img.height / Math.max(1, img.width);
        let drawW = maxDrawW;
        let drawH = drawW * ratio;
        if (drawH > 54) {
          drawH = 54;
          drawW = drawH / ratio;
        }
        ensureSpace(drawH + 4);
        doc.addImage(img.dataUrl, 'PNG', (pageW - drawW) / 2, y, drawW, drawH);
        y += drawH + 3;
      }

      const pieLines = getPieLegendLines(q);
      if (pieLines.length > 0) {
        ensureSpace(6);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        const legendWrapped = doc.splitTextToSize(pieLines.join('   ·   '), contentW - 10);
        doc.text(legendWrapped, pageW / 2, y, { align: 'center' });
        y += legendWrapped.length * 4 + 2;
      }
    } else {
      const tableRep = getTableRepresentation(q);
      if (tableRep) {
        if (tableRep.title) {
          ensureSpace(6);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          doc.text(tableRep.title, pageW / 2, y + 2, { align: 'center' });
          y += 5;
        }
        if (tableRep.chipsLine) {
          ensureSpace(7);
          doc.setFont('courier', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(30, 41, 59);
          const chipLines = doc.splitTextToSize(tableRep.chipsLine, contentW - 12);
          doc.text(chipLines, pageW / 2, y + 2, { align: 'center' });
          y += chipLines.length * 4.2 + 2;
        }
        const colCount = Math.max(1, tableRep.headers.length);
        const tblW = Math.min(contentW - 12, colCount * 42);
        const startX = (pageW - tblW) / 2;
        const colW = tblW / colCount;
        const rowH = 6.5;
        const totalRows = 1 + tableRep.rows.length;
        ensureSpace(totalRows * rowH + 6);

        // Header row
        doc.setFillColor(241, 245, 249);
        doc.setDrawColor(148, 163, 184);
        doc.rect(startX, y, tblW, rowH, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        tableRep.headers.forEach((h, cIdx) => {
          if (cIdx > 0) doc.line(startX + cIdx * colW, y, startX + cIdx * colW, y + rowH);
          doc.text(String(h).slice(0, 26), startX + cIdx * colW + colW / 2, y + 4.4, {
            align: 'center',
          });
        });
        y += rowH;

        // Data rows
        doc.setFont('helvetica', 'normal');
        tableRep.rows.forEach(row => {
          doc.setFillColor(255, 255, 255);
          doc.rect(startX, y, tblW, rowH, 'FD');
          row.forEach((cell, cIdx) => {
            if (cIdx > 0) doc.line(startX + cIdx * colW, y, startX + cIdx * colW, y + rowH);
            doc.text(String(cell).slice(0, 32), startX + cIdx * colW + colW / 2, y + 4.4, {
              align: 'center',
            });
          });
          y += rowH;
        });
        y += 2;
        if (tableRep.footerNote) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          doc.text(tableRep.footerNote, pageW / 2, y + 2, { align: 'center' });
          y += 4.5;
        }
      }
    }

    // Answer choices or blank answer line
    if (q.questionType === 'multiple_choice' && q.options && q.options.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      const colW = (contentW - 10) / 2;
      for (let oIdx = 0; oIdx < q.options.length; oIdx += 2) {
        const leftOpt = `${String.fromCharCode(65 + oIdx)}) ${q.options[oIdx]}`;
        const rightOpt =
          oIdx + 1 < q.options.length
            ? `${String.fromCharCode(66 + oIdx)}) ${q.options[oIdx + 1]}`
            : '';
        const leftLines = doc.splitTextToSize(leftOpt, colW);
        const rightLines = rightOpt ? doc.splitTextToSize(rightOpt, colW) : [];
        const linesCount = Math.max(leftLines.length, rightLines.length);
        ensureSpace(linesCount * 4.5 + 2);
        doc.text(leftLines, margin + 5, y);
        if (rightOpt) {
          doc.text(rightLines, margin + 8 + colW, y);
        }
        y += linesCount * 4.5 + 1;
      }
    } else if (q.questionType === 'numeric') {
      ensureSpace(8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text('Respuesta: _______________________________', margin + 5, y + 1);
      y += 6;
    }

    y += 4;
  }

  // --- OPTIONAL ANSWER KEY PAGE ---
  if (includeAnswerKey) {
    doc.addPage();
    y = 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('PAUTA DE CORRECCIÓN DOCENTE', pageW / 2, y, { align: 'center' });
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${meta.title} · ${meta.oaCode} · ${meta.gradeLabel}`, pageW / 2, y, {
      align: 'center',
    });
    y += 7;

    questions.forEach((q, idx) => {
      const optLetter =
        q.questionType === 'multiple_choice' && q.options
          ? q.options.findIndex(o => o === q.correctAnswer)
          : -1;
      const ansLabel =
        optLetter >= 0
          ? `${String.fromCharCode(65 + optLetter)}) ${q.correctAnswer}`
          : q.correctAnswer;
      const expLines = doc.splitTextToSize(
        `${idx + 1}. Respuesta: ${ansLabel}${q.explanation ? ` — ${q.explanation}` : ''}`,
        contentW
      );
      ensureSpace(expLines.length * 4.2 + 3);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(expLines, margin, y);
      y += expLines.length * 4.2 + 2;
    });
  }

  doc.save(`${sanitizeFileName(meta.title)}.pdf`);
}

// =========================================================================
// EXPORT TO WORD (.docx)
// =========================================================================
export async function exportQuizToWord(
  meta: PrintableQuizMeta,
  questions: Question[],
  includeAnswerKey: boolean,
  previewRoot: HTMLElement | null
): Promise<void> {
  const [logo, visualImages] = await Promise.all([
    loadLogoPng(),
    collectVisualImages(previewRoot, questions),
  ]);

  const schoolTitle =
    meta.schoolName && meta.schoolName !== 'Mi Establecimiento'
      ? meta.schoolName.toUpperCase()
      : 'ESTABLECIMIENTO EDUCACIONAL';
  const rbdDisplay = meta.rbd && meta.rbd !== '-' ? meta.rbd : '-';
  const communeDisplay = meta.commune && meta.commune !== 'Chile' ? meta.commune : 'Chile';

  const children: (Paragraph | Table)[] = [];

  // --- OFFICIAL MEMBRETE HEADER TABLE ---
  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const bottomBorder = { style: BorderStyle.SINGLE, size: 12, color: '0F172A' };
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 84, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, left: noBorder, right: noBorder, bottom: bottomBorder },
            children: [
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: 'REPÚBLICA DE CHILE · MINISTERIO DE EDUCACIÓN',
                    bold: true,
                    size: 16,
                    color: '64748B',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: schoolTitle,
                    bold: true,
                    size: 28,
                    color: '0F172A',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 120 },
                children: [
                  new TextRun({
                    text: `RBD: ${rbdDisplay}   ·   Comuna / Territorio: ${communeDisplay}   ·   Año Escolar: ${meta.academicYear}`,
                    size: 18,
                    color: '475569',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: noBorder, left: noBorder, right: noBorder, bottom: bottomBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { after: 100 },
                children: logo
                  ? [
                      new ImageRun({
                        type: 'png',
                        data: logo.bytes,
                        transformation: { width: 56, height: 56 },
                      }),
                    ]
                  : [
                      new TextRun({
                        text: 'MateClic',
                        bold: true,
                        size: 22,
                        color: '4F46E5',
                      }),
                    ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
  children.push(headerTable);

  // Title & Subtitle
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 60 },
      children: [
        new TextRun({
          text: meta.title.toUpperCase(),
          bold: true,
          size: 26,
          color: '0F172A',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [
        new TextRun({
          text: [
            'MateClic Escolar · Currículum Nacional MINEDUC',
            meta.gradeLabel,
            meta.oaCode,
            meta.timeLimitMinutes && meta.timeLimitMinutes > 0
              ? `Tiempo sugerido: ${meta.timeLimitMinutes} min`
              : null,
          ]
            .filter(Boolean)
            .join('   ·   '),
          size: 18,
          color: '64748B',
          font: 'Calibri',
        }),
      ],
    })
  );

  // Student Identification Box
  const lightBorder = { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' };
  const studentBox = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 62, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            borders: { top: lightBorder, bottom: lightBorder, left: lightBorder, right: lightBorder },
            children: [
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: 'Nombre del Estudiante: _______________________________',
                    bold: true,
                    size: 19,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 38, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            borders: { top: lightBorder, bottom: lightBorder, left: lightBorder, right: lightBorder },
            children: [
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: `Curso: ${meta.courseSection || meta.gradeLabel}`,
                    bold: true,
                    size: 19,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 62, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            borders: { top: lightBorder, bottom: lightBorder, left: lightBorder, right: lightBorder },
            children: [
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: `Fecha: ____ / ____ / ________    Docente: Prof. ${meta.teacherName || 'Docente'}`,
                    size: 18,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 38, type: WidthType.PERCENTAGE },
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            borders: { top: lightBorder, bottom: lightBorder, left: lightBorder, right: lightBorder },
            children: [
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: `Puntaje: ____ / ${questions.length}    Nota: ______`,
                    bold: true,
                    size: 18,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
  children.push(studentBox);

  children.push(
    new Paragraph({
      spacing: { before: 140, after: 180 },
      children: [
        new TextRun({
          text: 'Instrucciones: Lee atentamente cada pregunta, realiza tus cálculos y marca la alternativa correcta o escribe tu respuesta.',
          italics: true,
          size: 18,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    })
  );

  // --- QUESTIONS ---
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];

    children.push(
      new Paragraph({
        spacing: { before: 140, after: 80 },
        keepNext: true,
        children: [
          new TextRun({
            text: `${i + 1}. ${q.prompt}`,
            bold: true,
            size: 21,
            color: '0F172A',
            font: 'Calibri',
          }),
        ],
      })
    );

    if (q.context) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 40, after: 80 },
          children: [
            new TextRun({
              text: q.context,
              bold: true,
              size: 22,
              color: '4338CA',
              font: 'Consolas',
            }),
          ],
        })
      );
    }

    const imgs = visualImages.get(i);
    if (imgs && imgs.length > 0) {
      if (q.visualType === 'dot_plot' && q.visualData?.title) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: `${q.visualData.title}${q.visualData.keyLabel ? `  (${q.visualData.keyLabel})` : ''}`,
                bold: true,
                size: 18,
                color: '334155',
              }),
            ],
          })
        );
      } else if (
        (q.visualType === 'bar_chart' ||
          q.visualType === 'double_bar_chart' ||
          q.visualType === 'line_chart' ||
          q.visualType === 'pie_chart') &&
        q.visualData?.title
      ) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: String(q.visualData.title),
                bold: true,
                size: 18,
                color: '334155',
              }),
            ],
          })
        );
      }

      for (const img of imgs) {
        const targetW =
          q.visualType === 'pie_chart'
            ? 150
            : q.visualType === 'clock' || q.visualType === 'fraction_circle'
              ? 150
              : q.visualType === 'angle_figure'
                ? 270
                : 340;
        const targetH = Math.round((targetW * img.height) / Math.max(1, img.width));
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 80 },
            children: [
              new ImageRun({
                type: 'png',
                data: img.bytes,
                transformation: { width: targetW, height: targetH },
              }),
            ],
          })
        );
      }

      const pieLines = getPieLegendLines(q);
      if (pieLines.length > 0) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: pieLines.join('   ·   '),
                size: 18,
                color: '334155',
              }),
            ],
          })
        );
      }
    } else {
      const tableRep = getTableRepresentation(q);
      if (tableRep) {
        if (tableRep.title) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 40 },
              children: [new TextRun({ text: tableRep.title, bold: true, size: 18, color: '334155' })],
            })
          );
        }
        if (tableRep.chipsLine) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [new TextRun({ text: tableRep.chipsLine, bold: true, size: 18, color: '1E293B' })],
            })
          );
        }
        const cellBorder = { style: BorderStyle.SINGLE, size: 6, color: '94A3B8' };
        const wordTable = new Table({
          width: { size: 80, type: WidthType.PERCENTAGE },
          alignment: AlignmentType.CENTER,
          rows: [
            new TableRow({
              children: tableRep.headers.map(
                h =>
                  new TableCell({
                    shading: { fill: 'F1F5F9', type: ShadingType.CLEAR },
                    borders: { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 40, after: 40 },
                        children: [new TextRun({ text: String(h), bold: true, size: 18 })],
                      }),
                    ],
                  })
              ),
            }),
            ...tableRep.rows.map(
              r =>
                new TableRow({
                  children: r.map(
                    cell =>
                      new TableCell({
                        borders: { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 40, after: 40 },
                            children: [new TextRun({ text: String(cell), size: 18 })],
                          }),
                        ],
                      })
                  ),
                })
            ),
          ],
        });
        children.push(wordTable);
        if (tableRep.footerNote) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 40, after: 60 },
              children: [
                new TextRun({ text: tableRep.footerNote, italics: true, size: 16, color: '64748B' }),
              ],
            })
          );
        }
      }
    }

    if (q.questionType === 'multiple_choice' && q.options && q.options.length > 0) {
      q.options.forEach((opt, oIdx) => {
        children.push(
          new Paragraph({
            indent: { left: 360 },
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: `${String.fromCharCode(65 + oIdx)})  `,
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
              new TextRun({
                text: opt,
                size: 20,
                font: 'Calibri',
              }),
            ],
          })
        );
      });
    } else if (q.questionType === 'numeric') {
      children.push(
        new Paragraph({
          indent: { left: 360 },
          spacing: { before: 60, after: 100 },
          children: [
            new TextRun({
              text: 'Respuesta: __________________________________',
              size: 20,
              color: '475569',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  }

  // --- OPTIONAL ANSWER KEY PAGE ---
  if (includeAnswerKey) {
    children.push(
      new Paragraph({
        children: [new PageBreak()],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: 'PAUTA DE CORRECCIÓN DOCENTE',
            bold: true,
            size: 24,
            color: '0F172A',
            font: 'Calibri',
          }),
        ],
      })
    );

    const keyBorder = { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' };
    const keyTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: ['N°', 'Respuesta Correcta', 'Explicación Pedagógica'].map(h => (
            new TableCell({
              shading: { fill: 'F1F5F9', type: ShadingType.CLEAR },
              borders: { top: keyBorder, bottom: keyBorder, left: keyBorder, right: keyBorder },
              children: [
                new Paragraph({
                  spacing: { before: 40, after: 40 },
                  children: [new TextRun({ text: h, bold: true, size: 18 })],
                }),
              ],
            })
          )),
        }),
        ...questions.map((q, idx) => {
          const optIdx =
            q.questionType === 'multiple_choice' && q.options
              ? q.options.findIndex(o => o === q.correctAnswer)
              : -1;
          const ansText =
            optIdx >= 0
              ? `${String.fromCharCode(65 + optIdx)}) ${q.correctAnswer}`
              : q.correctAnswer;
          return new TableRow({
            children: [
              new TableCell({
                width: { size: 8, type: WidthType.PERCENTAGE },
                borders: { top: keyBorder, bottom: keyBorder, left: keyBorder, right: keyBorder },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ text: String(idx + 1), bold: true, size: 18 })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 28, type: WidthType.PERCENTAGE },
                borders: { top: keyBorder, bottom: keyBorder, left: keyBorder, right: keyBorder },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: ansText, bold: true, size: 18, color: '047857' })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 64, type: WidthType.PERCENTAGE },
                borders: { top: keyBorder, bottom: keyBorder, left: keyBorder, right: keyBorder },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: q.explanation || '', size: 17, color: '334155' })],
                  }),
                ],
              }),
            ],
          });
        }),
      ],
    });
    children.push(keyTable);
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  triggerBlobDownload(blob, `${sanitizeFileName(meta.title)}.docx`);
}
