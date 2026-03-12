"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Settings2, Lock, Unlock } from "lucide-react";

export interface Attribute {
    name: string;
    values: string[];
}

export interface VariantData {
    id: string;
    options: Record<string, string>;
    sku: string;
    price: string;
    stock: string;
    priceLocked: boolean; // true = user manually overrode the global price
}

export function ProductVariantsManager({
    initialAttributes = [],
    initialVariants = [],
    defaultPrice = "",
    defaultSku = "",
    selectedUnit,
    globalPrice,
    onTotalStockChange,
}: {
    initialAttributes?: Attribute[];
    initialVariants?: VariantData[];
    defaultPrice?: string;
    defaultSku?: string;
    selectedUnit?: string;
    globalPrice?: string;
    onTotalStockChange?: (total: number) => void;
}) {
    const [attributes, setAttributes] = useState<Attribute[]>(initialAttributes);
    const [variants, setVariants] = useState<VariantData[]>(initialVariants);
    // Controlled raw string for each values input (so display normalizes with spaces)
    const [rawInputs, setRawInputs] = useState<string[]>(
        initialAttributes.map(a => a.values.join(', '))
    );

    // When global price changes, update all UNLOCKED variant rows
    useEffect(() => {
        if (globalPrice === undefined) return;
        setVariants(prev => prev.map(v =>
            v.priceLocked ? v : { ...v, price: globalPrice }
        ));
    }, [globalPrice]);

    // Emit total stock whenever variants change (only count non-negative)
    useEffect(() => {
        const total = variants.reduce((sum, v) => sum + Math.max(0, parseInt(v.stock) || 0), 0);
        onTotalStockChange?.(total);
    }, [variants, onTotalStockChange]);

    // Smart attribute name suggestion
    const addAttribute = () => {
        let suggestedName = "";
        const hasSize = attributes.some(a => a.name.toLowerCase() === "size");
        const hasColor = attributes.some(a => a.name.toLowerCase() === "color");
        const hasWeight = attributes.some(a => a.name.toLowerCase() === "weight");
        const hasVolume = attributes.some(a => a.name.toLowerCase() === "volume");

        if (selectedUnit && selectedUnit.includes("SIZE") && !hasSize) {
            suggestedName = "Size";
        } else if (selectedUnit === "KILOGRAM" || selectedUnit === "GRAM") {
            if (!hasWeight) suggestedName = "Weight";
        } else if (selectedUnit === "LITER" || selectedUnit === "MILLILITER") {
            if (!hasVolume) suggestedName = "Volume";
        } else {
            if (!hasSize) suggestedName = "Size";
            else if (!hasColor) suggestedName = "Color";
        }

        setAttributes(prev => [...prev, { name: suggestedName, values: [] }]);
        setRawInputs(prev => [...prev, ""]);
    };

    const updateAttributeName = (index: number, name: string) => {
        setAttributes(prev => { const a = [...prev]; a[index] = { ...a[index], name }; return a; });
    };

    const updateAttributeValues = (index: number, rawString: string) => {
        // Parse values
        const parsed = rawString.split(',').map(v => v.trim()).filter(Boolean);
        // Normalize display with spaces
        const normalized = parsed.join(', ');
        setRawInputs(prev => { const r = [...prev]; r[index] = normalized; return r; });
        setAttributes(prev => {
            const a = [...prev];
            a[index] = { ...a[index], values: parsed };
            return a;
        });
    };

    const removeAttribute = (index: number) => {
        setAttributes(prev => prev.filter((_, i) => i !== index));
        setRawInputs(prev => prev.filter((_, i) => i !== index));
    };

    // Cartesian product to generate all variant combinations
    const generateCombinations = useCallback((attrs: Attribute[]): Record<string, string>[] => {
        if (attrs.length === 0) return [];
        const [first, ...rest] = attrs;
        if (rest.length === 0) return first.values.map(val => ({ [first.name]: val }));
        const restCombos = generateCombinations(rest);
        return first.values.flatMap(val => restCombos.map(combo => ({ [first.name]: val, ...combo })));
    }, []);

    useEffect(() => {
        const validAttrs = attributes.filter(a => a.name.trim() && a.values.length > 0);
        if (validAttrs.length === 0) { setVariants([]); return; }

        const combinations = generateCombinations(validAttrs);

        setVariants(prev => {
            // Build a Map keyed by stable combo string to avoid duplicates
            const seen = new Map<string, VariantData>();

            combinations.forEach(combo => {
                // Stable ID: deterministic, same for same combo
                const stableId = Object.entries(combo).map(([k, v]) => `${k}::${v}`).join('||');
                if (seen.has(stableId)) return; // skip duplicate combos

                // Preserve user edits if this combo already existed
                const existing = prev.find(v => v.id === stableId);
                if (existing) { seen.set(stableId, existing); return; }

                const comboString = Object.values(combo).join('-').toUpperCase();
                const generatedSku = defaultSku ? `${defaultSku}-${comboString}` : comboString;

                seen.set(stableId, {
                    id: stableId,
                    options: combo,
                    sku: generatedSku,
                    price: globalPrice ?? defaultPrice,
                    stock: "0",
                    priceLocked: false,
                });
            });

            return Array.from(seen.values());
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attributes]);

    const updateVariantField = (id: string, field: keyof VariantData, value: string) => {
        setVariants(prev => prev.map(v => {
            if (v.id !== id) return v;
            if (field === 'price') {
                // If price is changed manually, lock it from global updates
                return { ...v, price: value, priceLocked: value !== (globalPrice ?? defaultPrice) };
            }
            return { ...v, [field]: value };
        }));
    };

    const togglePriceLock = (id: string) => {
        setVariants(prev => prev.map(v => {
            if (v.id !== id) return v;
            // Unlocking: restore to global price
            if (v.priceLocked) {
                return { ...v, price: globalPrice ?? defaultPrice, priceLocked: false };
            }
            return { ...v, priceLocked: true };
        }));
    };

    const applyPriceToAll = () => {
        const priceToApply = globalPrice ?? defaultPrice;
        setVariants(prev => prev.map(v => ({ ...v, price: priceToApply, priceLocked: false })));
    };

    return (
        <div className="space-y-6">
            <input type="hidden" name="attributesRaw" value={JSON.stringify(attributes)} />
            <input type="hidden" name="variantsRaw" value={JSON.stringify(variants)} />

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Settings2 className="w-5 h-5 text-primary" />
                            Product Architecture (Variants)
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Define options like Size or Color. Leave empty for a simple product.
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {attributes.map((attr, idx) => (
                        <div key={idx} className="flex flex-wrap md:flex-nowrap gap-3 items-start bg-slate-50 dark:bg-slate-800/30 p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                            <div className="flex-1 min-w-[180px]">
                                <label className="block text-xs font-medium text-slate-900 dark:text-slate-100 mb-1">Option Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="e.g. Size, Color"
                                    value={attr.name}
                                    onChange={(e) => updateAttributeName(idx, e.target.value)}
                                />
                            </div>
                            <div className="flex-[2] min-w-0">
                                <label className="block text-xs font-medium text-slate-900 dark:text-slate-100 mb-1">Values (comma separated)</label>
                                <input
                                    type="text"
                                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="e.g. 35, 36, 37 or Black, White"
                                    value={rawInputs[idx] ?? ''}
                                    onChange={(e) => setRawInputs(prev => { const r = [...prev]; r[idx] = e.target.value; return r; })}
                                    onBlur={(e) => updateAttributeValues(idx, e.target.value)}
                                />
                            </div>
                            <div className="pt-6">
                                <button type="button" onClick={() => removeAttribute(idx)}
                                    className="p-2 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}

                    <button type="button" onClick={addAttribute}
                        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-50 dark:bg-slate-800/20 hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 py-2.5 px-4 rounded-lg transition-colors w-full justify-center">
                        <Plus className="w-4 h-4" /> Add another option
                    </button>
                </div>

                {/* Generated Variants Table */}
                {variants.length > 0 && (
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Generated Combinations ({variants.length})
                            </h3>
                            <button type="button" onClick={applyPriceToAll}
                                className="text-xs text-primary hover:underline flex items-center gap-1">
                                Apply global price to all
                            </button>
                        </div>
                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                            <table className="w-full text-sm text-left align-middle">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                                        <th className="py-2.5 px-4 font-medium w-[35%]">Variant</th>
                                        <th className="py-2.5 px-4 font-medium w-[18%]">Price ($)</th>
                                        <th className="py-2.5 px-4 font-medium w-[15%]">Stock</th>
                                        <th className="py-2.5 px-4 font-medium">SKU</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                    {variants.map((v) => (
                                        <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                                            <td className="py-2.5 px-4">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {Object.entries(v.options).map(([k, val]) => (
                                                        <span key={k} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
                                                            {val}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="py-2 px-4">
                                                <div className="flex items-center gap-1">
                                                    <input
                                                        type="number" step="0.01"
                                                        value={v.price}
                                                        onChange={(e) => updateVariantField(v.id, 'price', e.target.value)}
                                                        className={`w-24 bg-white dark:bg-slate-950 border rounded-md py-1.5 px-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm transition-colors ${v.priceLocked ? 'border-amber-500/60 bg-amber-500/5' : 'border-slate-300 dark:border-slate-700'}`}
                                                    />
                                                    <button type="button" onClick={() => togglePriceLock(v.id)}
                                                        title={v.priceLocked ? "Locked (click to inherit global price)" : "Inheriting global price (click to lock)"}
                                                        className={`p-1 rounded transition-colors ${v.priceLocked ? 'text-amber-500 hover:bg-amber-500/10' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}>
                                                        {v.priceLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="py-2 px-4">
                                                <input type="number" value={v.stock} min="0"
                                                    onChange={(e) => {
                                                        const val = Math.max(0, parseInt(e.target.value) || 0).toString();
                                                        updateVariantField(v.id, 'stock', val);
                                                    }}
                                                    className="w-20 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
                                            </td>
                                            <td className="py-2 px-4">
                                                <input
                                                    type="text" value={v.sku}
                                                    onChange={(e) => updateVariantField(v.id, 'sku', e.target.value)}
                                                    className="w-full min-w-[140px] font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-xs" />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
