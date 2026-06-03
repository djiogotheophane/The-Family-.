import React, { useState, useEffect } from 'react';

// Pre-defined set of highly relevant, delicious alternate visuals categorized to keep food pictures super relevant
const CATEGORIZED_IMAGES: Record<string, string[]> = {
  starters: [
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800', // spring rolls
    'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&q=80&w=800', // tom yum
    'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&q=80&w=800', // papaya salad
  ],
  mains: [
    'https://images.unsplash.com/photo-1626804475315-7798725841fe?auto=format&fit=crop&q=80&w=800', // pad thai
    'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&q=80&w=800', // green curry
    'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=800', // red curry
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=800', // pad krapow
  ],
  vegetarian: [
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800', // salad
    'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&q=80&w=800', // tofu cashew
    'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&q=80&w=800', // sticky rice
  ],
  desserts: [
    'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&q=80&w=800', // mango sticky rice
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800', // fruits bowl
  ],
  drinks: [
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800', // thai tea
    'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=800', // elegant cooler drink
  ]
};

interface CyclingImageProps {
  primarySrc: string;
  category: 'starters' | 'mains' | 'vegetarian' | 'desserts' | 'drinks';
  alt: string;
  className?: string;
}

export default function CyclingImage({ primarySrc, category, alt, className = "w-full h-full object-cover" }: CyclingImageProps) {
  const [currentSrc, setCurrentSrc] = useState(primarySrc);

  useEffect(() => {
    // Collect unique images beginning with the primary one
    const categoryList = CATEGORIZED_IMAGES[category] || [];
    const filteredAlternates = categoryList.filter(img => img !== primarySrc);
    const pool = [primarySrc, ...filteredAlternates];

    if (pool.length <= 1) return;

    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % pool.length;
      setCurrentSrc(pool[index]);
    }, 4500 + Math.random() * 2000); // Stagger interval slightly so they don't shift simultaneously

    return () => clearInterval(interval);
  }, [primarySrc, category]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={`${className} transition-all duration-1000 ease-in-out`}
      referrerPolicy="no-referrer"
    />
  );
}
