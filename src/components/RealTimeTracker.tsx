import React, { useState, useEffect } from "react";
import { Order, OrderLog, TrackStatus } from "../types";

interface RealTimeTrackerProps {
  orders: Order[];
  onAdvanceStatus?: (orderId: string) => void; /* For live demo simulation */
}

export default function RealTimeTracker({ orders, onAdvanceStatus }: RealTimeTrackerProps) {
  const [searchCode, setSearchCode] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(orders[orders.length - 1] || null);

  // Sync selected order with latest updates or list changes
  useEffect(() => {
    if (orders.length > 0) {
      if (!selectedOrder) {
        setSelectedOrder(orders[orders.length - 1]);
      } else {
        const updated = orders.find((o) => o.id === selectedOrder.id);
        if (updated) {
          setSelectedOrder(updated);
        }
      }
    }
  }, [orders, selectedOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;

    const trimmed = searchCode.trim().toUpperCase();
    const found = orders.find(
      (o) => o.trackingCode.toUpperCase() === trimmed || o.id.toUpperCase() === trimmed
    );

    if (found) {
      setSelectedOrder(found);
    } else {
      alert(`No encontramos ninguna orden con código o guía: "${searchCode}". Prueba con el código de tu última compra de comercio justo.`);
    }
  };

  const steps: { label: string; key: TrackStatus; description: string; tag: string }[] = [
    {
      label: "Recibido",
      key: "received",
      description: "Las familias artesanas reciben la solicitud y preparan el empaque protector.",
      tag: "Valle de Sibundoy, Putumayo"
    },
    {
      label: "Preparación",
      key: "preparing",
      description: "Verificación de tallado, pulido con cera de abejas o retoque artesanal final.",
      tag: "Asociación Colectiva Sibundoy"
    },
    {
      label: "Salida Regional",
      key: "shipped_regional",
      description: "Traslado terrestre seguro desde la cabecera municipal de Sibundoy a Pasto o Mocoa.",
      tag: "Vertiente Andino-Amazónica"
    },
    {
      label: "Tránsito Nacional",
      key: "in_transit_national",
      description: "Despacho principal desde terminal de Bogotá o Cali hacia el destino principal.",
      tag: "Aeropuerto Logístico"
    },
    {
      label: "Aduana / Internacional",
      key: "in_customs",
      description: "Clasificación aduanera prioritaria e inspección fitosanitaria para maderas tratadas.",
      tag: "Centro Aduanero / DHL Express"
    },
    {
      label: "Entregado",
      key: "delivered",
      description: "La obra llega al domicilio, lista para bendecir el espacio de reposo.",
      tag: "Dirección del Comprador"
    }
  ];

  // Determine active step index to render stepper classes
  const getActiveStepIndex = (status: TrackStatus) => {
    const idx = steps.findIndex((s) => s.key === status);
    return idx !== -1 ? idx : 0;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-stone-850" id="realtime-tracker-view">
      {/* Top Search Action bar */}
      <div className="bg-white border border-stone-150 p-6 rounded-2xl shadow-xs font-sans">
        <h2 className="text-sm font-bold uppercase tracking-widest text-stone-500 mb-3" id="tracker-head-label">
          Seguimiento de Mi Pedido en Tiempo Real
        </h2>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              id="tracker-search-input"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Escribe el código de envío (Ej: SIB-123456 o ORD-12345)"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-850 placeholder:text-stone-400 focus:outline-hidden focus:border-amber-700 text-xs font-mono font-bold"
            />
          </div>
          <button
            type="submit"
            id="tracker-search-submit-btn"
            className="px-6 py-3 bg-amber-850 hover:bg-amber-900 text-white font-sans text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-xs"
          >
            Buscar Pedido
          </button>
        </form>
      </div>

      {/* Main Track Segment layout */}
      {!selectedOrder ? (
         <div className="bg-white border rounded-2xl p-12 text-center border-stone-150 shadow-xs max-w-lg mx-auto font-sans">
           <h3 className="text-base font-bold text-stone-850 mb-1">Sin Guías Activas Registradas</h3>
           <p className="text-stone-500 text-xs leading-relaxed mb-6">
             Para ver el rastreador en vivo, primero debes comprar una obra de Sibundoy en la pasarela o registrar direcciones de prueba.
           </p>
           <div className="bg-stone-50/50 p-4 rounded-xl text-left border border-stone-100 text-[11px] text-stone-550 leading-relaxed mb-4">
             <span className="font-bold text-stone-700 block mb-1">¿Cómo funciona el seguimiento en tiempo real?</span>
             Cuidamos cada pieza con rigor: desde la selección de la veta del sauce hasta la mostacilla pegada a mano en nuestros tallados 3D. El rastreador te informará sobre cada etapa logística del viaje desde Putumayo.
           </div>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
          {/* Stepper Steps and Interactive Tracking Details */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-stone-150 p-4 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-100 pb-4 gap-2">
              <div>
                <span className="text-stone-400 text-[10px] block font-mono font-bold tracking-widest uppercase">Garantía de Tránsito</span>
                <h3 className="text-lg font-sans font-black text-stone-900" id="current-order-tracking-title">
                  Guía de Envío: <span className="text-amber-800 font-mono font-black">{selectedOrder.trackingCode}</span>
                </h3>
              </div>
              <div className="flex flex-col sm:items-end text-xs">
                <span className="text-stone-550">Estimado al Destino:</span>
                <span className="font-bold text-stone-850">{selectedOrder.estimatedDeliveryDate}</span>
              </div>
            </div>

            {/* Simulated Live status trigger for developers/inspectors */}
            {onAdvanceStatus && selectedOrder.currentStatus !== "delivered" && (
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between">
                <div className="flex gap-2 items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-700 block animate-ping shrink-0"></span>
                  <p className="text-[11px] text-emerald-800 leading-tight">
                    <span className="font-bold">Simulador de Logística:</span> Puedes avanzar el transporte regional para observar el flujo nacional o internacional.
                  </p>
                </div>
                <button
                  onClick={() => onAdvanceStatus(selectedOrder.id)}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-[10px] uppercase font-bold tracking-wide rounded border border-emerald-800 flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ml-3"
                  id={`btn-sim-advance-${selectedOrder.id}`}
                >
                  Avanzar Envío
                </button>
              </div>
            )}

            {/* Live Vertical Stepper */}
            <div className="relative pl-6 space-y-6 font-sans">
              {/* Stepper axis line */}
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-stone-100"></div>

              {steps.map((st, index) => {
                const activeIndex = getActiveStepIndex(selectedOrder.currentStatus);
                const isCompleted = index < activeIndex;
                const isCurrent = index === activeIndex;

                return (
                  <div key={st.key} className="relative flex gap-4 items-start" id={`tracker-step-${st.key}`}>
                    {/* Circle bulb indicator */}
                    <div
                      className={`absolute -left-6 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                        isCompleted
                          ? "bg-emerald-650 border-emerald-650 shadow-xs"
                          : isCurrent
                          ? "bg-white border-amber-700 ring-2 ring-amber-700/20"
                          : "bg-white border-stone-200"
                      }`}
                    >
                      {isCompleted && (
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                      )}
                      {isCurrent && (
                        <span className="w-2 h-2 bg-amber-700 rounded-full animate-pulse"></span>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <h4
                          className={`text-sm font-bold ${
                            isCompleted ? "text-stone-400 font-normal line-through" : isCurrent ? "text-stone-900" : "text-stone-400"
                          }`}
                        >
                          {st.label}
                        </h4>
                        <span
                          className={`text-[9px] font-mono py-0.5 px-2 rounded-sm ${
                            isCompleted
                              ? "bg-stone-100 text-stone-500"
                              : isCurrent
                              ? "bg-amber-100 text-amber-900"
                              : "bg-stone-50 text-stone-300"
                          }`}
                        >
                          {st.tag}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-0.5 leading-relaxed ${
                          isCurrent ? "text-stone-600 font-medium" : "text-stone-400"
                        }`}
                      >
                        {st.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: Delivery info and tracking logs chronicle list */}
          <div className="space-y-4 font-sans text-stone-850">
            {/* Package details */}
            <div className="bg-white border border-stone-150 p-5 rounded-2xl shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest font-mono">Detalles de la Carga</h4>
              <div className="text-xs space-y-2 border-b border-stone-100 pb-3">
                <div className="flex justify-between">
                  <span className="text-stone-400">Piezas Adquiridas</span>
                  <span className="font-bold text-stone-800 text-right">
                    {selectedOrder.items.reduce((sum, i) => sum + i.quantity, 0)} artes (Sibundoy)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Medio de Pago</span>
                  <span className="font-bold uppercase font-mono tracking-wider text-stone-700">{selectedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Tránsito</span>
                  <span className="font-bold text-stone-850">
                    {selectedOrder.shippingMethod === "national_ground" && "Nacional Terrestre"}
                    {selectedOrder.shippingMethod === "national_air" && "Nacional Aéreo"}
                    {selectedOrder.shippingMethod === "international_standard" && "DHL / FedEx Express"}
                    {selectedOrder.shippingMethod === "international_express" && "Prioritario Mundial"}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-stone-450 text-[10px] block font-mono uppercase tracking-widest font-bold">Destino y Destinatario</span>
                <p className="text-xs font-bold text-stone-800 mt-1">{selectedOrder.shippingAddress.fullName}</p>
                <p className="text-xs text-stone-550 leading-tight">
                  {selectedOrder.shippingAddress.streetAddress}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}, {selectedOrder.shippingAddress.country}
                </p>
                <span className="text-[10px] text-stone-400 block mt-1">Celular: {selectedOrder.shippingAddress.phone}</span>
              </div>
            </div>

            {/* Mistic Craft Chronicle events */}
            <div className="bg-stone-900 border border-stone-800 p-5 rounded-2xl shadow-xs text-stone-100 space-y-4">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">Bitácora de la Pieza</h4>
              </div>
              
              <div className="space-y-3 max-h-[220px] overflow-y-auto scrollbar-none pr-1">
                {selectedOrder.trackingLogs.slice().reverse().map((lg, i) => (
                  <div key={i} className="border-l border-stone-700 pl-2.5 pb-2 last:pb-0">
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-500">
                      <span>{lg.date} {lg.time}</span>
                      <span className="text-stone-400 font-bold">{lg.location}</span>
                    </div>
                    <p className="text-[11px] text-stone-300 mt-0.5 leading-relaxed">
                      {lg.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="text-[10px] text-amber-500/80 leading-relaxed text-center italic border-t border-stone-800 pt-3">
                "Nuestros tallados respiran la sabiduría colombiana. Tu pieza viaja custodiada de manera segura."
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
