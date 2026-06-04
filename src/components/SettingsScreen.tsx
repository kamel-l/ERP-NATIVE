/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Wifi, 
  WifiOff, 
  Shield, 
  Code, 
  BookOpen, 
  ChevronRight, 
  Copy, 
  CheckCircle2,
  Lock,
  Server,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Database
} from 'lucide-react';
import { REACT_NATIVE_SNIPPETS } from '../data';

interface SettingsScreenProps {
  role: string;
  setRole: (role: string) => void;
  connection: 'online' | 'offline';
  toggleConnection: () => void;
  onLogApi: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => void;
  clearDatabase: (type: 'all' | 'invoices' | 'customers' | 'products' | 'hr' | 'reset-default') => void;
}

export default function SettingsScreen({
  role,
  setRole,
  connection,
  toggleConnection,
  onLogApi,
  clearDatabase
}: SettingsScreenProps) {
  const [activeSnippetKey, setActiveSnippetKey] = useState<'navigation' | 'scanner' | 'state'>('navigation');
  const [copied, setCopied] = useState(false);

  const roles = [
    { id: 'manager_stock', name: 'Manager de Stock', desc: "Autorisations de scan, inventaires et emplacements de terrain." },
    { id: 'commercial', name: 'Commercial (CRM)', desc: "Autorisations de pipeline clients et messageries directes." },
    { id: 'directeur_finance', name: 'Directeur Financier', desc: "Autorisations de facturations, encaissements et bilans." },
    { id: 'responsable_rh', name: 'Responsable RH', desc: "Autorisations de directory et arbitrage des congés." }
  ];

  const handleCopySnippet = (snippet: string) => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    onLogApi('POST', '/api/v1/dev/copy-code', 200, `{"snippet": "${activeSnippetKey}"}`);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const getRoleBadgeColor = (rId: string) => {
    switch (rId) {
      case 'manager_stock': return 'border-emerald-200 text-emerald-700 bg-emerald-50';
      case 'commercial': return 'border-blue-200 text-blue-700 bg-blue-50';
      case 'directeur_finance': return 'border-pink-250 text-pink-700 bg-pink-50';
      case 'responsable_rh': return 'border-amber-200 text-amber-700 bg-amber-50';
      default: return 'border-slate-200 text-slate-800 bg-slate-100';
    }
  };

  return (
    <div className="flex-1 space-y-4" id="screen-settings">
      
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings size={20} className="text-slate-500 animate-spin-slow" />
            Paramètres & Code de Développement React Native
          </h2>
          <p className="text-xs text-slate-500">Configurez la connectivité et inspectez les snippets de code React Native pré-compilés du projet.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Hand: Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Hardware Connection */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-905 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100 font-mono">
              <Server size={14} className="text-blue-600 animate-pulse" />
              Statut Physique d'Accès Réseau
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-150">
              <div>
                <span className="block text-xs font-bold text-slate-900">Passerelle de Communication</span>
                <span className="block text-[11px] text-slate-505 mt-0.5">
                  {connection === 'online' 
                    ? 'Mode connecté : transactions sauvegardées à distance sur la base SQLite centrale.' 
                    : 'Mode local : données mises en cache locale, file de synchronisation active.'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleConnection();
                  onLogApi('POST', `/api/v1/hardware/network/toggle`, 200, `{"connection": "${connection === 'online' ? 'offline' : 'online'}"}`);
                }}
                className={`px-4 py-2 shrink-0 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all text-center ${
                  connection === 'online'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-amber-600 hover:bg-amber-500 text-white'
                }`}
              >
                {connection === 'online' ? <Wifi size={13} /> : <WifiOff size={13} />}
                {connection === 'online' ? 'EN LIGNE' : 'HORS-LIGNE'}
              </button>
            </div>
          </div>

          {/* Profile Roles Settings */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wide flex items-center gap-2 pb-2 border-b border-slate-100 font-mono">
              <Lock size={14} className="text-amber-500" />
              Privilèges d'Accès Utilisateurs (Rôles)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {roles.map(r => {
                const isSelected = role === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      setRole(r.id);
                      onLogApi('POST', '/api/v1/auth/role-switch', 200, `{"newRole": "${r.id}"}`);
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2.5 ${
                      isSelected 
                        ? 'bg-blue-50/40 border-blue-400 shadow' 
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold border ${getRoleBadgeColor(r.id)}`}>
                        {r.name}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] text-blue-600 font-black flex items-center gap-0.5">
                          ✓ Actif
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">{r.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admin Database Settings (Zone de Danger) */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4 shadow-red-50/30">
            <h3 className="text-xs font-bold text-red-700 uppercase tracking-wide flex items-center gap-2 pb-2 border-b border-red-100 font-mono">
              <AlertTriangle size={14} className="text-red-500 animate-pulse" />
              Zone de Danger : Administration de la Base
            </h3>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              En tant qu'administrateur de la station de travail, vous pouvez purger sélectivement ou vider intégralement les données relationnelles SQLite en mémoire de nos modules, ou réinitialiser le jeu d'essai complet par défaut.
            </p>

            <div className="bg-red-50/40 border border-red-100 p-4 rounded-xl space-y-3">
              <span className="block text-xs font-bold text-red-900 flex items-center gap-1">
                Actions Globales d'Effacement
              </span>
              
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const confirmFirst = window.confirm("⚠️ Êtes-vous ABSOLUMENT sûr de vouloir vIDER l'intégralité de la base de données ERP ? Cette opération supprimera toutes les factures, clients, produits et demandes de congés.");
                    if (confirmFirst) {
                      const confirmSecond = window.confirm("🔥 CONFIRMATION SECONDAIRE : Supprimer et purger définitivement toutes les tables ?");
                      if (confirmSecond) {
                        clearDatabase('all');
                        onLogApi('DELETE', '/api/v1/database/clear-all', 200);
                        alert("La base de données ERP a été entièrement vidée.");
                      }
                    }
                  }}
                  className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
                >
                  <Trash2 size={13} />
                  Vider toute la base de données
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Restaurer les données de test initiales par défaut ? Les données de la session actuelle seront écrasées de manière transparente.")) {
                      clearDatabase('reset-default');
                      onLogApi('POST', '/api/v1/database/restore-defaults', 200);
                      alert("Base de données réinitialisée aux données de démonstration par défaut.");
                    }
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
                >
                  <RefreshCw size={12} />
                  Réinitialiser aux valeurs d'usine
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Purger Sélectivement par Catégorie
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Effacer toutes les factures de l'historique comptable ?")) {
                      clearDatabase('invoices');
                      onLogApi('DELETE', '/api/v1/database/clear-invoices', 200);
                      alert("Toutes les factures ont été effacées.");
                    }
                  }}
                  className="p-2 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-slate-700 rounded-lg border border-slate-200 text-[11px] font-bold text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 size={11} className="text-red-500" />
                  Vider les Factures
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Vider la liste complète des clients du CRM ?")) {
                      clearDatabase('customers');
                      onLogApi('DELETE', '/api/v1/database/clear-customers', 200);
                      alert("Tous les clients ont été effacés.");
                    }
                  }}
                  className="p-2 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-slate-700 rounded-lg border border-slate-200 text-[11px] font-bold text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 size={11} className="text-red-500" />
                  Vider le CRM Clients
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Purger l'intégralité du stock et du catalogue ?")) {
                      clearDatabase('products');
                      onLogApi('DELETE', '/api/v1/database/clear-stocks', 200);
                      alert("Le catalogue de produits a été vidé.");
                    }
                  }}
                  className="p-2 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-slate-700 rounded-lg border border-slate-200 text-[11px] font-bold text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 size={11} className="text-red-500" />
                  Vider le Catalogue Stock
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Effacer l'historique des demandes de congés ?")) {
                      clearDatabase('hr');
                      onLogApi('DELETE', '/api/v1/database/clear-hr', 200);
                      alert("Toutes les demandes de congés ont été effacées.");
                    }
                  }}
                  className="p-2 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-slate-700 rounded-lg border border-slate-200 text-[11px] font-bold text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 size={11} className="text-red-500" />
                  Vider l'Historique Congés
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Hand: Code reference center (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[400px]">
          
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5">
            <Code size={15} className="text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">Blueprints Compilations</h3>
          </div>

          {/* Snippet Toggles */}
          <div className="flex p-1 bg-slate-100 border-b border-slate-200 text-[10px] font-mono">
            {(['navigation', 'scanner', 'state'] as const).map(key => (
              <button
                key={key}
                onClick={() => setActiveSnippetKey(key)}
                className={`flex-1 py-1 px-1.5 rounded text-center font-bold tracking-tight cursor-pointer transition-all ${
                  activeSnippetKey === key 
                    ? 'bg-white text-slate-950 shadow border border-slate-200' 
                    : 'text-slate-500 hover:text-slate-805'
                }`}
              >
                {key === 'navigation' ? 'Navigation' : key === 'scanner' ? 'AppPhoto' : 'OfflineSync'}
              </button>
            ))}
          </div>

          {/* Code display frame */}
          <div className="flex-1 relative bg-slate-950 flex flex-col min-h-0">
            <div className="p-3 py-2 bg-slate-900 text-[9px] text-slate-400 font-mono flex items-center justify-between border-b border-slate-950 shrink-0">
              <span>{activeSnippetKey === 'navigation' ? 'App.tsx' : activeSnippetKey === 'scanner' ? 'ScannerWidget.tsx' : 'useErpApi.ts'}</span>
              
              <button
                onClick={() => handleCopySnippet(REACT_NATIVE_SNIPPETS[activeSnippetKey])}
                className="text-[9px] text-white bg-slate-950 hover:bg-slate-800 p-1 px-2 rounded font-semibold border border-slate-800 cursor-copy active:scale-95 transition-all"
              >
                {copied ? 'Copié !' : 'Copier'}
              </button>
            </div>

            <div className="flex-1 p-3.5 text-[10px] text-slate-450 font-mono scrollbar-thin overflow-auto leading-normal whitespace-pre">
              {REACT_NATIVE_SNIPPETS[activeSnippetKey]}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
