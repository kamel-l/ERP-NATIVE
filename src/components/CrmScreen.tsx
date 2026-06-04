/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  PlusCircle, 
  TrendingUp, 
  Mail, 
  Phone, 
  Send, 
  CheckCircle, 
  MessageSquare, 
  DollarSign, 
  Search, 
  Briefcase,
  X,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { ERPCustomer } from '../types';

interface CrmScreenProps {
  customers: ERPCustomer[];
  addNewCustomer: (customer: ERPCustomer) => void;
  onLogApi: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => void;
  triggerCreateInvoice?: (clientName?: string) => void;
}

export default function CrmScreen({
  customers,
  addNewCustomer,
  onLogApi,
  triggerCreateInvoice
}: CrmScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activePipelineFilter, setActivePipelineFilter] = useState<'tous' | 'prospect' | 'deal'>('tous');
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeChatClient, setActiveChatClient] = useState<ERPCustomer | null>(customers[0] || null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatFeed, setChatFeed] = useState<{[key: string]: { sender: 'user' | 'client', text: string, time: string }[]}>({
    'CLI-001': [
      { sender: 'client', text: "Bonjour, avez-vous reçu le bon de commande pour l'acier galvanisé ?", time: "Hier 16:30" },
      { sender: 'user', text: "Oui Jean, c'est reçu et validé par Thomas de notre équipe logistique.", time: "Hier 17:01" }
    ],
    'CLI-002': [
      { sender: 'client', text: "Notre chantier démarre lundi prochain. Est-ce que les bobines d'aluminium sont prêtes ?", time: "Ce matin 09:12" }
    ]
  });

  // Client registration form
  const [newName, setNewName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStatus, setNewStatus] = useState<'prospect' | 'deal'>('prospect');
  const [newRevenue, setNewRevenue] = useState(0);

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCompany) return;

    const payload: ERPCustomer = {
      id: `CLI-00${customers.length + 1}`,
      name: newName,
      company: newCompany,
      email: newEmail,
      phone: newPhone,
      status: newStatus,
      revenue: Number(newRevenue),
      lastContact: new Date().toISOString().split('T')[0]
    };

    addNewCustomer(payload);
    onLogApi('POST', '/api/v1/customers', 201, JSON.stringify(payload));
    
    // reset
    setNewName('');
    setNewCompany('');
    setNewEmail('');
    setNewPhone('');
    setNewRevenue(0);
    setShowAddForm(false);
  };

  const handleSendMessage = () => {
    if (!activeChatClient || !chatMessage.trim()) return;

    const clientId = activeChatClient.id;
    const currentMsgs = chatFeed[clientId] || [];
    const newMsgObj = { sender: 'user' as const, text: chatMessage, time: "À l'instant" };
    
    const updatedMsgs = [...currentMsgs, newMsgObj];
    setChatFeed({ ...chatFeed, [clientId]: updatedMsgs });
    onLogApi('POST', `/api/v1/crm/chat/${clientId}`, 200, JSON.stringify(newMsgObj));

    setChatMessage('');

    // Simulate client typing response in 2 seconds
    setTimeout(() => {
      const responses = [
        "Bien reçu ! Merci pour la réactivité, bon travail d'équipe.",
        "D'accord, je transmets l'information à notre directeur technique. Merci !",
        "Parfait, notre service comptabilité va procéder au virement aujourd'hui.",
        "Entendu, je reste disponible si vous avez besoin de précisions complémentaires."
      ];
      const randomReply = responses[Math.floor(Math.random() * responses.length)];
      const clientReplyObj = { sender: 'client' as const, text: randomReply, time: "À l'instant" };
      
      setChatFeed(prev => ({
        ...prev,
        [clientId]: [...(prev[clientId] || []), clientReplyObj]
      }));
      onLogApi('POST', `/api/v1/crm/chat-incoming/${clientId}`, 200, JSON.stringify(clientReplyObj));
    }, 2000);
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activePipelineFilter === 'tous' || c.status === activePipelineFilter;
    return matchesSearch && matchesFilter;
  });

  const aggregatePipelineRevenue = customers.filter(c => c.status === 'deal').reduce((sum, c) => sum + c.revenue, 0);

  return (
    <div className="flex-1 space-y-4" id="screen-crm">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="text-blue-600" size={20} />
            Espace Relation Client (CRM)
          </h2>
          <p className="text-xs text-slate-500">Gérez votre portefeuille clients de négoce et échangez directement avec vos leads.</p>
        </div>

        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm shadow-blue-200 transition-all cursor-pointer self-start md:self-auto"
        >
          <PlusCircle size={14} />
          Créer un Prospect
        </button>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <TrendingUp size={18} />
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Chiffre d'affaires Marché</span>
              <span className="block text-xl font-black text-slate-900">{aggregatePipelineRevenue.toLocaleString('fr-FR')} €</span>
            </div>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {customers.filter(c => c.status === 'deal').length} Contrats signés
          </span>
        </div>

        {/* Global Search bar */}
        <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={14} />
            </span>
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                onLogApi('GET', `/api/v1/customers?search=${encodeURIComponent(e.target.value)}`, 200);
              }}
              placeholder="Filtrer par nom ou raison sociale..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Split Widescreen Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[530px] items-stretch">
        
        {/* Left Hand: Customer Directory lists (Grid scale 5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {/* Subtabs filters inside header */}
          <div className="flex border-b border-slate-100 text-xs font-bold text-slate-500 bg-slate-50">
            <button 
              onClick={() => {
                setActivePipelineFilter('tous');
                onLogApi('GET', '/api/v1/customers', 200);
              }}
              className={`flex-1 py-3.5 border-b-2 text-center transition-all cursor-pointer ${activePipelineFilter === 'tous' ? 'border-blue-600 text-blue-600 bg-white font-black' : 'border-transparent hover:text-slate-800'}`}
            >
              Tous ({customers.length})
            </button>
            <button 
              onClick={() => {
                setActivePipelineFilter('deal');
                onLogApi('GET', '/api/v1/customers?status=deal', 200);
              }}
              className={`flex-1 py-3.5 border-b-2 text-center transition-all cursor-pointer ${activePipelineFilter === 'deal' ? 'border-blue-600 text-blue-600 bg-white font-black' : 'border-transparent hover:text-slate-800'}`}
            >
              Signés ({customers.filter(c => c.status === 'deal').length})
            </button>
            <button 
              onClick={() => {
                setActivePipelineFilter('prospect');
                onLogApi('GET', '/api/v1/customers?status=prospect', 200);
              }}
              className={`flex-1 py-3.5 border-b-2 text-center transition-all cursor-pointer ${activePipelineFilter === 'prospect' ? 'border-blue-600 text-blue-600 bg-white font-black' : 'border-transparent hover:text-slate-800'}`}
            >
              Prospects ({customers.filter(c => c.status === 'prospect').length})
            </button>
          </div>

          {/* Directory Scroll Container */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2 bg-slate-50/50">
            {filteredCustomers.map(c => {
              const isActive = activeChatClient?.id === c.id;
              return (
                <div 
                  key={c.id}
                  onClick={() => {
                    setActiveChatClient(c);
                    onLogApi('GET', `/api/v1/crm/chat/${c.id}`, 200);
                  }}
                  className={`p-3 border rounded-xl cursor-pointer transition-all flex flex-col gap-2 ${
                    isActive 
                      ? 'bg-blue-50/75 border-blue-400/50 shadow-sm' 
                      : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900">{c.name}</h3>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                        <Briefcase size={10} className="text-slate-400" />
                        {c.company}
                      </span>
                    </div>
                    <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      c.status === 'deal' 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-150'
                    }`}>
                      {c.status === 'deal' ? 'Contrat signé' : 'Prospect'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                    <div className="flex gap-2">
                      <a 
                        href={`mailto:${c.email}`} 
                        onClick={(e) => { e.stopPropagation(); onLogApi('GET', `/api/v1/crm/email-intent/${c.id}`, 200); }}
                        className="p-1 px-2 rounded-md bg-slate-100 text-slate-600 hover:text-blue-600"
                        title={c.email}
                      >
                        <Mail size={11} />
                      </a>
                      <a 
                        href={`tel:${c.phone}`} 
                        onClick={(e) => { e.stopPropagation(); onLogApi('GET', `/api/v1/crm/call-intent/${c.id}`, 200); }}
                        className="p-1 px-2 rounded-md bg-slate-100 text-slate-600 hover:text-blue-600"
                        title={c.phone}
                      >
                        <Phone size={11} />
                      </a>
                    </div>
                    {c.revenue > 0 && (
                      <span className="font-mono text-slate-800 font-extrabold">{c.revenue.toLocaleString('fr-FR')} €</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Hand: Elegant Active CRM Chat Workspace (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {activeChatClient ? (
            <>
              {/* Chat profile top bar */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/10">
                    {activeChatClient.name[0]}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 leading-tight">{activeChatClient.name}</h4>
                    <span className="text-[10px] text-slate-500 font-medium">{activeChatClient.company} • ID article : {activeChatClient.id}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerCreateInvoice?.(activeChatClient.company)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
                  >
                    <FileText size={12} />
                    Facturer ce client
                  </button>
                  <div className="hidden md:block text-right text-[10px] font-mono text-slate-500 bg-white px-2.5 py-1.5 rounded border border-slate-200">
                    Dernier contact : {activeChatClient.lastContact.replace(/-/g, '/')}
                  </div>
                </div>
              </div>

              {/* Chat flow panels */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 flex flex-col justify-end">
                {(chatFeed[activeChatClient.id] || []).length === 0 ? (
                  <div className="text-center py-10 my-auto">
                    <MessageSquare size={36} className="text-slate-350 mx-auto mb-2 animate-bounce" />
                    <p className="text-xs text-slate-500 font-bold">Lancement des négociations</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">Saisissez un message ci-dessous pour démarrer le dialogue commercial de terrain.</p>
                  </div>
                ) : (
                  (chatFeed[activeChatClient.id] || []).map((msg, index) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div 
                        key={index}
                        className={`flex flex-col max-w-[75%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}
                      >
                        <div className={`p-3 rounded-2xl text-xs leading-normal shadow-sm ${
                          isUser 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Chat action input typing */}
              <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                <input 
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                  placeholder={`Répondre à ${activeChatClient.name}...`}
                  className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim()}
                  className="p-2.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-505 text-white font-bold text-xs disabled:opacity-45 transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm shadow-blue-400/30"
                >
                  <Send size={12} />
                  Répondre
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <MessageSquare size={48} className="text-slate-300 mb-3 animate-pulse" />
              <p className="text-xs font-extrabold text-slate-800">Aucun client sélectionné</p>
              <p className="text-[11px] text-slate-500 mt-1">Sélectionnez une entreprise dans le fichier client de gauche pour ouvrir la console d'échange.</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL CLIENT GENERATION FORM */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-md flex flex-col">
            
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase font-mono">
                <PlusCircle size={15} className="text-blue-600" />
                Nouveau Dossier CRM
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="p-5 space-y-4 text-slate-850">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Nom du Contact Principal*</label>
                <input 
                  type="text" 
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Jean Martin"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Raison Sociale (Entreprise)*</label>
                <input 
                  type="text" 
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Ex: Nord-Docks Logistiques SAS"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Adresse Email</label>
                  <input 
                    type="email" 
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Ex: mail@norddocks.fr"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Numéro Téléphone</label>
                  <input 
                    type="text" 
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Ex: 06 77 88 99 00"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Statut Initial</label>
                  <select 
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as 'prospect' | 'deal')}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="prospect">Simple Prospect</option>
                    <option value="deal">Contrat Actif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Volume d'Affaire Estimé (€)</label>
                  <input 
                    type="number" 
                    min={0}
                    value={newRevenue}
                    onChange={(e) => setNewRevenue(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 mt-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <CheckCircle2 size={14} /> Créer l'enregistrement Client
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
