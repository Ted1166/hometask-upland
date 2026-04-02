import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';

// Suppress errors and unhandled promise rejections injected by Chrome
// extensions (e.g. wallet extensions) so they don't trigger React's
// error overlay during development.
window.addEventListener('error', (event) => {
  if (event.filename?.startsWith('chrome-extension://')) {
    event.stopImmediatePropagation();
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const stack   = event.reason?.stack   || '';
  const message = event.reason?.message || '';
  if (
    stack.includes('chrome-extension://') ||
    message.includes('Origin not allowed')
  ) {
    event.stopImmediatePropagation();
    event.preventDefault();
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);