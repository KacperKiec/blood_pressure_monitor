import type { Measurement } from "../types/measurement";
import { MeasurementList } from "../components/measurements/MeasurementList";
import { Card } from "../components/ui/Card";
import {useState} from "react";
import ExportSheet from "../components/export/ExportSheet.tsx";
import { Download } from "lucide-react";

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

            <ExportSheet
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                onExportPDF={() => {
                    setIsExportOpen(false);
                }}
                onExportXLSX={() => {
                    setIsExportOpen(false);
                }}
            />
        </>
    );
}
