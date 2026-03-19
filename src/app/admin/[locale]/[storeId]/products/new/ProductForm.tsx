"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Trash2, Plus, Loader2, ChevronRight } from "lucide-react";
import { createInlineCategoryAction } from "./inline-actions";
import { ProductVariantsManager } from "./ProductVariantsManager";
import { useTranslations } from "next-intl";

export function ProductForm({
    storeId,
    locale,
    categories,
    productId,
    initialData,
    action,
    title,
}: {
    storeId: string;
    locale: string;
    categories: any[];
    productId?: string;
    initialData?: any;
    action: (formData: FormData) => void;
    title: string;
}) {
    const t = useTranslations('ProductForm');
    const LOCALES: { code: string; label: string }[] = [
        { code: 'en', label: t('locale_tab_en') },
        { code: 'ru', label: t('locale_tab_ru') },
        { code: 'hy', label: t('locale_tab_hy') },
    ];

    // Per-locale content state
    const [activeContentLocale, setActiveContentLocale] = useState(locale || 'en');
    const [translations, setTranslations] = useState<Record<string, { name: string; description: string }>>(() => {
        const base = { name: initialData?.name || '', description: initialData?.description || '' };
        if (initialData?.allTranslations) {
            const result: Record<string, { name: string; description: string }> = {};
            for (const loc of ['en', 'ru', 'hy']) {
                const found = initialData.allTranslations.find((tr: any) => tr.locale === loc);
                result[loc] = { name: found?.name || '', description: found?.description || '' };
            }
            return result;
        }
        return { en: base, ru: { name: '', description: '' }, hy: { name: '', description: '' } };
    });

    const updateTranslation = (loc: string, field: 'name' | 'description', value: string) => {
        setTranslations(prev => ({ ...prev, [loc]: { ...prev[loc], [field]: value } }));
    };

    const [images, setImages] = useState<string[]>(initialData?.images || []);
    const [isUploading, setIsUploading] = useState(false);
    const [currentUnit, setCurrentUnit] = useState<string>(initialData?.unit || "PIECE");
    const [globalPrice, setGlobalPrice] = useState<string>(initialData?.price || "");
    const [computedStock, setComputedStock] = useState<number | null>(null);
    const [bulkRules, setBulkRules] = useState<any[]>(initialData?.bulkPricingRules || []);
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
                // Serialize all locale translations, applying EN fallback for empty locales
                const enName = translations['en']?.name || '';
                const enDesc = translations['en']?.description || '';
                const allTranslations = ['en', 'ru', 'hy'].map(loc => ({
                    locale: loc,
                    name: translations[loc]?.name?.trim() || enName,
                    description: translations[loc]?.description?.trim() || enDesc,
                }));
                formData.append("translationsRaw", JSON.stringify(allTranslations));
                // Keep single-locale fields for backward compat
                formData.append("name", enName);
                formData.append("description", enDesc);
                action(formData);
            }}
            className="flex-1 flex flex-col min-h-full"
        >
            <input type="hidden" name="storeId" value={storeId} />
            <input type="hidden" name="locale" value={locale} />
            {productId && <input type="hidden" name="productId" value={productId} />}

            {/* ═══ STICKY HEADER ═══ */}
            <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md w-full h-[73px] flex items-center shadow-none border-none">
                <div className="max-w-4xl mx-auto px-6 flex items-center gap-4 w-full">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 flex-1 min-w-0">
                        <Link href={productsPath} className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors shrink-0">{t('breadcrumb_products')}</Link>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-slate-900 dark:text-slate-100 font-medium truncate">{productId ? t('edit_product') : t('new_product')}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <label className="text-sm text-slate-500 dark:text-slate-400 shrink-0">{t('status_label')}</label>
                        <select
                            name="status"
                            defaultValue={initialData?.status || "DRAFT"}
                            className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        >
                            <option value="DRAFT">{t('status_draft')}</option>
                            <option value="ACTIVE">{t('status_active')}</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* ═══ BODY (single column, centred) ═══ */}
            <div className="flex flex-col gap-6 p-6 md:p-8 flex-1 max-w-4xl mx-auto w-full pb-20">
                <header className="mb-2">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h1>
                </header>
                {/* 1. General Info */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-semibold text-foreground mb-4">{t('section_general')}</h2>
                    <div className="space-y-4">
                        {/* Locale Content Tabs */}
                        <div>
                            <div className="flex items-center gap-0.5 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-lg mb-4 w-fit">
                                {LOCALES.map(loc => (
                                    <button
                                        key={loc.code}
                                        type="button"
                                        onClick={() => setActiveContentLocale(loc.code)}
                                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeContentLocale === loc.code
                                                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                            }`}
                                    >
                                        {loc.label}
                                        {loc.code !== 'en' && !translations[loc.code]?.name && (
                                            <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-amber-400" title="Empty — will use English fallback" />
                                        )}
                                    </button>
                                ))}
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">
                                        {t('field_name')} {activeContentLocale === 'en' && <span className="text-destructive">*</span>}
                                        {activeContentLocale !== 'en' && <span className="ml-2 text-xs text-slate-400 font-normal">(English used as fallback if empty)</span>}
                                    </label>
                                    <input
                                        type="text"
                                        required={activeContentLocale === 'en'}
                                        value={translations[activeContentLocale]?.name || ''}
                                        onChange={e => updateTranslation(activeContentLocale, 'name', e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors"
                                        placeholder={t('field_name_placeholder')}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">{t('field_description')}</label>
                                    <textarea
                                        rows={4}
                                        value={translations[activeContentLocale]?.description || ''}
                                        onChange={e => updateTranslation(activeContentLocale, 'description', e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-colors font-mono text-sm"
                                        placeholder={t('field_description_placeholder')}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* SKU & Barcode */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="sku" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">{t('field_sku')}</label>
                                <input type="text" id="sku" name="sku" defaultValue={initialData?.sku || ""}
                                    className="w-full font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder={t('field_sku_placeholder')} />
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('field_sku_hint')}</p>
                            </div>
                            <div>
                                <label htmlFor="barcode" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">{t('field_barcode')}</label>
                                <input type="text" id="barcode" name="barcode" defaultValue={initialData?.barcode || ""}
                                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder={t('field_barcode_placeholder')} />
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label htmlFor="categoryId" className="block text-sm font-medium text-foreground">{t('field_category')} <span className="text-destructive">*</span></label>
                                <button type="button" onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                                    className="text-xs text-primary hover:underline flex items-center gap-0.5">
                                    <Plus className="w-3 h-3" /> {t('field_create_category')}
                                </button>
                            </div>
                            {isCreatingCategory && (
                                <div className="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-md border border-slate-200 dark:border-slate-700 mb-2 flex flex-col gap-2">
                                    <label className="text-xs text-slate-500 dark:text-slate-400">{t('field_new_category_label')}</label>
                                    <div className="flex gap-2">
                                        <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)}
                                            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                            placeholder={t('field_new_category_placeholder')} autoFocus />
                                        <button type="button" onClick={handleCreateInlineCategory}
                                            disabled={isSavingCategory || !newCategoryName.trim()}
                                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1.5 rounded-md text-sm transition-colors disabled:opacity-50 flex items-center justify-center min-w-[52px]">
                                            {isSavingCategory ? <Loader2 className="w-4 h-4 animate-spin" /> : t('field_save_category')}
                                        </button>
                                    </div>
                                </div>
                            )}
                            <select id="categoryId" name="categoryId" required
                                value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                                <option value="" disabled>{t('field_category_placeholder')}</option>
                                {localCategories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.translations[0]?.name || cat.slug}</option>
                                ))}
                            </select>
                            {localCategories.length === 0 && (
                                <p className="mt-1 text-xs text-amber-500">{t('field_category_none')}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Product Media */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Product Media</h2>
                    {images.length > 0 && (
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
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
                    <div className={`flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${isUploading ? 'border-primary bg-primary/5' : 'border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-slate-800/10 hover:bg-slate-100 dark:hover:bg-slate-800/30'}`}>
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
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Pricing & Financials</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">
                                Sale Price ($) <span className="text-destructive">*</span>
                            </label>
                            <input
                                type="number" id="price" name="price" step="0.01" required
                                value={globalPrice}
                                onChange={(e) => setGlobalPrice(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                placeholder="99.99"
                            />
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Auto-fills all variant prices</p>
                        </div>
                        <div>
                            <label htmlFor="costPrice" className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Cost Price ($)</label>
                            <input type="number" id="costPrice" name="costPrice" step="0.01"
                                defaultValue={initialData?.costPrice || ""}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                placeholder="45.00" />
                        </div>
                        <div>
                            <label htmlFor="taxClass" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">Tax Class</label>
                            <select id="taxClass" name="taxClass" defaultValue={initialData?.taxClass || "STANDARD"}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                                <option value="STANDARD">Standard Rate</option>
                                <option value="REDUCED">Reduced Rate</option>
                                <option value="ZERO">Zero-Rated</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="discountPrice" className="block text-sm font-medium text-amber-500 mb-1.5">Discount Price ($)</label>
                            <input type="number" id="discountPrice" name="discountPrice" step="0.01"
                                defaultValue={initialData?.discountPrice || ""}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-amber-500/30 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                placeholder="79.99" />
                        </div>
                        <div>
                            <label htmlFor="promoStartDate" className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Promo Start</label>
                            <input type="datetime-local" id="promoStartDate" name="promoStartDate"
                                defaultValue={initialData?.promoStartDate ? new Date(initialData.promoStartDate).toISOString().slice(0, 16) : ""}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                        </div>
                        <div>
                            <label htmlFor="promoEndDate" className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Promo End</label>
                            <input type="datetime-local" id="promoEndDate" name="promoEndDate"
                                defaultValue={initialData?.promoEndDate ? new Date(initialData.promoEndDate).toISOString().slice(0, 16) : ""}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                        </div>
                    </div>
                </div>

                {/* 4. Bulk Pricing */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Bulk Pricing Rules</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Wholesale discounts based on minimum quantity.</p>
                        </div>
                        <button type="button" onClick={addBulkRule}
                            className="flex items-center gap-1 text-sm bg-secondary hover:bg-secondary/80 text-foreground py-1.5 px-3 rounded-md transition-colors">
                            <Plus className="w-4 h-4" /> Add Rule
                        </button>
                    </div>
                    {bulkRules.length === 0 ? (
                        <div className="text-center py-5 bg-slate-50 dark:bg-slate-800/10 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 text-sm">
                            No bulk pricing rules defined.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {bulkRules.map((rule, index) => (
                                <div key={index} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-slate-50 dark:bg-slate-800/20 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                                    <div className="flex-1 min-w-[110px]">
                                        <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Min Qty</label>
                                        <input type="number" value={rule.minQuantity}
                                            onChange={(e) => updateBulkRule(index, 'minQuantity', parseInt(e.target.value))}
                                            className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                                    </div>
                                    <div className="flex-1 min-w-[110px]">
                                        <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Price/Unit ($)</label>
                                        <input type="number" step="0.01" value={rule.price}
                                            onChange={(e) => updateBulkRule(index, 'price', parseFloat(e.target.value))}
                                            className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                                    </div>
                                    <div className="flex-1 min-w-[140px]">
                                        <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Label (Optional)</label>
                                        <input type="text" placeholder="e.g. Value Bundle" value={rule.label}
                                            onChange={(e) => updateBulkRule(index, 'label', e.target.value)}
                                            className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-1.5 px-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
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
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 dark:border-t-white/5 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Inventory</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                            <label htmlFor="unit" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">Measurement Unit</label>
                            <select id="unit" name="unit" required value={currentUnit} onChange={(e) => setCurrentUnit(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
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
                            <label htmlFor="stockQuantity" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">
                                Total Stock
                                {computedStock !== null && (
                                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 font-normal">(sum of variants)</span>
                                )}
                            </label>
                            {computedStock !== null ? (
                                <div className="w-full bg-slate-100 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-md py-2.5 px-3 text-slate-900 dark:text-slate-100 text-sm font-medium">
                                    {computedStock} units
                                    <input type="hidden" name="stockQuantity" value={computedStock} />
                                </div>
                            ) : (
                                <input type="number" id="stockQuantity" name="stockQuantity"
                                    defaultValue={initialData?.stockQuantity || "0"}
                                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                            )}
                        </div>
                        <div>
                            <label htmlFor="lowStockThreshold" className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">Low Stock Alert Threshold</label>
                            <input type="number" id="lowStockThreshold" name="lowStockThreshold"
                                defaultValue={initialData?.lowStockThreshold || "5"}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md py-2.5 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Alert when stock falls below this number</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ STICKY FOOTER ═══ */}
            <div className="sticky bottom-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md w-full mt-auto h-14 flex items-center shadow-[0_-4px_20px_0_rgba(0,0,0,0.03)] dark:shadow-none border-none">
                <div className="max-w-4xl mx-auto px-6 flex items-center justify-between gap-4 w-full">
                    <Link href={productsPath} className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                        Discard Changes
                    </Link>
                    <button type="submit"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 px-8 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] transition-all flex items-center gap-2">
                        Save Product
                    </button>
                </div>
            </div>
        </form>
    );
}
