import { useEffect, useRef } from 'react';
import { trackWebsiteVisit } from '../service/api';

const AnalyticsTracker = () => {
  // Ye Ref ensure karega ki React Strict Mode ki wajah se 2 request na jayein.
  // Sirf 1 request jayegi har page load par.
  const hasTracked = useRef(false);

  useEffect(() => {
    const logVisit = async () => {
      // Agar current page load par track ho chuka hai, to ruk jao
      if (hasTracked.current) return;
      
      // Flag true karo taaki duplicate call na ho
      hasTracked.current = true;

      try {
        console.log("Analytics: Sending tracking request...");
        
        // Har refresh par ye call hoga -> Backend me row banegi -> Total count badhega
        await trackWebsiteVisit();
        
        console.log("Analytics: Visit Counted!");
      } catch (error) {
        console.error("Analytics Error:", error);
      }
    };

    logVisit();
  }, []);

  return null;
};

export default AnalyticsTracker;