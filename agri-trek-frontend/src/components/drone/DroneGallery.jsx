import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectCoverflow } from 'swiper/modules';
import { Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';

const DroneGallery = ({ images, title }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-48 bg-[#0d0e10] flex items-center justify-center rounded-2xl border border-white/5">
        <p className="text-[#bbcabf]">No {title?.toLowerCase() || 'images'} available.</p>
      </div>
    );
  }

  const openLightbox = (img) => {
    setCurrentImage(img);
    setLightboxOpen(true);
  };

  return (
    <div className="w-full">
      <h3 className="text-white font-bold mb-4">{title || 'Media Gallery'}</h3>
      <Swiper
        modules={[Navigation, Pagination, Autoplay, EffectCoverflow]}
        effect="coverflow"
        coverflowEffect={{
          rotate: 0,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: false,
        }}
        spaceBetween={16}
        slidesPerView={'auto'}
        centeredSlides={true}
        navigation
        pagination={{ clickable: true }}
        className="w-full pb-8"
      >
        {images.map((img, idx) => (
          <SwiperSlide key={idx} style={{ width: '300px' }}>
            <div 
              className="relative rounded-2xl overflow-hidden group cursor-pointer border border-white/10 aspect-video"
              onClick={() => openLightbox(img)}
            >
              <img src={img} alt={`Gallery item ${idx}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Maximize2 className="text-white" size={24} />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[600] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button 
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            >
              <X size={24} />
            </button>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={currentImage} 
              alt="Fullscreen view" 
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DroneGallery;
