import { Heart, Plus } from "lucide-react";
import type { Measurement } from "../../types/measurement";
import { formatDate, formatTime } from "../../utils/date";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

interface LatestMeasurementProps {
    measurement: Measurement | null;
    onAdd: () => void;
}

export function LatestMeasurement({
                                      measurement,
                                      onAdd,
                                  }: LatestMeasurementProps) {
    return (
        <Card>
            <div>
                <p className="text-sm text-(--color-text-secondary)">Ostatni pomiar</p>
                <p className="mt-1 text-xs text-(--color-text-secondary)">
                    {measurement
                        ? `${formatDate(measurement.measuredAt)}, ${formatTime(measurement.measuredAt)}`
                        : "Brak danych"}
                </p>
            </div>

            {measurement ? (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-blue-200/50 bg-blue-50 p-4 dark:border-blue-400/20 dark:bg-blue-400/10">
                            <p className="text-sm font-medium text-blue-600">SYS</p>
                            <p className="mt-1 text-4xl font-bold text-blue-700 dark:text-(--color-text)">
                                {measurement.sys}
                            </p>
                            <p className="text-xs text-blue-500">mmHg</p>
                        </div>

                        <div className="rounded-2xl border border-rose-200/50 bg-rose-50 p-4 dark:border-rose-400/20 dark:bg-rose-400/10">
                            <p className="text-sm font-medium text-rose-500">DIA</p>
                            <p className="mt-1 text-4xl font-bold text-rose-600 dark:text-(--color-text)">
                                {measurement.dia}
                            </p>
                            <p className="text-xs text-rose-400">mmHg</p>
                        </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-2xl bg-(--color-background) p-4">
                        <div className="flex items-center gap-3">
                            <Heart className="text-rose-400" size={20} />
                            <span className="text-sm text-(--color-text-secondary)">Tętno</span>
                        </div>
                        <span className="font-bold">
              {measurement.pulse} BPM
            </span>
                    </div>
                </>
            ) : (
                <p className="py-8 text-center text-(--color-text-secondary)">
                    Dodaj swój pierwszy pomiar.
                </p>
            )}

            <Button onClick={onAdd} className="mt-5 w-full py-4">
                <Plus size={20} />
                Dodaj pomiar
            </Button>
        </Card>
    );
}
