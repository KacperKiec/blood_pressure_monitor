import {
    ResponsiveContainer,
    ComposedChart,
    Area,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";
import { useId } from "react";
import type { Measurement } from "../../types/measurement";
import {
    getSystolicLevel,
    getDiastolicLevel
} from "../../utils/bloodPressure";

interface BloodPressureChartProps {
    measurements: Measurement[];
    sysColor: string;
    diaColor: string;
    exportMode?: boolean;
}

const getLevelColor = (value: number, type: "sys" | "dia") => {
    const level =
        type === "sys"
            ? getSystolicLevel(value)
            : getDiastolicLevel(value);

    const colors: Record<string, string> = {
        optimal: "#10B981",
        normal: "#3B82F6",
        "high-normal": "#F59E0B",
        hypertension: "#F43F5E",
    };

    return colors[level];
};

export function BloodPressureChart({
                                       measurements,
                                       sysColor,
                                       diaColor,
                                       exportMode = false,
                                   }: BloodPressureChartProps) {
    const chartId = useId();
    const data = [...measurements]
        .reverse()
        .map((item) => ({
            date: new Date(item.measuredAt).toLocaleDateString("pl-PL", {
                day: "2-digit",
                month: "2-digit",
            }),
            SYS: item.sys,
            DIA: item.dia,
        }));

    if (data.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-(--color-text-secondary)">
                Brak danych do wyświetlenia wykresu.
            </div>
        );
    }

    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data}>
                    <defs>
                        <linearGradient id={`${chartId}-sysGradient`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={sysColor} stopOpacity={0.25} />
                            <stop offset="100%" stopColor={sysColor} stopOpacity={0.01} />
                        </linearGradient>

                        <linearGradient id={`${chartId}-diaGradient`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={diaColor} stopOpacity={0.20} />
                            <stop offset="100%" stopColor={diaColor} stopOpacity={0.01} />
                        </linearGradient>
                    </defs>

                    <CartesianGrid
                        stroke={exportMode ? "#CBD5E1" : "var(--color-border)"}
                        strokeDasharray={exportMode ? "3 3" : undefined}
                        vertical={false}
                    />

                    <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
                        axisLine={{ stroke: "var(--color-border)" }}
                        tickLine={{ stroke: "var(--color-border)" }}
                    />

                    <YAxis
                        domain={["auto", "auto"]}
                        tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
                        axisLine={{ stroke: "var(--color-border)" }}
                        tickLine={{ stroke: "var(--color-border)" }}
                    />

                    {!exportMode && (
                        <Tooltip
                            itemSorter={(item) =>
                                item.dataKey === "SYS" ? -1 : 1
                            }
                            contentStyle={{
                                backgroundColor: "var(--color-card)",
                                border: "1px solid var(--color-border)",
                                borderRadius: "12px",
                                color: "var(--color-text)",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
                            }}
                            labelStyle={{
                                color: "var(--color-text-secondary)",
                                marginBottom: "4px",
                            }}
                            itemStyle={{
                                color: "var(--color-text)",
                                padding: "2px 0",
                            }}
                        />
                    )}

                    <Area
                        type="monotone"
                        dataKey="SYS"
                        stroke="none"
                        fill={`url(#${chartId}-sysGradient)`}
                        baseValue="dataMin"
                        tooltipType="none"
                        activeDot={false}
                        isAnimationActive={!exportMode}
                        animationDuration={1200}
                        animationEasing="ease-in-out"
                    />

                    <Area
                        type="monotone"
                        dataKey="DIA"
                        stroke="none"
                        fill={`url(#${chartId}-diaGradient)`}
                        baseValue="dataMin"
                        tooltipType="none"
                        activeDot={false}
                        isAnimationActive={!exportMode}
                        animationDuration={1200}
                        animationEasing="ease-in-out"
                    />

                    {/* SYS */}
                    <Line
                        type="monotone"
                        dataKey="SYS"
                        name="Skurczowe"
                        stroke={sysColor}
                        strokeWidth={2}
                        isAnimationActive={!exportMode}
                        animationDuration={1200}
                        dot={(props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") {
                                return null;
                            }

                            return (
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={5}
                                    fill={getLevelColor(payload.SYS, "sys")}
                                    stroke={sysColor}
                                    strokeWidth={2}
                                />
                            );
                        }}
                        activeDot={exportMode ? false : (props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") return null;

                            return (
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={7}
                                    fill={getLevelColor(payload.SYS, "sys")}
                                    stroke={sysColor}
                                    strokeWidth={2}
                                />
                            );
                        }}
                    />

                    {/* DIA */}
                    <Line
                        type="monotone"
                        dataKey="DIA"
                        name="Rozkurczowe"
                        stroke={diaColor}
                        strokeWidth={2}
                        isAnimationActive={!exportMode}
                        animationDuration={1200}
                        dot={(props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") return null;

                            return (
                                <rect
                                    x={cx - 4}
                                    y={cy - 4}
                                    width={8}
                                    height={8}
                                    rx={1}
                                    fill={getLevelColor(payload.DIA, "dia")}
                                    stroke={diaColor}
                                    strokeWidth={2}
                                />
                            );
                        }}
                        activeDot={exportMode ? false : (props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") {
                                return null;
                            }

                            return (
                                <rect
                                    x={cx - 6}
                                    y={cy - 6}
                                    width={12}
                                    height={12}
                                    rx={2}
                                    fill={getLevelColor(payload.DIA, "dia")}
                                    stroke={diaColor}
                                    strokeWidth={2}
                                />
                            );
                        }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}