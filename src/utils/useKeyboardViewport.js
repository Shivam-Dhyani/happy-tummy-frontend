import { useEffect } from "react";

const editable = (element, win) => {
  if (!(element instanceof win.HTMLElement)) return false;
  if (element.isContentEditable) return true;
  return element.matches("textarea:not([readonly]):not([disabled]),input:not([readonly]):not([disabled])") &&
    !["button","checkbox","radio","submit","reset","file","color","range","hidden","date","time","datetime-local","month","week"].includes(element.type) &&
    element.inputMode !== "none";
};

// Keep the whole app aware of the mobile visual viewport. The layout viewport
// can stay full-height even when Android/iOS keyboards cover half the screen.
export function installKeyboardViewport(win = window, doc = document) {
    const viewport = win.visualViewport;
    if (!viewport) return; // Older browsers retain their native focus scrolling.
    const root = doc.documentElement;
    const mobile = () => win.matchMedia("(pointer: coarse)").matches || (win.navigator.maxTouchPoints > 0 && win.innerWidth <= 1024);
    let restingHeight = Math.max(viewport.height, win.innerHeight);
    let frame = 0, settle = 0, focusTimer = 0;
    const clear = () => {
      root.classList.remove("ht-keyboard-open", "ht-keyboard-short", "ht-keyboard-page");
      for (const property of ["--ht-keyboard-top","--ht-keyboard-height","--ht-keyboard-inset"]) root.style.removeProperty(property);
    };

    function keepFocusedVisible() {
      if (!root.classList.contains("ht-keyboard-open")) return;
      const field = doc.activeElement;
      if (!editable(field, win)) return;
      const control = field.closest(".MuiFormControl-root") || field;
      const bounds = control.getBoundingClientRect();
      const dialogContent = field.closest(".MuiDialogContent-root");
      if (dialogContent) {
        const visible = dialogContent.getBoundingClientRect();
        const top = visible.top + 10, bottom = visible.bottom - 10;
        if (bottom <= top) return;
        if (bounds.top < top) dialogContent.scrollBy({top:bounds.top - top, behavior:"instant"});
        else if (bounds.bottom > bottom) dialogContent.scrollBy({top:Math.min(bounds.bottom-bottom,bounds.top-top), behavior:"instant"});
        return;
      }
      let top = viewport.offsetTop + 12;
      const bottom = viewport.offsetTop + viewport.height - 16;
      // Respect sticky app and workspace navigation without counting headers
      // that have scrolled below the focused control.
      for (const header of doc.querySelectorAll(".MuiAppBar-root,.ht-side")) {
        const rect = header.getBoundingClientRect();
        if (rect.top <= top && rect.bottom > top && rect.bottom < bottom) top = rect.bottom + 8;
      }
      if (bottom <= top) return;
      if (bounds.top < top) win.scrollBy({top:bounds.top-top,behavior:"instant"});
      else if (bounds.bottom > bottom) win.scrollBy({top:Math.min(bounds.bottom-bottom,bounds.top-top),behavior:"instant"});
    }

    function update(ensureVisible) {
      const field = doc.activeElement;
      const focused = editable(field, win);
      const wasOpen = root.classList.contains("ht-keyboard-open");
      const height = viewport.height;
      const zoomed = Math.abs(viewport.scale - 1) > 0.05;
      if (!focused && !wasOpen && !zoomed) restingHeight = Math.max(height, win.innerHeight);
      const shrink = Math.max(restingHeight, win.innerHeight) - height;
      const open = mobile() && !zoomed && (focused || wasOpen) && shrink > 120;
      if (!open) { clear(); return; }
      root.style.setProperty("--ht-keyboard-top", `${Math.max(0,viewport.offsetTop)}px`);
      root.style.setProperty("--ht-keyboard-height", `${height}px`);
      root.style.setProperty("--ht-keyboard-inset", `${Math.max(0,win.innerHeight-height-viewport.offsetTop)}px`);
      root.classList.add("ht-keyboard-open");
      root.classList.toggle("ht-keyboard-short", height < 360);
      root.classList.toggle("ht-keyboard-page", !field?.closest?.(".MuiDialog-root"));
      if (ensureVisible) {
        win.cancelAnimationFrame(frame);
        frame = win.requestAnimationFrame(keepFocusedVisible);
        win.clearTimeout(settle);
        settle = win.setTimeout(keepFocusedVisible, 250);
      }
    }

    const resize = () => update(true);
    const scroll = () => update(false);
    const focus = () => {
      win.clearTimeout(focusTimer);
      focusTimer = win.setTimeout(() => update(true), 0);
    };
    const orientation = () => { clear(); restingHeight = Math.max(viewport.height, win.innerHeight); };
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", scroll);
    win.addEventListener("resize", resize);
    win.addEventListener("orientationchange", orientation);
    doc.addEventListener("focusin", focus);
    doc.addEventListener("focusout", focus);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", scroll);
      win.removeEventListener("resize", resize);
      win.removeEventListener("orientationchange", orientation);
      doc.removeEventListener("focusin", focus);
      doc.removeEventListener("focusout", focus);
      win.cancelAnimationFrame(frame);
      win.clearTimeout(settle);
      win.clearTimeout(focusTimer);
      clear();
    };
}

export default function useKeyboardViewport() {
  useEffect(installKeyboardViewport, []);
}
