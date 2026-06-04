/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Barcode, 
  Search, 
  Plus, 
  Minus, 
  AlertOctagon, 
  MapPin, 
  Layers, 
  Check, 
  PlusCircle, 
  X, 
  Camera, 
  CheckCircle2, 
  Sparkles,
  RotateCcw,
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  HelpCircle,
  Edit,
  Trash2
} from 'lucide-react';
import { ERPProduct } from '../types';

interface InventoryScreenProps {
  products: ERPProduct[];
  updateProductStock: (id: string, amountChange: number) => void;
  addNewProduct: (product: ERPProduct) => void;
  updateProduct: (product: ERPProduct) => void;
  deleteProduct: (id: string) => void;
  onLogApi: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', endpoint: string, status: number, payload?: string) => void;
}

export default function InventoryScreen({
  products,
  updateProductStock,
  addNewProduct,
  updateProduct,
  deleteProduct,
  onLogApi
}: InventoryScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [showScanner, setShowScanner] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  // Form states
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Matières Premières');
  const [newStock, setNewStock] = useState(10);
  const [newMinStock, setNewMinStock] = useState(5);
  const [newUnit, setNewUnit] = useState('U');
  const [newLocation, setNewLocation] = useState('Section A - Allée 1');
  const [newPrice, setNewPrice] = useState(100);

  // Edit states
  const [editingProduct, setEditingProduct] = useState<ERPProduct | null>(null);
  const [editName, setEditName] = useState('');
  const [editCat, setEditCat] = useState('Matières Premières');
  const [editStock, setEditStock] = useState(10);
  const [editMinStock, setEditMinStock] = useState(5);
  const [editUnit, setEditUnit] = useState('U');
  const [editLocation, setEditLocation] = useState('Section A - Allée 1');
  const [editPrice, setEditPrice] = useState(100);

  // CSV Import States
  const [showImportForm, setShowImportForm] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [importedProducts, setImportedProducts] = useState<ERPProduct[]>([]);
  const [importStatusMessage, setImportStatusMessage] = useState<string | null>(null);
  const [importErrorMessage, setImportErrorMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Distinct Categories
  const categories = ['Tous', 'Matières Premières', 'Produits Finis', 'Composants', 'Câblerie'];

  // Start Camera Web Representation
  const startCamera = async () => {
    onLogApi('POST', '/api/v1/hardware/camera/request', 200, '{"permission": "request"}');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      onLogApi('POST', '/api/v1/hardware/camera/stream', 200, '{"status": "streaming"}');
    } catch (err) {
      console.warn("Camera streaming not permitted or available. Falling back to mockup scanner UI.", err);
      setCameraActive(false);
      onLogApi('POST', '/api/v1/hardware/camera/stream', 403, '{"error": "Caméra indisponible ou refusée"}');
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (showScanner) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [showScanner]);

  // Handle Simulated barcodes click
  const triggerMockScanItem = (scannedId: string) => {
    const matched = products.find(p => p.id === scannedId);
    if (matched) {
      setScanResult(matched.id);
      onLogApi('GET', `/api/v1/inventory/scan/${scannedId}`, 200, JSON.stringify(matched));
      onLogApi('PATCH', `/api/v1/inventory/${scannedId}`, 204, '{"stock": "incremented_from_scan"}');
      updateProductStock(scannedId, 1);
    } else {
      setScanResult('UNKNOWN');
      onLogApi('GET', `/api/v1/inventory/scan/${scannedId}`, 404, '{"error": "Code-barres inconnu dans la base ERP"}');
    }
    setTimeout(() => {
      setScanResult(null);
      setShowScanner(false);
    }, 2800);
  };

  // Submit adding new product
  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId || !newName) return;

    const payload: ERPProduct = {
      id: newId.toUpperCase(),
      name: newName,
      category: newCat,
      stock: Number(newStock),
      minStock: Number(newMinStock),
      unit: newUnit,
      location: newLocation,
      price: Number(newPrice)
    };

    addNewProduct(payload);
    onLogApi('POST', '/api/v1/inventory', 201, JSON.stringify(payload));

    // Reset fields
    setNewId('');
    setNewName('');
    setNewStock(10);
    setNewMinStock(5);
    setNewPrice(100);
    setShowAddForm(false);
  };

  // Open edit modal
  const handleOpenEdit = (p: ERPProduct) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditCat(p.category);
    setEditStock(p.stock);
    setEditMinStock(p.minStock);
    setEditUnit(p.unit);
    setEditLocation(p.location);
    setEditPrice(p.price);
  };

  // Submit product edit
  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editName) return;

    const updated: ERPProduct = {
      id: editingProduct.id,
      name: editName,
      category: editCat,
      stock: Number(editStock),
      minStock: Number(editMinStock),
      unit: editUnit,
      location: editLocation,
      price: Number(editPrice)
    };

    updateProduct(updated);
    onLogApi('PATCH', `/api/v1/inventory/${editingProduct.id}`, 200, JSON.stringify(updated));

    setEditingProduct(null);
  };

  // Delete product
  const handleDeleteProduct = (id: string) => {
    if (window.confirm("⚠️ Êtes-vous sûr de vouloir supprimer cet article du stock de manière permanente ?")) {
      deleteProduct(id);
      onLogApi('DELETE', `/api/v1/inventory/${id}`, 200, JSON.stringify({ id }));
    }
  };

  // Handle file picker and drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv') || file.type === 'text/csv' || file.type === 'application/vnd.ms-excel') {
        readAndParseCSV(file);
      } else {
        setImportErrorMessage("Format invalide. Veuillez déposer uniquement un fichier .csv.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      readAndParseCSV(e.target.files[0]);
    }
  };

  const readAndParseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSV(text);
    };
    reader.onerror = () => {
      setImportErrorMessage("Impossible de lire le fichier.");
    };
    reader.readAsText(file, "UTF-8");
  };

  const parseCSV = (text: string) => {
    try {
      const lines = text.split(/\r?\n/);
      if (lines.length === 0 || (lines.length === 1 && lines[0].trim() === '')) {
        throw new Error("Le fichier CSV est vide.");
      }

      const firstLine = lines[0];
      const delimiter = firstLine.includes(';') ? ';' : ',';
      const headers = firstLine.split(delimiter).map(h => h.trim().toLowerCase().replace(/^["']|["']$/g, ''));

      const findIndex = (possibleNames: string[]) => {
        return headers.findIndex(h => possibleNames.some(p => h.includes(p)));
      };

      const idIdx = findIndex(['id', 'code', 'identifiant', 'ref', 'reference']);
      const nameIdx = findIndex(['name', 'nom', 'designation', 'article', 'description']);
      const catIdx = findIndex(['category', 'catégorie', 'categorie', 'famille', 'type']);
      const stockIdx = findIndex(['stock', 'quantite', 'quantité', 'qty', 'units']);
      const minStockIdx = findIndex(['minstock', 'seuil', 'alert', 'minimum', 'min']);
      const unitIdx = findIndex(['unit', 'unite', 'unité', 'mesure']);
      const locIdx = findIndex(['location', 'emplacement', 'allée', 'allee', 'localisation']);
      const priceIdx = findIndex(['price', 'prix', 'cost', 'valeur', 'unitprice']);

      if (nameIdx === -1) {
        throw new Error("L'en-tête du fichier doit contenir au moins une colonne 'Nom', 'Désignation' ou 'Name'.");
      }

      const parsedItems: ERPProduct[] = [];
      const warnings: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const cols: string[] = [];
        let cur = '';
        let inQuotes = false;
        for (let charIndex = 0; charIndex < line.length; charIndex++) {
          const char = line[charIndex];
          if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
          } else if (char === delimiter && !inQuotes) {
            cols.push(cur.trim().replace(/^["']|["']$/g, ''));
            cur = '';
          } else {
            cur += char;
          }
        }
        cols.push(cur.trim().replace(/^["']|["']$/g, ''));

        const name = cols[nameIdx];
        if (!name) {
          warnings.push(`Ligne ${i + 1} ignorée : Nom de l'article vide.`);
          continue;
        }

        // Generate ID if missing or matching duplicates
        let id = idIdx !== -1 && cols[idIdx] ? cols[idIdx].toUpperCase() : '';
        if (!id) {
          id = `PRD-CSV-${Math.floor(100 + Math.random() * 900)}`;
        }

        const category = catIdx !== -1 && cols[catIdx] ? cols[catIdx] : 'Matières Premières';
        const stock = stockIdx !== -1 && cols[stockIdx] ? Number(cols[stockIdx]) : 10;
        const minStock = minStockIdx !== -1 && cols[minStockIdx] ? Number(cols[minStockIdx]) : 5;
        const unit = unitIdx !== -1 && cols[unitIdx] ? cols[unitIdx] : 'U';
        const location = locIdx !== -1 && cols[locIdx] ? cols[locIdx] : 'Zone Standard';
        const price = priceIdx !== -1 && cols[priceIdx] ? Number(cols[priceIdx]) : 50;

        parsedItems.push({
          id,
          name,
          category,
          stock: isNaN(stock) ? 0 : stock,
          minStock: isNaN(minStock) ? 0 : minStock,
          unit,
          location,
          price: isNaN(price) ? 0 : price
        });
      }

      if (parsedItems.length === 0) {
        throw new Error("Aucun article valide trouvé dans le fichier.");
      }

      setImportedProducts(parsedItems);
      setImportStatusMessage(`Analyse réussie : ${parsedItems.length} article(s) trouvé(s) !`);
      setImportErrorMessage(null);
    } catch (err: any) {
      setImportErrorMessage(err.message || "Erreur de formatage du fichier CSV.");
      setImportedProducts([]);
      setImportStatusMessage(null);
    }
  };

  const handleConfirmImport = () => {
    if (importedProducts.length === 0) return;

    // Check pre-existing and avoid exact duplicate IDs
    const currentIds = new Set(products.map(p => p.id));
    let addedCount = 0;

    importedProducts.forEach(newP => {
      if (currentIds.has(newP.id)) {
        const suffixedId = `${newP.id}-${Math.floor(10 + Math.random() * 90)}`;
        addNewProduct({
          ...newP,
          id: suffixedId
        });
        addedCount++;
      } else {
        addNewProduct(newP);
        addedCount++;
      }
    });

    onLogApi('POST', '/api/v1/inventory/import-csv', 201, JSON.stringify({ count: addedCount }));
    alert(`Importation complétée ! ${addedCount} produit(s) ont été ajoutés à la base de données.`);
    
    // Reset states
    setShowImportForm(false);
    setImportedProducts([]);
    setImportStatusMessage(null);
    setImportErrorMessage(null);
  };

  const downloadSampleCSV = () => {
    const csvContent = "Id;Nom;Catégorie;Stock;MinStock;Unité;Emplacement;Prix\n" +
      "PRD-801;Acier HLE S355;Matières Premières;120;15;Tonne;Zone A - Allée 3;1200\n" +
      "PRD-802;Câble Souple 4G16;Câblerie;450;50;Mètres;Zone B - Allée 1;15\n" +
      "PRD-803;Platine Support Inox;Composants;35;5;U;Zone C - Tiroir 12;85";
    
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `modele_import_produits.csv`);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter list
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'Tous' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 space-y-4" id="screen-inventory">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="text-emerald-600 animate-pulse" size={20} />
            Gestion des Stocks de l'Entrepôt
          </h2>
          <p className="text-xs text-slate-500">Mettez à jour les fiches articles, gérez les alertes et simulez des scans de codes-barres.</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              setShowScanner(true);
              onLogApi('GET', '/api/v1/active-scanner', 200);
            }}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
            id="btn-scan-camera"
          >
            <Barcode size={14} />
            Scanner Code-barres
          </button>
          
          <button 
            onClick={() => {
              setShowImportForm(true);
              setImportedProducts([]);
              setImportStatusMessage(null);
              setImportErrorMessage(null);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <FileSpreadsheet size={14} />
            Importer CSV
          </button>

          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <PlusCircle size={14} />
            Ajouter un Article
          </button>
        </div>
      </div>

      {/* Grid: Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
        {/* Search Bar */}
        <div className="relative md:col-span-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={14} />
          </span>
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              onLogApi('GET', `/api/v1/inventory?search=${encodeURIComponent(e.target.value)}`, 200);
            }}
            placeholder="Rechercher par désignation ou ID..."
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Categories filters */}
        <div className="md:col-span-2 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none py-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                onLogApi('GET', `/api/v1/inventory?category=${encodeURIComponent(cat)}`, 200);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wide border transition-all cursor-pointer ${
                activeCategory === cat 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Products - high density desktop grid! */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Layers size={32} className="mx-auto text-slate-300 mb-2 animate-bounce" />
            <p className="text-xs text-slate-500 font-medium">Aucun produit ne correspond à vos filtres sur l'entrepôt</p>
          </div>
        ) : (
          filteredProducts.map(p => {
            const isLowStock = p.stock <= p.minStock;
            const isOut = p.stock === 0;

            return (
              <div 
                key={p.id}
                className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Category & status header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                      {p.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isOut ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                          Rupture
                        </span>
                      ) : isLowStock ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200 animate-pulse">
                          Alerte (&le;{p.minStock})
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                          Conforme
                        </span>
                      )}

                      <div className="flex items-center gap-1 border-l border-slate-200 pl-1.5">
                        <button 
                          onClick={() => handleOpenEdit(p)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                          title="Modifier l'article"
                        >
                          <Edit size={11} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Supprimer l'article"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 mt-3 h-8 line-clamp-2" title={p.name}>{p.name}</h3>

                  <div className="flex items-center justify-between text-slate-500 text-[11px] mt-2.5 pt-2 border-t border-slate-50">
                    <span className="flex items-center gap-1"><MapPin size={11} className="text-slate-400" /> {p.location}</span>
                    <span className="font-semibold text-slate-700">{p.price.toLocaleString('fr-FR')} €/{p.unit}</span>
                  </div>
                </div>

                {/* Quantitative controls footer container */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">STOCK EN DIRECT</span>
                    <div className="flex items-baseline gap-1">
                      <span className={`text-base font-extrabold ${isLowStock ? 'text-amber-600' : 'text-slate-900'}`}>{p.stock}</span>
                      <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">{p.unit}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        if (p.stock > 0) {
                          updateProductStock(p.id, -1);
                          onLogApi('PATCH', `/api/v1/inventory/${p.id}`, 204, '{"stock_decrease": 1}');
                        }
                      }}
                      disabled={p.stock <= 0}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 active:scale-95 transition-all cursor-pointer shadow-sm"
                    >
                      <Minus size={13} />
                    </button>

                    <button
                      onClick={() => {
                        updateProductStock(p.id, 1);
                        onLogApi('PATCH', `/api/v1/inventory/${p.id}`, 204, '{"stock_increase": 1}');
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 transition-all cursor-pointer shadow-sm"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL 1: PRETTY CENTERED DESKTOP BARCODE SCANNER SIMULATOR */}
      {showScanner && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col" id="modal-barcode-scanner">
            
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <span className="text-xs font-bold text-slate-800 tracking-wider flex items-center gap-1.5 uppercase font-mono">
                <Camera size={14} className="text-emerald-600" />
                Lecteur Code-barres Entrepôt
              </span>
              <button 
                onClick={() => setShowScanner(false)}
                className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Video or Simulator Camera panel */}
            <div className="relative h-64 bg-slate-950 flex items-center justify-center overflow-hidden">
              {cameraActive ? (
                <video 
                  ref={videoRef} 
                  playsInline 
                  muted 
                  className="absolute inset-0 w-full h-full object-cover opacity-75" 
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-400">
                  <Barcode size={48} className="text-slate-600 mb-3 animate-pulse" />
                  <p className="text-xs font-bold text-slate-300">Flux vidéo de terrain simulé</p>
                  <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs mt-1">
                    Autorisez l'accès caméra ou utilisez les boutons ci-dessous pour injecter des acquisitions de codes dans la console ERP.
                  </p>
                </div>
              )}

              {/* Laser line overlay wrapper */}
              <div className="absolute border-2 border-emerald-500/60 w-48 h-36 rounded-xl flex items-center justify-center z-10">
                <div className="absolute w-full h-0.5 bg-red-500 shadow shadow-red-500 left-0 animate-scan-line" />
                
                {/* Custom corners */}
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-400 rounded-tl-md" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-400 rounded-tr-md" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-400 rounded-bl-md" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-400 rounded-br-md" />
              </div>

              {/* Instant success banners */}
              {scanResult && (
                <div className="absolute z-20 px-4 py-3 rounded-xl bg-slate-900 border border-emerald-500/50 text-center max-w-sm mx-4">
                  {scanResult === 'UNKNOWN' ? (
                    <>
                      <AlertOctagon size={24} className="text-red-500 mx-auto mb-1 animate-bounce" />
                      <span className="text-xs font-bold text-red-500">Code Inconnu dans l'ERP</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={24} className="text-emerald-400 mx-auto mb-1 animate-bounce" />
                      <span className="text-xs font-bold text-emerald-400">Scan Réussi !</span>
                      <p className="text-[10px] text-slate-300 mt-1">
                        Désignation : <strong className="text-white">{scanResult}</strong> identifié.<br />Quantité : +1 unité.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Quick inject trigger presets */}
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1">
                <Sparkles size={11} className="text-orange-500 animate-spin-slow" />
                Simuler un scan de code-barres (entrepôt central)
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => triggerMockScanItem('CMP-040')}
                  className="p-2 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm text-[11px] font-semibold text-slate-700 text-left truncate flex items-center justify-between cursor-pointer"
                >
                  <span>CMP-040 (ESP32-IoT)</span>
                  <span className="text-[8px] bg-emerald-50 text-emerald-600 px-1 py-0.5 rounded font-bold border border-emerald-100">Simuler</span>
                </button>
                
                <button
                  onClick={() => triggerMockScanItem('MTR-002')}
                  className="p-2 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm text-[11px] font-semibold text-slate-700 text-left truncate flex items-center justify-between cursor-pointer"
                >
                  <span>MTR-002 (Bobine)</span>
                  <span className="text-[8px] bg-emerald-50 text-emerald-600 px-1 py-0.5 rounded font-bold border border-emerald-100">Simuler</span>
                </button>

                <button
                  onClick={() => triggerMockScanItem('PRD-102')}
                  className="p-2 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm text-[11px] font-semibold text-slate-700 text-left truncate flex items-center justify-between cursor-pointer"
                >
                  <span>PRD-102 (Moteur)</span>
                  <span className="text-[8px] bg-emerald-50 text-emerald-600 px-1 py-0.5 rounded font-bold border border-emerald-100">Simuler</span>
                </button>

                <button
                  onClick={() => triggerMockScanItem('BAD-CODE')}
                  className="p-2 py-2 rounded-xl bg-white border border-slate-200 hover:border-red-500/40 hover:shadow-sm text-[11px] font-semibold text-red-500 text-left truncate flex items-center justify-between cursor-pointer"
                >
                  <span>Errer de Code-B</span>
                  <span className="text-[8px] bg-red-50 text-red-600 px-1 py-0.5 rounded font-bold border border-red-100">Erreur</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD PRODUCT FORM SHEETS */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col">
            
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <PlusCircle size={15} className="text-emerald-600" />
                Nouveau Produit ERP
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitAdd} className="p-5 space-y-4 text-slate-800">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Identifiant Unique (Code)*</label>
                  <input 
                    type="text" 
                    required
                    maxLength={8}
                    value={newId}
                    onChange={(e) => setNewId(e.target.value)}
                    placeholder="Ex: PRD-201"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono uppercase text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Désignation du Produit*</label>
                  <input 
                    type="text" 
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Armoire Électrique C-10"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Catégorie</label>
                  <select 
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Matières Premières">Matières Premières</option>
                    <option value="Produits Finis">Produits Finis</option>
                    <option value="Composants">Composants</option>
                    <option value="Câblerie">Câblerie</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Unité</label>
                  <input 
                    type="text" 
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="Ex: U, Tonne, Bobine"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Stock Initial</label>
                  <input 
                    type="number" 
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Seuil Alerte (Min)</label>
                  <input 
                    type="number" 
                    min={0}
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Emplacement Entrepôt</label>
                  <input 
                    type="text" 
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Ex: Section B - Box 4"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Prix unitaire (€)</label>
                  <input 
                    type="number" 
                    min={0}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 mt-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow hover:shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check size={14} /> Enregistrer l'article dans la base SQL
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CSV IMPORT DIALOG */}
      {showImportForm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-2xl flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <FileSpreadsheet size={15} className="text-blue-600" />
                Importer des Articles par fichier CSV
              </h3>
              <button 
                onClick={() => {
                  setShowImportForm(false);
                  setImportedProducts([]);
                  setImportStatusMessage(null);
                  setImportErrorMessage(null);
                }}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-slate-800 text-xs">
              
              {/* Instructions Panel */}
              <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-100 space-y-2">
                <span className="font-bold text-blue-800 flex items-center gap-1.5 uppercase font-mono text-[10px]">
                  <HelpCircle size={13} />
                  Format Structuré Attendu
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Votre fichier CSV doit comporter une ligne d'en-tête. Les séparateurs supportés sont les virgules (<code>,</code>) ou les points-virgules (<code>;</code>).
                  Seule la colonne <strong>"Nom"</strong> (ou "Désignation") est strictement requise. Les autres valeurs manquantes seront auto-générées !
                </p>
                <div className="bg-slate-900 text-slate-200 p-2.5 rounded-lg text-[10px] font-mono whitespace-nowrap overflow-x-auto">
                  Id;Nom;Catégorie;Stock;MinStock;Unité;Emplacement;Prix<br />
                  PRD-910;Tubes Cuivre D12;Composants;80;10;U;Zone A;12.50<br />
                  PRD-911;Bobine Fil d'Étain;Matières Premières;15;2;Bobine;Zone C;45.00
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={downloadSampleCSV}
                    className="text-[10px] font-bold text-blue-700 hover:text-blue-800 underline cursor-pointer flex items-center gap-1"
                  >
                    Télécharger le modèle CSV officiel (.csv)
                  </button>
                </div>
              </div>

              {/* Drag and Drop Zone */}
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-6 transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50/50 scale-98' 
                    : 'border-slate-200 hover:border-blue-400 bg-slate-50/40 hover:bg-slate-50'
                }`}
                onClick={() => document.getElementById('csv-file-picker')?.click()}
              >
                <input 
                  type="file" 
                  id="csv-file-picker" 
                  accept=".csv" 
                  onChange={handleFileSelect} 
                  className="hidden" 
                />
                <UploadCloud size={32} className={`mb-2 ${dragActive ? 'text-blue-600 animate-bounce' : 'text-slate-400'}`} />
                <span className="block text-xs font-bold text-slate-700">
                  Glissez-déposez votre fichier .csv ici
                </span>
                <span className="block text-[10px] text-slate-500 mt-1">
                  ou cliquez pour parcourir vos fichiers locaux
                </span>
              </div>

              {/* Alerts & Messages */}
              {importErrorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 font-medium">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{importErrorMessage}</span>
                </div>
              )}

              {importStatusMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2 font-bold font-sans animate-pulse">
                  <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                  <span>{importStatusMessage}</span>
                </div>
              )}

              {/* Parsed summary preview */}
              {importedProducts.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Aperçu Visuel de l'acquisition
                  </span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                    <table className="w-full text-left text-[11px] border-collapse bg-white">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[9px] uppercase">
                          <th className="p-2 font-bold">Code / ID</th>
                          <th className="p-2 font-bold">Désignation</th>
                          <th className="p-2 font-bold">Catégorie</th>
                          <th className="p-2 font-bold text-right">Stock</th>
                          <th className="p-2 font-bold text-right">Prix HT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {importedProducts.map((p, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-2 font-mono font-bold text-slate-500">{p.id}</td>
                            <td className="p-2 font-bold text-slate-900 truncate max-w-[150px]" title={p.name}>{p.name}</td>
                            <td className="p-2 text-slate-500">{p.category}</td>
                            <td className="p-2 text-right font-mono font-bold">{p.stock} {p.unit}</td>
                            <td className="p-2 text-right font-mono text-slate-900">{p.price.toLocaleString('fr-FR')} €</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* Footer buttons */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowImportForm(false);
                  setImportedProducts([]);
                  setImportStatusMessage(null);
                  setImportErrorMessage(null);
                }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-600 transition-colors"
              >
                Annuler
              </button>

              <button
                type="button"
                disabled={importedProducts.length === 0}
                onClick={handleConfirmImport}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Check size={14} />
                Confirmer l'importation ({importedProducts.length})
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 4: EDIT PRODUCT FORM SHEETS */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col">
            
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide font-mono">
                <Edit size={14} className="text-blue-600" />
                Modifier l'Article ERP : {editingProduct.id}
              </h3>
              <button 
                onClick={() => setEditingProduct(null)}
                className="p-1 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitEdit} className="p-5 space-y-4 text-slate-800">
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Désignation du Produit*</label>
                <input 
                  type="text" 
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Ex: Armoire Électrique C-10"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Catégorie</label>
                  <select 
                    value={editCat}
                    onChange={(e) => setEditCat(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Matières Premières">Matières Premières</option>
                    <option value="Produits Finis">Produits Finis</option>
                    <option value="Composants">Composants</option>
                    <option value="Câblerie">Câblerie</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Unité</label>
                  <input 
                    type="text" 
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    placeholder="Ex: U, Tonne, Bobine"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Stock Actuel</label>
                  <input 
                    type="number" 
                    min={0}
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Seuil Alerte (Min)</label>
                  <input 
                    type="number" 
                    min={0}
                    value={editMinStock}
                    onChange={(e) => setEditMinStock(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Emplacement Entrepôt</label>
                  <input 
                    type="text" 
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="Ex: Section B - Box 4"
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Prix unitaire (€)</label>
                  <input 
                    type="number" 
                    min={0}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow hover:shadow-md transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Check size={14} /> Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
