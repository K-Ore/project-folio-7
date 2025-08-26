// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ViewportProvider } from './contexts/ViewportContext'; // Import ViewportProvider
import './index.css';

// Enhanced Error Boundary Class Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log detailed error information
    console.error('🚨 Application Error:', error);
    console.error('📍 Component Stack:', errorInfo.componentStack);
    console.error('🔍 Error Details:', error.stack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: '#0f0f23',
          color: 'white',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <h1>Something went wrong</h1>
          <pre style={{ 
            color: '#ff6b6b', 
            marginBottom: '1rem',
            maxWidth: '600px',
            overflow: 'auto',
            whiteSpace: 'pre-wrap'
          }}>
            {this.state.error?.toString()}
          </pre>
          
          {/* Show component stack in development */}
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginBottom: '1rem', maxWidth: '800px' }}>
              <summary>Component Stack</summary>
              <pre style={{ 
                color: '#ffa500', 
                fontSize: '0.8rem',
                whiteSpace: 'pre-wrap',
                textAlign: 'left'
              }}>
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          )}
          
          <button
            onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ViewportProvider>
          <App />
        </ViewportProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
