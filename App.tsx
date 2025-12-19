
import React, { useState, useEffect } from 'react';
import { User, UserRole, Order, Language, MenuItem, OrderStatus } from './types';
import { firebaseService } from './services/firebaseService';
import LoginPortal from './components/LoginPortal';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import MenuManagement from './components/MenuManagement';
import Reports from './components/Reports';
import StaffManagement from './components/StaffManagement';
import TableManagement from './components/TableManagement';
import Receipt from './components/Receipt';
import { getTranslation } from './translations';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState('pos');
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const currentUser = await firebaseService.getCurrentUser();
        setUser(currentUser);
        const items = await firebaseService.getMenuItems();
        setMenuItems(items);
        const allOrders = await firebaseService.getOrders();
        setOrders(allOrders);
      } catch (error) {
        console.error("Initialization error:", error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleLogin = (u: User) => setUser(u);
  
  const handleLogout = async () => {
    await firebaseService.logout();
    setUser(null);
  };

  const handleOrderComplete = async (orderData: Omit<Order, 'id' | 'billNumber'>) => {
    const newOrder = await firebaseService.createOrder(orderData);
    setOrders(prev => [newOrder, ...prev]);
    const items = await firebaseService.getMenuItems();
    setMenuItems(items);
    return newOrder;
  };

  const handleOrderUpdate = async (updatedOrder: Order) => {
    const allOrders = await firebaseService.updateOrder(updatedOrder);
    setOrders([...allOrders]);
    const items = await firebaseService.getMenuItems();
    setMenuItems(items);
  };

  const handleSaveMenuItem = async (item: MenuItem) => {
    const updated = await firebaseService.saveMenuItem(item);
    setMenuItems(updated);
  };

  const handleDeleteMenuItem = async (id: string) => {
    const updated = await firebaseService.deleteMenuItem(id);
    setMenuItems(updated);
  };

  const handlePrint = (order: Order) => {
    setPrintingOrder(order);
    
    // Set filename for "Save as PDF"
    const originalTitle = document.title;
    document.title = `WAQAS_POS_BILL_${order.billNumber}`;
    document.body.classList.add('is-printing-receipt');

    // Small delay to ensure the DOM is updated with the Receipt before opening print dialog
    setTimeout(() => {
      window.print();
      document.body.classList.remove('is-printing-receipt');
      document.title = originalTitle;
      setPrintingOrder(null);
    }, 500);
  };

  const handleSelectTable = (tbl: string) => {
    setSelectedTable(tbl);
    setActiveTab('pos');
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user) return <LoginPortal onLogin={handleLogin} lang={lang} />;

  const isUrdu = lang === 'ur';

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <div className="w-20 lg:w-64 bg-slate-900 flex flex-col no-print">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-blue-500/20">W</div>
          <span className="hidden lg:block font-black text-white tracking-tighter uppercase">WAQAS POS</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'pos', icon: '🛒', label: 'pos' },
            { id: 'tables', icon: '🪑', label: 'Tables' },
            { id: 'dashboard', icon: '📊', label: 'dashboard' },
            { id: 'reports', icon: '📈', label: 'reports' },
            { id: 'menu', icon: '📋', label: 'menu', roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] },
            { id: 'staff', icon: '👥', label: 'staff', roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] },
          ].filter(tab => !tab.roles || tab.roles.includes(user.role)).map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'pos') setSelectedTable(null);
              }}
              className={`w-full flex items-center gap-4 p-3 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'text-slate-500 hover:bg-white/5'}`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className={`hidden lg:block font-bold text-sm uppercase tracking-widest ${isUrdu ? 'font-urdu' : ''}`}>
                {tab.id === 'tables' ? (isUrdu ? 'ٹیبلز' : 'Tables') : getTranslation(lang, tab.label as any)}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="w-full flex items-center gap-4 p-3 rounded-2xl text-slate-500 hover:bg-white/5 transition-all"
          >
            <span className="text-xl">🌐</span>
            <span className="hidden lg:block font-bold text-sm uppercase tracking-widest">{lang === 'en' ? 'Urdu' : 'English'}</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 p-3 rounded-2xl text-red-400 hover:bg-red-500/10 transition-all"
          >
            <span className="text-xl">🚪</span>
            <span className={`hidden lg:block font-bold text-sm uppercase tracking-widest ${isUrdu ? 'font-urdu' : ''}`}>{getTranslation(lang, 'logout')}</span>
          </button>
        </div>
      </div>

      <main className="flex-1 h-full overflow-hidden relative">
        <div className="h-full overflow-y-auto no-print bg-slate-50">
          {activeTab === 'pos' && (
            <POS 
              lang={lang} 
              onOrderComplete={handleOrderComplete} 
              onOrderUpdate={handleOrderUpdate}
              userName={user.displayName} 
              menuItems={menuItems}
              onPrint={handlePrint}
              initialTable={selectedTable}
            />
          )}
          {activeTab === 'tables' && (
            <TableManagement 
              orders={orders} 
              lang={lang} 
              onSelectTable={handleSelectTable} 
            />
          )}
          {activeTab === 'dashboard' && <Dashboard orders={orders} lang={lang} />}
          {activeTab === 'reports' && <Reports orders={orders} lang={lang} onPrintOrder={handlePrint} />}
          {activeTab === 'menu' && (
            <MenuManagement 
              items={menuItems} 
              lang={lang} 
              onSave={handleSaveMenuItem} 
              onDelete={handleDeleteMenuItem}
              currentUserName={user.displayName}
            />
          )}
          {activeTab === 'staff' && <StaffManagement lang={lang} />}
        </div>

        {/* Dedicated Print Overlay - Only rendered during order printing */}
        {printingOrder && (
          <div id="receipt-print-area" className="fixed inset-0 bg-white z-[1000] overflow-auto flex justify-center p-0 m-0">
            <Receipt order={printingOrder} lang={lang} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
