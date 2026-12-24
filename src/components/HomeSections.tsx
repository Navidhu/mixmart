import React, { useEffect, useState } from 'react';
import { ArrowRight, Plus, Star, User } from 'lucide-react';
import {
  BLOG_POSTS,
  FAQ_ITEMS,
  REVIEWS,
  SPEED_FEATURES,
  type BlogPost,
  type SocialLinkItem,
} from '../data/storeData';
import { ScrollReveal, SectionHeading, SocialGlyph, StoreIcon } from './GlitchUI';

interface HomeSectionsProps {
  socialLinks: SocialLinkItem[];
  productCount: number;
  blogPosts?: BlogPost[];
  onOpenPost: (post: BlogPost) => void;
  onViewAllPosts: () => void;
}

export function HomeSections({
  socialLinks,
  productCount,
  blogPosts = BLOG_POSTS,
  onOpenPost,
  onViewAllPosts,
}: HomeSectionsProps) {
  const [reviewPage, setReviewPage] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const totalReviewPages = Math.max(1, Math.ceil(REVIEWS.length / 4));

  useEffect(() => {
    const id = window.setInterval(() => {
      setReviewPage((prev) => (prev + 1) % totalReviewPages);
    }, 6500);
    return () => window.clearInterval(id);
  }, [totalReviewPages]);

  const visibleReviews = REVIEWS.slice(reviewPage * 4, reviewPage * 4 + 4);

  const activeLinks = socialLinks.filter((l) => l.enabled && l.href.trim());

  const stats = [
    { num: '01', icon: 'box', value: String(productCount), label: 'Catalog items' },
    { num: '02', icon: 'shield', value: '90d', label: 'Max boost warranty' },
    { num: '03', icon: 'card', value: '2', label: 'Local pay methods' },
    { num: '04', icon: 'star', value: '4.9', label: 'Community rating' },
  ];

  return (
    <>
      {/* Features: Built for Gamers */}
      <ScrollReveal>
        <section id="features" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
          <SectionHeading kicker="Why MixMart" lead="Built for" glitchWord="Gamers" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SPEED_FEATURES.map((feat) => (
              <div key={feat.num} className="chamfer chamfer-hover h-full">
                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <span className="size-11 corner-xs bg-b-tertiary border border-border text-accent-text flex items-center justify-center">
                      <StoreIcon name={feat.icon} className="size-5" />
                    </span>
                    <span className="font-mono text-xs text-t-muted tracking-widest">{feat.num}</span>
                  </div>
                  <h3 className="font-mono text-base font-bold uppercase tracking-wider text-t-primary mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-t-muted leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Reviews Carousel: What Buyers Say */}
      <ScrollReveal>
        <section id="feedbacks" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
          <SectionHeading
            kicker="Reviews"
            lead="What"
            glitchWord="Buyers"
            trail="Say"
            subtitle="Verified feedback from MixMart orders."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleReviews.map((review) => (
              <article key={review.id} className="chamfer chamfer-hover flex flex-col h-full">
                <div className="p-5 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`size-3.5 ${
                            n <= review.rating
                              ? 'fill-accent-500 text-accent-500'
                              : 'text-t-muted/50'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-t-muted">
                      {review.date}
                    </span>
                  </div>

                  <p className="inline-flex items-center gap-1.5 font-mono text-xs text-t-primary mb-3">
                    <User className="size-3.5 text-t-muted" />
                    <span>{review.author}</span>
                  </p>

                  <p className="text-sm text-t-muted leading-relaxed mb-4 flex-1">
                    {review.text}
                  </p>

                  {review.reply && (
                    <div className="mb-4 p-2.5 bg-b-tertiary border border-border text-xs text-t-muted">
                      <p className="leading-snug">{review.reply.text}</p>
                      <p className="mt-1 font-mono text-[10px] text-accent-text">
                        - {review.reply.author}, {review.reply.date}
                      </p>
                    </div>
                  )}

                  <div className="pt-3 border-t border-border/80 text-xs text-t-muted font-mono truncate">
                    {review.productLabel}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-7 flex items-center justify-center gap-2" role="tablist" aria-label="Review pages">
            {Array.from({ length: totalReviewPages }, (_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={reviewPage === idx}
                aria-label={`Show review page ${idx + 1}`}
                onClick={() => setReviewPage(idx)}
                className={`size-2 rounded-full transition-colors cursor-pointer ${
                  reviewPage === idx ? 'bg-accent-500' : 'bg-t-muted/40 hover:bg-t-muted'
                }`}
              />
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Stats */}
      <ScrollReveal>
        <section id="stats" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
          <SectionHeading kicker="By the numbers" lead="Trusted" glitchWord="Every Day" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stats.map((stat) => (
              <div key={stat.num} className="chamfer chamfer-hover h-full">
                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <span className="size-11 corner-xs bg-b-tertiary border border-border text-accent-text flex items-center justify-center">
                      <StoreIcon name={stat.icon} className="size-5" />
                    </span>
                    <span className="font-mono text-xs text-t-muted tracking-widest">{stat.num}</span>
                  </div>
                  <p className="font-mono text-3xl sm:text-4xl font-bold text-t-primary tabular-nums mb-1">
                    {stat.value}
                  </p>
                  <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-t-muted">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* FAQ: Common Questions */}
      <ScrollReveal>
        <section id="faq" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
          <SectionHeading
            kicker="Answers"
            lead="Common"
            glitchWord="Questions"
            subtitle="Everything about LKR payments, receipt uploads, and boost warranty."
          />
          <div className="max-w-3xl mx-auto chamfer mm-snow-cap">
            <span className="mm-snow-drift" aria-hidden="true" />
            <ul className="divide-y divide-border/80">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <li key={item.number}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-5 text-start hover:bg-b-primary/35 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-4 sm:gap-5">
                        <span className="font-mono text-xs text-t-muted tracking-widest shrink-0">
                          {item.number}
                        </span>
                        <span className="font-mono text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-t-primary">
                          {item.question}
                        </span>
                      </span>
                      <Plus
                        className={`size-5 text-accent-text shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        isOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <p className="px-5 sm:px-7 pb-5 ps-14 sm:ps-[4.25rem] text-sm text-t-muted leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </ScrollReveal>

      {/* Latest Posts / Guides */}
      <ScrollReveal>
        <section id="blog-posts" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-28">
          <SectionHeading
            kicker="Guides"
            lead="Latest"
            glitchWord="Updates"
            subtitle="Payment guides, cape showcases, and warranty details."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.slice(0, 3).map((post) => {
              const isNitro = post.image.includes('discord-nitro-official');
              const isBoost = post.image.includes('discord-boost-levels');
              const isContain = isNitro || isBoost;
              return (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPost(post)}
                className="group h-full w-full text-start flex flex-col chamfer chamfer-hover mm-snow-cap cursor-pointer"
              >
                <span className="mm-snow-drift" aria-hidden="true" />
                <div
                  className="aspect-video w-full overflow-hidden bg-[#2b2d31] corner-inner mm-card-shine flex items-center justify-center"
                  style={
                    isNitro
                      ? {
                          background:
                            'radial-gradient(circle at 50% 42%, rgba(217, 70, 239, 0.36), rgba(88, 101, 242, 0.34) 48%, rgba(16, 17, 26, 0.98) 88%)',
                        }
                      : undefined
                  }
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                      isContain ? 'object-contain p-4 drop-shadow-[0_12px_28px_rgba(88,101,242,0.5)]' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <span className="inline-block self-start px-2 py-[0.28rem] corner-xs corner-b corner-b-soft font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] text-accent-text mb-3">
                    {post.date}
                  </span>
                  <h3 className="font-mono text-base font-bold uppercase tracking-wide text-t-primary leading-snug mb-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-t-muted leading-relaxed mb-6 flex-1">
                    {post.excerpt}
                  </p>
                  <span className="mt-auto glitch-btn glitch-btn-secondary glitch-btn-block">
                    <span className="anim" aria-hidden="true" />
                    Read guide
                  </span>
                </div>
              </button>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={onViewAllPosts}
              className="text-sm font-medium text-accent-text hover:underline cursor-pointer"
            >
              View all guides
            </button>
          </div>
        </section>
      </ScrollReveal>

      {/* Community Links (Managed from Admin Panel — Discord ONLY by default) */}
      {activeLinks.length > 0 && (
        <ScrollReveal>
          <section id="socials" className="relative z-10 container mx-auto px-4 lg:px-8 mb-20 lg:mb-32">
            <SectionHeading
              kicker="Community"
              lead="Join Our"
              glitchWord="Discord"
              subtitle="Open a ticket, claim your cape, or get fast support on our official server."
            />
            <div className="max-w-2xl mx-auto chamfer">
              <ul className="divide-y divide-border/80">
                {activeLinks.map((s, idx) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target={s.href.startsWith('http') ? '_blank' : undefined}
                      rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="group flex items-center justify-between gap-4 px-5 sm:px-7 py-5 hover:bg-b-primary/40 transition-colors"
                    >
                      <div className="flex items-center gap-4 sm:gap-5">
                        <span className="font-mono text-xs text-t-muted tracking-widest">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-t-muted group-hover:text-accent-text transition-colors">
                          <SocialGlyph name={s.key} className="size-5" />
                        </span>
                        <span className="font-mono text-sm sm:text-base font-bold uppercase tracking-[0.12em] text-t-primary">
                          {s.name}
                        </span>
                      </div>
                      <ArrowRight className="size-4 text-t-muted group-hover:text-accent-text group-hover:translate-x-1 transition-all" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </ScrollReveal>
      )}
    </>
  );
}
