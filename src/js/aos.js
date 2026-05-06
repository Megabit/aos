/**
 * *******************************************************
 * AOS (Animate on scroll) - wowjs alternative
 * made to animate elements on scroll in both directions
 * *******************************************************
 */
import styles from './../sass/aos.scss';

// Modules & helpers
import throttle from 'lodash.throttle';
import debounce from 'lodash.debounce';

import observer from './libs/observer';

import detect from './helpers/detector';
import handleScroll from './helpers/handleScroll';
import prepare from './helpers/prepare';
import elements from './helpers/elements';

/**
 * Private variables
 */
let $aosElements = [];
let initialized = false;
let scrollHandler = null;
let resizeHandler = null;
let orientationChangeHandler = null;
let startEventHandler = null;
let startEventName = null;
let startEventTarget = null;
let passiveEventListenerOptions;

/**
 * Default options
 */
let options = {
  offset: 120,
  delay: 0,
  easing: 'ease',
  duration: 400,
  disable: false,
  once: false,
  mirror: false,
  anchorPlacement: 'top-bottom',
  startEvent: 'DOMContentLoaded',
  animatedClassName: 'aos-animate',
  initClassName: 'aos-init',
  useClassNames: false,
  disableMutationObserver: false,
  throttleDelay: 99,
  debounceDelay: 50
};

// Detect not supported browsers (<=IE9)
// http://browserhacks.com/#hack-e71d8692f65334173fee715c222cb805
const isBrowserNotSupported = () => document.all && !window.atob;

const toCssTime = value => {
  const numberValue = Number(value);
  return isNaN(numberValue) ? value : `${numberValue}ms`;
};

const setStyleProperty = (node, property, value) => {
  if (typeof value === 'undefined' || value === null || !node || !node.style) {
    return;
  }

  node.style.setProperty(property, value);
};

const setGlobalOptions = () => {
  const body = document.querySelector('body');

  if (!body) return;

  body.setAttribute('data-aos-easing', options.easing);
  body.setAttribute('data-aos-duration', options.duration);
  body.setAttribute('data-aos-delay', options.delay);

  setStyleProperty(body, '--aos-duration', toCssTime(options.duration));
  setStyleProperty(body, '--aos-delay', toCssTime(options.delay));
};

const getPassiveEventListenerOptions = () => {
  if (typeof passiveEventListenerOptions !== 'undefined') {
    return passiveEventListenerOptions;
  }

  passiveEventListenerOptions = false;

  try {
    const options = Object.defineProperty({}, 'passive', {
      get() {
        passiveEventListenerOptions = { passive: true };
        return true;
      }
    });

    window.addEventListener('test', null, options);
    window.removeEventListener('test', null, options);
  } catch (e) {}

  return passiveEventListenerOptions;
};

const setupEventListeners = () => {
  if (scrollHandler) {
    window.removeEventListener(
      'scroll',
      scrollHandler,
      getPassiveEventListenerOptions()
    );
  }

  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
  }

  if (orientationChangeHandler) {
    window.removeEventListener('orientationchange', orientationChangeHandler);
  }

  scrollHandler = throttle(() => {
    handleScroll($aosElements);
  }, options.throttleDelay);

  resizeHandler = debounce(refresh, options.debounceDelay, true);
  orientationChangeHandler = debounce(refresh, options.debounceDelay, true);

  window.addEventListener(
    'scroll',
    scrollHandler,
    getPassiveEventListenerOptions()
  );
  window.addEventListener('resize', resizeHandler);
  window.addEventListener('orientationchange', orientationChangeHandler);
};

const removeEventListeners = () => {
  if (scrollHandler) {
    window.removeEventListener(
      'scroll',
      scrollHandler,
      getPassiveEventListenerOptions()
    );
    scrollHandler = null;
  }

  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }

  if (orientationChangeHandler) {
    window.removeEventListener('orientationchange', orientationChangeHandler);
    orientationChangeHandler = null;
  }

  if (startEventHandler && startEventTarget) {
    startEventTarget.removeEventListener(startEventName, startEventHandler);
    startEventHandler = null;
    startEventName = null;
    startEventTarget = null;
  }
};

const setupStartEvent = () => {
  if (startEventHandler && startEventTarget) {
    startEventTarget.removeEventListener(startEventName, startEventHandler);
  }

  const isCustomStartEvent =
    ['DOMContentLoaded', 'load'].indexOf(options.startEvent) === -1;

  startEventName = isCustomStartEvent ? options.startEvent : 'load';
  startEventTarget = isCustomStartEvent ? document : window;
  startEventHandler = () => refresh(true);

  startEventTarget.addEventListener(startEventName, startEventHandler);
};

const initializeScroll = function initializeScroll() {
  // Extend elements objects in $aosElements with their positions
  $aosElements = prepare($aosElements, options);
  // Perform scroll event, to refresh view and show/hide elements
  handleScroll($aosElements);

  return $aosElements;
};

/**
 * Refresh AOS
 */
const refresh = function refresh(initialize = false) {
  // Allow refresh only when it was first initialized on startEvent
  if (initialize) initialized = true;
  if (initialized) initializeScroll();
};

/**
 * Hard refresh
 * create array with new elements and trigger refresh
 */
const refreshHard = function refreshHard() {
  $aosElements = elements();

  if (isDisabled(options.disable) || isBrowserNotSupported()) {
    removeEventListeners();
    observer.remove();
    return disable();
  }

  refresh();
};

/**
 * Disable AOS
 * Remove all attributes to reset applied styles
 */
const disable = function() {
  $aosElements.forEach(function(el, i) {
    el.node.removeAttribute('data-aos');
    el.node.removeAttribute('data-aos-easing');
    el.node.removeAttribute('data-aos-duration');
    el.node.removeAttribute('data-aos-delay');

    if (options.initClassName) {
      el.node.classList.remove(options.initClassName);
    }

    if (options.animatedClassName) {
      el.node.classList.remove(options.animatedClassName);
    }
  });
};

/**
 * Check if AOS should be disabled based on provided setting
 */
const isDisabled = function(optionDisable) {
  return (
    optionDisable === true ||
    (optionDisable === 'mobile' && detect.mobile()) ||
    (optionDisable === 'phone' && detect.phone()) ||
    (optionDisable === 'tablet' && detect.tablet()) ||
    (typeof optionDisable === 'function' && optionDisable() === true)
  );
};

/**
 * Initializing AOS
 * - Create options merging defaults with user defined options
 * - Set attributes on <body> as global setting - css relies on it
 * - Attach preparing elements to options.startEvent,
 *   window resize and orientation change
 * - Attach function that handle scroll and everything connected to it
 *   to window scroll event and fire once document is ready to set initial state
 */
const init = function init(settings) {
  options = Object.assign(options, settings);

  // Create initial array with elements -> to be fullfilled later with prepare()
  $aosElements = elements();

  /**
   * Don't init plugin if option `disable` is set
   * or when browser is not supported
   */
  if (isDisabled(options.disable) || isBrowserNotSupported()) {
    removeEventListeners();
    observer.remove();
    return disable();
  }

  /**
   * Disable mutation observing if not supported
   */
  if (!options.disableMutationObserver && !observer.isSupported()) {
    console.info(`
      aos: MutationObserver is not supported on this browser,
      code mutations observing has been disabled.
      You may have to call "refreshHard()" by yourself.
    `);
    options.disableMutationObserver = true;
  }

  /**
   * Observe [aos] elements
   * If something is loaded by AJAX
   * it'll refresh plugin automatically
   */
  if (!options.disableMutationObserver) {
    observer.ready('[data-aos]', refreshHard);
  }

  /**
   * Set global settings on body, based on options
   * so CSS can use it
   */
  setGlobalOptions();

  /**
   * Handle initializing
   */
  setupStartEvent();

  if (
    (options.startEvent === 'DOMContentLoaded' &&
      ['complete', 'interactive'].indexOf(document.readyState) > -1) ||
    (options.startEvent === 'load' && document.readyState === 'complete')
  ) {
    // Initialize AOS if the configured start event was already fired
    refresh(true);
  }

  /**
   * Refresh plugin on window resize or orientation change
   */
  setupEventListeners();

  return $aosElements;
};

/**
 * Export Public API
 */

export default {
  init,
  refresh,
  refreshHard
};
