import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate a professional PDF report for a crop disease scan result.
 */
export function generateScanReport({ detection, treatment, fertilizer, imageData }) {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let y = 15;

    // Header bar
    doc.setFillColor(34, 139, 34);
    doc.rect(0, 0, pageWidth, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('AgriVision AI', margin, 15);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Crop Disease Analysis Report', margin, 23);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, pageWidth - margin, 15, { align: 'right' });

    y = 42;

    // Scanned image (if available)
    if (imageData) {
        try {
            doc.addImage(imageData, 'JPEG', margin, y, 50, 40);
            // Crop info beside the image
            addCropInfoBlock(doc, detection, margin + 58, y);
            y += 48;
        } catch {
            addCropInfoBlock(doc, detection, margin, y);
            y += 36;
        }
    } else {
        addCropInfoBlock(doc, detection, margin, y);
        y += 36;
    }

    // Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    // Symptoms
    if (detection.symptoms_observed?.length > 0) {
        y = addSection(doc, 'Symptoms Observed', y, margin);
        detection.symptoms_observed.forEach(s => {
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            doc.text(`• ${s}`, margin + 4, y);
            y += 6;
        });
        y += 4;
    }

    // Recommended Actions
    if (detection.recommended_actions?.length > 0) {
        y = addSection(doc, 'Recommended Actions', y, margin);
        detection.recommended_actions.forEach(a => {
            if (y > 270) { doc.addPage(); y = 20; }
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            const lines = doc.splitTextToSize(`• ${a}`, pageWidth - 2 * margin - 4);
            doc.text(lines, margin + 4, y);
            y += lines.length * 5 + 2;
        });
        y += 4;
    }

    // Treatment
    if (treatment) {
        if (y > 240) { doc.addPage(); y = 20; }
        y = addSection(doc, 'Treatment Plan', y, margin);

        const treatRows = [];
        if (treatment.chemical_name) treatRows.push(['Chemical', treatment.chemical_name]);
        if (treatment.dosage) treatRows.push(['Dosage', treatment.dosage]);
        if (treatment.application_method) treatRows.push(['Application', treatment.application_method]);
        if (treatment.frequency) treatRows.push(['Frequency', treatment.frequency]);
        if (treatment.organic_alternative) treatRows.push(['Organic Alternative', treatment.organic_alternative]);

        if (treatRows.length > 0) {
            autoTable(doc, {
                startY: y,
                head: [['Parameter', 'Details']],
                body: treatRows,
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
                headStyles: { fillColor: [34, 139, 34], textColor: 255 },
                alternateRowStyles: { fillColor: [245, 255, 245] },
            });
            y = (doc.lastAutoTable?.finalY ?? y) + 8;
        }

        // Precautions
        if (treatment.precautions?.length > 0) {
            if (y > 250) { doc.addPage(); y = 20; }
            y = addSection(doc, 'Safety Precautions', y, margin);
            treatment.precautions.forEach(p => {
                if (y > 270) { doc.addPage(); y = 20; }
                doc.setFontSize(9);
                doc.setTextColor(180, 60, 0);
                const lines = doc.splitTextToSize(`⚠ ${p}`, pageWidth - 2 * margin - 4);
                doc.text(lines, margin + 4, y);
                y += lines.length * 5 + 2;
            });
            y += 4;
        }
    }

    // Fertilizer
    if (fertilizer) {
        if (y > 240) { doc.addPage(); y = 20; }
        y = addSection(doc, 'Fertilizer Recommendation', y, margin);

        const fertRows = [];
        if (fertilizer.name) fertRows.push(['Fertilizer', fertilizer.name]);
        if (fertilizer.type) fertRows.push(['Type', fertilizer.type]);
        if (fertilizer.npk_ratio) fertRows.push(['NPK Ratio', fertilizer.npk_ratio]);
        if (fertilizer.dosage) fertRows.push(['Dosage', fertilizer.dosage]);
        if (fertilizer.application_method) fertRows.push(['Application', fertilizer.application_method]);
        if (fertilizer.frequency) fertRows.push(['Frequency', fertilizer.frequency]);

        if (fertRows.length > 0) {
            autoTable(doc, {
                startY: y,
                head: [['Parameter', 'Details']],
                body: fertRows,
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
                headStyles: { fillColor: [0, 128, 128], textColor: 255 },
                alternateRowStyles: { fillColor: [240, 255, 255] },
            });
            y = (doc.lastAutoTable?.finalY ?? y) + 8;
        }
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text('AgriVision AI — Crop Disease Analysis Report', margin, doc.internal.pageSize.getHeight() - 8);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 8, { align: 'right' });
    }

    // Save
    const fileName = `AgriVision_${detection.crop_name}_${detection.disease_name}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(fileName.replace(/\s+/g, '_'));
}

function addCropInfoBlock(doc, detection, x, y) {
    doc.setTextColor(34, 34, 34);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(detection.crop_name || 'Unknown Crop', x, y + 6);

    doc.setFontSize(11);
    const isHealthy = detection.is_healthy;
    if (isHealthy) {
        doc.setTextColor(34, 139, 34);
        doc.text('Healthy', x, y + 14);
    } else {
        doc.setTextColor(200, 50, 50);
        doc.text(detection.disease_name || 'Unknown Disease', x, y + 14);
    }

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Confidence: ${detection.confidence}%`, x, y + 22);
    if (!isHealthy) {
        doc.text(`Severity: ${detection.severity}`, x, y + 29);
    }
    if (detection.affected_parts?.length > 0) {
        doc.text(`Affected: ${detection.affected_parts.join(', ')}`, x, y + (isHealthy ? 29 : 36));
    }
}

function addSection(doc, title, y, margin) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(34, 100, 34);
    doc.text(title, margin, y);
    doc.setFont('helvetica', 'normal');
    return y + 7;
}
