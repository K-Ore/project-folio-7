// Export all UI components for centralized importing - FIXED VERSION
export { default as GlassCard } from './GlassCard';
export { default as LazyImage } from './LazyImage';
export { default as ShinyText } from './ShinyText';
export { default as AnimatedLine } from './AnimatedLine';

// Named aliases for flexibility (different names to avoid conflicts)
export { default as Card } from './GlassCard';
export { default as Lazy } from './LazyImage';
export { default as Shiny } from './ShinyText';
export { default as Line } from './AnimatedLine';



export const MediaComponents = {
  LazyImage: () => import('./LazyImage')
};


export const loadComponent = async (componentName) => {
  const components = {

    GlassCard: () => import('./GlassCard'),
    LazyImage: () => import('./LazyImage'),
    ShinyText: () => import('./ShinyText'),
    AnimatedLine: () => import('./AnimatedLine')
  };
  
  const loader = components[componentName];
  if (!loader) {
    throw new Error(`Component "${componentName}" not found`);
  }
  
  const module = await loader();
  return module.default;
};

// Development helper - FIXED (Remove direct references)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Import components dynamically to avoid reference errors
  Promise.all([
    import('./GlassCard'),
    import('./LazyImage'),
    import('./ShinyText'),
    import('./AnimatedLine')
  ]).then(([
    GlassCard,
    LazyImage,
    ShinyText,
    AnimatedLine
  ]) => {
    window.__SAVI_UI_COMPONENTS__ = {
      GlassCard: GlassCard.default,
      LazyImage: LazyImage.default,
      ShinyText: ShinyText.default,
      AnimatedLine: AnimatedLine.default,
      loadComponent
    };
  });
}
