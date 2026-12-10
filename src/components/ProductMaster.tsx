import React, { useState } from 'react';
import { PackageSearch, Plus, Search, Edit2, Check, Barcode } from 'lucide-react';
import { ProductMasterItem } from '../types';

interface ProductMasterProps {
  products: ProductMasterItem[];
  onSaveProduct: (product: ProductMasterItem) => void;
  onSelectSku: (sku: string) => void;
}

export const ProductMaster: React.FC<ProductMasterProps> = ({
  products,
  onSaveProduct,
  onSelectSku,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingProduct, setEditingProduct] = useState<ProductMasterItem | null>(null);

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search);
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Centralized Product Master Catalog</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              {products.length} Active SKUs
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Global SKU definitions with barcode mappings, planogram expected coordinates, shelf capacity, and replenishment triggers.
          </p>
        </div>

        <button
          onClick={() =>
            setEditingProduct({
              sku: `SKU-${Date.now().toString().slice(-4)}`,
              name: '',
              brand: '',
              category: 'General',
              barcode: '000000000000',
              referenceImageUrl: '/src/assets/images/shelf_cctv_retail_1791945944333.jpg',
              shelfId: 'SHELF-A12-01',
              expectedTier: 1,
              expectedSlot: 1,
              shelfCapacity: 10,
              minQuantity: 3,
              reorderThreshold: 2,
              unitPrice: 4.99,
              leadTimeDays: 2,
              dailyConsumptionRate: 3.0,
              isActive: true,
            })
          }
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Product SKU</span>
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU, name, brand, barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 text-slate-200 text-xs rounded-lg pl-9 pr-3 py-2 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-2 outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">SKU / Barcode</th>
                <th className="py-3 px-4">Product Name & Brand</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Expected Shelf Position</th>
                <th className="py-3 px-3 text-right">Capacity</th>
                <th className="py-3 px-3 text-right">Min Qty</th>
                <th className="py-3 px-3 text-right">Price</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredProducts.map((p) => (
                <tr
                  key={p.sku}
                  className="hover:bg-slate-900/40 transition-colors cursor-pointer"
                  onClick={() => onSelectSku(p.sku)}
                >
                  <td className="py-3 px-4">
                    <span className="font-mono text-cyan-400 font-bold block">{p.sku}</span>
                    <span className="font-mono text-[11px] text-slate-500 flex items-center gap-1">
                      <Barcode className="w-3 h-3 text-slate-600" />
                      {p.barcode}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white max-w-sm truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-400">{p.brand}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{p.category}</td>
                  <td className="py-3 px-3">
                    <span className="text-slate-200 font-mono text-[11px]">
                      {p.shelfId} · T{p.expectedTier}:S{p.expectedSlot}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                    {p.shelfCapacity} units
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-amber-400 tabular-nums">
                    {p.minQuantity} units
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-200 tabular-nums">
                    ${p.unitPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setEditingProduct({ ...p })}
                      className="px-2.5 py-1 text-slate-400 hover:text-white bg-slate-900 border border-slate-700/80 rounded transition-colors"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {products.find((p) => p.sku === editingProduct.sku) ? 'Edit Product Master' : 'Add New Product'}
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">SKU Code</label>
                <input
                  type="text"
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Barcode (EAN-13/UPC)</label>
                <input
                  type="text"
                  value={editingProduct.barcode}
                  onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>

              <div className="col-span-2">
                <label className="text-slate-400 block mb-1">Product Title</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Brand</label>
                <input
                  type="text"
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Category</label>
                <input
                  type="text"
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Shelf Capacity</label>
                <input
                  type="number"
                  value={editingProduct.shelfCapacity}
                  onChange={(e) => setEditingProduct({ ...editingProduct, shelfCapacity: parseInt(e.target.value, 10) || 0 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Minimum Safety Stock</label>
                <input
                  type="number"
                  value={editingProduct.minQuantity}
                  onChange={(e) => setEditingProduct({ ...editingProduct, minQuantity: parseInt(e.target.value, 10) || 0 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onSaveProduct(editingProduct);
                  setEditingProduct(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg"
              >
                Save Product SKU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
