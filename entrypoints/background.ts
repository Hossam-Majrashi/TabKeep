import { browser } from 'wxt/browser';
import {
  INIT_MESSAGE_TYPE,
  captureLiveSession,
  ensureSessionInitialized,
  handleAllWindowsMaybeClosed,
} from '@/src/lib/autoSave';

export default defineBackground(() => {
  let captureTimer: ReturnType<typeof setTimeout> | null = null;

  const clearPendingCapture = () => {
    if (captureTimer !== null) {
      clearTimeout(captureTimer);
      captureTimer = null;
    }
  };

  const scheduleCapture = (delayMs = 120) => {
    clearPendingCapture();
    captureTimer = setTimeout(() => {
      captureTimer = null;
      void captureLiveSession();
    }, delayMs);
  };

  void ensureSessionInitialized();

  browser.runtime.onStartup.addListener(() => {
    void ensureSessionInitialized();
  });

  browser.runtime.onInstalled.addListener(() => {
    void ensureSessionInitialized();
  });

  browser.runtime.onMessage.addListener((message: unknown) => {
    if (
      message &&
      typeof message === 'object' &&
      (message as { type?: unknown }).type === INIT_MESSAGE_TYPE
    ) {
      return ensureSessionInitialized().then(() => ({ ok: true }));
    }
    return undefined;
  });

  browser.tabs.onCreated.addListener(() => {
    scheduleCapture(100);
  });

  browser.tabs.onUpdated.addListener((_tabId, changeInfo) => {
    if (
      changeInfo.url !== undefined ||
      changeInfo.title !== undefined ||
      changeInfo.status === 'complete'
    ) {
      scheduleCapture(100);
    }
  });

  browser.tabs.onRemoved.addListener((_tabId, removeInfo) => {
    // Do not wipe saved tabs when a tab closes because the whole browser window is closing.
    if (removeInfo.isWindowClosing) return;
    scheduleCapture(200);
  });

  browser.tabs.onMoved.addListener(() => {
    scheduleCapture(150);
  });

  browser.tabs.onAttached.addListener(() => {
    scheduleCapture(150);
  });

  browser.tabs.onDetached.addListener(() => {
    scheduleCapture(150);
  });

  if (browser.windows?.onRemoved) {
    browser.windows.onRemoved.addListener(() => {
      clearPendingCapture();
      void handleAllWindowsMaybeClosed();
    });
  }

  if (browser.runtime.onSuspend) {
    browser.runtime.onSuspend.addListener(() => {
      clearPendingCapture();
      void captureLiveSession();
    });
  }
});
