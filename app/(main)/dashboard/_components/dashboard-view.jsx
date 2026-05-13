"use client";

import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import {
    BriefcaseIcon,
    LineChart,
    TrendingUp,
    TrendingDown,
    Brain,
    CalendarClock,
    RefreshCw
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const DashboardView = ({ insights }) => {
    // Transform salary data for the chart and shuffle for natural visual appearance
    const salaryData = [...insights.salaryRanges]
        .map((range) => ({
            name: range.role,
            min: range.min / 1000,
            max: range.max / 1000,
            median: range.median / 1000,
        }))
        .sort(() => 0.5 - Math.random());

    const getDemandLevelColor = (level) => {
        switch (level.toLowerCase()) {
            case "high":
                return "bg-gradient-to-r from-emerald-400 to-green-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]";
            case "medium":
                return "bg-gradient-to-r from-yellow-400 to-orange-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]";
            case "low":
                return "bg-gradient-to-r from-red-400 to-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]";
            default:
                return "bg-gray-500";
        }
    };

    const getMarketOutlookInfo = (outlook) => {
        switch (outlook.toLowerCase()) {
            case "positive":
                return { icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" };
            case "neutral":
                return { icon: LineChart, color: "text-amber-500", bg: "bg-amber-500/10" };
            case "negative":
                return { icon: TrendingDown, color: "text-rose-500", bg: "bg-rose-500/10" };
            default:
                return { icon: LineChart, color: "text-gray-500", bg: "bg-gray-500/10" };
        }
    };

    const OutlookIcon = getMarketOutlookInfo(insights.marketOutlook).icon;
    const outlookColor = getMarketOutlookInfo(insights.marketOutlook).color;
    const outlookBg = getMarketOutlookInfo(insights.marketOutlook).bg;

    // Format dates using date-fns
    const lastUpdatedDate = format(new Date(insights.lastUpdated), "MMM dd, yyyy");
    const nextUpdateDistance = formatDistanceToNow(
        new Date(insights.nextUpdate),
        { addSuffix: true }
    );

    return (
        <div className="space-y-8 pb-10">
            {/* Dashboard Header Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                            Industry Insights
                        </h1>
                        <Badge variant="secondary" className="rounded-full px-4 py-1.5 bg-primary/20 text-primary border-primary/20 text-sm font-black uppercase tracking-tighter shadow-sm">
                            {insights.industry}
                        </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-muted-foreground font-medium">
                        <div className="flex items-center gap-2">
                            <CalendarClock className="w-4 h-4 text-primary" />
                            <span>Last Updated: {lastUpdatedDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            <span className="italic">Next update {nextUpdateDistance}</span>
                        </div>
                    </div>
                </div>
                <Link href="/onboarding">
                    <Button variant="outline" className="rounded-full px-8 h-12 font-bold border-white/10 hover:bg-primary/10 group shadow-lg">
                        <RefreshCw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                        Change Industry
                    </Button>
                </Link>
            </div>

            {/* Market Overview Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { title: "Market Outlook", val: insights.marketOutlook, icon: OutlookIcon, color: outlookColor, bg: outlookBg, desc: "Current hiring trend", delay: "delay-100" },
                    { title: "Industry Growth", val: `${insights.growthRate.toFixed(1)}%`, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/10", progress: insights.growthRate, delay: "delay-200" },
                    { title: "Demand Level", val: insights.demandLevel, icon: BriefcaseIcon, color: "text-purple-500", bg: "bg-purple-500/10", bar: true, delay: "delay-300" },
                    { title: "Top Skills", val: "Skills", icon: Brain, color: "text-primary", bg: "bg-primary/10", skills: true, delay: "delay-400" }
                ].map((item, idx) => (
                    <Card key={idx} className={`bg-card/30 backdrop-blur-lg border-white/5 shadow-lg hover:border-primary/30 hover:shadow-primary/5 transition-all duration-500 rounded-[2rem] overflow-hidden group animate-in fade-in slide-in-from-bottom-8 ${item.delay}`}>
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-xs font-bold tracking-[0.10em] text-muted-foreground uppercase">
                                {item.title}
                            </CardTitle>
                            <div className={`p-2.5 rounded-xl transition-all ${item.bg} group-hover:scale-110 group-hover:rotate-3 duration-500`}>
                                <item.icon className={`h-5 w-5 ${item.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            {item.skills ? (
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                    {insights.topSkills.slice(0, 3).map((skill) => (
                                        <Badge key={skill} variant="secondary" className="bg-primary/5 text-xs text-primary border-primary/10 hover:bg-primary/10 transition-colors font-bold px-3 py-0.5">
                                            {skill.split('(')[0].trim()}
                                        </Badge>
                                    ))}
                                    <span className="text-xs text-muted-foreground font-bold pl-1">+{insights.topSkills.length - 3} more</span>
                                </div>
                            ) : (
                                <div className="text-3xl font-extrabold tracking-tight capitalize">{item.val}</div>
                            )}
                            
                            {item.progress !== undefined && (
                                <div className="mt-4">
                                    <Progress value={item.progress} className="h-2 bg-blue-500/10 [&>div]:bg-gradient-to-r [&>div]:from-blue-400 [&>div]:to-blue-600" />
                                </div>
                            )}
                            {item.bar && (
                                <div className="mt-4">
                                    <div className={`h-2 w-full rounded-full ${getDemandLevelColor(insights.demandLevel)}`} />
                                </div>
                            )}
                            {item.desc && (
                                <p className="text-xs text-muted-foreground mt-3 font-medium opacity-80">
                                    {item.desc}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Salary Ranges Chart */}
            <Card className="bg-card/20 backdrop-blur-xl border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-12 delay-500 duration-1000">
                <CardHeader className="pb-8 space-y-1">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-3 border border-primary/20 animate-pulse">
                                <TrendingUp className="w-3.5 h-3.5" />
                                Salary Distribution
                            </div>
                            <CardTitle className="text-3xl font-black">Market Valuation</CardTitle>
                            <CardDescription className="text-base font-medium text-muted-foreground/80 mt-1">
                                National salary benchmarks for specialized industry roles <span className="text-foreground font-bold tracking-tight">(PKR in thousands)</span>.
                            </CardDescription>
                        </div>

                        {/* Custom Visual Legend Key */}
                        <div className="flex flex-wrap gap-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 shadow-inner">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-slate-400 shadow-[0_0_10px_rgba(148,163,184,0.5)]"></div>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Min (k)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Median (k)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]"></div>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Max (k)</span>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px] mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={salaryData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                                <defs>
                                    <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.6}/>
                                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.1}/>
                                    </linearGradient>
                                    <linearGradient id="colorMedian" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                                    </linearGradient>
                                    <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="10 10" stroke="#FFFFFF05" vertical={false} />
                                <XAxis 
                                    dataKey="name" 
                                    stroke="#888888" 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tick={{dy: 10}}
                                />
                                <YAxis 
                                    stroke="#888888" 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tickFormatter={(value) => `${value}k`} 
                                />
                                <Tooltip
                                    cursor={{fill: 'rgba(255,255,255,0.02)'}}
                                    content={({ active, payload, label }) => {
                                        if (active && payload && payload.length) {
                                            return (
                                                <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-2xl min-w-[220px] animate-in zoom-in-95 duration-200">
                                                    <p className="font-black text-lg mb-4 text-foreground border-b border-white/5 pb-2">{label}</p>
                                                    <div className="space-y-3">
                                                      {payload.map((item) => (
                                                          <div key={item.name} className="flex items-center justify-between gap-8">
                                                              <div className="flex items-center gap-3">
                                                                  <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]" style={{ backgroundColor: item.color === 'url(#colorMin)' ? '#94a3b8' : item.color === 'url(#colorMedian)' ? '#3b82f6' : '#8b5cf6' }}></div>
                                                                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{item.name}</span>
                                                              </div>
                                                              <span className="font-black text-sm text-foreground tabular-nums">Rs.{item.value}k</span>
                                                          </div>
                                                      ))}
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Bar dataKey="min" fill="url(#colorMin)" name="Minimum" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="median" fill="url(#colorMedian)" name="Median" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="max" fill="url(#colorMax)" name="Maximum" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Trends and Skills Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-card/20 backdrop-blur-xl border-white/5 shadow-xl rounded-[2.5rem] animate-in fade-in slide-in-from-left-8 delay-700 duration-1000">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold flex items-center gap-2">
                            <div className="p-2 rounded-xl bg-primary/10">
                                <TrendingUp className="w-5 h-5 text-primary" />
                            </div>
                            Industry Shift
                        </CardTitle>
                        <CardDescription className="text-sm uppercase tracking-widest font-bold opacity-70">Primary Market Drivers</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4">
                            {insights.keyTrends.map((trend, index) => (
                                <li key={index} className="flex items-start space-x-4 p-4 rounded-3xl bg-white/0 hover:bg-white/5 border border-transparent hover:border-white/5 transition-all group">
                                    <div className="mt-1 flex-shrink-0 size-11 rounded-2xl bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500 shadow-sm border border-primary/10">
                                      <span className="text-xs font-black">{index + 1}</span>
                                    </div>
                                    <p className="text-sm md:text-base font-semibold leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity pt-1">{trend}</p>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <Card className="bg-card/20 backdrop-blur-xl border-white/5 shadow-xl rounded-[2.5rem] animate-in fade-in slide-in-from-right-8 delay-700 duration-1000">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold flex items-center gap-2">
                            <div className="p-2 rounded-xl bg-blue-500/10">
                                <Brain className="w-5 h-5 text-blue-500" />
                            </div>
                            Strategic Skills
                        </CardTitle>
                        <CardDescription className="text-sm uppercase tracking-widest font-bold opacity-70">High-ROI Competencies</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-3 mt-2">
                            {insights.recommendedSkills.map((skill) => (
                                <Badge key={skill} variant="outline" className="px-5 py-2.5 rounded-2xl border-white/5 bg-white/5 hover:bg-primary hover:text-primary-foreground transition-all duration-300 text-sm font-bold shadow-sm cursor-default">
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                        
                        <div className="mt-8 p-8 rounded-[2rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent border border-primary/10 relative overflow-hidden group">
                           <div className="relative z-10">
                             <h4 className="font-black text-sm uppercase tracking-tighter mb-2">Pro Tip</h4>
                             <p className="text-sm text-muted-foreground leading-relaxed">Focusing on these top 3 skills could increase your market value by up to 25% in the current quarter.</p>
                           </div>
                           <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                              <Brain size={140} />
                           </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default DashboardView;
