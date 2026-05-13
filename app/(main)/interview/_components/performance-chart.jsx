"use client";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { LineChart as LineChartIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { format } from "date-fns";

export default function PerformanceChart({ assessments }) {
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        if (assessments) {
            const formattedData = assessments.map((assessment) => ({
                date: format(new Date(assessment.createdAt), "MMM dd"),
                score: assessment.quizScore,
            }));
            setChartData(formattedData);
        }
    }, [assessments]);

    return (
        <Card className="bg-card/20 backdrop-blur-xl border-white/10 shadow-2xl rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-12 delay-500 duration-1000">
            <CardHeader className="pb-8">
                <div className="flex items-center gap-3 mb-1">
                    <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                        <LineChartIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-black">Performance Trend</CardTitle>
                        <CardDescription className="text-sm font-medium text-muted-foreground/80">
                            Visual breakdown of your assessment accuracy over time
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[350px] mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={1} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="10 10" stroke="#FFFFFF05" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#888888', fontSize: 12, fontWeight: 500 }}
                                dy={10}
                            />
                            <YAxis 
                                domain={[0, 100]} 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#888888', fontSize: 12, fontWeight: 500 }}
                                tickFormatter={(value) => `${value}%`}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload?.length) {
                                        return (
                                            <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl min-w-[140px] animate-in zoom-in-95 duration-200">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                                                    {payload[0].payload.date}
                                                </p>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-foreground">Score</span>
                                                    <span className="text-xl font-black text-primary">{payload[0].value}%</span>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="score"
                                stroke="url(#lineGradient)"
                                strokeWidth={4}
                                dot={{ r: 6, fill: "var(--primary)", strokeWidth: 2, stroke: "#FFF" }}
                                activeDot={{ r: 8, stroke: "var(--primary)", strokeWidth: 4, fill: "#FFF" }}
                                animationDuration={2000}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
