/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PlusCircle, 
  FileText, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  Printer, 
  Check, 
  X, 
  FolderPlus, 
  TrendingUp,
  CheckCircle2,
  Trash2,
  Plus,
  ShoppingBag,
  History,
  Search,
  Filter,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import { ERPInvoice, ERPCustomer, ERPProduct } from '../types';

export interface InvoiceHistoryLog {
  id: string;
  invoiceId: string;
  clientName: string;
  type: 'creation' | 'règlement' | 'impression' | 'relance';
  amount?: number;
  timestamp: string;
  details: string;
}

interface FinanceScreenProps {
  invoices: ERPInvoice[];
  addNewInvoice: (inv: ERPInvoice) => void;
  onLogApi: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => void;
  customers?: ERPCustomer[];
  initialInvoiceClient?: string;
  forceAddInvoice?: boolean;
  onAddInvoiceHandled?: () => void;
  products?: ERPProduct[];
}

export default function FinanceScreen({
  invoices,
  addNewInvoice,
  onLogApi,
  customers = [],
  initialInvoiceClient = '',
  forceAddInvoice = false,
  onAddInvoiceHandled,
  products = []
}: FinanceScreenProps) {
  const [activeLedgerFilter, setActiveLedgerFilter] = useState<'Tous' | 'Payé' | 'En attente' | 'En retard'>('Tous');
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<ERPInvoice | null>(null);

  // States for Invoice History Logs
  const [historyLogs, setHistoryLogs] = useState<InvoiceHistoryLog[]>([
    {
      id: 'log-h-1',
      invoiceId: 'FAC-2026-045',
      clientName: 'Automatisme Nord SAS',
      type: 'creation',
      amount: 1200,
      timestamp: '2026-05-31 16:30',
      details: 'Facture émise en attente pour un montant de 1 200 € TTC.'
    },
    {
      id: 'log-h-2',
      invoiceId: 'FAC-2026-044',
      clientName: 'Aéronautique Toulouse',
      type: 'creation',
      amount: 2310,
      timestamp: '2026-05-29 11:15',
      details: 'Facture émise en attente pour un montant de 2 310 € TTC.'
    },
    {
      id: 'log-h-3',
      invoiceId: 'FAC-2026-043',
      clientName: 'Bâtiment Durable IDF',
      type: 'règlement',
      amount: 15456,
      timestamp: '2026-05-23 09:40',
      details: 'Règlement enregistré - Virement de 15 456 € TTC lettré.'
    },
    {
      id: 'log-h-4',
      invoiceId: 'FAC-2026-043',
      clientName: 'Bâtiment Durable IDF',
      type: 'creation',
      amount: 15456,
      timestamp: '2026-05-22 14:02',
      details: 'Facture émise pour un montant de 15 456 € TTC (Acier Galvanisé DX51D).'
    },
    {
      id: 'log-h-5',
      invoiceId: 'FAC-2026-042',
      clientName: 'Automatisme Nord SAS',
      type: 'règlement',
      amount: 8400,
      timestamp: '2026-05-15 10:20',
      details: 'Règlement enregistré - Virement SEPA reçu de 8 400 € TTC.'
    },
    {
      id: 'log-h-6',
      invoiceId: 'FAC-2026-042',
      clientName: 'Automatisme Nord SAS',
      type: 'creation',
      amount: 8400,
      timestamp: '2026-05-12 08:30',
      details: 'Facture de mise en service usine créée pour un montant de 8 400 € TTC.'
    },
    {
      id: 'log-h-7',
      invoiceId: 'FAC-2026-046',
      clientName: 'Énergie Provence EURL',
      type: 'creation',
      amount: 3101,
      timestamp: '2026-04-10 17:05',
      details: 'Facture émise pour un montant de 3 101 € TTC en anomalie de retard.'
    }
  ]);

  const [historySearch, setHistorySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'Tous' | 'creation' | 'règlement' | 'impression'>('Tous');
  const [showPrintModal, setShowPrintModal] = useState<ERPInvoice | null>(null);

  // Form states
  const [clientName, setClientName] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(20); // 20% standard French VAT (TVA)

  // Product Selection Form states
  const [invoiceType, setInvoiceType] = useState<'free' | 'products'>('products');
  const [invoiceItems, setInvoiceItems] = useState<{ productId: string; productName: string; quantity: number; unitPrice: number }[]>([]);
  const [selectedProductToAdd, setSelectedProductToAdd] = useState<string>('');
  const [itemQty, setItemQty] = useState<number>(1);
  const [itemPrice, setItemPrice] = useState<number>(0);

  useEffect(() => {
    if (forceAddInvoice) {
      setShowAddInvoice(true);
      if (initialInvoiceClient) {
        setClientName(initialInvoiceClient);
      }
      if (onAddInvoiceHandled) {
        onAddInvoiceHandled();
      }
    }
  }, [forceAddInvoice, initialInvoiceClient, onAddInvoiceHandled]);

  useEffect(() => {
    if (!selectedInvoice && invoices.length > 0) {
      setSelectedInvoice(invoices[0]);
    }
  }, [invoices, selectedInvoice]);

  const handleProductSelectionChange = (prodId: string) => {
    setSelectedProductToAdd(prodId);
    const prod = (products || []).find(p => p.id === prodId);
    if (prod) {
      setItemPrice(prod.price);
    } else {
      setItemPrice(0);
    }
    setItemQty(1);
  };

  const handleAddItem = (e: React.MouseEvent) => {
    e.preventDefault();
    const prod = (products || []).find(p => p.id === selectedProductToAdd);
    if (!prod) return;

    // Check if product is already in the list; if so, combine quantities
    const alreadyExists = invoiceItems.findIndex(i => i.productId === prod.id);
    if (alreadyExists > -1) {
      const updated = [...invoiceItems];
      updated[alreadyExists].quantity += itemQty;
      setInvoiceItems(updated);
    } else {
      const newItem = {
        productId: prod.id,
        productName: prod.name,
        quantity: itemQty,
        unitPrice: itemPrice || prod.price
      };
      setInvoiceItems(prev => [...prev, newItem]);
    }

    // Reset temporary builders
    setSelectedProductToAdd('');
    setItemQty(1);
    setItemPrice(0);
  };

  const itemsSubtotalHT = invoiceItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Choose the amount based on mode
    const finalAmountHT = invoiceType === 'products' ? itemsSubtotalHT : amount;
    if (!clientName || finalAmountHT <= 0) return;

    const finalAmountWithTax = Math.round(finalAmountHT * (1 + taxRate / 100));

    const payload: ERPInvoice = {
      id: `FAC-2026-${Math.floor(100 + Math.random() * 900)}`,
      clientName,
      date: new Date().toISOString().split('T')[0],
      amount: finalAmountWithTax,
      status: 'En attente',
      items: invoiceType === 'products' ? invoiceItems : []
    };

    addNewInvoice(payload);
    onLogApi('POST', '/api/v1/finance/invoices', 201, JSON.stringify(payload));

    // Log this creation into historyLogs
    const newLog: InvoiceHistoryLog = {
      id: `log-h-${Date.now()}`,
      invoiceId: payload.id,
      clientName: payload.clientName,
      type: 'creation',
      amount: payload.amount,
      timestamp: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
      details: `Création de la facture émise pour un montant de ${payload.amount.toLocaleString('fr-FR')} € TTC (${payload.items ? payload.items.length : 0} articles en catalogue).`
    };
    setHistoryLogs(prev => [newLog, ...prev]);

    // reset
    setClientName('');
    setAmount(0);
    setInvoiceItems([]);
    setInvoiceType('products');
    setShowAddInvoice(false);
  };

  const simulateInvoicePayment = (id: string, name: string, total: number) => {
    onLogApi('PATCH', `/api/v1/finance/invoices/${id}/settle`, 200, '{"settled": true}');
    // Settle inside local view immediately
    const matched = invoices.find(invoice => invoice.id === id);
    if (matched) {
      matched.status = 'Payé';
    }

    // Record payment/règlement log into historyLogs
    const newLog: InvoiceHistoryLog = {
      id: `log-h-${Date.now()}`,
      invoiceId: id,
      clientName: name,
      type: 'règlement',
      amount: total,
      timestamp: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
      details: `Règlement bancaire enregistré pour un encaissement direct de ${total.toLocaleString('fr-FR')} € TTC.`
    };
    setHistoryLogs(prev => [newLog, ...prev]);

    setSelectedInvoice(null);
  };

  const handleExportCSV = (invoice: ERPInvoice) => {
    onLogApi('GET', `/api/v1/finance/invoices/${invoice.id}/export-csv`, 200);

    // Build items detail lines
    let itemsRows = '';
    if (invoice.items && invoice.items.length > 0) {
      invoice.items.forEach((item) => {
        itemsRows += `"${item.productId}";"${item.productName.replace(/"/g, '""')}";${item.quantity};${item.unitPrice};${item.quantity * item.unitPrice}\n`;
      });
    } else {
      itemsRows += `"-";"Matériaux et services industriels divers";1;${Math.round(invoice.amount * 0.83)};${Math.round(invoice.amount * 0.83)}\n`;
    }

    const subtotal = invoice.items && invoice.items.length > 0
      ? invoice.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0)
      : Math.round(invoice.amount * 0.83);

    const tva = invoice.amount - subtotal;

    const csvContent = 
      `CONFIDENTIAL - MECA-PRODUCTION ERP - JOURNAL COMPTABLE\n` +
      `Référence Facture;${invoice.id}\n` +
      `Date de Facturation;${invoice.date}\n` +
      `Client / Débiteur;"${invoice.clientName.replace(/"/g, '""')}"\n` +
      `Statut de Paiement;${invoice.status}\n` +
      `Montant Total HT (€);${subtotal}\n` +
      `TVA Estimée (€);${tva}\n` +
      `Montant Total TTC (€);${invoice.amount}\n\n` +
      `DETAILS DES POSITIONS ARTICLES:\n` +
      `Code Article;Désignation;Quantité;Prix Unitaire HT (€);Total HT (€)\n` +
      itemsRows;

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Facture_${invoice.id}.csv`);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Record Log Entry
    const newLog: InvoiceHistoryLog = {
      id: `log-h-${Date.now()}`,
      invoiceId: invoice.id,
      clientName: invoice.clientName,
      type: 'impression',
      amount: invoice.amount,
      timestamp: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
      details: `Facture exportée au format CSV.`
    };
    setHistoryLogs(prev => [newLog, ...prev]);
  };

  // Filter accounts
  const filteredInvoices = invoices.filter(i => {
    return activeLedgerFilter === 'Tous' || i.status === activeLedgerFilter;
  });

  // Financial aggregation totals
  const totalInvoicedSum = invoices.reduce((s, i) => s + i.amount, 0);
  const collectedRevenueSum = invoices.filter(i => i.status === 'Payé').reduce((s, i) => s + i.amount, 0);
  const outstandingDebtSum = invoices.filter(i => i.status !== 'Payé').reduce((s, i) => s + i.amount, 0);

  const filteredLogs = historyLogs.filter(log => {
    const matchesSearch = log.invoiceId.toLowerCase().includes(historySearch.toLowerCase()) || 
                          log.clientName.toLowerCase().includes(historySearch.toLowerCase()) ||
                          log.details.toLowerCase().includes(historySearch.toLowerCase());
    
    const matchesFilter = historyFilter === 'Tous' || log.type === historyFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex-1 space-y-4" id="screen-finance">
      
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText size={20} className="text-emerald-700" />
            Finances & Comptabilité
          </h2>
          <p className="text-xs text-slate-500 font-medium">Suivi global de la trésorerie brute de négoce, lettrage de TVA et relances clients.</p>
        </div>

        <button 
          onClick={() => {
            setShowAddInvoice(true);
            onLogApi('GET', '/api/v1/active-form', 200);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-550 text-white font-bold text-xs shadow-sm shadow-emerald-200 transition-all cursor-pointer self-start md:self-auto"
        >
          <PlusCircle size={14} />
          Saisir une Facture
        </button>
      </div>

      {/* Modern Bento financial widgets */}
      <div className="p-5 mb-4 rounded-2xl bg-white border border-slate-200 flex flex-col gap-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Trésorerie Perçue (Lettrée)</span>
            <span className="block text-2xl font-black text-emerald-600 mt-1">{collectedRevenueSum.toLocaleString('fr-FR')} €</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Créances En Attente</span>
            <span className="block text-2xl font-black text-amber-500 mt-1">+{outstandingDebtSum.toLocaleString('fr-FR')} €</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Grand Livre (Encours Total)</span>
            <span className="block text-2xl font-black text-slate-900 mt-1">{totalInvoicedSum.toLocaleString('fr-FR')} €</span>
          </div>
        </div>

        {/* Dynamic miniature percentage fill meter */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
          <div 
            className="bg-emerald-500 h-full rounded-l-full transition-all duration-300" 
            style={{ width: `${(collectedRevenueSum / totalInvoicedSum) * 100}%` }}
          />
          <div 
            className="bg-amber-400 h-full rounded-r-full transition-all duration-300" 
            style={{ width: `${(outstandingDebtSum / totalInvoicedSum) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span>Lettrage : <strong className="text-emerald-600">{Math.round((collectedRevenueSum / totalInvoicedSum) * 100) || 0}%</strong> des encours bancaires</span>
          <span>Exercice Fiscal 2026</span>
        </div>
      </div>

      {/* Section body showing invoices list side-by-side with invoice preview on wide screens! */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left hand list of Invoices (Takes 5 columns) */}
        <div className="lg:col-span-5 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden h-[450px]">
          {/* Segment Filter Header */}
          <div className="flex bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
            {['Tous', 'Payé', 'En attente', 'En retard'].map(stat => (
              <button
                key={stat}
                onClick={() => {
                  setActiveLedgerFilter(stat as any);
                  onLogApi('GET', `/api/v1/finance/invoices?status=${stat}`, 200);
                }}
                className={`flex-1 py-3 text-center transition-all cursor-pointer ${
                  activeLedgerFilter === stat 
                    ? 'border-b-2 border-emerald-600 font-extrabold text-emerald-700 bg-white' 
                    : 'border-b-2 border-transparent hover:text-slate-800'
                }`}
              >
                {stat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50/50">
            {filteredInvoices.map(inv => {
              const isPaid = inv.status === 'Payé';
              const isPending = inv.status === 'En attente';
              const isOverdue = inv.status === 'En retard';
              const isSelected = selectedInvoice?.id === inv.id;

              return (
                <div 
                  key={inv.id}
                  onClick={() => {
                    setSelectedInvoice(inv);
                    onLogApi('GET', `/api/v1/finance/invoices/${inv.id}`, 200);
                  }}
                  className={`p-3 border rounded-xl cursor-pointer shadow-sm transition-all flex flex-col gap-2.5 ${
                    isSelected 
                      ? 'bg-emerald-50/50 border-emerald-400' 
                      : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[9px] text-slate-400 font-bold uppercase tracking-wider block">{inv.id}</span>
                      <h3 className="text-xs font-bold text-slate-900 mt-1 truncate max-w-[145px]" title={inv.clientName}>{inv.clientName}</h3>
                      <span className="block text-[9px] text-slate-400 mt-0.5">Émise : {inv.date.replace(/-/g, '/')}</span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-xs font-extrabold text-slate-950">{inv.amount.toLocaleString('fr-FR')} €</span>
                      <span className={`inline-block text-[8px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full mt-1 border ${
                        isPaid 
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                          : isOverdue 
                            ? 'bg-red-55 text-red-600 border-red-200 font-bold' 
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>

                  {/* Boutons d'export rapide ultra-visibles */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight mr-auto">Options d'export :</span>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedInvoice(inv);
                        setShowPrintModal(inv);
                        onLogApi('GET', `/api/v1/finance/invoices/${inv.id}/print-preview`, 200);
                      }}
                      className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-[9px] font-extrabold flex items-center gap-1 border border-blue-200 cursor-pointer transition-colors"
                      title="Ouvrir l'aperçu complet et l'export PDF compilé"
                    >
                      <Printer size={10} />
                      PDF / Imprimer
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedInvoice(inv);
                        handleExportCSV(inv);
                      }}
                      className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md text-[9px] font-extrabold flex items-center gap-1 border border-emerald-200 cursor-pointer transition-colors"
                      title="Générer et télécharger un fichier d'encaissement CSV"
                    >
                      <FileSpreadsheet size={10} />
                      Exporter CSV
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right hand invoice detail interactive simulator widget (Takes 7 columns) */}
        <div className="lg:col-span-7 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden h-[450px]">
          {selectedInvoice ? (
            <div className="flex-1 flex flex-col p-5 justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                  <span className="text-xs font-bold tracking-widest text-slate-500 font-mono uppercase">{selectedInvoice.id}</span>
                  <span className="text-[10px] text-slate-400">Visualisation de Facture Terrain</span>
                </div>

                {/* Simulated Invoice Receipt */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-4 shadow-inner">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm tracking-tight">NEXUS ERP NETWORKS</h3>
                      <p className="text-[10px] text-slate-500">Cellule de Facturation Centralisée, Lyon FR</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        selectedInvoice.status === 'Payé' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {selectedInvoice.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-3">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Facturé à la Raison Sociale :</span>
                    <p className="text-xs font-bold text-slate-900 mt-1">{selectedInvoice.clientName}</p>
                  </div>

                  <div className="border-t border-slate-200 pt-3 flex justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">Date de Facture</span>
                      <p className="text-xs text-slate-700 font-semibold">{selectedInvoice.date}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">Délai Maximum</span>
                      <p className="text-xs text-slate-700 font-semibold">30 jours nets</p>
                    </div>
                  </div>

                  {/* Items list if applicable */}
                  {selectedInvoice.items && selectedInvoice.items.length > 0 && (
                    <div className="border-t border-slate-200 pt-3">
                      <span className="text-[9px] text-slate-400 block uppercase font-bold mb-1.5 font-mono">Position des Articles</span>
                      <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                        {selectedInvoice.items.map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-[11px] bg-white p-2 rounded-lg border border-slate-150">
                            <div className="truncate max-w-[190px]">
                              <span className="font-semibold text-slate-800 block truncate" title={item.productName}>{item.productName}</span>
                              <span className="text-[10px] text-slate-400 font-medium">Qté : {item.quantity} × {item.unitPrice.toLocaleString('fr-FR')} €</span>
                            </div>
                            <span className="font-mono font-bold text-slate-900 shrink-0">{(item.quantity * item.unitPrice).toLocaleString('fr-FR')} €</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Items calculation */}
                  <div className="border-t border-slate-200 pt-3 space-y-1.5">
                    {(!selectedInvoice.items || selectedInvoice.items.length === 0) && (
                      <div className="flex justify-between items-center text-slate-500">
                        <span>Fournitures, matières premières & main d'œuvre usine</span>
                        <span className="font-semibold text-slate-800">{Math.round(selectedInvoice.amount * 0.83).toLocaleString('fr-FR')} €</span>
                      </div>
                    )}
                    
                    {selectedInvoice.items && selectedInvoice.items.length > 0 && (
                      <div className="flex justify-between items-center text-slate-500">
                        <span>Total HT</span>
                        <span className="font-semibold text-slate-800">
                          {selectedInvoice.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0).toLocaleString('fr-FR')} €
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-slate-400">
                      <span>TVA Estimée</span>
                      <span className="font-semibold text-slate-800">
                        {(selectedInvoice.amount - (selectedInvoice.items && selectedInvoice.items.length > 0 
                          ? selectedInvoice.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0)
                          : Math.round(selectedInvoice.amount * 0.83)
                        )).toLocaleString('fr-FR')} €
                      </span>
                    </div>
                    <div className="flex justify-between items-center font-bold text-slate-900 pt-2 border-t border-dashed border-slate-200">
                      <span>Total Net d'Impôts (TTC)</span>
                      <span className="text-emerald-700 text-sm font-extrabold">{selectedInvoice.amount.toLocaleString('fr-FR')} €</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setShowPrintModal(selectedInvoice);
                      onLogApi('GET', `/api/v1/finance/invoices/${selectedInvoice.id}/print-preview`, 200);
                    }}
                    className="flex-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-blue-200 cursor-pointer transition-colors"
                  >
                    <Printer size={13} />
                    Aperçu / PDF
                  </button>

                  <button
                    onClick={() => handleExportCSV(selectedInvoice)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-255 cursor-pointer transition-colors"
                    title="Télécharger les données au format standard CSV (Excel)"
                  >
                    <FileSpreadsheet size={13} className="text-emerald-700" />
                    Exporter CSV
                  </button>
                </div>

                {selectedInvoice.status !== 'Payé' && (
                  <button
                    onClick={() => simulateInvoicePayment(selectedInvoice.id, selectedInvoice.clientName, selectedInvoice.amount)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    <Check size={14} />
                    Valider le règlement bancaire
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <FileText size={48} className="text-slate-200 mb-3 animate-pulse" />
              <p className="text-xs font-bold text-slate-800">Aucune facture sélectionnée dans le registre</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-normal">Cliquez sur n'importe quel ligne de facturation de gauche pour afficher les détails et encaisser le paiement.</p>
            </div>
          )}
        </div>
      </div>

      {/* SECTION: HISTORIQUE ET CYCLE DE VIE DES FACTURES */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
        
        {/* Header containing title and search filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <span className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">JOURNAL COMPTABLE & AUDIT</span>
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5 mt-0.5">
              <History size={16} className="text-emerald-700" />
              Historique des Factures & Activités Récentes
            </h4>
          </div>

          {/* Controls: Search and Filters side by side */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher (ex: FAC-..., client)"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full sm:w-60 pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium font-sans"
              />
              <Search size={12} className="absolute left-3 top-2 text-slate-400" />
              {historySearch && (
                <button 
                  onClick={() => setHistorySearch('')}
                  className="absolute right-2.5 top-1.5 text-slate-400 hover:text-slate-600 text-[10px] font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Toggle Buttons */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 font-bold overflow-hidden select-none">
              {(['Tous', 'creation', 'règlement', 'impression'] as const).map((filterOpt) => {
                let label = 'Tous';
                if (filterOpt === 'creation') label = 'Créations';
                if (filterOpt === 'règlement') label = 'Paiements';
                if (filterOpt === 'impression') label = 'Impressions';

                return (
                  <button
                    key={filterOpt}
                    type="button"
                    onClick={() => setHistoryFilter(filterOpt)}
                    className={`px-3 py-1 rounded text-[10px] tracking-wide transition-all cursor-pointer ${
                      historyFilter === filterOpt
                        ? 'bg-white text-emerald-800 shadow-sm font-extrabold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Timeline Log Feed */}
        <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3 pb-2">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
              <Clock size={28} className="mx-auto text-slate-300 mb-2 animate-pulse" />
              <p className="text-xs font-bold text-slate-700">Aucun événement ne correspond à vos critères</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Essayez d'élargir votre recherche ou de réinitialiser le filtre.</p>
            </div>
          ) : (
            <div className="relative border-l border-slate-100 ml-3.5 pl-6 space-y-4 pt-1">
              {filteredLogs.map((log) => {
                const isCreation = log.type === 'creation';
                const isPayment = log.type === 'règlement';
                const isPrint = log.type === 'impression';

                return (
                  <div key={log.id} className="relative group text-xs">
                    
                    {/* Visual Timeline Marker Icon */}
                    <div className={`absolute -left-[39px] top-1 w-6 h-6 rounded-lg flex items-center justify-center border shadow-sm transition-transform group-hover:scale-110 ${
                      isCreation
                        ? 'bg-blue-50 text-blue-600 border-blue-200'
                        : isPayment
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}>
                      {isCreation && <FolderPlus size={11} />}
                      {isPayment && <CheckCircle2 size={11} />}
                      {isPrint && <Printer size={11} />}
                    </div>

                    {/* Timeline Content card */}
                    <div className="bg-slate-50/40 group-hover:bg-slate-50 border border-slate-150 rounded-xl p-3 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Invoice Selectionable Badge */}
                          <button
                            type="button"
                            onClick={() => {
                              const matchInv = invoices.find(i => i.id === log.invoiceId);
                              if (matchInv) {
                                setSelectedInvoice(matchInv);
                                onLogApi('GET', `/api/v1/finance/invoices/${matchInv.id}`, 200);
                                // Scroll to top where visualization widget is located
                                document.getElementById('screen-finance')?.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                            className="font-mono text-[9px] font-extrabold bg-white hover:bg-slate-100 hover:border-slate-300 border border-slate-200 text-slate-800 px-1.5 py-0.5 rounded cursor-pointer transition-all"
                            title="Sélectionner et afficher les détails de cette facture"
                          >
                            {log.invoiceId}
                          </button>
                          
                          <span className="font-bold text-slate-800">{log.clientName}</span>
                          
                          {/* Type indicator badge */}
                          <span className={`text-[8px] font-bold uppercase px-2 py-0.2 rounded-full border ${
                            isCreation
                              ? 'bg-blue-50 text-blue-700 border-blue-100'
                              : isPayment
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {isCreation ? 'Émission' : isPayment ? 'Encaissement' : 'Export PDF'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{log.details}</p>
                      </div>

                      {/* Date & Amount block */}
                      <div className="text-right shrink-0 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 md:gap-1 pl-2 border-t md:border-t-0 border-slate-200/40 pt-1.5 md:pt-0">
                        <span className="text-slate-400 text-[10px] font-medium font-mono">{log.timestamp}</span>
                        {log.amount !== undefined && (
                          <span className={`font-mono font-bold text-xs ${isPayment ? 'text-emerald-600' : 'text-slate-900'}`}>
                            {isPayment ? '+' : ''}{log.amount.toLocaleString('fr-FR')} €
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODAL 2: INVOICE GENERATOR ACTION FORM */}
      {showAddInvoice && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-md flex flex-col">
            
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase font-mono">
                <FolderPlus size={16} className="text-emerald-700" />
                Générer une Facture ERP
              </h3>
              <button 
                onClick={() => setShowAddInvoice(false)}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-5 space-y-4 text-slate-800 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Débiteur (Raison Sociale Client)*</label>
                <input 
                  type="text" 
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Automatisme Nord SAS"
                  list="customer-companies"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <datalist id="customer-companies">
                  {customers.map(c => (
                    <option key={c.id} value={c.company} />
                  ))}
                </datalist>
              </div>
                            {/* TABS SELECTOR FOR METHOD */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">Mode de Facturation</label>
                <div className="flex p-0.5 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceType('products');
                      onLogApi('GET', '/api/v1/catalog-selector', 200);
                    }}
                    className={`flex-1 py-1.5 rounded-lg font-bold transition-all text-center cursor-pointer ${
                      invoiceType === 'products' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sélectionner des Produits (Catalogue)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoiceType('free')}
                    className={`flex-1 py-1.5 rounded-lg font-bold transition-all text-center cursor-pointer ${
                      invoiceType === 'free' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Saisie libre HT
                  </button>
                </div>
              </div>

              {/* OPTION 1: SELECTION BY PRODUCTS DISPLAY */}
              {invoiceType === 'products' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Ajouter un produit du stock à la facture</span>
                  
                  <div className="space-y-2">
                    <select
                      value={selectedProductToAdd}
                      onChange={(e) => handleProductSelectionChange(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                    >
                      <option value="">-- Choisir un produit du stock --</option>
                      {(products || []).map(p => (
                        <option key={p.id} value={p.id}>
                          [{p.id}] {p.name} - {p.price.toLocaleString('fr-FR')} € ({p.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedProductToAdd && (
                    <div className="grid grid-cols-2 gap-3 items-end">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">Quantité</label>
                        <input
                          type="number"
                          min={1}
                          value={itemQty}
                          onChange={(e) => setItemQty(Math.max(1, Number(e.target.value)))}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs text-center font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">Prix Unitaire HT (€)</label>
                        <input
                          type="number"
                          min={0}
                          value={itemPrice}
                          onChange={(e) => setItemPrice(Math.max(0, Number(e.target.value)))}
                          className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs text-right font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {selectedProductToAdd && (
                    <button
                      type="button"
                      onClick={(e) => {
                        handleAddItem(e);
                        onLogApi('POST', '/api/v1/invoice/temp-items', 200, JSON.stringify({ productId: selectedProductToAdd, quantity: itemQty, unitPrice: itemPrice }));
                      }}
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1 font-mono"
                    >
                      <Plus size={12} />
                      AJOUTER CET ARTICLE
                    </button>
                  )}

                  {/* List of currently compiled items inside modal */}
                  <div className="mt-3 pt-2 border-t border-slate-200/60">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider mb-2">
                      Articles sur la facture ({invoiceItems.length})
                    </span>
                    {invoiceItems.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-2.5 bg-white border border-dashed border-slate-200 rounded-lg italic">
                        Aucun article sélectionné. Choisissez un produit ci-dessus.
                      </p>
                    ) : (
                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                        {invoiceItems.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs p-2 bg-white border border-slate-150 rounded-lg hover:border-slate-350">
                            <div className="truncate max-w-[150px] sm:max-w-[200px]">
                              <span className="font-bold text-slate-900 block truncate" title={item.productName}>{item.productName}</span>
                              <span className="text-[10px] text-slate-400">Qté: {item.quantity} × {item.unitPrice.toLocaleString('fr-FR')} €</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono font-bold text-slate-900 mr-1">{(item.quantity * item.unitPrice).toLocaleString('fr-FR')} €</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setInvoiceItems(prev => prev.filter((_, i) => i !== idx));
                                  onLogApi('DELETE', `/api/v1/invoice/temp-items/${idx}`, 200);
                                }}
                                className="p-1 rounded hover:bg-red-50 hover:text-red-700 text-red-500 transition-colors cursor-pointer"
                                title="Supprimer"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* OPTION 2: FREE VALUE INPUT */}
              {invoiceType === 'free' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Montant Brut HT (€)*</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="Ex: 4500"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs animate-shake"
                  />
                </div>
              )}
 
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Taux de TVA Applicable (FR)</label>
                <select 
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs text-slate-900"
                >
                  <option value="20">20% (Standard - Produits et Services Industriels)</option>
                  <option value="10">10% (Transport, Restauration)</option>
                  <option value="5.5">5.5% (Taux réduit, Première nécessité)</option>
                  <option value="0">0% (Exportation exonérée)</option>
                </select>
              </div>
 
              {/* Recalculations panel helper */}
              {(invoiceType === 'products' ? itemsSubtotalHT > 0 : amount > 0) && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                  <span className="block font-bold text-[9px] uppercase text-slate-400 tracking-wider font-mono">CALCULATEUR TAXE EN DIRECT</span>
                  <div className="flex justify-between">
                    <span>Montant brut HT :</span>
                    <span className="font-semibold text-slate-800">
                      {(invoiceType === 'products' ? itemsSubtotalHT : amount).toLocaleString('fr-FR')} €
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Montant TVA ({taxRate}%) :</span>
                    <span className="font-semibold text-slate-800">
                      {Math.round((invoiceType === 'products' ? itemsSubtotalHT : amount) * (taxRate / 100)).toLocaleString('fr-FR')} €
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] font-black text-emerald-700 pt-1.5 border-t border-slate-200">
                    <span>Total Taxe Comprise (TTC) :</span>
                    <span>
                      {Math.round((invoiceType === 'products' ? itemsSubtotalHT : amount) * (1 + taxRate / 100)).toLocaleString('fr-FR')} €
                    </span>
                  </div>
                </div>
              )}
 
              <button
                type="submit"
                disabled={invoiceType === 'products' ? invoiceItems.length === 0 : amount <= 0}
                className={`w-full py-2.5 mt-4 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  (invoiceType === 'products' ? invoiceItems.length > 0 : amount > 0)
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-200'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed shadow-none'
                }`}
              >
                <CheckCircle2 size={14} /> Enregistrer la facture émise
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: INVOICE VISUAL A4 PDF & PRINT PREVIEW EMULATOR */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto font-sans">
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-invoice-sheet, #printable-invoice-sheet * {
                visibility: visible !important;
              }
              #printable-invoice-sheet {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                background: white !important;
                color: black !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            }
          ` }} />

          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-6 text-slate-100 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-850">
              <div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono tracking-wider">Aperçu & Impression</span>
                <h3 className="text-base font-black text-white">Facture Officielle : {showPrintModal.id}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onLogApi('GET', `/api/v1/finance/invoices/${showPrintModal.id}/print`, 200);
                    
                    const newLog: InvoiceHistoryLog = {
                      id: `log-h-${Date.now()}`,
                      invoiceId: showPrintModal.id,
                      clientName: showPrintModal.clientName,
                      type: 'impression',
                      amount: showPrintModal.amount,
                      timestamp: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
                      details: `Facture imprimée / exportée en PDF via l'aperçu.`
                    };
                    setHistoryLogs(prev => [newLog, ...prev]);

                    setTimeout(() => {
                      window.print();
                    }, 100);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-emerald-950/20"
                >
                  <Printer size={13} />
                  Imprimer / PDF
                </button>

                <button
                  onClick={() => handleExportCSV(showPrintModal)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileSpreadsheet size={13} className="text-emerald-500" />
                  Exporter CSV
                </button>

                <button
                  onClick={() => setShowPrintModal(null)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                  type="button"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl flex justify-center overflow-x-auto">
              <div 
                id="printable-invoice-sheet" 
                className="bg-white text-slate-900 border border-slate-200 rounded-lg shadow-md p-8 sm:p-12 max-w-[21cm] w-full min-h-[29.7cm] flex flex-col justify-between font-sans leading-relaxed text-left shrink-0"
              >
                <div className="space-y-8">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-5 h-5 bg-emerald-700 text-white rounded flex items-center justify-center text-xs font-black">M</span>
                        <h1 className="text-lg font-black tracking-tight text-slate-900 select-none">MÉCA-PRODUCTION ERP</h1>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium">Usine Nord - Ateliers de Chaudronnerie & Découpe Jet d'Eau</p>
                      <p className="text-[10px] text-slate-400">42 Rue de l'Industrie, Zone Industrielle Nord, 59000 Lille</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 tracking-wider mb-2">
                        FACTURE COMPTABLE
                      </span>
                      <p className="text-xs text-slate-400 font-mono">N° {showPrintModal.id}</p>
                      <p className="text-xs text-slate-700 font-bold mt-1 font-sans">Éditée le : {showPrintModal.date}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 text-xs">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">Émetteur</span>
                      <div className="space-y-1 font-medium text-slate-700">
                        <p className="font-extrabold text-slate-900">MÉCA-PRODUCTION SAS</p>
                        <p>SIRET : 412 856 931 00045</p>
                        <p>TVA Intracommunautaire : FR89 412856931</p>
                        <p>Email: comptabilite@meca-production.fr</p>
                      </div>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">Facturé à</span>
                      <div className="space-y-1 font-medium text-slate-700">
                        <p className="font-extrabold text-slate-900">{showPrintModal.clientName}</p>
                        <p>Zone d'activité industrielle & logistique</p>
                        <p>Région France Métropolitaine</p>
                        <p>Compte client : M-PL-{showPrintModal.id.split('-').pop() || '082'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-300 text-slate-400 font-mono text-[10px]">
                          <th className="py-2.5 font-bold uppercase">Code Référence</th>
                          <th className="py-2.5 font-bold uppercase">Désignation de la Pos.</th>
                          <th className="py-2.5 font-bold uppercase text-right">Quantité</th>
                          <th className="py-2.5 font-bold uppercase text-right">Prix Unitaire HT</th>
                          <th className="py-2.5 font-bold uppercase text-right">Total HT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800">
                        {showPrintModal.items && showPrintModal.items.length > 0 ? (
                          showPrintModal.items.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="py-3 font-mono text-[10px] text-slate-500 font-bold">{item.productId}</td>
                              <td className="py-3 font-bold text-slate-950">{item.productName}</td>
                              <td className="py-3 text-right font-medium">{item.quantity}</td>
                              <td className="py-3 text-right font-mono">{item.unitPrice.toLocaleString('fr-FR')} €</td>
                              <td className="py-3 text-right font-mono font-bold text-slate-900">
                                {(item.quantity * item.unitPrice).toLocaleString('fr-FR')} €
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="py-4 font-mono text-[10px] text-slate-400 font-bold">F-SERV-IND</td>
                            <td className="py-4 font-bold text-slate-950 text-xs">Fournitures, matières premières & main d'œuvre usine</td>
                            <td className="py-4 text-right font-medium">1</td>
                            <td className="py-4 text-right font-mono">{(Math.round(showPrintModal.amount * 0.83)).toLocaleString('fr-FR')} €</td>
                            <td className="py-4 text-right font-mono font-bold text-slate-900">
                              {(Math.round(showPrintModal.amount * 0.83)).toLocaleString('fr-FR')} €
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-200">
                    <div className="w-64 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-500 font-medium">
                        <span>Sous-total Brut HT :</span>
                        <span className="font-mono">
                          {(showPrintModal.items && showPrintModal.items.length > 0
                            ? showPrintModal.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0)
                            : Math.round(showPrintModal.amount * 0.83)
                          ).toLocaleString('fr-FR')} €
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-500 font-medium font-sans">
                        <span>TVA Estimée (20%) :</span>
                        <span className="font-mono font-sans">
                          {(showPrintModal.amount - (showPrintModal.items && showPrintModal.items.length > 0 
                            ? showPrintModal.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0)
                            : Math.round(showPrintModal.amount * 0.83)
                          )).toLocaleString('fr-FR')} €
                        </span>
                      </div>
                      <div className="flex justify-between font-black text-slate-900 pt-2 border-t border-dashed border-slate-200 text-sm font-sans">
                        <span>Total TTC à Régler :</span>
                        <span className="text-emerald-700 font-mono">{showPrintModal.amount.toLocaleString('fr-FR')} €</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-8 mt-12 text-[10px] text-slate-400 text-center space-y-1 font-medium">
                  <p className="font-bold text-slate-600">MECA-PRODUCTION SAS — Capital social 550 000 € — RCS LILLE 412 856 931</p>
                  <p>Conditions de paiement : Réglement sous 30 jours calendaires nets. Aucun escompte pour paiement anticipé.</p>
                  <p className="text-emerald-600 font-extrabold uppercase">Statut Actuel : {showPrintModal.status === 'Payé' ? 'Facture ACQUITTEE / PAYEE' : 'Facture EN ATTENTE de paiement'}</p>
                </div>
              </div>
            </div>

            <div className="text-center text-[10px] text-slate-400 pb-2">
              <span className="font-bold">Note technique :</span> Pour enregistrer au format <span className="font-bold text-white">PDF</span>, cliquez sur <span className="text-emerald-400 font-bold">Imprimer / PDF</span> puis sélectionnez le format de destination <span className="italic text-slate-300">"Enregistrer au format PDF"</span> ou <span className="italic text-slate-300">"Save as PDF"</span> de votre système d'exploitation.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
