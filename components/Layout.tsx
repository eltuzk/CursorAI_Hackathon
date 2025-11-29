import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, BrainCircuit, Map, Milestone, LogOut, Settings, User } from 'lucide-react';
import { useStore } from '../store';
import { clsx } from 'clsx';

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => clsx(
        "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium",
        isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentTopic, setCurrentTopic } = useStore();
  const location = useLocation();

  const topics = ['React', 'TypeScript', 'Node.js', 'System Design'];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 fixed h-full z-10 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
            <BrainCircuit size={28} />
            <span>SmartPrep</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem to="/quiz" icon={<BrainCircuit size={20} />} label="Adaptive Quiz" />
          <NavItem to="/map" icon={<Map size={20} />} label="Knowledge Map" />
          <NavItem to="/path" icon={<Milestone size={20} />} label="Learning Path" />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-4 mb-4">
             <label className="text-xs font-semibold text-slate-500 uppercase">Current Focus</label>
             <select 
               value={currentTopic}
               onChange={(e) => setCurrentTopic(e.target.value)}
               className="mt-2 w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
             >
               {topics.map(t => <option key={t} value={t}>{t}</option>)}
             </select>
          </div>
          
          <div className="flex items-center gap-3 p-2 text-slate-600 hover:text-slate-900 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                JD
            </div>
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">John Doe</p>
                <p className="text-xs text-slate-400">Pro Member</p>
            </div>
            <Settings size={16} />
          </div>
        </div>
      </aside>

      {/* Mobile Nav Placeholder (Sticky bottom for mobile usually, simplified here) */}
      
      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-x-hidden">
        {/* Header for Mobile */}
        <div className="md:hidden flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
                <BrainCircuit size={24} />
                <span>SmartPrep</span>
            </div>
            {/* Simple Mobile Menu Trigger could go here */}
        </div>
        
        {children}
      </main>
    </div>
  );
};
