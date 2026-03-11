"use client";

import { useState } from "react";
import Link from "next/link";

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
    const [images, setImages] = useState<string[]>(initialData?.images || []);
    const [isUploading, setIsUploading] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        setIsUploading(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) throw new Error("Upload failed");

            const data = await response.json();
            if (data.url) {
                setImages((prev) => [...prev, data.url]);
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Failed to upload image.");
        } finally {
            setIsUploading(false);
            // reset file input
            e.target.value = '';
        }
    };

    const removeImage = (indexToRemove: number) => {
        setImages(images.filter((_, index) => index !== indexToRemove));
    };

    return (
        <form action={(formData) => {
            // Append images to formData before submission
            formData.append("imagesRaw", JSON.stringify(images));
            action(formData);
        }} className="bg-card border border-border rounded-xl p-6 space-y-6">
            <input type="hidden" name="storeId" value={storeId} />
            <input type="hidden" name="locale" value={locale} />
            {productId && <input type="hidden" name="productId" value={productId} />}

            <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">Product Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    defaultValue={initialData?.name || ""}
                    className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                    placeholder="e.g. Vintage Leather Jacket"
                />
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">Description</label>
                <textarea
                    id="description"
                    name="description"
                    rows={4}
                    defaultValue={initialData?.description || ""}
                    className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                    placeholder="Product description..."
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="price" className="block text-sm font-medium text-foreground mb-2">Price ($)</label>
                    <input
                        type="number"
                        id="price"
                        name="price"
                        step="0.01"
                        required
                        defaultValue={initialData?.price || ""}
                        className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                        placeholder="99.99"
                    />
                </div>

                <div>
                    <label htmlFor="categoryId" className="block text-sm font-medium text-foreground mb-2">Category</label>
                    <select
                        id="categoryId"
                        name="categoryId"
                        required
                        defaultValue={initialData?.categoryId || ""}
                        className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                    >
                        <option value="" disabled>Select a category</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.translations[0]?.name || category.slug}
                            </option>
                        ))}
                    </select>
                    {categories.length === 0 && (
                        <p className="mt-1 text-xs text-amber-500">
                            No categories found. Please create a category first.
                        </p>
                    )}
                </div>
            </div>

            <div>
                <label htmlFor="unit" className="block text-sm font-medium text-foreground mb-2">Measurement Unit</label>
                <select
                    id="unit"
                    name="unit"
                    required
                    className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                    defaultValue={initialData?.unit || "PIECE"}
                >
                    <optgroup label="Count / Pieces">
                        <option value="PIECE">Piece (pcs)</option>
                        <option value="UNIT">Unit</option>
                        <option value="ITEM">Item</option>
                        <option value="PAIR">Pair</option>
                        <option value="SET">Set</option>
                        <option value="PACK">Pack</option>
                        <option value="BUNDLE">Bundle</option>
                        <option value="DOZEN">Dozen</option>
                        <option value="HALF_DOZEN">Half Dozen</option>
                        <option value="CARTON">Carton</option>
                    </optgroup>

                    <optgroup label="Weight">
                        <option value="MILLIGRAM">Milligram (mg)</option>
                        <option value="GRAM">Gram (g)</option>
                        <option value="KILOGRAM">Kilogram (kg)</option>
                        <option value="TON">Ton (t)</option>
                        <option value="POUND">Pound (lb)</option>
                        <option value="OUNCE">Ounce (oz)</option>
                    </optgroup>

                    <optgroup label="Size / Dimensions">
                        <option value="SIZE_XXS">Size XXS</option>
                        <option value="SIZE_XS">Size XS</option>
                        <option value="SIZE_S">Size S</option>
                        <option value="SIZE_M">Size M</option>
                        <option value="SIZE_L">Size L</option>
                        <option value="SIZE_XL">Size XL</option>
                        <option value="SIZE_XXL">Size XXL</option>
                        <option value="SIZE_3XL">Size 3XL</option>
                    </optgroup>

                    <optgroup label="Footwear Sizes">
                        <option value="SIZE_34">Size 34</option>
                        <option value="SIZE_35">Size 35</option>
                        <option value="SIZE_36">Size 36</option>
                        <option value="SIZE_37">Size 37</option>
                        <option value="SIZE_38">Size 38</option>
                        <option value="SIZE_39">Size 39</option>
                        <option value="SIZE_40">Size 40</option>
                        <option value="SIZE_41">Size 41</option>
                        <option value="SIZE_42">Size 42</option>
                        <option value="SIZE_43">Size 43</option>
                        <option value="SIZE_44">Size 44</option>
                        <option value="SIZE_45">Size 45</option>
                        <option value="SIZE_46">Size 46</option>
                    </optgroup>

                    <optgroup label="Length / Volume">
                        <option value="MILLIMETER">Millimeter (mm)</option>
                        <option value="CENTIMETER">Centimeter (cm)</option>
                        <option value="METER">Meter (m)</option>
                        <option value="MILLILITER">Milliliter (ml)</option>
                        <option value="LITER">Liter (L)</option>
                    </optgroup>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-foreground mb-4">Product Images</label>

                {/* Sub-grid for existing images */}
                {images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        {images.map((imgUrl, idx) => (
                            <div key={idx} className="relative group aspect-square rounded-md overflow-hidden bg-muted border border-border">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imgUrl} alt={`Product ${idx}`} className="object-cover w-full h-full" />
                                <button
                                    type="button"
                                    onClick={() => removeImage(idx)}
                                    className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center text-xs"
                                    aria-label="Remove image"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Upload Zone */}
                <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-border border-dashed rounded-md transition-colors ${isUploading ? 'bg-primary/5 border-primary' : 'bg-muted/20 hover:bg-muted/50'}`}>
                    <div className="space-y-1 text-center">
                        {isUploading ? (
                            <div className="mx-auto h-12 w-12 text-primary animate-pulse flex items-center justify-center">
                                {/* Spinner */}
                                <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            </div>
                        ) : (
                            <svg className="mx-auto h-12 w-12 text-muted-foreground" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                        <div className="flex text-sm text-muted-foreground justify-center">
                            <label htmlFor="file-upload" className={`relative cursor-pointer bg-card rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary px-1 ${isUploading ? 'pointer-events-none' : ''}`}>
                                <span>{isUploading ? 'Uploading...' : 'Upload a file'}</span>
                                <input
                                    id="file-upload"
                                    name="file-upload"
                                    type="file"
                                    className="sr-only"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={isUploading}
                                />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            PNG, JPG, WEBP up to 5MB
                        </p>
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end gap-4">
                <Link
                    href={`/${locale}/admin/${storeId}/products`}
                    className="py-2 px-4 rounded-md text-muted-foreground hover:text-foreground font-medium transition-colors"
                >
                    Cancel
                </Link>
                <button
                    type="submit"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-6 rounded-md shadow-sm transition-colors"
                >
                    Save Product
                </button>
            </div>
        </form>
    );
}
