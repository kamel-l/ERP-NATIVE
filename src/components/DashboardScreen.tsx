/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  ShoppingCart, 
  Users, 
  Zap, 
  ArrowRight, 
  Briefcase, 
  CheckCircle, 
  Clock,
  FileText
} from 'lucide-react';
import { ERPProduct, ERPCustomer, ERPEmployee, ERPInvoice } from '../types';

interface DashboardScreenProps {
  products: ERPProduct[];
  customers: ERPCustomer[];
  employees: ERPEmployee[];
  invoices: ERPInvoice[];
  changeTab: (tab: string) => void;
  role: string;
  triggerCreateInvoice?: (clientName?: string) => void;
}

export default function DashboardScreen({
  products,
  customers,
  employees,
  invoices,
  changeTab,
  role,
  triggerCreateInvoice
}: DashboardScreenProps) {
  const [selectedChartMonth, setSelectedChartMonth] = useState<string | null>('Mai');

  // Compute live ERP counters from current props data
  const totalRevenue = customers.reduce((sum, c) => sum + c.revenue, 0) + 
                       invoices.filter(i => i.status === 'Payé').reduce((sum, i) => sum + i.amount, 0);

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const pendingOrdersCount = invoices.filter(i => i.status === 'En attente').length;
  const activeEmployeesCount = employees.filter(e => e.status === 'actif').length;

  const chartData = [
    { name: 'Jan', revenue: 45000, margin: 15 },
    { name: 'Fév', revenue: 58000, margin: 18 },
    { name: 'Mar', revenue: 51000, margin: 14 },
    { name: 'Avr', revenue: 73000, margin: 23 },
    { name: 'Mai', revenue: 95000, margin: 31 },
    { name: 'Juin', revenue: Math.round(totalRevenue / 1000), margin: Math.round(totalRevenue / 5000) }
  ];

  const recentActions = [
    { id: 1, title: 'Prélèvement d\'acier', desc: 'Thomas L. - Stock MTR-001 mis à jour', status: 'success', time: 'Il y a 5 min' },
    { id: 2, title: 'Nouvelle demande congé', desc: 'Karine M. - 3 jours (RTT) en attente', status: 'pending', time: 'Il y a 1 h' },
    { id: 3, title: 'Facture impayée', desc: 'Relance auto envoyée à Énergie Provence', status: 'warning', time: 'Il y a 3 h' }
  ];

  const getRoleGreetingAndAlerts = () => {
    switch (role) {
      case 'manager_stock':
        return {
          greeting: "Bonjour, Responsable Stock !",
          badge: "Logistique & Entrepôt",
          insight: lowStockCount > 0 
            ? `Attention: ${lowStockCount} articles sont en seuil d'alerte ou hors stock.` 
            : "Tous les niveaux de stock sont conformes à la politique de l'entreprise."
        };
      case 'commercial':
        return {
          greeting: "Bonjour, Commercial !",
          badge: "Force de Vente",
          insight: `Pipeline actif. Total CA client généré : ${(totalRevenue / 1000).toFixed(1)}k €.`
        };
      case 'directeur_finance':
        return {
          greeting: "Bonjour, Directeur Financier !",
          badge: "Direction Administrative et Financière",
          insight: pendingOrdersCount > 0 
            ? `Il y a ${pendingOrdersCount} factures en attente d'approbation ce matin.`
            : "Toutes les factures en attente ont été lettrées d'après votre clôture."
        };
      case 'responsable_rh':
        return {
          greeting: "Bonjour, Responsable RH !",
          badge: "Ressources Humaines",
          insight: "Les demandes de congés de l'équipe de production attendent votre visa."
        };
      default:
        return {
          greeting: "Tableau de bord Nexus PC",
          badge: "Console Centrale",
          insight: "Le système central d'information de l'entreprise est opérationnel."
        };
    }
  };

  const { greeting, badge, insight } = getRoleGreetingAndAlerts();

  return (
    <div className="flex-1 space-y-6" id="screen-dashboard">
      
      {/* Top Banner Contextual - Clean Premium Desktop design */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white shadow-md border border-slate-700/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded bg-white/10 text-emerald-300 border border-white/5">
              {badge}
            </span>
            <h2 className="text-2xl font-bold mt-3 text-white tracking-tight">{greeting}</h2>
            <p className="text-sm text-slate-300 mt-1">{insight}</p>
          </div>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs backdrop-blur-sm self-start md:self-auto">
            <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="font-mono text-slate-300">Base de données Nexus SQL : <strong className="text-emerald-300">Synchronisée</strong></span>
          </div>
        </div>
      </div>

      {/* Grid KPI Cards - Spacious on PC */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        
        {/* KPI 1 - CA */}
        <div 
          onClick={() => changeTab('finance')}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all duration-200 shadow-sm"
          id="kpi-revenue"
        >
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Chiffre d'Affaires</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {totalRevenue.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
          </p>
          <p className="text-xs text-emerald-600 mt-2 flex items-center font-medium gap-1">
            <span className="text-[10px] bg-emerald-100 px-1.5 py-0.5 rounded font-bold">+14.3%</span> vs mois dernier
          </p>
        </div>

        {/* KPI 2 - Stock Alert */}
        <div 
          onClick={() => changeTab('inventory')}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all duration-200 shadow-sm"
          id="kpi-stocks"
        >
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Stocks Critiques</span>
            <div className={`p-2 rounded-xl ${lowStockCount > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
              <AlertTriangle size={16} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{lowStockCount} fiches</p>
          <p className={`text-xs mt-2 font-medium ${lowStockCount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {lowStockCount > 0 ? 'Action requise à l\'entrepôt' : 'Niveaux de stocks optimaux'}
          </p>
        </div>

        {/* KPI 3 - Commandes */}
        <div 
          onClick={() => changeTab('finance')}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all duration-200 shadow-sm"
          id="kpi-orders"
        >
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Factures en attente</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <ShoppingCart size={16} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{pendingOrdersCount} factures</p>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-blue-600 font-medium truncate/max-w-[130px]">
              En cours: <strong className="font-semibold">{(invoices.filter(i => i.status === 'En attente').reduce((s, i) => s + i.amount, 0)).toLocaleString('fr-FR')} €</strong>
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                triggerCreateInvoice?.();
              }}
              className="text-[10px] bg-blue-605 bg-blue-650 bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-2 py-0.5 rounded transition-all cursor-pointer"
            >
              + Facture
            </button>
          </div>
        </div>

        {/* KPI 4 - Staff */}
        <div 
          onClick={() => changeTab('hr')}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all duration-200 shadow-sm"
          id="kpi-employees"
        >
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Effectif Central</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Users size={16} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{activeEmployeesCount} actifs</p>
          <p className="text-xs text-amber-600 mt-2 font-medium">
            {employees.filter(e => e.status === 'en_conge').length} collaborateurs en congé
          </p>
        </div>
      </div>

      {/* Main Grid: Chart + Activities side-by-side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Trend Interactive Section (Left / Center Pane) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm" id="sales-trend-chart">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Suivi d'Activité Commerciale (Chiffre d'Affaires)</h3>
              <p className="text-xs text-slate-500">Mois par mois - Performance du pipeline de vente</p>
            </div>
            {selectedChartMonth && (
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                {selectedChartMonth}: {chartData.find(d => d.name === selectedChartMonth)?.revenue}k €
              </span>
            )}
          </div>

          {/* Responsive Custom SVG Chart */}
          <div className="relative w-full h-48 flex items-end justify-between px-4 pt-4 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
            <svg className="absolute inset-0 w-full h-full text-slate-200" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="chart-grad-pc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.15"/>
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0"/>
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="100%" y2="30" stroke="rgba(148, 163, 184, 0.1)" />
              <line x1="0" y1="80" x2="100%" y2="80" stroke="rgba(148, 163, 184, 0.1)" />
              <line x1="0" y1="130" x2="100%" y2="130" stroke="rgba(148, 163, 184, 0.1)" />

              {/* Simulated Widescreen coordinates */}
              <path 
                d="M 30 140 C 90 120, 160 100, 240 120 C 320 90, 400 40, 500 20 C 600 15, 700 10, 800 10" 
                fill="none" 
                stroke="#059669" 
                strokeWidth="3" 
                strokeLinecap="round"
                className="hidden md:block"
              />
              <path 
                d="M 35 150 L 120 120 L 220 130 L 325 80 L 435 40 L 530 25" 
                fill="none" 
                stroke="#059669" 
                strokeWidth="3" 
                strokeLinecap="round"
                className="block md:hidden"
              />
            </svg>

            {/* Interactive touch targets over coordinate columns */}
            {chartData.map((d, index) => {
              const isSelected = selectedChartMonth === d.name;
              const percentageHeight = Math.min((d.revenue / 130) * 100, 100);
              return (
                <div 
                  key={d.name}
                  onClick={() => setSelectedChartMonth(d.name)}
                  className="flex flex-col items-center group cursor-pointer z-10 w-12"
                >
                  <div className="relative h-32 w-full flex items-end justify-center">
                    <div 
                      className={`w-2.5 rounded-t-full transition-all duration-300 ${isSelected ? 'bg-emerald-500 h-[65%]' : 'bg-slate-300 h-[45%] group-hover:bg-slate-400'}`}
                      style={{ height: `${percentageHeight}%` }}
                    />
                    {isSelected && (
                      <div className="absolute top-1/3 w-3.5 h-3.5 rounded-full bg-emerald-400 animate-pulse-ring" />
                    )}
                  </div>
                  <span className={`text-[11px] mt-3 font-semibold transition-colors ${isSelected ? 'text-emerald-600 font-bold' : 'text-slate-500 group-hover:text-slate-800'}`}>
                    {d.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Shortcuts & Action Pad (Right Pane) */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Raccourcis & Modules</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button 
                onClick={() => changeTab('inventory')}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 active:scale-95 text-center cursor-pointer border border-slate-100 hover:border-emerald-200 transition-all shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2 shadow-sm">
                  <Zap size={18} />
                </div>
                <span className="text-[11px] text-slate-800 font-semibold leading-tight">Scanner</span>
              </button>
              
              <button 
                onClick={() => changeTab('crm')}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-blue-50 active:scale-95 text-center cursor-pointer border border-slate-100 hover:border-blue-200 transition-all shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-2 shadow-sm">
                  <Users size={18} />
                </div>
                <span className="text-[11px] text-slate-800 font-semibold leading-tight">Clients</span>
              </button>

              <button 
                onClick={() => changeTab('hr')}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-amber-50 active:scale-95 text-center cursor-pointer border border-slate-100 hover:border-amber-200 transition-all shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2 shadow-sm">
                  <Briefcase size={18} />
                </div>
                <span className="text-[11px] text-slate-800 font-semibold leading-tight">Congés</span>
              </button>

              <button 
                onClick={() => triggerCreateInvoice?.()}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-pink-50 active:scale-95 text-center cursor-pointer border border-slate-100 hover:border-pink-200 transition-all shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center mb-2 shadow-sm">
                  <FileText size={18} />
                </div>
                <span className="text-[11px] text-slate-800 font-semibold leading-tight flex items-center gap-0.5">Facture</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-2">Statut Système</span>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-600">Poste de contrôle ERP :</span>
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                Opérationnel
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Thread - Full desktop length */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Mises à Jour d'Activité Réseau ERP</h3>
            <p className="text-xs text-slate-500">Flux bi-directionnel connecté à la base SQLite centralisée</p>
          </div>
          <span className="text-xs font-mono text-slate-400">72 requêtes/sec</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentActions.map((act) => (
            <div 
              key={act.id} 
              className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-white transition-all shadow-sm"
            >
              <div className="mt-0.5">
                {act.status === 'success' && (
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600"><CheckCircle size={16} /></div>
                )}
                {act.status === 'pending' && (
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600"><Clock size={16} /></div>
                )}
                {act.status === 'warning' && (
                  <div className="p-2 rounded-lg bg-red-100 text-red-600"><AlertTriangle size={16} /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 truncate">{act.title}</h4>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">{act.time}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-normal">{act.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
