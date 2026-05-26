import React, { useState } from "react";
import { User } from "lucide-react";
import { Product, FavoriteItem, ShippingAddress, Order, TrackStatus, OrderLog } from "./types";
import { PRODUCTS_DATA } from "./productsData";
import Catalog from "./components/Catalog";
import ProductDetail from "./components/ProductDetail";
import Checkout from "./components/Checkout";
import RealTimeTracker from "./components/RealTimeTracker";
import UserProfile from "./components/UserProfile";
import IntegratedChat from "./components/IntegratedChat";

export default function App() {
  // Navigation active tab State (including separated favorites tab)
  const [activeTab, setActiveTab ] = useState<"catalog" | "cart" | "tracker" | "profile" | "chat" | "favorites">("catalog");
  
  // App store States
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [favorites, setFavorites] = useState<string[]>(["bead-01"]); // Preload favorite
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [chatProductContext, setChatProductContext] = useState<Product | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [notificationTimeoutId, setNotificationTimeoutId] = useState<NodeJS.Timeout | null>(null);

  // Pre-load default address of the customer to make checkout calculation hassle-free
  const [addresses, setAddresses] = useState<ShippingAddress[]>([
    {
      id: "ADD-1085",
      fullName: "Angela Sofia Rodríguez",
      phone: "+57 314 263 7799",
      country: "Colombia",
      state: "Putumayo",
      city: "Sibundoy",
      streetAddress: "Avenida Las Américas, Sector Chagra Sagrada No. 4-45",
      zipCode: "862010",
      isDefault: true,
    }
  ]);

  // Start with no preloaded orders as requested by user
  const [orders, setOrders] = useState<Order[]>([]);

  // Actions handlers
  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx !== -1) {
        return prev.map((item, index) => {
          if (index === idx) {
            return { ...item, quantity: item.quantity + 1 };
          }
          return item;
        });
      } else {
        return [...prev, { product, quantity: 1 }];
      }
    });

    // Show floating notification
    setNotification(`¡"${product.name}" se ha añadido a la bolsa!`);

    // Reset/clear any active timeout to prevent conflicts
    if (notificationTimeoutId) {
      clearTimeout(notificationTimeoutId);
    }
    const timer = setTimeout(() => {
      setNotification(null);
      setNotificationTimeoutId(null);
    }, 3500);
    setNotificationTimeoutId(timer);
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderCreated = (newOrder: Order) => {
    setOrders((prev) => [...prev, newOrder]);
  };

  const handleAddAddress = (newAddr: ShippingAddress) => {
    setAddresses((prev) => {
      // If we designated this default or it is the first, unset others
      const update = prev.map((a) => newAddr.isDefault ? { ...a, isDefault: false } : a);
      return [...update, newAddr];
    });
  };

  const handleRemoveAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  // Live order tracker status advanced demo handler
  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) => {
      return prev.map((ord) => {
        if (ord.id !== orderId) return ord;

        const current = ord.currentStatus;
        let nextStatus: TrackStatus = current;
        let loc = "Sibundoy, Putumayo";
        let desc = "";

        if (current === "received") {
          nextStatus = "preparing";
          loc = "Taller Central de Artesanías - Putumayo";
          desc = "Los artesanos han finalizado la inspección de la veta del Sauce o las mostacillas del jaguar. Se inicia el embalaje orgánico.";
        } else if (current === "preparing") {
          nextStatus = "shipped_regional";
          loc = "Salida del Valle de Sibundoy";
          desc = "El paquete ha tomado el transporte terrestre prioritario de la vertiente andino-amazónica hacia el terminal logístico.";
        } else if (current === "shipped_regional") {
          nextStatus = "in_transit_national";
          loc = "Centro Logístico de Despacho Principal";
          desc = "Carga aérea consolidada en tránsito de distribución. Se pre-alertan los tránsitos y las aduanas respectivas.";
        } else if (current === "in_transit_national") {
          nextStatus = "in_customs";
          loc = "Inspección Fitosanitaria y de Aduanas";
          desc = "Control de maderas tratadas aprobado satisfactoriamente. Se calcula la entrega inmediata al portador internacional.";
        } else if (current === "in_customs") {
          nextStatus = "delivered";
          loc = ord.shippingAddress.city + ", " + ord.shippingAddress.country;
          desc = "Entregado satisfactoriamente. La obra de arte ya está en el domicilio para brindar armonía.";
        }

        if (nextStatus === current) return ord; // already delivered

        const newLog: OrderLog = {
          status: nextStatus,
          date: new Date().toLocaleDateString("es-CO"),
          time: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
          location: loc,
          description: desc,
        };

        return {
          ...ord,
          currentStatus: nextStatus,
          trackingLogs: [...ord.trackingLogs, newLog],
        };
      });
    });
  };

  // Seamless transition from details straight into consulting the elder
  const handleAskAIAboutProduct = (product: Product) => {
    setChatProductContext(product);
    setActiveTab("chat");
  };

  const handleSelectProductFromProfile = (p: Product) => {
    setSelectedProduct(p);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col text-stone-800 selection:bg-amber-800 selection:text-white" id="main-app-root">
      {/* Dynamic Header */}
      <header className="bg-stone-900 text-stone-100 sticky top-0 z-40 border-b border-amber-900/40 shadow-sm font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Brand Title without icons/emojis */}
            <div className="flex items-center gap-3">
              <div>
                <span className="text-xs uppercase font-mono font-bold tracking-widest text-amber-500 block leading-none">Valle de Sibundoy</span>
                <h1 className="text-lg font-sans font-black tracking-tight leading-none text-white mt-1">Artesanías Sibundoy</h1>
              </div>
            </div>

            {/* Support Number Hotline without icons */}
            <div className="hidden lg:flex items-center gap-2 text-xs font-sans text-stone-300">
              <span>Garantía de Origen: <strong className="text-amber-400">+57 314 263 7799</strong></span>
            </div>

            {/* Shopping status and security assurance */}
            <div className="flex items-center gap-4">
              {/* Circular User Profile Button */}
              <button
                id="header-profile-trigger"
                onClick={() => setActiveTab("profile")}
                className="w-10 h-10 rounded-full bg-stone-800 hover:bg-stone-700 text-amber-400 flex items-center justify-center transition-all cursor-pointer border border-stone-700 whitespace-nowrap shadow-xs"
                title="Mi Perfil"
              >
                <User className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs bar - Fully responsive without any icons/emojis */}
        <div className="bg-stone-950 border-t border-stone-800">
          <div className="max-w-7xl mx-auto px-2 sm:px-6">
            <nav className="flex items-center justify-center sm:justify-start gap-1 sm:gap-4 overflow-x-auto py-1 scrollbar-none">
              <button
                id="nav-tab-catalog"
                onClick={() => setActiveTab("catalog")}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-extrabold tracking-wide cursor-pointer transition-all uppercase whitespace-nowrap ${
                  activeTab === "catalog"
                    ? "bg-amber-800/20 text-amber-400 border border-amber-800/30"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Galería y Catálogo
              </button>

              <button
                id="nav-tab-cart"
                onClick={() => setActiveTab("cart")}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-extrabold tracking-wide cursor-pointer transition-all uppercase whitespace-nowrap ${
                  activeTab === "cart"
                    ? "bg-amber-800/20 text-amber-400 border border-amber-800/30"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Bolsa y Pagos {totalCartCount > 0 ? `(${totalCartCount})` : ""}
              </button>

              <button
                id="nav-tab-tracker"
                onClick={() => setActiveTab("tracker")}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-extrabold tracking-wide cursor-pointer transition-all uppercase whitespace-nowrap ${
                  activeTab === "tracker"
                    ? "bg-amber-800/20 text-amber-400 border border-amber-800/30"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Rastrear en Vivo
              </button>

              <button
                id="nav-tab-chat"
                onClick={() => setActiveTab("chat")}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-extrabold tracking-wide cursor-pointer transition-all uppercase whitespace-nowrap ${
                  activeTab === "chat"
                    ? "bg-amber-800/20 text-amber-400 border border-amber-800/30"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Asesor
              </button>

              <button
                id="nav-tab-favorites"
                onClick={() => setActiveTab("favorites")}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-extrabold tracking-wide cursor-pointer transition-all uppercase whitespace-nowrap ${
                  activeTab === "favorites"
                    ? "bg-amber-800/20 text-amber-400 border border-amber-800/30"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Mis Guardados
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Render Active Views */}
        {activeTab === "catalog" && (
          <Catalog
            onSelectProduct={(p) => setSelectedProduct(p)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
          />
        )}

        {activeTab === "cart" && (
          <Checkout
            cart={cart}
            addresses={addresses}
            onAddAddressClick={() => setActiveTab("profile")}
            onClearCart={handleClearCart}
            onRemoveFromCart={handleRemoveFromCart}
            onOrderCreated={handleOrderCreated}
            onChangeTab={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === "tracker" && (
          <RealTimeTracker
            orders={orders}
            onAdvanceStatus={handleAdvanceOrderStatus}
          />
        )}

        {activeTab === "chat" && (
          <IntegratedChat
            initialProductContext={chatProductContext}
            onClearProductContext={() => setChatProductContext(null)}
            favorites={favorites}
            onSelectProductById={(id) => {
              const p = PRODUCTS_DATA.find((item) => item.id === id);
              if (p) setSelectedProduct(p);
            }}
          />
        )}

        {activeTab === "profile" && (
          <UserProfile
            favorites={favorites}
            addresses={addresses}
            onToggleFavorite={handleToggleFavorite}
            onAddAddress={handleAddAddress}
            onRemoveAddress={handleRemoveAddress}
            onSelectProduct={handleSelectProductFromProfile}
            onAddToCart={handleAddToCart}
            showOnlyProfileAndAddresses={true}
          />
        )}

        {activeTab === "favorites" && (
          <UserProfile
            favorites={favorites}
            addresses={addresses}
            onToggleFavorite={handleToggleFavorite}
            onAddAddress={handleAddAddress}
            onRemoveAddress={handleRemoveAddress}
            onSelectProduct={handleSelectProductFromProfile}
            onAddToCart={handleAddToCart}
            showOnlyFavorites={true}
          />
        )}
      </main>

      {/* Product Detail Modal window */}
      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onAddToCart={handleAddToCart}
          onAskAIAboutProduct={handleAskAIAboutProduct}
        />
      )}

      {/* Cultural footer without emojis */}
      <footer className="bg-stone-900 border-t border-amber-900/30 py-8 text-stone-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div>
              <p className="font-sans font-bold text-stone-200">Asociación de Tejedores y Talladores del Putumayo</p>
              <p className="text-[10px]">Territorio Sagrado Quillasinga y Kamëntsá - Valle de Sibundoy, Colombia</p>
            </div>
          </div>
          <div className="text-center sm:text-right font-sans">
            <p className="text-[10px] text-stone-400">© 2026 Comercio Justo Garantizado. Envíos Nacionales e Internacionales.</p>
            <p className="text-[9px] text-amber-500 font-mono mt-1">Con el amparo de los mayores.</p>
          </div>
        </div>
      </footer>

      {/* Notificación flotante transitoria al agregar a la bolsa */}
      {notification && (
        <div 
          id="cart-notification-toast"
          className="fixed bottom-6 right-6 z-50 max-w-sm bg-stone-900 border border-amber-500/30 text-stone-100 p-4 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-fade-in-up md:right-8 md:bottom-8 transition-all duration-300"
        >
          <div className="flex-1">
            <p className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest leading-none mb-1">Bolsa Actualizada</p>
            <p className="text-xs font-sans text-stone-200">{notification}</p>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-[10px] uppercase font-bold text-stone-400 hover:text-white cursor-pointer px-1 shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
