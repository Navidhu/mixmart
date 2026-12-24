import React from 'react';
import { ArrowRight, Flame, Infinity as InfinityIcon } from 'lucide-react';
import {
  type BundleGroup,
  type CatalogEntry,
  type CategoryId,
  type CategoryInfo,
  type CurrencyCode,
  type Product,
} from '../data/storeData';
import { formatPriceRange } from '../utils/store';
import { ScrollReveal, SectionHeading, TiltCard } from './GlitchUI';

interface CatalogSectionProps {
  entries: CatalogEntry[];
  specialDeals?: Product[];
  allCount: number;
  categories: CategoryInfo[];
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onClearSearch: () => void;
  currency: CurrencyCode;
  onOpenProduct: (product: Product) => void;
  onOpenBundle: (bundle: BundleGroup) => void;
  onViewAllProducts?: () => void;
  showHeading?: boolean;
  standalone?: boolean;
}

export function CatalogSection({
  entries,
  specialDeals = [],
  allCount,
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  currency,
  onOpenProduct,
  onOpenBundle,
  onViewAllProducts,
  showHeading = true,
  standalone = false,
}: CatalogSectionProps) {
  const featuredDeal = specialDeals[0];
  const isHomeCapped = !standalone && !searchQuery.trim() && entries.length > 9;
  const visibleEntries = isHomeCapped ? entries.slice(0, 9) : entries;

  return (
    <>
      {/* Special Deals Spotlight Banner (Discord Nitro official artwork) */}
      {featuredDeal && !searchQuery.trim() && !standalone && (
        <ScrollReveal>
          <section id="special-deals" className="relative z-10 container mx-auto px-4 lg:px-8 mb-14 lg:mb-20">
            <div className="chamfer chamfer-accent mm-snow-cap">
              <span className="mm-snow-drift" aria-hidden="true" />
              <div
                className="relative grid md:grid-cols-12 items-center gap-6 p-6 sm:p-8 lg:p-10 corner-inner overflow-hidden"
                style={{
                  background:
                    'radial-gradient(circle at 82% 45%, rgba(217, 70, 239, 0.34), rgba(88, 101, 242, 0.28) 42%, rgba(15, 16, 22, 0.98) 80%)',
                }}
              >
                <div className="md:col-span-7 space-y-4 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 corner-xs bg-accent-500 text-t-accent font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                    <Flame className="size-3.5" />
                    Special Deal · Limited Offer
                  </span>
                  <h2 className="font-mono text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-white">
                    {featuredDeal.name}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200/90 max-w-xl leading-relaxed">
                    {featuredDeal.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <span className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                      {formatPriceRange(featuredDeal.priceLkr, featuredDeal.priceMaxLkr, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(featuredDeal)}
                      className="glitch-btn glitch-btn-primary glitch-btn-sm cursor-pointer inline-flex items-center gap-2"
                    >
                      <span className="anim" aria-hidden="true" />
                      <span>Claim Deal</span>
                      <ArrowRight className="size-4" />
                    </button>
                    {specialDeals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCategory('special-deals');
                          document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="font-mono text-xs uppercase tracking-wider text-slate-200 hover:text-white underline underline-offset-4 cursor-pointer"
                      >
                        View all {specialDeals.length} deals
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 relative flex items-center justify-center min-h-[210px] sm:min-h-[250px]">
                  <img
                    src="/images/mixmart/discord-nitro-gem.webp"
                    alt=""
                    aria-hidden="true"
                    className="w-20 sm:w-24 object-contain absolute start-2 sm:start-6 bottom-2 opacity-90 drop-shadow-[0_12px_28px_rgba(217,70,239,0.55)] -rotate-12 pointer-events-none"
                  />
                  <img
                    src={featuredDeal.image}
                    alt={featuredDeal.name}
                    className="relative z-10 w-52 sm:w-64 lg:w-72 max-h-64 object-contain drop-shadow-[0_20px_42px_rgba(88,101,242,0.55)] transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Categories Filter Pills */}
      <ScrollReveal>
        <section
          id="categories"
          className={`relative z-10 container mx-auto px-4 lg:px-8 ${standalone ? 'pt-12 mb-10' : 'mb-14 lg:mb-20'}`}
        >
          <SectionHeading kicker="MixMart Catalog" lead="Shop by" glitchWord="Category" />
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => onSelectCategory('all')}
              className={`chamfer chamfer-sm chamfer-hover cursor-pointer transition-colors ${
                activeCategory === 'all' ? 'chamfer-accent' : ''
              }`}
            >
              <span
                className={`inline-flex items-center gap-2.5 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  activeCategory === 'all' ? 'text-accent-text' : 'text-t-primary'
                }`}
              >
                <span>All</span>
                <span className="text-t-muted tabular-nums">{allCount}</span>
              </span>
            </button>

            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCategory(active ? 'all' : cat.id)}
                  className={`chamfer chamfer-sm chamfer-hover cursor-pointer transition-colors ${
                    active ? 'chamfer-accent' : ''
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-2.5 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      active ? 'text-accent-text' : 'text-t-primary'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-t-muted tabular-nums">{cat.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {searchQuery.trim() && (
            <div className="mt-5 flex items-center justify-center gap-3 text-xs font-mono text-t-muted">
              <span>
                Filtering by <strong className="text-t-primary">&ldquo;{searchQuery}&rdquo;</strong> ({entries.length}{' '}
                results)
              </span>
              <button
                type="button"
                onClick={onClearSearch}
                className="text-accent-text hover:underline cursor-pointer uppercase tracking-wider"
              >
                Clear
              </button>
            </div>
          )}
        </section>
      </ScrollReveal>

      {/* Product Grid */}
      <section id="products" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
        {showHeading && (
          <ScrollReveal>
            <SectionHeading
              kicker="In stock"
              lead="Our"
              glitchWord="Products"
              subtitle="Discord Boosts, Minecraft Premium Accounts & 6 official Minecraft Capes."
            />
          </ScrollReveal>
        )}

        {entries.length === 0 ? (
          <div className="chamfer max-w-lg mx-auto">
            <div className="p-10 text-center">
              <p className="font-mono text-base uppercase tracking-wider text-t-primary">
                No matching products
              </p>
              <p className="mt-2 text-sm text-t-muted">
                Try clearing your search filter or picking another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  onClearSearch();
                }}
                className="mt-6 glitch-btn glitch-btn-primary glitch-btn-sm"
              >
                <span className="anim" aria-hidden="true" />
                Show all products
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleEntries.map((entry, idx) => {
              if (entry.kind === 'bundle') {
                const b = entry.data;
                return (
                  <ScrollReveal key={b.id} delayMs={Math.min(idx * 45, 270)} className="h-full">
                    <TiltCard className="h-full">
                      <button
                        type="button"
                        onClick={() => onOpenBundle(b)}
                        className="group h-full w-full text-start flex flex-col chamfer chamfer-hover mm-snow-cap cursor-pointer"
                      >
                        <span className="mm-snow-drift" aria-hidden="true" />
                        <div className="relative aspect-video w-full overflow-hidden bg-b-tertiary corner-inner mm-card-shine">
                          {b.collageImages && b.collageImages.length > 0 ? (
                            <div className="w-full h-full grid grid-cols-6 items-center justify-items-center px-2.5 py-3 bg-gradient-to-br from-[#161922] via-[#111319] to-[#1e1624] gap-1">
                              {b.collageImages.map((src, i) => (
                                <img
                                  key={src}
                                  src={src}
                                  alt={`${b.name} ${i + 1}`}
                                  loading="lazy"
                                  className="h-[88%] w-auto object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-110"
                                />
                              ))}
                            </div>
                          ) : (
                            <img
                              src={b.image}
                              alt={b.name}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          )}
                        </div>

                        <div className="flex flex-col flex-1 p-5 sm:p-6">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="inline-flex items-center px-2 py-[0.28rem] corner-xs corner-b corner-b-soft font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] text-accent-text">
                              Bundle
                            </span>
                            <span className="font-mono text-xs text-t-muted tabular-nums">
                              {b.itemCount} capes
                            </span>
                          </div>

                          <h3 className="font-mono text-base sm:text-lg font-bold uppercase tracking-wide text-t-primary mb-2">
                            {b.name}
                          </h3>

                          <p className="font-mono text-lg sm:text-xl font-bold text-t-primary tabular-nums mb-5">
                            {formatPriceRange(b.priceMinLkr, b.priceMaxLkr, currency)}
                          </p>

                          <span className="mt-auto glitch-btn glitch-btn-primary glitch-btn-block">
                            <span className="anim" aria-hidden="true" />
                            View {b.itemCount} capes
                          </span>
                        </div>
                      </button>
                    </TiltCard>
                  </ScrollReveal>
                );
              }

              const p = entry.data;
              const isContain = p.imageFit === 'contain';
              return (
                <ScrollReveal key={p.id} delayMs={Math.min(idx * 45, 270)} className="h-full">
                  <TiltCard className="h-full">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p)}
                      className={`group h-full w-full text-start flex flex-col chamfer chamfer-hover mm-snow-cap cursor-pointer ${
                        !p.inStock ? 'opacity-70' : ''
                      }`}
                    >
                      <span className="mm-snow-drift" aria-hidden="true" />
                      <div
                        className="relative aspect-video w-full overflow-hidden bg-b-tertiary corner-inner mm-card-shine flex items-center justify-center"
                        style={p.imageBg ? { background: p.imageBg } : undefined}
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          loading="lazy"
                          className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                            isContain ? 'object-contain p-3 drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]' : 'object-cover'
                          }`}
                        />
                      </div>

                      <div className="flex flex-col flex-1 p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`inline-flex items-center px-2 py-[0.28rem] corner-xs corner-b font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] ${
                              p.inStock ? 'corner-b-soft text-accent-text' : 'text-error'
                            }`}
                          >
                            {p.inStock ? p.badge ?? 'In stock' : 'Out of stock'}
                          </span>
                          <span className="font-mono text-xs text-t-muted tabular-nums inline-flex items-center">
                            {p.stockCount === null ? (
                              <InfinityIcon className="size-4" aria-label="In stock" />
                            ) : (
                              `[${p.stockCount}]`
                            )}
                          </span>
                        </div>

                        <h3 className="font-mono text-base sm:text-lg font-bold uppercase tracking-wide text-t-primary mb-2">
                          {p.name}
                        </h3>

                        <p className="font-mono text-lg sm:text-xl font-bold text-t-primary tabular-nums mb-5">
                          {formatPriceRange(p.priceLkr, p.priceMaxLkr, currency)}
                        </p>

                        <span className="mt-auto glitch-btn glitch-btn-primary glitch-btn-block">
                          <span className="anim" aria-hidden="true" />
                          {p.inStock ? 'View details' : 'Out of stock · Notify Me'}
                        </span>
                      </div>
                    </button>
                  </TiltCard>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        {isHomeCapped && onViewAllProducts && (
          <div className="mt-10 flex flex-col items-center gap-2.5 text-center">
            <button
              type="button"
              onClick={onViewAllProducts}
              className="glitch-btn glitch-btn-primary cursor-pointer inline-flex items-center gap-2.5 px-7 py-3"
            >
              <span className="anim" aria-hidden="true" />
              <span>View All Products ({entries.length})</span>
              <ArrowRight className="size-4" />
            </button>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-t-muted">
              Showing 9 of {entries.length} items on Home
            </p>
          </div>
        )}
      </section>
    </>
  );
}
