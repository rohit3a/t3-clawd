/*
  T3 Clawd health check. Local only: it reads the page it runs in and sends nothing anywhere.

  How to use
  1. Open T3 Code with T3 Clawd active (desktop: View > Toggle Developer Tools,
     or the web app in a browser), then open the console.
  2. Paste this whole file and press Enter. It checks the current screen.
  3. Visit other screens (a chat, Settings, the model picker, the command
     palette, the right panel) and run  clawdCheck()  on each.
  4. Run  clawdCheck.report()  for theme selectors that matched nothing on
     any screen you checked. Those are the ones to look at after a T3 update.
     clawdCheck.reset() starts over.

  Each run also measures the model picker (if open) and the sidebar.
*/
(() => {
  const KEY = "t3-clawd-check";
  const STATE = /:(hover|active|focus|focus-within|focus-visible|target|disabled|checked)(?![\w-])/g;
  const PSEUDO_EL = /::?(before|after|marker|selection|placeholder|-webkit-scrollbar(-thumb|-track)?)(?![\w-])/g;

  const findSheet = () => {
    const sheets = [...document.adoptedStyleSheets, ...document.styleSheets];
    for (const s of sheets) {
      try {
        if ([...s.cssRules].some((r) => r.cssText.includes('T3 Code home'))) return s;
      } catch {}
    }
    return null;
  };

  // Flatten nested rules into full selectors.
  const collect = (rules, parent, out) => {
    for (const r of rules) {
      if (r instanceof CSSStyleRule) {
        const own = r.selectorText;
        const full = parent == null ? own
          : own.includes("&") ? own.replaceAll("&", `:is(${parent})`)
          : `:is(${parent}) ${own}`;
        out.push(full);
        if (r.cssRules?.length) collect(r.cssRules, full, out);
      } else if (r.cssRules) {
        collect(r.cssRules, parent, out);
      }
    }
    return out;
  };

  const testable = (sel) =>
    sel.replace(PSEUDO_EL, "").replace(STATE, "").replace(/:not\(\s*\)/g, "").replace(/:is\(\s*\)/g, "*").trim() || "*";

  // Split a selector list on top-level commas only.
  const splitList = (sel) => {
    const parts = [];
    let depth = 0, start = 0, quote = null;
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (quote) { if (c === quote) quote = null; continue; }
      if (c === '"' || c === "'") quote = c;
      else if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      else if (c === "," && depth === 0) { parts.push(sel.slice(start, i).trim()); start = i + 1; }
    }
    parts.push(sel.slice(start).trim());
    return parts;
  };

  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (m) => sessionStorage.setItem(KEY, JSON.stringify(m));

  const box = (el) => el?.getBoundingClientRect();

  const measurePicker = () => {
    const content = document.querySelector("[data-model-picker-content]");
    if (!content) return null;
    const providers = [...content.querySelectorAll("[data-model-picker-provider]")].map((p) => Math.round(box(p).height));
    const list = content.querySelector("[role=listbox]");
    const scroller = list?.firstElementChild;
    const effort = document.querySelector("[data-model-picker-effort]");
    const levels = [...(effort?.querySelectorAll("[data-effort-level]") || [])];
    const rows = new Set(levels.map((l) => Math.round(box(l).top))).size;
    return {
      providerHeights: providers,
      providersSquashed: providers.some((h) => h < 24),
      listOverlapsEffort: list && effort ? box(list).bottom - box(effort).top > 1 : null,
      listScrolls: scroller ? scroller.scrollHeight > scroller.clientHeight + 1 : null,
      effortRows: levels.length ? rows : 0,
    };
  };

  const measureSidebar = () => {
    const items = [...document.querySelectorAll("[data-slot=sidebar] li[data-thread-item]")]
      .filter((li) => li.offsetParent)
      .map((li) => box(li));
    let overlaps = 0;
    items.sort((a, b) => a.top - b.top);
    for (let i = 1; i < items.length; i++) if (items[i].top < items[i - 1].bottom - 1) overlaps++;
    const order = [...document.querySelectorAll("[data-slot=sidebar] li[data-sidebar-section]")]
      .filter((li) => li.offsetParent)
      .sort((a, b) => box(a).top - box(b).top)
      .map((li) => li.dataset.sidebarSection)
      .filter((s, i, a) => s !== a[i - 1]);
    return { visibleRows: items.length, overlaps, sectionOrder: order };
  };

  const run = () => {
    const sheet = findSheet();
    if (!sheet) { console.warn("T3 Clawd CSS not found. Is the theme active?"); return; }
    const selectors = [...new Set(collect(sheet.cssRules, null, []).flatMap(splitList))];
    const seen = load();
    let matched = 0;
    for (const sel of selectors) {
      let hit = false;
      try { hit = !!document.querySelector(testable(sel)); } catch { hit = "invalid"; }
      if (hit === "invalid") seen[sel] = seen[sel] || "invalid";
      else if (hit) { seen[sel] = true; matched++; }
      else if (!(sel in seen)) seen[sel] = false;
    }
    save(seen);
    const result = {
      screen: location.pathname,
      selectors: selectors.length,
      matchedHere: matched,
      picker: measurePicker(),
      sidebar: measureSidebar(),
    };
    console.log("T3 Clawd check", result);
    return result;
  };

  run.report = () => {
    const seen = load();
    const never = Object.keys(seen).filter((k) => seen[k] === false);
    const invalid = Object.keys(seen).filter((k) => seen[k] === "invalid");
    console.log(`T3 Clawd: ${never.length} selectors never matched, ${invalid.length} not testable`);
    if (never.length) console.table(never.map((s) => ({ selector: s })));
    return { never, invalid };
  };
  run.reset = () => sessionStorage.removeItem(KEY);

  window.clawdCheck = run;
  return run();
})();
