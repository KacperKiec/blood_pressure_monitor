import { Pencil, Trash2 } from "lucide-react";
import type { Measurement } from "../../types/measurement";
import { formatDate, formatTime } from "../../utils/date";

interface MeasurementCardProps {
    measurement: Measurement;
    onEdit?: (measurement: Measurement) => void;
    onDelete?: (id: string) => void;
    showActions?: boolean;
}

export function MeasurementCard({
                                    measurement,
                                    onEdit,
                                    onDelete,
                                    showActions = true,
                                }: MeasurementCardProps) {
    return (
        <div className="flex items-center justify-between border-b border-(--color-border) py-4 last:border-0">
            <div>
                <p className="text-sm font-semibold">
                    {formatDate(measurement.measuredAt)}
                    <span className="ml-2 font-normal text-(--color-text-secondary)">
                        {formatTime(measurement.measuredAt)}
                    </span>
                </p>

                <p className="mt-1 text-lg font-bold">
                    <span className="text-blue-600">{measurement.sys}</span>
                    <span className="mx-1 text-(--color-text-secondary) opacity-50">/</span>
                    <span className="text-rose-500">{measurement.dia}</span>
                    <span className="ml-2 text-xs font-normal text-(--color-text-secondary)">
                        mmHg · {measurement.pulse} BPM
                    </span>
                </p>
            </div>

            {showActions && (
                <div className="flex gap-1">
                    <button
                        type="button"
                        onClick={() => onEdit?.(measurement)}
                        aria-label="Edytuj pomiar"
                        className="rounded-xl p-2 text-(--color-text-secondary) transition-colors hover:bg-(--color-background)"
                    >
                        <Pencil size={17} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete?.(measurement.id)}
                        aria-label="Usuń pomiar"
                        className="rounded-xl p-2 text-(--color-text-secondary) transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-400/10"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            )}
        </div>
    );
}