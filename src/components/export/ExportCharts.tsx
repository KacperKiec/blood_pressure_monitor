import { useRef, useImperativeHandle, forwardRef } from "react";
import { toJpeg } from "html-to-image";
import type { Measurement } from "../../types/measurement";
import { BloodPressureChart } from "../charts/BloodPressureChart";

export interface ExportChartsHandle {
    captureCharts: () => Promise<{
        all: string;
        morning: string;
        evening: string;
    }>;
}

interface ExportChartsProps {
    measurements: Measurement[];
}

export const ExportCharts = forwardRef<
    ExportChartsHandle,
    ExportChartsProps
>(({ measurements }, ref) => {
    const allRef = useRef<HTMLDivElement>(null);
    const morningRef = useRef<HTMLDivElement>(null);
    const eveningRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
        async captureCharts() {
            if (!allRef.current || !morningRef.current || !eveningRef.current) {
                throw new Error("Nie udało się przygotować wykresów.");
            }

            const options = {
                pixelRatio: 1,
                backgroundColor: "#FFFFFF",
            };

            const [all, morning, evening] = await Promise.all([
                toJpeg(allRef.current, options),
                toJpeg(morningRef.current, options),
                toJpeg(eveningRef.current, options),
            ]);

            return { all, morning, evening };
        },
    }));

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;

    const last30Days = measurements.filter(
        (item) => new Date(item.measuredAt).getTime() >= cutoff
    );

    const morningMeasurements = last30Days.filter(
        (item) => new Date(item.measuredAt).getHours() < 14
    );

    const eveningMeasurements = last30Days.filter(
        (item) => new Date(item.measuredAt).getHours() >= 14
    );

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed left-[-10000px] top-0 w-250 opacity-0"
        >
            <div ref={allRef} className="w-250 bg-white p-4">
                <BloodPressureChart
                    measurements={last30Days}
                    sysColor="#159C86"
                    diaColor="#0EA5E9"
                    exportMode
                />
            </div>

            <div ref={morningRef} className="w-250 bg-white p-4">
                <BloodPressureChart
                    measurements={morningMeasurements}
                    sysColor="#F59E0B"
                    diaColor="#0EA5E9"
                    exportMode
                />
            </div>

            <div ref={eveningRef} className="w-250 bg-white p-4">
                <BloodPressureChart
                    measurements={eveningMeasurements}
                    sysColor="#8B5CF6"
                    diaColor="#0F766E"
                    exportMode
                />
            </div>
        </div>
    );
});

ExportCharts.displayName = "ExportCharts";