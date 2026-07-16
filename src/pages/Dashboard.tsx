// import { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import * as XLSX from "xlsx";
// import {
//   Eye, Pencil, Copy, Trash2, Search, Plus, Bookmark,
//   Loader2, Download, Calendar, TrendingUp, AlertTriangle,
//   Settings2, Users, Globe, Home, BarChart3, ChevronUp,
//   ChevronDown, X, Award, MapPin, UserCheck, Layers,
//   ArrowUpRight, ArrowDownRight, ChevronsUpDown, PanelLeftOpen,
//   PanelLeftClose, RefreshCw, Minus, Filter, SlidersHorizontal,
//   MoreVertical, ChevronRight,
// } from "lucide-react";
// import {
//   AreaChart, Area, BarChart, Bar,
//   PieChart as RechartsPieChart, Pie, Cell,
//   RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
//   XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
//   ComposedChart, Line,
// } from "recharts";
// import { Logo } from "@/components/Logo";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog, AlertDialogAction, AlertDialogCancel,
//   AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
//   AlertDialogHeader, AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
// } from "@/components/ui/dialog";
// import { Badge } from "@/components/ui/badge";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Label } from "@/components/ui/label";
// import { Switch } from "@/components/ui/switch";
// import {
//   Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
// } from "@/components/ui/sheet";
// import { useToast } from "@/hooks/use-toast";
// import { getItineraries, deleteItinerary, duplicateItinerary } from "@/lib/itineraryService";
// import type { Itinerary } from "@/types/itinerary";

// // ─── Constants ────────────────────────────────────────────────────────────────

// const DELETE_PASSWORD = "Hari2324";
// const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// const DAY_NAMES   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// const GROUP_TYPE_META: Record<string, { label: string; color: string; emoji: string; short: string }> = {
//   FIT: { label: "Friends & Family", color: "#10b981", emoji: "👨‍👩‍👧", short: "F&F"    },
//   SCH: { label: "School",           color: "#f59e0b", emoji: "🏫",      short: "School"  },
//   CLG: { label: "College",          color: "#8b5cf6", emoji: "🎓",      short: "College" },
//   COR: { label: "Corporate",        color: "#3b82f6", emoji: "💼",      short: "Corp"    },
//   CPL: { label: "Couple",           color: "#f43f5e", emoji: "💑",      short: "Couple"  },
//   GD:  { label: "Group Departure",  color: "#06b6d4", emoji: "🚌",      short: "GD"      },
// };

// const C = { dom:"#10b981", intl:"#3b82f6", accent:"#f59e0b", rose:"#f43f5e", cyan:"#06b6d4", violet:"#8b5cf6" };

// const ALL_COLUMNS: { key: string; label: string; isArray?: boolean }[] = [
//   { key:"itineraryCode",label:"Itinerary Code"},{key:"clientName",label:"Client Name"},
//   { key:"consultantName",label:"Consultant Name"},{key:"consultantNumber",label:"Consultant Number"},
//   { key:"quotationDate",label:"Quotation Date"},{key:"destination",label:"Destination"},
//   { key:"duration",label:"Duration"},{key:"travelDate",label:"Travel Date"},
//   { key:"transportDetails",label:"Transport Details"},{key:"groupSize",label:"Group Size (Pax)"},
//   { key:"notes",label:"Notes",isArray:true},{key:"inclusions",label:"Inclusions",isArray:true},
//   { key:"exclusions",label:"Exclusions",isArray:true},{key:"termsConditions",label:"Terms & Conditions"},
//   { key:"cancellationPolicy",label:"Cancellation Policy"},{key:"dayPlans",label:"Day Plans",isArray:true},
//   { key:"pricingSlots",label:"Pricing Slots",isArray:true},
// ];

// const ALL_WIDGETS = [
//   {id:"kpi_total",       label:"Total Itineraries",      group:"KPI Cards"},
//   {id:"kpi_dom",         label:"Domestic Count",         group:"KPI Cards"},
//   {id:"kpi_intl",        label:"International Count",    group:"KPI Cards"},
//   {id:"kpi_today",       label:"Added Today",            group:"KPI Cards"},
//   {id:"kpi_month",       label:"This Month",             group:"KPI Cards"},
//   {id:"kpi_pax",         label:"Total Pax",              group:"KPI Cards"},
//   {id:"kpi_avg_pax",     label:"Avg Group Size",         group:"KPI Cards"},
//   {id:"kpi_top_dest",    label:"Top Destination",        group:"KPI Cards"},
//   {id:"kpi_top_consult", label:"Top Consultant",         group:"KPI Cards"},
//   {id:"kpi_top_group",   label:"Top Group Type",         group:"KPI Cards"},
//   {id:"chart_monthly",   label:"Monthly Trend (Area)",   group:"Charts"},
//   {id:"chart_monthlybar",label:"Monthly Grouped Bar",    group:"Charts"},
//   {id:"chart_weekly",    label:"7-Day Activity",         group:"Charts"},
//   {id:"chart_category",  label:"DOM vs INTL Donut",      group:"Charts"},
//   {id:"chart_grouptype", label:"Group Type Donut",       group:"Charts"},
//   {id:"chart_dest",      label:"Top Destinations",       group:"Charts"},
//   {id:"chart_pax",       label:"Pax by Category",        group:"Charts"},
//   {id:"chart_consultant",label:"Consultant Leaderboard", group:"Charts"},
//   {id:"chart_grouppax",  label:"Avg Pax per Group Type", group:"Charts"},
//   {id:"chart_radar",     label:"Group Type Radar",       group:"Charts"},
//   {id:"table_recent",    label:"Recent Activity Feed",   group:"Extras"},
// ];

// // ─── Helpers ──────────────────────────────────────────────────────────────────

// const getCategory = (code: string): "DOM"|"INTL"|"OTHER" =>
//   code.toUpperCase().includes("DOM") ? "DOM" : code.toUpperCase().includes("INTL") ? "INTL" : "OTHER";

// const getGroupType = (code: string): string => {
//   const u = code.toUpperCase();
//   for (const k of Object.keys(GROUP_TYPE_META)) if (u.includes(`-${k}-`)) return k;
//   return "OTHER";
// };

// const effectiveDate = (item: Itinerary): Date => {
//   const u = new Date(item.updatedAt), c = new Date(item.createdAt);
//   return u.getTime() - c.getTime() > 60_000 ? u : c;
// };

// const serializeField = (val: any): string => {
//   if (val == null) return "";
//   if (Array.isArray(val)) return val.map((v) => typeof v === "object" ? JSON.stringify(v) : String(v)).join(" | ");
//   if (val instanceof Date) return val.toLocaleDateString();
//   return String(val);
// };

// const topEntry = (arr: string[]): string => {
//   const map: Record<string,number> = {};
//   arr.forEach((v) => { if (v) map[v] = (map[v]||0)+1; });
//   return Object.entries(map).sort((a,b)=>b[1]-a[1])[0]?.[0]??"—";
// };

// // ─── Custom Tooltip ───────────────────────────────────────────────────────────

// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (!active || !payload?.length) return null;
//   return (
//     <div className="rounded-xl border bg-card shadow-xl px-4 py-3 text-sm min-w-[130px]">
//       {label && <p className="font-bold text-foreground mb-2 pb-1.5 border-b text-xs uppercase tracking-wide">{label}</p>}
//       {payload.map((p: any) => (
//         <div key={p.dataKey} className="flex items-center justify-between gap-4 py-0.5">
//           <div className="flex items-center gap-1.5">
//             <span className="w-2 h-2 rounded-full" style={{ background: p.color||p.fill }} />
//             <span className="text-muted-foreground text-xs">{p.name}</span>
//           </div>
//           <span className="font-bold text-foreground">{p.value}</span>
//         </div>
//       ))}
//     </div>
//   );
// };

// // ─── Chart Card ───────────────────────────────────────────────────────────────

// const ChartCard = ({ title, subtitle, children, className="" }: {
//   title: string; subtitle?: string; children: React.ReactNode; className?: string;
// }) => (
//   <div className={`rounded-2xl border bg-card shadow-sm p-4 sm:p-5 ${className}`}>
//     <div className="mb-4">
//       <p className="text-sm font-bold tracking-tight">{title}</p>
//       {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
//     </div>
//     {children}
//   </div>
// );

// // ─── Donut + Legend ───────────────────────────────────────────────────────────

// const DonutWithLegend = ({ data }: { data: { name: string; value: number; color: string; emoji?: string }[] }) => (
//   <>
//     <ResponsiveContainer width="100%" height={170}>
//       <RechartsPieChart>
//         <Pie data={data} cx="50%" cy="50%" innerRadius={46} outerRadius={72}
//           paddingAngle={3} dataKey="value"
//           label={({ percent }) => percent > 0.06 ? `${(percent*100).toFixed(0)}%` : ""}
//           labelLine={false}
//         >
//           {data.map((e) => <Cell key={e.name} fill={e.color} />)}
//         </Pie>
//         <Tooltip content={<CustomTooltip />} />
//       </RechartsPieChart>
//     </ResponsiveContainer>
//     <div className="space-y-1.5 mt-1">
//       {data.map((d) => (
//         <div key={d.name} className="flex items-center justify-between text-xs">
//           <div className="flex items-center gap-2">
//             <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
//             <span className="text-muted-foreground">{d.emoji ? `${d.emoji} ` : ""}{d.name}</span>
//           </div>
//           <span className="font-bold">{d.value}</span>
//         </div>
//       ))}
//     </div>
//   </>
// );

// // ─── KPI Card ─────────────────────────────────────────────────────────────────

// const KpiCard = ({ icon, label, value, sub, from, to, delta }: {
//   icon: React.ReactNode; label: string; value: number|string;
//   sub?: string; from: string; to: string; delta?: number;
// }) => (
//   <div
//     className="relative overflow-hidden rounded-2xl p-4 sm:p-5 text-white shadow-md group transition-transform hover:-translate-y-0.5 cursor-default"
//     style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
//   >
//     <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full opacity-10 bg-white" />
//     <div className="absolute right-3 top-3 sm:right-4 sm:top-4 opacity-20 scale-[1.4] sm:scale-[1.6] group-hover:opacity-30 transition-opacity">{icon}</div>
//     <div className="relative z-10">
//       <p className="text-2xl sm:text-[2rem] font-black tracking-tight leading-none">{value}</p>
//       <p className="text-xs sm:text-sm font-semibold opacity-90 mt-1.5 leading-tight">{label}</p>
//       {sub && <p className="text-[10px] sm:text-[11px] opacity-60 mt-0.5 truncate max-w-[150px] sm:max-w-[170px]">{sub}</p>}
//       {delta !== undefined && (
//         <div className="flex items-center gap-1 mt-1.5 text-xs font-semibold opacity-80">
//           {delta > 0 ? <ArrowUpRight className="h-3 w-3" /> : delta < 0 ? <ArrowDownRight className="h-3 w-3" /> : null}
//           {delta > 0 ? `+${delta}` : delta} vs last month
//         </div>
//       )}
//     </div>
//   </div>
// );

// // ─── Slicer Panel (shared content) ────────────────────────────────────────────

// interface Slicers {
//   region: "ALL"|"DOM"|"INTL"|"OTHER";
//   groupTypes: string[]; consultants: string[]; destinations: string[];
//   travelFrom: string; travelTo: string; quotFrom: string; quotTo: string;
//   paxMin: string; paxMax: string; search: string;
//   sortKey: string; sortDir: "asc"|"desc";
// }

// const DEFAULT_SLICERS: Slicers = {
//   region:"ALL", groupTypes:[], consultants:[], destinations:[],
//   travelFrom:"", travelTo:"", quotFrom:"", quotTo:"",
//   paxMin:"", paxMax:"", search:"", sortKey:"createdAt", sortDir:"desc",
// };

// const MultiCheckList = ({ items, selected, onToggle, maxH="max-h-36" }: {
//   items: string[]; selected: string[]; onToggle: (v:string)=>void; maxH?: string;
// }) => (
//   <div className={`space-y-0.5 ${maxH} overflow-y-auto`}>
//     {items.map((item) => (
//       <label key={item} className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${selected.includes(item) ? "bg-primary/8" : "hover:bg-muted/60"}`}>
//         <div
//           className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${selected.includes(item) ? "border-primary bg-primary" : "border-muted-foreground/30"}`}
//           onClick={() => onToggle(item)}
//         >
//           {selected.includes(item) && <span className="text-white text-[9px] font-bold leading-none">✓</span>}
//         </div>
//         <span className="text-xs truncate">{item}</span>
//       </label>
//     ))}
//   </div>
// );

// const SectionLabel = ({ children, onClear }: { children: React.ReactNode; onClear?: ()=>void }) => (
//   <div className="flex items-center justify-between mb-2">
//     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{children}</span>
//     {onClear && <button className="text-[10px] text-muted-foreground hover:text-destructive" onClick={onClear}>Clear</button>}
//   </div>
// );

// const SlicerContent = ({ slicers, setSlicers, consultantOptions, destinationOptions }: {
//   slicers: Slicers; setSlicers: (s:Slicers)=>void;
//   consultantOptions: string[]; destinationOptions: string[];
// }) => {
//   const set = (patch: Partial<Slicers>) => setSlicers({ ...slicers, ...patch });
//   const toggleArr = (key: "groupTypes"|"consultants"|"destinations", val: string) => {
//     const cur = slicers[key] as string[];
//     set({ [key]: cur.includes(val) ? cur.filter((v)=>v!==val) : [...cur,val] });
//   };
//   const activeCount = [slicers.region!=="ALL", slicers.groupTypes.length>0, slicers.consultants.length>0,
//     slicers.destinations.length>0, !!(slicers.travelFrom||slicers.travelTo),
//     !!(slicers.quotFrom||slicers.quotTo), !!(slicers.paxMin||slicers.paxMax)].filter(Boolean).length;

//   return (
//     <div className="space-y-5 p-1">
//       {activeCount > 0 && (
//         <button
//           onClick={() => setSlicers(DEFAULT_SLICERS)}
//           className="w-full text-xs text-destructive border border-destructive/30 rounded-lg py-1.5 hover:bg-destructive/10 transition-colors flex items-center justify-center gap-1"
//         >
//           <X className="h-3 w-3" /> Reset all {activeCount} slicer{activeCount > 1 ? "s" : ""}
//         </button>
//       )}

//       {/* Search */}
//       <div>
//         <SectionLabel>Search</SectionLabel>
//         <div className="relative">
//           <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
//           <Input className="pl-7 h-8 text-xs" placeholder="Client, destination, code…"
//             value={slicers.search} onChange={(e) => set({ search: e.target.value })} />
//           {slicers.search && <button className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => set({ search:"" })}><X className="h-3 w-3 text-muted-foreground" /></button>}
//         </div>
//       </div>

//       {/* Region */}
//       <div>
//         <SectionLabel>Region</SectionLabel>
//         <div className="grid grid-cols-2 gap-1">
//           {(["ALL","DOM","INTL","OTHER"] as const).map((r) => (
//             <button key={r} onClick={() => set({ region:r })}
//               className={`h-7 rounded-lg text-[11px] font-semibold border transition-all ${slicers.region===r ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted border-border"}`}>
//               {r==="ALL"?"All" : r==="DOM"?"🏠 DOM" : r==="INTL"?"✈️ Intl" : "◦ Other"}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Group Type */}
//       <div>
//         <SectionLabel onClear={slicers.groupTypes.length>0 ? ()=>set({groupTypes:[]}) : undefined}>Group Type</SectionLabel>
//         <div className="space-y-0.5">
//           {Object.entries(GROUP_TYPE_META).map(([code,meta]) => (
//             <label key={code} className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${slicers.groupTypes.includes(code) ? "bg-primary/8" : "hover:bg-muted/60"}`}>
//               <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${slicers.groupTypes.includes(code) ? "border-primary bg-primary" : "border-muted-foreground/30"}`}
//                 onClick={() => toggleArr("groupTypes",code)}>
//                 {slicers.groupTypes.includes(code) && <span className="text-white text-[9px] font-bold leading-none">✓</span>}
//               </div>
//               <span className="text-xs">{meta.emoji} {meta.label}</span>
//               <span className="ml-auto w-2 h-2 rounded-full shrink-0" style={{ background: meta.color }} />
//             </label>
//           ))}
//         </div>
//       </div>

//       {/* Consultant */}
//       {consultantOptions.length > 0 && (
//         <div>
//           <SectionLabel onClear={slicers.consultants.length>0 ? ()=>set({consultants:[]}) : undefined}>Consultant</SectionLabel>
//           <MultiCheckList items={consultantOptions} selected={slicers.consultants} onToggle={(v)=>toggleArr("consultants",v)} />
//         </div>
//       )}

//       {/* Destination */}
//       {destinationOptions.length > 0 && (
//         <div>
//           <SectionLabel onClear={slicers.destinations.length>0 ? ()=>set({destinations:[]}) : undefined}>Destination</SectionLabel>
//           <MultiCheckList items={destinationOptions} selected={slicers.destinations} onToggle={(v)=>toggleArr("destinations",v)} />
//         </div>
//       )}

//       {/* Travel Date */}
//       <div>
//         <SectionLabel onClear={(slicers.travelFrom||slicers.travelTo) ? ()=>set({travelFrom:"",travelTo:""}) : undefined}>Travel Date</SectionLabel>
//         <div className="space-y-1.5">
//           <div><Label className="text-[10px] text-muted-foreground">From</Label><Input type="date" className="h-7 text-xs mt-0.5" value={slicers.travelFrom} onChange={(e)=>set({travelFrom:e.target.value})} /></div>
//           <div><Label className="text-[10px] text-muted-foreground">To</Label><Input type="date" className="h-7 text-xs mt-0.5" value={slicers.travelTo} onChange={(e)=>set({travelTo:e.target.value})} /></div>
//         </div>
//       </div>

//       {/* Quotation Date */}
//       <div>
//         <SectionLabel onClear={(slicers.quotFrom||slicers.quotTo) ? ()=>set({quotFrom:"",quotTo:""}) : undefined}>Quotation Date</SectionLabel>
//         <div className="space-y-1.5">
//           <div><Label className="text-[10px] text-muted-foreground">From</Label><Input type="date" className="h-7 text-xs mt-0.5" value={slicers.quotFrom} onChange={(e)=>set({quotFrom:e.target.value})} /></div>
//           <div><Label className="text-[10px] text-muted-foreground">To</Label><Input type="date" className="h-7 text-xs mt-0.5" value={slicers.quotTo} onChange={(e)=>set({quotTo:e.target.value})} /></div>
//         </div>
//       </div>

//       {/* Pax Range */}
//       <div>
//         <SectionLabel onClear={(slicers.paxMin||slicers.paxMax) ? ()=>set({paxMin:"",paxMax:""}) : undefined}>Group Size (Pax)</SectionLabel>
//         <div className="flex gap-2 items-center">
//           <Input type="number" min="1" placeholder="Min" className="h-7 text-xs" value={slicers.paxMin} onChange={(e)=>set({paxMin:e.target.value})} />
//           <Minus className="h-3 w-3 text-muted-foreground shrink-0" />
//           <Input type="number" min="1" placeholder="Max" className="h-7 text-xs" value={slicers.paxMax} onChange={(e)=>set({paxMax:e.target.value})} />
//         </div>
//       </div>

//       {/* Sort */}
//       <div>
//         <SectionLabel>Sort By</SectionLabel>
//         <select value={slicers.sortKey} onChange={(e)=>set({sortKey:e.target.value})}
//           className="w-full h-8 rounded-md border bg-background px-2 text-xs mb-1.5">
//           <option value="createdAt">Created Date</option>
//           <option value="travelDate">Travel Date</option>
//           <option value="quotationDate">Quotation Date</option>
//           <option value="clientName">Client Name</option>
//           <option value="destination">Destination</option>
//           <option value="groupSize">Group Size</option>
//           <option value="consultantName">Consultant</option>
//         </select>
//         <div className="flex gap-1">
//           {(["asc","desc"] as const).map((dir) => (
//             <button key={dir} onClick={()=>set({sortDir:dir})}
//               className={`flex-1 h-7 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1 transition-colors ${slicers.sortDir===dir ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"}`}>
//               {dir==="asc" ? <><ChevronUp className="h-3 w-3"/>Asc</> : <><ChevronDown className="h-3 w-3"/>Desc</>}
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Desktop Slicer Sidebar ───────────────────────────────────────────────────

// const SlicerSidebar = ({ open, slicers, setSlicers, consultantOptions, destinationOptions }: {
//   open: boolean; slicers: Slicers; setSlicers: (s:Slicers)=>void;
//   consultantOptions: string[]; destinationOptions: string[];
// }) => {
//   const activeCount = [slicers.region!=="ALL", slicers.groupTypes.length>0, slicers.consultants.length>0,
//     slicers.destinations.length>0, !!(slicers.travelFrom||slicers.travelTo),
//     !!(slicers.quotFrom||slicers.quotTo), !!(slicers.paxMin||slicers.paxMax)].filter(Boolean).length;

//   return (
//     <aside className={`hidden lg:flex shrink-0 transition-all duration-300 overflow-hidden border-r ${open ? "w-64" : "w-0"}`}>
//       <div className="w-64 h-full bg-card overflow-y-auto flex flex-col">
//         <div className="sticky top-0 bg-card z-10 px-4 py-3 border-b flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
//             <span className="text-xs font-bold tracking-tight">Slicers</span>
//             {activeCount > 0 && <Badge className="h-4 px-1.5 text-[9px]">{activeCount}</Badge>}
//           </div>
//           {activeCount > 0 && (
//             <button onClick={() => setSlicers(DEFAULT_SLICERS)} className="text-[10px] text-muted-foreground hover:text-destructive flex items-center gap-1">
//               <X className="h-2.5 w-2.5" /> Reset
//             </button>
//           )}
//         </div>
//         <div className="p-4 flex-1">
//           <SlicerContent slicers={slicers} setSlicers={setSlicers} consultantOptions={consultantOptions} destinationOptions={destinationOptions} />
//         </div>
//       </div>
//     </aside>
//   );
// };

// // ─── Download Modal ───────────────────────────────────────────────────────────

// const DownloadModal = ({ open, onClose, itineraries }: { open:boolean; onClose:()=>void; itineraries:Itinerary[] }) => {
//   const { toast } = useToast();
//   const [fromDate,setFromDate] = useState(""); const [toDate,setToDate] = useState("");
//   const [selectedCols,setSelectedCols] = useState<string[]>(ALL_COLUMNS.map((c)=>c.key));
//   const toggleCol = (key:string) => setSelectedCols((p)=>p.includes(key)?p.filter((k)=>k!==key):[...p,key]);
//   const filtered = useMemo(()=>itineraries.filter((item)=>{
//     const d=effectiveDate(item), from=fromDate?new Date(fromDate):null;
//     const to=toDate?(()=>{const dt=new Date(toDate);dt.setHours(23,59,59,999);return dt;})():null;
//     if(from&&d<from)return false; if(to&&d>to)return false; return true;
//   }),[itineraries,fromDate,toDate]);
//   const domRows=filtered.filter((i)=>getCategory(i.itineraryCode)==="DOM");
//   const intlRows=filtered.filter((i)=>getCategory(i.itineraryCode)==="INTL");
//   const buildSheet=(rows:Itinerary[])=>{
//     const cols=ALL_COLUMNS.filter((c)=>selectedCols.includes(c.key));
//     const ws=XLSX.utils.aoa_to_sheet([cols.map((c)=>c.label),...rows.map((item)=>cols.map(({key})=>serializeField((item as any)[key])))]);
//     const range=XLSX.utils.decode_range(ws["!ref"]||"A1");
//     for(let c=range.s.c;c<=range.e.c;c++){const addr=XLSX.utils.encode_cell({r:0,c});if(ws[addr])ws[addr].s={font:{bold:true}};}
//     return ws;
//   };
//   const handleDownload=()=>{
//     if(!filtered.length){toast({title:"No itineraries in range",variant:"destructive"});return;}
//     if(!selectedCols.length){toast({title:"Select at least one column",variant:"destructive"});return;}
//     const wb=XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb,buildSheet(domRows),"Domestic");
//     XLSX.utils.book_append_sheet(wb,buildSheet(intlRows),"International");
//     XLSX.writeFile(wb,`itineraries_export_${Date.now()}.xlsx`);
//     toast({title:`Exported ${filtered.length} records — ${domRows.length} DOM · ${intlRows.length} INTL`});
//     onClose();
//   };
//   return (
//     <Dialog open={open} onOpenChange={onClose}>
//       <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto w-[calc(100vw-2rem)] sm:w-full">
//         <DialogHeader><DialogTitle className="flex items-center gap-2"><Download className="h-5 w-5 text-primary"/>Export to Excel</DialogTitle></DialogHeader>
//         <div className="space-y-5">
//           <div>
//             <p className="text-sm font-medium mb-3">Filter by Effective Date</p>
//             <div className="grid grid-cols-2 gap-3">
//               <div><Label className="text-xs text-muted-foreground">From</Label><Input type="date" value={fromDate} onChange={(e)=>setFromDate(e.target.value)} className="mt-1"/></div>
//               <div><Label className="text-xs text-muted-foreground">To</Label><Input type="date" value={toDate} onChange={(e)=>setToDate(e.target.value)} className="mt-1"/></div>
//             </div>
//           </div>
//           <div className="grid grid-cols-3 gap-2 text-center">
//             {[{label:"Total",val:filtered.length,cls:"text-foreground"},{label:"🏠 Domestic",val:domRows.length,cls:"text-emerald-600"},{label:"✈️ Intl",val:intlRows.length,cls:"text-blue-600"}].map(({label,val,cls})=>(
//               <div key={label} className="rounded-xl border bg-muted/30 p-3"><p className={`text-2xl font-bold ${cls}`}>{val}</p><p className="text-xs text-muted-foreground mt-0.5">{label}</p></div>
//             ))}
//           </div>
//           <div className="space-y-2">
//             <div className="flex items-center justify-between">
//               <Label className="text-sm font-medium">Columns to Export</Label>
//               <div className="flex gap-3 text-xs">
//                 <button className="text-primary underline" onClick={()=>setSelectedCols(ALL_COLUMNS.map((c)=>c.key))}>All</button>
//                 <span className="text-muted-foreground">|</span>
//                 <button className="text-muted-foreground underline" onClick={()=>setSelectedCols([])}>None</button>
//               </div>
//             </div>
//             <div className="rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
//               {ALL_COLUMNS.map(({key,label,isArray})=>(
//                 <div key={key} className="flex items-start gap-2 cursor-pointer" onClick={()=>toggleCol(key)}>
//                   <Checkbox checked={selectedCols.includes(key)} id={`col-${key}`} className="mt-0.5 shrink-0"/>
//                   <label htmlFor={`col-${key}`} className="text-sm cursor-pointer leading-tight select-none">{label}{isArray&&<span className="ml-1 text-[10px] text-muted-foreground">[arr]</span>}</label>
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-700">📊 Excel will have 2 sheets: Domestic · International</div>
//         </div>
//         <DialogFooter className="pt-2 flex-col sm:flex-row gap-2">
//           <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Cancel</Button>
//           <Button onClick={handleDownload} disabled={!selectedCols.length} className="w-full sm:w-auto"><Download className="mr-2 h-4 w-4"/>Download Excel</Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // ─── Delete All Modal ─────────────────────────────────────────────────────────

// const DeleteAllModal = ({ open,onClose,onDeleted,itineraries }: { open:boolean;onClose:()=>void;onDeleted:()=>void;itineraries:Itinerary[] }) => {
//   const {toast}=useToast();
//   const [fromDate,setFromDate]=useState(""); const [toDate,setToDate]=useState("");
//   const [password,setPassword]=useState(""); const [step,setStep]=useState<1|2>(1);
//   const [loading,setLoading]=useState(false); const [pwError,setPwError]=useState(false);
//   const reset=()=>{setFromDate("");setToDate("");setPassword("");setStep(1);setPwError(false);};
//   const handleClose=()=>{reset();onClose();};
//   const toDeleteList=useMemo(()=>{
//     let f=itineraries;
//     if(fromDate)f=f.filter((i)=>new Date(i.createdAt)>=new Date(fromDate));
//     if(toDate){const to=new Date(toDate);to.setHours(23,59,59,999);f=f.filter((i)=>new Date(i.createdAt)<=to);}
//     return f;
//   },[itineraries,fromDate,toDate]);
//   const handlePasswordSubmit=async()=>{
//     if(password!==DELETE_PASSWORD){setPwError(true);return;}
//     setLoading(true);
//     try{await Promise.all(toDeleteList.map((i)=>deleteItinerary(i.id!)));toast({title:`${toDeleteList.length} deleted`});onDeleted();handleClose();}
//     catch{toast({title:"Error deleting",variant:"destructive"});}
//     finally{setLoading(false);}
//   };
//   return (
//     <Dialog open={open} onOpenChange={handleClose}>
//       <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
//         <DialogHeader><DialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-5 w-5"/>Delete Itineraries</DialogTitle></DialogHeader>
//         {step===1?(
//           <div className="space-y-4">
//             <p className="text-sm text-muted-foreground">Select date range or leave blank to target all.</p>
//             <div className="grid grid-cols-2 gap-3">
//               <div><Label className="text-xs text-muted-foreground">From</Label><Input type="date" value={fromDate} onChange={(e)=>setFromDate(e.target.value)} className="mt-1"/></div>
//               <div><Label className="text-xs text-muted-foreground">To</Label><Input type="date" value={toDate} onChange={(e)=>setToDate(e.target.value)} className="mt-1"/></div>
//             </div>
//             <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3"><p className="text-sm font-semibold text-destructive">{toDeleteList.length} itinerary(s) will be deleted</p></div>
//             <DialogFooter className="flex-col sm:flex-row gap-2"><Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">Cancel</Button><Button variant="destructive" disabled={!toDeleteList.length} onClick={()=>setStep(2)} className="w-full sm:w-auto">Continue →</Button></DialogFooter>
//           </div>
//         ):(
//           <div className="space-y-4">
//             <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-4"><p className="font-bold text-destructive text-sm">⚠️ Permanently delete {toDeleteList.length} itinerary(s)?</p></div>
//             <div><Label>Administrator Password</Label><Input type="password" value={password} onChange={(e)=>{setPassword(e.target.value);setPwError(false);}} className={`mt-1 ${pwError?"border-destructive":""}`} onKeyDown={(e)=>e.key==="Enter"&&handlePasswordSubmit()}/>{pwError&&<p className="text-xs text-destructive mt-1">Incorrect password.</p>}</div>
//             <DialogFooter className="flex-col sm:flex-row gap-2">
//               <Button variant="outline" onClick={()=>setStep(1)} className="w-full sm:w-auto">← Back</Button>
//               <Button variant="destructive" disabled={loading||!password} onClick={handlePasswordSubmit} className="w-full sm:w-auto">
//                 {loading?<Loader2 className="mr-2 h-4 w-4 animate-spin"/>:<Trash2 className="mr-2 h-4 w-4"/>}Delete Now
//               </Button>
//             </DialogFooter>
//           </div>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// };

// // ─── Widget Customizer ────────────────────────────────────────────────────────

// const WidgetCustomizer = ({ open,onClose,enabled,setEnabled }: { open:boolean;onClose:()=>void;enabled:string[];setEnabled:(v:string[])=>void }) => {
//   const groups=[...new Set(ALL_WIDGETS.map((w)=>w.group))];
//   return (
//     <Dialog open={open} onOpenChange={onClose}>
//       <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto w-[calc(100vw-2rem)] sm:w-full">
//         <DialogHeader><DialogTitle className="flex items-center gap-2"><Settings2 className="h-5 w-5"/>Customize Dashboard</DialogTitle></DialogHeader>
//         <div className="space-y-5">
//           {groups.map((group)=>(
//             <div key={group}>
//               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{group}</p>
//               <div className="space-y-1.5">
//                 {ALL_WIDGETS.filter((w)=>w.group===group).map((widget)=>(
//                   <div key={widget.id} className="flex items-center justify-between py-1">
//                     <Label htmlFor={`w-${widget.id}`} className="text-sm cursor-pointer">{widget.label}</Label>
//                     <Switch id={`w-${widget.id}`} checked={enabled.includes(widget.id)} onCheckedChange={(c)=>setEnabled(c?[...enabled,widget.id]:enabled.filter((id)=>id!==widget.id))}/>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>
//         <DialogFooter className="flex-col sm:flex-row gap-2">
//           <Button variant="outline" onClick={()=>setEnabled(ALL_WIDGETS.map((w)=>w.id))} className="w-full sm:w-auto">Reset to Default</Button>
//           <Button onClick={onClose} className="w-full sm:w-auto">Done</Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // ─── Recent Feed ──────────────────────────────────────────────────────────────

// const RecentFeed = ({ itineraries }: { itineraries: Itinerary[] }) => {
//   const recent=[...itineraries].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).slice(0,10);
//   return (
//     <ChartCard title="Recent Activity" subtitle="Latest 10 itineraries">
//       <div className="divide-y">
//         {recent.map((item,i)=>{
//           const gt=getGroupType(item.itineraryCode), meta=GROUP_TYPE_META[gt], cat=getCategory(item.itineraryCode);
//           return (
//             <div key={item.id} className="flex items-center gap-3 py-2.5">
//               <span className="text-xs font-bold text-muted-foreground w-5 shrink-0 tabular-nums">#{i+1}</span>
//               <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0 ${cat==="DOM"?"bg-emerald-100":"bg-blue-100"}`}>{meta?.emoji??(cat==="DOM"?"🏠":"✈️")}</div>
//               <div className="flex-1 min-w-0">
//                 <p className="text-sm font-semibold truncate">{item.clientName}</p>
//                 <p className="text-[10px] text-muted-foreground font-mono truncate">{item.itineraryCode}</p>
//               </div>
//               <div className="text-right shrink-0">
//                 <p className="text-xs font-bold">{item.groupSize} pax</p>
//                 <p className="text-[10px] text-muted-foreground">{new Date(item.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</p>
//               </div>
//             </div>
//           );
//         })}
//         {!recent.length&&<p className="text-sm text-muted-foreground text-center py-6">No itineraries yet</p>}
//       </div>
//     </ChartCard>
//   );
// };

// // ─── Mobile Row Card ──────────────────────────────────────────────────────────

// const MobileItineraryCard = ({ item, onView, onEdit, onDuplicate, onDelete, loading }: {
//   item: Itinerary;
//   onView: () => void; onEdit: () => void; onDuplicate: () => void; onDelete: () => void;
//   loading: boolean;
// }) => {
//   const cat = getCategory(item.itineraryCode);
//   const gt = getGroupType(item.itineraryCode);
//   const meta = GROUP_TYPE_META[gt];

//   return (
//     <div className="rounded-2xl border bg-card p-4 shadow-sm space-y-3">
//       <div className="flex items-start justify-between gap-2">
//         <div className="min-w-0">
//           <p className="font-bold text-sm truncate">{item.clientName}</p>
//           <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{item.itineraryCode}</p>
//         </div>
//         <div className="flex items-center gap-1 shrink-0">
//           <Badge variant="outline" className={cat==="DOM"?"border-emerald-400 text-emerald-700 bg-emerald-50 text-[10px]":cat==="INTL"?"border-blue-400 text-blue-700 bg-blue-50 text-[10px]":"border-violet-400 text-violet-700 bg-violet-50 text-[10px]"}>
//             {cat==="DOM"?"🏠 DOM":cat==="INTL"?"✈️ INTL":"◦ Other"}
//           </Badge>
//         </div>
//       </div>

//       <div className="grid grid-cols-2 gap-2 text-xs">
//         <div className="flex items-center gap-1.5 text-muted-foreground">
//           <MapPin className="h-3 w-3 shrink-0" />
//           <span className="truncate">{item.destination}</span>
//         </div>
//         <div className="flex items-center gap-1.5 text-muted-foreground">
//           <Users className="h-3 w-3 shrink-0" />
//           <span>{item.groupSize} pax · {item.duration}</span>
//         </div>
//         <div className="flex items-center gap-1.5 text-muted-foreground">
//           <Calendar className="h-3 w-3 shrink-0" />
//           <span>{new Date(item.travelDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</span>
//         </div>
//         {meta && (
//           <div className="flex items-center gap-1.5">
//             <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border font-semibold"
//               style={{borderColor:meta.color+"55",color:meta.color,background:meta.color+"12"}}>
//               {meta.emoji} {meta.short}
//             </span>
//           </div>
//         )}
//       </div>

//       {item.consultantName && (
//         <p className="text-[10px] text-muted-foreground">Consultant: <span className="font-medium text-foreground">{item.consultantName}</span></p>
//       )}

//       <div className="flex gap-1.5 pt-1 border-t">
//         <Button variant="outline" size="sm" className="flex-1 h-8 text-xs gap-1" onClick={onView}><Eye className="h-3 w-3"/>View</Button>
//         <Button variant="outline" size="sm" className="flex-1 h-8 text-xs gap-1" onClick={onEdit}><Pencil className="h-3 w-3"/>Edit</Button>
//         <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={loading} onClick={onDuplicate}>
//           {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : <Copy className="h-3.5 w-3.5"/>}
//         </Button>
//         <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={onDelete}>
//           <Trash2 className="h-3.5 w-3.5"/>
//         </Button>
//       </div>
//     </div>
//   );
// };

// // ─── Main Dashboard ───────────────────────────────────────────────────────────

// const DEFAULT_WIDGETS = ALL_WIDGETS.map((w)=>w.id);

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const { toast } = useToast();

//   const [itineraries,    setItineraries]    = useState<Itinerary[]>([]);
//   const [loading,        setLoading]        = useState(true);
//   const [slicers,        setSlicers]        = useState<Slicers>(DEFAULT_SLICERS);
//   const [sidebarOpen,    setSidebarOpen]    = useState(true);
//   const [deleteId,       setDeleteId]       = useState<string|null>(null);
//   const [actionLoading,  setActionLoading]  = useState<string|null>(null);
//   const [showDownload,   setShowDownload]   = useState(false);
//   const [showDeleteAll,  setShowDeleteAll]  = useState(false);
//   const [showCustomize,  setShowCustomize]  = useState(false);
//   const [enabledWidgets, setEnabledWidgets] = useState<string[]>(DEFAULT_WIDGETS);
//   const [mobileSlicerOpen, setMobileSlicerOpen] = useState(false);

//   const loadItineraries = useCallback(async () => {
//     try { setLoading(true); setItineraries(await getItineraries()); }
//     catch { toast({ title:"Error loading itineraries", variant:"destructive" }); }
//     finally { setLoading(false); }
//   }, [toast]);

//   useEffect(() => { loadItineraries(); }, [loadItineraries]);

//   const handleDelete = async () => {
//     if (!deleteId) return;
//     try { setActionLoading(deleteId); await deleteItinerary(deleteId); setItineraries((p)=>p.filter((i)=>i.id!==deleteId)); toast({title:"Deleted"}); }
//     catch { toast({title:"Error",variant:"destructive"}); }
//     finally { setActionLoading(null); setDeleteId(null); }
//   };

//   const handleDuplicate = async (id: string) => {
//     try { setActionLoading(id); await duplicateItinerary(id); await loadItineraries(); toast({title:"Duplicated"}); }
//     catch { toast({title:"Error",variant:"destructive"}); }
//     finally { setActionLoading(null); }
//   };

//   const filtered = useMemo(() => itineraries.filter((item) => {
//     const q = slicers.search.toLowerCase();
//     if (q && !(item.clientName.toLowerCase().includes(q)||item.destination.toLowerCase().includes(q)||
//       item.itineraryCode.toLowerCase().includes(q)||item.consultantName?.toLowerCase().includes(q))) return false;
//     if (slicers.region!=="ALL" && getCategory(item.itineraryCode)!==slicers.region) return false;
//     if (slicers.groupTypes.length && !slicers.groupTypes.includes(getGroupType(item.itineraryCode))) return false;
//     if (slicers.consultants.length && !slicers.consultants.includes(item.consultantName)) return false;
//     if (slicers.destinations.length && !slicers.destinations.includes(item.destination)) return false;
//     if (slicers.travelFrom && new Date(item.travelDate)<new Date(slicers.travelFrom)) return false;
//     if (slicers.travelTo){const to=new Date(slicers.travelTo);to.setHours(23,59,59,999);if(new Date(item.travelDate)>to)return false;}
//     if (slicers.quotFrom && new Date(item.quotationDate??item.createdAt)<new Date(slicers.quotFrom)) return false;
//     if (slicers.quotTo){const to=new Date(slicers.quotTo);to.setHours(23,59,59,999);if(new Date(item.quotationDate??item.createdAt)>to)return false;}
//     const pax=Number(item.groupSize)||0;
//     if (slicers.paxMin && pax<Number(slicers.paxMin)) return false;
//     if (slicers.paxMax && pax>Number(slicers.paxMax)) return false;
//     return true;
//   }), [itineraries, slicers]);

//   const sortedFiltered = useMemo(() => [...filtered].sort((a,b) => {
//     let av: any=(a as any)[slicers.sortKey], bv: any=(b as any)[slicers.sortKey];
//     if (slicers.sortKey==="groupSize"){av=Number(av);bv=Number(bv);}
//     else if (typeof av==="string" && (slicers.sortKey.includes("Date")||slicers.sortKey.includes("At"))){av=new Date(av).getTime();bv=new Date(bv).getTime();}
//     if (typeof av==="number") return slicers.sortDir==="asc"?av-bv:bv-av;
//     return slicers.sortDir==="asc"?String(av??"").localeCompare(String(bv??"")):String(bv??"").localeCompare(String(av??""));
//   }), [filtered, slicers.sortKey, slicers.sortDir]);

//   const now = new Date();
//   const dom   = useMemo(()=>filtered.filter((i)=>getCategory(i.itineraryCode)==="DOM"),[filtered]);
//   const intl  = useMemo(()=>filtered.filter((i)=>getCategory(i.itineraryCode)==="INTL"),[filtered]);
//   const other = useMemo(()=>filtered.filter((i)=>getCategory(i.itineraryCode)==="OTHER"),[filtered]);
//   const todayCount = useMemo(()=>filtered.filter((i)=>new Date(i.createdAt).toDateString()===now.toDateString()).length,[filtered]);
//   const monthCount = useMemo(()=>filtered.filter((i)=>{const d=new Date(i.createdAt);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}).length,[filtered]);
//   const lastMonthCount = useMemo(()=>{const lm=new Date(now.getFullYear(),now.getMonth()-1,1);return itineraries.filter((i)=>{const d=new Date(i.createdAt);return d.getMonth()===lm.getMonth()&&d.getFullYear()===lm.getFullYear();}).length;},[itineraries]);
//   const totalPax = useMemo(()=>filtered.reduce((a,i)=>a+(Number(i.groupSize)||0),0),[filtered]);
//   const avgPax = filtered.length ? Math.round(totalPax/filtered.length*10)/10 : 0;
//   const topDest = useMemo(()=>topEntry(filtered.map((i)=>i.destination)),[filtered]);
//   const topConsult = useMemo(()=>topEntry(filtered.map((i)=>i.consultantName)),[filtered]);
//   const topGroupRaw = useMemo(()=>topEntry(filtered.map((i)=>getGroupType(i.itineraryCode))),[filtered]);
//   const topGroup = GROUP_TYPE_META[topGroupRaw]?.label ?? topGroupRaw;

//   const monthlyData = useMemo(()=>Array.from({length:6},(_,idx)=>{
//     const d=new Date(now.getFullYear(),now.getMonth()-(5-idx),1);
//     const items=filtered.filter((it)=>{const cd=new Date(it.createdAt);return cd.getMonth()===d.getMonth()&&cd.getFullYear()===d.getFullYear();});
//     return {month:MONTH_NAMES[d.getMonth()],DOM:items.filter((it)=>getCategory(it.itineraryCode)==="DOM").length,INTL:items.filter((it)=>getCategory(it.itineraryCode)==="INTL").length,Total:items.length};
//   }),[filtered]);

//   const weeklyData = useMemo(()=>Array.from({length:7},(_,idx)=>{
//     const d=new Date();d.setDate(d.getDate()-(6-idx));d.setHours(0,0,0,0);
//     const next=new Date(d);next.setDate(next.getDate()+1);
//     return {day:DAY_NAMES[d.getDay()],count:filtered.filter((it)=>{const cd=new Date(it.createdAt);return cd>=d&&cd<next;}).length};
//   }),[filtered]);

//   const destData = useMemo(()=>{
//     const map: Record<string,number>={};
//     filtered.forEach((i)=>{map[i.destination]=(map[i.destination]||0)+1;});
//     return Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,count])=>({name:name.length>11?name.slice(0,11)+"…":name,count}));
//   },[filtered]);

//   const paxData=[
//     {name:"Domestic",pax:dom.reduce((a,i)=>a+(Number(i.groupSize)||0),0)},
//     {name:"International",pax:intl.reduce((a,i)=>a+(Number(i.groupSize)||0),0)},
//   ];

//   const consultantData = useMemo(()=>{
//     const map: Record<string,number>={};
//     filtered.forEach((i)=>{if(i.consultantName)map[i.consultantName]=(map[i.consultantName]||0)+1;});
//     return Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,count])=>({name:name.length>16?name.slice(0,16)+"…":name,count}));
//   },[filtered]);

//   const groupTypeData = useMemo(()=>Object.entries(GROUP_TYPE_META).map(([code,meta])=>({
//     name:meta.label,short:meta.short,emoji:meta.emoji,color:meta.color,
//     value:filtered.filter((i)=>getGroupType(i.itineraryCode)===code).length,
//   })).filter((d)=>d.value>0),[filtered]);

//   const avgPaxByGroup = useMemo(()=>Object.entries(GROUP_TYPE_META).map(([code,meta])=>{
//     const items=filtered.filter((i)=>getGroupType(i.itineraryCode)===code);
//     const avg=items.length?Math.round(items.reduce((a,i)=>a+(Number(i.groupSize)||0),0)/items.length*10)/10:0;
//     return {name:meta.short,avg,color:meta.color,count:items.length};
//   }).filter((d)=>d.count>0),[filtered]);

//   const radarData = useMemo(()=>Object.entries(GROUP_TYPE_META).map(([code,meta])=>({
//     subject:meta.short,count:filtered.filter((i)=>getGroupType(i.itineraryCode)===code).length,
//   })),[filtered]);

//   const pieData=[
//     {name:"Domestic",value:dom.length,color:C.dom},
//     {name:"International",value:intl.length,color:C.intl},
//     {name:"Other",value:other.length,color:C.violet},
//   ].filter((d)=>d.value>0);

//   const consultantOptions = useMemo(()=>[...new Set(itineraries.map((i)=>i.consultantName).filter(Boolean))].sort(),[itineraries]);
//   const destinationOptions = useMemo(()=>[...new Set(itineraries.map((i)=>i.destination).filter(Boolean))].sort(),[itineraries]);

//   const activeSlicerCount = [slicers.region!=="ALL",slicers.groupTypes.length>0,slicers.consultants.length>0,
//     slicers.destinations.length>0,!!(slicers.travelFrom||slicers.travelTo),
//     !!(slicers.quotFrom||slicers.quotTo),!!(slicers.paxMin||slicers.paxMax)].filter(Boolean).length;

//   const w = (id: string) => enabledWidgets.includes(id);

//   const CategoryBadge = ({ code }: { code: string }) => {
//     const cat=getCategory(code);
//     return <Badge variant="outline" className={cat==="DOM"?"border-emerald-400 text-emerald-700 bg-emerald-50 font-semibold text-[11px]":cat==="INTL"?"border-blue-400 text-blue-700 bg-blue-50 font-semibold text-[11px]":"border-violet-400 text-violet-700 bg-violet-50 font-semibold text-[11px]"}>
//       {cat==="DOM"?"🏠 DOM":cat==="INTL"?"✈️ INTL":"◦ Other"}
//     </Badge>;
//   };

//   const GroupTypeBadge = ({ code }: { code: string }) => {
//     const gt=getGroupType(code), meta=GROUP_TYPE_META[gt];
//     if (!meta) return null;
//     return <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border font-semibold"
//       style={{borderColor:meta.color+"55",color:meta.color,background:meta.color+"12"}}>{meta.emoji} {meta.short}</span>;
//   };

//   const SortableHead = ({ col, label }: { col: string; label: string }) => (
//     <TableHead className="font-bold text-xs uppercase tracking-wide cursor-pointer select-none hover:bg-muted/60 transition-colors whitespace-nowrap"
//       onClick={()=>setSlicers((s)=>({...s,sortKey:col,sortDir:s.sortKey===col&&s.sortDir==="asc"?"desc":"asc"}))}>
//       <div className="flex items-center gap-1">
//         {label}
//         {slicers.sortKey===col
//           ?(slicers.sortDir==="asc"?<ChevronUp className="h-3.5 w-3.5 text-primary"/>:<ChevronDown className="h-3.5 w-3.5 text-primary"/>)
//           :<ChevronsUpDown className="h-3 w-3 text-muted-foreground/40"/>}
//       </div>
//     </TableHead>
//   );

//   const showAnyKpi = ["kpi_total","kpi_dom","kpi_intl","kpi_today","kpi_month","kpi_pax","kpi_avg_pax","kpi_top_dest","kpi_top_consult","kpi_top_group"].some(w);

//   return (
//     <div className="min-h-screen bg-background flex flex-col">

//       {/* ── Header ── */}
//       <header className="border-b bg-card py-3 sticky top-0 z-30 shadow-sm">
//         <div className="px-4 sm:px-6 flex items-center gap-2 sm:gap-3">
//           <Logo size="lg" />
//           <div className="flex-1 min-w-0" />

//           {/* Active slicer pill — hidden on mobile */}
//           {activeSlicerCount > 0 && (
//             <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold">
//               <span>{activeSlicerCount} slicer{activeSlicerCount>1?"s":""} · {filtered.length}/{itineraries.length}</span>
//               <button onClick={()=>setSlicers(DEFAULT_SLICERS)} className="hover:text-destructive"><X className="h-3 w-3"/></button>
//             </div>
//           )}

//           <button onClick={loadItineraries} className="p-2 rounded-lg hover:bg-muted transition-colors" title="Refresh">
//             <RefreshCw className="h-4 w-4 text-muted-foreground"/>
//           </button>

//           <Button variant="outline" size="sm" className="gap-1.5 h-9 hidden sm:flex" onClick={()=>setShowCustomize(true)}>
//             <Settings2 className="h-4 w-4"/>
//             <span className="text-sm hidden md:inline">Widgets</span>
//           </Button>

//           {/* Desktop sidebar toggle */}
//           <Button variant={sidebarOpen?"default":"outline"} size="sm" className="gap-1.5 h-9 hidden lg:flex" onClick={()=>setSidebarOpen(!sidebarOpen)}>
//             {sidebarOpen?<PanelLeftClose className="h-4 w-4"/>:<PanelLeftOpen className="h-4 w-4"/>}
//             <span className="text-sm hidden md:inline">Slicers{activeSlicerCount>0?` (${activeSlicerCount})`:""}</span>
//           </Button>

//           {/* Mobile slicers sheet trigger */}
//           <Sheet open={mobileSlicerOpen} onOpenChange={setMobileSlicerOpen}>
//             <SheetTrigger asChild>
//               <Button variant="outline" size="sm" className="h-9 gap-1.5 lg:hidden relative">
//                 <Filter className="h-4 w-4"/>
//                 <span className="hidden sm:inline text-sm">Filters</span>
//                 {activeSlicerCount > 0 && (
//                   <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
//                     {activeSlicerCount}
//                   </span>
//                 )}
//               </Button>
//             </SheetTrigger>
//             <SheetContent side="left" className="w-72 overflow-y-auto">
//               <SheetHeader className="mb-4">
//                 <SheetTitle className="flex items-center gap-2 text-sm">
//                   <SlidersHorizontal className="h-4 w-4"/>
//                   Slicers & Filters
//                 </SheetTitle>
//               </SheetHeader>
//               <SlicerContent
//                 slicers={slicers}
//                 setSlicers={(s) => { setSlicers(s); }}
//                 consultantOptions={consultantOptions}
//                 destinationOptions={destinationOptions}
//               />
//             </SheetContent>
//           </Sheet>
//         </div>
//       </header>

//       {/* ── Body ── */}
//       <div className="flex flex-1 overflow-hidden">

//         {/* Desktop sidebar */}
//         <SlicerSidebar open={sidebarOpen} slicers={slicers} setSlicers={setSlicers}
//           consultantOptions={consultantOptions} destinationOptions={destinationOptions} />

//         <main className="flex-1 overflow-y-auto">
//           <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6 max-w-none">

//             {/* ── Action Buttons ── */}
//             <div className="flex flex-wrap gap-2">
//               <Button className="h-9 sm:h-10 gap-2 text-sm" onClick={()=>navigate("/studio")}>
//                 <Plus className="h-4 w-4"/>
//                 <span>Create</span>
//                 <span className="hidden sm:inline">Itinerary</span>
//               </Button>
//               <Button variant="outline" className="h-9 sm:h-10 gap-2 text-sm" onClick={()=>navigate("/keywords")}>
//                 <Bookmark className="h-4 w-4"/>
//                 <span className="hidden sm:inline">Keywords</span>
//                 <span className="sm:hidden">Keys</span>
//               </Button>
//               <Button variant="outline" className="h-9 sm:h-10 gap-2 text-sm" onClick={()=>setShowDownload(true)}>
//                 <Download className="h-4 w-4"/>
//                 <span className="hidden sm:inline">Export Excel</span>
//                 <span className="sm:hidden">Export</span>
//               </Button>
//               {/* Widgets button — mobile only */}
//               <Button variant="outline" className="h-9 sm:h-10 gap-2 text-sm sm:hidden" onClick={()=>setShowCustomize(true)}>
//                 <Settings2 className="h-4 w-4"/>
//               </Button>
//               <Button variant="outline" className="h-9 sm:h-10 gap-2 text-sm text-destructive border-destructive/40 hover:bg-destructive/10 ml-auto" onClick={()=>setShowDeleteAll(true)}>
//                 <Trash2 className="h-4 w-4"/>
//                 <span className="hidden sm:inline">Delete All</span>
//               </Button>
//             </div>

//             {/* Active slicer banner — mobile */}
//             {activeSlicerCount > 0 && (
//               <div className="flex items-center justify-between sm:hidden rounded-xl bg-primary/10 border border-primary/20 px-3 py-2">
//                 <span className="text-xs text-primary font-semibold">{activeSlicerCount} filter{activeSlicerCount>1?"s":""} active · {filtered.length}/{itineraries.length} records</span>
//                 <button onClick={()=>setSlicers(DEFAULT_SLICERS)} className="text-xs text-destructive font-medium flex items-center gap-1">
//                   <X className="h-3 w-3"/> Reset
//                 </button>
//               </div>
//             )}

//             {/* ── KPI Cards ── */}
//             {!loading && showAnyKpi && (
//               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
//                 {w("kpi_total")       && <KpiCard icon={<BarChart3 className="h-6 w-6"/>} label="Total Itineraries" value={filtered.length} sub={itineraries.length!==filtered.length?`of ${itineraries.length} total`:undefined} from="#1e293b" to="#0f172a" delta={monthCount-lastMonthCount}/>}
//                 {w("kpi_dom")         && <KpiCard icon={<Home className="h-6 w-6"/>} label="Domestic" value={dom.length} sub={`${filtered.length?Math.round(dom.length/filtered.length*100):0}% of filtered`} from="#059669" to="#064e3b"/>}
//                 {w("kpi_intl")        && <KpiCard icon={<Globe className="h-6 w-6"/>} label="International" value={intl.length} sub={`${filtered.length?Math.round(intl.length/filtered.length*100):0}% of filtered`} from="#2563eb" to="#1e3a8a"/>}
//                 {w("kpi_today")       && <KpiCard icon={<Calendar className="h-6 w-6"/>} label="Added Today" value={todayCount} from="#d97706" to="#92400e"/>}
//                 {w("kpi_month")       && <KpiCard icon={<TrendingUp className="h-6 w-6"/>} label="This Month" value={monthCount} from="#7c3aed" to="#3b0764" delta={monthCount-lastMonthCount}/>}
//                 {w("kpi_pax")         && <KpiCard icon={<Users className="h-6 w-6"/>} label="Total Pax" value={totalPax} sub="across filtered records" from="#be123c" to="#4c0519"/>}
//                 {w("kpi_avg_pax")     && <KpiCard icon={<UserCheck className="h-6 w-6"/>} label="Avg Group Size" value={avgPax} sub="pax per itinerary" from="#0891b2" to="#164e63"/>}
//                 {w("kpi_top_dest")    && <KpiCard icon={<MapPin className="h-6 w-6"/>} label="Top Destination" value="📍" sub={topDest} from="#ea580c" to="#7c2d12"/>}
//                 {w("kpi_top_consult") && <KpiCard icon={<Award className="h-6 w-6"/>} label="Top Consultant" value="⭐" sub={topConsult} from="#65a30d" to="#1a2e05"/>}
//                 {w("kpi_top_group")   && <KpiCard icon={<Layers className="h-6 w-6"/>} label="Top Group Type" value="🏆" sub={topGroup} from="#9333ea" to="#3b0764"/>}
//               </div>
//             )}

//             {/* ── Monthly Area + Donut ── */}
//             {!loading && (w("chart_monthly")||w("chart_category")) && (
//               <div className={`grid gap-4 ${w("chart_monthly")&&w("chart_category")?"grid-cols-1 lg:grid-cols-3":"grid-cols-1"}`}>
//                 {w("chart_monthly") && (
//                   <ChartCard title="Monthly Trend" subtitle="DOM vs INTL — last 6 months" className={w("chart_category")?"lg:col-span-2":""}>
//                     <ResponsiveContainer width="100%" height={220}>
//                       <AreaChart data={monthlyData} margin={{top:5,right:5,left:-20,bottom:0}}>
//                         <defs>
//                           <linearGradient id="gDom2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.dom} stopOpacity={0.3}/><stop offset="95%" stopColor={C.dom} stopOpacity={0.02}/></linearGradient>
//                           <linearGradient id="gIntl2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.intl} stopOpacity={0.3}/><stop offset="95%" stopColor={C.intl} stopOpacity={0.02}/></linearGradient>
//                         </defs>
//                         <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
//                         <XAxis dataKey="month" tick={{fontSize:11}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/>
//                         <Tooltip content={<CustomTooltip/>}/><Legend wrapperStyle={{fontSize:12}}/>
//                         <Area type="monotone" dataKey="DOM" name="Domestic" stroke={C.dom} strokeWidth={2.5} fill="url(#gDom2)" dot={{r:3}} activeDot={{r:5}}/>
//                         <Area type="monotone" dataKey="INTL" name="International" stroke={C.intl} strokeWidth={2.5} fill="url(#gIntl2)" dot={{r:3}} activeDot={{r:5}}/>
//                       </AreaChart>
//                     </ResponsiveContainer>
//                   </ChartCard>
//                 )}
//                 {w("chart_category") && (
//                   <ChartCard title="Region Split" subtitle="Domestic vs International">
//                     <DonutWithLegend data={pieData}/>
//                   </ChartCard>
//                 )}
//               </div>
//             )}

//             {/* ── 7-Day + Group Type Donut ── */}
//             {!loading && (w("chart_weekly")||w("chart_grouptype")) && (
//               <div className={`grid gap-4 ${w("chart_weekly")&&w("chart_grouptype")?"grid-cols-1 lg:grid-cols-3":"grid-cols-1"}`}>
//                 {w("chart_weekly") && (
//                   <ChartCard title="7-Day Activity" subtitle="Itineraries created per day" className={w("chart_grouptype")?"lg:col-span-2":""}>
//                     <ResponsiveContainer width="100%" height={200}>
//                       <ComposedChart data={weeklyData} margin={{top:5,right:5,left:-20,bottom:0}}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
//                         <XAxis dataKey="day" tick={{fontSize:11}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/>
//                         <Tooltip content={<CustomTooltip/>}/>
//                         <Bar dataKey="count" name="Created" fill={C.accent} radius={[4,4,0,0]} opacity={0.85}/>
//                         <Line type="monotone" dataKey="count" name="Trend" stroke={C.rose} strokeWidth={2} dot={false}/>
//                       </ComposedChart>
//                     </ResponsiveContainer>
//                   </ChartCard>
//                 )}
//                 {w("chart_grouptype") && (
//                   <ChartCard title="Group Type Split" subtitle="All 6 categories">
//                     <DonutWithLegend data={groupTypeData.map((d)=>({name:d.name,value:d.value,color:d.color,emoji:d.emoji}))}/>
//                   </ChartCard>
//                 )}
//               </div>
//             )}

//             {/* ── Monthly Grouped Bar ── */}
//             {!loading && w("chart_monthlybar") && (
//               <ChartCard title="Monthly Grouped Bar" subtitle="Side-by-side DOM vs INTL per month">
//                 <ResponsiveContainer width="100%" height={210}>
//                   <BarChart data={monthlyData} margin={{top:5,right:5,left:-20,bottom:0}} barCategoryGap="25%">
//                     <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
//                     <XAxis dataKey="month" tick={{fontSize:11}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/>
//                     <Tooltip content={<CustomTooltip/>}/><Legend wrapperStyle={{fontSize:12}}/>
//                     <Bar dataKey="DOM" name="Domestic" fill={C.dom} radius={[4,4,0,0]}/>
//                     <Bar dataKey="INTL" name="International" fill={C.intl} radius={[4,4,0,0]}/>
//                   </BarChart>
//                 </ResponsiveContainer>
//               </ChartCard>
//             )}

//             {/* ── Destinations + Pax ── */}
//             {!loading && (w("chart_dest")||w("chart_pax")) && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                 {w("chart_dest") && destData.length > 0 && (
//                   <ChartCard title="Top Destinations" subtitle="By itinerary count">
//                     <ResponsiveContainer width="100%" height={210}>
//                       <BarChart data={destData} layout="vertical" margin={{top:0,right:10,left:0,bottom:0}}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
//                         <XAxis type="number" allowDecimals={false} tick={{fontSize:11}}/>
//                         <YAxis dataKey="name" type="category" tick={{fontSize:11}} width={82}/>
//                         <Tooltip content={<CustomTooltip/>}/>
//                         <Bar dataKey="count" name="Itineraries" fill={C.accent} radius={[0,4,4,0]}/>
//                       </BarChart>
//                     </ResponsiveContainer>
//                   </ChartCard>
//                 )}
//                 {w("chart_pax") && (
//                   <ChartCard title="Pax by Category" subtitle="Total travellers per region">
//                     <ResponsiveContainer width="100%" height={210}>
//                       <BarChart data={paxData} margin={{top:0,right:5,left:-20,bottom:0}}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
//                         <XAxis dataKey="name" tick={{fontSize:12}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/>
//                         <Tooltip content={<CustomTooltip/>}/>
//                         <Bar dataKey="pax" name="Total Pax" radius={[5,5,0,0]}>
//                           <Cell fill={C.dom}/><Cell fill={C.intl}/>
//                         </Bar>
//                       </BarChart>
//                     </ResponsiveContainer>
//                   </ChartCard>
//                 )}
//               </div>
//             )}

//             {/* ── Consultant Leaderboard + Avg Pax ── */}
//             {!loading && (w("chart_consultant")||w("chart_grouppax")) && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                 {w("chart_consultant") && consultantData.length > 0 && (
//                   <ChartCard title="Consultant Leaderboard" subtitle="Itineraries created per consultant">
//                     <div className="space-y-3">
//                       {consultantData.map((c,idx)=>{
//                         const pct=Math.round(c.count/(consultantData[0]?.count||1)*100);
//                         const medals=["🥇","🥈","🥉"];
//                         const barColor=idx===0?C.accent:idx===1?"#94a3b8":idx===2?"#cd7f32":C.intl;
//                         return (
//                           <div key={c.name}>
//                             <div className="flex items-center justify-between mb-1.5">
//                               <span className="text-sm flex items-center gap-2"><span className="text-base leading-none">{medals[idx]??`#${idx+1}`}</span><span className="font-semibold">{c.name}</span></span>
//                               <span className="text-sm font-bold tabular-nums">{c.count}</span>
//                             </div>
//                             <div className="h-1.5 rounded-full bg-muted overflow-hidden">
//                               <div className="h-full rounded-full transition-all duration-500" style={{width:`${pct}%`,background:barColor}}/>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </ChartCard>
//                 )}
//                 {w("chart_grouppax") && avgPaxByGroup.length > 0 && (
//                   <ChartCard title="Avg Pax per Group Type" subtitle="Which groups travel in larger numbers">
//                     <ResponsiveContainer width="100%" height={210}>
//                       <BarChart data={avgPaxByGroup} margin={{top:0,right:5,left:-20,bottom:0}}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
//                         <XAxis dataKey="name" tick={{fontSize:11}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/>
//                         <Tooltip content={<CustomTooltip/>}/>
//                         <Bar dataKey="avg" name="Avg Pax" radius={[5,5,0,0]}>
//                           {avgPaxByGroup.map((e,i)=><Cell key={i} fill={e.color}/>)}
//                         </Bar>
//                       </BarChart>
//                     </ResponsiveContainer>
//                   </ChartCard>
//                 )}
//               </div>
//             )}

//             {/* ── Radar ── */}
//             {!loading && w("chart_radar") && radarData.some((d)=>d.count>0) && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                 <ChartCard title="Group Type Radar" subtitle="Visual distribution across all group types">
//                   <ResponsiveContainer width="100%" height={250}>
//                     <RadarChart data={radarData}>
//                       <PolarGrid stroke="var(--border)"/>
//                       <PolarAngleAxis dataKey="subject" tick={{fontSize:11}}/>
//                       <PolarRadiusAxis allowDecimals={false} tick={{fontSize:10}}/>
//                       <Radar name="Count" dataKey="count" stroke={C.violet} fill={C.violet} fillOpacity={0.25} strokeWidth={2}/>
//                       <Tooltip content={<CustomTooltip/>}/>
//                     </RadarChart>
//                   </ResponsiveContainer>
//                 </ChartCard>
//               </div>
//             )}

//             {/* ── Recent Feed ── */}
//             {!loading && w("table_recent") && <RecentFeed itineraries={filtered}/>}

//             {/* ── Table / Card List ── */}
//             <div>
//               <div className="flex items-center justify-between mb-3 gap-2">
//                 <div>
//                   <h2 className="text-sm font-bold">All Itineraries</h2>
//                   <p className="text-xs text-muted-foreground mt-0.5">
//                     {filtered.length!==itineraries.length?`${filtered.length} filtered · ${itineraries.length} total`:`${itineraries.length} total`}
//                   </p>
//                 </div>
//                 {activeSlicerCount > 0 && (
//                   <button onClick={()=>setSlicers(DEFAULT_SLICERS)} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 shrink-0">
//                     <X className="h-3 w-3"/>Clear
//                   </button>
//                 )}
//               </div>

//               {loading ? (
//                 <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>
//               ) : sortedFiltered.length === 0 ? (
//                 <div className="text-center py-16 rounded-2xl border bg-card">
//                   <p className="font-semibold text-muted-foreground">No itineraries match your filters</p>
//                   <button className="text-sm text-primary underline mt-2" onClick={()=>setSlicers(DEFAULT_SLICERS)}>Reset all filters</button>
//                 </div>
//               ) : (
//                 <>
//                   {/* Mobile card list */}
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
//                     {sortedFiltered.map((item) => (
//                       <MobileItineraryCard
//                         key={item.id}
//                         item={item}
//                         onView={()=>navigate(`/preview/${item.id}`)}
//                         onEdit={()=>navigate(`/studio/${item.id}`)}
//                         onDuplicate={()=>handleDuplicate(item.id!)}
//                         onDelete={()=>setDeleteId(item.id!)}
//                         loading={actionLoading===item.id}
//                       />
//                     ))}
//                   </div>

//                   {/* Desktop table */}
//                   <div className="hidden md:block rounded-2xl border bg-card overflow-x-auto shadow-sm">
//                     <Table className="min-w-[900px]">
//                       <TableHeader>
//                         <TableRow className="bg-muted/40 hover:bg-muted/40">
//                           <SortableHead col="clientName"    label="Client"/>
//                           <SortableHead col="destination"   label="Destination"/>
//                           <SortableHead col="duration"      label="Duration"/>
//                           <SortableHead col="groupSize"     label="Pax"/>
//                           <TableHead className="font-bold text-xs uppercase tracking-wide">Region</TableHead>
//                           <TableHead className="font-bold text-xs uppercase tracking-wide">Group</TableHead>
//                           <SortableHead col="consultantName" label="Consultant"/>
//                           <SortableHead col="travelDate"    label="Travel Date"/>
//                           <TableHead className="text-right font-bold text-xs uppercase tracking-wide">Actions</TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         {sortedFiltered.map((item)=>(
//                           <TableRow key={item.id} className="hover:bg-muted/20 transition-colors group">
//                             <TableCell>
//                               <div className="font-semibold leading-tight">{item.clientName}</div>
//                               <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{item.itineraryCode}</div>
//                             </TableCell>
//                             <TableCell className="font-medium">{item.destination}</TableCell>
//                             <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{item.duration}</TableCell>
//                             <TableCell><span className="font-bold tabular-nums">{item.groupSize}</span></TableCell>
//                             <TableCell><CategoryBadge code={item.itineraryCode}/></TableCell>
//                             <TableCell><GroupTypeBadge code={item.itineraryCode}/></TableCell>
//                             <TableCell className="text-sm text-muted-foreground">{item.consultantName}</TableCell>
//                             <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
//                               {new Date(item.travelDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
//                             </TableCell>
//                             <TableCell>
//                               <div className="flex justify-end gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
//                                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={()=>navigate(`/preview/${item.id}`)} title="View"><Eye className="h-3.5 w-3.5"/></Button>
//                                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={()=>navigate(`/studio/${item.id}`)} title="Edit"><Pencil className="h-3.5 w-3.5"/></Button>
//                                 <Button variant="ghost" size="icon" className="h-8 w-8" disabled={actionLoading===item.id} onClick={()=>handleDuplicate(item.id!)} title="Duplicate">
//                                   {actionLoading===item.id?<Loader2 className="h-3.5 w-3.5 animate-spin"/>:<Copy className="h-3.5 w-3.5"/>}
//                                 </Button>
//                                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={()=>setDeleteId(item.id!)} title="Delete"><Trash2 className="h-3.5 w-3.5 text-destructive"/></Button>
//                               </div>
//                             </TableCell>
//                           </TableRow>
//                         ))}
//                       </TableBody>
//                     </Table>
//                   </div>
//                 </>
//               )}
//             </div>

//           </div>
//         </main>
//       </div>

//       {/* ── Modals ── */}
//       <DownloadModal    open={showDownload}   onClose={()=>setShowDownload(false)}  itineraries={itineraries}/>
//       <DeleteAllModal   open={showDeleteAll}  onClose={()=>setShowDeleteAll(false)} onDeleted={loadItineraries} itineraries={itineraries}/>
//       <WidgetCustomizer open={showCustomize}  onClose={()=>setShowCustomize(false)} enabled={enabledWidgets} setEnabled={setEnabledWidgets}/>

//       <AlertDialog open={!!deleteId} onOpenChange={()=>setDeleteId(null)}>
//         <AlertDialogContent className="w-[calc(100vw-2rem)] sm:w-full max-w-md">
//           <AlertDialogHeader><AlertDialogTitle>Delete Itinerary</AlertDialogTitle><AlertDialogDescription>Are you sure? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
//           <AlertDialogFooter className="flex-col sm:flex-row gap-2">
//             <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
//             <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 w-full sm:w-auto">Delete</AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// };

// export default Dashboard;

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Globe, Home, Calendar,
  X, RefreshCw, Loader2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import {
  PieChart as RechartsPieChart, Pie, Cell as PieCell,
} from "recharts";
import { Logo } from "@/components/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useItineraryStore } from "@/lib/useItineraryStore";
import type { Itinerary } from "@/types/itinerary";

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const GROUP_TYPE_META: Record<string, { label: string; color: string; emoji: string; short: string }> = {
  FIT: { label: "Friends & Family", color: "#10b981", emoji: "👨‍👩‍👧", short: "F&F"    },
  SCH: { label: "School",           color: "#f59e0b", emoji: "🏫",      short: "School"  },
  CLG: { label: "College",          color: "#8b5cf6", emoji: "🎓",      short: "College" },
  COR: { label: "Corporate",        color: "#3b82f6", emoji: "💼",      short: "Corp"    },
  CPL: { label: "Couple",           color: "#f43f5e", emoji: "💑",      short: "Couple"  },
  GD:  { label: "Group Departure",  color: "#06b6d4", emoji: "🚌",      short: "GD"      },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getCategory = (code: string): "DOM" | "INTL" | "OTHER" =>
  code.toUpperCase().includes("DOM") ? "DOM" : code.toUpperCase().includes("INTL") ? "INTL" : "OTHER";

const getGroupType = (code: string): string => {
  const u = code.toUpperCase();
  for (const k of Object.keys(GROUP_TYPE_META)) if (u.includes(`-${k}-`)) return k;
  return "OTHER";
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-card shadow-xl px-4 py-3 text-sm min-w-[130px]">
      {label && <p className="font-bold text-foreground mb-2 pb-1.5 border-b text-xs uppercase tracking-wide">{label}</p>}
      {payload.map((p: any) => (
        <div key={p.dataKey || p.name} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
            <span className="text-muted-foreground text-xs">{p.name}</span>
          </div>
          <span className="font-bold text-foreground">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Chart Card ───────────────────────────────────────────────────────────────

const ChartCard = ({ title, subtitle, children, className = "" }: {
  title: string; subtitle?: string; children: React.ReactNode; className?: string;
}) => (
  <div className={`rounded-2xl border bg-card shadow-sm p-4 sm:p-5 ${className}`}>
    <div className="mb-4">
      <p className="text-sm font-bold tracking-tight">{title}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

// ─── KPI Card ─────────────────────────────────────────────────────────────────

const KpiCard = ({ icon, label, value, sub, from, to }: {
  icon: React.ReactNode; label: string; value: number | string;
  sub?: string; from: string; to: string;
}) => (
  <div
    className="relative overflow-hidden rounded-2xl p-4 sm:p-5 text-white shadow-md group transition-transform hover:-translate-y-0.5 cursor-default"
    style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
  >
    <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full opacity-10 bg-white" />
    <div className="absolute right-3 top-3 sm:right-4 sm:top-4 opacity-20 scale-[1.4] sm:scale-[1.6] group-hover:opacity-30 transition-opacity">{icon}</div>
    <div className="relative z-10">
      <p className="text-2xl sm:text-[2rem] font-black tracking-tight leading-none">{value}</p>
      <p className="text-xs sm:text-sm font-semibold opacity-90 mt-1.5 leading-tight">{label}</p>
      {sub && <p className="text-[10px] sm:text-[11px] opacity-60 mt-0.5 truncate max-w-[150px] sm:max-w-[170px]">{sub}</p>}
    </div>
  </div>
);

// ─── Group Type Donut ─────────────────────────────────────────────────────────

const GroupTypeDonutChart = ({ data }: {
  data: { name: string; value: number; color: string; emoji?: string }[];
}) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <>
      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <RechartsPieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={58} outerRadius={82} paddingAngle={3} dataKey="value" labelLine={false}>
              {data.map((e) => <PieCell key={e.name} fill={e.color} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </RechartsPieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[1.75rem] font-black leading-none text-foreground tabular-nums">{total}</span>
          <span className="text-[10px] text-muted-foreground font-semibold mt-0.5 uppercase tracking-wide">total</span>
        </div>
      </div>
      <div className="space-y-1.5 mt-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
              <span className="text-muted-foreground">{d.emoji ? `${d.emoji} ` : ""}{d.name}</span>
            </div>
            <span className="font-bold">{d.value}</span>
          </div>
        ))}
      </div>
    </>
  );
};

// ─── Region Donut ─────────────────────────────────────────────────────────────

const RegionDonutChart = ({ data }: {
  data: { name: string; value: number; color: string }[];
}) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const renderOutsideLabel = ({ cx, cy, midAngle, outerRadius, percent }: any) => {
    if (percent < 0.04) return null;
    const RADIAN = Math.PI / 180;
    const r = outerRadius + 26;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} textAnchor={x > cx ? "start" : "end"} dominantBaseline="central" fontSize={12} fontWeight="700" fill="#64748b">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  return (
    <>
      <div className="relative">
        <ResponsiveContainer width="100%" height={220}>
          <RechartsPieChart margin={{ top: 18, right: 36, bottom: 18, left: 36 }}>
            <Pie data={data} cx="50%" cy="50%" innerRadius={58} outerRadius={82} paddingAngle={3} dataKey="value" label={renderOutsideLabel} labelLine={false}>
              {data.map((e) => <PieCell key={e.name} fill={e.color} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </RechartsPieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[1.75rem] font-black leading-none text-foreground tabular-nums">{total}</span>
          <span className="text-[10px] text-muted-foreground font-semibold mt-0.5 uppercase tracking-wide">total</span>
        </div>
      </div>
      <div className="space-y-1.5 mt-1">
        {data.map((d) => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
              <span className="text-muted-foreground">{d.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground/70 tabular-nums">{total > 0 ? `${(d.value / total * 100).toFixed(0)}%` : "—"}</span>
              <span className="font-bold tabular-nums w-6 text-right">{d.value}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

// ─── Consultant Horizontal Bar Chart ─────────────────────────────────────────

const ConsultantBarChart = ({ data }: { data: { name: string; value: number; color: string }[] }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2.5 mt-1">
      {data.map((d) => (
        <div key={d.name} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium truncate max-w-[140px]">{d.name}</span>
            <span className="font-bold tabular-nums ml-2">{d.value}</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(d.value / max) * 100}%`, background: d.color }} />
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Slicer Pill ──────────────────────────────────────────────────────────────

const SlicerPill = ({ label, active, onClick, color }: {
  label: string; active: boolean; onClick: () => void; color?: string;
}) => (
  <button
    onClick={onClick}
    className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border transition-all duration-150 whitespace-nowrap ${
      active ? "text-white shadow-sm border-transparent" : "bg-muted/50 text-muted-foreground border-muted hover:text-foreground hover:border-muted-foreground"
    }`}
    style={active && color ? { background: color, borderColor: color } : undefined}
  >
    {label}
  </button>
);

// ─── Dashboard Page ───────────────────────────────────────────────────────────

const DashboardPage = () => {
  const navigate = useNavigate();

  const { itineraries, loading, refresh } = useItineraryStore();

  const [dashFromDate, setDashFromDate] = useState("");
  const [dashToDate, setDashToDate] = useState("");
  const [groupTypeFilter, setGroupTypeFilter] = useState<string>("ALL");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");

  const now = new Date();

  const dateFiltered = useMemo(() => itineraries.filter((item) => {
    const d = new Date(item.createdAt);
    if (dashFromDate && d < new Date(dashFromDate)) return false;
    if (dashToDate) {
      const to = new Date(dashToDate); to.setHours(23, 59, 59, 999);
      if (d > to) return false;
    }
    return true;
  }), [itineraries, dashFromDate, dashToDate]);

  const dashFiltered = useMemo(() => dateFiltered.filter((item) => {
    if (groupTypeFilter !== "ALL" && getGroupType(item.itineraryCode) !== groupTypeFilter) return false;
    if (regionFilter !== "ALL" && getCategory(item.itineraryCode) !== regionFilter) return false;
    return true;
  }), [dateFiltered, groupTypeFilter, regionFilter]);

  const domAll     = useMemo(() => dashFiltered.filter((i) => getCategory(i.itineraryCode) === "DOM"),  [dashFiltered]);
  const intlAll    = useMemo(() => dashFiltered.filter((i) => getCategory(i.itineraryCode) === "INTL"), [dashFiltered]);
  const todayCount = useMemo(() => dashFiltered.filter((i) =>
    new Date(i.createdAt).toDateString() === now.toDateString()
  ).length, [dashFiltered]);

  const consultantBarData = useMemo(() => {
    const map: Record<string, number> = {};
    dashFiltered.forEach((i) => { if (i.consultantName) map[i.consultantName] = (map[i.consultantName] || 0) + 1; });
    const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6", "#06b6d4", "#ea580c", "#65a30d"];
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([name, value], i) => ({ name, value, color: COLORS[i % COLORS.length] }));
  }, [dashFiltered]);

  const groupTypeDonutData = useMemo(() =>
    Object.entries(GROUP_TYPE_META).map(([code, meta]) => ({
      name: meta.label, emoji: meta.emoji, color: meta.color,
      value: dashFiltered.filter((i) => getGroupType(i.itineraryCode) === code).length,
    })).filter((d) => d.value > 0),
  [dashFiltered]);

  const categoryDonutData = useMemo(() => [
    { name: "Domestic",      value: domAll.length,  color: "#10b981" },
    { name: "International", value: intlAll.length, color: "#3b82f6" },
    { name: "Other", value: dashFiltered.filter((i) => getCategory(i.itineraryCode) === "OTHER").length, color: "#8b5cf6" },
  ].filter((d) => d.value > 0), [domAll, intlAll, dashFiltered]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Header ── */}
      <header className="border-b bg-card py-3 sticky top-0 z-30 shadow-sm">
        <div className="px-4 sm:px-6 flex items-center gap-2 sm:gap-3">
          <Logo size="lg" />
          <div className="flex-1" />
          {/* Nav pills — shortened on mobile */}
          <div className="flex items-center bg-muted rounded-full p-1 gap-0.5">
            <button className="px-2.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-foreground text-background shadow-sm transition-all whitespace-nowrap">
              Dashboard
            </button>
            <button
              onClick={() => navigate("/management")}
              className="px-2.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-all whitespace-nowrap"
            >
              <span className="sm:hidden">Itineraries</span>
              <span className="hidden sm:inline">Itinerary Management</span>
            </button>
          </div>
          <button onClick={refresh} className="p-2 rounded-lg hover:bg-muted transition-colors shrink-0" title="Refresh">
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-5 sm:py-6">
        <div className="space-y-6 max-w-7xl mx-auto">

          {/* ── Filters ── */}
          <div className="flex flex-col gap-4">

            {/* Date range */}
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <Label className="text-xs text-muted-foreground font-medium">From (Created Date)</Label>
                <Input type="date" value={dashFromDate} onChange={(e) => setDashFromDate(e.target.value)} className="mt-1 h-9 text-sm w-36 sm:w-40" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground font-medium">To (Created Date)</Label>
                <Input type="date" value={dashToDate} onChange={(e) => setDashToDate(e.target.value)} className="mt-1 h-9 text-sm w-36 sm:w-40" />
              </div>
              {(dashFromDate || dashToDate) && (
                <button onClick={() => { setDashFromDate(""); setDashToDate(""); }} className="h-9 px-3 text-xs text-muted-foreground border rounded-lg hover:bg-muted flex items-center gap-1.5 self-end">
                  <X className="h-3 w-3" /> Clear
                </button>
              )}
              {(dashFromDate || dashToDate || groupTypeFilter !== "ALL" || regionFilter !== "ALL") && (
                <div className="text-xs text-primary font-semibold bg-primary/10 px-3 py-2 rounded-lg border border-primary/20 self-end">
                  {dashFiltered.length} of {itineraries.length}
                </div>
              )}
            </div>

            {/* Region + Group Type slicers — scroll on mobile */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <div>
                <Label className="text-xs text-muted-foreground font-medium mb-2 block">Region</Label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <SlicerPill label="All"             active={regionFilter === "ALL"}  onClick={() => setRegionFilter("ALL")}  color="#64748b" />
                  <SlicerPill label="🏠 Domestic"     active={regionFilter === "DOM"}  onClick={() => setRegionFilter("DOM")}  color="#059669" />
                  <SlicerPill label="✈️ International" active={regionFilter === "INTL"} onClick={() => setRegionFilter("INTL")} color="#2563eb" />
                </div>
              </div>

              <div className="sm:border-l sm:pl-3">
                <Label className="text-xs text-muted-foreground font-medium mb-2 block">Group Type</Label>
                {/* Horizontally scrollable on mobile */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap scrollbar-none">
                  <SlicerPill label="All" active={groupTypeFilter === "ALL"} onClick={() => setGroupTypeFilter("ALL")} color="#64748b" />
                  {Object.entries(GROUP_TYPE_META).map(([code, meta]) => (
                    <SlicerPill key={code} label={`${meta.emoji} ${meta.short}`} active={groupTypeFilter === code} onClick={() => setGroupTypeFilter(code)} color={meta.color} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── KPI Cards ── */}
          {!loading && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard icon={<BarChart3 className="h-6 w-6" />} label="Total Itineraries" value={dashFiltered.length} from="#1e293b" to="#0f172a" />
              <KpiCard icon={<Home className="h-6 w-6" />} label="Domestic" value={domAll.length} sub={`${dashFiltered.length ? Math.round(domAll.length / dashFiltered.length * 100) : 0}% of total`} from="#059669" to="#064e3b" />
              <KpiCard icon={<Globe className="h-6 w-6" />} label="International" value={intlAll.length} sub={`${dashFiltered.length ? Math.round(intlAll.length / dashFiltered.length * 100) : 0}% of total`} from="#2563eb" to="#1e3a8a" />
              <KpiCard icon={<Calendar className="h-6 w-6" />} label="Added Today" value={todayCount} from="#d97706" to="#92400e" />
            </div>
          )}

          {/* ── Charts ── */}
          {!loading && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <ChartCard title="Group Type Split" subtitle="All group categories">
                  {groupTypeDonutData.length > 0 ? <GroupTypeDonutChart data={groupTypeDonutData} /> : <p className="text-sm text-muted-foreground text-center py-8">No data</p>}
                </ChartCard>
                <ChartCard title="Region Split" subtitle="Domestic vs International">
                  {categoryDonutData.length > 0 ? <RegionDonutChart data={categoryDonutData} /> : <p className="text-sm text-muted-foreground text-center py-8">No data</p>}
                </ChartCard>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <ChartCard title="By Consultant" subtitle="Itineraries handled per consultant">
                  {consultantBarData.length > 0 ? <ConsultantBarChart data={consultantBarData} /> : <p className="text-sm text-muted-foreground text-center py-8">No data</p>}
                </ChartCard>
              </div>
            </>
          )}

          {loading && (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;