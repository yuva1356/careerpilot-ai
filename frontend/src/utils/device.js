import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

export const isNativePlatform = () => {
  return Capacitor.isNativePlatform();
};

export const getPlatform = () => {
  return Capacitor.getPlatform(); // 'android', 'ios', or 'web'
};

export const configureNativeStatusBar = async (isDarkMode = false) => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setStyle({
      style: isDarkMode ? Style.Dark : Style.Light,
    });
    
    // Set background color for Android status bar
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({
        color: isDarkMode ? '#0f172a' : '#0d9488',
      });
    }
  } catch (err) {
    console.debug('StatusBar configuration not supported in current environment:', err);
  }
};
