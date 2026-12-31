import type { Measurement } from "../types/measurement";
import { MeasurementList } from "../components/measurements/MeasurementList";
import { Card } from "../components/ui/Card";
import ExportPanel from "../components/export/ExportPanel.tsx";
import { Download } from "lucide-react";
import {exportMeasurementsToPDF, exportMeasurementsToXLSX} from "../services/exportService.ts";
import {useError} from "../context/ErrorContext.tsx";
import { lazy, Suspense, useRef, useState } from "react";
import type { ExportChartsHandle } from "../components/export/ExportCharts.tsx";

const ExportCharts = lazy(() =>
    import("../components/export/ExportCharts.tsx").then((module) => ({
        default: module.ExportCharts,
    }))
);

interface HistoryPageProps {
    measurements: Measurement[];
    onEdit: (measurement: Measurement) => void;
    onDelete: (id: string) => void;
}

export function HistoryPage({
                                measurements,
                                onEdit,
                                onDelete,
                            }: HistoryPageProps) {

    const [isExportOpen, setIsExportOpen] = useState(false);
    const exportChartsRef = useRef<ExportChartsHandle>(null);
    const { showError } = useError();

    return (
        <>
            <section className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Historia</h1>
                    <p className="mt-1 text-sm text-(--color-text-secondary)">
                        Wszystkie zapisane pomiary
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsExportOpen(true)}
                    className="flex h-9 shrink-0 items-center gap-2 rounded-xl border border-(--color-border)
                               bg-(--color-background) px-3 text-sm font-medium text-(--color-text)
                               transition-colors hover:border-(--color-primary)
                               hover:bg-(--color-primary)/10 hover:text-(--color-primary)"
                >
                    <Download size={16} />
                    Eksportuj
                </button>
            </section>

            <Card>
                <MeasurementList
                    measurements={measurements}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    showSorting
                />
            </Card>

            {isExportOpen && (
                <Suspense fallback={null}>
                    <ExportCharts
                        ref={exportChartsRef}
                        measurements={measurements}
                    />
                </Suspense>
            )}

            <ExportPanel
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                onExportPDF={async () => {
                    try {
                        if (!exportChartsRef.current) {
                            showError(new Error("Wykresy nie są jeszcze gotowe."), "Poczekaj chwilę i spróbuj ponownie.");
                            return;
                        }

                        const charts = await exportChartsRef.current?.captureCharts();
                        if (!charts) {
                            throw new Error("Nie udało się przygotować wykresów.");
                        }
                        await exportMeasurementsToPDF(measurements, charts);
                    } catch (error) {
                        showError(error, "Nie udało się wyeksportować danych do PDF.");
                    } finally {
                        setIsExportOpen(false);
                    }
                }}
                onExportXLSX={async () => {
                    try {
                        await exportMeasurementsToXLSX(measurements);
                    } catch (error) {
                        showError(error, "Nie udało się wyeksportować danych do XLSX.");
                    } finally {
                        setIsExportOpen(false);
                    }
                }}
            />
        </>
    );
}
