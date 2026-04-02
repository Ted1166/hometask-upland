import React, { useState, useCallback } from 'react';
import { generateWallet, fetchBalance } from '../api/blockchain.api';

/**
 * Wallet component.
 *
 * - Calls POST /api/wallets to generate a secp256k1 key pair.
 * - Displays the public key (wallet address) and its confirmed balance.
 * - Stores the private key in local state — it is never sent back to the server.
 * - Exposes the active wallet to the parent via the `onWalletChange` callback
 *   so TransactionForm can sign outgoing transactions.
 *
 * @param {{ onWalletChange: (wallet: { publicKey: string, privateKey: string } | null) => void }} props
 */
function Wallet({ onWalletChange }) {
  const [publicKey,  setPublicKey]  = useState('');
  const [privateKey, setPrivateKey] = useState('');   // never leaves this component
  const [balance,    setBalance]    = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { publicKey: pub, privateKey: priv } = await generateWallet();
      setPublicKey(pub);
      setPrivateKey(priv);
      setBalance(0);
      onWalletChange({ publicKey: pub, privateKey: priv });
    } catch (err) {
      setError('Failed to generate wallet. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [onWalletChange]);

  const handleRefreshBalance = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchBalance(publicKey);
      setBalance(data.balance);
    } catch (err) {
      setError('Failed to fetch balance.');
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  return (
    <div className="wallet-panel">
      <div className="wallet-header">
        <img src="/logo.png" alt="Blockchain Logo" className="wallet-logo" />
        <div className="wallet-title-wrapper">
          <h2>Your Wallet</h2>
          <p className="wallet-subtitle">Secure key management & balance tracking</p>
        </div>
      </div>

      <button onClick={handleGenerate} disabled={loading} className="generate-btn">
        {loading ? 'Generating…' : '🔑 Generate New Wallet'}
      </button>

      {error && <p className="error">{error}</p>}

      {publicKey && (
        <div className="wallet-info">
          <div className="wallet-field">
            <label>Address (Public Key)</label>
            <code className="address">{publicKey}</code>
          </div>

          <div className="wallet-field">
            <label>Private Key</label>
            {/* Private key is shown once so the user can note it down.
                It is stored only in React state and is never sent back
                to the server after the initial generation response. */}
            <code className="private-key">{privateKey}</code>
            <small className="warning">
              ⚠ Store this somewhere safe — it cannot be recovered.
            </small>
          </div>

          <div className="wallet-field balance-row">
            <span>
              Balance: <strong>{balance !== null ? balance : '—'}</strong>
            </span>
            <button onClick={handleRefreshBalance} disabled={loading} className="refresh-btn">
              🔄 Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Wallet;