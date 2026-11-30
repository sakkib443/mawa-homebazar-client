"use client";

/**
 * Shared order Edit / Delete UI for the admin, dealer and company dashboards.
 *
 *   const manage = useOrderManage({ isAdmin });
 *   <OrderEditButton onClick={() => manage.openEdit(order)} />
 *   <OrderDeleteButton onClick={() => manage.openDelete(order)} />
 *   {manage.modals}
 *
 * The server decides what each role may change (scope, status locks, paid
 * orders); this UI just mirrors those rules so buttons don't lie.
 */

import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { LuPencil, LuTrash2, LuX, LuTriangleAlert, LuLoader } from 'react-icons/lu';
import { useEditManagedOrderMutation, useDeleteManagedOrderMutation } from '@/redux/api/orderApi';

const PARTNER_LOCKED = ['delivered', 'cancelled', 'returned', 'refunded'];
const PARTNER_DELETABLE = ['pending', 'confirmed', 'cancelled'];

export const canEditOrder = (order: any, isAdmin: boolean) =>
    isAdmin || !PARTNER_LOCKED.includes(order?.status);

export const canDeleteOrder = (order: any, isAdmin: boolean) =>
    !order?.commissionSettled &&
    (isAdmin || (PARTNER_DELETABLE.includes(order?.status) && order?.paymentStatus !== 'paid'));

const toastStyle = { borderRadius: '10px', background: 'var(--color-primary)', color: '#fff' };

// ── Buttons ──────────────────────────────────────────────────────────
type BtnProps = { onClick: () => void; disabled?: boolean; title?: string; withLabel?: boolean };

export const OrderEditButton: React.FC<BtnProps> = ({ onClick, disabled, title, withLabel }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title || 'Edit order'}
        aria-label="Edit order"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed
            ${withLabel ? 'px-3 py-1.5' : 'w-8 h-8'}
            bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100 hover:border-blue-200`}
    >
        <LuPencil size={14} />
        {withLabel && 'Edit'}
    </button>
);

export const OrderDeleteButton: React.FC<BtnProps> = ({ onClick, disabled, title, withLabel }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title || 'Delete order'}
        aria-label="Delete order"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed
            ${withLabel ? 'px-3 py-1.5' : 'w-8 h-8'}
            bg-red-50 text-red-600 border-red-100 hover:bg-red-100 hover:border-red-200`}
    >
        <LuTrash2 size={14} />
        {withLabel && 'Delete'}
    </button>
);

// ── Shell ────────────────────────────────────────────────────────────
const ModalShell: React.FC<{ onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ onClose, children, wide }) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);
    return (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                className={`w-full ${wide ? 'sm:max-w-xl' : 'sm:max-w-md'} bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto`}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
};

const Field: React.FC<{ label: string; children: React.ReactNode; full?: boolean }> = ({ label, children, full }) => (
    <label className={`block ${full ? 'sm:col-span-2' : ''}`}>
        <span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-1">{label}</span>
        {children}
    </label>
);

const inputCls = 'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-3 py-2 text-sm text-gray-800 outline-none focus:bg-white focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15 transition';

// ── Edit modal ───────────────────────────────────────────────────────
const EditOrderModal: React.FC<{ order: any; isAdmin: boolean; onClose: () => void }> = ({ order, isAdmin, onClose }) => {
    const [editOrder, { isLoading }] = useEditManagedOrderMutation();
    const a = order.shippingAddress || {};
    const [form, setForm] = useState({
        fullName: a.fullName || '',
        phone: a.phone || '',
        email: a.email || '',
        address: a.address || '',
        area: a.area || '',
        city: a.city || '',
        note: order.note || '',
        shippingCost: String(order.shippingCost ?? 0),
        discount: String(order.discount ?? 0),
        adminNote: order.adminNote || '',
    });
    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const isPaid = order.paymentStatus === 'paid';
    const subtotal = Number(order.subtotal || 0);
    const newTotal = Math.max(0, subtotal + (Number(form.shippingCost) || 0) - (Number(form.discount) || 0));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
            toast.error('Name, phone and address are required.');
            return;
        }
        const body: any = {
            id: order._id,
            shippingAddress: {
                fullName: form.fullName, phone: form.phone, email: form.email,
                address: form.address, area: form.area, city: form.city,
            },
            note: form.note,
        };
        if (isAdmin) {
            body.adminNote = form.adminNote;
            if (!isPaid) {
                body.shippingCost = Number(form.shippingCost) || 0;
                body.discount = Number(form.discount) || 0;
            }
        }
        try {
            await editOrder(body).unwrap();
            toast.success(`Order ${order.orderId || ''} updated`, { style: toastStyle });
            onClose();
        } catch (err: any) {
            toast.error(err?.data?.message || 'Could not update the order.');
        }
    };

    return (
        <ModalShell onClose={onClose} wide>
            <form onSubmit={submit}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><LuPencil size={17} /></span>
                        <div>
                            <h3 className="font-bold text-gray-900 leading-tight">Edit order</h3>
                            <p className="text-xs text-gray-500">{order.orderId || order._id}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-500 flex items-center justify-center" aria-label="Close">
                        <LuX size={18} />
                    </button>
                </div>

                <div className="px-5 py-4 space-y-5">
                    <section>
                        <h4 className="text-sm font-bold text-gray-800 mb-3">Customer & delivery</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Full name *"><input className={inputCls} value={form.fullName} onChange={set('fullName')} maxLength={120} /></Field>
                            <Field label="Phone *"><input className={inputCls} value={form.phone} onChange={set('phone')} maxLength={30} inputMode="tel" /></Field>
                            <Field label="Email" full><input className={inputCls} value={form.email} onChange={set('email')} maxLength={120} type="email" /></Field>
                            <Field label="Address *" full><textarea className={`${inputCls} min-h-[70px] resize-y`} value={form.address} onChange={set('address')} maxLength={500} /></Field>
                            <Field label="Area"><input className={inputCls} value={form.area} onChange={set('area')} maxLength={120} /></Field>
                            <Field label="City"><input className={inputCls} value={form.city} onChange={set('city')} maxLength={120} /></Field>
                            <Field label="Customer note" full><textarea className={`${inputCls} min-h-[60px] resize-y`} value={form.note} onChange={set('note')} maxLength={1000} /></Field>
                        </div>
                    </section>

                    {isAdmin && (
                        <section className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                            <h4 className="text-sm font-bold text-gray-800 mb-3">Amount (admin)</h4>
                            {isPaid && (
                                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">
                                    This order is already paid, so its amount is locked.
                                </p>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Shipping cost (৳)"><input className={inputCls} type="number" min={0} value={form.shippingCost} onChange={set('shippingCost')} disabled={isPaid} /></Field>
                                <Field label="Discount (৳)"><input className={inputCls} type="number" min={0} value={form.discount} onChange={set('discount')} disabled={isPaid} /></Field>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-sm">
                                <span className="text-gray-500">Subtotal ৳{subtotal.toLocaleString()}</span>
                                <span className="font-bold text-gray-900">New total: ৳{newTotal.toLocaleString()}</span>
                            </div>
                            <div className="mt-3">
                                <Field label="Internal admin note"><textarea className={`${inputCls} min-h-[60px] resize-y`} value={form.adminNote} onChange={set('adminNote')} maxLength={2000} /></Field>
                            </div>
                        </section>
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 sticky bottom-0 bg-white">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100">Cancel</button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold text-white bg-[var(--color-primary)] hover:opacity-90 disabled:opacity-60 shadow-sm"
                    >
                        {isLoading && <LuLoader size={15} className="animate-spin" />}
                        Save changes
                    </button>
                </div>
            </form>
        </ModalShell>
    );
};

// ── Delete modal ─────────────────────────────────────────────────────
const DeleteOrderModal: React.FC<{ order: any; onClose: () => void; onDeleted?: () => void; hideTotal?: boolean }> = ({ order, onClose, onDeleted, hideTotal }) => {
    const [deleteOrder, { isLoading }] = useDeleteManagedOrderMutation();
    const confirm = async () => {
        try {
            await deleteOrder(order._id).unwrap();
            toast.success(`Order ${order.orderId || ''} deleted`, { style: toastStyle });
            onClose();
            onDeleted?.();
        } catch (err: any) {
            toast.error(err?.data?.message || 'Could not delete the order.');
        }
    };
    const name = order.shippingAddress?.fullName || `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim();

    return (
        <ModalShell onClose={onClose}>
            <div className="p-6 text-center">
                <div className="mx-auto w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4 ring-8 ring-red-50/60">
                    <LuTriangleAlert size={26} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Delete this order?</h3>
                <p className="mt-2 text-sm text-gray-500">
                    <span className="font-semibold text-gray-800">{order.orderId || order._id}</span>
                    {name ? <> · {name}</> : null}
                    {!hideTotal && typeof order.total === 'number' ? <> · ৳{order.total.toLocaleString()}</> : null}
                </p>
                <p className="mt-3 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    This permanently removes the order. Stock is returned for items that were not shipped yet. This cannot be undone.
                </p>
                <div className="mt-6 flex gap-2">
                    <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200">Keep order</button>
                    <button
                        type="button"
                        onClick={confirm}
                        disabled={isLoading}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 shadow-sm"
                    >
                        {isLoading ? <LuLoader size={15} className="animate-spin" /> : <LuTrash2 size={15} />}
                        Delete
                    </button>
                </div>
            </div>
        </ModalShell>
    );
};

// ── Hook ─────────────────────────────────────────────────────────────
export function useOrderManage({ isAdmin = false, onDeleted, hideTotal = false }: { isAdmin?: boolean; onDeleted?: () => void; hideTotal?: boolean } = {}) {
    const [editing, setEditing] = useState<any>(null);
    const [deleting, setDeleting] = useState<any>(null);

    const modals = (
        <>
            {editing && <EditOrderModal order={editing} isAdmin={isAdmin} onClose={() => setEditing(null)} />}
            {deleting && <DeleteOrderModal order={deleting} onClose={() => setDeleting(null)} onDeleted={onDeleted} hideTotal={hideTotal} />}
        </>
    );

    return {
        openEdit: (order: any) => setEditing(order),
        openDelete: (order: any) => setDeleting(order),
        canEdit: (order: any) => canEditOrder(order, isAdmin),
        canDelete: (order: any) => canDeleteOrder(order, isAdmin),
        modals,
    };
}
