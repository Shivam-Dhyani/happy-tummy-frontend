/* eslint-env node */
import assert from "node:assert/strict";
import test from "node:test";
import { installKeyboardViewport } from "../src/utils/useKeyboardViewport.js";

class MockElement {
  constructor(type = "text", rect = {top:510, bottom:566}) {
    this.type = type;
    this.rect = rect;
    this.scrolls = [];
  }
  matches() { return !this.readOnly && !this.disabled; }
  getBoundingClientRect() { return this.rect; }
  closest(selector) {
    if (selector === ".MuiFormControl-root") return this;
    if (selector === ".MuiDialogContent-root" || selector === ".MuiDialog-root") return this.content || null;
    return null;
  }
  scrollBy({top}) { this.scrolls.push(top); }
}

function fixture() {
  const classes = new Set(), properties = new Map();
  const root = {
    classList: {
      contains: name => classes.has(name),
      add: name => classes.add(name),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
    },
    style: {
      setProperty: (name, value) => properties.set(name, value),
      removeProperty: name => properties.delete(name),
    },
  };
  const viewport = Object.assign(new EventTarget(), {height:852, offsetTop:0, scale:1});
  const doc = Object.assign(new EventTarget(), {documentElement:root, activeElement:null, querySelectorAll:() => []});
  const win = Object.assign(new EventTarget(), {
    visualViewport:viewport, innerHeight:852, innerWidth:393, navigator:{maxTouchPoints:1},
    HTMLElement:MockElement, matchMedia:() => ({matches:true}), scrolls:[],
    scrollBy({top}) { this.scrolls.push(top); },
    requestAnimationFrame(callback) { callback(); return 1; },
    cancelAnimationFrame() {},
    setTimeout() { return 1; },
    clearTimeout() {},
  });
  const dispose = installKeyboardViewport(win, doc);
  function resize(height, offsetTop = 0) {
    Object.assign(viewport, {height, offsetTop});
    viewport.dispatchEvent(new Event("resize"));
  }
  return {classes, properties, viewport, doc, win, resize, dispose};
}

test("keyboard constrains the dialog and scrolls its content, then restores the viewport", () => {
  const f = fixture();
  const field = new MockElement("password");
  field.content = new MockElement("div", {top:90, bottom:230});
  f.doc.activeElement = field;
  f.resize(330, 15);
  assert(f.classes.has("ht-keyboard-open"));
  assert(f.classes.has("ht-keyboard-short"));
  assert(!f.classes.has("ht-keyboard-page"));
  assert.equal(f.properties.get("--ht-keyboard-height"), "330px");
  assert.equal(f.properties.get("--ht-keyboard-top"), "15px");
  assert(field.content.scrolls[0] > 0);
  assert.equal(f.win.scrolls.length, 0);
  f.resize(852);
  assert.equal(f.classes.size, 0);
  assert.equal(f.properties.size, 0);
  f.dispose();
});

test("focused page inputs are scrolled above the keyboard without affecting desktop or zoom", () => {
  const f = fixture();
  f.doc.activeElement = new MockElement();
  f.resize(320);
  assert(f.classes.has("ht-keyboard-page"));
  assert(f.win.scrolls[0] > 0);
  assert.equal(f.properties.get("--ht-keyboard-inset"), "532px");
  f.resize(852);
  assert.equal(f.classes.size, 0);
  f.doc.activeElement = new MockElement("checkbox");
  f.resize(320);
  assert(!f.classes.has("ht-keyboard-open"));
  f.resize(852);
  f.doc.activeElement = new MockElement();
  f.viewport.scale = 1.5;
  f.resize(400);
  assert(!f.classes.has("ht-keyboard-open"));
  f.viewport.scale = 1;
  f.resize(852);
  f.win.matchMedia = () => ({matches:false});
  f.win.navigator.maxTouchPoints = 0;
  f.resize(330);
  assert(!f.classes.has("ht-keyboard-open"));
  f.dispose();
});

test("cleanup removes viewport state and event listeners", () => {
  const f = fixture();
  f.doc.activeElement = new MockElement();
  f.resize(330);
  assert(f.classes.has("ht-keyboard-open"));
  f.dispose();
  assert.equal(f.classes.size, 0);
  f.resize(320);
  assert.equal(f.classes.size, 0);
});
