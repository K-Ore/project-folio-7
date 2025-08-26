🎯 Component Hierarchy & Data Flow
Main App Structure
jsx
App
├── Navigation (Fixed, GlassSurface)
└── HomeContainer (80% width, horizontal scroll container)
    └── ContentSlider
        ├── LandingPage
        │   ├── Hero (CircularText animation)
        │   ├── Skills (GlassCard effects)
        │   ├── Vision (Carousel + GlassCard)
        │   └── Contact
        ├── ProjectsPage
        │   ├── InteractiveDemo (Carousel)
        │   ├── LiveViewProjects
        │   └── DemoPreview (nested page)
        └── ResumePage (DocumentPortal trigger)
⚡ Performance Optimization Strategy
React.lazy Implementation Points
jsx
// 1. Page-level lazy loading
const ProjectsPage = lazy(() => import('./pages/Projects/ProjectsPage'));
const ResumePage = lazy(() => import('./pages/Resume/ResumePage'));
const DemoPreview = lazy(() => import('./pages/Projects/DemoPreview/DemoPreview'));

// 2. Heavy component lazy loading
const CircularText = lazy(() => import('./components/UI/CircularText/CircularText'));
const InteractiveDemo = lazy(() => import('./pages/Projects/components/InteractiveDemo/InteractiveDemo'));
const DocumentPortal = lazy(() => import('./components/Portal/DocumentPortal'));

// 3. Vision carousel items (if heavy)
const CarouselItem = lazy(() => import('./sections/Vision/components/CarouselItem'));
useMemo Opportunities
jsx
// 1. Horizontal scroll calculations
const scrollPositions = useMemo(() => 
  calculateSectionPositions(containerWidth, sections), [containerWidth, sections]
);

// 2. Glass effect calculations
const glassStyles = useMemo(() => 
  generateGlassStyles(theme, opacity), [theme, opacity]
);

// 3. Carousel data processing
const carouselData = useMemo(() => 
  processVisionItems(visionItems), [visionItems]
);

// 4. Animation values
const circularTextAnimation = useMemo(() => 
  calculateCircularPath(radius, text), [radius, text]
);
React.memo Applications
jsx
// 1. Navigation component
const Navigation = memo(function Navigation({ activeSection }) { ... });

// 2. All sections
const Hero = memo(function Hero({ isVisible }) { ... });
const Skills = memo(function Skills({ skills }) { ... });
const Vision = memo(function Vision({ visionItems }) { ... });
const Contact = memo(function Contact({ formData }) { ... });

// 3. Glass components
const GlassSurface = memo(function GlassSurface({ children, variant }) { ... });
const GlassCard = memo(function GlassCard({ title, content }) { ... });

// 4. Carousel items
const CarouselItem = memo(function CarouselItem({ item, isActive }) { ... });
🔄 Navigation & State Management
Horizontal Scroll Navigation
jsx
// Navigation links trigger horizontal movement
const navigateToSection = useCallback((sectionId) => {
  const targetPosition = sectionPositions[sectionId];
  // Smooth horizontal scroll to position
}, [sectionPositions]);
Page Routing Within Container
jsx
// Routes that render inside HomeContainer
const routes = {
  '/': 'LandingPage',
  '/projects': 'ProjectsPage', 
  '/projects/demo/:id': 'DemoPreview',
  '/resume': 'ResumePage'
};
🎨 Special Effects Integration
Glass Morphism Components
GlassSurface: For Navigation bar

GlassCard: For Skills items and Vision carousel cards

Animations
CircularText: Rotating text animation in Hero section

Carousel Effects: In Vision and InteractiveDemo sections

Horizontal Transitions: Between main sections/pages

Portal System
DocumentPortal: Window-in-window effect for Resume documents

DemoPreview: Nested page rendering inside main container

📱 Responsive Considerations
Container Responsiveness
jsx
const containerStyles = useMemo(() => ({
  width: '80%',
  height: '100vh',
  // Responsive breakpoints for mobile
}), [screenSize]);