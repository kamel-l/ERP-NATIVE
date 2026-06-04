/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Bell, Sparkles, MessageSquare, ShieldCheck, X } from 'lucide-react';

interface NotificationToastProps {
  title: string;
  body: string;
  onClose: () => void;
}

export default function NotificationToast({ title, body, onClose }: NotificationToastProps) {
  useEffect(() => {
    // Automatically dismiss standard push notifications in 5 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const selectNotificationIconAndColor = () => {
    if (title.includes('Congé') || title.includes('conge') || title.includes('RH')) {
      return {
        icon: <Sparkles size={16} />,
        color: 'text-amber-500 bg-amber-50 border-amber-100',
      };
    }
    if (title.includes('Scan') || title.includes('Produit') || title.includes('Stock') || title.includes('Approuvé')) {
      return {
        icon: <ShieldCheck size={16} />,
        color: 'text-emerald-700 bg-emerald-55 text-emerald-800 border-emerald-100',
      };
    }
    return {
      icon: <Bell size={16} />,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
    };
  };

  const { icon, color } = selectNotificationIconAndColor();

  return (
    <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-slate-905 bg-slate-900 border border-slate-750 text-white shadow-2xl flex items-start gap-3 max-w-md w-full animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className={`p-2 rounded-lg flex items-center justify-center border shrink-0 ${color}`}>
        {icon}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <h4 className="text-xs font-bold leading-snug tracking-tight text-white capitalize">
          {title}
        </h4>
        <p className="text-[11px] text-slate-300 mt-1 leading-normal">
          {body}
        </p>
      </div>

      <button
        onClick={onClose}
        className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}
