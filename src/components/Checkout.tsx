import React, { useState } from "react";
import { Product, ShippingAddress, Order, TrackStatus, OrderLog } from "../types";

interface CheckoutProps {
  cart: { product: Product; quantity: number }[];
  addresses: ShippingAddress[];
  onAddAddressClick: () => void;
  onClearCart: () => void;
  onRemoveFromCart?: (productId: string) => void;
  onOrderCreated: (order: Order) => void;
  onChangeTab: (tab: "catalog" | "tracker" | "profile" | "chat" | "favorites") => void;
}

export default function Checkout({
  cart,
  addresses,
  onAddAddressClick,
  onClearCart,
  onRemoveFromCart,
  onOrderCreated,
  onChangeTab,
}: CheckoutProps) {
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ""
  );
  
  const [shippingMethod, setShippingMethod] = useState<
    "national_ground" | "national_air" | "international_standard" | "international_express"
  >("national_ground");
  
  const [paymentMethod, setPaymentMethod] = useState<"nequi" | "credit_card" | "pse" | "paypal" | "efecty">(
    "nequi"
  );
  
  // Form states for different payment methods
  const [phoneNequi, setPhoneNequi] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [bankPse, setBankPse] = useState("");
  const [emailPaypal, setEmailPaypal] = useState("");
  const [documentEfecty, setDocumentEfecty] = useState("");

  const [paymentStep, setPaymentStep] = useState<"cart" | "shipping" | "payment" | "success">("cart");
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Dynamic shipping calculation based on selection
  const shippingCosts = {
    national_ground: 15000,
    national_air: 28000,
    international_standard: 120000,
    international_express: 220000,
  };

  const currentShippingCost = shippingCosts[shippingMethod];
  const totalCost = subtotal + currentShippingCost;

  const currentAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const formatCOP = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0
    }).format(val);
  };

  const handleCreateOrder = () => {
    if (!currentAddress) {
      alert("Por favor configure o agregue una dirección de entrega antes de pagar.");
      return;
    }

    setIsProcessing(true);

    // Simulate payment transaction delays
    setTimeout(() => {
      const trackingCode = "SIB-" + Math.floor(100000 + Math.random() * 900000);
      const estDays = 
        shippingMethod === "national_ground" ? 3 :
        shippingMethod === "national_air" ? 1.5 :
        shippingMethod === "international_standard" ? 8 : 4;
      
      const estimatedDate = new Date();
      estimatedDate.setDate(estimatedDate.getDate() + Math.ceil(estDays));

      const logs: OrderLog[] = [
        {
          status: "received",
          date: new Date().toLocaleDateString("es-CO"),
          time: new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "numeric", hour12: true }),
          location: "Sibundoy, Putumayo - Taller Central de Asociación",
          description: "La orden ha sido recibida de manera segura. Las familias de artesanos están preparando el embalaje de algodón y verificando la madera.",
        }
      ];

      const newOrder: Order = {
        id: "ORD-" + Math.floor(10000 + Math.random() * 90000),
        date: new Date().toLocaleDateString("es-CO"),
        items: [...cart],
        shippingAddress: currentAddress,
        shippingMethod,
        shippingCost: currentShippingCost,
        totalCost,
        paymentMethod,
        trackingCode,
        trackingLogs: logs,
        currentStatus: "received",
        estimatedDeliveryDate: estimatedDate.toLocaleDateString("es-CO"),
      };

      onOrderCreated(newOrder);
      setLastCreatedOrder(newOrder);
      onClearCart();
      setIsProcessing(false);
      setPaymentStep("success");
    }, 2200);
  };

  if (cart.length === 0 && paymentStep !== "success") {
    return (
      <div className="text-center py-16 bg-white border border-stone-150 rounded-2xl max-w-lg mx-auto p-8 shadow-xs font-sans">
        <h3 className="text-lg font-sans font-extrabold text-stone-850 mb-2">Tu canasto de compras está vacío</h3>
        <p className="text-stone-500 text-xs leading-relaxed mb-6">
          Aún no has agregado piezas talladas en madera ni obras únicas intervenidas con mostacilla. Explora el catálogo para agregar el misticismo del Putumayo a tu colección.
        </p>
        <button
          onClick={() => onChangeTab("catalog")}
          className="px-6 py-2.5 bg-amber-850 hover:bg-amber-900 text-white text-xs font-bold rounded-xl tracking-wider uppercase transition-all duration-150 cursor-pointer"
        >
          Explorar Catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-stone-50 rounded-2xl border border-stone-200 p-4 sm:p-6 font-sans text-stone-850" id="checkout-container">
      {/* Step Indicator */}
      <div className="flex justify-between items-center max-w-md mx-auto mb-8 border-b border-stone-200 pb-4">
        <button
          onClick={() => paymentStep !== "success" && setPaymentStep("cart")}
          disabled={paymentStep === "success"}
          className={`text-xs font-bold uppercase transition-all cursor-pointer ${
            paymentStep === "cart" ? "text-amber-800 border-b-2 border-amber-800 pb-1" : "text-stone-400 hover:text-stone-600"
          }`}
        >
          Carrito
        </button>
        <div className="text-stone-300 font-mono font-bold">{">"}</div>
        <button
          onClick={() => paymentStep !== "success" && setPaymentStep("shipping")}
          disabled={paymentStep === "success" || paymentStep === "cart"}
          className={`text-xs font-bold uppercase transition-all cursor-pointer ${
            paymentStep === "shipping" ? "text-amber-800 border-b-2 border-amber-800 pb-1" : "text-stone-400 hover:text-stone-600"
          }`}
        >
          Dirección y Envío
        </button>
        <div className="text-stone-300 font-mono font-bold">{">"}</div>
        <button
          disabled={true}
          className={`text-xs font-bold uppercase ${
            paymentStep === "payment" ? "text-amber-800 border-b-2 border-amber-800 pb-1" : "text-stone-400"
          }`}
        >
          Pasarela Segura
        </button>
      </div>

      {paymentStep === "cart" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="step-cart">
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-sm font-bold text-stone-700 uppercase tracking-widest font-mono">Mis Obras Seleccionadas</h3>
            {cart.map((item) => (
              <div key={item.product.id} className="flex gap-4 bg-white p-3 rounded-xl border border-stone-150">
                {item.product.image ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg bg-stone-50 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-20 h-20 flex flex-col items-center justify-center bg-stone-50 border border-stone-200 text-stone-400 rounded-lg shrink-0 text-center p-1">
                    <span className="text-[8px] font-mono uppercase font-bold text-stone-400">Exhibición</span>
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-sm font-bold text-stone-900 leading-tight">{item.product.name}</h4>
                      {onRemoveFromCart && (
                        <button
                          id={`remove-cart-item-${item.product.id}`}
                          onClick={() => onRemoveFromCart(item.product.id)}
                          className="text-[10px] text-rose-600 hover:text-rose-800 font-bold uppercase cursor-pointer shrink-0 transition-all"
                          title="Eliminar de la bolsa"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-amber-800 font-bold block mt-0.5">Por {item.product.artisan}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-stone-800">
                      {item.quantity} x {formatCOP(item.product.price)}
                    </span>
                    <span className="text-sm font-black text-stone-900">
                      {formatCOP(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-150 h-fit space-y-4">
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest font-mono">Resumen Provisional</h4>
            <div className="space-y-2 border-b border-stone-100 pb-3">
              <div className="flex justify-between text-xs text-stone-600">
                <span>Subtotal Tradicional</span>
                <span className="font-bold">{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500">
                <span>Incentivo Comercio Justo</span>
                <span className="font-semibold text-emerald-600">0%</span>
              </div>
            </div>
            <div className="flex justify-between text-sm text-stone-900 font-extrabold pb-2">
              <span>Total Estimado</span>
              <span className="text-amber-900 text-base">{formatCOP(subtotal)}</span>
            </div>
            <button
              id="goto-shipping-btn"
              onClick={() => setPaymentStep("shipping")}
              className="w-full py-3 bg-amber-850 hover:bg-amber-900 text-white font-bold text-xs tracking-wider uppercase rounded-xl shadow-xs transition-all duration-150 flex items-center justify-center cursor-pointer"
            >
              Configurar Envío
            </button>
          </div>
        </div>
      )}

      {paymentStep === "shipping" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="step-shipping">
          <div className="md:col-span-2 space-y-6">
            {/* Address selection */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-mono font-bold text-stone-700 uppercase tracking-widest">Dirección de Entrega</h3>
                <button
                  id="btn-add-address-checkout"
                  onClick={onAddAddressClick}
                  className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 cursor-pointer"
                >
                  + Registrar Nueva Dirección
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="bg-white border text-center p-6 rounded-xl border-dashed border-stone-300">
                  <p className="text-stone-650 text-xs mb-3">No tienes direcciones registradas para calcular las tarifas de envío.</p>
                  <button
                    onClick={onAddAddressClick}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-850 text-xs font-bold rounded-lg border border-stone-200 mx-auto cursor-pointer"
                  >
                    Registrar Primera Dirección
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((a) => (
                    <label
                      key={a.id}
                      className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                        selectedAddressId === a.id
                          ? "bg-amber-50/50 border-amber-500 text-stone-900"
                          : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingAddress"
                        value={a.id}
                        checked={selectedAddressId === a.id}
                        onChange={() => setSelectedAddressId(a.id)}
                        className="sr-only"
                      />
                      <div className="flex justify-between items-start mb-1 flex-wrap">
                        <span className="text-xs font-bold tracking-tight">{a.fullName}</span>
                        {a.isDefault && (
                          <span className="text-[9px] bg-stone-100 px-1 py-0.5 rounded text-stone-500 font-mono">Predeterminada</span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed text-stone-500 line-clamp-2">
                        {a.streetAddress}, {a.city}, {a.state}, {a.country}
                      </p>
                      <span className="text-[10px] font-mono block mt-1 text-stone-400">Celular: {a.phone}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Selection of Shipping Rates */}
            <div className="space-y-3">
              <h3 className="text-sm font-mono font-bold text-stone-700 uppercase tracking-widest">
                Método de Envío Nacional o Internacional
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  onClick={() => setShippingMethod("national_ground")}
                  className={`p-4 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                    shippingMethod === "national_ground"
                      ? "bg-amber-50/50 border-amber-600/60 ring-1 ring-amber-600/30"
                      : "bg-white border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-stone-500 block font-mono">Colombia Terrestre</span>
                    <span className="text-sm font-bold text-stone-900 mt-1 block">Envío Nacional Estándar</span>
                    <p className="text-[11px] text-stone-500 mt-1 leading-tight">Llega de 3 a 5 días hábiles a ciudades principales.</p>
                  </div>
                  <span className="text-sm font-mono font-black text-stone-900 mt-4">{formatCOP(shippingCosts.national_ground)}</span>
                </label>

                <label
                  onClick={() => setShippingMethod("national_air")}
                  className={`p-4 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                    shippingMethod === "national_air"
                      ? "bg-amber-50/50 border-amber-600/60 ring-1 ring-amber-600/30"
                      : "bg-white border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-stone-500 block font-mono">Colombia Express</span>
                    <span className="text-sm font-bold text-stone-900 mt-1 block">Envío Aéreo Rápido</span>
                    <p className="text-[11px] text-stone-500 mt-1 leading-tight">Llega de 1 a 2 días hábiles de forma prioritaria.</p>
                  </div>
                  <span className="text-sm font-mono font-black text-stone-900 mt-4">{formatCOP(shippingCosts.national_air)}</span>
                </label>

                <label
                  onClick={() => setShippingMethod("international_standard")}
                  className={`p-4 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                    shippingMethod === "international_standard"
                      ? "bg-amber-50/50 border-amber-600/60 ring-1 ring-amber-600/30"
                      : "bg-white border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-stone-500 block font-mono">Mundial Estándar</span>
                    <span className="text-sm font-bold text-stone-900 mt-1 block">Envíos Internacionales</span>
                    <p className="text-[11px] text-stone-500 mt-1 leading-tight">Entre 7 y 10 días hábiles con trámites integrados.</p>
                  </div>
                  <span className="text-sm font-mono font-black text-stone-900 mt-4">{formatCOP(shippingCosts.international_standard)}</span>
                </label>

                <label
                  onClick={() => setShippingMethod("international_express")}
                  className={`p-4 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                    shippingMethod === "international_express"
                      ? "bg-amber-50/50 border-amber-600/60 ring-1 ring-amber-600/30"
                      : "bg-white border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-stone-400 block font-mono">Mundial Express</span>
                    <span className="text-sm font-bold text-stone-900 mt-1 block">Envío Express Seguro Global</span>
                    <p className="text-[11px] text-stone-400 mt-1 leading-tight">Entre 3 y 5 días hábiles con prioridad de vuelo aduanero.</p>
                  </div>
                  <span className="text-sm font-mono font-black text-stone-900 mt-4">{formatCOP(shippingCosts.international_express)}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Pricing calculations details */}
          <div className="bg-white p-5 rounded-2xl border border-stone-150 h-fit space-y-4">
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest font-mono">Detalles Consolidados</h4>
            <div className="space-y-2 border-b border-stone-100 pb-3 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Materiales de Sibundoy</span>
                <span className="font-bold">{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tarifa de Envío</span>
                <span className="font-bold">{formatCOP(currentShippingCost)}</span>
              </div>
              {currentAddress && (
                <div className="pt-2 text-[10px] text-stone-400 italic">
                  Destino: {currentAddress.city}, {currentAddress.country}
                </div>
              )}
            </div>
            <div className="flex justify-between text-sm text-stone-900 font-extrabold pb-2">
              <span>Monto Total Seguro</span>
              <span className="text-amber-950 text-base">{formatCOP(totalCost)}</span>
            </div>
            <button
              id="goto-payment-btn"
              onClick={() => setPaymentStep("payment")}
              className="w-full py-3 bg-amber-850 hover:bg-amber-900 text-white font-bold text-xs tracking-wider uppercase rounded-xl shadow-xs transition-all duration-150 flex items-center justify-center cursor-pointer"
            >
              Elegir Medio de Pago
            </button>
          </div>
        </div>
      )}

      {paymentStep === "payment" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="step-payment">
          {/* Multi-payment Gateway selection panel */}
          <div className="md:col-span-2 space-y-5">
            <h3 className="text-sm font-mono font-bold text-stone-700 uppercase tracking-widest mb-2">
              Pasarela Segura Multi-Método
            </h3>

            {/* Selection of available channels */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                id="pm-nequi"
                onClick={() => setPaymentMethod("nequi")}
                className={`py-3.5 px-3 border rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  paymentMethod === "nequi"
                    ? "bg-purple-50 border-purple-600 text-purple-900 ring-1 ring-purple-600/20"
                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <div className="text-xs font-black uppercase text-purple-900 font-mono">Nequi</div>
                <span className="text-[10px] font-bold mt-2">Nequi</span>
              </button>

              <button
                id="pm-card"
                onClick={() => setPaymentMethod("credit_card")}
                className={`py-3.5 px-3 border rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  paymentMethod === "credit_card"
                    ? "bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-600/20"
                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <div className="text-xs font-black uppercase text-blue-900 font-mono">Tarjeta</div>
                <span className="text-[10px] font-bold mt-2">Tarjeta</span>
              </button>

              <button
                id="pm-pse"
                onClick={() => setPaymentMethod("pse")}
                className={`py-3.5 px-3 border rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  paymentMethod === "pse"
                    ? "bg-amber-50 border-amber-600 text-amber-900 ring-1 ring-amber-600/20"
                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <div className="text-xs font-black uppercase text-amber-900 font-mono">PSE</div>
                <span className="text-[10px] font-bold mt-2">PSE</span>
              </button>

              <button
                id="pm-paypal"
                onClick={() => setPaymentMethod("paypal")}
                className={`py-3.5 px-3 border rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  paymentMethod === "paypal"
                    ? "bg-indigo-50 border-indigo-600 text-indigo-900 ring-1 ring-indigo-600/20"
                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <div className="text-xs font-black uppercase text-indigo-900 font-mono">PayPal</div>
                <span className="text-[10px] font-bold mt-2">PayPal</span>
              </button>

              <button
                id="pm-efecty"
                onClick={() => setPaymentMethod("efecty")}
                className={`py-3.5 px-3 border rounded-xl flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  paymentMethod === "efecty"
                    ? "bg-green-50 border-green-600 text-green-900 ring-1 ring-green-600/20"
                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <div className="text-xs font-black uppercase text-green-900 font-mono">Efecty</div>
                <span className="text-[10px] font-bold mt-2">Efecty</span>
              </button>
            </div>

            {/* Dynamic payment form */}
            <div className="bg-white p-5 rounded-xl border border-stone-150 shadow-xs">
              {paymentMethod === "nequi" && (
                <div className="space-y-3.5 animate-fade-in">
                  <h4 className="text-xs font-mono font-extrabold text-stone-600 uppercase">Transferencia Segura Nequi</h4>
                  <div>
                    <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Celular Cuenta Nequi</label>
                    <input
                      type="text"
                      id="nequi-phone-input"
                      value={phoneNequi}
                      onChange={(e) => setPhoneNequi(e.target.value)}
                      placeholder="Ej: 3123456789"
                      className="w-full px-3.5 py-2 border rounded-lg text-sm font-semibold focus:outline-hidden focus:border-purple-600"
                    />
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Se enviará una notificación instantánea a tu aplicación celular Nequi. Una vez aprobada en tu teléfono, tu orden se despachará de inmediato.
                  </p>
                </div>
              )}

              {paymentMethod === "credit_card" && (
                <div className="space-y-3.5 animate-fade-in">
                  <h4 className="text-xs font-mono font-extrabold text-stone-600 uppercase">Tarjeta de Crédito Nacional / Internacional</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Nombre en la tarjeta</label>
                      <input
                        type="text"
                        id="card-holder-input"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Como aparece en el plástico"
                        className="w-full px-3.5 py-2 border rounded-lg text-sm text-stone-850 focus:outline-hidden focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Número de tarjeta</label>
                      <input
                        type="text"
                        id="card-number-input"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="XXXX XXXX XXXX XXXX"
                        className="w-full px-3.5 py-2 border rounded-lg text-sm text-stone-850 focus:outline-hidden focus:border-blue-600"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Expiración</label>
                        <input
                          type="text"
                          id="card-expiry-input"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/AA"
                          className="w-full px-3.5 py-2 border rounded-lg text-sm text-stone-850 text-center focus:outline-hidden focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-600 uppercase block mb-1">CVV / Código</label>
                        <input
                          type="password"
                          id="card-cvv-input"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                          maxLength={4}
                          className="w-full px-3.5 py-2 border rounded-lg text-sm text-stone-850 text-center focus:outline-hidden focus:border-blue-600"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "pse" && (
                <div className="space-y-3.5 animate-fade-in">
                  <h4 className="text-xs font-mono font-extrabold text-stone-600 uppercase">Débito Seguro desde Cuenta Bancaria (PSE)</h4>
                  <div>
                    <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Selecciona tu Entidad Financiera</label>
                    <select
                      id="pse-bank-select"
                      value={bankPse}
                      onChange={(e) => setBankPse(e.target.value)}
                      className="w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-hidden focus:border-amber-700"
                    >
                      <option value="">-- Elige tu Banco --</option>
                      <option value="bancolombia">Bancolombia</option>
                      <option value="davivienda">Davivienda</option>
                      <option value="banco_bogota">Banco de Bogotá</option>
                      <option value="banco_occidente">Banco de Occidente</option>
                      <option value="banco_popular">Banco Popular</option>
                      <option value="scotiabank">Scotiabank Colpatria</option>
                      <option value="lulo_bank">Lulo Bank</option>
                      <option value="banco_caja_social">Banco Caja Social</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Al proceder serás redirigido con total seguridad al portal oficial de PSE para confirmar tu pago electrónico.
                  </p>
                </div>
              )}

              {paymentMethod === "paypal" && (
                <div className="space-y-3.5 animate-fade-in">
                  <h4 className="text-xs font-mono font-extrabold text-stone-600 uppercase">PayPal Global Secure (USD / EUR)</h4>
                  <div>
                    <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Correo Cuenta PayPal</label>
                    <input
                      type="email"
                      id="paypal-email-input"
                      value={emailPaypal}
                      onChange={(e) => setEmailPaypal(e.target.value)}
                      placeholder="usuario@dominio.com"
                      className="w-full px-3.5 py-2 border rounded-lg text-sm text-stone-850 focus:outline-hidden focus:border-indigo-600"
                    />
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Ideal para transacciones de envíos internacionales. Permite débito de cuentas internacionales de manera inmediata.
                  </p>
                </div>
              )}

              {paymentMethod === "efecty" && (
                <div className="space-y-3.5 animate-fade-in">
                  <h4 className="text-xs font-mono font-extrabold text-stone-600 uppercase">Pago en Efectivo (Efecty)</h4>
                  <div>
                    <label className="text-xs font-bold text-stone-600 uppercase block mb-1">Documento de Identidad del Pagador</label>
                    <input
                      type="text"
                      id="efecty-doc-input"
                      value={documentEfecty}
                      onChange={(e) => setDocumentEfecty(e.target.value)}
                      placeholder="Ej: C.C. 1085444000"
                      className="w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-hidden focus:border-amber-700"
                    />
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Generaremos una factura con código PIN de convenio nacional. Tendrás 48 horas de reserva para pagar en tu punto Efecty más cercano.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Checkout column Summary */}
          <div className="bg-white p-5 rounded-2xl border border-stone-150 h-fit space-y-4 font-sans">
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest font-mono">Consolidado Final</h4>
            
            <div className="space-y-2 border-b border-stone-100 pb-3 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal Tradicional</span>
                <span className="font-bold">{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tarifa de Envío</span>
                <span className="font-bold">{formatCOP(currentShippingCost)}</span>
              </div>
              <div className="flex justify-between text-stone-600 pt-1 border-t border-stone-50">
                <span>Pasarela de Pago</span>
                <span className="uppercase font-bold tracking-wider text-[10px] text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded">
                  {paymentMethod}
                </span>
              </div>
            </div>

            <div className="flex justify-between text-sm text-stone-900 font-extrabold pb-1">
              <span>Total a Transferir</span>
              <span className="text-amber-950 text-base">{formatCOP(totalCost)}</span>
            </div>

            <button
              id="confirm-payment-btn"
              onClick={handleCreateOrder}
              disabled={isProcessing}
              className={`w-full py-3.5 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all duration-150 flex items-center justify-center cursor-pointer ${
                isProcessing ? "bg-stone-400" : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {isProcessing ? (
                "Garantizando Transacción..."
              ) : (
                "Completar Compra Segura"
              )}
            </button>
            <div className="flex items-center justify-center text-[10px] text-emerald-750 font-mono font-bold uppercase">
              Cifrado de pagos SSL activo
            </div>
          </div>
        </div>
      )}

      {paymentStep === "success" && lastCreatedOrder && (
        <div className="text-center py-12 px-4 space-y-6 animate-fade-in" id="step-success">
          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-stone-900">¡Pago Recibido Exitosamente!</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Hermano(a), tu contribución de <span className="font-bold text-stone-800">{formatCOP(lastCreatedOrder.totalCost)}</span> apoya directamente la herencia de Sibundoy. Hemos generado tu orden de manera segura.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-150 max-w-md mx-auto space-y-2 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-stone-450 font-bold uppercase font-mono tracking-wider">Código de Pedido:</span>
              <span className="font-bold font-mono text-stone-850 text-sm tracking-tight">{lastCreatedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-450 font-bold uppercase font-mono tracking-wider">Seguimiento en Vivo:</span>
              <span className="font-black font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded tracking-wide">
                {lastCreatedOrder.trackingCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-450 font-bold uppercase">Fecha Estimada de Llegada:</span>
              <span className="font-bold text-stone-800">{lastCreatedOrder.estimatedDeliveryDate}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto pt-4 font-sans">
            <button
              id="success-goto-tracker"
              onClick={() => onChangeTab("tracker")}
              className="px-5 py-3 bg-amber-850 hover:bg-amber-900 text-white text-xs font-bold tracking-wide uppercase rounded-xl flex-1 cursor-pointer transition-all shadow-sm"
            >
              Rastrear Pedido en Vivo
            </button>
            <button
              id="success-goto-catalog"
              onClick={() => {
                setPaymentStep("cart");
                onChangeTab("catalog");
              }}
              className="px-5 py-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-800 text-xs font-bold tracking-wide uppercase rounded-xl flex-1 cursor-pointer transition-all"
            >
              Seguir Comprando
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
