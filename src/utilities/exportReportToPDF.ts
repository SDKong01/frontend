// Lightweight PDF exporter using jsPDF + autoTable loaded directly from packages
// Accepts EditorJS saved data and renders a simple document

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Plotly from 'plotly.js-dist-min';

type EditorBlock = {
  type: string;
  data: any;
};

export async function exportReportToPDF(blocks: EditorBlock[], fileName = 'report.pdf') {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  let cursorY = 60;

  const logoUrl = "/icons/logos/Kainam.png";

  const bottomMargin = 50; // space reserved for footer

  const ensurePageSpace = (needed: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (cursorY + needed > pageHeight - 40) {
      doc.addPage();
      cursorY = 60;
    }
  };

  const decodeHtml = (s: string) =>
    s
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');

  const addParagraph = (text: string) => {
    if (!text || !text.trim()) {
      cursorY += 8;
      return;
    }
    const clean = decodeHtml(text);
    const parts = clean.split(/(<\/?b>|<\/?i>|<\/?u>)/i);
    doc.setFontSize(11);
    doc.setTextColor(55, 65, 81);
    let x = marginX;
    let y = cursorY;
    let bold = false;
    let italic = false;
    let underline = false;
    const maxWidth = pageWidth - marginX * 2;

    const applyFont = () => {
      const style = (bold ? 'bold' : '') + (italic ? 'italic' : '');
      doc.setFont('helvetica', (style || 'normal') as any);
    };
    applyFont();

    parts.forEach(part => {
      if (part.toLowerCase() === '<b>') {
        bold = true;
        applyFont();
        return;
      }
      if (part.toLowerCase() === '</b>') {
        bold = false;
        applyFont();
        return;
      }
      if (part.toLowerCase() === '<i>') {
        italic = true;
        applyFont();
        return;
      }
      if (part.toLowerCase() === '</i>') {
        italic = false;
        applyFont();
        return;
      }
      if (part.toLowerCase() === '<u>' || part.toLowerCase() === '</u>') {
        underline = !underline;
        return;
      }
      const words = part.split(/\s+/);
      words.forEach((w, idx) => {
        const word = idx === words.length - 1 ? w : w + ' ';
        const wWidth = doc.getTextWidth(word);
        if (x + wWidth > marginX + maxWidth) {
          x = marginX;
          y += 14;
        }
        ensurePageSpace(20);
        if (underline) {
          doc.text(word, x, y);
          doc.setDrawColor(55, 65, 81);
          doc.setLineWidth(0.5);
          doc.line(x, y + 2, x + wWidth, y + 2);
        } else {
          doc.text(word, x, y);
        }
        x += wWidth;
      });
    });
    cursorY = y + 16;
  };

  const addSpacer = (h = 12) => {
    ensurePageSpace(h);
    cursorY += h;
  };

  const addHeader = (text: string, level: number = 2) => {
    if (!text?.trim()) return;

    const headerSizes: Record<number, number> = {
      1: 22,
      2: 18,
      3: 16,
      4: 14,
      5: 12,
      6: 11,
    };

    const headerMargins: Record<number, number> = {
      1: 18,
      2: 14,
      3: 12,
      4: 10,
      5: 8,
      6: 6,
    };

    const fontSize = headerSizes[level] ?? 16;
    const marginY = headerMargins[level] ?? 12;

    addSpacer(marginY);
    ensurePageSpace(30);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    doc.setTextColor(17, 24, 39);
    doc.text(text, marginX, cursorY);
    cursorY += marginY + 8;

    // Reset font style
    doc.setFont('helvetica', 'normal');
  };

  const addTable = (columns: string[], rows: any[]) => {
    ensurePageSpace(40);
    autoTable(doc, {
      startY: cursorY,
      head: [columns],
      body: rows.map(r => columns.map(c => r?.[c] ?? '')),
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [17, 24, 39], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: marginX, right: marginX, bottom: bottomMargin },
      tableWidth: pageWidth - marginX * 2,
    });
    cursorY = (doc as any).lastAutoTable.finalY + 12;
  };

  const addList = (items: any[], style: 'ordered' | 'unordered' = 'unordered') => {
    doc.setFontSize(11);
    doc.setTextColor(55, 65, 81);
    const bullet = style === 'unordered' ? '•' : '';
    items.forEach((item: any, idx: number) => {
      const marker = style === 'unordered' ? bullet : `${idx + 1}.`;
      const text = decodeHtml(item?.content || String(item));
      const line = `${marker} ${text}`;
      const lines = doc.splitTextToSize(line, pageWidth - marginX * 2);
      ensurePageSpace(lines.length * 14 + 6);
      doc.text(lines, marginX, cursorY);
      cursorY += lines.length * 14 + 6;
    });
    addSpacer(4);
  };

  const addStyledForecastTable = (rows: any[]) => {
    if (!rows || rows.length === 0) {
      addParagraph("No forecast table data.");
      return;
    }

    const columns = [
      "Calendar Date",
      "Forecast",
      "Best Case Scenario",
      "Worst Case Scenario",
    ];

    const formatCalendarDate = (value: string) => {
      if (!value) return "";
      try {
        const [year, month] = value.split("-");
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return date.toLocaleString("en-US", { month: "short", year: "numeric" });
      } catch {
        return value;
      }
    };

    const formatNumber = (num: any) => {
      const n = parseFloat(num);
      if (isNaN(n)) return "";
      return n.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    };


    const body = rows.map(r => [
      formatCalendarDate(r["Calendar Date"]),
      formatNumber(r["forecast"]),
      formatNumber(r["best_case"]),
      formatNumber(r["worst_case"]),
    ]);

    ensurePageSpace(40);

    autoTable(doc, {
      startY: cursorY,

      head: [columns],
      body,

      styles: {
        fontSize: 11,
        cellPadding: 6,
        textColor: [17, 24, 39],
      },

      headStyles: {
        fillColor: [214, 252, 232], // #d6fce8
        textColor: [21, 128, 61],   // #15803d
        fontStyle: "bold",
        halign: "center",
      },

      bodyStyles: {
        halign: "right",
      },

      alternateRowStyles: {
        fillColor: [249, 250, 251], // #F9FAFB
      },

      columnStyles: {
        0: { halign: "left" },     // Calendar Date
        1: { halign: "right" },    // Forecast
        2: { halign: "right", textColor: [22, 163, 74] }, // green: #16a34a
        3: { halign: "right", textColor: [220, 38, 38] }, // red: #dc2626
      },

      margin: { left: marginX, right: marginX },
      tableWidth: "auto",
    });

    cursorY = (doc as any).lastAutoTable.finalY + 20;
  };


  const addFooterWatermark = () => {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);

      const pageHeight = doc.internal.pageSize.getHeight();
      const pageWidth = doc.internal.pageSize.getWidth();

      const footerY = pageHeight - 30; // position from bottom
      const text = 'Powered by';
      const logoWidth = 70; // adjust as needed
      const logoHeight = 20;

      const textWidth = doc.getTextWidth(text);
      const totalWidth = textWidth + logoWidth + 6;

      const x = pageWidth - totalWidth - 30; // 20pt right margin

      // light gray text
      doc.setTextColor(120, 120, 120);
      doc.setFontSize(9);
      doc.text(text, x, footerY);

      // logo next to text
      doc.addImage(logoUrl, 'PNG', x + textWidth + 4, footerY - logoHeight + 5, logoWidth, logoHeight);
    }
  };

  const addChartFromDom = async (elementId: string) => {
    const plotContainer = document.querySelector(
      `#${elementId} .js-plotly-plot`
    ) as HTMLElement;

    if (!plotContainer) {
      addParagraph(`Chart #${elementId} not found.`);
      return;
    }

    await new Promise(res => setTimeout(res, 300));

    const rect = plotContainer.getBoundingClientRect();

    const dataUrl = await Plotly.toImage(plotContainer, {
      format: "png",
      width: rect.width,
      height: rect.height,
      scale: 2,
    });

    const imgW = pageWidth - marginX * 2;
    
    const imgH = imgW * (rect.height / rect.width);

    ensurePageSpace(imgH + 20);
    doc.addImage(dataUrl, "PNG", marginX, cursorY, imgW, imgH);
    cursorY += imgH + 20;
  };

  for (const block of blocks) {
    switch (block.type) {
      case 'header': {
        const level = block.data?.level || 2;
        const text = String(block.data?.text || '').trim();
        addHeader(text, level);
        break;
      }
      case 'paragraph': {
        addParagraph(String(block.data?.text || ''));
        break;
      }
      case 'list': {
        const style = (block.data?.style as 'ordered' | 'unordered') || 'unordered';
        const items = Array.isArray(block.data?.items) ? block.data.items : [];
        addList(items, style);
        break;
      }
      case 'table': {
        if (Array.isArray(block.data?.content) && block.data.content.length > 0) {
          const content: string[][] = block.data.content;
          const columns = content[0];
          const rows = content.slice(1).map(arr => {
            const obj: Record<string, any> = {};
            columns.forEach((c, idx) => { obj[c] = arr[idx]; });
            return obj;
          });
          addTable(columns, rows);
        } else if (Array.isArray(block.data?.rows) && Array.isArray(block.data?.columns)) {
          addTable(block.data.columns, block.data.rows);
        }
        break;
      }
      case "plotlyChart": {
        const chartId = block.data?.chartId;
        if (!chartId) {
          addParagraph("Chart missing chartId.");
          break;
        }
        await addChartFromDom(chartId);
        break;
      }
      case 'stats': {
        const rows: any[] = block.data?.stats || [];
        if (Array.isArray(rows) && rows.length > 0) {
          const columns = Object.keys(rows[0]);
          addTable(columns, rows);
        }
        break;
      }
      case 'addNumbers': {
        const { num1, num2 } = block.data || {};
        addParagraph(`Result of adding those two numbers: ${num1} + ${num2} = ${(Number(num1) || 0) + (Number(num2) || 0)}`);
        break;
      }
      case 'forcastChart': {
        await addChartFromDom("forecastChart");
        break;
      }
      case "forcastTable": {
        addStyledForecastTable(block.data?.stats || []);
        break;
      }
      default:
        break;
    }
  }

  addFooterWatermark();
  doc.save(fileName);
}
