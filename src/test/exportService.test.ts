import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Measurement } from "../types/measurement";

const mocks = vi.hoisted(() => {
    const doc = {
        setFontSize: vi.fn(),
        text: vi.fn(),
        addImage: vi.fn(),
        addPage: vi.fn(),
        save: vi.fn(),
        addFileToVFS: vi.fn(),
        addFont: vi.fn(),
        setFont: vi.fn(),
    };

    return {
        doc,
        jsonToSheet: vi.fn(),
        bookNew: vi.fn(),
        bookAppendSheet: vi.fn(),
        writeFile: vi.fn(),
        autoTable: vi.fn(),
    };
});

vi.mock("xlsx", () => ({
    utils: {
        json_to_sheet: mocks.jsonToSheet,
        book_new: mocks.bookNew,
        book_append_sheet: mocks.bookAppendSheet,
    },
    writeFile: mocks.writeFile,
}));

vi.mock("jspdf", () => ({
    default: vi.fn(function () {
        return mocks.doc;
    }),
}));

vi.mock("jspdf-autotable", () => ({
    default: mocks.autoTable,
}));

import {
    exportMeasurementsToPDF,
    exportMeasurementsToXLSX,
} from "../services/exportService";

const createMeasurement = (
    id: string,
    measuredAt: string,
    sys = 120,
    dia = 80,
    pulse = 70,
): Measurement => ({
    id,
    measuredAt,
    sys,
    dia,
    pulse,
} as Measurement);

describe("exportService", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.jsonToSheet.mockReturnValue("worksheet");
        mocks.bookNew.mockReturnValue("workbook");

        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                arrayBuffer: async () => new Uint8Array([65, 66, 67]).buffer,
            }),
        );
    });

    describe("exportMeasurementsToXLSX", () => {
        it("should export all measurements to XLSX", async () => {
            const measurements = [
                createMeasurement("1", "2026-12-30T08:00:00"),
                createMeasurement("2", "2026-12-30T19:00:00"),
            ];

            await exportMeasurementsToXLSX(measurements);

            expect(mocks.jsonToSheet).toHaveBeenCalledWith([
                {
                    "Data pomiaru": expect.any(String),
                    SYS: 120,
                    DIA: 80,
                    Tętno: 70,
                },
                {
                    "Data pomiaru": expect.any(String),
                    SYS: 120,
                    DIA: 80,
                    Tętno: 70,
                },
            ]);

            expect(mocks.bookAppendSheet).toHaveBeenCalledWith(
                "workbook",
                "worksheet",
                "Pomiary",
            );

            expect(mocks.writeFile).toHaveBeenCalledWith(
                "workbook",
                "pomiary.xlsx",
            );
        });

        it("should export an empty list", async () => {
            await exportMeasurementsToXLSX([]);

            expect(mocks.jsonToSheet).toHaveBeenCalledWith([]);
            expect(mocks.writeFile).toHaveBeenCalledTimes(1);
        });
    });

    describe("exportMeasurementsToPDF", () => {
        it("should create a PDF with three charts", async () => {
            const measurements = [
                createMeasurement("1", "2026-12-30T08:00:00"),
            ];

            const charts = {
                all: "all-chart",
                morning: "morning-chart",
                evening: "evening-chart",
            };

            await exportMeasurementsToPDF(measurements, charts);

            expect(mocks.doc.addImage).toHaveBeenCalledTimes(3);

            expect(mocks.doc.addImage).toHaveBeenNthCalledWith(
                1, "all-chart", "JPEG", 14, expect.any(Number), 180, 48,
            );

            expect(mocks.doc.addImage).toHaveBeenNthCalledWith(
                2, "morning-chart", "JPEG", 14, expect.any(Number), 180, 48,
            );

            expect(mocks.doc.addImage).toHaveBeenNthCalledWith(
                3, "evening-chart", "JPEG", 14, expect.any(Number), 180, 48,
            );

            expect(mocks.doc.addPage).toHaveBeenCalledTimes(1);
            expect(mocks.doc.save).toHaveBeenCalledWith(
                "raport-pomiarow.pdf",
            );
        });

        it("should include only measurements from the last 30 days", async () => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-12-31T12:00:00"));

            const measurements = [
                createMeasurement("old", "2026-11-20T12:00:00"),
                createMeasurement("recent", "2026-12-20T12:00:00"),
            ];

            await exportMeasurementsToPDF(measurements, {
                all: "all",
                morning: "morning",
                evening: "evening",
            });

            const tableOptions = mocks.autoTable.mock.calls[0][1];

            expect(tableOptions.body).toHaveLength(1);
            expect(tableOptions.body[0][1]).toBe(120);

            vi.useRealTimers();
        });

        it("should color morning and evening rows differently", async () => {
            const measurements = [
                createMeasurement("morning", "2026-12-30T08:00:00"),
                createMeasurement("evening", "2026-12-30T19:00:00"),
            ];

            await exportMeasurementsToPDF(measurements, {
                all: "all",
                morning: "morning",
                evening: "evening",
            });

            const tableOptions = mocks.autoTable.mock.calls[0][1];
            const didParseCell = tableOptions.didParseCell;

            const morningCell = {
                section: "body",
                row: { index: 0 },
                cell: { styles: {} as Record<string, unknown> },
            };

            const eveningCell = {
                section: "body",
                row: { index: 1 },
                cell: { styles: {} as Record<string, unknown> },
            };

            didParseCell(morningCell);
            didParseCell(eveningCell);

            expect(morningCell.cell.styles.fillColor).toEqual([
                255, 251, 235,
            ]);

            expect(eveningCell.cell.styles.fillColor).toEqual([
                245, 243, 255,
            ]);
        });

        it("should configure the PDF table with correct headers", async () => {
            await exportMeasurementsToPDF([], {
                all: "all",
                morning: "morning",
                evening: "evening",
            });

            const tableOptions = mocks.autoTable.mock.calls[0][1];

            expect(tableOptions.head).toEqual([
                [
                    "Data pomiaru",
                    "SYS (mmHg)",
                    "DIA (mmHg)",
                    "Tętno",
                ],
            ]);

            expect(tableOptions.startY).toBe(20);
        });

        it("should load the Roboto font before exporting", async () => {
            await exportMeasurementsToPDF([], {
                all: "all",
                morning: "morning",
                evening: "evening",
            });

            expect(mocks.doc.addFileToVFS).toHaveBeenCalledWith(
                "Roboto-Regular.ttf",
                expect.any(String),
            );

            expect(mocks.doc.addFont).toHaveBeenCalledWith(
                "Roboto-Regular.ttf",
                "Roboto",
                "normal",
            );

            expect(mocks.doc.setFont).toHaveBeenCalledWith("Roboto");
        });
    });
});
