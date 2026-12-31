import type { Measurement } from "../types/measurement";

interface PDFCharts {
    all: string;
    morning: string;
    evening: string;
}

export async function exportMeasurementsToXLSX(
    measurements: Measurement[]
) {
    const XLSX = await import("xlsx");

    const data = measurements.map((measurement) => ({
        "Data pomiaru": new Date(measurement.measuredAt).toLocaleString("pl-PL"),
        "SYS": measurement.sys,
        "DIA": measurement.dia,
        "Tętno": measurement.pulse,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Pomiary"
    );

    XLSX.writeFile(
        workbook,
        "pomiary.xlsx"
    );
}


export async function exportMeasurementsToPDF(
    measurements: Measurement[],
    charts: PDFCharts
) {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const last30Days = measurements.filter(
        (measurement) =>
            new Date(measurement.measuredAt).getTime() >= cutoff
    );

    await loadRobotoFont(doc);

    doc.setFontSize(18);
    doc.text("Raport pomiarów ciśnienia", 14, 20);

    doc.setFontSize(10);
    doc.text(`Data eksportu: ${new Date().toLocaleString("pl-PL")}`, 14, 28);

    const chartWidth = 180;
    const chartHeight = 48;

    const chartSections = [
        { title: "Wszystkie pomiary", image: charts.all },
        { title: "Pomiary poranne", image: charts.morning },
        { title: "Pomiary wieczorne", image: charts.evening },
    ];

    let chartY = 38;

    chartSections.forEach(({ title, image }) => {
        doc.setFontSize(10);
        doc.text(title, 14, chartY);

        doc.addImage(
            image,
            "JPEG",
            14,
            chartY + 3,
            chartWidth,
            chartHeight
        );

        chartY += chartHeight + 10;
    });

    doc.addPage();

    autoTable(doc, {
        startY: 20,
        head: [[
            "Data pomiaru",
            "SYS (mmHg)",
            "DIA (mmHg)",
            "Tętno"
        ]],
        body: last30Days.map((measurement) => [
            new Date(measurement.measuredAt).toLocaleString("pl-PL"),
            measurement.sys,
            measurement.dia,
            measurement.pulse
        ]),
        styles: {
            font: "Roboto",
            fontStyle: "normal",
            fontSize: 9,
            cellPadding: 3,
        },
        headStyles: {
            font: "Roboto",
            fontStyle: "normal",
            fillColor: [21, 156, 134],
            textColor: [255, 255, 255],
        },
        bodyStyles: {
            font: "Roboto",
            fontStyle: "normal",
        },
        didParseCell: (data) => {
            if (data.section !== "body") return;

            const measurement = last30Days[data.row.index];

            if (!measurement) return;

            const hour = new Date(measurement.measuredAt).getHours();

            data.cell.styles.fillColor = hour < 14 ? [255, 251, 235] : [245, 243, 255];
        },
    });

    doc.save("raport-pomiarow.pdf");
}

async function loadRobotoFont(
    doc: InstanceType<typeof import("jspdf").default>
) {
    const response = await fetch("/fonts/Roboto-Regular.ttf");
    const fontBuffer = await response.arrayBuffer();

    const fontBytes = new Uint8Array(fontBuffer);

    let binary = "";

    fontBytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });

    const base64 = btoa(binary);

    doc.addFileToVFS("Roboto-Regular.ttf", base64);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.setFont("Roboto");
}