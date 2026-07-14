import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { COLORS } from '../../utils/constants';
import api from '../../api';

const Carousel = () => {
  const [banners, setBanners] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const timer = useRef(null);

  useEffect(() => {
    fetchBanners();
    return () => clearInterval(timer.current);
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await api.get('/banners');
      setBanners(res.data);
    } catch (error) {
      console.error('Fetch banners error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (banners.length > 1) {
      timer.current = setInterval(() => setIndex((p) => (p + 1) % banners.length), 5000);
    }
    return () => clearInterval(timer.current);
  }, [banners]);

  const goTo = (n) => {
    setIndex(n);
    clearInterval(timer.current);
    timer.current = setInterval(() => setIndex((p) => (p + 1) % banners.length), 5000);
  };

  if (loading) {
    return <div className="w-full rounded-3xl overflow-hidden mb-8 sm:mb-12" style={{ height: '200px', background: '#f0f0f0' }} />;
  }

  if (banners.length === 0) {
    return (
      <div className="w-full rounded-3xl overflow-hidden mb-8 sm:mb-12 flex items-center justify-center" style={{ height: '200px', background: `linear-gradient(120deg, ${COLORS.blue}, ${COLORS.pink})` }}>
        <div className="text-center text-white">
          <h3 className="text-xl font-bold">Welcome to Minion Boys Hostel</h3>
          <p className="text-sm opacity-80">A room, a locker, a whole crew waiting.</p>
        </div>
      </div>
    );
  }

  const slide = banners[index];

  return (
    <div className="relative w-full rounded-3xl overflow-hidden mb-8 sm:mb-12 select-none shadow-lg">
      <div className="relative w-full" style={{ paddingBottom: '33.33%' /* 16:5 ratio */ }}>
        {slide.isTextBanner ? (
          // Text Banner
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: slide.bgColor || COLORS.blue, color: slide.textColor || '#FFFFFF' }}>
            <div className="text-center px-6">
              <h3 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {slide.title}
              </h3>
              <p className="text-sm sm:text-base md:text-lg opacity-90">{slide.subtitle}</p>
              {slide.link && (
                <a href={slide.link} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 px-6 py-2 rounded-full bg-white/20 text-sm font-semibold hover:bg-white/30 transition-colors">
                  Learn More
                </a>
              )}
            </div>
          </div>
        ) : (
          // Image Banner - Auto-fit to container
          <>
            <img
              src={slide.imageUrl}
              alt={slide.title || 'Banner'}
              className="absolute inset-0 w-full h-full object-cover object-center"
              style={{ 
                objectFit: 'cover',
                width: '100%',
                height: '100%',
              }}
            />
            {/* Overlay with text */}
            {(slide.title || slide.subtitle) && (
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-transparent flex items-center px-6 sm:px-12">
                <div className="max-w-[70%] md:max-w-[50%]">
                  {slide.title && (
                    <h3 className="text-white font-extrabold text-xl sm:text-3xl md:text-4xl leading-tight drop-shadow-lg mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {slide.title}
                    </h3>
                  )}
                  {slide.subtitle && (
                    <p className="text-white/90 text-sm sm:text-base md:text-lg leading-snug drop-shadow-md">
                      {slide.subtitle}
                    </p>
                  )}
                  {slide.link && (
                    <a href={slide.link} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 px-5 py-2 rounded-full bg-white/20 backdrop-blur-sm text-sm font-semibold hover:bg-white/30 transition-colors">
                      Learn More →
                    </a>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Navigation buttons */}
      {banners.length > 1 && (
        <>
          <button
            onClick={() => goTo((index - 1 + banners.length) % banners.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-black/30 backdrop-blur flex items-center justify-center hover:bg-black/50 transition-colors z-10"
          >
            <ChevronLeft size={20} color="#fff" />
          </button>
          <button
            onClick={() => goTo((index + 1) % banners.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-black/30 backdrop-blur flex items-center justify-center hover:bg-black/50 transition-colors z-10"
          >
            <ChevronRight size={20} color="#fff" />
          </button>
        </>
      )}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: idx === index ? '24px' : '8px',
                background: idx === index ? '#fff' : 'rgba(255,255,255,0.5)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;