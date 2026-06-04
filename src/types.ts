/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'manager_stock' | 'commercial' | 'directeur_finance' | 'responsable_rh';

export interface ERPProduct {
  id: string; // e.g. "PRD-001"
  name: string;
  category: string;
  stock: number;
  minStock: number; // Alerts if stock <= minStock
  unit: string;
  location: string;
  price: number;
}

export interface ERPCustomer {
  id: string; // e.g. "CST-001"
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'prospect' | 'deal' | 'inactive';
  revenue: number;
  lastContact: string;
}

export interface ERPEmployee {
  id: string; // e.g. "EMP-001"
  name: string;
  role: string;
  department: 'Production' | 'Ventes' | 'Finance' | 'RH' | 'Logistique';
  status: 'actif' | 'en_conge' | 'deplacement';
  avatarColor: string;
  phone: string;
}

export interface ERPLeaveRequest {
  id: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  type: 'Congé Annuel' | 'Maladie' | 'RTT' | 'Sans Solde';
  status: 'En attente' | 'Approuvé' | 'Refusé';
}

export interface ERPInvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface ERPInvoice {
  id: string; // e.g. "INV-2026-001"
  clientName: string;
  date: string;
  amount: number;
  status: 'Payé' | 'En attente' | 'En retard';
  items?: ERPInvoiceItem[];
}

export interface DeviceStats {
  battery: number;
  connection: 'online' | 'offline';
  currentTime: string;
  notificationsCount: number;
}

export interface ApiLog {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  endpoint: string;
  status: number;
  payload?: string;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}
