import { useCallback, useEffect, useState, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import HomePillarFront from './HomePillarFront';
import HomePillarBack from './HomePillarBack';
import flipStyles from './HomePillarFlip.module.css';

export default function MobileHeroCarousel({ show, pillarFronts, pillarBacks, onSpeedClick, onSecurityClick, onFeesClick, onValueClick }) {
  const { t } = useTranslation('common');
  const [flippedIndex, setFlippedIndex] = useState(null);
  const longPressTimer = useRef(null);
  const touchStartPos = useRef({ x: 0, y: 0 });
  const didLongPress = useRef(false);
  const autoplayRef = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false })
  );
  
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: 'center',
      skipSnaps: false,
      dragFree: false,
      duration: 40,
      breakpoints: {
        '(min-width: 768px)': { slides: '[data-hero-pillar-slide]' },
        '(min-width: 1024px)': { active: false },
      },
    },
    [autoplayRef.current]
  );
  
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollTo = useCallback(
    (index) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    
    return () => {
      if (emblaApi) emblaApi.destroy();
    };
  }, [emblaApi, onSelect]);

  const heroCards = [
    {
      title: t('home_v2_hero_pillar_1_title', 'Exécution instantanée'),
      image: '/images/Rapidité transactions.png',
      onClick: onSpeedClick,
    },
    {
      title: t('home_v2_hero_pillar_2_title', 'Contrôle des transactions'),
      image: '/images/Contrôle sécurisé des transactions numériques.png',
      onClick: onSecurityClick,
    },
    {
      title: t('home_v2_hero_pillar_3_title', 'Transparence des frais'),
      image: '/images/Transparence des frais en Suisse et Colombie.png',
      onClick: onFeesClick,
    },
    {
      title: t('home_v2_hero_pillar_4_title', 'Stabilité réglementée'),
      image: '/images/Stabilité réglementée.png',
      onClick: onValueClick,
    },
    {
      title: t('home_v2_hero_pillar_5_title', 'Pour qui ?'),
      image: '/images/Pour qui.png',
    },
  ];

  return (
    <div className={`lg:hidden transition-opacity duration-700 delay-300 ${
      show ? 'opacity-100' : 'opacity-0'
    }`}>
      <div className="relative">
        {/* Embla Carousel */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex touch-pan-y">
            {heroCards.map((card, index) => (
              <div
                key={index}
                data-hero-pillar-slide={index < 3 ? '' : undefined}
                className={`flex-[0_0_85%] min-w-0 px-2 md:flex-[0_0_55%] ${index >= 3 ? 'md:hidden' : ''}`}
              >
                <div 
                  className="rounded-xl select-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                  data-home-pillar-card={index < 3 ? index : undefined}
                  role={index < 3 ? 'button' : undefined}
                  tabIndex={index < 3 ? (selectedIndex === index ? 0 : -1) : undefined}
                  aria-label={index < 3 ? pillarFronts[index].title : undefined}
                  aria-pressed={index < 3 ? flippedIndex === index : undefined}
                  onClick={index < 3 ? () => {
                    if (!didLongPress.current) {
                      if (window.matchMedia('(min-width: 768px)').matches) {
                        card.onClick();
                      } else {
                        setFlippedIndex((current) => current === index ? null : index);
                      }
                    }
                    didLongPress.current = false;
                  } : undefined}
                  onKeyDown={index < 3 ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setFlippedIndex((current) => current === index ? null : index);
                    } else if (event.key === 'Escape') {
                      setFlippedIndex(null);
                    }
                  } : undefined}
                  style={{ perspective: '1200px', WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
                  onContextMenu={(e) => e.preventDefault()}
                  onTouchStart={(e) => {
                    const touch = e.touches[0];
                    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
                    didLongPress.current = false;
                    longPressTimer.current = setTimeout(() => {
                      didLongPress.current = true;
                      setFlippedIndex((prev) => prev === index ? null : index);
                    }, 400);
                  }}
                  onTouchMove={(e) => {
                    const touch = e.touches[0];
                    const dx = Math.abs(touch.clientX - touchStartPos.current.x);
                    const dy = Math.abs(touch.clientY - touchStartPos.current.y);
                    if (dx > 10 || dy > 10) {
                      clearTimeout(longPressTimer.current);
                      longPressTimer.current = null;
                    }
                  }}
                  onTouchCancel={() => clearTimeout(longPressTimer.current)}
                  onTouchEnd={() => {
                    clearTimeout(longPressTimer.current);
                    longPressTimer.current = null;
                  }}
                >
                  <div
                    className="relative w-full transition-transform duration-700"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: flippedIndex === index ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    }}
                  >
                    {/* RECTO */}
                    <div
                      className={index < 3 ? flipStyles.frontFace : undefined}
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    >
                      {index < 3 ? (
                        <HomePillarFront image={card.image} imageAlt={card.title} content={pillarFronts[index]} mobile />
                      ) : (
                        <Image
                          src={card.image}
                          alt={card.title}
                          width={600}
                          height={800}
                          className="w-full h-auto object-cover rounded-xl"
                          loading="lazy"
                          unoptimized
                        />
                      )}
                    </div>
                    {/* VERSO */}
                    <div
                      className="home-pillar-back absolute inset-0 flex items-center justify-center rounded-xl"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        background: index < 3 ? undefined : 'linear-gradient(135deg, #0f1a1a 0%, #1a2e2e 50%, #0f1a1a 100%)',
                      }}
                    >
                      {index < 3 ? (
                        <HomePillarBack index={index} content={pillarBacks[index]} />
                      ) : (
                        <span className="text-[28px] font-montserrat font-light tracking-wide text-white/90">
                          Bonjour
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Indicateurs de pagination */}
        <div className="mt-4 flex justify-center gap-2">
          {heroCards.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${index >= 3 ? 'md:hidden' : ''} ${
                index === selectedIndex
                  ? 'bg-white/50 scale-125'
                  : 'bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Aller à la carte ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
