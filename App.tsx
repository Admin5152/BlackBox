
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, 
  Wrench, 
  LayoutDashboard, 
  User as UserIcon, 
  Search, 
  X, 
  Menu, 
  Plus, 
  Trash2, 
  ChevronRight,
  ArrowRight,
  Package,
  History,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { Product, User, CartItem, Category, RepairRequest, Order } from './types';
import { INITIAL_PRODUCTS, CATEGORIES, REPAIR_SERVICES } from './constants';
import { getDiagnosticHelp } from './services/geminiService';

// --- Sub-components (Internal to avoid complexity) ---

const Navbar = ({ 
  cartCount, 
  onNavigate, 
  user, 
  setUser, 
  onToggleCart 
}: { 
  cartCount: number, 
  onNavigate: (view: string) => void,
  user: User | null,
  setUser: (u: User | null) => void,
  onToggleCart: () => void
}) => (
  <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-8">
      <h1 
        onClick={() => onNavigate('home')} 
        className="text-xl font-bold tracking-tighter cursor-pointer flex items-center gap-2"
      >
        <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-black">B</div>
        BLACK BOX
      </h1>
      <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/60">
        <button onClick={() => onNavigate('store')} className="hover:text-white transition-colors">Store</button>
        <button onClick={() => onNavigate('repair')} className="hover:text-white transition-colors">Repairs</button>
        <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors">About</button>
      </div>
    </div>

    <div className="flex items-center gap-4">
      {user?.role === 'admin' && (
        <button 
          onClick={() => onNavigate('admin')} 
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          title="Admin Dashboard"
        >
          <LayoutDashboard size={20} />
        </button>
      )}
      <button onClick={onToggleCart} className="relative p-2 hover:bg-white/10 rounded-full transition-colors">
        <ShoppingBag size={20} />
        {cartCount > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-white text-black text-[10px] font-bold rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        )}
      </button>
      {user ? (
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('profile')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <UserIcon size={20} />
          </button>
          <button 
            onClick={() => setUser(null)} 
            className="text-xs border border-white/20 px-3 py-1 rounded hover:bg-white hover:text-black transition-all"
          >
            Logout
          </button>
        </div>
      ) : (
        <button 
          onClick={() => onNavigate('auth')} 
          className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-white/90 transition-all"
        >
          Sign In
        </button>
      )}
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-black border-t border-white/10 pt-20 pb-10 px-6">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1">
        <h2 className="text-2xl font-black tracking-tighter mb-4 italic">BLACK BOX</h2>
        <p className="text-white/40 text-sm leading-relaxed">
          The ultimate tech hub in Ghana. Selling the finest Apple gear and repairing what others can't.
        </p>
      </div>
      <div>
        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-white/40">Shop</h3>
        <ul className="space-y-2 text-sm">
          <li><a href="#" className="hover:text-white/60">iPhones</a></li>
          <li><a href="#" className="hover:text-white/60">MacBooks</a></li>
          <li><a href="#" className="hover:text-white/60">Accessories</a></li>
          <li><a href="#" className="hover:text-white/60">Consoles</a></li>
        </ul>
      </div>
      <div>
        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-white/40">Services</h3>
        <ul className="space-y-2 text-sm">
          <li><a href="#" className="hover:text-white/60">Repair Status</a></li>
          <li><a href="#" className="hover:text-white/60">Book Repair</a></li>
          <li><a href="#" className="hover:text-white/60">Wholesale</a></li>
          <li><a href="#" className="hover:text-white/60">Business Solutions</a></li>
        </ul>
      </div>
      <div>
        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-white/40">Contact</h3>
        <ul className="space-y-2 text-sm">
          <li><a href="#" className="hover:text-white/60">Accra Mall, Ghana</a></li>
          <li><a href="#" className="hover:text-white/60">+233 50 123 4567</a></li>
          <li><a href="#" className="hover:text-white/60">support@blackbox.gh</a></li>
        </ul>
      </div>
    </div>
    <div className="mt-20 border-t border-white/5 pt-8 text-center text-xs text-white/20">
      © 2024 Black Box Ltd. All rights reserved. Built with precision.
    </div>
  </footer>
);

export default function App() {
  const [view, setView] = useState('home');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [repairs, setRepairs] = useState<RepairRequest[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

  // Load persistence (simplified for demo)
  useEffect(() => {
    const savedCart = localStorage.getItem('bb_cart');
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem('bb_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(p => p.id !== id));
  };

  const cartTotal = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      (selectedCategory === 'All' || p.category === selectedCategory) &&
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, selectedCategory, searchQuery]);

  const handleCheckout = () => {
    if (!user) {
      setView('auth');
      setIsCartOpen(false);
      return;
    }
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      items: [...cart],
      total: cartTotal,
      status: 'Pending',
      date: new Date().toISOString()
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    setIsCartOpen(false);
    setView('profile');
    alert('Order placed successfully!');
  };

  const handleAdminAuth = () => {
    setUser({ id: 'admin-1', name: 'Admin', email: 'admin@blackbox.gh', role: 'admin' });
    setView('home');
  };

  const handleUserAuth = () => {
    setUser({ id: 'user-1', name: 'Kwame Mensah', email: 'kwame@ghana.com', role: 'user' });
    setView('home');
  };

  // --- View Components ---

  const HomeView = () => (
    <div className="space-y-20">
      <section className="relative h-[80vh] flex flex-col items-center justify-center overflow-hidden bg-black">
        <div className="absolute inset-0 z-0 opacity-40">
           <img src="https://picsum.photos/seed/techhero/1920/1080" className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/40 to-black"></div>
        </div>
        <div className="relative z-10 text-center space-y-6 px-6 max-w-4xl">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none animate-in fade-in slide-in-from-bottom-10 duration-1000">
            THE BOX IS <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">LIMITLESS.</span>
          </h1>
          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto font-light tracking-wide">
            Ghana's premium destination for elite technology. Buy, trade, and repair with absolute confidence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <button 
              onClick={() => setView('store')}
              className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-full hover:scale-105 transition-all flex items-center gap-2"
            >
              Shop Collection <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => setView('repair')}
              className="w-full sm:w-auto px-8 py-4 bg-transparent border border-white/20 hover:bg-white/10 rounded-full transition-all"
            >
              Book a Repair
            </button>
          </div>
        </div>
      </section>

      <section className="px-6 max-w-7xl mx-auto py-20">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-3xl font-bold tracking-tight">Featured Gear</h2>
          <button onClick={() => setView('store')} className="text-white/60 hover:text-white flex items-center gap-2 text-sm">
            View All <ChevronRight size={16}/>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.slice(0, 3).map(p => (
            <div key={p.id} className="group bg-white/5 border border-white/10 rounded-3xl overflow-hidden hover:border-white/30 transition-all">
              <div className="aspect-square relative overflow-hidden">
                <img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <span className="text-[10px] uppercase tracking-widest text-white/40 mb-2 block">{p.category}</span>
                <h3 className="text-xl font-semibold mb-2">{p.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-white/80 font-bold">GHS {p.price.toLocaleString()}</span>
                  <button 
                    onClick={() => addToCart(p)}
                    className="p-3 bg-white text-black rounded-full opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white text-black py-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/5 rounded-full text-xs font-bold uppercase tracking-widest">
              <Wrench size={14}/> Professional Repair
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-tight">
              YOUR DEVICE, <br/> BACK TO LIFE.
            </h2>
            <p className="text-black/60 text-lg leading-relaxed">
              Cracked screen? Battery drain? Hardware failure? Our certified engineers use genuine parts to restore your tech to factory standards. Most repairs completed in under 4 hours.
            </p>
            <ul className="space-y-4">
              {REPAIR_SERVICES.slice(0, 3).map(s => (
                <li key={s.name} className="flex items-center gap-4 text-sm font-semibold border-b border-black/10 pb-4">
                  <span className="text-xl">{s.icon}</span>
                  <div className="flex-1">
                    <p>{s.name}</p>
                    <p className="text-black/40 font-normal">{s.price}</p>
                  </div>
                  <ChevronRight size={16}/>
                </li>
              ))}
            </ul>
            <button 
              onClick={() => setView('repair')}
              className="mt-6 px-8 py-4 bg-black text-white font-bold rounded-full hover:shadow-2xl transition-all"
            >
              Start Repair Request
            </button>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl h-[600px]">
            <img src="https://picsum.photos/seed/repair-bench/800/1200" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>
    </div>
  );

  const StoreView = () => (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <h2 className="text-4xl font-bold tracking-tight">The Collection</h2>
        <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-4 py-2 rounded-full focus-within:border-white/30 transition-all w-full md:w-96">
          <Search size={18} className="text-white/40" />
          <input 
            type="text" 
            placeholder="Search products..." 
            className="bg-transparent border-none outline-none text-sm w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-8 no-scrollbar">
        <button 
          onClick={() => setSelectedCategory('All')}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${selectedCategory === 'All' ? 'bg-white text-black' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}
        >
          All Tech
        </button>
        {CATEGORIES.map(c => (
          <button 
            key={c}
            onClick={() => setSelectedCategory(c)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${selectedCategory === c ? 'bg-white text-black' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map(p => (
          <div key={p.id} className="group flex flex-col h-full">
            <div className="aspect-[4/5] bg-white/5 border border-white/10 rounded-2xl overflow-hidden mb-4 relative group-hover:border-white/20 transition-all">
              <img src={p.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <button 
                onClick={() => addToCart(p)}
                className="absolute bottom-4 right-4 p-4 bg-white text-black rounded-full shadow-xl translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300"
              >
                <Plus size={24} />
              </button>
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">{p.category}</p>
              <h3 className="text-lg font-medium leading-tight">{p.name}</h3>
              <p className="text-xl font-bold">GHS {p.price.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
      {filteredProducts.length === 0 && (
        <div className="py-20 text-center opacity-40">
          <p>No items found matching your search.</p>
        </div>
      )}
    </div>
  );

  const RepairView = () => {
    const [device, setDevice] = useState('');
    const [issue, setIssue] = useState('');
    const [loading, setLoading] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) { setView('auth'); return; }
      
      setLoading(true);
      const help = await getDiagnosticHelp(device, issue);
      setDiagnosis(help);
      
      const newRepair: RepairRequest = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        device,
        issue,
        status: 'Received',
        date: new Date().toLocaleDateString(),
        aiDiagnosis: help
      };
      
      setRepairs([newRepair, ...repairs]);
      setLoading(false);
      alert('Repair request submitted. Our team will contact you shortly.');
    };

    return (
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-5xl font-black tracking-tighter">TECHNICAL REPAIR</h2>
          <p className="text-white/60 text-lg">Submit details for a priority diagnostic and quote.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Device Model</label>
              <input 
                type="text" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-white/40 transition-all"
                placeholder="e.g. iPhone 14 Pro, MacBook Air M2"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Describe the Issue</label>
              <textarea 
                required
                rows={5}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-white/40 transition-all resize-none"
                placeholder="What seems to be the problem?"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
              />
            </div>
            <button 
              disabled={loading}
              className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-white/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Processing...' : (
                <><Cpu size={20} /> Request Diagnostic</>
              )}
            </button>
          </form>

          <div className="space-y-8">
            <div className="bg-white/5 border border-dashed border-white/20 p-8 rounded-3xl flex flex-col items-center justify-center text-center gap-4">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
                <Plus size={32} className="text-white/40" />
              </div>
              <p className="text-sm text-white/40 font-medium">Upload photos of the damage (Optional)</p>
            </div>
            
            {diagnosis && (
              <div className="bg-white text-black p-6 rounded-3xl space-y-3 animate-in fade-in slide-in-from-right-10">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tighter">
                  <div className="w-2 h-2 bg-black rounded-full animate-pulse" />
                  AI PRELIMINARY DIAGNOSIS
                </div>
                <p className="text-sm leading-relaxed italic">"{diagnosis}"</p>
                <p className="text-[10px] text-black/40 pt-2">*Standard shop diagnosis required for final pricing.</p>
              </div>
            )}

            {!diagnosis && (
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">Shop Perks</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Genuine Parts', icon: <CheckCircle2 size={16}/> },
                    { label: '4hr Express', icon: <CheckCircle2 size={16}/> },
                    { label: '90 Day Warranty', icon: <CheckCircle2 size={16}/> },
                    { label: 'Certified Techs', icon: <CheckCircle2 size={16}/> },
                  ].map(p => (
                    <div key={p.label} className="flex items-center gap-2 text-xs font-medium text-white/60">
                      {p.icon} {p.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ProfileView = () => (
    <div className="max-w-7xl mx-auto px-6 py-20 space-y-16">
      <div className="flex flex-col md:flex-row items-center gap-8 border-b border-white/10 pb-12">
        <div className="w-24 h-24 bg-white text-black text-3xl font-black rounded-full flex items-center justify-center">
          {user?.name.charAt(0)}
        </div>
        <div className="space-y-2 text-center md:text-left">
          <h2 className="text-4xl font-bold tracking-tight">{user?.name}</h2>
          <p className="text-white/40">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-xl font-bold">
            <Package size={24} /> Recent Orders
          </div>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-white/20 italic">No orders yet.</p>
            ) : orders.map(order => (
              <div key={order.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 mb-1">Order #{order.id}</p>
                  <p className="font-bold">GHS {order.total.toLocaleString()}</p>
                  <p className="text-xs text-white/40">{new Date(order.date).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-white text-black px-2 py-1 rounded">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2 text-xl font-bold">
            <Wrench size={24} /> Repair Requests
          </div>
          <div className="space-y-4">
            {repairs.length === 0 ? (
              <p className="text-white/20 italic">No repair requests found.</p>
            ) : repairs.map(req => (
              <div key={req.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-lg font-bold">{req.device}</p>
                    <p className="text-xs text-white/40">{req.date}</p>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-white text-black px-2 py-1 rounded">
                    {req.status}
                  </span>
                </div>
                <p className="text-sm text-white/60 mb-3">{req.issue}</p>
                {req.aiDiagnosis && (
                  <div className="text-xs bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="font-bold">Diagnosis:</span> {req.aiDiagnosis}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const AdminView = () => (
    <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-black tracking-tighter">ADMIN DASHBOARD</h2>
        <div className="flex gap-4">
          <button className="bg-white text-black text-sm font-bold px-6 py-2 rounded-full flex items-center gap-2">
            <Plus size={18} /> New Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
          <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Total Sales</p>
          <p className="text-4xl font-black">GHS 124.5k</p>
        </div>
        <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
          <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Active Repairs</p>
          <p className="text-4xl font-black">{repairs.length}</p>
        </div>
        <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
          <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Total Orders</p>
          <p className="text-4xl font-black">{orders.length}</p>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-bold">Manage Inventory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs font-bold text-white/40 uppercase tracking-widest">
                <th className="py-4 px-2">Product</th>
                <th className="py-4 px-2">Category</th>
                <th className="py-4 px-2">Price</th>
                <th className="py-4 px-2">Stock</th>
                <th className="py-4 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 px-2 font-medium">{p.name}</td>
                  <td className="py-4 px-2 text-white/60">{p.category}</td>
                  <td className="py-4 px-2">GHS {p.price.toLocaleString()}</td>
                  <td className="py-4 px-2">
                    <span className={p.stock < 5 ? 'text-red-500 font-bold' : 'text-green-500'}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <button className="text-white/40 hover:text-white mr-4"><History size={18}/></button>
                    <button className="text-white/40 hover:text-red-500"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const AuthView = () => (
    <div className="flex items-center justify-center min-h-[70vh] px-6">
      <div className="max-w-md w-full space-y-8 bg-white/5 p-10 border border-white/10 rounded-[2.5rem] shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-white text-black font-black flex items-center justify-center mx-auto mb-6">B</div>
          <h2 className="text-3xl font-bold">Welcome Back.</h2>
          <p className="text-white/40">Select account type for preview</p>
        </div>
        <div className="space-y-4 pt-4">
          <button 
            onClick={handleUserAuth}
            className="w-full bg-white text-black font-bold py-4 rounded-full flex items-center justify-center gap-3 hover:scale-[1.02] transition-all"
          >
            <UserIcon size={20} /> Login as Customer
          </button>
          <button 
            onClick={handleAdminAuth}
            className="w-full bg-transparent border border-white/20 font-bold py-4 rounded-full flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
          >
            <LayoutDashboard size={20} /> Login as Admin
          </button>
        </div>
        <div className="text-center text-xs text-white/20 pt-4">
          New to Black Box? <a href="#" className="underline">Create an account</a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col selection:bg-white selection:text-black">
      <Navbar 
        cartCount={cart.reduce((a, c) => a + c.quantity, 0)} 
        onNavigate={setView}
        user={user}
        setUser={setUser}
        onToggleCart={() => setIsCartOpen(!isCartOpen)}
      />
      
      <main className="flex-1 overflow-x-hidden">
        {view === 'home' && <HomeView />}
        {view === 'store' && <StoreView />}
        {view === 'repair' && <RepairView />}
        {view === 'profile' && <ProfileView />}
        {view === 'admin' && <AdminView />}
        {view === 'auth' && <AuthView />}
        {view === 'about' && (
          <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-8">
             <h2 className="text-6xl font-black tracking-tighter">BORN IN ACCRA. <br/> GLOBAL STANDARDS.</h2>
             <p className="text-xl text-white/60 leading-relaxed font-light">
               Black Box was founded with one mission: to bring professional-grade tech sales and diagnostics to Ghana. We believe in transparency, speed, and absolute quality.
             </p>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-12">
                <div><p className="text-4xl font-black mb-2">5k+</p><p className="text-xs text-white/40 uppercase tracking-widest font-bold">Repairs Done</p></div>
                <div><p className="text-4xl font-black mb-2">99%</p><p className="text-xs text-white/40 uppercase tracking-widest font-bold">Success Rate</p></div>
                <div><p className="text-4xl font-black mb-2">24/7</p><p className="text-xs text-white/40 uppercase tracking-widest font-bold">Expert Support</p></div>
             </div>
          </div>
        )}
      </main>

      <Footer />

      {/* Shopping Cart Sidebar */}
      <div 
        className={`fixed inset-0 z-[60] transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
        <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-black border-l border-white/10 shadow-2xl transition-transform duration-500 ease-out transform ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex flex-col h-full p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold tracking-tight">Your Cart</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 no-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <ShoppingBag size={64} strokeWidth={1}/>
                  <p className="text-lg">Your bag is empty.</p>
                  <button onClick={() => { setView('store'); setIsCartOpen(false); }} className="text-sm underline">Start Shopping</button>
                </div>
              ) : cart.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-24 h-24 bg-white/5 rounded-2xl overflow-hidden shrink-0">
                    <img src={item.image} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-semibold">{item.name}</h4>
                    <p className="text-xs text-white/40">{item.category}</p>
                    <div className="flex items-center justify-between pt-2">
                      <p className="font-bold">GHS {item.price.toLocaleString()}</p>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-white/40 hover:text-white transition-colors"
                        >
                          <Trash2 size={16}/>
                        </button>
                        <span className="text-sm font-bold">x {item.quantity}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="pt-8 space-y-4 border-t border-white/10">
                <div className="flex items-center justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>GHS {cartTotal.toLocaleString()}</span>
                </div>
                <p className="text-xs text-white/40 text-center pb-2">Includes standard taxes and assembly where applicable.</p>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-white text-black font-black py-4 rounded-full text-lg shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Checkout Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
