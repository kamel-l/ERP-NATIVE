/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_CUSTOMERS, 
  INITIAL_EMPLOYEES, 
  INITIAL_LEAVE_REQUESTS, 
  INITIAL_INVOICES 
} from './data';
import { 
  ERPProduct, 
  ERPCustomer, 
  ERPEmployee, 
  ERPLeaveRequest, 
  ERPInvoice, 
  ApiLog 
} from './types';

import DashboardScreen from './components/DashboardScreen';
import InventoryScreen from './components/InventoryScreen';
import CrmScreen from './components/CrmScreen';
import HrScreen from './components/HrScreen';
import FinanceScreen from './components/FinanceScreen';
import SettingsScreen from './components/SettingsScreen';
import ControlCenter from './components/ControlCenter';
import NotificationToast from './components/NotificationToast';

import { 
  LayoutDashboard, 
  Layers, 
  Users, 
  UserSquare2, 
  FileText, 
  Terminal, 
  Settings, 
  Server, 
  Activity, 
  Wifi, 
  WifiOff, 
  Cpu, 
  Briefcase,
  PlusCircle
} from 'lucide-react';

export default function App() {
  // Global Shared ERP States (Mock SQLite Database core)
  const [products, setProducts] = useState<ERPProduct[]>(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState<ERPCustomer[]>(INITIAL_CUSTOMERS);
  const [employees, setEmployees] = useState<ERPEmployee[]>(INITIAL_EMPLOYEES);
  const [leaveRequests, setLeaveRequests] = useState<ERPLeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [invoices, setInvoices] = useState<ERPInvoice[]>(INITIAL_INVOICES);

  // PC Navigation Active Tab: 'dashboard' | 'inventory' | 'crm' | 'hr' | 'finance' | 'backoffice' | 'specifications'
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [role, setRole] = useState<string>('manager_stock');
  const [connection, setConnection] = useState<'online' | 'offline'>('online');

  // Automated invoice flow helper states
  const [initialInvoiceClient, setInitialInvoiceClient] = useState<string>('');
  const [forceAddInvoice, setForceAddInvoice] = useState<boolean>(false);

  const triggerCreateInvoiceFlow = (clientName?: string) => {
    if (clientName) {
      setInitialInvoiceClient(clientName);
    } else {
      setInitialInvoiceClient('');
    }
    setForceAddInvoice(true);
    setActiveTab('finance');
    logApiTraffic('GET', '/api/v1/active-form', 200);
  };

  const handleInvoiceModalOpened = () => {
    setForceAddInvoice(false);
  };

  // Push Notifications state
  const [activeNotification, setActiveNotification] = useState<{ title: string, body: string } | null>(null);

  // Http API traffic logs state
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([
    { id: 'log-0', timestamp: new Date(Date.now() - 60000).toISOString(), method: 'GET', endpoint: '/api/v1/auth/session', status: 200, payload: '{"uid": "user_erp_821", "role": "manager_stock"}' },
    { id: 'log-1', timestamp: new Date().toISOString(), method: 'GET', endpoint: '/api/v1/inventory', status: 200, payload: `{"count": ${INITIAL_PRODUCTS.length}}` }
  ]);

  // Log action events in stream
  const logApiTraffic = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => {
    const freshLog: ApiLog = {
      id: `log-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      method,
      endpoint,
      status,
      payload
    };
    setApiLogs(prev => [...prev, freshLog]);
  };

  // Sync state event modifiers (used by control panels & simulated actions)
  const updateProductStock = (id: string, amountChange: number) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        const nextStock = Math.max(0, p.stock + amountChange);
        return { ...p, stock: nextStock };
      }
      return p;
    }));
  };

  const addNewProduct = (product: ERPProduct) => {
    setProducts(prev => [...prev, product]);
  };

  const updateProduct = (updated: ERPProduct) => {
    setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addNewCustomer = (customer: ERPCustomer) => {
    setCustomers(prev => [...prev, customer]);
  };

  const submitLeaveRequest = (req: ERPLeaveRequest) => {
    setLeaveRequests(prev => [...prev, req]);
  };

  const updateLeaveRequestStatus = (id: string, status: 'Approuvé' | 'Refusé') => {
    setLeaveRequests(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, status };
      }
      return r;
    }));
  };

  const addNewInvoice = (inv: ERPInvoice) => {
    setInvoices(prev => [...prev, inv]);
  };

  const clearLogs = () => {
    setApiLogs([]);
  };

  const clearDatabase = (type: 'all' | 'invoices' | 'customers' | 'products' | 'hr' | 'reset-default') => {
    if (type === 'all') {
      setProducts([]);
      setCustomers([]);
      setEmployees([]);
      setLeaveRequests([]);
      setInvoices([]);
      setApiLogs([]);
      logApiTraffic('DELETE', '/api/v1/database/clear', 200, '{"status": "all_cleared"}');
    } else if (type === 'invoices') {
      setInvoices([]);
      logApiTraffic('DELETE', '/api/v1/database/clear-invoices', 200, '{"status": "invoices_cleared"}');
    } else if (type === 'customers') {
      setCustomers([]);
      logApiTraffic('DELETE', '/api/v1/database/clear-customers', 200, '{"status": "customers_cleared"}');
    } else if (type === 'products') {
      setProducts([]);
      logApiTraffic('DELETE', '/api/v1/database/clear-products', 200, '{"status": "products_cleared"}');
    } else if (type === 'hr') {
      setLeaveRequests([]);
      logApiTraffic('DELETE', '/api/v1/database/clear-hr', 200, '{"status": "hr_cleared"}');
    } else if (type === 'reset-default') {
      setProducts(INITIAL_PRODUCTS);
      setCustomers(INITIAL_CUSTOMERS);
      setEmployees(INITIAL_EMPLOYEES);
      setLeaveRequests(INITIAL_LEAVE_REQUESTS);
      setInvoices(INITIAL_INVOICES);
      setApiLogs([
        { id: 'log-0', timestamp: new Date(Date.now() - 60000).toISOString(), method: 'GET', endpoint: '/api/v1/auth/session', status: 200, payload: '{"uid": "user_erp_821", "role": "manager_stock"}' },
        { id: 'log-1', timestamp: new Date().toISOString(), method: 'GET', endpoint: '/api/v1/inventory', status: 200, payload: `{"count": ${INITIAL_PRODUCTS.length}}` }
      ]);
      logApiTraffic('POST', '/api/v1/database/reset-default', 200, '{"status": "reset_to_default_mock_data"}');
    }
  };

  const triggerPushNotification = (title: string, body: string) => {
    setActiveNotification({ title, body });
    logApiTraffic('POST', '/api/v1/hardware/push-broadcast', 202, JSON.stringify({ title, body, status: 'broadcasted' }));
  };

  const clearNotification = () => {
    setActiveNotification(null);
  };

  const toggleConnection = () => {
    setConnection(prev => {
      const next = prev === 'online' ? 'offline' : 'online';
      logApiTraffic('PATCH', '/api/v1/client/network-status', 200, JSON.stringify({ connection: next }));
      return next;
    });
  };

  const getRoleLabel = () => {
    switch (role) {
      case 'manager_stock': return 'Manager Logistique / Stock';
      case 'commercial': return 'Commercial (CRM)';
      case 'directeur_finance': return 'Directeur Financier';
      case 'responsable_rh': return 'Responsable des RH';
      default: return 'Opérateur ERP';
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans antialiased selection:bg-blue-500/10 selection:text-blue-600">
      
      {/* 1. SIDEBAR NAVIGATION LEFT (Sleek dark PC design) */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col justify-between shrink-0 border-r border-slate-950 select-none font-sans shadow-2xl relative z-20">
        
        <div className="flex flex-col min-h-0">
          
          {/* Logo Brand Header */}
          <div className="p-5 border-b border-slate-850 flex items-center gap-3 bg-slate-950/40">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-extrabold text-sm text-white shadow shadow-emerald-500/40">
              N
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5 uppercase font-mono">
                Nexus ERP Desktop
              </h1>
              <span className="block text-[10px] text-slate-450 font-semibold tracking-wider font-mono uppercase">Workstation v2.0</span>
            </div>
          </div>

          {/* Quick Connection Panel inside Sidebar */}
          <div className="p-4 border-b border-slate-850 bg-slate-950/20 text-[11px] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Liaison SQL :</span>
              <span className={`font-mono text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                connection === 'online' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse'
              }`}>
                {connection === 'online' ? 'CONNECTÉ' : 'HORS-LIGNE'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Bilan Réseau :</span>
              <span className="text-slate-300 font-mono">12ms latency</span>
            </div>
          </div>

          {/* Role selection quick panel inside Sidebar */}
          <div className="p-4 border-b border-slate-850 bg-slate-950/10">
            <label className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1.5 font-mono">Mon Profil ERP</label>
            <select 
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                logApiTraffic('POST', '/api/v1/auth/role-switch', 200, `{"newRole": "${e.target.value}"}`);
              }}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-lg p-2 text-xs font-semibold text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="manager_stock">Manager de Stock</option>
              <option value="commercial">Commercial (CRM)</option>
              <option value="directeur_finance">Directeur Financier</option>
              <option value="responsable_rh">Responsable RH</option>
            </select>
            <span className="block text-[10px] text-slate-500 italic mt-1 bg-slate-950/20 p-1 rounded border border-slate-850 leading-relaxed font-mono">
              Accréditation active : <strong className="text-slate-300 font-bold">{role === 'manager_stock' ? 'Entrepôt' : role === 'commercial' ? 'Clientèle' : role === 'directeur_finance' ? 'Financier' : 'RH'}</strong>
            </span>
          </div>

          {/* Sidebar Navigation Links List */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold px-2 py-1 mb-1 font-mono">PILOTAGE</span>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard size={15} />
              Tableau de Bord
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'inventory' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Layers size={15} />
              Gestion des Stocks
            </button>

            <button
              onClick={() => setActiveTab('crm')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'crm' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Users size={15} />
              CRM & Clientèle
            </button>

            <button
              onClick={() => setActiveTab('hr')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'hr' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Briefcase size={15} />
              Ressources Humaines
            </button>

            <button
              onClick={() => setActiveTab('finance')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'finance' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <FileText size={15} />
              Finances & Comptabilité
            </button>

            <div className="px-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => triggerCreateInvoiceFlow()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[10px] font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-950/40 hover:shadow-emerald-900/40 active:scale-95 transition-all text-center cursor-pointer font-mono"
              >
                <PlusCircle size={13} />
                CRÉER UNE FACTURE
              </button>
            </div>

            <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold px-2 py-1 pt-3 mb-1 font-mono text-left">DIAGNOSTICS SYSTEMS</span>

            <button
              onClick={() => setActiveTab('backoffice')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'backoffice' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <span className="flex items-center gap-3">
                <Terminal size={15} />
                Moniteur SQLite & Logs
              </span>
              {apiLogs.length > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-500 text-white font-black font-mono">
                  {apiLogs.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('specifications')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'specifications' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Settings size={15} />
              Paramètres & Blueprints
            </button>
          </nav>

        </div>

        {/* Sidebar Footer with system statuses */}
        <div className="p-4 border-t border-slate-850 text-[10px] text-slate-500 font-mono space-y-1 bg-slate-950/20">
          <div className="flex items-center justify-between">
            <span>Base SQL :</span>
            <span className="text-emerald-500 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              ACTIVE
            </span>
          </div>
          <div>Node server bound: <strong className="text-slate-400">0.0.0.0:3000</strong></div>
        </div>
      </aside>

      {/* 2. MAIN COCKPIT FRAME */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-slate-50 relative overflow-hidden">
        
        {/* Top bar header info */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 relative z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">
              {activeTab === 'dashboard' && '🏢 TABLEAU DE BORD DE L\'ENTREPRISE'}
              {activeTab === 'inventory' && '📦 GESTION DES STOCKS COMMERCIAUX'}
              {activeTab === 'crm' && '🤝 FICHIER DE RELATION CLIENT (CRM)'}
              {activeTab === 'hr' && '👥 PORTAIL DES RESSOURCES HUMAINES'}
              {activeTab === 'finance' && '💰 SUIVI DE TRÉSORERIE ET FACTURATION'}
              {activeTab === 'backoffice' && '⚙️ MONITEUR REQUÊTES SQLITE & LOGS'}
              {activeTab === 'specifications' && '⚙️ PARAMÈTRES & CONFIGURATION ERP'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            {/* Quick Network display on top bar */}
            <div className="hidden sm:flex items-center gap-2 text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              {connection === 'online' ? (
                <>
                  <Wifi size={12} className="text-emerald-600 animate-pulse" />
                  <span className="font-bold text-emerald-700 uppercase">Réseau branché</span>
                </>
              ) : (
                <>
                  <WifiOff size={12} className="text-amber-600 animate-pulse" />
                  <span className="font-bold text-amber-700 uppercase">Synchronisation locale active</span>
                </>
              )}
            </div>

            <span className="hidden md:inline text-slate-500 font-medium">Session : <strong className="text-slate-800 font-bold uppercase">{getRoleLabel()}</strong></span>
          </div>
        </header>

        {/* Dynamic viewport contents */}
        <div className="flex-1 overflow-y-auto px-6 py-6" id="dashboard-scroller">
          
          {activeTab === 'dashboard' && (
            <DashboardScreen 
              products={products}
              customers={customers}
              employees={employees}
              invoices={invoices}
              changeTab={setActiveTab}
              role={role}
              triggerCreateInvoice={triggerCreateInvoiceFlow}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryScreen 
              products={products}
              updateProductStock={updateProductStock}
              addNewProduct={addNewProduct}
              updateProduct={updateProduct}
              deleteProduct={deleteProduct}
              onLogApi={logApiTraffic}
            />
          )}

          {activeTab === 'crm' && (
            <CrmScreen 
              customers={customers}
              addNewCustomer={addNewCustomer}
              onLogApi={logApiTraffic}
              triggerCreateInvoice={triggerCreateInvoiceFlow}
            />
          )}

          {activeTab === 'hr' && (
            <HrScreen 
              employees={employees}
              leaveRequests={leaveRequests}
              role={role}
              submitLeaveRequest={submitLeaveRequest}
              updateLeaveRequestStatus={updateLeaveRequestStatus}
              onLogApi={logApiTraffic}
              triggerPushNotification={triggerPushNotification}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceScreen 
              invoices={invoices}
              addNewInvoice={addNewInvoice}
              onLogApi={logApiTraffic}
              customers={customers}
              initialInvoiceClient={initialInvoiceClient}
              forceAddInvoice={forceAddInvoice}
              onAddInvoiceHandled={handleInvoiceModalOpened}
              products={products}
            />
          )}

          {activeTab === 'backoffice' && (
            <div className="h-full flex flex-col justify-stretch">
              <ControlCenter 
                products={products}
                customers={customers}
                leaveRequests={leaveRequests}
                apiLogs={apiLogs}
                clearLogs={clearLogs}
                triggerPushNotification={triggerPushNotification}
                updateProductStock={updateProductStock}
                role={role}
              />
            </div>
          )}

          {activeTab === 'specifications' && (
            <SettingsScreen 
              role={role}
              setRole={setRole}
              connection={connection}
              toggleConnection={toggleConnection}
              onLogApi={logApiTraffic}
              clearDatabase={clearDatabase}
            />
          )}

        </div>

        {/* Widescreen professional footer bar */}
        <footer className="h-8 bg-white border-t border-slate-200 text-center text-[10px] text-slate-500 leading-8 select-none shrink-0 font-mono flex items-center justify-between px-6">
          <span>PORT AUTOMATIQUE : 3000 CONSOLE</span>
          <span className="uppercase text-slate-400 font-bold">&#169; 2026 NEXUS METADATA SYSTEMS • PC STATION PILOT</span>
          <span>SYSTEM RUNTIME : ACTIVE</span>
        </footer>

      </div>

      {/* 3. FLOAT SYSTEM PUSH NOTIFICATION TOAST POPUP */}
      {activeNotification && (
        <NotificationToast 
          title={activeNotification.title}
          body={activeNotification.body}
          onClose={clearNotification}
        />
      )}

    </div>
  );
}
