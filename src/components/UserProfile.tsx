import React, { useState } from "react";
import { Product, ShippingAddress } from "../types";
import { PRODUCTS_DATA } from "../productsData";

interface UserProfileProps {
  favorites: string[];
  addresses: ShippingAddress[];
  onToggleFavorite: (id: string) => void;
  onAddAddress: (address: ShippingAddress) => void;
  onRemoveAddress: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  showOnlyFavorites?: boolean;
  showOnlyProfileAndAddresses?: boolean;
}

export default function UserProfile({
  favorites,
  addresses,
  onToggleFavorite,
  onAddAddress,
  onRemoveAddress,
  onSelectProduct,
  onAddToCart,
  showOnlyFavorites = false,
  showOnlyProfileAndAddresses = false,
}: UserProfileProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Colombia");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [zipCode, setZipCode] = useState("");

  const favoriteProducts = PRODUCTS_DATA.filter((p) => favorites.includes(p.id));

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !state || !city || !streetAddress) {
      alert("Por favor rellene todos los campos obligatorios para el despacho.");
      return;
    }

    const newAddr: ShippingAddress = {
      id: "ADD-" + Math.floor(1000 + Math.random() * 9000),
      fullName,
      phone,
      country,
      state,
      city,
      streetAddress,
      zipCode: zipCode || "N/A",
      isDefault: addresses.length === 0,
    };

    onAddAddress(newAddr);
    
    // Clear form
    setFullName("");
    setPhone("");
    setCountry("Colombia");
    setState("");
    setCity("");
    setStreetAddress("");
    setZipCode("");
    setShowAddForm(false);
  };

  const formatCOP = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0
    }).format(val);
  };

  // If we only render favorites
  if (showOnlyFavorites) {
    return (
      <div className="max-w-4xl mx-auto bg-white border border-stone-150 p-4 sm:p-6 rounded-2xl shadow-xs space-y-4 font-sans" id="user-favorites-view">
        <h4 className="text-sm font-sans font-black uppercase tracking-wider text-stone-850">
          Mis Guardados ({favoriteProducts.length})
        </h4>

        {favoriteProducts.length === 0 ? (
          <p className="text-stone-500 text-xs italic">
            Aún no has guardado piezas en tus favoritos. Haz clic en el botón de favoritos de cualquier máscara o jaguar místico para agrupar tu selección.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {favoriteProducts.map((p) => (
              <div key={p.id} className="flex gap-3 bg-stone-50 p-2.5 rounded-xl border border-stone-150" id={`fav-item-${p.id}`}>
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-16 h-16 object-cover rounded-lg bg-white shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 flex flex-col items-center justify-center bg-stone-100 border border-stone-200 text-stone-400 rounded-lg shrink-0 text-center p-1">
                    <span className="text-[7px] font-mono uppercase font-bold text-stone-400 font-sans">Exhibición</span>
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h5
                      onClick={() => onSelectProduct(p)}
                      className="text-xs font-sans font-extrabold text-stone-900 hover:text-amber-800 cursor-pointer line-clamp-1"
                    >
                      {p.name}
                    </h5>
                    <span className="text-[9px] block text-stone-450 uppercase font-mono mt-0.5">Por {p.artisan}</span>
                    <span className="text-[11px] font-sans font-black text-stone-900 block mt-1">
                      {formatCOP(p.price)}
                    </span>
                  </div>

                  <div className="flex gap-2 items-center mt-2 justify-end">
                    <button
                      onClick={() => onAddToCart(p)}
                      className="p-1 px-2.5 bg-amber-800 text-white rounded text-[10px] font-sans font-bold hover:bg-amber-950 transition-all cursor-pointer shrink-0 uppercase tracking-widest text-[9px]"
                    >
                      Añadir
                    </button>
                    <button
                      onClick={() => onToggleFavorite(p.id)}
                      className="text-xs font-bold text-rose-500 hover:text-rose-600 font-sans cursor-pointer whitespace-nowrap uppercase tracking-wider text-[10px]"
                      title="Quitar"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Otherwise, default/profile mode (without favorites segment, as it has been split)
  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 font-sans" id="user-profile-view">
      {/* Column 1: Client Card Details & Avatar */}
      <div className="md:col-span-1 space-y-4">
        <div className="bg-white border border-stone-150 p-6 rounded-2xl shadow-xs text-center">
          <div className="w-16 h-16 bg-amber-800 text-white rounded-full flex items-center justify-center mx-auto text-3xl font-black shadow-inner mb-3.5">
            S
          </div>
          <h3 className="font-sans font-bold text-stone-950 text-base" id="profile-user-name">perfil</h3>
          <p className="text-stone-400 text-xs font-mono mb-4">Comprador Consciente • Sibundoy</p>
          
          <div className="bg-amber-50 rounded-xl p-3 text-left border border-amber-100/60 font-sans">
            <span className="text-[10px] uppercase font-mono tracking-widest text-amber-900 font-extrabold block mb-1">
              Huella Solidaria
            </span>
            <p className="text-[11px] leading-relaxed text-stone-700">
              Cada compra de madera tallada o mostacilla contribuye un 100% al sostenimiento y perpetuidad de familias de artesanos Kamëntsá del Valle de Sibundoy.
            </p>
          </div>
        </div>
      </div>

      {/* Column 2: Address Registries */}
      <div className="md:col-span-2 space-y-6">
        {/* Addresses Segment */}
        <div className="bg-white border border-stone-150 p-4 sm:p-6 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h4 className="text-sm font-sans font-black uppercase tracking-wider text-stone-850">
              Direcciones de Envío Registradas
            </h4>
            <button
              id="btn-toggle-address-form"
              onClick={() => setShowAddForm(!showAddForm)}
              className="text-xs font-bold font-sans text-amber-800 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
            >
              {showAddForm ? "Cancelar Registro" : "+ Agregar Dirección"}
            </button>
          </div>

          {/* Form to Register address */}
          {showAddForm && (
            <form onSubmit={handleAddNewAddress} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3.5" id="add-address-form">
              <h5 className="text-[11px] font-mono font-bold text-stone-500 uppercase">Nueva Dirección Nacional o Internacional</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Nombre Completo del Destinatario</label>
                  <input
                    type="text"
                    id="addr-fullname-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej: Laura Castro Jacanamijoy"
                    className="w-full px-3 py-2 border rounded-lg text-xs font-semibold focus:outline-hidden focus:border-amber-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Teléfono Móvil de Contacto</label>
                  <input
                    type="text"
                    id="addr-phone-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej: +57 321 000 0000"
                    className="w-full px-3 py-2 border rounded-lg text-xs font-semibold focus:outline-hidden focus:border-amber-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">País del Despacho</label>
                  <select
                    id="addr-country-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-hidden focus:border-amber-700"
                  >
                    <option value="Colombia">Colombia</option>
                    <option value="Estados Unidos">Estados Unidos</option>
                    <option value="España">España</option>
                    <option value="México">México</option>
                    <option value="Canadá">Canadá</option>
                    <option value="Alemania">Alemania</option>
                    <option value="Francia">Francia</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Estado / Departamento / Provincia</label>
                  <input
                    type="text"
                    id="addr-state-input"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Ej: Putumayo o Cundinamarca"
                    className="w-full px-3 py-2 border rounded-lg text-xs font-semibold focus:outline-hidden focus:border-amber-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Ciudad o Municipio</label>
                  <input
                    type="text"
                    id="addr-city-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ej: Sibundoy o Bogotá"
                    className="w-full px-3 py-2 border rounded-lg text-xs font-semibold focus:outline-hidden focus:border-amber-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Código Postal (Opcional)</label>
                  <input
                    type="text"
                    id="addr-zip-input"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Ej: 862010"
                    className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-hidden focus:border-amber-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">Dirección Exacta (Calle, Avenida, Casa, Apto)</label>
                  <input
                    type="text"
                    id="addr-street-input"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="Ej: Barrio San Francisco, Transversal 3 # 4-50"
                    className="w-full px-3 py-2 border rounded-lg text-xs font-semibold focus:outline-hidden focus:border-amber-700"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                id="addr-save-btn"
                className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] tracking-widest uppercase rounded-lg shadow-sm transition-all cursor-pointer"
              >
                Guardar Dirección de Destino
              </button>
            </form>
          )}

          {/* List existing Addresses */}
          {addresses.length === 0 ? (
            <p className="text-stone-500 text-xs italic">Aún no has registrado direcciones de envío. Agrega una para el cálculo logístico.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div key={addr.id} className="p-4 border rounded-xl border-stone-200 flex justify-between items-start bg-stone-50/40" id={`address-row-${addr.id}`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-stone-900">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="text-[8px] font-mono uppercase bg-emerald-50 text-emerald-800 border border-emerald-100 font-bold px-1.5 py-0.5 rounded">Predeterminada</span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 font-mono">
                      {addr.streetAddress}, {addr.city}, {addr.state}, <span className="font-bold text-stone-700">{addr.country}</span>
                    </p>
                    <div className="text-[10px] text-stone-400">Celular: {addr.phone} • Código postal: {addr.zipCode}</div>
                  </div>
                  <button
                    id={`btn-del-addr-${addr.id}`}
                    onClick={() => onRemoveAddress(addr.id)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 transition-all p-1 whitespace-nowrap uppercase tracking-wider text-[10px]"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
