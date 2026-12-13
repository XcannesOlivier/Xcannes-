import { useCallback, useEffect, useState, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useTranslation } from 'next-i18next';
import HomePillarFront from './HomePillarFront';
import HomePillarBack from './HomePillarBack';
import flipStyles from './HomePillarFlip.module.css';

export default function MobileHeroCarousel({ show, pillarFronts, pillarBacks, pillarFlipLabels, onSpeedClick, onSecurityClick, onFeesClick }) {
  const { t } = useTranslation('common');
  const [flippedIndex, setFlippedIndex] = useState(null);
  const longPressTimer = useRef(null);
  const touchStartPos = useRef({ x: 0, y: 0 });
  const didLongPress = useRef(false);
  const pointerType = useRef(null);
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
                className="flex-[0_0_85%] min-w-0 px-2 md:flex-[0_0_55%]"
              >
                <div 
                  className="rounded-xl select-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                  data-home-pillar-card={index}
                  role="button"
                  tabIndex={selectedIndex === index ? 0 : -1}
                  aria-label={pillarFronts[index].title}
                  aria-pressed={flippedIndex === index}
                  onPointerDown={(event) => { pointerType.current = event.pointerType; }}
                  onClick={(event) => {
                    const isMouse = pointerType.current === 'mouse';
                    const flipBadge = event.target.closest('[data-pillar-flip]');
                    pointerType.current = null;
                    if (!didLongPress.current) {
                      if (!flipBadge && isMouse && window.matchMedia('(min-width: 768px)').matches) {
                        card.onClick();
                      } else {
                        setFlippedIndex((current) => current === index ? null : index);
                      }
                    }
                    didLongPress.current = false;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setFlippedIndex((current) => current === index ? null : index);
                    } else if (event.key === 'Escape') {
                      setFlippedIndex(null);
                    }
                  }}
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
                      className={flipStyles.frontFace}
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    >
                      <HomePillarFront
                        image={card.image}
                        imageAlt={card.title}
                        content={pillarFronts[index]}
                        flipLabel={pillarFlipLabels.front}
                        mobile
                      />
                    </div>
                    {/* VERSO */}
                    <div
                      className={`home-pillar-back absolute inset-0 flex items-center justify-center rounded-xl ${flipStyles.backFace}`}
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <HomePillarBack content={pillarBacks[index]} flipLabel={pillarFlipLabels.back} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Indicateurs de pagination */}
        <div className="mt-6 flex justify-center gap-2 md:mt-4">
          {heroCards.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                index === selectedIndex
                  ? 'bg-white/50 scale-125'
                  : 'bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Aller à la carte ${index + 1}`}
            />
          ))}
        </div>
        <p className="mt-3 text-center text-xs italic text-white/70">
          {t('home_hero_pillar_carousel_hint', 'Swipe to explore · Tap to flip')}
        </p>
      </div>
    </div>
  );
}
