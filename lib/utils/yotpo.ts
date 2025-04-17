/*
/**
 * Utility functions for working with Yotpo widgets
 */

// Define Yotpo types without extending Window
/*
interface YotpoApi {
  refreshWidgets: () => void;
  init: () => void;
  widgets?: {
    refreshWidgets: () => void;
  };
  [key: string]: unknown;
}

// Track the initialization state
let isYotpoInitialized = false;
let isYotpoInitializing = false;
const initializationCallbacks: (() => void)[] = [];
const POLLING_INTERVAL = 300; // Increased from 200ms to 300ms
const MAX_ATTEMPTS = 10; // Reduced from 15 to 10, but we'll be more graceful with failures

/**
 * Initialize Yotpo widgets throughout the page
 */
/*
export function initializeYotpoWidgets() {
  if (typeof window === 'undefined') return false;

  try {
    // Use type assertion for window.yotpo
    const yotpo = (window as unknown as { yotpo?: YotpoApi }).yotpo;

    if (yotpo) {
      console.log('Attempting to refresh Yotpo widgets');

      // Try all possible refresh methods
      try {
        // Method 1: Standard refresh
        if (typeof yotpo.refreshWidgets === 'function') {
          yotpo.refreshWidgets();
        }

        // Method 2: Sometimes used in newer versions
        if (yotpo.widgets && typeof yotpo.widgets.refreshWidgets === 'function') {
          yotpo.widgets.refreshWidgets();
        }

        // Method 3: Init method if available
        if (typeof yotpo.init === 'function') {
          yotpo.init();
        }
      } catch (refreshError) {
        console.warn('Error during Yotpo refresh:', refreshError);
        // Continue even if refresh fails
      }

      isYotpoInitialized = true;

      // Execute any pending callbacks
      while (initializationCallbacks.length > 0) {
        const callback = initializationCallbacks.shift();
        if (callback) callback();
      }

      return true;
    } else {
      console.log('Yotpo object not found on window.');
    }
  } catch (error) {
    console.error('Error initializing Yotpo widgets:', error);
  }

  return false;
}

/**
 * Check if the Yotpo script is loaded
 */
/*
export function isYotpoLoaded(): boolean {
  if (typeof window === 'undefined') return false;

  // More thorough check for the Yotpo script
  const hasYotpoScript = document.querySelector('script[src*="yotpo.com"]') !== null;
  const hasYotpoObject = !!(window as unknown as { yotpo?: YotpoApi }).yotpo;

  return hasYotpoObject && hasYotpoScript;
}

/**
 * Gracefully handle missing Yotpo by applying placeholder stars
 */
/*
export function applyPlaceholderStars() {
  if (typeof document === 'undefined') return;

  // Find all Yotpo elements that should have stars
  const yotpoElements = document.querySelectorAll('.yotpo-widget-instance, .yotpo-bottomline, .yotpo');

  yotpoElements.forEach(el => {
    // Only add placeholders if element is empty (Yotpo hasn't rendered)
    if (el.children.length === 0) {
      const starPlaceholder = document.createElement('div');
      starPlaceholder.className = 'flex items-center';
      starPlaceholder.innerHTML = `
        <div class="flex mr-1">
          <span class="text-yellow-400">★★★★</span><span class="text-gray-300">★</span>
        </div>
        <span class="text-xs text-gray-600">(4/5)</span>
      `;
      el.appendChild(starPlaceholder);
    }
  });
}


/**
 * Ensures Yotpo is initialized with retry mechanism
 * Now with graceful fallback for failures
 */
/*
export function ensureYotpoInitialized(
  callback?: () => void,
  maxAttempts = MAX_ATTEMPTS,
  interval = POLLING_INTERVAL
): void {
  if (typeof window === 'undefined') return;

  // If Yotpo is already initialized, call the callback immediately
  if (isYotpoInitialized && isYotpoLoaded()) {
    if (callback) callback();
    return;
  }

  // Add callback to the queue if provided
  if (callback) {
    initializationCallbacks.push(callback);
  }

  // If we're already initializing, don't start another cycle
  if (isYotpoInitializing) return;

  isYotpoInitializing = true;

  // Poll for Yotpo to be loaded
  let attempts = 0;

  const checkYotpoAndInitialize = () => {
    attempts++;

    // Check if Yotpo is available now
    if (isYotpoLoaded()) {
      const success = initializeYotpoWidgets();

      // If initialization failed but we still have attempts left, try again
      if (!success && attempts < maxAttempts) {
        setTimeout(checkYotpoAndInitialize, interval);
      } else {
        isYotpoInitializing = false;

        // Apply fallbacks if we reached max attempts without success
        if (!success && attempts >= maxAttempts) {
          console.warn(`Yotpo failed to initialize after ${attempts} attempts - using fallback`);
          applyPlaceholderStars();

          // Still execute callbacks even though it failed
          while (initializationCallbacks.length > 0) {
            const callback = initializationCallbacks.shift();
            if (callback) callback();
          }
        }
      }
      return;
    }

    // If we've tried too many times, give up and use fallback
    if (attempts >= maxAttempts) {
      console.warn(`Yotpo failed to initialize after ${maxAttempts} attempts - using fallback`);
      isYotpoInitializing = false;

      // Apply fallback stars
      applyPlaceholderStars();

      // Execute callbacks even though it failed
      while (initializationCallbacks.length > 0) {
        const callback = initializationCallbacks.shift();
        if (callback) callback();
      }

      return;
    }

    // Try again after the interval with increasing interval
    setTimeout(checkYotpoAndInitialize, interval * Math.min(attempts, 3));
  };

  // Start the polling
  checkYotpoAndInitialize();
}
*/
