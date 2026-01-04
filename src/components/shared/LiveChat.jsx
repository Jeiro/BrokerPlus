import React, { useEffect } from 'react';
import { TAWK_CONFIG } from '../../utils/constants';

const LiveChat = () => {
  useEffect(() => {
    // Only load Tawk.to if enabled and credentials are provided
    if (!TAWK_CONFIG.enabled ||
      TAWK_CONFIG.propertyId === 'YOUR_TAWK_PROPERTY_ID' ||
      TAWK_CONFIG.widgetId === 'YOUR_TAWK_WIDGET_ID') {
      return;
    }

    // Tawk.to integration script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://embed.tawk.to/${TAWK_CONFIG.propertyId}/${TAWK_CONFIG.widgetId}`;
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');

    document.body.appendChild(script);

    return () => {
      // Cleanup: remove script when component unmounts
      try {
        document.body.removeChild(script);

        // Remove Tawk widget if it exists
        const tawkWidget = document.getElementById('tawk-bubble');
        if (tawkWidget) {
          tawkWidget.remove();
        }
      } catch (error) {
        // Ignore cleanup errors
      }
    };
  }, []);

  return null; // This component doesn't render anything visible
};

export default LiveChat;