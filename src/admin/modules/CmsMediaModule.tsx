import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Eye, Globe, Upload, Trash2, Plus, Save, Send } from 'lucide-react';
import { adminFetch, readFileAsDataUrl } from '../api';
import {
  BTN_DANGER,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  INPUT_CLS,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

export function CmsModule() {
  const [sections, setSections] = useState<Record<string, any> | null>(null);
  const [activeKey, setActiveKey] = useState<'hero' | 'announcement' | 'restaurant' | 'contact' | 'faqs'>('hero');
  const [draft, setDraft] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/cms');
      setSections(res.sections || {});
      setDraft(res.sections?.[activeKey]?.draft ?? (activeKey === 'faqs' ? [] : {}));
    } finally {
      setLoading(false);
    }
  }, [activeKey]);

  useEffect(() => {
    load();
  }, [load]);

  const switchSection = (key: typeof activeKey) => {
    setActiveKey(key);
    setDraft(sections?.[key]?.draft ?? (key === 'faqs' ? [] : {}));
    setFeedback('');
  };

  const saveSection = async (publish: boolean) => {
    await adminFetch(`/cms/${activeKey}`, {
      method: 'PUT',
      body: JSON.stringify({ content: draft, publish }),
    });
    setFeedback(
      publish
        ? `Published "${activeKey}" live to the public website.`
        : `Saved draft for "${activeKey}". Click "Preview Draft" to review before publishing.`
    );
    load();
  };

  const uploadBanner = async (e: ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const res = await adminFetch<{ url: string }>('/media/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    setDraft((prev: any) => ({ ...prev, [field]: res.url }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website Content Management (CMS)"
        title="Public Website Content"
        subtitle="Edit homepage hero, announcements, restaurant details, contact info, and FAQs with draft preview before publishing."
        actions={
          <div className="flex flex-wrap gap-2">
            <a
              href="/?preview=cms"
              target="_blank"
              rel="noopener noreferrer"
              className={BTN_SECONDARY}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Draft</span>
            </a>
            <button
              type="button"
              onClick={async () => {
                await adminFetch('/cms/publish-all', { method: 'POST' });
                setFeedback('All pending CMS sections published live to the public website.');
                load();
              }}
              className={BTN_PRIMARY}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Publish All Live</span>
            </button>
          </div>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[#0F1B1B]/15 pb-3">
        {[
          { key: 'hero', label: 'Hero & Banner' },
          { key: 'announcement', label: 'Website Announcement' },
          { key: 'restaurant', label: 'Maninine Restaurant' },
          { key: 'contact', label: 'Contact & Social Links' },
          { key: 'faqs', label: 'FAQs' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => switchSection(t.key as any)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] rounded-[4px] flex items-center gap-2 ${
              activeKey === t.key ? 'bg-[#0F1B1B] text-[#F7F3E9]' : 'bg-[#EFE9DA]/75 text-[#3C4B48] border border-[#0F1B1B]/15'
            }`}
          >
            <span>{t.label}</span>
            {sections?.[t.key]?.hasUnpublishedChanges && (
              <span className="h-2 w-2 rounded-full bg-amber-400" title="Unpublished draft" />
            )}
          </button>
        ))}
      </div>

      {loading || !sections ? (
        <LoadingState />
      ) : (
        <Card className="p-6 space-y-5">
          {activeKey === 'hero' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={LABEL_CLS}>Headline Line 1</label>
                  <input value={draft.line1 || ''} onChange={(e) => setDraft({ ...draft, line1: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Headline Line 2 (Gold Italic)</label>
                  <input value={draft.line2 || ''} onChange={(e) => setDraft({ ...draft, line2: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Headline Line 3 (Gold Italic)</label>
                  <input value={draft.line3 || ''} onChange={(e) => setDraft({ ...draft, line3: e.target.value })} className={INPUT_CLS} />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Hero Subtitle</label>
                <textarea rows={2} value={draft.subtitle || ''} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} className={INPUT_CLS} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Check-In / Check-Out Display</label>
                  <input value={draft.checkInOutValue || ''} onChange={(e) => setDraft({ ...draft, checkInOutValue: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Background Photo</label>
                  <div className="flex gap-2">
                    <input value={draft.heroImage || ''} onChange={(e) => setDraft({ ...draft, heroImage: e.target.value })} className={INPUT_CLS} />
                    <label className={`${BTN_SECONDARY} cursor-pointer shrink-0`}>
                      <Upload className="h-3.5 w-3.5" />
                      <input type="file" accept="image/*" onChange={(e) => uploadBanner(e, 'heroImage')} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeKey === 'announcement' && (
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm text-[#0F1B1B]">
                <input
                  type="checkbox"
                  checked={Boolean(draft.enabled)}
                  onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                  className="accent-[#D2B484]"
                />
                <span>Display luxury announcement bar at top of public website</span>
              </label>
              <div>
                <label className={LABEL_CLS}>Announcement Text</label>
                <input
                  value={draft.text || ''}
                  onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                  placeholder="e.g., Complimentary Algiers Airport pickup on stays of 3+ nights this season."
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Action Link Label</label>
                  <input value={draft.linkLabel || ''} onChange={(e) => setDraft({ ...draft, linkLabel: e.target.value })} placeholder="Explore Suites" className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Target Section</label>
                  <input value={draft.linkTarget || '#rooms'} onChange={(e) => setDraft({ ...draft, linkTarget: e.target.value })} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {activeKey === 'restaurant' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Restaurant Name</label>
                  <input value={draft.name || ''} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Direct Telephone</label>
                  <input dir="ltr" value={draft.phone || ''} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Operating Hours</label>
                  <input value={draft.hours || ''} onChange={(e) => setDraft({ ...draft, hours: e.target.value })} className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Banner Image</label>
                  <div className="flex gap-2">
                    <input value={draft.bannerImage || ''} onChange={(e) => setDraft({ ...draft, bannerImage: e.target.value })} className={INPUT_CLS} />
                    <label className={`${BTN_SECONDARY} cursor-pointer shrink-0`}>
                      <Upload className="h-3.5 w-3.5" />
                      <input type="file" accept="image/*" onChange={(e) => uploadBanner(e, 'bannerImage')} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Editorial Description</label>
                <textarea rows={3} value={draft.description || ''} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={INPUT_CLS} />
              </div>
            </div>
          )}

          {activeKey === 'contact' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Full Address</label>
                <input value={draft.address || ''} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Email Address</label>
                <input dir="ltr" value={draft.email || ''} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Reception Phone</label>
                <input dir="ltr" value={draft.receptionPhone || ''} onChange={(e) => setDraft({ ...draft, receptionPhone: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Restaurant Phone</label>
                <input dir="ltr" value={draft.restaurantPhone || ''} onChange={(e) => setDraft({ ...draft, restaurantPhone: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Instagram Handle</label>
                <input dir="ltr" value={draft.instagramHandle || ''} onChange={(e) => setDraft({ ...draft, instagramHandle: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Instagram URL</label>
                <input dir="ltr" value={draft.instagramUrl || ''} onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Facebook URL</label>
                <input dir="ltr" value={draft.facebookUrl || ''} onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })} className={INPUT_CLS} />
              </div>
            </div>
          )}

          {activeKey === 'faqs' && (
            <div className="space-y-3">
              {(Array.isArray(draft) ? draft : []).map((faq: any, idx: number) => (
                <div key={faq.id || idx} className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...draft];
                        next[idx] = { ...faq, question: e.target.value };
                        setDraft(next);
                      }}
                      placeholder="Question"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => setDraft(draft.filter((_: any, i: number) => i !== idx))}
                      className={BTN_DANGER}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...draft];
                      next[idx] = { ...faq, answer: e.target.value };
                      setDraft(next);
                    }}
                    placeholder="Answer"
                    className={INPUT_CLS}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft([...(Array.isArray(draft) ? draft : []), { id: `faq-${Date.now()}`, question: '', answer: '' }])
                }
                className={BTN_SECONDARY}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add FAQ Item</span>
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-[#0F1B1B]/15 flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={() => saveSection(false)} className={BTN_SECONDARY}>
              <Save className="h-3.5 w-3.5" />
              <span>Save Draft</span>
            </button>
            <button type="button" onClick={() => saveSection(true)} className={BTN_PRIMARY}>
              <Send className="h-3.5 w-3.5" />
              <span>Publish Live</span>
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

export function MediaGalleryModule() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Bedrooms');
  const [src, setSrc] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/gallery');
      setItems(res.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUploadFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const res = await adminFetch<{ url: string }>('/media/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    setSrc(res.url);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title || !src) return;
    await adminFetch('/gallery', {
      method: 'POST',
      body: JSON.stringify({ title, category, src }),
    });
    setTitle('');
    setSrc('');
    setFeedback('Photo published to website gallery.');
    load();
  };

  const visible = categoryFilter === 'All' ? items : items.filter((i) => i.category === categoryFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Visual Assets"
        title="Media & Gallery"
        subtitle="Upload new hotel photography and control which photos appear in the public website gallery."
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      <Card className="p-5">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className={LABEL_CLS}>Photo Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Evening Lounge View" className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT_CLS}>
              {['Exterior', 'Reception', 'Bedrooms', 'Living & Dining', 'Bathrooms', 'Restaurant', 'Terrace'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Image URL or Upload *</label>
            <div className="flex gap-1.5">
              <input required value={src} onChange={(e) => setSrc(e.target.value)} placeholder="/uploads/..." className={INPUT_CLS} />
              <label className={`${BTN_SECONDARY} cursor-pointer shrink-0`}>
                <Upload className="h-3.5 w-3.5" />
                <input type="file" accept="image/*" onChange={handleUploadFile} className="hidden" />
              </label>
            </div>
          </div>
          <button type="submit" className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add to Gallery</span>
          </button>
        </form>
      </Card>

      <div className="flex flex-wrap gap-2">
        {['All', 'Exterior', 'Reception', 'Bedrooms', 'Living & Dining', 'Bathrooms', 'Restaurant', 'Terrace'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1.5 text-xs rounded-[4px] ${
              categoryFilter === c ? 'bg-[#0F1B1B] text-[#F7F3E9] font-semibold' : 'bg-[#EFE9DA]/75 text-[#3C4B48] border border-[#0F1B1B]/15'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {visible.map((item) => (
            <Card key={item.id} className="overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#EFE9DA]/75 relative">
                <img src={item.src} alt={item.title} className="h-full w-full object-cover" />
                <span className="absolute top-2 start-2">
                  <StatusBadge label={item.is_visible ? 'Published' : 'Hidden'} />
                </span>
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#8A6B38]">{item.category}</p>
                  <p className="text-[#0F1B1B] font-medium line-clamp-1">{item.title}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#0F1B1B]/12">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminFetch(`/gallery/${item.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ is_visible: !item.is_visible }),
                      });
                      load();
                    }}
                    className="text-[11px] text-[#8A6B38] hover:underline"
                  >
                    {item.is_visible ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminFetch(`/gallery/${item.id}`, { method: 'DELETE' });
                      load();
                    }}
                    className="text-[#525E5B] hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
