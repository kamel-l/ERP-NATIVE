/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Database, 
  Terminal, 
  BellRing, 
  BookOpen, 
  Cpu, 
  Trash2, 
  ArrowRightLeft, 
  Layers, 
  Users, 
  Inbox, 
  ChevronRight 
} from 'lucide-react';
import { ApiLog, ERPProduct, ERPCustomer, ERPLeaveRequest, ERPInvoice } from '../types';

interface ControlCenterProps {
  products: ERPProduct[];
  customers: ERPCustomer[];
  leaveRequests: ERPLeaveRequest[];
  apiLogs: ApiLog[];
  clearLogs: () => void;
  triggerPushNotification: (title: string, body: string) => void;
  updateProductStock: (id: string, amountChange: number) => void;
  role: string;
}

export default function ControlCenter({
  products,
  customers,
  leaveRequests,
  apiLogs,
  clearLogs,
  triggerPushNotification,
  updateProductStock,
  role
}: ControlCenterProps) {
  const [activeTab, setActiveTab] = useState<'db' | 'logs' | 'push' | 'doc'>('db');
  
  // Database sub tab selector
  const [dbSubTab, setDbSubTab] = useState<'products' | 'customers' | 'leaves'>('products');

  // Push notification state form
  const [notifHeader, setNotifHeader] = useState('Alerte Approvisionnement');
  const [notifMessage, setNotifMessage] = useState('Stock de bobines d\'aluminium au seuil critique (3T). Commande à passer.');

  const handleShootPush = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifHeader || !notifMessage) return;

    triggerPushNotification(notifHeader, notifMessage);
    setNotifMessage('');
  };

  const getRoleLabel = () => {
    switch (role) {
      case 'manager_stock': return 'Manager Logistique / Stock';
      case 'commercial': return 'Commercial (CRM)';
      case 'directeur_finance': return 'Directeur Administratif & Financier';
      case 'responsable_rh': return 'Responsable des Ressources Humaines';
      default: return 'Session ERP Générale';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm h-[705px]" id="control-panel">
      {/* Top High Density Console Bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          <div>
            <h1 className="text-xs font-mono font-bold tracking-tight text-slate-900 flex items-center gap-1.5 uppercase">
              <Cpu size={13} className="text-blue-600" />
              NEXUS BACK-OFFICE CONSOLE
            </h1>
            <span className="block text-[10px] text-slate-500 font-medium">Session Active : <strong className="text-slate-800">{getRoleLabel()}</strong></span>
          </div>
        </div>

        <span className="text-[10px] bg-slate-100 text-slate-600 font-mono font-bold px-2 py-0.5 rounded border border-slate-200">
          SQLite V3 / Live Pipeline
        </span>
      </div>

      {/* Navigation tabs following High Density design spec */}
      <div className="flex bg-slate-50 border-b border-slate-200 text-xs font-mono">
        <button
          onClick={() => setActiveTab('db')}
          className={`flex-1 py-3 px-2 text-center border-b-[2px] flex items-center justify-center gap-1.5 transition-all text-[11px] font-bold ${
            activeTab === 'db' 
              ? 'border-blue-600 text-blue-600 bg-white' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <Database size={13} />
          SQLite DB
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`relative flex-1 py-3 px-2 text-center border-b-[2px] flex items-center justify-center gap-1.5 transition-all text-[11px] font-bold ${
            activeTab === 'logs' 
              ? 'border-blue-600 text-blue-600 bg-white' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <Terminal size={13} />
          API Logs
          {apiLogs.length > 0 && (
            <span className="absolute top-1 right-2 px-1.5 py-0.5 text-[8px] rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {apiLogs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('push')}
          className={`flex-1 py-3 px-2 text-center border-b-[2px] flex items-center justify-center gap-1.5 transition-all text-[11px] font-bold ${
            activeTab === 'push' 
              ? 'border-blue-600 text-blue-600 bg-white' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <BellRing size={13} />
          Push Notif
        </button>
        <button
          onClick={() => setActiveTab('doc')}
          className={`flex-1 py-3 px-2 text-center border-b-[2px] flex items-center justify-center gap-1.5 transition-all text-[11px] font-bold ${
            activeTab === 'doc' 
              ? 'border-blue-600 text-blue-600 bg-white' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
          }`}
        >
          <BookOpen size={13} />
          Doc ERP
        </button>
      </div>

      {/* Tab Contents Frame */}
      <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50">
        
        {/* TAB 1: LIVE SQLITE DATABASES INTERACTIVE VIEWER */}
        {activeTab === 'db' && (
          <div className="flex-1 overflow-hidden flex flex-col p-4">
            
            {/* Database selector header */}
            <div className="flex gap-2 mb-3 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setDbSubTab('products')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${
                  dbSubTab === 'products' ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Table_Produits ({products.length})
              </button>
              <button
                onClick={() => setDbSubTab('customers')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${
                  dbSubTab === 'customers' ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Table_Clients ({customers.length})
              </button>
              <button
                onClick={() => setDbSubTab('leaves')}
                className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${
                  dbSubTab === 'leaves' ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Table_RH_Conge ({leaveRequests.length})
              </button>
            </div>

            {/* Displaying Live Database table row list */}
            <div className="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              {dbSubTab === 'products' && (
                <table className="w-full text-left border-collapse text-[11px] font-mono">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase">
                      <th className="p-2.5 font-bold">ID_Code</th>
                      <th className="p-2.5 font-bold">Designation</th>
                      <th className="p-2.5 font-bold">Stock_Dispo</th>
                      <th className="p-2.5 font-bold text-center">Mod_Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-2.5 font-bold text-blue-600">{p.id}</td>
                        <td className="p-2.5 truncate max-w-[124px] text-slate-950 font-medium" title={p.name}>{p.name}</td>
                        <td className="p-2.5">
                          <span className={`font-bold ${p.stock <= p.minStock ? 'text-red-600 bg-red-50 px-1 rounded' : 'text-slate-700'}`}>
                            {p.stock}
                          </span> {p.unit}
                        </td>
                        <td className="p-2.5 text-center">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => updateProductStock(p.id, -1)}
                              disabled={p.stock <= 0}
                              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 border border-slate-200 text-[10px] font-bold active:scale-95 transition-all shadow-sm"
                            >
                              -1
                            </button>
                            <button
                              onClick={() => updateProductStock(p.id, 1)}
                              className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 text-[10px] font-bold active:scale-95 transition-all shadow-sm"
                            >
                              +1
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {dbSubTab === 'customers' && (
                <table className="w-full text-left border-collapse text-[11px] font-mono">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase">
                      <th className="p-2.5 font-bold">Client_ID</th>
                      <th className="p-2.5 font-bold">Raison_Sociale</th>
                      <th className="p-2.5 font-bold">Contact</th>
                      <th className="p-2.5 font-bold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {customers.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-2.5 font-bold text-blue-600">{c.id}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{c.company}</td>
                        <td className="p-2.5 text-slate-600">{c.name}</td>
                        <td className="p-2.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${c.status === 'deal' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                            {c.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {dbSubTab === 'leaves' && (
                <table className="w-full text-left border-collapse text-[11px] font-mono">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase">
                      <th className="p-2.5 font-bold">ID_Ticket</th>
                      <th className="p-2.5 font-bold">Employe</th>
                      <th className="p-2.5 font-bold">Type</th>
                      <th className="p-2.5 font-bold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {leaveRequests.map(l => (
                      <tr key={l.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-2.5 font-bold text-amber-600">{l.id}</td>
                        <td className="p-2.5 font-medium text-slate-900">{l.employeeName}</td>
                        <td className="p-2.5 text-slate-600">{l.type}</td>
                        <td className="p-2.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                            l.status === 'Approuvé' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : l.status === 'Refusé' 
                                ? 'bg-red-50 text-red-700 border-red-250' 
                                : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                          }`}>
                            {l.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <p className="text-[10px] text-slate-500 font-mono mt-3 leading-tight flex items-center gap-1">
              <ArrowRightLeft size={10} className="text-blue-500 animate-bounce" />
              Les modifications directes sur ces lignes se répercutent à la milliseconde sur l'écran de l'émulateur.
            </p>
          </div>
        )}

        {/* TAB 2: LIVE GATEWAY API LOGGER STREAM */}
        {activeTab === 'logs' && (
          <div className="flex-1 overflow-hidden flex flex-col p-4 font-mono">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center gap-1">
                <Terminal size={12} className="text-blue-600" />
                Live HTTP Network Diagnostics
              </span>

              {apiLogs.length > 0 && (
                <button
                  onClick={clearLogs}
                  className="flex items-center gap-1.5 text-[9px] !text-red-600 bg-red-50 hover:bg-red-100 p-1 px-2.5 rounded-lg border border-red-200 hover:scale-95 transition-all text-right font-bold cursor-pointer"
                >
                  <Trash2 size={10} /> Effacer
                </button>
              )}
            </div>

            {/* logs feed list */}
            <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 space-y-2 max-h-[380px] shadow-inner">
              {apiLogs.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-[10px]">
                  <Inbox size={24} className="mx-auto mb-1.5 opacity-30" />
                  Aucune requête émise.<br />Naviguez sur le smartphone pour générer du trafic.
                </div>
              ) : (
                [...apiLogs].reverse().map(log => {
                  const getStatusColor = (code: number) => {
                    if (code >= 200 && code < 300) return 'text-emerald-600 font-bold';
                    if (code >= 400) return 'text-red-600 font-bold';
                    return 'text-blue-600';
                  };

                  const getMethodColor = (m: string) => {
                    switch (m) {
                      case 'GET': return 'text-blue-600 bg-blue-50 border-blue-200';
                      case 'POST': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
                      case 'PATCH': return 'text-amber-700 bg-amber-50 border-amber-200';
                      default: return 'text-slate-600 bg-slate-100 border-slate-200';
                    }
                  };

                  return (
                    <div 
                      key={log.id}
                      className="p-2 border-b border-slate-100 flex flex-col gap-1.5 transition-all hover:bg-slate-50/50 rounded"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.2 rounded border font-bold text-[8px] tracking-wide ${getMethodColor(log.method)}`}>
                            {log.method}
                          </span>
                          <span className="text-slate-800 font-semibold">{log.endpoint}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={getStatusColor(log.status)}>{log.status}</span>
                          <span className="text-[8px] text-slate-400">{log.timestamp.split('T')[1].split('.')[0]}</span>
                        </div>
                      </div>

                      {log.payload && (
                        <div className="text-[9px] text-slate-600 leading-snug whitespace-pre-wrap truncate max-w-full px-2 py-1 bg-slate-50 rounded border border-slate-200">
                          {log.payload}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PUSH NOTIFICATION DISPATCHER CENTRE */}
        {activeTab === 'push' && (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed shadow-sm">
                <strong className="text-slate-900 block mb-1 font-bold">📢 Broadcaster Push System</strong>
                Saisissez un message système central ci-dessous. En cliquant sur "Diffuser", un paquet JSON sera transmis via WebSocket simulé et popped-up en temps réel sur l'émulateur mobile.
              </div>

              <form onSubmit={handleShootPush} className="space-y-3 font-mono text-[11px] text-slate-700">
                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-1 font-bold">En-tête de Notification (Title)</label>
                  <input 
                    type="text" 
                    required
                    value={notifHeader}
                    onChange={(e) => setNotifHeader(e.target.value)}
                    placeholder="Ex: Alerte Appro"
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-1 font-bold">Corps du Message (Body)</label>
                  <textarea 
                    rows={3}
                    required
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    placeholder="Ex: Le stock du composant PT100 est épuisé..."
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none leading-normal"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!notifHeader || !notifMessage}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <BellRing size={14} /> diffuser aux serveurs APNS/FCM
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Broadcasting status: Active</span>
              <span>Local Queue Server: Ready</span>
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM DOCUMENTATION AND TUTORIALS */}
        {activeTab === 'doc' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans text-slate-600 leading-relaxed">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1">
              <BookOpen size={14} className="text-blue-600" />
              Dossier Technique Simulateur ERP
            </h3>

            <div className="space-y-3">
              <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-[11px] font-bold text-slate-800 uppercase mb-1">1. Structure Technique (Vite + React)</h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Cette maquette simule à l'identique le fonctionnement d'une application de terrain <strong>React Native</strong> couplée à un serveur centralisé d'ERP. La logique de synchronisation cache-offline, de permissions de caméra et de contrôle des rôles est simulée dynamiquement.
                </p>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-[11px] font-bold text-slate-800 uppercase mb-1">2. Simulation Bi-directionnelle</h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  En modifiant les stocks ou en changeant de rôle sur le smartphone, les requêtes transitent par une API virtuelle visible dans l'onglet <strong>API Logs</strong>. Inversement, l'onglet <strong>SQLite DB</strong> permet de modifier de force le serveur de base de données ERP et d'impacter le téléphone instantanément.
                </p>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-[11px] font-bold text-slate-800 uppercase mb-1">3. Blueprints React Native inclus</h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Rendez-vous dans l'écran <strong>Paramètres</strong> de l'iPhone pour inspecter de véritables morceaux de codes React Native TSX prêts à l'usage (Hooks de synchronisation offline, caméra BarCodeScanner ou gestion de navigation).
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
