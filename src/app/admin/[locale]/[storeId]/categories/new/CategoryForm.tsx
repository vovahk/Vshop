"use client";

import { useState } from 'react';
import Link from 'next/link';
import { createCategoryAction } from './actions';

export function CategoryForm({
    storeId,
    locale,
    categories,
    initialParentId
}: {
    storeId: string;
    locale: string;
    categories: any[];
    initialParentId?: string;
}) {
    const [isSubcategory, setIsSubcategory] = useState(!!initialParentId);

    return (
        <>
            <header className="mb-8">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <Link href={`/${locale}/admin/${storeId}/categories`} className="hover:text-foreground transition-colors">Categories</Link>
                    <span>/</span>
                    <span className="text-foreground">New Category</span>
                </div>
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Create New Category</h1>
            </header>

            <form action={createCategoryAction} className="bg-card border border-border rounded-xl p-6 space-y-6">
                <input type="hidden" name="storeId" value={storeId} />
                <input type="hidden" name="locale" value={locale} />
                {!isSubcategory && <input type="hidden" name="parentId" value="" />}

                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">Category Name *</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                        placeholder="e.g. Summer Collection"
                    />
                </div>

                <div className="flex items-center space-x-2 py-2">
                    <input
                        type="checkbox"
                        id="isSubcategory"
                        checked={isSubcategory}
                        onChange={(e) => setIsSubcategory(e.target.checked)}
                        disabled={!!initialParentId}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background"
                    />
                    <label
                        htmlFor="isSubcategory"
                        className={`text-sm font-medium ${initialParentId ? 'text-muted-foreground' : 'text-foreground cursor-pointer'}`}
                    >
                        This is a subcategory (belongs under a parent category)
                    </label>
                </div>

                {isSubcategory && (
                    <div className="bg-muted/30 p-4 border border-border rounded-md animate-in fade-in zoom-in duration-200">
                        <label htmlFor="parentId" className="block text-sm font-medium text-foreground mb-2">Parent Category *</label>
                        {initialParentId ? (
                            <>
                                <input type="hidden" name="parentId" value={initialParentId} />
                                <select
                                    disabled
                                    defaultValue={initialParentId}
                                    className="w-full bg-muted border border-border rounded-md py-2 px-3 text-muted-foreground opacity-70 cursor-not-allowed"
                                >
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.translations[0]?.name || category.slug}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-muted-foreground mt-2">Locked to the selected parent category.</p>
                            </>
                        ) : (
                            <select
                                id="parentId"
                                name="parentId"
                                required
                                defaultValue=""
                                className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                            >
                                <option value="" disabled>Select a Parent Category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.translations[0]?.name || category.slug}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                )}

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">Description (Optional)</label>
                    <textarea
                        id="description"
                        name="description"
                        rows={3}
                        className="w-full bg-background border border-border rounded-md py-2 px-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                        placeholder="Category description for SEO..."
                    />
                </div>

                <div className="pt-4 border-t border-border flex justify-end gap-4">
                    <Link
                        href={`/${locale}/admin/${storeId}/categories`}
                        className="py-2 px-4 rounded-md text-muted-foreground hover:text-foreground font-medium transition-colors"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-6 rounded-md shadow-sm transition-colors"
                    >
                        Save Category
                    </button>
                </div>
            </form>
        </>
    );
}
