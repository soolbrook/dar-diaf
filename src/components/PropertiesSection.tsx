import { useState } from 'react';
import { ArrowRight, MapPin, Clock, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { HOTEL_INFO, PROPERTIES } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { useLanguage } from '../i18n/LanguageContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

const SUBTLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PropertiesSectionProps {
  onBookStay: () => void;
  onInquire: (subject: string) => void;
}

export function PropertiesSection({ onBookStay, onInquire }: PropertiesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(PROPERTIES[0].id);
  const prefersReducedMotion = useReducedMotion();
  const { t, language, localizeProperty } = useLanguage();
  const lx = LUXURY_COPY[language].properties;

  const localizedProperties = PROPERTIES.map(localizeProperty);
  const activeProperty =
    localizedProperties.find((p) => p.id === selectedId) ?? localizedProperties[0];

  return (
    <section
      id="properties"
      className="bg-[#0F1B1B] py-16 sm:py-24 lg:py-28 scroll-mt-16 sm:scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header & Interactive Property Selector */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.7, ease: SUBTLE_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-3 mb-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D2B484]/80" />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
                {lx.chapter}
              </p>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-normal text-[#F7F3E9] tracking-[-0.015em] leading-[1.1]">
              {t.properties.title}
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-[#A9A7A1] leading-relaxed">
              {t.properties.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Hotel Dar Diaf spaces"
            className="flex flex-wrap items-center gap-2"
          >
            {localizedProperties.map((property, index) => {
              const isSelected = property.id === activeProperty.id;
              return (
                <button
                  key={property.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(property.id)}
                  className={`px-4 py-2.5 text-xs font-medium rounded-[4px] transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                    isSelected
                      ? 'bg-[#D2B484] text-[#0F1B1B]'
                      : 'bg-[#0A1313] text-[#B8B6B0] border border-white/10 hover:border-[#D2B484]/40 hover:text-[#F7F3E9]'
                  }`}
                >
                  <span dir="ltr" className="inline-block me-1.5">
                    0{index + 1}.
                  </span>
                  {property.tabLabel}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Asymmetric 2-Column Stretched Architectural Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Primary Media Panel (7 cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.72, delay: prefersReducedMotion ? 0 : 0.08, ease: SUBTLE_EASE }}
            className="lg:col-span-7 relative rounded-lg overflow-hidden border border-white/10 bg-[#0A1313] min-h-[340px] lg:min-h-[480px]"
          >
            <motion.div
              key={activeProperty.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.35 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: SUBTLE_EASE }}
              className="h-full w-full"
            >
              <ResilientImage
                src={activeProperty.image}
                alt={activeProperty.title}
                fallbackTitle={activeProperty.title}
                className={`h-full w-full object-cover ${
                  activeProperty.imagePosition ?? 'object-center'
                }`}
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0F1B1B]/85 via-transparent to-transparent"
            />
            <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#D2B484]">
                  {activeProperty.subtitle}
                </p>
                <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#F7F3E9] font-normal">
                  {activeProperty.title}
                </h3>
              </div>
            </div>
          </motion.div>

          {/* Editorial Details & Concrete Metrics Panel (5 cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.72, delay: prefersReducedMotion ? 0 : 0.16, ease: SUBTLE_EASE }}
            className="lg:col-span-5 flex flex-col justify-between bg-[#0A1313] border border-white/10 rounded-lg p-7 sm:p-9"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#D2B484]">
                {t.properties.overview}
              </p>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#C9C7C1]">
                {activeProperty.description}
              </p>

              <div className="mt-7 space-y-3 text-sm text-[#A1A1AA]">
                <a
                  href={HOTEL_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 hover:text-[#D2B484] transition-colors"
                >
                  <MapPin
                    className="h-4 w-4 text-[#D2B484] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-center gap-1.5">
                    {activeProperty.location}
                    <ExternalLink className="h-3.5 w-3.5 opacity-70 shrink-0" aria-hidden="true" />
                  </span>
                </a>
                <div className="flex items-start gap-3">
                  <Clock
                    className="h-4 w-4 text-[#D2B484] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{activeProperty.hours}</span>
                </div>
              </div>

              {/* Concrete Property Metrics */}
              <div className="mt-8 pt-7 border-t border-white/10 grid grid-cols-3 gap-4">
                {activeProperty.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p
                      dir="ltr"
                      className="font-serif text-xl sm:text-2xl text-[#F7F3E9] tabular-nums inline-block"
                    >
                      {metric.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8E8C86] leading-snug">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-9 pt-6 border-t border-white/[0.07] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBookStay}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold tracking-[0.12em] uppercase rounded-[4px] hover:bg-[#DFC69B] transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>{t.properties.reserveStay}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onInquire(`${t.properties.inquiryPrefix}: ${activeProperty.title}`)
                }
                className="px-5 py-3 bg-[#0A1313] text-[#F7F3E9] text-xs font-semibold tracking-[0.12em] uppercase border border-white/15 rounded-[4px] hover:border-[#D2B484] hover:text-[#D2B484] transition-colors whitespace-nowrap min-h-[44px]"
              >
                {t.properties.inquire}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
