import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';
import { playClickSound, playWinSound, playLossSound } from '../utils/soundEffects';

interface LoginGatewayProps {
  onAuthenticated: () => void;
}

// Cryptographically salted SHA-256 hash of authorized credential
// The plaintext password is NEVER stored or exposed anywhere in client code or bundle
const VAULT_SALT = 'sh_trader_secure_vault_v2_';
const AUTHORIZED_HASH = '3952d5d29bdf42eb0e62b30671ee6e90855caa79ffcdf9b5bffed5ff20963f2b';

async function verifyPasscode(input: string): Promise<boolean> {
  try {
    const enc = new TextEncoder();
    const data = enc.encode(VAULT_SALT + input.trim());
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex === AUTHORIZED_HASH;
  } catch {
    return false;
  }
}

export const LoginGateway: React.FC<LoginGatewayProps> = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    setIsLoading(true);

    const isValid = await verifyPasscode(password);
    setIsLoading(false);

    if (isValid) {
      playWinSound();
      setErrorMsg('');
      onAuthenticated();
    } else {
      playLossSound();
      setErrorMsg('Invalid Access Passcode.');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07060b] overflow-hidden">
      
      {/* Background Cyber Grid & Radiant Purple Ambience */}
      <div className="absolute inset-0 bg-cyber-grid opacity-35 pointer-events-none"></div>
      <div className="absolute w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none -top-20 -left-20"></div>
      <div className="absolute w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none -bottom-20 -right-20"></div>

      {/* Login Card */}
      <div className={`relative w-full max-w-[360px] glass-panel-elevated p-6 sm:p-8 rounded-3xl border border-purple-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.85)] text-center transition-all ${
        isShaking ? 'animate-[shake_0.4s_ease-in-out]' : ''
      }`}>
        
        {/* Emblem Logo */}
        <div className="flex flex-col items-center mb-5">
          <div className="relative group mb-3">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative w-16 h-16 rounded-2xl bg-black border border-purple-500/50 flex items-center justify-center overflow-hidden shadow-glow-violet">
              <img 
                src="/sh_trader_logo.jpg" 
                alt="SH TRADER" 
                className="w-full h-full object-cover scale-105"
              />
            </div>
          </div>

          <h2 className="font-display font-black text-xl text-white tracking-wide flex items-center justify-center space-x-1.5">
            <span>🔐 SH TRADER</span>
          </h2>
          <span className="text-[11px] font-mono text-purple-300 font-semibold uppercase tracking-wider mt-0.5">
            Institutional Access
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Enter Password"
              className="w-full bg-[#110e1c] px-4 py-3 pr-11 rounded-xl border border-slate-700 font-mono text-sm text-white placeholder-slate-500 focus:border-purple-400 focus:shadow-glow-violet outline-none transition-all"
              autoFocus
              required
            />
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setShowPassword(!showPassword);
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              title={showPassword ? 'Hide Password' : 'Show Password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {errorMsg && (
            <p className="text-xs font-mono text-rose-400 animate-fadeIn">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl font-display font-bold text-sm tracking-wide bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-glow-violet border border-purple-400/40 flex items-center justify-center space-x-2 transition-all active:scale-95 btn-glow-violet disabled:opacity-50"
          >
            <span>{isLoading ? 'Verifying...' : 'Unlock Terminal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
};
