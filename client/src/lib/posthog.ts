import posthog from 'posthog-js';

export function initPostHog() {
  if (typeof window !== 'undefined') {
    posthog.init('phc_S0opO0htP9hWCHBvl4h2CwS96ZvdCS4rQqDcmlzP0Zc', {
      api_host: 'https://app.posthog.com',
      autocapture: true,
      capture_pageview: true,
      capture_pageleave: true,
    });
  }
}

export { posthog };
