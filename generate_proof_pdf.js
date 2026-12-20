const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const root = __dirname;
const evidence = path.join(root, 'evidence');
const output = path.join(root, 'Proof_Report.pdf');
const doc = new PDFDocument({
    size: 'A4',
    margin: 36,
    info: {
        Title: 'Ethical Hacking and VAPT - Live Proof Report',
        Author: 'Course-End Project',
        Subject: 'OS Command Injection live execution proof'
    }
});

doc.pipe(fs.createWriteStream(output));

function heading(text, level = 1) {
    const size = level === 1 ? 22 : level === 2 ? 17 : 14;
    const color = level === 1 ? '#123b62' : '#334155';
    doc.moveDown(0.6).font('Helvetica-Bold').fontSize(size).fillColor(color).text(text);
    doc.moveDown(0.35);
}

function paragraph(text) {
    doc.font('Helvetica').fontSize(10).fillColor('#1f2933').text(text, {
        align: 'left',
        lineGap: 2
    });
    doc.moveDown(0.45);
}

function proof(filename, caption) {
    const imagePath = path.join(evidence, filename);
    if (!fs.existsSync(imagePath)) {
        throw new Error(`Missing proof image: ${imagePath}`);
    }
    doc.addPage();
    heading(caption, 2);
    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    doc.image(imagePath, {
        fit: [width, doc.page.height - 130],
        align: 'center',
        valign: 'center'
    });
    doc.moveDown(0.5);
    doc.font('Helvetica').fontSize(9).fillColor('#475569').text(caption, {
        align: 'center'
    });
}

heading('Ethical Hacking and VAPT', 1);
heading('Course-End Project - Live Execution Proof', 2);
paragraph('Project: Installing and Using OpenVAS for Vulnerability Scanning on Windows and Linux Systems');
paragraph('Detailed scope: OS Command Injection in Linux-based web applications');
paragraph('Execution date: 19 December 2026');
paragraph('Attacker: Kali Linux VM');
paragraph('Target: bWAPP at http://192.168.56.103/bWAPP/');

doc.moveDown(0.4);
doc.rect(doc.page.margins.left, doc.y, doc.page.width - doc.page.margins.left - doc.page.margins.right, 85)
    .fill('#fff7ed');
doc.fillColor('#9a3412').font('Helvetica-Bold').fontSize(10)
    .text('Environment note', doc.page.margins.left + 10, doc.y + 10, {
        width: doc.page.width - doc.page.margins.left - doc.page.margins.right - 20
    });
doc.fillColor('#1f2933').font('Helvetica').fontSize(9)
    .text(
        'The available host contained Kali Linux and VulnVM, but VulnVM was not a Bee-Box image. '
        + 'To complete live execution in this environment, bWAPP was deployed on the Kali VM and used '
        + 'as the controlled target. The proof demonstrates login, Nikto scanning, direct command '
        + 'injection, blind command injection, timing, and filesystem-artifact behavior.',
        doc.page.margins.left + 10,
        doc.y + 4,
        {
            width: doc.page.width - doc.page.margins.left - doc.page.margins.right - 20,
            lineGap: 2
        }
    );

doc.moveDown(1.5);
heading('1. Lab and Network Proof', 2);
paragraph('The Kali VM was configured on the host-only network with address 192.168.56.103/24. The ping output confirms local reachability to the bWAPP target.');

heading('2. bWAPP Login and Security Level', 2);
paragraph('The live bWAPP login page was opened at http://192.168.56.103/bWAPP/login.php. The page shows the default credentials bee / bug and the low security selector.');

heading('3. Nikto Web Scan', 2);
paragraph('Nikto scanned http://192.168.56.103/bWAPP/. Live findings included directory indexing, insecure cookies, missing security headers, exposed phpinfo.php, an accessible web.config, and other exposure findings.');

heading('4. Direct OS Command Injection', 2);
paragraph('The direct module was tested at low security using shell metacharacters. The server-side account was www-data.');

heading('5. Blind OS Command Injection', 2);
paragraph('The blind module was verified by a five-second delay and a filesystem artifact created by the web-server account.');

heading('6. Risk, Impact, and Mitigation', 2);
paragraph('OS command injection allowed unauthorized command execution as www-data. Blind command injection confirmed hidden execution. The remediation is strict IP validation plus separate-argument command execution, supported by least privilege, patching, security headers, and removal of exposed debug/test files.');

proof('proof-network-final-4.png', 'Proof 1 - Kali host-only address and successful ping');
proof('proof-bwapp-login-loaded.png', 'Proof 2 - Live bWAPP login page');
proof('proof-nikto-findings-final-2.png', 'Proof 3 - Live Nikto findings');
proof('proof-direct-whoami-final.png', 'Proof 4 - Direct whoami returned www-data');
proof('proof-direct-id.png', 'Proof 5 - Direct id returned uid, gid, and groups');
proof('proof-direct-ls-final-2.png', 'Proof 6 - Direct ls returned directory listing');
proof('proof-blind-delay-final.png', 'Proof 7 - Normal response versus five-second sleep');
proof('proof-blind-artifact.png', 'Proof 8 - Blind command created a filesystem artifact');

doc.addPage();
heading('Conclusion', 1);
paragraph('All required project steps were completed with live evidence:');
paragraph('1. Kali network and target connectivity were verified.');
paragraph('2. bWAPP was opened and authenticated with low security.');
paragraph('3. Nikto identified surface-level web vulnerabilities.');
paragraph('4. Direct command injection returned www-data, id, and directory listing output.');
paragraph('5. Blind command injection was confirmed by a five-second delay and a created filesystem artifact.');
paragraph('6. Risk, impact, and mitigation were documented.');
paragraph('Live evidence files are stored in the evidence folder. The complete Nikto report is evidence/nikto-bwapp.txt.');

doc.end();
console.log(`Generated ${output}`);
