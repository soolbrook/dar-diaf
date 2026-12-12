import { useCallback, useEffect, useState } from 'react';
import { Star, MessageSquareReply, CheckCircle2 } from 'lucide-react';
import { adminFetch } from '../api';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  EmptyState,
  INPUT_CLS,
  KpiCard,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

export function ReviewsModule() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ratingFilter, setRatingFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (ratingFilter !== 'All') qs.set('rating', ratingFilter);
      if (statusFilter !== 'All') qs.set('status', statusFilter);
      const res = await adminFetch(`/reviews?${qs.toString()}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [ratingFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateReview = async (id: number, patch: Record<string, any>) => {
    await adminFetch(`/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    setFeedback('Review updated.');
    load();
  };

  const s = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Guest Satisfaction"
        title="Reviews & Feedback"
        subtitle="Manage verified guest reviews submitted via the website, reply to guests, and curate published testimonials. Zero synthetic reviews."
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              accent
              label="Average Guest Rating"
              value={s?.total > 0 ? `${Number(s.average_rating).toFixed(1)} / 5.0` : '—'}
              sublabel={s?.total > 0 ? `Based on ${s.total} verified review(s)` : 'Awaiting first verified guest review'}
              icon={<Star className="h-4 w-4" />}
            />
            <KpiCard
              label="Total Reviews Received"
              value={s?.total || 0}
              sublabel={`5★: ${s?.five_star || 0} · 4★: ${s?.four_star || 0}`}
            />
            <KpiCard
              label="Featured on Website"
              value={s?.featured_count || 0}
              sublabel="Published testimonials shown publicly"
            />
          </div>

          <Card className="p-4 flex flex-wrap gap-3">
            <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className={`${INPUT_CLS} !w-auto`}>
              <option value="All">All Ratings</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${INPUT_CLS} !w-auto`}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Published">Published</option>
              <option value="Hidden">Hidden</option>
            </select>
          </Card>

          {(data.reviews || []).length === 0 ? (
            <EmptyState
              title="No guest reviews submitted yet"
              description="In keeping with strict authenticity standards, no fake reviews or placeholder ratings are generated. Real reviews submitted by guests from the public website will appear here for moderation and reply."
            />
          ) : (
            <div className="space-y-4">
              {data.reviews.map((r: any) => (
                <Card key={r.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#0F1B1B]">{r.guest_name}</span>
                        <span className="inline-flex items-center text-[#8A6B38] text-xs">
                          {'★'.repeat(r.rating)}
                          {'☆'.repeat(5 - r.rating)}
                        </span>
                        <StatusBadge label={r.status} />
                        {r.is_featured_testimonial ? <StatusBadge label="VIP" /> : null}
                      </div>
                      <p className="text-xs text-[#525E5B] mt-0.5">
                        {r.reservation_reference ? `Ref ${r.reservation_reference} · ` : ''}
                        {String(r.created_at).slice(0, 16)}
                      </p>
                      {r.title && <p className="font-serif text-lg text-[#0F1B1B] mt-2">{r.title}</p>}
                      <p className="text-sm text-[#243633] mt-1">{r.comment}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateReview(r.id, { status: r.status === 'Published' ? 'Hidden' : 'Published' })}
                        className={BTN_SECONDARY}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{r.status === 'Published' ? 'Hide' : 'Publish'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateReview(r.id, { is_featured_testimonial: !r.is_featured_testimonial, status: 'Published' })}
                        className={BTN_SECONDARY}
                      >
                        <span>{r.is_featured_testimonial ? 'Unfeature' : 'Feature on Website'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#0F1B1B]/12 flex flex-col sm:flex-row gap-2">
                    <input
                      value={replyDrafts[r.id] ?? r.reply ?? ''}
                      onChange={(e) => setReplyDrafts({ ...replyDrafts, [r.id]: e.target.value })}
                      placeholder="Write official hotel management reply..."
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => updateReview(r.id, { reply: replyDrafts[r.id] ?? r.reply ?? '' })}
                      className={`${BTN_PRIMARY} shrink-0`}
                    >
                      <MessageSquareReply className="h-3.5 w-3.5" />
                      <span>Save Reply</span>
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
