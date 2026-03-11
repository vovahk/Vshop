'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Archive, Trash2 } from 'lucide-react';
import { archiveProductAction, deleteProductAction } from './actions';

export function ProductRowActions({
    locale,
    storeId,
    productId,
    currentStatus
}: {
    locale: string;
    storeId: string;
    productId: string;
    currentStatus: string;
}) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const handleArchive = async () => {
        if (!confirm('Are you sure you want to archive this product? It will no longer be visible to customers.')) return;

        setIsLoading(true);
        try {
            await archiveProductAction(storeId, productId);
            router.refresh();
        } catch (error) {
            console.error('Failed to archive product', error);
            alert('Failed to archive product');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('WARNING: Are you sure you want to PERMANENTLY delete this product? This action cannot be undone.')) return;

        setIsLoading(true);
        try {
            await deleteProductAction(storeId, productId);
            router.refresh();
        } catch (error) {
            console.error('Failed to delete product', error);
            alert('Failed to delete product');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-end gap-1">
            <div className="group relative flex items-center justify-center">
                <Link
                    href={`/${locale}/admin/${storeId}/products/${productId}/edit`}
                    className="p-2 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-md transition-all duration-200"
                    aria-disabled={isLoading}
                >
                    <Pencil className="w-4 h-4" />
                </Link>
                <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap bg-foreground text-background text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg z-10">
                    Edit
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground"></div>
                </div>
            </div>

            {currentStatus !== 'ARCHIVED' && (
                <div className="group relative flex items-center justify-center">
                    <button
                        onClick={handleArchive}
                        disabled={isLoading}
                        className="p-2 text-amber-500/70 hover:text-amber-500 hover:bg-amber-500/10 rounded-md transition-all duration-200 disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                        <Archive className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap bg-foreground text-background text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg z-10">
                        Archive
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground"></div>
                    </div>
                </div>
            )}

            <div className="group relative flex items-center justify-center">
                <button
                    onClick={handleDelete}
                    disabled={isLoading}
                    className="p-2 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-md transition-all duration-200 disabled:opacity-50 disabled:hover:bg-transparent"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
                <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap bg-foreground text-background text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg z-10">
                    Delete
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground"></div>
                </div>
            </div>
        </div>
    );
}
