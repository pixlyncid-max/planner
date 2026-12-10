import { Table2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Button } from '@/Components/ui/Button';

export interface MetricChartSeries {
    key: string;
    label: string;
    color?: string;
}

export type MetricChartDatum = Record<string, string | number>;

export interface MetricChartProps {
    title: string;
    data: MetricChartDatum[];
    xKey: string;
    series: MetricChartSeries[];
    type?: 'line' | 'bar';
    height?: number;
    comparisonLabel?: string;
}

const DEFAULT_COLORS = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
    'var(--chart-6)',
];

export function MetricChart({
    title,
    data,
    xKey,
    series,
    type = 'line',
    height = 220,
    comparisonLabel,
}: MetricChartProps) {
    const [showTable, setShowTable] = useState(false);

    return (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-[14px] leading-5 font-medium text-[var(--text)]">
                        {title}
                    </h3>
                    {comparisonLabel && (
                        <p className="mt-0.5 text-[12px] leading-4 text-[var(--text-muted)] tabular-nums">
                            {comparisonLabel}
                        </p>
                    )}
                </div>

                <Button
                    variant="ghost"
                    onClick={() => setShowTable((prev) => !prev)}
                    aria-pressed={showTable}
                >
                    {showTable ? (
                        <>
                            <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Lihat grafik</span>
                        </>
                    ) : (
                        <>
                            <Table2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Lihat sebagai tabel</span>
                        </>
                    )}
                </Button>
            </div>

            {showTable ? (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[13px] leading-5">
                        <thead>
                            <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                <th className="py-2 pr-3 font-medium">Periode</th>
                                {series.map((item) => (
                                    <th key={item.key} className="py-2 pl-3 text-right font-medium">
                                        {item.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row, idx) => (
                                <tr
                                    key={`${String(row[xKey])}-${idx}`}
                                    className="border-b border-[var(--border)] last:border-b-0"
                                >
                                    <td className="py-2 pr-3 text-[var(--text)]">
                                        {String(row[xKey] ?? '—')}
                                    </td>
                                    {series.map((item) => (
                                        <td
                                            key={item.key}
                                            className="py-2 pl-3 text-right text-[var(--text)] tabular-nums"
                                        >
                                            {typeof row[item.key] === 'number'
                                                ? Number(row[item.key]).toLocaleString('id-ID')
                                                : String(row[item.key] ?? '—')}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ height }}>
                    <ResponsiveContainer width="100%" height="100%">
                        {type === 'bar' ? (
                            <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey={xKey}
                                    stroke="var(--chart-axis)"
                                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={{ stroke: 'var(--border)' }}
                                />
                                <YAxis
                                    stroke="var(--chart-axis)"
                                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--surface)',
                                        borderColor: 'var(--border-strong)',
                                        borderRadius: 'var(--r-md)',
                                        color: 'var(--text)',
                                        fontSize: '12px',
                                        boxShadow: 'var(--shadow-float)',
                                    }}
                                />
                                {series.length > 1 && <Legend wrapperStyle={{ fontSize: '12px' }} />}
                                {series.map((item, idx) => (
                                    <Bar
                                        key={item.key}
                                        dataKey={item.key}
                                        name={item.label}
                                        fill={item.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length]}
                                        radius={[4, 4, 0, 0]}
                                    />
                                ))}
                            </BarChart>
                        ) : (
                            <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey={xKey}
                                    stroke="var(--chart-axis)"
                                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={{ stroke: 'var(--border)' }}
                                />
                                <YAxis
                                    stroke="var(--chart-axis)"
                                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--surface)',
                                        borderColor: 'var(--border-strong)',
                                        borderRadius: 'var(--r-md)',
                                        color: 'var(--text)',
                                        fontSize: '12px',
                                        boxShadow: 'var(--shadow-float)',
                                    }}
                                />
                                {series.length > 1 && <Legend wrapperStyle={{ fontSize: '12px' }} />}
                                {series.map((item, idx) => (
                                    <Line
                                        key={item.key}
                                        type="monotone"
                                        dataKey={item.key}
                                        name={item.label}
                                        stroke={item.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length]}
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                        activeDot={{ r: 5 }}
                                    />
                                ))}
                            </LineChart>
                        )}
                    </ResponsiveContainer>
                </div>
            )}
        </section>
    );
}
