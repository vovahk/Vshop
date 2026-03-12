'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Archive, Trash2, ArchiveRestore } from 'lucide-react';
import { archiveProductAction, deleteProductAction, restoreProductAction } from './actions';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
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
    const [modalState, setModalState] = useState<'none' | 'archive' | 'delete' | 'restore'>('none');

    const handleRestore = async () => {
        setIsLoading(true);
        try {
            await restoreProductAction(storeId, productId);
            router.refresh();
            setModalState('none');
        } catch (error) {
            console.error('Failed to restore product', error);
            alert('Failed to restore product');
        } finally {
            setIsLoading(false);
        }
    };

    const handleArchive = async () => {
        setIsLoading(true);
        try {
            await archiveProductAction(storeId, productId);
            router.refresh();
            setModalState('none');
        } catch (error) {
            console.error('Failed to archive product', error);
            alert('Failed to archive product');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        setIsLoading(true);
        try {
            await deleteProductAction(storeId, productId);
            router.refresh();
            setModalState('none');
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
                        onClick={() => setModalState('archive')}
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

            {currentStatus === 'ARCHIVED' && (
                <div className="group relative flex items-center justify-center">
                    <button
                        onClick={() => setModalState('restore')}
                        disabled={isLoading}
                        className="p-2 text-emerald-500/70 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-md transition-all duration-200 disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                        <ArchiveRestore className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap bg-foreground text-background text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg z-10">
                        Restore
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground"></div>
                    </div>
                </div>
            )}

            <div className="group relative flex items-center justify-center">
                <button
                    onClick={() => setModalState('delete')}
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

            {/* Restore Confirmation Modal */}
            <ConfirmModal
                isOpen={modalState === 'restore'}
                onClose={() => setModalState('none')}
                onConfirm={handleRestore}
                title="Restore Product"
                message="Are you sure you want to restore this product? It will be marked as 'Draft' and you will need to activate it to make it visible on the storefront."
                confirmText="Restore to Draft"
                type="info"
                isLoading={isLoading}
            />

            {/* Archive Confirmation Modal */}
            <ConfirmModal
                isOpen={modalState === 'archive'}
                onClose={() => setModalState('none')}
                onConfirm={handleArchive}
                title="Archive Product"
                message="Are you sure you want to archive this product? It will no longer be visible to customers on your storefront, but past order records will be preserved."
                confirmText="Archive"
                type="warning"
                isLoading={isLoading}
            />

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={modalState === 'delete'}
                onClose={() => setModalState('none')}
                onConfirm={handleDelete}
                title="Permanently Delete Product"
                message="Are you sure you want to permanently delete this product? This action cannot be undone and will remove all associated images and variants from the database."
                confirmText="Delete Permanently"
                type="danger"
                isLoading={isLoading}
            />
        </div>
    );
}
