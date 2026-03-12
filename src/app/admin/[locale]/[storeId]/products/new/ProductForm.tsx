"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Trash2, Plus, Loader2, ChevronRight } from "lucide-react";
import { createInlineCategoryAction } from "./inline-actions";
import { ProductVariantsManager } from "./ProductVariantsManager";

export function ProductForm({
    storeId,
    locale,
    categories,
    productId,
    initialData,
    action,
}: {
    storeId: string;
    locale: string;
    categories: any[];
    productId?: string;
    initialData?: any;
    action: (formData: FormData) => void;
}) {
    // Core state
    const [images, setImages] = useState<string[]>(initialData?.images || []);
    const [isUploading, setIsUploading] = useState(false);
    const [currentUnit, setCurrentUnit] = useState<string>(initialData?.unit || "PIECE");
    const [globalPrice, setGlobalPrice] = useState<string>(initialData?.price || "");
    const [computedStock, setComputedStock] = useState<number | null>(null);

    // Bulk Pricing
    const [bulkRules, setBulkRules] = useState<any[]>(initialData?.bulkPricingRules || []);

    // Inline Category
    const [localCategories, setLocalCategories] = useState<any[]>(categories);
    const [selectedCategoryId, setSelectedCategoryId] = useState(initialData?.categoryId || "");
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [isSavingCategory, setIsSavingCategory] = useState(false);

    const handleTotalStockChange = useCallback((total: number) => {
        setComputedStock(total);
    }, []);

    const handleCreateInlineCategory = async () => {
        if (!newCategoryName.trim()) return;
        setIsSavingCategory(true);
        try {
            const newCat = await createInlineCategoryAction({ storeId, locale, name: newCategoryName.trim() });
            setLocalCategories(prev => [...prev, { id: newCat.id, slug: newCat.slug, translations: [{ locale, name: newCat.name }] }]);
            setSelectedCategoryId(newCat.id);
            setIsCreatingCategory(false);
            setNewCategoryName("");
        } catch (error) {
            console.error(error);
            alert("Failed to create category");
        } finally {
            setIsSavingCategory(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setIsUploading(true);
        const file = e.target.files[0];
        const fd = new FormData();
        fd.append("file", file);
        try {
            const res = await fetch("/api/upload", { method: "POST", body: fd });
            if (!res.ok) throw new Error("Upload failed");
            const data = await res.json();
            if (data.url) setImages(prev => [...prev, data.url]);
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Failed to upload image.");
        } finally {
            setIsUploading(false);
            e.target.value = '';
        }
    };

    const removeImage = (idx: number) => setImages(images.filter((_, i) => i !== idx));
    const addBulkRule = () => setBulkRules(prev => [...prev, { minQuantity: 0, price: 0, label: "" }]);
    const updateBulkRule = (i: number, field: string, value: string | number) => {
        setBulkRules(prev => { const r = [...prev]; r[i] = { ...r[i], [field]: value }; return r; });
    };
    const removeBulkRule = (i: number) => setBulkRules(prev => prev.filter((_, idx) => idx !== i));

    const productsPath = `/${locale}/admin/${storeId}/products`;

    return (
        <form
            action={(formData) => {
                formData.append("imagesRaw", JSON.stringify(images));
                formData.append("bulkRulesRaw", JSON.stringify(bulkRules));
                action(formData);
            }}
            className="min-h-screen flex flex-col"
        >
            {/* Hidden fields */}
            <input type="hidden" name="storeId" value={storeId} />
            <input type="hidden" name="locale" value={locale} />
            {productId && <input type="hidden" name="productId" value={productId} />}

            {/* ═══ STICKY HEADER ═══ */}
            <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-6 py-3 flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground flex-1 min-w-0">
                    <Link href={productsPath} className="hover:text-foreground transition-colors shrink-0">Products</Link>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-foreground font-medium truncate">{productId ? "Edit Product" : "Create New Product"}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <label className="text-sm text-muted-foreground shrink-0">Status</label>
                    <select
                        name="status"
                        defaultValue={initialData?.status || "DRAFT"}
                        className="bg-background border border-border rounded-md py-1.5 px-3 text-sm text-foreground focus:outline-none focus:border-primary"
                    >
                        <option value="DRAFT">Draft</option>
                        <option value="ACTIVE">Active</option>
                    </select>
                </div>
            </div>

            {/* ═══ BODY ═══ */}
            <div className="flex flex-col gap-6 p-6 flex-1 max-w-5xl mx-auto w-full">

                {/* ─── MAIN COLUMN (full width) ─── */}
                <div className="flex-1 min-w-0 space-y-6">

                    {/* 1. General Info */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-foreground mb-4">General Information</h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                                    Product Name <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text" id="name" name="name" required
                                    defaultValue={initialData?.name || ""}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                                    placeholder="e.g. Leather Sneakers"
                                />
                            </div>
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-foreground mb-1.5">Description</label>
                                <textarea
                                    id="description" name="description" rows={5}
                                    defaultValue={initialData?.description || ""}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary transition-colors font-mono text-sm"
                                    placeholder="<p>Detailed product description...</p>"
                                />
                            </div>
                            {/* SKU & Barcode */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="sku" className="block text-sm font-medium text-foreground mb-1.5">Base SKU / Product Code</label>
                                    <input type="text" id="sku" name="sku" defaultValue={initialData?.sku || ""}
                                        className="w-full font-mono text-sm bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary"
                                        placeholder="APP-ORG-001" />
                                    <p className="text-xs text-muted-foreground mt-1">Variant SKUs are generated from this</p>
                                </div>
                                <div>
                                    <label htmlFor="barcode" className="block text-sm font-medium text-foreground mb-1.5">Barcode (UPC, EAN)</label>
                                    <input type="text" id="barcode" name="barcode" defaultValue={initialData?.barcode || ""}
                                        className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-primary"
                                        placeholder="012345678905" />
                                </div>
                            </div>
                            {/* Category */}
                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label htmlFor="categoryId" className="block text-sm font-medium text-foreground">Category <span className="text-destructive">*</span></label>
                                    <button type="button" onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                                        className="text-xs text-primary hover:underline flex items-center gap-0.5">
                                        <Plus className="w-3 h-3" /> Create New
                                    </button>
                                </div>
                                {isCreatingCategory && (
                                    <div className="bg-muted/30 p-3 rounded-md border border-border mb-2 flex flex-col gap-2">
                                        <label className="text-xs text-muted-foreground">New Category Name</label>
                                        <div className="flex gap-2">
                                            <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)}
                                                className="flex-1 bg-background border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:border-primary"
                                                placeholder="e.g. Shoes" autoFocus />
                                            <button type="button" onClick={handleCreateInlineCategory}
                                                disabled={isSavingCategory || !newCategoryName.trim()}
                                                className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1.5 rounded-md text-sm transition-colors disabled:opacity-50 flex items-center justify-center min-w-[52px]">
                                                {isSavingCategory ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <select id="categoryId" name="categoryId" required
                                    value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-primary">
                                    <option value="" disabled>Select a category</option>
                                    {localCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.translations[0]?.name || cat.slug}</option>
                                    ))}
                                </select>
                                {localCategories.length === 0 && (
                                    <p className="mt-1 text-xs text-amber-500">No categories yet. Use "+ Create New" above.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 2. Product Media */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-foreground mb-4">Product Media</h2>
                        {images.length > 0 && (
                            <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-4">
                                {images.map((imgUrl, idx) => (
                                    <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-muted border border-border">
                                        <img src={imgUrl} alt={`Product ${idx}`} className="object-cover w-full h-full" />
                                        <button type="button" onClick={() => removeImage(idx)}
                                            className="absolute top-1.5 right-1.5 bg-destructive text-destructive-foreground rounded-full p-1 w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className={`flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${isUploading ? 'border-primary bg-primary/5' : 'border-border bg-muted/10 hover:bg-muted/30'}`}>
                            <div className="text-center space-y-2">
                                {isUploading ? (
                                    <Loader2 className="mx-auto h-8 w-8 text-primary animate-spin" />
                                ) : (
                                    <svg className="mx-auto h-10 w-10 text-muted-foreground" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                                <label htmlFor="file-upload" className={`cursor-pointer text-sm font-medium text-primary hover:text-primary/80 ${isUploading ? 'pointer-events-none' : ''}`}>
                                    <span>{isUploading ? 'Uploading...' : 'Click to upload image'}</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
                                </label>
                                <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                            </div>
                        </div>
                    </div>

                    {/* 3. Pricing & Financials */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-foreground mb-4">Pricing & Financials</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="price" className="block text-sm font-medium text-foreground mb-1.5">
                                    Sale Price ($) <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="number" id="price" name="price" step="0.01" required
                                    value={globalPrice}
                                    onChange={(e) => setGlobalPrice(e.target.value)}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary"
                                    placeholder="99.99"
                                />
                                <p className="text-xs text-muted-foreground mt-1">Auto-fills all variant prices below</p>
                            </div>
                            <div>
                                <label htmlFor="costPrice" className="block text-sm font-medium text-muted-foreground mb-1.5">Cost Price ($)</label>
                                <input
                                    type="number" id="costPrice" name="costPrice" step="0.01"
                                    defaultValue={initialData?.costPrice || ""}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-muted-foreground focus:outline-none focus:border-primary"
                                    placeholder="45.00"
                                />
                            </div>
                            <div>
                                <label htmlFor="discountPrice" className="block text-sm font-medium text-amber-500 mb-1.5">Discount Price ($)</label>
                                <input
                                    type="number" id="discountPrice" name="discountPrice" step="0.01"
                                    defaultValue={initialData?.discountPrice || ""}
                                    className="w-full bg-background border border-amber-500/30 rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-amber-500"
                                    placeholder="79.99"
                                />
                            </div>
                            <div>
                                <label htmlFor="taxClass" className="block text-sm font-medium text-foreground mb-1.5">Tax Class</label>
                                <select id="taxClass" name="taxClass" defaultValue={initialData?.taxClass || "STANDARD"}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary">
                                    <option value="STANDARD">Standard Rate</option>
                                    <option value="REDUCED">Reduced Rate</option>
                                    <option value="ZERO">Zero-Rated</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="promoStartDate" className="block text-xs font-medium text-muted-foreground mb-1">Promo Start</label>
                                <input type="datetime-local" id="promoStartDate" name="promoStartDate"
                                    defaultValue={initialData?.promoStartDate ? new Date(initialData.promoStartDate).toISOString().slice(0, 16) : ""}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary" />
                            </div>
                            <div>
                                <label htmlFor="promoEndDate" className="block text-xs font-medium text-muted-foreground mb-1">Promo End</label>
                                <input type="datetime-local" id="promoEndDate" name="promoEndDate"
                                    defaultValue={initialData?.promoEndDate ? new Date(initialData.promoEndDate).toISOString().slice(0, 16) : ""}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-foreground focus:outline-none focus:border-primary" />
                            </div>
                        </div>
                    </div>

                    {/* 4. Bulk Pricing */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-base font-semibold text-foreground">Bulk Pricing Rules</h2>
                                <p className="text-xs text-muted-foreground mt-0.5">Wholesale discounts based on minimum quantity.</p>
                            </div>
                            <button type="button" onClick={addBulkRule}
                                className="flex items-center gap-1 text-sm bg-secondary hover:bg-secondary/80 text-foreground py-1.5 px-3 rounded-md transition-colors">
                                <Plus className="w-4 h-4" /> Add Rule
                            </button>
                        </div>
                        {bulkRules.length === 0 ? (
                            <div className="text-center py-5 bg-muted/10 border border-dashed border-border rounded-lg text-muted-foreground text-sm">
                                No bulk pricing rules defined.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {bulkRules.map((rule, index) => (
                                    <div key={index} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-muted/20 p-3 rounded-lg border border-border">
                                        <div className="flex-1 min-w-[110px]">
                                            <label className="block text-xs text-muted-foreground mb-1">Min Qty</label>
                                            <input type="number" value={rule.minQuantity}
                                                onChange={(e) => updateBulkRule(index, 'minQuantity', parseInt(e.target.value))}
                                                className="w-full bg-background border border-border rounded-md py-1.5 px-2 text-sm focus:outline-none focus:border-primary" />
                                        </div>
                                        <div className="flex-1 min-w-[110px]">
                                            <label className="block text-xs text-muted-foreground mb-1">Price/Unit ($)</label>
                                            <input type="number" step="0.01" value={rule.price}
                                                onChange={(e) => updateBulkRule(index, 'price', parseFloat(e.target.value))}
                                                className="w-full bg-background border border-border rounded-md py-1.5 px-2 text-sm focus:outline-none focus:border-primary" />
                                        </div>
                                        <div className="flex-1 min-w-[140px]">
                                            <label className="block text-xs text-muted-foreground mb-1">Label (Optional)</label>
                                            <input type="text" placeholder="e.g. Value Bundle" value={rule.label}
                                                onChange={(e) => updateBulkRule(index, 'label', e.target.value)}
                                                className="w-full bg-background border border-border rounded-md py-1.5 px-2 text-sm focus:outline-none focus:border-primary" />
                                        </div>
                                        <div className="pt-5">
                                            <button type="button" onClick={() => removeBulkRule(index)}
                                                className="p-1.5 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 5. Product Architecture / Variants */}
                    <ProductVariantsManager
                        initialAttributes={initialData?.attributes || []}
                        initialVariants={initialData?.generatedVariants || []}
                        defaultPrice={globalPrice}
                        defaultSku={initialData?.sku || ""}
                        selectedUnit={currentUnit}
                        globalPrice={globalPrice}
                        onTotalStockChange={handleTotalStockChange}
                    />

                    {/* 6. Inventory */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-foreground mb-4">Inventory</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label htmlFor="unit" className="block text-sm font-medium text-foreground mb-1.5">Measurement Unit</label>
                                <select id="unit" name="unit" required value={currentUnit} onChange={(e) => setCurrentUnit(e.target.value)}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-primary">
                                    <optgroup label="Count / Pieces">
                                        <option value="PIECE">Piece (pcs)</option>
                                        <option value="SET">Set</option>
                                        <option value="PACK">Pack</option>
                                        <option value="CARTON">Carton</option>
                                    </optgroup>
                                    <optgroup label="Weight">
                                        <option value="GRAM">Gram (g)</option>
                                        <option value="KILOGRAM">Kilogram (kg)</option>
                                    </optgroup>
                                    <optgroup label="Length / Volume">
                                        <option value="METER">Meter (m)</option>
                                        <option value="MILLILITER">Milliliter (ml)</option>
                                        <option value="LITER">Liter (L)</option>
                                    </optgroup>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="stockQuantity" className="block text-sm font-medium text-foreground mb-1.5">
                                    Total Stock
                                    {computedStock !== null && (
                                        <span className="ml-2 text-xs text-muted-foreground font-normal">(sum of variants)</span>
                                    )}
                                </label>
                                {computedStock !== null ? (
                                    <div className="w-full bg-muted/30 border border-border rounded-md py-2.5 px-3 text-foreground text-sm font-medium">
                                        {computedStock} units
                                        <input type="hidden" name="stockQuantity" value={computedStock} />
                                    </div>
                                ) : (
                                    <input type="number" id="stockQuantity" name="stockQuantity"
                                        defaultValue={initialData?.stockQuantity || "0"}
                                        className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-primary" />
                                )}
                            </div>
                            <div>
                                <label htmlFor="lowStockThreshold" className="block text-sm font-medium text-foreground mb-1.5">Low Stock Alert Threshold</label>
                                <input type="number" id="lowStockThreshold" name="lowStockThreshold"
                                    defaultValue={initialData?.lowStockThreshold || "5"}
                                    className="w-full bg-background border border-border rounded-md py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-amber-500" />
                                <p className="text-xs text-muted-foreground mt-1">Alert when stock falls below this number</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ STICKY FOOTER ═══ */}
            <div className="sticky bottom-0 z-30 bg-background/95 backdrop-blur border-t border-border px-6 py-3 flex items-center justify-between gap-4">
                <Link href={productsPath} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Discard Changes
                </Link>
                <button type="submit"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 px-8 rounded-lg shadow-sm transition-colors flex items-center gap-2">
                    Save Product
                </button>
            </div>
        </form>
    );
}
