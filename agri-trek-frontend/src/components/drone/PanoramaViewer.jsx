import React from 'react';
import { ReactPhotoSphereViewer } from 'react-photo-sphere-viewer';

const PanoramaViewer = ({ imageUrl }) => {
  if (!imageUrl) {
    return (
      <div className="w-full h-full bg-[#0d0e10] flex items-center justify-center rounded-2xl border border-white/5">
        <p className="text-[#bbcabf]">No panoramic image available.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 relative group">
      <ReactPhotoSphereViewer 
        src={imageUrl} 
        height={'100%'} 
        width={"100%"}
        littlePlanet={false}
        navbar={[
          'zoom',
          'move',
          'download',
          'fullscreen',
        ]}
      />
      <div className="absolute top-4 left-4 bg-[#1b1c1e]/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-white font-bold text-sm pointer-events-none z-10">
        360° Field Inspection
      </div>
      <div className="absolute bottom-16 left-0 right-0 text-center pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity">
         <span className="bg-[#1b1c1e]/80 backdrop-blur-md px-4 py-2 rounded-full text-[#bbcabf] text-sm">
            Drag to look around
         </span>
      </div>
    </div>
  );
};

export default PanoramaViewer;
