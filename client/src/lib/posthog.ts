import posthog from 'posthog-js';

let isInitialized = false;

export function initPostHog() {
  if (typeof window !== 'undefined' && !isInitialized) {
    const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
    
    if (posthogKey) {
      console.log('Initializing PostHog analytics...');
      posthog.init(posthogKey, {
        api_host: 'https://app.posthog.com',
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: true,
        disable_session_recording: true,
      });
      isInitialized = true;
      console.log('PostHog initialized successfully');
    } else {
      console.warn('PostHog API key not found. Analytics will not be tracked.');
    }
  }
}

export { posthog };
