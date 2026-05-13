import React, { useState, useEffect, useRef } from 'react';
import { LogIn, LogOut, Package, Plus, Search, Edit2, Trash2, LayoutDashboard, Database, TrendingUp, DollarSign, AlertTriangle, Tag, BarChart3, ArrowLeft, FileDown, Printer } from 'lucide-react';
import { InventoryItem, User } from './types';

// Componente Logo para consistencia visual
const Logo = () => (
  <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
    <div className="bg-indigo-600 p-1.5 rounded-lg">
      <Package className="text-white w-6 h-6" />
    </div>
    <span>INV<span className="text-slate-900">PRO</span></span>
  </div>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState<'inventory' | 'summary'>('inventory');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  // Ref para capturar el contenido a imprimir
  const reportRef = useRef<HTMLDivElement>(null);
  
  // Estado para la confirmación de eliminación
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  // Estado de Login
  const [loginData, setLoginData] = useState({ username: '', password: '' });

  // Carga inicial de datos
  useEffect(() => {
    const savedItems = localStorage.getItem('inventory_data');
    if (savedItems) {
      setItems(JSON.parse(savedItems));
    } else {
      const initialData: InventoryItem[] = [
        { id: '1', tag: 'ELECTRÓNICA', brand: 'Apple', model: 'iPhone 15 Pro', quantity: 12, price: 1200 },
        { id: '2', tag: 'SMARTPHONE', brand: 'Samsung', model: 'Galaxy S24 Ultra', quantity: 8, price: 1150 },
        { id: '3', tag: 'PERIFÉRICO', brand: 'Logitech', model: 'MX Master 3S', quantity: 45, price: 99 },
      ];
      setItems(initialData);
      localStorage.setItem('inventory_data', JSON.stringify(initialData));
    }

    const savedUser = localStorage.getItem('inventory_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Persistencia de datos
  useEffect(() => {
    localStorage.setItem('inventory_data', JSON.stringify(items));
  }, [items]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginData.username && loginData.password) {
      const newUser = { username: loginData.username, isAuthenticated: true };
      setUser(newUser);
      localStorage.setItem('inventory_user', JSON.stringify(newUser));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('inventory_user');
    setCurrentView('inventory');
  };

  // Función para generar el PDF
  const handlePrintPdf = () => {
    if (!reportRef.current) return;
    
    setIsGeneratingPdf(true);
    
    // Configuración de html2pdf
    const element = reportRef.current;
    const opt = {
      margin: 10,
      filename: `Inventario_${new Date().toLocaleDateString()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        ignoreElements: (el: HTMLElement) => el.classList.contains('no-print')
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsGeneratingPdf(false);
    });
  };

  const handleDeleteRequest = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDeletion = () => {
    if (deleteConfirmId) {
      setItems(items.filter(item => item.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const itemData = {
      tag: (formData.get('tag') as string).toUpperCase(),
      brand: formData.get('brand') as string,
      model: formData.get('model') as string,
      quantity: Number(formData.get('quantity')),
      price: Number(formData.get('price')),
    };

    if (editingItem) {
      setItems(items.map(item => item.id === editingItem.id ? { ...itemData, id: item.id } : item));
    } else {
      setItems([...items, { ...itemData, id: Date.now().toString() }]);
    }
    
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const filteredItems = items.filter(item => 
    item.brand.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.tag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalValue = items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  const totalStock = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const averagePrice = items.length && totalStock ? (totalValue / totalStock) : 0;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          <div className="p-8">
            <div className="flex justify-center mb-8">
              <Logo />
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">Bienvenido de nuevo</h2>
            <p className="text-slate-500 text-center mb-8 text-sm">Ingresa tus credenciales para acceder al inventario</p>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Usuario</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-white text-black font-medium"
                  placeholder="admin"
                  value={loginData.username}
                  onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                <input 
                  type="password" 
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-white text-black font-medium"
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <LogIn size={20} />
                Iniciar Sesión
              </button>
            </form>
          </div>
          <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
            <p className="text-xs text-slate-400">© 2024 INVPRO Inventory Systems. Todos los derechos reservados.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm no-print">
        <Logo />
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 text-sm text-slate-600">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Conectado como <span className="font-semibold">{user.username}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-600 hover:text-red-600 transition-colors font-medium text-sm border border-slate-200 px-4 py-2 rounded-lg hover:bg-red-50"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </header>

      <main ref={reportRef} className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {currentView === 'summary' ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <BarChart3 className="text-indigo-600" size={28} />
                Resumen General del Inventario
              </h2>
              <button 
                onClick={() => setCurrentView('inventory')}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold px-4 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-all"
              >
                <ArrowLeft size={20} />
                Volver al Listado
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center group hover:border-indigo-300 transition-all">
                <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                  <Database size={32} />
                </div>
                <p className="text-slate-500 font-medium mb-1">Total Productos</p>
                <h3 className="text-4xl font-extrabold text-slate-800">{items.length}</h3>
                <p className="text-xs text-slate-400 mt-2">Referencias únicas</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center group hover:border-emerald-300 transition-all">
                <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
                  <Plus size={32} />
                </div>
                <p className="text-slate-500 font-medium mb-1">Stock Total</p>
                <h3 className="text-4xl font-extrabold text-slate-800">{totalStock}</h3>
                <p className="text-xs text-slate-400 mt-2">Unidades físicas</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center group hover:border-blue-300 transition-all">
                <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                  <DollarSign size={32} />
                </div>
                <p className="text-slate-500 font-medium mb-1">Valor Inventario</p>
                <h3 className="text-4xl font-extrabold text-slate-800">${totalValue.toLocaleString()}</h3>
                <p className="text-xs text-slate-400 mt-2">Valoración comercial</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center group hover:border-amber-300 transition-all">
                <div className="bg-amber-100 w-16 h-16 rounded-2xl flex items-center justify-center text-amber-600 mb-6 group-hover:scale-110 transition-transform">
                  <TrendingUp size={32} />
                </div>
                <p className="text-slate-500 font-medium mb-1">Promedio Precio</p>
                <h3 className="text-4xl font-extrabold text-slate-800">${averagePrice.toFixed(2)}</h3>
                <p className="text-xs text-slate-400 mt-2">Costo medio por unidad</p>
              </div>
            </div>
            
            <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
               <div className="relative z-10">
                 <h4 className="text-xl font-bold mb-2">Análisis de Almacén</h4>
                 <p className="opacity-80 max-w-lg">El inventario actual se encuentra distribuido en {items.length} categorías de marcas con un flujo de stock saludable.</p>
               </div>
               <BarChart3 className="absolute -bottom-4 -right-4 w-48 h-48 opacity-10" />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <LayoutDashboard size={22} className="text-indigo-600" />
                Gestión de Inventario
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Buscar etiqueta, marca o modelo..." 
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => setCurrentView('summary')}
                    className="flex-1 sm:flex-none border border-indigo-200 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all"
                  >
                    <BarChart3 size={20} />
                    Estadísticas
                  </button>
                  
                  {/* Botón Imprimir PDF - Colocado al lado de Agregar Producto */}
                  <button 
                    onClick={handlePrintPdf}
                    disabled={isGeneratingPdf}
                    className="flex-1 sm:flex-none border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all"
                  >
                    {isGeneratingPdf ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-300 border-t-slate-600" />
                    ) : (
                      <Printer size={20} />
                    )}
                    Imprimir PDF
                  </button>

                  <button 
                    onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
                    className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200"
                  >
                    <Plus size={20} />
                    Agregar Producto
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Etiqueta</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Marca</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Modelo</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Cantidad</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Precio Unitario</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center no-print">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.length > 0 ? filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          <Tag size={10} />
                          {item.tag}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-indigo-700">
                          {item.brand}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">{item.model}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-sm font-semibold ${item.quantity < 10 ? 'text-red-600 bg-red-50' : 'text-slate-600'}`}>
                          {item.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-600">${item.price.toLocaleString()}</td>
                      <td className="px-6 py-4 no-print">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Editar"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDeleteRequest(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Eliminar"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No se encontraron productos en el inventario.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal para Agregar/Editar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Editar Producto' : 'Añadir Nuevo Producto'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Etiqueta</label>
                  <input 
                    name="tag" 
                    defaultValue={editingItem?.tag || ''} 
                    required 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none uppercase bg-white text-black font-medium"
                    placeholder="Ej: CALZADO"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Marca</label>
                  <input 
                    name="brand" 
                    defaultValue={editingItem?.brand || ''} 
                    required 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-black font-medium"
                    placeholder="Ej: Nike, Apple..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Modelo</label>
                <input 
                  name="model" 
                  defaultValue={editingItem?.model || ''} 
                  required 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-black font-medium"
                  placeholder="Ej: Air Max, iPhone 15 Pro..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
                  <input 
                    name="quantity" 
                    type="number" 
                    min="0"
                    defaultValue={editingItem?.quantity || ''} 
                    required 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Precio Unitario ($)</label>
                  <input 
                    name="price" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    defaultValue={editingItem?.price || ''} 
                    required 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-black font-medium"
                  />
                </div>
              </div>
              <div className="pt-4 flex items-center gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors"
                >
                  {editingItem ? 'Guardar Cambios' : 'Añadir Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Eliminación */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 p-6 text-center border border-slate-100">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">¿Estás seguro?</h3>
            <p className="text-slate-500 mb-8">Esta acción eliminará el registro permanentemente de tu inventario. ¿Deseas continuar?</p>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmDeletion}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;