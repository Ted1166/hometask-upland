import React, { useState } from 'react';
import './App.css';

import Header           from './components/Header';
import Wallet           from './components/Wallet';
import TransactionForm  from './components/TransactionForm';
import BlockchainViewer from './components/BlockchainViewer';
import StatsPanel       from './components/StatsPanel';
import ErrorBoundary    from './components/ErrorBoundary';

import useBlockchain    from './hooks/useBlockchain';
import { mineBlock }   from './api/blockchain.api';

function App() {
  const { chain, stats, loading, error, refresh } = useBlockchain();

  // Active wallet lifted here so TransactionForm can consume it
  const [wallet, setWallet] = useState(null);

  const handleMine = async () => {
    try {
      await mineBlock();
      await refresh();
    } catch (err) {
      console.error('Mining failed:', err.message);
    }
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Loading Blockchain...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Header />

      <main className="app-main">
        {error && (
          <div className="error-banner">
            <p>{error}</p>
          </div>
        )}

        <ErrorBoundary>
          <StatsPanel stats={stats} onMine={handleMine} />
        </ErrorBoundary>

        <ErrorBoundary>
          <Wallet onWalletChange={setWallet} />
        </ErrorBoundary>

        <ErrorBoundary>
          <TransactionForm wallet={wallet} />
        </ErrorBoundary>

        <ErrorBoundary>
          <BlockchainViewer blockchain={chain} />
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default App;