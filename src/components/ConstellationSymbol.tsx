'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ConstellationSymbolProps {
  className?: string;
  delay?: number;
}

export const ConstellationSymbol: React.FC<ConstellationSymbolProps> = ({ className = '', delay = 0 }) => {
  return (
    <motion.svg
      className={`overflow-visible pointer-events-none ${className}`}
      viewBox="0 -30 800 630"
      preserveAspectRatio="xMidYMin meet"
      aria-hidden="true"
      animate={{ 
        x: [0, 15, -15, 0],
        y: [0, -30, 0],
        rotate: [0, 4, -4, 0]
      }}
      transition={{
        duration: 7,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: delay
      }}
    >
      {/* Edges */}
      <motion.g 
        stroke="#0B4A46" 
        strokeWidth="2"
        animate={{ opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: delay }}
      >
        <line x1="462" y1="6" x2="319" y2="84" />
        <line x1="319" y1="84" x2="176" y2="240" />
        <line x1="176" y1="240" x2="202" y2="370" />
        <line x1="202" y1="370" x2="319" y2="474" />
        <line x1="319" y1="474" x2="514" y2="487" />
        <line x1="514" y1="487" x2="605" y2="370" />
        <line x1="605" y1="370" x2="644" y2="214" />
        <line x1="644" y1="214" x2="462" y2="6" />
        
        <line x1="462" y1="6" x2="176" y2="240" />
        <line x1="462" y1="6" x2="605" y2="370" />
        <line x1="319" y1="84" x2="644" y2="214" />
        <line x1="319" y1="84" x2="605" y2="370" />
        <line x1="319" y1="84" x2="319" y2="474" />
        <line x1="176" y1="240" x2="644" y2="214" />
        <line x1="176" y1="240" x2="514" y2="487" />
        <line x1="202" y1="370" x2="605" y2="370" />
        <line x1="319" y1="474" x2="644" y2="214" />
      </motion.g>

      {/* Nodes */}
      <g stroke="none">
        {[
          {x: 462, y: 6, isWhite: false}, 
          {x: 319, y: 84, isWhite: true}, 
          {x: 176, y: 240, isWhite: false}, 
          {x: 202, y: 370, isWhite: false}, 
          {x: 319, y: 474, isWhite: false}, 
          {x: 514, y: 487, isWhite: false}, 
          {x: 605, y: 370, isWhite: true}, 
          {x: 644, y: 214, isWhite: false}
        ].map((pos, i) => (
          <motion.circle 
            key={i}
            cx={pos.x} 
            cy={pos.y} 
            r="16"
            fill={pos.isWhite ? "#FFFFFF" : "#FFD600"}
            animate={{
              scale: [0.9, 1.4, 0.9],
              opacity: pos.isWhite ? [0.6, 1, 0.6] : [0.5, 0.95, 0.5],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: delay + i * 0.2,
            }}
          />
        ))}
      </g>
    </motion.svg>
  );
};
