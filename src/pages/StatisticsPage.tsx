import { useMemo, useState } from "react";
import type { Measurement, MeasurementPeriod } from "../types/measurement";
import { Card } from "../components/ui/Card";
import { BloodPressureChart } from "../components/charts/BloodPressureChart";
import {
    getSystolicLevel,
    getDiastolicLevel,
    getPressureColor,
} from "../utils/bloodPressure";

interface StatisticsPageProps {
    measurements: Measurement[];
}

export function StatisticsPage({
                                   measurements,
                               }: StatisticsPageProps) {
    const [period, setPeriod] = useState<MeasurementPeriod>("14");
    const [showSingleChart, setShowSingleChart] = useState(true);

    const { morningMeasurements, eveningMeasurements, allPeriodMeasurements } = useMemo(() => {
        const cutoff = Date.now() - Number(period) * 86400000;

        const allPeriodMeasurements = measurements.filter(
            (item) => new Date(item.measuredAt).getTime() >= cutoff
        );

        const morningMeasurements = allPeriodMeasurements.filter((item) => {
            return new Date(item.measuredAt).getHours() < 14;
        });

        const eveningMeasurements = allPeriodMeasurements.filter((item) => {
            return new Date(item.measuredAt).getHours() >= 14;

        });

        return { morningMeasurements, eveningMeasurements, allPeriodMeasurements };
    }, [measurements, period]);

    const average = (key: "sys" | "dia"): number | null => {
        if (!allPeriodMeasurements.length) return null;

        return Math.round(
            allPeriodMeasurements.reduce((sum, item) => sum + item[key], 0) /
            allPeriodMeasurements.length
        );
    };

    const averageSys = average("sys");
    const averageDia = average("dia");

    return (
        <>
            <section>
                <h1 className="text-2xl font-bold">Statystyki</h1>
                <p className="mt-1 text-sm text-(--color-text-secondary)">
                    Historia Twoich pomiarów
                </p>
            </section>

            <Card>
                <div className="flex items-center justify-between">
                    <h2 className="font-bold self-start">Ciśnienie krwi</h2>

                    <div className="flex rounded-xl bg-(--color-background) p-1">
                        <button
                            type="button"
                            onClick={() => setShowSingleChart(true)}
                            aria-label="Jeden wykres"
                            aria-pressed={showSingleChart}
                            className={`rounded-lg p-2 transition-colors ${
                                showSingleChart
                                    ? "bg-(--color-card) text-(--color-primary) shadow-sm"
                                    : "text-(--color-text-secondary)"
                            }`}
                        >
                            <svg viewBox="0 0 48 40" className="h-5 w-6" fill="none">
                                <rect
                                    x="3" y="3" width="42" height="34" rx="4"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                />
                                <path
                                    d="M8 27 L16 20 L23 24 L32 11 L40 15"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowSingleChart(false)}
                            aria-label="Dwa wykresy"
                            aria-pressed={showSingleChart}
                            className={`rounded-lg p-2 transition-colors ${
                                !showSingleChart
                                    ? "bg-(--color-card) text-(--color-primary) shadow-sm"
                                    : "text-(--color-text-secondary)"
                            }`}
                        >
                            <svg viewBox="0 0 48 40" className="h-5 w-6" fill="none">
                                <rect
                                    x="3" y="3" width="42" height="15" rx="3"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                />
                                <path
                                    d="M8 13 L15 10 L22 13 L30 7 L40 9"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />

                                <rect
                                    x="3" y="22" width="42" height="15" rx="3"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                />
                                <path
                                    d="M8 32 L15 28 L22 31 L30 25 L40 29"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="flex flex-row justify-between -mt-6">
                    <div className="my-5 flex gap-2">
                        {(["7", "14", "30"] as const).map((value) => (
                            <button
                                key={value}
                                onClick={() => setPeriod(value)}
                                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                                    period === value
                                        ? "bg-(--color-primary) text-white"
                                        : "bg-(--color-background) text-(--color-text-secondary) hover:opacity-80"
                                }`}
                            >
                                {value} dni
                            </button>
                        ))}
                    </div>
                </div>

                { !showSingleChart ? (
                    <>
                        <h3 className="mb-3 text-sm font-semibold text-(--color-text-secondary)">
                            Pomiar poranny
                        </h3>

                        <BloodPressureChart
                            measurements={morningMeasurements}
                            sysColor={"#F59E0B"}
                            diaColor={"#0EA5E9"}
                        />

                        <div className="mt-4 flex justify-center gap-6 text-sm">
                        <span className="text-[#F59E0B] font-medium">● SYS</span>
                        <span className="text-[#0EA5E9] font-medium">■ DIA</span>
                        </div>

                        <h3 className="mb-3 mt-2 text-sm font-semibold text-(--color-text-secondary)">
                            Pomiar wieczorny
                        </h3>

                        <BloodPressureChart
                            measurements={eveningMeasurements}
                            sysColor={"#8B5CF6"}
                            diaColor={"#0F766E"}
                        />

                        <div className="mt-4 flex justify-center gap-6 text-sm">
                            <span className="text-[#8B5CF6] font-medium">● SYS</span>
                            <span className="text-[#0F766E] font-medium">■ DIA</span>
                        </div>
                    </>
                ) : (
                    <>
                        <BloodPressureChart
                            measurements={allPeriodMeasurements}
                            sysColor={"#159C86"}
                            diaColor={"#0EA5E9"}
                        />

                        <div className="mt-4 flex justify-center gap-6 text-sm">
                            <span className="text-[#159C86] font-medium">● SYS</span>
                            <span className="text-[#0EA5E9] font-medium">■ DIA</span>
                        </div>
                    </>
                )}

            </Card>

            <div className="border-t border-(--color-border)">
                <h3 className="mb-3 mt-2 text-sm font-semibold text-(--color-text)">
                    Zakresy ciśnienia
                </h3>

                <p className="mb-3 text-xs text-(--color-text-secondary)">
                    Orientacyjne progi SYS / DIA (mmHg)
                </p>

                <div className="space-y-3">
                    {[
                        { label: "Optymalne", value: "<120 / <80", color: "bg-emerald-400" },
                        { label: "Prawidłowe", value: "120–129 / 80–84", color: "bg-blue-400" },
                        { label: "Prawidłowe wysokie", value: "130–139 / 85–89", color: "bg-amber-400" },
                        { label: "Nadciśnienie", value: "≥140 / ≥90", color: "bg-rose-400" },
                    ].map((item) => (
                        <div key={item.label} className="flex items-center gap-3">
                            <span className={`h-3 w-3 rounded-sm ${item.color}`} />

                            <span className="flex-1 text-sm text-(--color-text-secondary)">
                                {item.label}
                            </span>

                                        <span className="text-sm font-medium text-(--color-text-secondary)">
                                {item.value}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <StatCard
                    label="Średnie SYS"
                    value={averageSys}
                    color={
                        averageSys === null
                            ? undefined
                            : getPressureColor(getSystolicLevel(averageSys))
                    }
                />

                <StatCard
                    label="Średnie DIA"
                    value={averageDia}
                    color={
                        averageDia === null
                            ? undefined
                            : getPressureColor(getDiastolicLevel(averageDia))
                    }
                />
            </div>

            <p className="mt-2 text-center text-xs text-(--color-text-secondary)">
                Średnia z {allPeriodMeasurements.length} pomiarów · ostatnie {period} dni
            </p>
        </>
    );
}

interface StatCardProps {
    label: string;
    value: number | null;
    color?: string;
}

function StatCard({ label, value, color }: StatCardProps) {
    return (
        <Card>
            <p className="text-xs text-(--color-text-secondary)">{label}</p>
            <p
                className={`mt-2 text-3xl font-bold ${
                    value === null
                        ? "text-(--color-text-secondary)"
                        : color ?? "text-(--color-text)"
                }`}
            >
                {value ?? "—"}
            </p>

            <p className="text-xs text-(--color-text-secondary)">mmHg</p>
        </Card>
    );
}
