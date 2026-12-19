/**
 * Geschichtenplayer: auto-advance, timer cancel, rapid switch, teardown.
 * Run: node kids/tools/check-story-album-advance.mjs
 */
import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../../", import.meta.url);
const source = fs.readFileSync(new URL("../story-album-player.js", import.meta.url), "utf8");

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function element() {
  const node = {
    _listeners: {},
    style: {setProperty() {}},
    dataset: {},
    classList: {add() {}, remove() {}, toggle() {}, contains() { return false; }},
    children: [],
    hidden: false,
    value: "0",
    disabled: false,
    textContent: "",
    innerHTML: "",
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    appendChild(child) { this.children.push(child); return child; },
    insertAdjacentElement() {},
    addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); },
    removeEventListener() {},
    querySelector() { return element(); },
    querySelectorAll() { return []; },
    closest() { return element(); },
    toggleAttribute() {},
    focus() {},
    setAttributeNS() {}
  };
  return node;
}

function makeAudio() {
  const el = {
    _listeners: {},
    _src: "",
    currentSrc: "",
    currentTime: 0,
    duration: 8,
    paused: true,
    ended: false,
    muted: false,
    readyState: 1,
    preload: "metadata",
    playCalls: 0,
    loadCalls: 0,
    addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); },
    removeEventListener(type, fn) { this._listeners[type] = (this._listeners[type] || []).filter(item => item !== fn); },
    dispatch(type) { (this._listeners[type] || []).slice().forEach(fn => fn({type, target: this})); },
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute(name) { if (name === "src") { this._src = ""; this.currentSrc = ""; } },
    pause() { this.paused = true; this.dispatch("pause"); },
    play() {
      this.playCalls += 1;
      this.paused = false;
      this.ended = false;
      this.dispatch("play");
      return Promise.resolve();
    },
    load() { this.loadCalls += 1; }
  };
  Object.defineProperty(el, "src", {
    get() { return this._src; },
    set(value) {
      this._src = String(value);
      this.currentSrc = new URL(this._src, "https://dar-al-tawhid.de/kids/").href;
      this.currentTime = 0;
      this.ended = false;
      this.readyState = 1;
      this.dispatch("loadedmetadata");
    }
  });
  return el;
}

function boot() {
  const audio = makeAudio();
  const listeners = {};
  const document = {
    readyState: "complete",
    body: element(),
    documentElement: element(),
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    removeEventListener() {},
    querySelector() { return element(); },
    createElement() { return element(); },
    visibilityState: "visible"
  };
  document.body.appendChild = function(child) { this.children.push(child); return child; };
  const store = new Map();
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    document,
    location: {href: "https://dar-al-tawhid.de/kids/", hash: ""},
    history: {state: null, pushState(state) { this.state = state; }, back() {}},
    navigator: {},
    localStorage: {
      getItem(key) { return store.has(key) ? store.get(key) : null; },
      setItem(key, value) { store.set(key, String(value)); },
      removeItem(key) { store.delete(key); }
    },
    Image: function Image() { this.onload = null; this.onerror = null; },
    requestAnimationFrame(fn) { return setTimeout(fn, 0); },
    MutationObserver: function MutationObserver() { this.observe = function() {}; },
    URL,
    Date,
    Map,
    WeakSet,
    Number,
    Math,
    String,
    Object,
    Promise
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.addEventListener = (type, fn) => { (listeners[type] ||= []).push(fn); };
  sandbox.removeEventListener = () => {};
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, {filename: "kids/story-album-player.js"});
  const stories = [
    {id: "adam", title: "Adam", url: "/kids/assets/prophet-story-audio/adam/story.mp3"},
    {id: "nuh", title: "Nuh", url: "/kids/assets/prophet-story-audio/nuh/story.mp3"},
    {id: "ibrahim", title: "Ibrahim", url: "/kids/assets/prophet-story-audio/ibrahim/story.mp3"}
  ];
  sandbox.DARKidsStoryAlbum.register({
    id: "prophets",
    label: "Die Propheten",
    audio,
    getItems: () => stories,
    openAlbumStory(id) {
      const item = stories.find(entry => entry.id === id);
      if (!item) return false;
      const next = new URL(item.url, sandbox.location.href).href;
      if (audio.currentSrc !== next) audio.src = item.url;
      try { audio.currentTime = 0; } catch (_) {}
      return true;
    },
    dismissAlbumStory() {},
    play() { return audio.play(); },
    stop() { audio.pause(); audio.removeAttribute("src"); audio.load(); }
  });
  return {sandbox, audio, stories};
}

function finish(audio) {
  audio.currentTime = audio.duration;
  audio.paused = true;
  audio.ended = true;
  audio.dispatch("ended");
}

const delay = boot().sandbox.DARKidsStoryAlbum.nextDelayMs;
assert(delay > 0 && delay <= 5000, "auto-advance delay must be at most 5 seconds, got " + delay);

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  const loadsBefore = audio.loadCalls;
  finish(audio);
  await Promise.resolve();
  await Promise.resolve();
  assert(audio.paused, "the gap between stories stays quiet");
  assert(audio.currentSrc.endsWith("/nuh/story.mp3"), "the same element is cued to the next story");
  assert(audio.loadCalls === loadsBefore, "auto-advance must not call audio.load()");
  await new Promise(resolve => setTimeout(resolve, delay + 250));
  assert(!audio.paused, "the next story starts after the calm gap");
  assert(audio.currentTime === 0, "the next story starts at 0:00");
  assert(audio.currentSrc.endsWith("/nuh/story.mp3"), "playback stays on the next story");
  assert(audio.loadCalls === loadsBefore, "starting the next story still reuses the element");
  sandbox.DARKidsStoryAlbum.close();
}

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  finish(audio);
  const calls = audio.playCalls;
  sandbox.DARKidsStoryAlbum.pauseForOtherAudio();
  await new Promise(resolve => setTimeout(resolve, delay + 250));
  assert(audio.paused, "pause cancels the pending auto-advance");
  assert(audio.playCalls === calls, "a cancelled gap must not start audio later");
  sandbox.DARKidsStoryAlbum.close();
}

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  finish(audio);
  const remote = sandbox.DARKidsAudioRemote;
  remote.next();
  const calls = audio.playCalls;
  await new Promise(resolve => setTimeout(resolve, delay + 250));
  assert(audio.playCalls === calls, "manual next cancels the timer without a second start");
  assert(audio.currentSrc.endsWith("/nuh/story.mp3"), "manual next lands on the following story");
  assert(audio.currentTime === 0, "manual next starts at 0:00");
  sandbox.DARKidsStoryAlbum.close();
}

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  const remote = sandbox.DARKidsAudioRemote;
  remote.next();
  remote.next();
  remote.previous();
  assert(audio.currentSrc.endsWith("/nuh/story.mp3"), "rapid switching keeps a single current story");
  assert(!audio.paused, "the last chosen story is the one that plays");
  assert(audio.currentTime === 0, "each switch resets the position");
  const calls = audio.playCalls;
  await new Promise(resolve => setTimeout(resolve, 40));
  assert(audio.playCalls === calls, "stale play calls do not start another story");
  assert(audio.currentSrc.endsWith("/nuh/story.mp3"), "no overlapping source replaces the last choice");
  sandbox.DARKidsStoryAlbum.close();
}

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  sandbox.DARKidsStoryAlbum.close();
  assert(audio.paused, "closing the player stops playback");
  assert(!sandbox.DARKidsStoryAlbum.isActive("prophets"), "closing clears the active session");
}

{
  const {sandbox, audio} = boot();
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 0});
  assert(!audio.paused, "the first story starts");
  const loadsBefore = audio.loadCalls;
  sandbox.DARKidsStoryAlbum.start("prophets", {index: 2});
  await Promise.resolve();
  assert(audio.currentSrc.endsWith("/ibrahim/story.mp3"), "choosing another story swaps the source");
  assert(!audio.paused, "the newly chosen story plays immediately");
  assert(audio.currentTime === 0, "the newly chosen story starts at 0:00");
  assert(audio.loadCalls === loadsBefore, "switching stories must not tear the element down with load()");
  sandbox.DARKidsStoryAlbum.close();
}

console.log("story album advance checks passed", delay);
process.exit(0);
