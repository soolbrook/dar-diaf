import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, UtensilsCrossed, Receipt, Trash2 } from 'lucide-react';
import { adminFetch, formatCurrency } from '../api';
import {
  AdminModal,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  EmptyState,
  INPUT_CLS,
  KpiCard,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

export function RestaurantModule({
  currency,
  canManage,
}: {
  currency: string;
  canManage: boolean;
}) {
  const [tab, setTab] = useState<'orders' | 'tables' | 'menu'>('orders');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // New Order Modal
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderType, setOrderType] = useState<'Dine-In' | 'Room Service'>('Dine-In');
  const [tableId, setTableId] = useState('');
  const [roomRef, setRoomRef] = useState('');
  const [guestName, setGuestName] = useState('');
  const [postToRoom, setPostToRoom] = useState(false);
  const [cart, setCart] = useState<{ id: number; name: string; price: number; quantity: number }[]>([]);

  // New Menu Item Modal
  const [dishOpen, setDishOpen] = useState(false);
  const [dishForm, setDishForm] = useState({
    name: '',
    category: 'Mains',
    description: '',
    price: 2500,
    image: '/assets/aistudio/382b9c39_b0bc3524.jpg',
    is_room_service: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/restaurant/overview');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addToCart = (item: any) => {
    setCart((prev) => {
      const found = prev.find((c) => c.id === item.id);
      if (found) {
        return prev.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const selectedActiveRoom = (data?.activeRooms || []).find((r: any) => String(r.reservation_id) === roomRef);
    await adminFetch('/restaurant/orders', {
      method: 'POST',
      body: JSON.stringify({
        order_type: orderType,
        table_id: orderType === 'Dine-In' && tableId ? Number(tableId) : null,
        room_id: selectedActiveRoom?.room_id ?? null,
        reservation_id: selectedActiveRoom?.reservation_id ?? null,
        guest_name: guestName.trim() || selectedActiveRoom?.guest_name || 'Walk-In Guest',
        items: cart,
        post_to_room: orderType === 'Room Service' ? postToRoom : false,
      }),
    });
    setOrderOpen(false);
    setCart([]);
    setGuestName('');
    setFeedback('Maninine order created.');
    load();
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await adminFetch(`/restaurant/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setFeedback(`Order marked ${status}.`);
    load();
  };

  const updateTable = async (id: number, status: string) => {
    await adminFetch(`/restaurant/tables/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, current_guest: status === 'Available' ? '' : 'Seated Guest' }),
    });
    load();
  };

  const handleAddDish = async (e: FormEvent) => {
    e.preventDefault();
    await adminFetch('/restaurant/menu', { method: 'POST', body: JSON.stringify(dishForm) });
    setDishOpen(false);
    setDishForm({ name: '', category: 'Mains', description: '', price: 2500, image: '/assets/aistudio/382b9c39_b0bc3524.jpg', is_room_service: true });
    setFeedback('Menu item added to Maninine.');
    load();
  };

  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Maninine Restaurant & Bar · 020 35 32 06"
        title="Restaurant & Room Service"
        subtitle="Manage dining room tables, 24-hour room service orders, Maninine menu dishes, and daily culinary revenue."
        actions={
          canManage && (
            <div className="flex gap-2">
              <button type="button" onClick={() => setDishOpen(true)} className={BTN_SECONDARY}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Dish</span>
              </button>
              <button type="button" onClick={() => setOrderOpen(true)} className={BTN_PRIMARY}>
                <Receipt className="h-3.5 w-3.5" />
                <span>New Order</span>
              </button>
            </div>
          )
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              accent
              label="Today's Restaurant Sales"
              value={formatCurrency(data.dailySales?.total || 0, currency)}
              sublabel={`${data.dailySales?.count || 0} served/paid orders today`}
              icon={<UtensilsCrossed className="h-4 w-4" />}
            />
            <KpiCard
              label="Active Tables"
              value={`${(data.tables || []).filter((t: any) => t.status === 'Occupied').length} / ${data.tables?.length || 0}`}
              sublabel="Maninine Main Hall, Lounge & Bar"
            />
            <KpiCard
              label="Menu Catalog"
              value={data.menu?.length || 0}
              sublabel="Available for Dine-In & 24h Room Service"
            />
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[#0F1B1B]/15 pb-3">
            {[
              { key: 'orders', label: `Orders (${data.orders?.length || 0})` },
              { key: 'tables', label: `Tables (${data.tables?.length || 0})` },
              { key: 'menu', label: `Menu Items (${data.menu?.length || 0})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as any)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] rounded-[4px] ${
                  tab === t.key ? 'bg-[#0F1B1B] text-[#F7F3E9]' : 'bg-[#EFE9DA]/75 text-[#3C4B48] border border-[#0F1B1B]/15'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'orders' && (
            <Card className="p-5">
              {(data.orders || []).length === 0 ? (
                <EmptyState title="No restaurant orders yet" description="Create a Dine-In or 24-hour Room Service order above." />
              ) : (
                <div className="space-y-3">
                  {data.orders.map((o: any) => (
                    <div key={o.id} className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-[#8A6B38] font-semibold">{o.order_number}</span>
                          <StatusBadge label={o.order_type} />
                          <StatusBadge label={o.status} />
                          {o.posted_to_room ? (
                            <span className="text-[10px] uppercase tracking-wider text-amber-800">Posted to Room Folio</span>
                          ) : null}
                        </div>
                        <p className="text-sm text-[#0F1B1B] mt-1">
                          {o.guest_name} {o.table_number ? `· Table ${o.table_number}` : ''} {o.room_number ? `· Room ${o.room_number}` : ''}
                        </p>
                        <p className="text-xs text-[#525E5B] mt-0.5">
                          {(o.items || []).map((i: any) => `${i.quantity}× ${i.name}`).join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span dir="ltr" className="font-serif text-lg text-[#8A6B38] tabular-nums">
                          {formatCurrency(o.total_amount, currency)}
                        </span>
                        {canManage && (
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className={`${INPUT_CLS} !py-1.5 !w-auto text-xs`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Served">Served</option>
                            <option value="Paid">Paid</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'tables' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(data.tables || []).map((t: any) => (
                <Card key={t.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-xl text-[#0F1B1B]">Table {t.table_number}</h3>
                      <p className="text-xs text-[#525E5B]">{t.zone} · {t.capacity} seats</p>
                    </div>
                    <StatusBadge label={t.status} />
                  </div>
                  {t.current_guest && <p className="text-xs text-[#8A6B38]">Guest: {t.current_guest}</p>}
                  {canManage && (
                    <select
                      value={t.status}
                      onChange={(e) => updateTable(t.id, e.target.value)}
                      className={`${INPUT_CLS} !py-1.5 text-xs`}
                    >
                      <option value="Available">Available</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Reserved">Reserved</option>
                    </select>
                  )}
                </Card>
              ))}
            </div>
          )}

          {tab === 'menu' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(data.menu || []).map((item: any) => (
                <Card key={item.id} className="overflow-hidden flex flex-col">
                  {item.image && (
                    <div className="h-36 bg-[#EFE9DA]/75">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A6B38]">{item.category}</p>
                          <h3 className="font-serif text-lg text-[#0F1B1B]">{item.name}</h3>
                        </div>
                        <span dir="ltr" className="text-sm font-semibold text-[#8A6B38] tabular-nums shrink-0">
                          {formatCurrency(item.price, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-[#525E5B] mt-1">{item.description}</p>
                    </div>
                    {canManage && (
                      <div className="pt-2 border-t border-[#0F1B1B]/12 flex items-center justify-between text-xs">
                        <label className="flex items-center gap-1.5 text-[#243633]">
                          <input
                            type="checkbox"
                            checked={Boolean(item.is_available)}
                            onChange={async (e) => {
                              await adminFetch(`/restaurant/menu/${item.id}`, {
                                method: 'PUT',
                                body: JSON.stringify({ is_available: e.target.checked }),
                              });
                              load();
                            }}
                            className="accent-[#D2B484]"
                          />
                          <span>Available</span>
                        </label>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminFetch(`/restaurant/menu/${item.id}`, { method: 'DELETE' });
                            load();
                          }}
                          className="text-[#525E5B] hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* New Order Modal */}
      <AdminModal open={orderOpen} title="Create Maninine Order" onClose={() => setOrderOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmitOrder} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLS}>Order Type</label>
              <select value={orderType} onChange={(e) => setOrderType(e.target.value as any)} className={INPUT_CLS}>
                <option value="Dine-In">Dine-In</option>
                <option value="Room Service">24h Room Service</option>
              </select>
            </div>
            {orderType === 'Dine-In' ? (
              <div>
                <label className={LABEL_CLS}>Table</label>
                <select value={tableId} onChange={(e) => setTableId(e.target.value)} className={INPUT_CLS}>
                  <option value="">Walk-in / Bar</option>
                  {(data?.tables || []).map((t: any) => (
                    <option key={t.id} value={t.id}>Table {t.table_number} ({t.zone})</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className={LABEL_CLS}>In-House Room</label>
                <select value={roomRef} onChange={(e) => setRoomRef(e.target.value)} className={INPUT_CLS}>
                  <option value="">Select checked-in room...</option>
                  {(data?.activeRooms || []).map((r: any) => (
                    <option key={r.reservation_id} value={r.reservation_id}>
                      Room {r.room_number} · {r.guest_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={LABEL_CLS}>Guest Name</label>
              <input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Guest name" className={INPUT_CLS} />
            </div>
          </div>

          {orderType === 'Room Service' && roomRef && (
            <label className="flex items-center gap-2 text-xs text-[#8A6B38]">
              <input type="checkbox" checked={postToRoom} onChange={(e) => setPostToRoom(e.target.checked)} className="accent-[#D2B484]" />
              <span>Post order total directly to guest&apos;s room folio</span>
            </label>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 max-h-64 overflow-y-auto pe-1">
              <p className={LABEL_CLS}>Tap dishes to add</p>
              {(data?.menu || []).filter((m: any) => m.is_available).map((m: any) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => addToCart(m)}
                  className="w-full text-start p-2.5 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-[#0F1B1B]/40 flex items-center justify-between text-xs"
                >
                  <span className="text-[#0F1B1B] truncate pe-2">{m.name}</span>
                  <span dir="ltr" className="text-[#8A6B38] shrink-0">{formatCurrency(m.price, currency)}</span>
                </button>
              ))}
            </div>
            <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 flex flex-col justify-between">
              <div className="space-y-2">
                <p className={LABEL_CLS}>Order Ticket</p>
                {cart.length === 0 ? (
                  <p className="text-xs text-[#525E5B]">No items selected.</p>
                ) : (
                  cart.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs">
                      <span className="text-[#243633]">{c.quantity}× {c.name}</span>
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="text-[#8A6B38]">{formatCurrency(c.price * c.quantity, currency)}</span>
                        <button
                          type="button"
                          onClick={() => setCart((p) => p.filter((x) => x.id !== c.id))}
                          className="text-rose-700"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="pt-3 mt-4 border-t border-[#0F1B1B]/15 flex items-center justify-between">
                <span className="text-xs uppercase text-[#525E5B]">Total</span>
                <span dir="ltr" className="font-serif text-xl text-[#8A6B38]">{formatCurrency(cartTotal, currency)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setOrderOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" disabled={cart.length === 0} className={BTN_PRIMARY}>Submit Order</button>
          </div>
        </form>
      </AdminModal>

      {/* Add Dish Modal */}
      <AdminModal open={dishOpen} title="Add Menu Item · Maninine" onClose={() => setDishOpen(false)} maxWidth="max-w-md">
        <form onSubmit={handleAddDish} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Dish / Beverage Name *</label>
            <input required value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select value={dishForm.category} onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })} className={INPUT_CLS}>
                <option value="Breakfast">Breakfast</option>
                <option value="Starters">Starters</option>
                <option value="Mains">Mains</option>
                <option value="Desserts">Desserts</option>
                <option value="Beverages">Beverages &amp; Mocktails</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Price ({currency}) *</label>
              <input type="number" required min={0} value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: Number(e.target.value) })} className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Description</label>
            <textarea rows={2} value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} className={INPUT_CLS} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setDishOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Add to Menu</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
