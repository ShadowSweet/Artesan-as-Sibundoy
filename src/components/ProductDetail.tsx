import React from "react";
import { Product } from "../types";

interface ProductDetailProps {
  product: Product;
  onClose: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onAskAIAboutProduct: (product: Product) => void;
}

export default function ProductDetail({
  product,
  onClose,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onAskAIAboutProduct,
}: ProductDetailProps) {
  const isFav = favorites.includes(product.id);

  const formatCOP = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-4" id="product-detail-modal">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-stone-200 overflow-hidden shadow-2xl flex flex-col md:flex-row relative animate-scale-up max-h-[90vh] md:max-h-[85vh] font-sans">
        {/* Close Button top trigger text-based */}
        <button
          id="close-detail-modal-btn"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 px-3 py-1.5 rounded-md bg-stone-950/70 text-white hover:bg-stone-950 font-sans font-bold text-[10px] tracking-wider uppercase cursor-pointer shadow-md"
        >
          Cerrar X
        </button>

        {/* Column 1: Large Product Image Asset */}
        <div className="w-full md:w-1/2 bg-stone-50 relative flex items-center justify-center overflow-hidden min-h-[300px] md:min-h-full">
          {product.isUnique && (
            <span className="absolute left-4 top-4 z-10 bg-rose-600 text-white text-[10px] font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded shadow-xs">
              Muestra Única Existente
            </span>
          )}
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-stone-100 text-stone-400 p-6 min-h-[300px]">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-stone-400">Arte Originario</span>
              <span className="text-sm font-sans text-stone-500 text-center mt-2">Imagen de exhibición reservada</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/75 to-transparent p-4 text-white">
            <p className="text-xs font-mono font-semibold text-amber-300 tracking-wide uppercase">Arte de Sibundoy Putumayo</p>
            <h4 className="text-sm font-sans font-bold mt-0.5">
              Comercio Justo con Artesanos Colombianos
            </h4>
          </div>
        </div>

        {/* Column 2: In-depth traditional details and spiritual meaning */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col justify-between" id="product-detail-scroll-area">
          <div>
            {/* Category / Material Badge */}
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase tracking-widest ${
                product.category === "3d_mostacilla" 
                  ? "bg-amber-100 text-amber-900 border border-amber-200" 
                  : "bg-emerald-100 text-emerald-900 border border-emerald-200"
              }`}>
                {product.category === "3d_mostacilla" ? "Imp. 3D + Mostacilla Checa" : "Tallado en Madera Rústica"}
              </span>
              <span className="text-stone-400 text-xs">★ {product.rating} (Reseñas locales)</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-sans font-black text-stone-900 tracking-tight leading-7" id="detail-product-title">
              {product.name}
            </h2>

            {/* Price */}
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-stone-850 font-sans font-black text-2xl" id="detail-product-price">
                {formatCOP(product.price)}
              </span>
              <span className="text-stone-400 text-xs font-semibold">Tasa Justa Colectiva</span>
            </div>

            {/* Divider */}
            <div className="h-px bg-stone-100 my-4" />

            {/* Spiritual Meaning Segment */}
            <div className="bg-amber-50/50 rounded-xl border border-amber-100 p-4 mb-4">
              <h4 className="text-amber-900 font-sans font-extrabold text-[10px] tracking-widest uppercase mb-1.5">
                Significado Espiritual
              </h4>
              <p className="text-stone-750 text-xs leading-relaxed font-sans italic">
                "{product.spritualMeaning}"
              </p>
            </div>

            {/* Long Backstory Description */}
            <div className="mb-4">
              <h5 className="text-stone-500 font-mono text-[10px] uppercase font-bold tracking-widest mb-1">Historia de la Obra</h5>
              <p className="text-stone-700 text-xs leading-relaxed font-sans">
                {product.longDescription}
              </p>
            </div>

            {/* Metrics and Specifications */}
            <div className="grid grid-cols-2 gap-3 mb-6 bg-stone-50 border border-stone-150 p-3.5 rounded-xl">
              <div className="flex flex-col gap-0.5">
                <span className="text-stone-400 text-[10px] font-bold uppercase font-sans tracking-wide">Artesano Creador</span>
                <span className="text-stone-800 text-xs font-bold font-sans">
                  {product.artisan}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-stone-400 text-[10px] font-bold uppercase font-sans tracking-wide">Núcleo Familiar</span>
                <span className="text-stone-800 text-xs font-sans italic">{product.familyGroup}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-stone-400 text-[10px] font-bold uppercase font-sans tracking-wide">Materiales</span>
                <span className="text-stone-800 text-xs font-bold font-sans line-clamp-1">{product.material}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-stone-400 text-[10px] font-bold uppercase font-sans tracking-wide">Medidas y Peso</span>
                <span className="text-stone-800 text-xs font-mono">{product.dimensions} • {product.weight}</span>
              </div>
            </div>
          </div>

          {/* Action Footer triggers */}
          <div className="mt-4 pt-4 border-t border-stone-100 flex flex-col gap-2.5">
            {/* Direct AI Consultation button */}
            <button
              id={`detail-ask-ai-btn-${product.id}`}
              onClick={() => {
                onAskAIAboutProduct(product);
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-purple-950 text-purple-200 border border-purple-900/40 font-semibold text-xs tracking-wider uppercase hover:bg-purple-900 cursor-pointer shadow-xs transition-all duration-150"
            >
              Consultar con el Asesor sobre esta obra
            </button>

            <div className="flex gap-2.5">
              {/* Add to Card and Go Checkout */}
              <button
                id={`detail-add-cart-btn-${product.id}`}
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-800 text-white font-bold text-xs tracking-wider uppercase hover:bg-amber-900 cursor-pointer shadow-md transition-all duration-150"
              >
                Comprar pieza de Sibundoy
              </button>

              {/* Favorites toggle text-based key trigger */}
              <button
                id={`detail-toggle-fav-${product.id}`}
                onClick={() => onToggleFavorite(product.id)}
                className={`px-4 rounded-xl border font-sans font-bold text-xs cursor-pointer transition-all flex items-center justify-center uppercase tracking-widest ${
                  isFav 
                    ? "bg-rose-50 border-rose-200 text-rose-700 font-extrabold" 
                    : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                }`}
                title={isFav ? "Quitar de Favoritos" : "Guardar en Favoritos"}
              >
                {isFav ? "Quitar de favoritos" : "Guardar"}
              </button>
            </div>
            
            <span className="text-[10px] text-center text-stone-400 font-sans">
              Apoyas directamente al comercio local. Envíos nacionales en 3 días e internacionales en 8 días hábiles.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
