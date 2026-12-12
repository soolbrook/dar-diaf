import { FormEvent, useState } from 'react';
import { ArrowLeft, Globe, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGES } from '../../i18n/translations';
import { adminFetch, StaffUser } from '../api';
import { ADMIN_I18N } from '../i18n';

const LOGIN_INPUT_CLS =
  'w-full px-3.5 py-2.5 bg-[#0F1B1B] border border-white/15 rounded-[4px] text-sm text-[#F7F3E9] placeholder:text-[#787670] focus:border-[#D2B484] focus:outline-none [color-scheme:dark]';
const LOGIN_LABEL_CLS =
  'block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#C8C5BE] mb-1.5';
const LOGIN_BTN_CLS =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold tracking-[0.1em] uppercase rounded-[4px] hover:bg-[#DFC69B] disabled:opacity-50 transition-colors';

export function AdminLogin({
  onSuccess,
  onBackToSite,
}: {
  onSuccess: (user: StaffUser) => void;
  onBackToSite: () => void;
}) {
  const { language, setLanguage } = useLanguage();
  const t = ADMIN_I18N[language];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await adminFetch<{ user: StaffUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onSuccess(data.user);
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1B1B] text-[#F7F3E9] flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden">
      {/* Subtle architectural burgundy radial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(25,45,45,0.45)_0%,rgba(15,27,27,0.85)_48%,rgba(7,14,14,1)_100%)]"
      />

      {/* Top Bar: Back to Website + Language Switcher */}
      <div className="relative z-10 mx-auto w-full max-w-5xl flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#C8C5BE] hover:text-[#D2B484] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{t.login.backToWebsite}</span>
        </button>

        <div className="flex items-center gap-1.5 bg-[#070E0E]/90 border border-white/10 rounded-[4px] p-1">
          <Globe className="h-3.5 w-3.5 text-[#D2B484] mx-1.5" />
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`px-2 py-1 text-[11px] font-semibold rounded-[3px] transition-colors ${
                language === l.code
                  ? 'bg-[#D2B484] text-[#0F1B1B]'
                  : 'text-[#B8B6B0] hover:text-[#F7F3E9]'
              }`}
            >
              {l.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Centered Authentication Card */}
      <div className="relative z-10 mx-auto w-full max-w-md my-auto py-8">
        <div className="rounded-2xl bg-[#0A1313]/92 backdrop-blur-xl border border-[#D2B484]/20 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] p-7 sm:p-10">
          {/* Centered Hotel Dar Diaf Brand Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src="/assets/media/dar-diaf-logo.png"
              alt="Hotel Dar Diaf"
              className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_4px_16px_rgba(210,180,132,0.28)]"
            />
            <div className="mt-4 h-px w-12 bg-gradient-to-r from-transparent via-[#D2B484]/70 to-transparent" />
            <p className="mt-4 text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
              {t.login.eyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-3xl text-[#F7F3E9] font-normal">
              {t.login.title}
            </h1>
            <p className="mt-2 text-sm text-[#C8C5BE] leading-relaxed">
              {t.login.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="px-4 py-3 text-sm text-rose-200 bg-rose-950/50 border border-rose-500/35 rounded-[4px]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className={LOGIN_LABEL_CLS}>
                {t.login.email}
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8E8C86] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  dir="ltr"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@dardiafhotel.com"
                  className={`${LOGIN_INPUT_CLS} ps-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className={LOGIN_LABEL_CLS}>
                {t.login.password}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#8E8C86] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`${LOGIN_INPUT_CLS} ps-10`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`${LOGIN_BTN_CLS} w-full py-3.5 min-h-[46px]`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.login.signingIn}</span>
                </>
              ) : (
                <span>{t.login.signIn}</span>
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-white/10 flex items-start gap-3 text-xs text-[#9E9B94]">
            <ShieldCheck className="h-4 w-4 text-[#D2B484] shrink-0 mt-0.5" />
            <p>{t.login.securityNote}</p>
          </div>
        </div>
      </div>

      {/* Centered Footer */}
      <p className="relative z-10 text-[11px] text-[#9E9B94] text-center">
        © {new Date().getFullYear()} Hotel Dar Diaf · Bouchaoui 3, Chéraga, Algiers
      </p>
    </div>
  );
}
