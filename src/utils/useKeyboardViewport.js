import { useEffect } from "react";

const editable = (element) => {
  if (!(element instanceof HTMLElement)) return false;
  if (element.isContentEditable) return true;
  return element.matches("textarea:not([readonly]):not([disabled]),input:not([readonly]):not([disabled])") &&
    !["button","checkbox","radio","submit","reset","file","color","range","hidden","date","time","datetime-local","month","week"].includes(element.type) &&
    element.inputMode !== "none";
};

// Keep the whole app aware of the mobile visual viewport. The layout viewport
// can stay full-height even when Android/iOS keyboards cover half the screen.
export default function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return; // Older browsers retain their native focus scrolling.
    const root = document.documentElement;
    const mobile = () => window.matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024);
    let restingHeight = Math.max(viewport.height, window.innerHeight);
    let frame = 0, settle = 0, focusTimer = 0;
    const clear = () => {
      root.classList.remove("ht-keyboard-open", "ht-keyboard-short", "ht-keyboard-page");
      for (const property of ["--ht-keyboard-top","--ht-keyboard-height","--ht-keyboard-inset"]) root.style.removeProperty(property);
    };

    function keepFocusedVisible() {
      if (!root.classList.contains("ht-keyboard-open")) return;
      const field = document.activeElement;
      if (!editable(field)) return;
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
      for (const header of document.querySelectorAll(".MuiAppBar-root,.ht-side")) {
        const rect = header.getBoundingClientRect();
        if (rect.top <= top && rect.bottom > top && rect.bottom < bottom) top = rect.bottom + 8;
      }
      if (bottom <= top) return;
      if (bounds.top < top) window.scrollBy({top:bounds.top-top,behavior:"instant"});
      else if (bounds.bottom > bottom) window.scrollBy({top:Math.min(bounds.bottom-bottom,bounds.top-top),behavior:"instant"});
    }

    function update(ensureVisible) {
      const field = document.activeElement;
      const focused = editable(field);
      const wasOpen = root.classList.contains("ht-keyboard-open");
      const height = viewport.height;
      const zoomed = Math.abs(viewport.scale - 1) > 0.05;
      if (!focused && !wasOpen && !zoomed) restingHeight = Math.max(height, window.innerHeight);
      const shrink = Math.max(restingHeight, window.innerHeight) - height;
      const open = mobile() && !zoomed && (focused || wasOpen) && shrink > 120;
      if (!open) { clear(); return; }
      root.style.setProperty("--ht-keyboard-top", `${Math.max(0,viewport.offsetTop)}px`);
      root.style.setProperty("--ht-keyboard-height", `${height}px`);
      root.style.setProperty("--ht-keyboard-inset", `${Math.max(0,window.innerHeight-height-viewport.offsetTop)}px`);
      root.classList.add("ht-keyboard-open");
      root.classList.toggle("ht-keyboard-short", height < 360);
      root.classList.toggle("ht-keyboard-page", !field?.closest?.(".MuiDialog-root"));
      if (ensureVisible) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(keepFocusedVisible);
        clearTimeout(settle);
        settle = setTimeout(keepFocusedVisible, 250);
      }
    }

    const resize = () => update(true);
    const scroll = () => update(false);
    const focus = () => {
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => update(true), 0);
    };
    const orientation = () => { clear(); restingHeight = Math.max(viewport.height, window.innerHeight); };
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", scroll);
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", orientation);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", focus);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", orientation);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", focus);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(focusTimer);
      clear();
    };
  }, []);
}
