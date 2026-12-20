const fs = require('fs');
const path = require('path');

const root = __dirname;
const reportPath = path.join(root, 'Course_End_Project_Report.md');
const htmlPath = path.join(root, 'Course_End_Project_Report.html');
const pdfPath = path.join(root, 'Course_End_Project_Report.pdf');
const evidenceDir = path.join(root, 'evidence');

fs.mkdirSync(evidenceDir, { recursive: true });

function extractPdfJpeg(pdfPath, objectNumber) {
    const pdf = fs.readFileSync(pdfPath);
    const marker = Buffer.from(`${objectNumber} 0 obj`);
    const objectStart = pdf.indexOf(marker);
    if (objectStart < 0) {
        throw new Error(`PDF object ${objectNumber} was not found`);
    }
    const streamMarker = Buffer.from('stream\r\n');
    const streamStart = pdf.indexOf(streamMarker, objectStart);
    if (streamStart < 0) {
        throw new Error(`Stream for PDF object ${objectNumber} was not found`);
    }
    const dataStart = streamStart + streamMarker.length;
    const endMarker = Buffer.from('\r\nendstream');
    const dataEnd = pdf.indexOf(endMarker, dataStart);
    if (dataEnd < 0) {
        throw new Error(`End stream for PDF object ${objectNumber} was not found`);
    }
    return pdf.subarray(dataStart, dataEnd);
}

const sourcePdf = 'C:\\Users\\Microsoft\\Downloads\\1767096706_course_end_project_problem_statement_02 (1).pdf';
const blindImage = extractPdfJpeg(sourcePdf, 328);
const loginImage = extractPdfJpeg(sourcePdf, 373);
fs.writeFileSync(path.join(evidenceDir, 'os-command-injection-blind-reference.jpg'), blindImage);
fs.writeFileSync(path.join(evidenceDir, 'bwapp-login-reference.jpg'), loginImage);

const markdown = fs.readFileSync(reportPath, 'utf8');

function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function inlineMarkdown(value) {
    return escapeHtml(value)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function markdownToHtml(input) {
    const lines = input.split(/\r?\n/);
    let html = [];
    let inCode = false;
    let codeLines = [];
    let inList = false;

    function closeList() {
        if (inList) {
            html.push('</ul>');
            inList = false;
        }
    }

    for (const line of lines) {
        if (line.startsWith('```')) {
            if (inCode) {
                html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
                codeLines = [];
                inCode = false;
            } else {
                closeList();
                inCode = true;
            }
            continue;
        }
        if (inCode) {
            codeLines.push(line);
            continue;
        }

        if (/^# /.test(line)) {
            closeList();
            html.push(`<h1>${inlineMarkdown(line.slice(2))}</h1>`);
        } else if (/^## /.test(line)) {
            closeList();
            html.push(`<h2>${inlineMarkdown(line.slice(3))}</h2>`);
        } else if (/^### /.test(line)) {
            closeList();
            html.push(`<h3>${inlineMarkdown(line.slice(4))}</h3>`);
        } else if (/^> /.test(line)) {
            closeList();
            html.push(`<blockquote>${inlineMarkdown(line.slice(2))}</blockquote>`);
        } else if (/^[-*] /.test(line)) {
            if (!inList) {
                html.push('<ul>');
                inList = true;
            }
            html.push(`<li>${inlineMarkdown(line.slice(2))}</li>`);
        } else if (/^\d+\.\s/.test(line)) {
            closeList();
            html.push(`<p>${inlineMarkdown(line)}</p>`);
        } else if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(line)) {
            closeList();
            const match = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            html.push(`<figure><img src="${escapeHtml(match[2])}" alt="${escapeHtml(match[1])}"><figcaption>${escapeHtml(match[1])}</figcaption></figure>`);
        } else if (line.trim() === '---') {
            closeList();
            html.push('<hr>');
        } else if (line.trim()) {
            closeList();
            html.push(`<p>${inlineMarkdown(line)}</p>`);
        }
    }
    closeList();
    return html.join('\n');
}

const htmlBody = markdownToHtml(markdown);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Ethical Hacking and VAPT - Course-End Project</title>
<style>
body{font-family:Arial,sans-serif;line-height:1.55;color:#222;max-width:980px;margin:40px auto;padding:0 24px}
h1{font-size:32px;border-bottom:3px solid #1f4e78;padding-bottom:10px}
h2{font-size:24px;color:#1f4e78;margin-top:34px;border-bottom:1px solid #bbb;padding-bottom:6px}
h3{font-size:19px;color:#333;margin-top:26px}
pre{background:#f3f5f7;border-left:4px solid #1f4e78;padding:14px;overflow:auto}
code{font-family:Consolas,monospace}
blockquote{border-left:4px solid #d97706;background:#fff7ed;padding:10px 16px}
figure{margin:26px 0;text-align:center}
img{max-width:100%;height:auto;border:1px solid #bbb}
figcaption{font-size:14px;color:#555;margin-top:8px}
hr{margin:34px 0;border:0;border-top:1px solid #bbb}
@media print{body{margin:0;max-width:none;padding:18px}a{color:#000}}
</style>
</head>
<body>${htmlBody}</body>
</html>`;
fs.writeFileSync(htmlPath, html);

function pdfEscape(value) {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/[^\x20-\x7E]/g, '');
}

function wrapLine(value, limit) {
    const words = value.split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
        if (!word) continue;
        if (current && (current + ' ' + word).length > limit) {
            lines.push(current);
            current = word;
        } else {
            current = current ? current + ' ' + word : word;
        }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [''];
}

function markdownPdfPages(input) {
    const lines = input.split(/\r?\n/);
    const pages = [];
    let page = [];
    let code = false;
    let image = null;

    function flush() {
        if (page.length) {
            pages.push({ lines: page, image });
            page = [];
            image = null;
        }
    }

    for (const line of lines) {
        if (line.startsWith('```')) {
            code = !code;
            continue;
        }
        if (line.trim() === '') {
            page.push({ text: '', kind: 'blank' });
            continue;
        }
        if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(line)) {
            flush();
            const match = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            image = {
                path: path.join(root, match[2]),
                caption: match[1]
            };
            pages.push({ lines: [], image });
            image = null;
            continue;
        }
        let kind = 'body';
        let text = line;
        if (/^# /.test(line)) {
            kind = 'h1';
            text = line.slice(2);
        } else if (/^## /.test(line)) {
            kind = 'h2';
            text = line.slice(3);
        } else if (/^### /.test(line)) {
            kind = 'h3';
            text = line.slice(4);
        } else if (line.trim() === '---') {
            kind = 'rule';
            text = '';
        } else if (line.startsWith('> ')) {
            kind = 'quote';
            text = line.slice(2);
        } else if (code) {
            kind = 'code';
        }
        const limit = kind === 'code' ? 92 : kind === 'h1' ? 58 : kind === 'h2' ? 66 : 82;
        for (const wrapped of wrapLine(text, limit)) {
            page.push({ text: wrapped, kind });
        }
        if (page.length >= 48) flush();
    }
    flush();
    return pages;
}

function makePdf(pages) {
    const objects = [];
    const pageRefs = [];
    const imageFiles = [
        path.join(evidenceDir, 'os-command-injection-blind-reference.jpg'),
        path.join(evidenceDir, 'bwapp-login-reference.jpg')
    ];
    const imageObjects = [];

    objects.push('');
    objects.push('<< /Type /Catalog /Pages 2 0 R >>');
    objects.push('');
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    for (const imagePath of imageFiles) {
        const image = fs.readFileSync(imagePath);
        const objectNumber = objects.length;
        objects.push('');
        imageObjects.push(objectNumber);
        objects[objectNumber] =
            `<< /Type /XObject /Subtype /Image /Width 979 /Height ${imagePath.includes('blind') ? 405 : 501} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n` +
            image.toString('latin1') +
            '\nendstream';
    }

    for (let i = 0; i < pages.length; i++) {
        const pageObjectNumber = objects.length;
        const contentObjectNumber = objects.length + 1;
        pageRefs.push(pageObjectNumber);
        objects.push('');
        objects.push('');

        const page = pages[i];
        let content = '';
        if (page.image) {
            const imageIndex = page.image.path.includes('blind') ? 0 : 1;
            const imageObject = imageObjects[imageIndex];
            const imageHeight = imageIndex === 0 ? 405 : 501;
            const displayHeight = imageIndex === 0 ? 220 : 260;
            const displayWidth = displayHeight * 979 / imageHeight;
            content =
                `q\n${displayWidth.toFixed(2)} 0 0 ${displayHeight} 50 430 cm\n/${'Im' + imageIndex} Do\nQ\n` +
                `BT /F2 16 Tf 50 400 Td (${pdfEscape(page.image.caption)}) Tj ET\n`;
        } else {
            let y = 770;
            for (const item of page.lines) {
                const text = pdfEscape(item.text);
                if (item.kind === 'rule') {
                    content += `0.6 w 50 ${y} m 545 ${y} l S\n`;
                } else {
                    const size = item.kind === 'h1' ? 19 : item.kind === 'h2' ? 15 : item.kind === 'h3' ? 12 : item.kind === 'code' ? 8 : 10;
                    const font = item.kind === 'h1' || item.kind === 'h2' || item.kind === 'h3' ? '/F2' : '/F1';
                    const x = item.kind === 'code' ? 58 : item.kind === 'quote' ? 60 : 50;
                    content += `BT ${font} ${size} Tf ${x} ${y} Td (${text}) Tj ET\n`;
                }
                y -= item.kind === 'h1' ? 26 : item.kind === 'h2' ? 22 : item.kind === 'h3' ? 18 : item.kind === 'blank' ? 11 : item.kind === 'code' ? 10 : 13;
                if (y < 45) break;
            }
        }

        const xObject = page.image
            ? ` /XObject << /Im0 ${imageObjects[0]} 0 R /Im1 ${imageObjects[1]} 0 R >>`
            : '';
        objects[pageObjectNumber] =
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObject} >> /Contents ${contentObjectNumber} 0 R >>`;
        objects[contentObjectNumber] =
            `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`;
    }

    objects[2] = `<< /Type /Pages /Kids [${pageRefs.map(n => `${n} 0 R`).join(' ')}] /Count ${pageRefs.length} >>`;

    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];
    for (let i = 1; i < objects.length; i++) {
        offsets[i] = Buffer.byteLength(pdf, 'latin1');
        pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
    }
    const xrefOffset = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < objects.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    return Buffer.from(pdf, 'latin1');
}

const pdfPages = markdownPdfPages(markdown);
fs.writeFileSync(pdfPath, makePdf(pdfPages));

console.log(`Generated ${htmlPath}`);
console.log(`Generated ${pdfPath}`);
console.log(`Extracted 2 reference screenshots to ${evidenceDir}`);
