/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ERPProduct, ERPCustomer, ERPEmployee, ERPLeaveRequest, ERPInvoice } from './types';

export const INITIAL_PRODUCTS: ERPProduct[] = [
  { id: 'MTR-001', name: 'Acier Galvanisé DX51D (Tonne)', category: 'Matières Premières', stock: 18, minStock: 5, unit: 'T', location: 'Section A - Allée 12', price: 920 },
  { id: 'MTR-002', name: 'Bobine Aluminium 1050 (Tonne)', category: 'Matières Premières', stock: 3, minStock: 4, unit: 'T', location: 'Section A - Allée 15', price: 2100 },
  { id: 'PRD-102', name: 'Moteur Synchrone 15kW 400V', category: 'Produits Finis', stock: 12, minStock: 3, unit: 'U', location: 'Section C - Allée 04', price: 450 },
  { id: 'PRD-103', name: 'Variateur de Fréquence Triphasé', category: 'Produits Finis', stock: 2, minStock: 5, unit: 'U', location: 'Section C - Allée 05', price: 280 },
  { id: 'CBL-201', name: 'Câble Cuivre Isolé 4G10 (100m)', category: 'Câblerie', stock: 25, minStock: 10, unit: 'Bobine', location: 'Section D - Allée 01', price: 175 },
  { id: 'CMP-040', name: 'Carte Contrôleur IoT ESP32-WROOM', category: 'Composants', stock: 185, minStock: 50, unit: 'U', location: 'Section F - Tiroir 40', price: 4.5 },
  { id: 'CMP-041', name: 'Capteur Température Industriel PT100', category: 'Composants', stock: 0, minStock: 10, unit: 'U', location: 'Section F - Tiroir 42', price: 34.90 },
];

export const INITIAL_CUSTOMERS: ERPCustomer[] = [
  { id: 'CLI-001', name: 'Jean Dupont', company: 'Automatisme Nord SAS', email: 'j.dupont@autonord.fr', phone: '03 20 44 55 66', status: 'deal', revenue: 45200, lastContact: '2026-05-28' },
  { id: 'CLI-002', name: 'Marie Martin', company: 'Bâtiment Durable IDF', email: 'm.martin@batidurable.com', phone: '01 42 88 99 00', status: 'deal', revenue: 128500, lastContact: '2026-06-01' },
  { id: 'CLI-003', name: 'Robert Lambert', company: 'Énergie Provence EURL', email: 'r.lambert@provence-energie.fr', phone: '04 91 12 34 56', status: 'prospect', revenue: 0, lastContact: '2026-05-20' },
  { id: 'CLI-004', name: 'Sophie Bernard', company: 'Aéronautique Toulouse', email: 's.bernard@aerotoul.fr', phone: '05 61 77 88 99', status: 'deal', revenue: 64100, lastContact: '2026-05-30' },
  { id: 'CLI-005', name: 'Alexandre Roux', company: 'SmartGrid Services Lyon', email: 'a.roux@smartgrid-lyon.tech', phone: '04 78 55 66 77', status: 'prospect', revenue: 0, lastContact: '2026-06-01' },
];

export const INITIAL_EMPLOYEES: ERPEmployee[] = [
  { id: 'EMP-001', name: 'Thomas Legrand', role: 'Responsable Logistique', department: 'Logistique', status: 'actif', avatarColor: '#10B981', phone: '06 12 34 56 78' },
  { id: 'EMP-002', name: 'Karine Mercier', role: 'Ingénieur Automatisation', department: 'Production', status: 'actif', avatarColor: '#3B82F6', phone: '06 23 45 67 89' },
  { id: 'EMP-003', name: 'Frédéric Blanc', role: 'Directeur Commercial', department: 'Ventes', status: 'en_conge', avatarColor: '#F59E0B', phone: '06 34 56 78 90' },
  { id: 'EMP-004', name: 'Céline Morel', role: 'Comptable ERP Sénior', department: 'Finance', status: 'actif', avatarColor: '#8B5CF6', phone: '06 45 67 89 01' },
  { id: 'EMP-005', name: 'David Dufour', role: 'Responsable Recrutement', department: 'RH', status: 'deplacement', avatarColor: '#EC4899', phone: '06 56 78 90 12' },
];

export const INITIAL_LEAVE_REQUESTS: ERPLeaveRequest[] = [
  { id: 'CONG-821', employeeName: 'Frédéric Blanc', startDate: '2026-05-30', endDate: '2026-06-05', type: 'Congé Annuel', status: 'Approuvé' },
  { id: 'CONG-822', employeeName: 'Karine Mercier', startDate: '2026-06-15', endDate: '2026-06-18', type: 'RTT', status: 'En attente' },
  { id: 'CONG-823', employeeName: 'David Dufour', startDate: '2026-06-02', endDate: '2026-06-03', type: 'Sans Solde', status: 'En attente' },
];

export const INITIAL_INVOICES: ERPInvoice[] = [
  { 
    id: 'FAC-2026-042', 
    clientName: 'Automatisme Nord SAS', 
    date: '2026-05-12', 
    amount: 8400, 
    status: 'Payé',
    items: [
      { productId: 'PRD-102', productName: 'Moteur Synchrone 15kW 400V', quantity: 10, unitPrice: 450 },
      { productId: 'PRD-103', productName: 'Variateur de Fréquence Triphasé', quantity: 5, unitPrice: 500 }
    ]
  },
  { 
    id: 'FAC-2026-043', 
    clientName: 'Bâtiment Durable IDF', 
    date: '2026-05-22', 
    amount: 15456, 
    status: 'Payé',
    items: [
      { productId: 'MTR-001', productName: 'Acier Galvanisé DX51D (Tonne)', quantity: 14, unitPrice: 920 }
    ]
  },
  { 
    id: 'FAC-2026-044', 
    clientName: 'Aéronautique Toulouse', 
    date: '2026-05-29', 
    amount: 2310, 
    status: 'En attente',
    items: [
      { productId: 'CBL-201', productName: 'Câble Cuivre Isolé 4G10 (100m)', quantity: 11, unitPrice: 175 }
    ]
  },
  { 
    id: 'FAC-2026-045', 
    clientName: 'Automatisme Nord SAS', 
    date: '2026-05-31', 
    amount: 1200, 
    status: 'En attente',
    items: [
      { productId: 'PRD-103', productName: 'Variateur de Fréquence Triphasé', quantity: 3, unitPrice: 333 }
    ]
  },
  { 
    id: 'FAC-2026-046', 
    clientName: 'Énergie Provence EURL', 
    date: '2026-04-10', 
    amount: 3101, 
    status: 'En retard',
    items: [
      { productId: 'MTR-001', productName: 'Acier Galvanisé DX51D (Tonne)', quantity: 2, unitPrice: 1292 }
    ]
  },
];

export const REACT_NATIVE_SNIPPETS = {
  navigation: `// App.tsx - Structure de navigation React Native (React Navigation)
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import DashboardScreen from './screens/DashboardScreen';
import InventoryStack from './navigation/InventoryStack';
import CrmScreen from './screens/CrmScreen';
import HrScreen from './screens/HrScreen';
import FinanceScreen from './screens/FinanceScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'Dashboard') iconName = focused ? 'cube' : 'cube-outline';
            else if (route.name === 'Stocks') iconName = focused ? 'barcode' : 'barcode-outline';
            else if (route.name === 'CRM') iconName = focused ? 'people' : 'people-outline';
            else if (route.name === 'RH') iconName = focused ? 'business' : 'business-outline';
            else if (route.name === 'Finance') iconName = focused ? 'cash' : 'cash-outline';
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#10B981',
          tabBarInactiveTintColor: '#6B7280',
          tabBarStyle: { backgroundColor: '#1F2937', borderTopWidth: 0 },
          headerStyle: { backgroundColor: '#111827 shadowColor: "transparent" },
          headerTintColor: '#FFF',
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Stocks" component={InventoryStack} options={{ headerShown: false }} />
        <Tab.Screen name="CRM" component={CrmScreen} />
        <Tab.Screen name="RH" component={HrScreen} />
        <Tab.Screen name="Finance" component={FinanceScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}`,
  scanner: `// screens/ScannerScreen.tsx - Intégration caméra pour scanner de code-barres ERP
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';

export default function ScannerScreen({ navigation, route }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    // Simulation de requête API ERP de mise à jour ou de recherche
    Alert.alert(
      "Code-barres détecté",
      \`Produit: \${data} (Type: \${type})\`,
      [
        { text: "OK", onPress: () => {
            setScanned(false);
            // Retour à l'écran d'inventaire avec le produit trouvé
            navigation.navigate('InventoryDetail', { scanData: data });
          } 
        }
      ]
    );
  };

  if (hasPermission === null) {
    return <View style={styles.center}><Text>Demande d'autorisation de caméra...</Text></View>;
  }
  if (hasPermission === false) {
    return <View style={styles.center}><Text>Pas d'accès à la caméra pour l'application ERP.</Text></View>;
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.overlay}>
        <View style={styles.scanTarget} />
        <Text style={styles.overlayText}>Veuillez aligner le code-barres du produit dans le cadre</Text>
      </View>
      {scanned && <Button title={'Scanner à nouveau'} onPress={() => setScanned(false)} color="#10B981" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'column', justifyContent: 'flex-end', backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  scanTarget: { width: 250, height: 250, borderWidth: 2, borderColor: '#10B981', backgroundColor: 'transparent', borderRadius: 12 },
  overlayText: { color: '#FFF', marginTop: 24, fontSize: 14, fontWeight: '500', textShadowColor: '#000', textShadowRadius: 3 }
});`,
  state: `// hooks/useErpApi.ts - Gestionnaire d'état et d'API de l'ERP hors-ligne première
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

export function useErpApi(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Écouter l'état du réseau
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
    });

    loadData();

    return () => unsubscribe();
  }, [endpoint]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (isOffline) {
        // En cas de panne réseau, charger la version stockée localement
        const localCached = await AsyncStorage.getItem(\`@erp_cache_\${endpoint}\`);
        if (localCached) {
          setData(JSON.parse(localCached));
        }
      } else {
        // En ligne : récupération des données temps réel du serveur ERP
        const response = await fetch(\`https://api.mon-erp.com/v1/\${endpoint}\`);
        const result = await response.json();
        setData(result);
        // Sauvegarder dans SQLite/AsyncStorage pour l'accès hors-ligne plus tard
        await AsyncStorage.setItem(\`@erp_cache_\${endpoint}\`, JSON.stringify(result));
      }
    } catch (err) {
      console.warn("Erreur de récupération ERP: ", err);
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id, updatedFields) => {
    const updatedData = data.map(item => item.id === id ? { ...item, ...updatedFields } : item);
    setData(updatedData);
    await AsyncStorage.setItem(\`@erp_cache_\${endpoint}\`, JSON.stringify(updatedData));
    
    if (!isOffline) {
      // Synchronisation immédiate avec le serveur en arrière-plan
      fetch(\`https://api.mon-erp.com/v1/\${endpoint}/\${id}\`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      }).catch(err => {
        // Enregistrer la requête de synchronisation si elle échoue
        console.log("Échec de synchronisation immédiate, planifié en arrière-plan");
      });
    }
  };

  return { data, loading, isOffline, updateItem, reload: loadData };
}`
};
