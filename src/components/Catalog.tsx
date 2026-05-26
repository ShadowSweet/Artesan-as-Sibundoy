import React, { useState, useMemo } from "react";
import { Product } from "../types";
import { PRODUCTS_DATA } from "../productsData";

interface CatalogProps {
  onSelectProduct: (product: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: Product) => void;
}

export default function Catalog({ onSelectProduct, favorites, onToggleFavorite, onAddToCart }: CatalogProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [subCategory, setSubCategory] = useState<string>("all");
  const [materialFilter, setMaterialFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Extract unique materials to filter dynamically
  const materials = useMemo(() => {
    const allMaterials = PRODUCTS_DATA.map((p) => {
      if (p.material.toLowerCase().includes("sauce")) return "Madera de Sauce";
      if (p.material.toLowerCase().includes("urbe")) return "Madera de Urbe";
      if (p.material.toLowerCase().includes("canto")) return "Madera de Canto";
      if (p.material.toLowerCase().includes("mostacilla")) return "Mostacilla Checa de Vidrio";
      if (p.material.toLowerCase().includes("pla")) return "PLA Biodegradable";
      return "Otros";
    });
    return Array.from(new Set(allMaterials));
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS_DATA.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            p.description.toLowerCase().includes(search.toLowerCase()) ||
                            p.artisan.toLowerCase().includes(search.toLowerCase());
      
      const matchesCategory = category === "all" || p.category === category;
      const matchesSubCategory = subCategory === "all" || p.subCategory === subCategory;
      
      let matchesMaterial = true;
      if (materialFilter !== "all") {
        const matLower = p.material.toLowerCase();
        if (materialFilter === "Madera de Sauce") matchesMaterial = matLower.includes("sauce");
        else if (materialFilter === "Madera de Urbe") matchesMaterial = matLower.includes("urbe");
        else if (materialFilter === "Madera de Canto") matchesMaterial = matLower.includes("canto");
        else if (materialFilter === "Mostacilla Checa de Vidrio") matchesMaterial = matLower.includes("mostacilla");
        else if (materialFilter === "PLA Biodegradable") matchesMaterial = matLower.includes("pla");
        else matchesMaterial = !matLower.includes("sauce") && !matLower.includes("urbe") && !matLower.includes("canto") && !matLower.includes("mostacilla") && !matLower.includes("pla");
      }

      return matchesSearch && matchesCategory && matchesSubCategory && matchesMaterial;
    });
  }, [search, category, subCategory, materialFilter]);

  const formatCOP = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="w-full">
      {/* Top Banner introducing the art of Sibundoy */}
      <div className="relative mb-8 rounded-2xl overflow-hidden bg-stone-900 border border-amber-900/40 text-stone-100 p-8 md:p-12 shadow-md">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:16px_16px] bg-repeat"></div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-semibold tracking-wider uppercase mb-4" id="badge-heritage">
            Putumayo Ancestral • Comercio Justo
          </span>
          <h1 className="text-3xl md:text-4xl font-sans font-bold tracking-tight text-white mb-3" id="catalog-title">
            Obras Sagradas del Valle de Sibundoy
          </h1>
          <p className="text-stone-300 text-sm md:text-base leading-relaxed mb-6 font-sans">
            Cada artesano Kamëntsá y Quillasinga plasma visiones en sus obras. Explora nuestras máscaras talladas en maderas curadas de sauce, o las piezas impresas en 3D e intervenidas a mano chaquira por chaquira con mostacilla checa de cristal.
          </p>
          <div className="flex flex-wrap gap-4 text-xs font-mono text-amber-500/90">
            <span className="bg-amber-950/40 border border-amber-900/30 px-3 py-1.5 rounded-lg">Certificado de Autenticidad</span>
            <span className="bg-amber-950/40 border border-amber-900/30 px-3 py-1.5 rounded-lg font-bold">Directo de Comunidad</span>
            <span className="bg-amber-950/40 border border-amber-900/30 px-3 py-1.5 rounded-lg text-emerald-400">Envíos Especiales</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-stone-100 rounded-xl p-4 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <input
              type="text"
              id="product-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar... "
              className="w-full px-4 py-2.5 rounded-lg border border-stone-200 text-stone-850 placeholder:text-stone-400 focus:outline-hidden focus:border-amber-700 text-sm font-sans"
            />
          </div>

          {/* Quick Category Buttons */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              id="filter-cat-all"
              onClick={() => setCategory("all")}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-150 whitespace-nowrap font-sans ${
                category === "all"
                  ? "bg-amber-800 text-white border-amber-800 shadow-xs"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
              }`}
            >
              Todo
            </button>
            <button
              id="filter-cat-wood"
              onClick={() => setCategory("woodcarving")}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-150 whitespace-nowrap font-sans ${
                category === "woodcarving"
                  ? "bg-amber-800 text-white border-amber-800 shadow-xs"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
              }`}
            >
              Tallado en Madera
            </button>
            <button
              id="filter-cat-bead"
              onClick={() => setCategory("3d_mostacilla")}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-150 whitespace-nowrap font-sans ${
                category === "3d_mostacilla"
                  ? "bg-amber-800 text-white border-amber-800 shadow-xs"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
              }`}
            >
              3D + Mostacilla
            </button>
          </div>

          {/* Sliders Trigger */}
          <button
            id="toggle-filters-btn"
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap font-sans transition-all ${
              showFilters || materialFilter !== "all" || subCategory !== "all"
                ? "bg-amber-50 text-amber-900 border-amber-200"
                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
            }`}
          >
            Filtros {materialFilter !== "all" || subCategory !== "all" ? "•" : ""}
          </button>
        </div>

        {/* Expandable Advanced Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 mt-4 border-t border-stone-100 animate-slide-down">
            {/* Subcategories */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-stone-600 tracking-wide font-sans">TIPO DE PIEZA</label>
              <select
                id="select-subcategory"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-stone-700 text-sm focus:outline-hidden focus:border-amber-700"
              >
                <option value="all">Todas las formas</option>
                <option value="mask">Máscaras Ceremoniales</option>
                <option value="animal">Animales de Poder</option>
                <option value="vessel">Vasijas y Centros de Mesa</option>
              </select>
            </div>

            {/* Clear All Filters Button */}
            <div className="flex items-end">
              <button
                id="clear-filters"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setSubCategory("all");
                  setMaterialFilter("all");
                }}
                className="w-full px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer"
              >
                Restablecer Búsqueda
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Catalog Grid */}
      <div className="text-stone-800 mb-4 flex items-center justify-between">
        <p className="text-xs font-mono uppercase tracking-widest text-stone-500 font-bold" id="results-count">
          {filteredProducts.length} {filteredProducts.length === 1 ? "Artesanía encontrada" : "Artesanías encontradas"}
        </p>
        {(category !== "all" || subCategory !== "all" || materialFilter !== "all" || search !== "") && (
          <span className="text-xs font-sans text-amber-800 font-bold">Filtros Activos</span>
        )}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
          <h3 className="text-lg font-sans font-bold text-stone-700 mb-1">Sin coincidencias</h3>
          <p className="text-stone-500 text-sm max-w-md mx-auto px-4 mb-4">
            No encontramos piezas que coincidan con estos filtros de búsqueda. Intenta borrando los filtros activos.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("all");
              setSubCategory("all");
              setMaterialFilter("all");
            }}
            className="px-4 py-2 bg-amber-800 text-white font-semibold text-xs rounded-lg shadow-sm hover:bg-amber-900 transition-all cursor-pointer"
          >
            Ver Catálogo Completo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => {
            const isFav = favorites.includes(p.id);
            return (
              <div
                key={p.id}
                id={`product-card-${p.id}`}
                className="group bg-white rounded-xl border border-stone-150 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col relative"
              >
                {/* Image layout */}
                <div className="relative aspect-square w-full bg-stone-50 overflow-hidden">
                  {p.isUnique && (
                    <span className="absolute left-3 top-3 z-10 bg-rose-600 text-white text-[10px] font-mono font-black uppercase tracking-widest py-1 px-2.5 rounded-sm shadow-xs">
                      Única Pieza
                    </span>
                  )}
                  {p.category === "3d_mostacilla" ? (
                    <span className="absolute right-3 top-3 z-10 bg-amber-500/95 text-stone-900 border border-amber-600/20 text-[10px] font-mono font-bold py-1 px-2.5 rounded-sm shadow-xs">
                      3D + Mostacilla
                    </span>
                  ) : (
                    <span className="absolute right-3 top-3 z-10 bg-emerald-700 text-stone-50 text-[10px] font-mono font-bold py-1 px-2.5 rounded-sm shadow-xs">
                      Madera Esculpida
                    </span>
                  )}

                  {/* Product Image */}
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-stone-100 text-stone-400 p-4">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-400">Pieza de Exhibición</span>
                      <span className="text-xs font-sans text-stone-550 text-center mt-1">Imagen reservada o no configurada</span>
                    </div>
                  )}

                  {/* Actions overlay without Lucide Icons */}
                  <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center gap-2 p-4 text-center">
                    <button
                      id={`btn-view-${p.id}`}
                      onClick={() => onSelectProduct(p)}
                      className="w-full max-w-[150px] py-2.5 bg-white text-stone-900 rounded-md font-sans font-bold text-xs hover:bg-stone-100 transition-all cursor-pointer shadow-xs uppercase tracking-wider"
                    >
                      Ver Oculto y Más
                    </button>
                    <button
                      id={`btn-cart-${p.id}`}
                      onClick={() => onAddToCart(p)}
                      className="w-full max-w-[150px] py-2.5 bg-amber-800 text-white rounded-md font-sans font-bold text-xs hover:bg-amber-950 transition-all cursor-pointer shadow-xs uppercase tracking-wider"
                    >
                      Añadir a Bolsa
                    </button>
                  </div>

                  {/* Text based save button */}
                  <button
                    id={`btn-fav-${p.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(p.id);
                    }}
                    className="absolute right-3 bottom-0.5 z-10 px-2 py-1 rounded bg-white/95 border border-stone-200 text-[10px] font-sans font-extrabold cursor-pointer text-stone-800 uppercase tracking-widest hover:bg-stone-100 shadow-xs"
                  >
                    {isFav ? "Guardado" : "Guardar"}
                  </button>
                </div>

                {/* Info and attributes */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Brand / Artisan */}
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-stone-450 text-[10px] uppercase font-mono tracking-wider font-bold block">
                        Por {p.artisan}
                      </span>
                      <div className="flex items-center bg-amber-50 px-1.5 py-0.5 rounded-sm">
                        <span className="text-amber-800 font-mono text-[10px] font-bold">★ {p.rating}</span>
                      </div>
                    </div>

                    {/* Product Name */}
                    <h3
                      id={`title-${p.id}`}
                      onClick={() => onSelectProduct(p)}
                      className="font-sans font-bold text-stone-900 text-base line-clamp-1 hover:text-amber-800 cursor-pointer tracking-tight"
                    >
                      {p.name}
                    </h3>

                    {/* Short Description */}
                    <p className="text-stone-550 text-xs mt-1.5 leading-relaxed font-sans line-clamp-2">
                      {p.description}
                    </p>

                    {/* Materials and details tags */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      <span className="text-[10px] font-sans font-semibold border border-stone-200 text-stone-600 py-0.5 px-2 rounded-md bg-stone-50">
                        Dim: {p.dimensions}
                      </span>
                      <span className="text-[10px] font-sans font-semibold border border-stone-200 text-stone-600 py-0.5 px-2 rounded-md bg-stone-50">
                        Peso: {p.weight}
                      </span>
                    </div>
                  </div>

                  {/* Price and footer action */}
                  <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-stone-400 text-[9px] block uppercase font-mono font-bold tracking-widest">Valor Sustentable</span>
                      <span className="text-stone-950 font-sans font-black text-lg" id={`price-${p.id}`}>
                        {formatCOP(p.price)}
                      </span>
                    </div>

                    <button
                      id={`btn-view-details-txt-${p.id}`}
                      onClick={() => onSelectProduct(p)}
                      className="text-xs font-bold font-sans text-amber-800 hover:text-amber-900 hover:underline uppercase tracking-wider text-[10px] cursor-pointer"
                    >
                      Saber Más
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
