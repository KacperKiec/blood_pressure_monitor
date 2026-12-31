import { X, FileText, FileSpreadsheet } from "lucide-react";

interface ExportSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onExportPDF: () => void;
    onExportXLSX: () => void;
}

export default function ExportPanel({
                                        isOpen,
                                        onClose,
                                        onExportPDF,
                                        onExportXLSX,
                                    }: ExportSheetProps) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-t-3xl bg-(--color-card) p-5 pb-8 shadow-xl sm:rounded-3xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold">
                            Eksportuj dane
                        </h2>
                        <p className="mt-1 text-sm text-(--color-text-secondary)">
                            Wybierz format pliku
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Zamknij"
                        className="rounded-xl p-2 text-(--color-text-secondary) hover:bg-(--color-background)"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex flex-col gap-3">
                    <button
                        type="button"
                        onClick={onExportPDF}
                        className="flex items-center gap-3 rounded-2xl border border-(--color-border) p-4 text-left transition-colors hover:border-(--color-primary) hover:bg-(--color-primary)/10"
                    >
                        <FileText size={26} className="text-rose-500" />
                        <div>
                            <p className="font-semibold">Eksportuj do PDF</p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={onExportXLSX}
                        className="flex items-center gap-3 rounded-2xl border border-(--color-border) p-4 text-left transition-colors hover:border-(--color-primary) hover:bg-(--color-primary)/10"
                    >
                        <FileSpreadsheet size={26} className="text-emerald-500" />
                        <div>
                            <p className="font-semibold">Eksportuj do XLSX</p>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
