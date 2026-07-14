import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, CheckCircle, Zap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { COLORS } from '../../utils/constants';

const PWAInstallPrompt = () => {
  const { dark } = useTheme();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [installStatus, setInstallStatus] = useState('idle'); // idle, installing, installed

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = {
    background: dark ? COLORS.cardDark : COLORS.cardLight,
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
  };

  // Check if app is already installed
  useEffect(() => {
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      if (isStandalone) {
        setIsInstalled(true);
        setIsVisible(false);
        return true;
      }
      return false;
    };

    if (checkInstalled()) return;

    // Check for iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // Show install prompt after 10 seconds
    const timeout = setTimeout(() => {
      if (!checkInstalled() && !isIOSDevice) {
        setShowPrompt(true);
      } else if (isIOSDevice && !checkInstalled()) {
        setShowIOSInstructions(true);
      }
    }, 10000);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  // Listen for beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Auto-show the prompt after 10 seconds
      setTimeout(() => {
        if (!isInstalled && !window.matchMedia('(display-mode: standalone)').matches) {
          setShowPrompt(true);
        }
      }, 10000);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setShowIOSInstructions(false);
      setIsVisible(false);
      setInstallStatus('installed');
      // Show success message
      setTimeout(() => {
        setInstallStatus('idle');
      }, 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Listen for custom trigger event from footer
    const handleTriggerInstall = () => {
      if (deferredPrompt) {
        showInstallPrompt();
      } else if (isIOS) {
        setShowIOSInstructions(true);
      } else {
        // Fallback - show manual instructions
        setShowPrompt(true);
      }
    };

    window.addEventListener('trigger-install', handleTriggerInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('trigger-install', handleTriggerInstall);
    };
  }, [deferredPrompt, isInstalled, isIOS]);

  const showInstallPrompt = async () => {
    if (!deferredPrompt) return;
    
    setInstallStatus('installing');
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const result = await deferredPrompt.userChoice;
    
    if (result.outcome === 'accepted') {
      console.log('User accepted the install prompt');
      setInstallStatus('installed');
      setIsInstalled(true);
      setShowPrompt(false);
      setIsVisible(false);
      
      // Hide after showing success
      setTimeout(() => {
        setInstallStatus('idle');
      }, 3000);
    } else {
      console.log('User dismissed the install prompt');
      setInstallStatus('idle');
      // Show again after 30 seconds if dismissed
      setTimeout(() => {
        if (!isInstalled) {
          setShowPrompt(true);
        }
      }, 30000);
    }
    // Clear the deferred prompt
    setDeferredPrompt(null);
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await showInstallPrompt();
    } else if (isIOS) {
      setShowIOSInstructions(true);
    } else {
      // For browsers without beforeinstallprompt, show manual instructions
      setShowPrompt(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setIsVisible(false);
    // Show again after 5 minutes if dismissed
    setTimeout(() => {
      if (!isInstalled && !window.matchMedia('(display-mode: standalone)').matches) {
        setShowPrompt(true);
        setIsVisible(true);
      }
    }, 300000);
  };

  const handleIOSDismiss = () => {
    setShowIOSInstructions(false);
    setIsVisible(false);
    setTimeout(() => {
      if (!isInstalled && !window.matchMedia('(display-mode: standalone)').matches) {
        setShowIOSInstructions(true);
        setIsVisible(true);
      }
    }, 300000);
  };

  // Don't show if already installed
  if (isInstalled || !isVisible) return null;

  // iOS Install Instructions
  if (isIOS && showIOSInstructions) {
    return (
      <div className="fixed bottom-20 left-4 right-4 z-50 sm:left-1/2 sm:transform sm:-translate-x-1/2 sm:max-w-md animate-slide-up">
        <div 
          className="rounded-2xl border shadow-2xl p-4 sm:p-5"
          style={cardStyle}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <span 
                className="h-10 w-10 rounded-full flex items-center justify-center shrink-0"
                style={{ background: '#3B82F622' }}
              >
                <Smartphone size={20} style={{ color: '#3B82F6' }} />
              </span>
              <div>
                <h3 className="text-sm font-bold" style={{ color: textColor }}>
                  📱 Install on iPhone
                </h3>
                <p className="text-[11px]" style={{ color: muted }}>
                  Tap the share button then "Add to Home Screen"
                </p>
              </div>
            </div>
            <button 
              onClick={handleIOSDismiss}
              className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors"
              style={{ color: muted }}
            >
              <X size={16} />
            </button>
          </div>
          
          <div className="flex items-center justify-center gap-3 py-3">
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl">📱</span>
              <span className="text-[10px]" style={{ color: muted }}>1. Tap Share</span>
            </div>
            <span className="text-xl" style={{ color: muted }}>→</span>
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl">⬆️</span>
              <span className="text-[10px]" style={{ color: muted }}>2. Scroll Down</span>
            </div>
            <span className="text-xl" style={{ color: muted }}>→</span>
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl">➕</span>
              <span className="text-[10px]" style={{ color: muted }}>3. Add to Home</span>
            </div>
          </div>
          
          <button
            onClick={handleIOSDismiss}
            className="w-full py-2.5 rounded-xl text-sm font-semibold border"
            style={{ 
              borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
              color: textColor,
              background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
            }}
          >
            Got it
          </button>
        </div>
      </div>
    );
  }

  // Android/Chrome Install Prompt
  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 sm:left-1/2 sm:transform sm:-translate-x-1/2 sm:max-w-md animate-slide-up">
      <div 
        className="rounded-2xl border shadow-2xl p-4 sm:p-5"
        style={cardStyle}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span 
              className="h-10 w-10 rounded-full flex items-center justify-center shrink-0"
              style={{ background: '#3B82F622' }}
            >
              <Download size={20} style={{ color: '#3B82F6' }} />
            </span>
            <div>
              <h3 className="text-sm font-bold" style={{ color: textColor }}>
                {installStatus === 'installing' ? 'Installing...' : 'Install App'}
              </h3>
              <p className="text-[11px]" style={{ color: muted }}>
                {installStatus === 'installing' 
                  ? 'Please confirm the installation' 
                  : 'Get faster access with the app'}
              </p>
            </div>
          </div>
          <button 
            onClick={handleDismiss}
            className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors"
            style={{ color: muted }}
          >
            <X size={16} />
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-3 text-center text-[10px]">
          <div>
            <span className="text-xl block">⚡</span>
            <span style={{ color: muted }}>Faster Load</span>
          </div>
          <div>
            <span className="text-xl block">📶</span>
            <span style={{ color: muted }}>Works Offline</span>
          </div>
          <div>
            <span className="text-xl block">🏠</span>
            <span style={{ color: muted }}>Home Screen</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleInstallClick}
            disabled={installStatus === 'installing'}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            style={{ background: installStatus === 'installed' ? '#22C55E' : '#3B82F6' }}
          >
            {installStatus === 'installing' && (
              <span className="animate-spin">⏳</span>
            )}
            {installStatus === 'installed' ? (
              <>
                <CheckCircle size={16} />
                Installed!
              </>
            ) : installStatus === 'installing' ? (
              'Installing...'
            ) : (
              <>
                <Download size={16} />
                Install Now
              </>
            )}
          </button>
          <button
            onClick={handleDismiss}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold border hover:bg-black/5 transition-colors"
            style={{ 
              borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
              color: muted 
            }}
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;