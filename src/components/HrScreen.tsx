/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  PlusCircle, 
  Check, 
  X, 
  Briefcase, 
  Phone, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  BadgeHelp,
  CheckCircle2
} from 'lucide-react';
import { ERPEmployee, ERPLeaveRequest } from '../types';

interface HrScreenProps {
  employees: ERPEmployee[];
  leaveRequests: ERPLeaveRequest[];
  role: string;
  submitLeaveRequest: (req: ERPLeaveRequest) => void;
  updateLeaveRequestStatus: (id: string, status: 'Approuvé' | 'Refusé') => void;
  onLogApi: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => void;
  triggerPushNotification: (title: string, body: string) => void;
}

export default function HrScreen({
  employees,
  leaveRequests,
  role,
  submitLeaveRequest,
  updateLeaveRequestStatus,
  onLogApi,
  triggerPushNotification
}: HrScreenProps) {
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applicantName, setApplicantName] = useState(employees[0]?.name || '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveType, setLeaveType] = useState<'Congé Annuel' | 'Maladie' | 'RTT' | 'Sans Solde'>('Congé Annuel');

  const isHrManager = role === 'responsable_rh';

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;

    const payload: ERPLeaveRequest = {
      id: `CONG-${Math.floor(100 + Math.random() * 900)}`,
      employeeName: applicantName,
      startDate,
      endDate,
      type: leaveType,
      status: 'En attente'
    };

    submitLeaveRequest(payload);
    onLogApi('POST', '/api/v1/hr/leaves', 201, JSON.stringify(payload));
    
    // Trigger push notification simulating centralized approval
    triggerPushNotification(
      "Demande de Congé Soumise",
      `Dossier de ${applicantName} (${leaveType}) en attente de visa RH.`
    );

    // reset
    setStartDate('');
    setEndDate('');
    setShowApplyForm(false);
  };

  const handleApproveLeave = (id: string, name: string) => {
    updateLeaveRequestStatus(id, 'Approuvé');
    onLogApi('PATCH', `/api/v1/hr/leaves/${id}`, 200, '{"status": "Approved"}');
    
    triggerPushNotification(
      "Congé Approuvé ✅",
      `La demande de ${name} a été approuvée par les Ressources Humaines.`
    );
  };

  const handleDenyLeave = (id: string, name: string) => {
    updateLeaveRequestStatus(id, 'Refusé');
    onLogApi('PATCH', `/api/v1/hr/leaves/${id}`, 200, '{"status": "Denied"}');
    
    triggerPushNotification(
      "Congé Refusé ❌",
      `La demande de ${name} n'a pas pu être validée par les RH.`
    );
  };

  return (
    <div className="flex-1 space-y-4" id="screen-hr">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="text-amber-500" size={20} />
            Portail des Ressources Humaines
          </h2>
          <p className="text-xs text-slate-500">Consultez l'effectif d'usine, effectuez des demandes de congés ou arbitrez les tickets en attente.</p>
        </div>

        <button 
          onClick={() => setShowApplyForm(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-sm shadow-amber-200 transition-all cursor-pointer self-start md:self-auto"
        >
          <PlusCircle size={14} />
          Nouvelle Demande de Congé
        </button>
      </div>

      {/* Grid: Staff members vs. leave request arbitrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* Left Hand Card: Team Members list */}
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider flex items-center gap-2">
              Collaborateurs ({employees.length})
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Total effectif</span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[400px]">
            {employees.map(emp => (
              <div 
                key={emp.id}
                className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl hover:border-slate-300 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border relative"
                    style={{ backgroundColor: `${emp.avatarColor}15`, color: emp.avatarColor, borderColor: `${emp.avatarColor}35` }}
                  >
                    {emp.name.split(' ').map(n => n[0]).join('')}
                    
                    {/* Small activity status bullet */}
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-50 ${
                      emp.status === 'actif' 
                        ? 'bg-emerald-500' 
                        : emp.status === 'en_conge' 
                          ? 'bg-amber-500' 
                          : 'bg-indigo-400'
                    }`} />
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{emp.name}</h3>
                    <span className="block text-[11px] text-slate-500 mt-1">{emp.role} • <strong className="text-slate-700">{emp.department}</strong></span>
                  </div>
                </div>

                <a 
                  href={`tel:${emp.phone}`}
                  onClick={() => onLogApi('GET', `/api/v1/hr/phone-intent/${emp.id}`, 200)}
                  className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-800 shadow-sm transition-all"
                >
                  <Phone size={12} />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Right Hand Card: Leave Requests and approvals */}
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider flex items-center gap-2">
              Arbitrages de Congés ({leaveRequests.length})
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Registres RH</span>
          </div>

          {/* HR management banner privileges */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-normal">
            {isHrManager ? (
              <span className="block">
                <strong className="text-amber-600 block mb-0.5 font-bold">🔑 Visa de Gestionnaire Active</strong>
                Vous disposez des droits requis pour valider ou décliner les demandes de congés de terrain ci-dessous.
              </span>
            ) : (
              <span className="block text-slate-500">
                <strong className="text-slate-700 block mb-0.5 font-bold">Droits standard</strong>
                Pour pouvoir décider du statut de ces congés, veuillez sélectionner le rôle <strong className="text-blue-600">Responsable RH</strong> dans le panneau de contrôle.
              </span>
            )}
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[300px]">
            {leaveRequests.map(ticket => {
              const isPending = ticket.status === 'En attente';
              const isApproved = ticket.status === 'Approuvé';
              const isRejected = ticket.status === 'Refusé';

              return (
                <div 
                  key={ticket.id}
                  className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{ticket.employeeName}</h4>
                      <span className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                        <Briefcase size={11} className="text-slate-405" />
                        {ticket.type}
                      </span>
                    </div>

                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isApproved 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : isRejected 
                          ? 'bg-red-50 text-red-600 border-red-200' 
                          : 'bg-amber-50 text-amber-600 border-amber-200 animate-pulse'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-2.5 pt-2 border-t border-slate-200 overflow-hidden">
                    <Calendar size={11} className="text-slate-400" />
                    Du {ticket.startDate.replace(/-/g, '/')} au {ticket.endDate.replace(/-/g, '/')}
                  </div>

                  {/* Actions unlocked solely for RH manager */}
                  {isPending && isHrManager && (
                    <div className="flex gap-2 mt-3 pt-2">
                      <button
                        onClick={() => handleDenyLeave(ticket.id, ticket.employeeName)}
                        className="flex-1 py-1 px-3 rounded bg-white hover:bg-red-50 text-red-600 hover:text-red-700 font-bold border border-slate-200 hover:border-red-200 text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X size={11} />
                        Refuser
                      </button>
                      
                      <button
                        onClick={() => handleApproveLeave(ticket.id, ticket.employeeName)}
                        className="flex-1 py-1 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check size={11} />
                        Approuver
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* LEAVE APPLY DIALOG CENTRE FORM */}
      {showApplyForm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-md flex flex-col">
            
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase font-mono">
                <Calendar size={15} className="text-amber-500" />
                Demander un Congé Collaborateur
              </h3>
              <button 
                onClick={() => setShowApplyForm(false)}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="p-5 space-y-4 text-slate-800">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Collaborateur Demandeur*</label>
                <select 
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  {employees.map(e => (
                    <option key={e.id} value={e.name}>{e.name} ({e.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Type de Congé</label>
                <select 
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Congé Annuel">Congé Annuel</option>
                  <option value="RTT">RTT</option>
                  <option value="Maladie">Absence Maladie</option>
                  <option value="Sans Solde">Congé Sans Solde</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Date de Début*</label>
                  <input 
                    type="date" 
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Date de Fin*</label>
                  <input 
                    type="date" 
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 mt-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <CheckCircle2 size={14} /> Soumettre la demande aux RH
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
