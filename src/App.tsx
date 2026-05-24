import React, { useState, useEffect, createContext, useContext, ReactNode, Component, ErrorInfo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { 
  BarChart3, 
  Flag, 
  FileText, 
  Menu, 
  Settings2, 
  Sun, 
  Type, 
  Contrast,
  X,
  Plus,
  Search,
  Upload,
  MoreVertical,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Workflow,
  RefreshCw,
  Pin,
  PinOff,
  ChevronLeft
} from 'lucide-react';

// --- Error Handling ---

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Quo System Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-quo-shade-4 flex flex-col items-center justify-center p-8 text-center" style={{ backgroundImage: 'radial-gradient(circle at center, #2B3E52 0%, transparent 70%)' }}>
          <div className="glass-dark p-12 rounded-3xl border-error/20 max-w-md">
            <AlertTriangle size={64} className="text-error mx-auto mb-6" />
            <h2 className="text-3xl font-heading font-black text-quo-tint-4 mb-4">System Disruption</h2>
            <p className="text-quo-tint-2 mb-8 font-medium">An unexpected error occurred within the workspace. Our diagnostic systems have been notified.</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-quo-tint-2 text-quo-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 mx-auto hover:bg-quo-tint-1 transition-all"
            >
              <RefreshCw size={20} /> Reboot Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Context & State Management ---

interface AccessibilityState {
  theme: 'light' | 'dark' | 'system';
  fontSize: number; 
  highContrast: boolean;
}

const AccessibilityContext = createContext<{
  state: AccessibilityState;
  setTheme: (t: 'light' | 'dark' | 'system') => void;
  setFontSize: (s: number) => void;
  setHighContrast: (c: boolean) => void;
} | null>(null);

const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return context;
};

const AccessibilityProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AccessibilityState>(() => {
    const saved = localStorage.getItem('quo-a11y');
    return saved ? JSON.parse(saved) : { theme: 'system', fontSize: 16, highContrast: false };
  });

  useEffect(() => {
    localStorage.setItem('quo-a11y', JSON.stringify(state));
    const root = window.document.documentElement;
    
    const isDark = state.theme === 'dark' || (state.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
    root.classList.toggle('high-contrast', state.highContrast);
    root.style.fontSize = `${state.fontSize}px`;
  }, [state]);

  const setTheme = (theme: 'light' | 'dark' | 'system') => setState(s => ({ ...s, theme }));
  const setFontSize = (fontSize: number) => setState(s => ({ ...s, fontSize }));
  const setHighContrast = (highContrast: boolean) => setState(s => ({ ...s, highContrast }));

  return (
    <AccessibilityContext.Provider value={{ state, setTheme, setFontSize, setHighContrast }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

// --- Workspace Context ---

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'High' | 'Standard' | 'Completed';
  dueDate: string;
  assignees: string[];
}

interface WorkspaceState {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  sidebarPinned: boolean;
  setSidebarPinned: (p: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (o: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceState | null>(null);

const useWorkspace = () => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
};

const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const [sidebarPinned, setSidebarPinned] = useState(() => localStorage.getItem('quo-sidebar-pinned') === 'true');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't1', title: 'Design System Audit', description: 'Review visual tokens and ensure they correlate with the brand\'s navy scale transitions.', status: 'todo', priority: 'High', dueDate: 'Oct 30', assignees: [IMAGES.avatar1] },
    { id: 't2', title: 'Typo Scale Sync', description: 'Sync mobile and desktop typography scales.', status: 'todo', priority: 'Standard', dueDate: 'Oct 31', assignees: [IMAGES.avatar2] },
    { id: 't3', title: 'Icon Library Update', description: 'Update lucide icons to latest version.', status: 'todo', priority: 'Standard', dueDate: 'Nov 02', assignees: [] },
    { id: 't4', title: 'Board Layout Grid', description: 'Implement 12-column responsive grid for the strategic board.', status: 'in-progress', priority: 'High', dueDate: 'Oct 28', assignees: [IMAGES.avatar1, IMAGES.avatar2] },
    { id: 't5', title: 'Glassmorphism Logic', description: 'Optimize CSS backdrop-filters for mobile performance.', status: 'in-progress', priority: 'Standard', dueDate: 'Oct 29', assignees: [IMAGES.avatar1] },
    { id: 't6', title: 'Initial Project Scaffold', description: 'Setup vite and folder architecture.', status: 'done', priority: 'Completed', dueDate: 'Oct 20', assignees: [IMAGES.avatar1] },
  ]);

  useEffect(() => {
    localStorage.setItem('quo-sidebar-pinned', String(sidebarPinned));
    if (sidebarPinned) setSidebarOpen(true);
  }, [sidebarPinned]);

  return (
    <WorkspaceContext.Provider value={{
      tasks, setTasks,
      sidebarPinned, setSidebarPinned,
      sidebarOpen, setSidebarOpen
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

// --- Helpers ---

const IMAGES = {
  profile: "https://lh3.googleusercontent.com/aida-public/AB6AXuDHZK0OUIGZ7oN2yXeAeUdJbMQ7iR1YinG67Bps_jmX9bhA4Mxq0FJk0M6s-qHLAc6mxf1co167TA4LcP1ggATnhWiX_Imp-oXgNLRHlYVCLpgMvTbcDqJjuAimpgOIPgqk5PMUa4yACHy6SS-ToT9BP0pJyK7ZO6WfHv5wCI6xu4B8DB6vM77XUFQtw_IJfYIaMQZHH0U1b0QAHq9wIeQffWrJCrp6kDlTjrFGJ_IpGhO2uhOYXXWuTjrb7c6dU4u1qAYDucmlBgw",
  avatar1: "https://lh3.googleusercontent.com/aida-public/AB6AXuBaT2-NdWJPwKZeViz45mvSePnWPH3MLudz82b002UrXj7p56HN2fYi9qMypBUBnbjl7uOCNwdpWd7gwgvL4_dkT2Nm01Oiql7V671raeNcMs1TiC4PN_UxBP3UWR6FBMGfeqPyRxF9MOi2wv1BBU3ZPMLegxDc376_rzEbzeJOZ7TR_Y-ZTRsrIev4I_ivnmhQUKyc0il583ItLRRa7e2PY-hdcr7Rs35AJVL1fj05c-sikXCUWvSgptaF-h-DmvLleqA1-xujwdI",
  avatar2: "https://lh3.googleusercontent.com/aida-public/AB6AXuCt1KVsPu-3h0jewAAqxWzZKsuYXDVsvdueBYZkkZiudk_cAyKQWSBjTXjq-QgAA-RxxhABf9j4W8tGmQqhU8MFdNJp_FFqy0NiYPD8UkpQylO4RlkFvSJA46B8I2h9BgZVcyWaVnkLhD7Qoin174mzbjxhi_EV7wMC5kfeBmq_WNowLtd72xLqpCJO8bCeZtnXeejdWaCTOhXyuVSqXZuqCaxBrrhd5ExiDasd2cEflXZjx8XINEnQTxtYrXUID9ulN3oF8DwSCiA",
  assignee1: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-J2j0M-kWjvHmwzeVOxhd5RpZB-aV-wAZJHlBHb12Rm175sXvd7yLOycYvdVu248ysQZkbeXQSuP-ISCBEx8kHgUPyIcr3QAjHlcV31-3jnH1R4uMy1mLUeAYc6Bm9cWLUMU9gVD5FHOf-U2rewKyVyijeAltLEfQijy4Aftsa9ZzphrwbNh9EzuojX1zQHSldEC2eqC10LzODLlgvBmW4cZfdHqECb8aMkJBy_usalKhokvYC6HN59FoK7R1rPnIz8q6l63AkHE",
  assignee2: "https://lh3.googleusercontent.com/aida-public/AB6AXuCwJ7qXzg5SaKjw7gJ6ZNB11QI0XIQB38pA1IBXsBvs-uiKR-97OS7UhBDLXuC2q9WGIQjNTptfpHFKl-Y-tr1OvZfzkSTtxqWqP2Y13rHc3OLzd48J9uwssahzzS6pOyrZzyAE1KvPFaEJAaR2uRkrCLwcv4NLI9sg0HNLaSxDEjiwpQvP-MdLyKrPo4teSHgXZUXsultuLq_Wx8LeKORyITfkGTXAXvrhlCmTLl0ft_QouFcxjrLPvOgS9YF4ixIBGKqN5_OModM",
  preview: "https://lh3.googleusercontent.com/aida-public/AB6AXuAUy_Dgwy9_4fTGIBUtUsBqnFVqosaUPztCkfxK_mam_ZThExEkMLylhAReQpOQghqvRTwYnS5TPPa_3nzfJc2y8F4BXd9MpmdRhCchEI_L9AxJ5yvK4vftYLmBBLVugKfOLZGHYYJi7YRoc8sawLemSpCuodjy8XCT2Y5D_zeqm7JqPyEYhNl_tjaVXZBEq52r4HIci-h-g5PPxDN7KQcqKaRYnYGBi-M8fBQnZ6xLQn1jDirQ0zet3ELqrI_xldCoVma4pQV_xvM"
};

// --- Universal Layout Components ---

const SidebarItem = ({ to, icon: Icon, label, active, collapsed }: { to: string, icon: any, label: string, active: boolean, collapsed: boolean, key?: any }) => (
  <Link to={to} title={label} className={`group flex items-center gap-4 transition-all duration-300 rounded-2xl ${active ? 'bg-quo-tint-2/40 text-quo-tint-4' : 'text-quo-tint-2 hover:text-quo-tint-4 hover:bg-quo-tint-2/20'} ${collapsed ? 'p-3 justify-center' : 'p-4 px-6'}`}>
    <div className="relative">
      <Icon size={24} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} strokeWidth={active ? 2.5 : 2} />
      {active && collapsed && (
        <motion.div layoutId="nav-dot" className="absolute -right-1 -top-1 w-2 h-2 bg-quo-tint-4 rounded-full" />
      )}
    </div>
    {!collapsed && (
      <span className="text-sm font-black tracking-widest uppercase truncate whitespace-nowrap">
        {label}
      </span>
    )}
  </Link>
);

const Sidebar = () => {
  const { sidebarPinned, setSidebarPinned, sidebarOpen, setSidebarOpen } = useWorkspace();
  const location = useLocation();

  const NAV_LINKS = [
    { to: "/", icon: BarChart3, label: "Dashboard" },
    { to: "/board", icon: Workflow, label: "Strategy Board" },
    { to: "/milestones", icon: Flag, label: "Milestones" },
    { to: "/docs", icon: FileText, label: "Documents" },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ 
        width: sidebarOpen ? 280 : 88,
        x: (sidebarPinned || sidebarOpen) ? 0 : -100
      }}
      onMouseEnter={() => !sidebarPinned && setSidebarOpen(true)}
      onMouseLeave={() => !sidebarPinned && setSidebarOpen(false)}
      className={`fixed left-0 top-0 bottom-0 z-[90] glass-dark border-r border-quo-shade-1/20 transition-all duration-500 ease-out flex flex-col shadow-2xl`}
    >
      <div className="h-16 flex items-center justify-between px-6 border-b border-quo-shade-1/40">
        <AnimatePresence mode="wait">
          {sidebarOpen ? (
            <motion.div key="logo-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center bg-quo-key rounded-lg border border-quo-tint-1 text-quo-tint-4 font-heading font-black text-xl">Q</div>
              <span className="font-heading font-black text-xl tracking-tighter text-quo-tint-4">Quo</span>
            </motion.div>
          ) : (
            <motion.div key="logo-small" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex justify-center">
              <div className="w-8 h-8 flex items-center justify-center bg-quo-key rounded-lg border border-quo-tint-1 text-quo-tint-4 font-heading font-black text-xl">Q</div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {sidebarOpen && (
          <button 
            onClick={() => setSidebarPinned(!sidebarPinned)}
            className={`touch-target transition-colors ${sidebarPinned ? 'text-quo-tint-4' : 'text-quo-tint-1 hover:text-quo-tint-4'}`}
            title={sidebarPinned ? "Unpin sidebar" : "Pin sidebar"}
          >
            {sidebarPinned ? <Pin size={18} /> : <PinOff size={18} />}
          </button>
        )}
      </div>

      <div className="flex-1 py-8 px-3 space-y-4 overflow-y-auto no-scrollbar">
        {NAV_LINKS.map(link => (
          <SidebarItem 
            key={link.to}
            to={link.to}
            icon={link.icon}
            label={link.label}
            active={location.pathname === link.to} 
            collapsed={!sidebarOpen} 
          />
        ))}
      </div>

      <div className="p-4 border-t border-quo-shade-1/40">
        <div className={`flex items-center gap-4 ${sidebarOpen ? 'px-2' : 'justify-center'}`}>
           <div className="w-10 h-10 rounded-full border border-quo-tint-1/40 overflow-hidden bg-quo-key shrink-0 ring-2 ring-transparent group-hover:ring-quo-tint-4 transition-all">
              <img src={IMAGES.profile} className="w-full h-full object-cover" />
           </div>
           {sidebarOpen && (
             <div className="overflow-hidden">
               <p className="text-xs font-black text-quo-tint-4 truncate">Alex Workspace</p>
               <p className="text-[9px] text-quo-tint-2 font-black uppercase tracking-widest truncate">Beta Product Team</p>
             </div>
           )}
        </div>
      </div>
    </motion.aside>
  );
};

const Header = ({ onOpenSettings }: { onOpenSettings: () => void }) => {
  const { setSidebarOpen, sidebarOpen, sidebarPinned } = useWorkspace();
  
  return (
    <header className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 glass-dark z-50 border-b border-quo-shade-1/40">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`touch-target transition-all duration-300 ${sidebarOpen ? 'text-quo-tint-4 rotate-180' : 'text-quo-tint-2 hover:text-quo-tint-4'}`}
        >
          {sidebarOpen && !sidebarPinned ? <ChevronLeft size={24} /> : <Menu size={24} />}
        </button>
        <div className="flex items-center gap-2">
          {!sidebarOpen && (
             <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center bg-quo-key rounded-lg border border-quo-tint-1 text-quo-tint-4 font-heading font-black text-xl">Q</div>
                <span className="hidden sm:block font-heading font-black text-xl tracking-tighter text-quo-tint-4 uppercase">Quo</span>
             </motion.div>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={onOpenSettings}
          className="touch-target text-quo-tint-2 hover:text-quo-tint-4 transition-colors"
          aria-label="Settings and Accessibility"
        >
          <Settings2 size={24} />
        </button>
      </div>
    </header>
  );
};

const SettingsModal = ({ open, onClose }: { open: boolean, onClose: () => void }) => {
  const { state, setTheme, setFontSize, setHighContrast } = useAccessibility();

  return (
    <AnimatePresence>
      {open && (
        <div className="contents">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-quo-shade-4/80 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm glass-dark z-[110] p-8 flex flex-col gap-8 shadow-2xl border-l border-quo-shade-1/20"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-heading font-bold text-quo-tint-4">Workspace Controls</h2>
              <button onClick={onClose} className="touch-target text-quo-tint-2 hover:text-quo-tint-4">
                <X size={24} />
              </button>
            </div>

            <section className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-quo-tint-3 flex items-center gap-2">
                <Sun size={14} /> Theme Variant
              </label>
              <div className="flex gap-2 p-1 bg-quo-shade-3/50 rounded-xl border border-quo-shade-1/40">
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold capitalize transition-all ${state.theme === t ? 'bg-quo-tint-2 text-quo-white shadow-lg' : 'text-quo-tint-2 hover:text-quo-tint-4'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-quo-tint-3 flex items-center gap-2">
                <Type size={14} /> Global Scaling
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" min="12" max="24" step="2"
                  value={state.fontSize} 
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="flex-1 accent-quo-tint-2 h-2 rounded-full appearance-none bg-quo-shade-3"
                />
                <span className="w-10 text-center font-mono text-quo-tint-4 font-bold bg-quo-key rounded py-1">{state.fontSize}px</span>
              </div>
            </section>

            <section className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-quo-tint-3 flex items-center gap-2">
                <Contrast size={14} /> Visual Clarity
              </label>
              <button 
                onClick={() => setHighContrast(!state.highContrast)}
                className={`w-full py-4 rounded-xl border transition-all flex items-center justify-between px-6 ${state.highContrast ? 'bg-quo-tint-4 text-quo-shade-4 border-quo-tint-4 font-black' : 'bg-quo-shade-4/50 text-quo-tint-2 border-quo-shade-1/40'}`}
              >
                <span>Enhanced Contrast</span>
                <div className={`w-10 h-6 rounded-full relative transition-colors ${state.highContrast ? 'bg-quo-shade-4' : 'bg-quo-tint-1'}`}>
                  <div className={`absolute top-1 bottom-1 w-4 rounded-full bg-quo-white transition-all ${state.highContrast ? 'right-1' : 'left-1'}`} />
                </div>
              </button>
            </section>

            <div className="mt-auto border-t border-quo-shade-1/40 pt-8 text-center space-y-2">
              <p className="text-[10px] text-quo-tint-2 tracking-[0.2em] font-medium opacity-50">
                QUO SYSTEM ARCHITECTURE v1.0
              </p>
              <p className="text-[9px] text-quo-tint-1 font-mono uppercase">
                Optimized for Solopreneurs
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- Screen Components ---

const DashboardView = () => {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-12">
      <header>
        <h1 className="text-5xl font-heading font-black text-quo-tint-4 mb-3 tracking-tighter">Good morning, Alex.</h1>
        <p className="text-xl text-quo-tint-2 font-medium max-w-lg leading-relaxed">
          Focus is your leverage.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-8 glass-dark rounded-3xl p-10 flex flex-col justify-between border border-quo-tint-1/30 min-h-[250px] relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 -m-12 w-64 h-64 bg-quo-tint-1/10 rounded-full blur-[80px] group-hover:scale-125 transition-transform duration-1000" />
          <div className="relative z-10">
            <h2 className="text-quo-tint-3 font-black uppercase tracking-[0.3em] text-[10px] mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-quo-tint-4 animate-pulse" /> Current Focus
            </h2>
            <h3 className="text-3xl font-black text-quo-tint-4 leading-tight mb-2">Implement TopAppBar Architecture</h3>
            <p className="text-quo-tint-2 text-lg font-medium">Integrating the new JSON specifications for the global navigation header.</p>
          </div>
          <div className="mt-10 flex gap-4 z-10">
            <Link to="/board" className="bg-quo-tint-2 text-quo-white px-8 h-touch-target rounded-2xl font-black text-sm shadow-2xl shadow-quo-shade-4 hover:bg-quo-tint-1 transition-all flex items-center gap-2 hover:-translate-y-1 active:translate-y-0">
              Go to Board <ChevronRight size={18} />
            </Link>
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col gap-8">
          <div className="glass p-8 rounded-3xl flex items-center gap-8 border border-quo-tint-1/20 transition-all hover:bg-quo-tint-2/10 shadow-xl group">
            <div className="w-20 h-20 rounded-full bg-quo-tint-1/30 flex items-center justify-center text-quo-tint-4 border border-quo-tint-1/40 group-hover:rotate-12 transition-transform duration-500">
              <TrendingUp size={40} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-quo-tint-3 mb-1">Velocity</p>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-heading font-black text-quo-tint-4 leading-none">24</span>
                <span className="text-xl text-quo-tint-2 font-black leading-none mb-1">/30</span>
              </div>
            </div>
          </div>
          <div className="glass p-8 rounded-3xl flex items-center gap-8 border border-quo-tint-1/20 transition-all hover:bg-quo-tint-2/10 shadow-xl group">
            <div className="w-20 h-20 rounded-full bg-quo-tint-1/30 flex items-center justify-center text-quo-tint-4 border border-quo-tint-1/40 group-hover:-rotate-12 transition-transform duration-500">
              <Flag size={40} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-quo-tint-3 mb-1">Next milestone</p>
              <h3 className="text-xl font-black text-quo-tint-4 leading-tight">Beta V2</h3>
              <p className="text-xs font-bold text-quo-tint-2 mt-1">Due in 3 days</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const BoardView = () => {
  const { tasks, setTasks } = useWorkspace();

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newTasks = [...tasks];
    const taskIndex = newTasks.findIndex(t => t.id === draggableId);
    if (taskIndex === -1) return;

    const [removed] = newTasks.splice(taskIndex, 1);
    removed.status = destination.droppableId as any;
    
    // Simple re-insertion logic, inserting at roughly the right place
    // In a real app we'd have a 'rank' field
    newTasks.push(removed);
    setTasks([...newTasks]);
  };

  const columns: { id: Task['status'], title: string }[] = [
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'done', title: 'Done' }
  ];

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="h-full flex flex-col gap-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-5xl font-heading font-black text-quo-tint-4 tracking-tighter">Strategic Board</h1>
          <p className="text-lg text-quo-tint-2 font-medium mt-1">Drag and drop tasks to manage workflow velocity.</p>
        </div>
        <button className="bg-quo-tint-2 text-quo-white px-8 h-touch-target rounded-2xl font-black text-sm shadow-xl hover:bg-quo-tint-1 transition-all flex items-center gap-2">
          <Plus size={20} /> Deploy New Task
        </button>
      </header>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 flex gap-8 overflow-x-auto pb-10 no-scrollbar snap-x min-h-[500px]">
          {columns.map((col) => (
            <div key={col.id} className="min-w-[340px] max-w-[340px] flex flex-col gap-6 snap-center">
              <h2 className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <span className="text-xl font-black text-quo-tint-4 tracking-tight">{col.title}</span>
                  <span className="w-7 h-7 rounded-lg bg-quo-tint-1/20 text-quo-tint-4 flex items-center justify-center text-xs font-black border border-quo-tint-1/40">
                    {tasks.filter(t => t.status === col.id).length}
                  </span>
                </div>
              </h2>

              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`flex-1 space-y-5 rounded-3xl transition-colors duration-300 p-2 ${snapshot.isDraggingOver ? 'bg-quo-tint-2/5' : ''}`}
                  >
                    {tasks
                      .filter(t => t.status === col.id)
                      .map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`glass-dark rounded-3xl p-8 border border-quo-tint-1/20 shadow-2xl transition-all duration-300 group ${snapshot.isDragging ? 'rotate-2 scale-105 border-quo-tint-4 z-[100]' : 'hover:border-quo-tint-4/40'}`}
                            >
                              <div className="flex justify-between items-start mb-6">
                                <span className={`text-[10px] px-2.5 py-1 rounded-lg uppercase font-black tracking-widest ${task.status === 'done' ? 'bg-emerald-500/20 text-emerald-400' : task.priority === 'High' ? 'bg-quo-tint-2/20 text-quo-tint-4' : 'bg-quo-tint-1/40 text-quo-tint-4'}`}>
                                  {task.priority}
                                </span>
                                <button className="text-quo-tint-1 hover:text-quo-tint-4 transition-colors p-1"><MoreVertical size={18} /></button>
                              </div>
                              <h3 className="text-xl font-black text-quo-tint-4 leading-tight mb-3 transition-colors">{task.title}</h3>
                              <p className="text-sm text-quo-tint-2 font-medium leading-relaxed line-clamp-2 mb-8">
                                {task.description}
                              </p>
                              <div className="flex justify-between items-center pt-6 border-t border-quo-shade-1/40">
                                <div className="flex items-center gap-2 text-quo-tint-2 text-xs font-black uppercase tracking-widest">
                                  <Clock size={14} />
                                  <span>{task.dueDate}</span>
                                </div>
                                <div className="flex -space-x-3">
                                  {task.assignees.map((avatar, idx) => (
                                    <div key={idx} className="w-9 h-9 rounded-full border-2 border-quo-black overflow-hidden shadow-lg bg-quo-key">
                                      <img src={avatar} className="w-full h-full object-cover" />
                                    </div>
                                  ))}
                                  {task.assignees.length === 0 && (
                                     <div className="w-9 h-9 rounded-full border-2 border-quo-black bg-quo-shade-3 flex items-center justify-center text-[10px] font-black text-quo-tint-2">NA</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </motion.div>
  );
};

const MilestonesView = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-16">
      <header>
          <h1 className="text-5xl font-heading font-black text-quo-tint-4 tracking-tighter">Project Milestones</h1>
          <p className="text-xl text-quo-tint-2 font-medium mt-2 max-w-2xl leading-relaxed">Tracking the critical path from concept to production-ready V1.0.</p>
      </header>

      <div className="relative pl-12 sm:pl-20 space-y-20 py-8">
        <div className="absolute left-6 sm:left-10 top-0 bottom-0 w-1 bg-quo-tint-1/20 rounded-full" />
        {[
          { title: 'Alpha Core Review', date: 'Oct 12', desc: 'Finalized high-performance data structures.', status: 'completed', assignees: [IMAGES.assignee1] },
          { title: 'Beta Integration', date: 'Nov 05', desc: 'Connecting the frosted frontend shell.', status: 'current', risk: true, assignees: [IMAGES.assignee1, IMAGES.assignee2] },
          { title: 'Release Candidate', date: 'Nov 20', desc: 'Total feature freeze and commencement of QA.', status: 'upcoming' },
        ].map((m, i) => (
          <div key={i} className="relative group">
            <div className={`absolute -left-[32px] sm:-left-[54px] top-4 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-4 border-quo-black z-10 flex items-center justify-center transition-all duration-500 ${m.status === 'completed' ? 'bg-emerald-500 scale-90' : m.status === 'current' ? 'bg-quo-tint-4 scale-110 shadow-[0_0_40px_rgba(173,184,196,0.3)] rotate-12' : 'bg-quo-tint-1 group-hover:bg-quo-tint-2'}`}>
              {m.status === 'completed' && <CheckCircle2 size={24} className="text-quo-white" />}
              {m.status === 'current' && <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-3 h-3 rounded-full bg-quo-black" />}
              {m.status === 'upcoming' && <Flag size={20} className="text-quo-tint-3" />}
            </div>
            <div className={`glass-dark p-10 rounded-3xl border shadow-2xl transition-all duration-500 ${m.status === 'current' ? 'border-quo-tint-4/50 bg-quo-tint-2/5' : 'border-quo-tint-1/20 opacity-60'}`}>
              <h3 className="text-3xl font-black text-quo-tint-4 tracking-tight">{m.title}</h3>
              <p className="text-lg text-quo-tint-2 font-medium mt-4">{m.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const DocsView = () => {
  const files = [
    { name: 'Site_Master_Plan_v2.pdf', date: 'Oct 24, 2025', size: '12.4 MB', type: 'PDF' },
    { name: 'Vendor_Agreement_Q3.docx', date: 'Oct 22, 2025', size: '2.1 MB', type: 'DOCX' },
    { name: 'Elevation_Render_01.png', date: 'Oct 15, 2025', size: '18.2 MB', type: 'PNG', preview: IMAGES.preview },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div>
          <h1 className="text-5xl font-heading font-black text-quo-tint-4 tracking-tighter">Document library</h1>
          <p className="text-xl text-quo-tint-2 font-medium mt-2">Central repository for project specifications.</p>
        </div>
        <button className="h-touch-target bg-quo-tint-2 text-quo-white px-10 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-quo-tint-1 shadow-2xl transition-all">
          <Upload size={20} /> UPLOAD
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {files.map((file, i) => (
          <div key={i} className="glass-dark rounded-3xl overflow-hidden border border-quo-tint-1/20 group hover:border-quo-tint-4/40 transition-all duration-500 shadow-2xl flex flex-col h-full">
            {file.preview && (
               <div className="h-44 relative overflow-hidden bg-quo-key">
                  <img src={file.preview} alt={file.name} className="w-full h-full object-cover opacity-60 grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
               </div>
            )}
            <div className="p-10 flex-1 flex flex-col">
              <h3 className="text-xl font-black text-quo-tint-4">{file.name}</h3>
              <p className="text-xs text-quo-tint-2 font-black mt-2 uppercase tracking-[0.1em] mb-10">{file.date}</p>
              <div className="mt-auto flex items-center gap-2 pt-6 border-t border-quo-shade-1/40">
                <span className="text-[10px] font-black tracking-widest bg-quo-tint-1/40 px-3 py-1 rounded-lg text-quo-tint-4">{file.type}</span>
                <span className="text-[10px] font-black tracking-widest bg-quo-shade-3 px-3 py-1 rounded-lg text-quo-tint-2">{file.size}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// --- App Shell ---

const AppContent = () => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { sidebarPinned, sidebarOpen } = useWorkspace();
  const location = useLocation();

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flow-gradient flex flex-col relative transition-colors duration-500">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <Sidebar />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <motion.main 
        animate={{ 
          paddingLeft: sidebarPinned ? 280 : 88,
          opacity: 1
        }}
        className="flex-1 w-full max-w-7xl mx-auto px-6 pt-32 pb-44 md:pb-24 transition-all duration-500 ease-out"
      >
        <AnimatePresence mode="wait">
          <Routes location={location}>
            <Route path="/" element={<DashboardView />} />
            <Route path="/board" element={<BoardView />} />
            <Route path="/milestones" element={<MilestonesView />} />
            <Route path="/docs" element={<DocsView />} />
          </Routes>
        </AnimatePresence>
      </motion.main>

      <footer className={`w-full py-16 flex flex-col items-center justify-center gap-6 text-quo-tint-2 opacity-30 font-black relative z-10 transition-all duration-500 ${sidebarPinned ? 'pl-[280px]' : 'pl-[88px]'}`}>
        <p className="text-[11px] tracking-[0.5em] text-center px-4 leading-loose">
          {currentYear} QUO v1.0 POWERED BY MO TAOANA
        </p>
      </footer>

      {/* Decorative flow elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden opacity-10">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-quo-tint-1 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-quo-shade-3 rounded-full blur-[150px]" />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <WorkspaceProvider>
          <Router>
            <AppContent />
          </Router>
        </WorkspaceProvider>
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}
