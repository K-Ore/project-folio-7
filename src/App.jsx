import React, { Suspense, memo } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation/Navigation';
import Hero from './sections/Hero/Hero';
import ContainerManager from './components/ContainerManager/ContainerManager';
import './App.css';

const GlobalLoader = memo(() => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#0f0f23',
    color: 'white'
  }}>
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1rem'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid rgba(255, 255, 255, 0.1)',
        borderTop: '3px solid rgba(255, 255, 255, 0.6)',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }}></div>
      <span>Loading SAVI Portfolio...</span>
    </div>
  </div>
));

const App = memo(() => {
  return (
    <div className="app">
      <Navigation />
      
      <Suspense fallback={<GlobalLoader />}>
        <main className="app-main" role="main">
          <Routes>
            <Route path="/" element={<ContainerManager />} />
            <Route path="/projects/interactive-demos" element={<ContainerManager />} />
            <Route path="/projects/live-projects" element={<ContainerManager />} />
            <Route path="/resume" element={<ContainerManager />} />
            <Route path="/about" element={<Hero />} />
          </Routes>
        </main>
      </Suspense>
    </div>
  );
});

App.displayName = 'App';

export default App;
