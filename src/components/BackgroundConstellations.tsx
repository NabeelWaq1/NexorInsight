'use client';

import React from 'react';
import { ConstellationSymbol } from './ConstellationSymbol';

export const BackgroundConstellations: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Left */}
      <ConstellationSymbol 
        className="absolute top-[5%] left-[5%] w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] opacity-[0.9]" 
        delay={0}
      />
      {/* Top Right */}
      <ConstellationSymbol 
        className="absolute top-[10%] right-[8%] w-[80px] h-[80px] sm:w-[100px] sm:h-[100px] opacity-[0.85]" 
        delay={1.5}
      />
      {/* Middle Left */}
      <ConstellationSymbol 
        className="absolute top-[45%] left-[2%] w-[90px] h-[90px] sm:w-[110px] sm:h-[110px] opacity-[0.9]" 
        delay={3.2}
      />
      {/* Middle Right */}
      <ConstellationSymbol 
        className="absolute top-[40%] right-[10%] w-[110px] h-[110px] sm:w-[130px] sm:h-[130px] opacity-[0.95]" 
        delay={0.5}
      />
      {/* Bottom Right */}
      <ConstellationSymbol 
        className="absolute top-[80%] right-[5%] w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] opacity-[0.9]" 
        delay={0.8}
      />
      {/* Bottom Left */}
      <ConstellationSymbol 
        className="absolute top-[75%] left-[12%] w-[85px] h-[85px] sm:w-[105px] sm:h-[105px] opacity-[0.85]" 
        delay={2.2}
      />
      {/* Center Top */}
      <ConstellationSymbol 
        className="absolute top-[20%] left-[50%] -translate-x-[50%] w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] opacity-[0.6]" 
        delay={1.2}
      />
      {/* Center Bottom */}
      <ConstellationSymbol 
        className="absolute top-[65%] left-[50%] -translate-x-[50%] w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] opacity-[0.5]" 
        delay={2.8}
      />
    </div>
  );
};
