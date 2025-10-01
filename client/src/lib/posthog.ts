import posthog from 'posthog-js';

let isInitialized = false;

export function initPostHog() {
  if (typeof window !== 'undefined' && !isInitialized) {
    posthog.init('phc_S0opO0htP9hWCHBvl4h2CwS96ZvdCS4rQqDcmlzP0Zc', {
      api_host: 'https://app.posthog.com',
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: true,
      disable_session_recording: true,
    });
    isInitialized = true;
  }
}

export { posthog };
