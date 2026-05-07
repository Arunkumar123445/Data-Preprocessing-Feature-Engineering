/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  TrendingUp, 
  Activity, 
  Download, 
  MapPin, 
  Bed, 
  Maximize2, 
  Cpu, 
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Github,
  Users,
  Layers,
  Settings,
  Terminal,
  Code
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  ZAxis, 
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { MultivariateLinearRegression } from 'ml-regression';
import { cn } from './lib/utils';

// Static Data based on the generated CSV
const RAW_DATA = [
  { area: 1500, bedrooms: 3, location: 3, price: 450000 },
  { area: 2000, bedrooms: 4, location: 4, price: 650000 },
  { area: 1200, bedrooms: 2, location: 2, price: 320000 },
  { area: 2500, bedrooms: 4, location: 5, price: 850000 },
  { area: 1800, bedrooms: 3, location: 3, price: 520000 },
  { area: 1400, bedrooms: 2, location: 3, price: 410000 },
  { area: 2200, bedrooms: 4, location: 4, price: 710000 },
  { area: 1600, bedrooms: 3, location: 2, price: 440000 },
  { area: 1900, bedrooms: 3, location: 4, price: 580000 },
  { area: 2300, bedrooms: 4, location: 3, price: 670000 },
  { area: 1100, bedrooms: 2, location: 1, price: 280000 },
  { area: 2700, bedrooms: 5, location: 5, price: 950000 },
  { area: 1300, bedrooms: 2, location: 2, price: 350000 },
  { area: 2100, bedrooms: 4, location: 3, price: 610000 },
  { area: 1700, bedrooms: 3, location: 3, price: 490000 },
  { area: 2400, bedrooms: 4, location: 4, price: 760000 },
  { area: 1000, bedrooms: 2, location: 1, price: 250000 },
  { area: 2800, bedrooms: 5, location: 5, price: 980000 },
  { area: 1550, bedrooms: 3, location: 2, price: 430000 },
  { area: 2050, bedrooms: 4, location: 4, price: 680000 },
  { area: 1250, bedrooms: 2, location: 3, price: 380000 },
  { area: 2450, bedrooms: 4, location: 5, price: 890000 },
  { area: 1750, bedrooms: 3, location: 3, price: 530000 },
  { area: 1350, bedrooms: 2, location: 2, price: 360000 },
  { area: 2250, bedrooms: 4, location: 4, price: 720000 },
  { area: 1650, bedrooms: 3, location: 1, price: 410000 },
  { area: 1950, bedrooms: 3, location: 4, price: 620000 },
  { area: 2350, bedrooms: 4, location: 3, price: 690000 },
  { area: 1150, bedrooms: 2, location: 2, price: 330000 },
  { area: 2650, bedrooms: 5, location: 5, price: 920000 },
  { area: 1450, bedrooms: 2, location: 3, price: 440000 },
  { area: 2150, bedrooms: 4, location: 3, price: 660000 },
  { area: 1850, bedrooms: 3, location: 3, price: 550000 },
  { area: 2550, bedrooms: 4, location: 4, price: 810000 },
  { area: 1050, bedrooms: 2, location: 1, price: 270000 },
  { area: 2850, bedrooms: 5, location: 5, price: 998000 },
  { area: 1600, bedrooms: 3, location: 2, price: 460000 },
  { area: 2000, bedrooms: 4, location: 4, price: 690000 },
  { area: 1200, bedrooms: 2, location: 3, price: 390000 },
  { area: 2500, bedrooms: 4, location: 5, price: 910000 },
  { area: 1800, bedrooms: 3, location: 3, price: 540000 },
  { area: 1400, bedrooms: 2, location: 3, price: 425000 },
  { area: 2200, bedrooms: 4, location: 4, price: 730000 },
  { area: 1700, bedrooms: 3, location: 2, price: 465000 },
  { area: 1900, bedrooms: 3, location: 4, price: 595000 },
  { area: 2300, bedrooms: 4, location: 3, price: 685000 },
  { area: 1100, bedrooms: 2, location: 2, price: 340000 },
  { area: 2700, bedrooms: 5, location: 5, price: 965000 },
  { area: 1300, bedrooms: 2, location: 3, price: 400000 },
  { area: 2100, bedrooms: 4, location: 3, price: 640000 },
];

type ProjectType = 'house' | 'churn';

export default function App() {
  const [activeProject, setActiveProject] = useState<ProjectType>('house');
  const [showCodeGuide, setShowCodeGuide] = useState(false);
  
  // House Project State
  const [houseModel, setHouseModel] = useState<MultivariateLinearRegression | null>(null);
  const [houseStatus, setHouseStatus] = useState<'idle' | 'training' | 'completed'>('idle');
  const [housePredictions, setHousePredictions] = useState<any[]>([]);
  const [houseMetrics, setHouseMetrics] = useState<{ mae: number; r2: number } | null>(null);
  const [inputArea, setInputArea] = useState<number>(1500);
  const [inputBedrooms, setInputBedrooms] = useState<number>(3);
  const [inputLocation, setInputLocation] = useState<number>(3);
  const [liveHousePred, setLiveHousePred] = useState<number | null>(null);

  // Churn Project State (Mocked data for demo)
  const churnMetrics = { accuracy: 0.84, recall: 0.76, precision: 0.81 };
  const featureImportances = [
    { name: 'Total Charges', value: 34 },
    { name: 'Tenure', value: 28 },
    { name: 'Monthly Charges', value: 22 },
    { name: 'Contract Type', value: 16 }
  ];

  const trainHouseModel = () => {
    setHouseStatus('training');
    setTimeout(() => {
      const X = RAW_DATA.map(d => [d.area, d.bedrooms, d.location]);
      const Y = RAW_DATA.map(d => [d.price]);
      const regression = new MultivariateLinearRegression(X, Y);
      setHouseModel(regression);
      const preds = RAW_DATA.map(d => {
        const p = regression.predict([d.area, d.bedrooms, d.location])[0];
        return { actual: d.price, predicted: Math.round(p), diff: Math.abs(d.price - p) };
      });
      setHousePredictions(preds);
      const mae = preds.reduce((acc, curr) => acc + curr.diff, 0) / preds.length;
      const meanActual = RAW_DATA.reduce((acc, curr) => acc + curr.price, 0) / RAW_DATA.length;
      const r2 = 1 - (preds.reduce((acc, curr) => acc + Math.pow(curr.actual - curr.predicted, 2), 0) / RAW_DATA.reduce((acc, curr) => acc + Math.pow(curr.price - meanActual, 2), 0));
      setHouseMetrics({ mae, r2 });
      setHouseStatus('completed');
    }, 800);
  };

  useEffect(() => {
    if (houseModel) {
      const p = houseModel.predict([inputArea, inputBedrooms, inputLocation])[0];
      setLiveHousePred(Math.round(p));
    }
  }, [inputArea, inputBedrooms, inputLocation, houseModel]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-100">
              <Cpu size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none font-display">ML Studio</h1>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">v2.1 Enterprise</span>
            </div>
          </div>
        </div>

        <nav className="px-4 space-y-1 flex-1">
          <NavItem 
            icon={<Home size={18} />} 
            label="House Pricing" 
            active={activeProject === 'house'} 
            onClick={() => setActiveProject('house')} 
          />
          <NavItem 
            icon={<Users size={18} />} 
            label="Churn Analysis" 
            active={activeProject === 'churn'} 
            onClick={() => setActiveProject('churn')} 
          />
          
          <div className="pt-8 pb-4">
            <span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Environment</span>
          </div>
          
          <NavItem 
            icon={<Terminal size={18} />} 
            label="VS Code Guide" 
            active={showCodeGuide} 
            onClick={() => setShowCodeGuide(!showCodeGuide)} 
            highlight
          />
        </nav>

        <div className="p-6 mt-auto border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
            <div className="overflow-hidden">
              <div className="text-xs font-bold truncate">Admin User</div>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Cloud Runtime</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pb-20 overflow-auto">
        <header className="h-16 px-8 flex items-center justify-between sticky top-0 bg-slate-50/80 backdrop-blur-md z-40">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-400">Project /</span>
            <span className="text-sm font-bold">{activeProject === 'house' ? 'House Price Prediction' : 'Customer Churn Preprocessing'}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
              <Settings size={20} />
            </button>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
              <Github size={16} />
              GitHub
            </a>
          </div>
        </header>

        <main className="px-8 mt-4 space-y-8 max-w-7xl">
          <AnimatePresence mode="wait">
            {showCodeGuide ? (
              <motion.div
                key="guide"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-slate-900 text-white p-8 rounded-3xl space-y-6">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <Code className="text-blue-400" />
                    How to run this in VS Code
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">1</div>
                        <p className="text-slate-300">Download the project ZIP from the <b>Settings</b> menu above.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">2</div>
                        <p className="text-slate-300">Extract and open the folder in <b>VS Code</b>.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">3</div>
                        <p className="text-slate-300">Run `npm install` in your terminal to setup the dashboard UI.</p>
                      </div>
                    </div>
                    <div className="bg-slate-800 p-6 rounded-2xl space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">ML Backend Commands</h4>
                      <pre className="text-xs text-blue-300 font-mono space-y-1">
                        <code># 1. CD to project folder</code><br/>
                        <code>cd churn_project</code><br/><br/>
                        <code># 2. Install Python deps</code><br/>
                        <code>pip install -r requirements.txt</code><br/><br/>
                        <code># 3. Launch Notebook</code><br/>
                        <code>jupyter lab</code>
                      </pre>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowCodeGuide(false)}
                    className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-100 transition-colors"
                  >
                    Back to Studio
                  </button>
                </div>
              </motion.div>
            ) : activeProject === 'house' ? (
              <motion.div key="house" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                {/* House Project Content (Similar to previous version) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                      <div className="relative z-10">
                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">Regression Analysis</span>
                        <h2 className="text-3xl font-bold mb-4 tracking-tight font-display">Predict House Values</h2>
                        <p className="text-slate-500 max-w-xl mb-8 leading-relaxed">Multi-variable Linear Regression model for urban property values.</p>
                        <div className="flex flex-wrap gap-4">
                          <button disabled={houseStatus === 'training'} onClick={trainHouseModel} className={cn("px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md shadow-blue-100", houseStatus === 'completed' ? "bg-emerald-500 hover:bg-emerald-600 text-white" : "bg-blue-600 hover:bg-blue-700 text-white")}>
                            {houseStatus === 'idle' && <TrendingUp size={20} />}
                            {houseStatus === 'training' && <Activity size={20} className="animate-spin" />}
                            {houseStatus === 'completed' && <CheckCircle2 size={20} />}
                            {houseStatus === 'idle' && "Train Model"}
                            {houseStatus === 'training' && "Optimizing..."}
                            {houseStatus === 'completed' && "Model Ready"}
                          </button>
                          <button className="px-6 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition-all text-slate-700">Get Docs</button>
                        </div>
                      </div>
                      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -mr-32 -mt-32" />
                    </motion.div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <MetricCard label="MAE" value={houseMetrics ? `$${houseMetrics.mae.toLocaleString()}` : "—"} sub="Error Margin" icon={<Activity size={18} className="text-orange-500" />} />
                      <MetricCard label="R²" value={houseMetrics ? houseMetrics.r2.toFixed(3) : "—"} sub="Accuracy" icon={<TrendingUp size={18} className="text-emerald-500" />} />
                      <MetricCard label="Training" value="50" sub="Records" icon={<Home size={18} className="text-blue-500" />} />
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Activity size={20} className="text-blue-400" />Predictor</h3>
                    {!houseModel ? <div className="text-center opacity-50 pt-20">Train model to use predictor</div> : (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] text-slate-400 font-bold uppercase flex justify-between">Area <span>{inputArea} sqft</span></label>
                          <input type="range" min="800" max="4000" step="50" value={inputArea} onChange={e => setInputArea(Number(e.target.value))} className="w-full accent-blue-500" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] text-slate-400 font-bold uppercase flex justify-between">Bedrooms <span>{inputBedrooms}</span></label>
                          <div className="flex gap-2">
                            {[2, 3, 4, 5].map(n => <button key={n} onClick={() => setInputBedrooms(n)} className={cn("flex-1 py-1 px-2 rounded-lg text-xs font-bold border", inputBedrooms === n ? "bg-blue-600 border-blue-600" : "bg-slate-800 border-slate-700")}>{n}</button>)}
                          </div>
                        </div>
                        <div className="pt-6 border-t border-slate-800">
                          <div className="text-4xl font-black text-blue-400">${liveHousePred?.toLocaleString()}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="churn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                {/* Churn Prediction Project View */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                      <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">Data Preprocessing</span>
                      <h2 className="text-3xl font-bold mb-4 tracking-tight font-display">Churn Data Pipeline</h2>
                      <p className="text-slate-500 max-w-xl mb-8 leading-relaxed">Advance feature engineering and encoding techniques for customer behavior analysis.</p>
                      <div className="flex gap-4">
                        <button className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-100">
                          <Layers size={20} />
                          Build Pipeline
                        </button>
                        <button className="px-6 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition-all text-slate-700">
                          Run Diagnostics
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <MetricCard label="Accuracy" value="84%" sub="Model Precision" icon={<Activity size={18} className="text-emerald-500" />} />
                      <MetricCard label="Features" value="12+" sub="Aggregated" icon={<Layers size={18} className="text-blue-500" />} />
                      <MetricCard label="Imbalance" value="0.22" sub="Class Ratio" icon={<AlertCircle size={18} className="text-rose-500" />} />
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                      <h3 className="font-bold flex items-center gap-2">
                        <TrendingUp size={20} className="text-blue-500" />
                        Feature Importance Map
                      </h3>
                      <div className="space-y-4">
                        {featureImportances.map((feat, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-slate-600">
                              <span>{feat.name}</span>
                              <span>{feat.value}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${feat.value}%` }} 
                                className="h-full bg-blue-500 rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Pipeline Steps</h4>
                      <div className="space-y-4">
                        <StepItem day="1" title="Encoding" desc="Applying OHE to Contract Type" status={true} />
                        <StepItem day="2" title="Scaling" desc="Min-Max Scaling for Tenure" status={true} />
                        <StepItem day="3" title="Engineering" desc="Generating CLV Feature" status={true} />
                        <StepItem day="4" title="Split" desc="80/20 Stratified Sampling" status={false} />
                      </div>
                    </div>
                    
                    <div className="bg-slate-900 p-6 rounded-3xl text-white">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Project Files</h4>
                      <div className="space-y-2">
                        <FileLink name="churn_data.csv" type="Data" />
                        <FileLink name="preprocessing_report.md" type="Report" />
                        <FileLink name="churn_prediction_pipeline.ipynb" type="Notebook" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick, highlight = false }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, highlight?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group",
        active 
          ? (highlight ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-900 shadow-sm")
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <div className={cn(
        "p-1.5 rounded-lg transition-colors",
        active ? (highlight ? "bg-blue-700" : "bg-white text-blue-600 shadow-sm") : "bg-transparent group-hover:bg-white group-hover:text-blue-600"
      )}>
        {icon}
      </div>
      {label}
    </button>
  );
}

function MetricCard({ label, value, sub, icon }: { label: string, value: string, sub: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-200 transition-colors group">
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-black mb-1 group-hover:text-blue-600 transition-colors">{value}</div>
      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{sub}</div>
    </div>
  );
}

function StepItem({ day, title, desc, status }: { day: string, title: string, desc: string, status: boolean }) {
  return (
    <div className="flex gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors group text-left">
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-colors",
        status ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
      )}>
        {status ? <CheckCircle2 size={16} /> : day}
      </div>
      <div>
        <div className="font-bold text-sm group-hover:text-blue-600 transition-colors">{title}</div>
        <div className="text-xs text-slate-500 leading-relaxed">{desc}</div>
      </div>
    </div>
  );
}

function FileLink({ name, type }: { name: string, type: string }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 group cursor-default">
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="p-1 rounded bg-white border border-slate-200 text-slate-400">
          <Download size={12} />
        </div>
        <div className="overflow-hidden">
          <div className="text-[10px] font-bold text-slate-900 truncate">{name}</div>
          <div className="text-[8px] text-slate-400 uppercase font-black">{type}</div>
        </div>
      </div>
      <ChevronRight size={12} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
    </div>
  );
}
