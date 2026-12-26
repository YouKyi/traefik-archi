// Une seule instance par barre, y compris si un îlot prend le relais du script externe.
const navOwner = Symbol.for("youkyi.attachNav");
const finePointer = "(hover: hover) and (pointer: fine)";

function attachTooltip(root, signal) {
  const bubble = root.querySelector(".yk-tooltip__bubble");
  if (!bubble) return;
  const show = (visible, keyboard = false) => {
    root.toggleAttribute("data-instant", keyboard);
    root.toggleAttribute("data-open", visible);
    bubble.inert = !visible;
  };
  show(false, true);
  root.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse" && matchMedia(finePointer).matches) show(true);
  }, {signal});
  root.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse" && !root.querySelector(":focus-visible")) show(false);
  }, {signal});
  root.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) show(true, true); }, {signal});
  root.addEventListener("focusout", () => show(false, true), {signal});
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !root.hasAttribute("data-open")) return;
    e.preventDefault();
    show(false, true);
  }, {signal});
  document.addEventListener("pointerdown", e => { if (!root.contains(e.target)) show(false); }, {signal});
}

function attachNav(nav, {openOnHover, tooltips = true} = {}) {
  const list = nav.querySelector(":scope > .yk-nav__list");
  if (!list) throw Error("Nav : liste .yk-nav__list absente");
  nav[navOwner]?.();
  const controller = new AbortController();
  const {signal} = controller;
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal});
  const toggle = nav.querySelector(":scope > .yk-nav__toggle");
  const frame = nav.closest(".yk-nav-frame");
  const mouse = matchMedia(finePointer);
  const large = matchMedia("(min-width: 640px)");
  const label = toggle?.dataset.ykLabel || toggle?.textContent;
  const key = "yk.nav.origin";
  let active, passive, timeout, folded;
  const mobileOpen = () => toggle?.getAttribute("aria-expanded") === "true";
  const trigger = group => group.querySelector(".yk-menu__trigger");
  const panel = group => group.querySelector(".yk-menu__list");
  const item = () => {
    const link = list.querySelector('[aria-current="page"]');
    return link?.closest(".yk-nav__group")?.parentElement || link;
  };

  // En verre, une image ou une surface sombre dans les deux thèmes noierait les liens. La face se densifie à mesure
  // qu'elle passe sous la barre ou sous sa liste ouverte : 0 au contact, 1 quand elle atteint le texte, 24 px plus loin.
  function cover() {
    const bar = nav.getBoundingClientRect();
    const bottom = active ? Math.max(bar.bottom, panel(active).getBoundingClientRect().bottom) : bar.bottom;
    let depth = 0;
    for (const el of document.querySelectorAll("img, video, .yk-article__media, .yk-term, .yk-codeblock")) {
      const box = el.getBoundingClientRect();
      if (box.right > bar.left && box.left < bar.right && !nav.contains(el))
        depth = Math.max(depth, Math.min(box.bottom - bar.top, bottom - box.top));
    }
    nav.style.setProperty("--yk-nav-image", Math.min(1, depth / 24));
  }

  function closeGroup(restore = false, instant = true) {
    clearTimeout(timeout);
    if (!active) return;
    const group = active;
    active = null;
    passive = false;
    group.toggleAttribute("data-instant", instant);
    group.removeAttribute("data-open");
    trigger(group).setAttribute("aria-expanded", "false");
    if (restore) trigger(group).focus({preventScroll:true});
    panel(group).inert = true;
    cover();
  }

  function openGroup(group, hover, instant) {
    closeGroup();
    active = group;
    passive = hover;
    group.toggleAttribute("data-instant", instant);
    group.setAttribute("data-open", "");
    trigger(group).setAttribute("aria-expanded", "true");
    panel(group).inert = false;
    cover();
  }

  function mobile(open, restore = false) {
    closeGroup(restore);
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(open));
    list.inert = folded && !open;
    if (frame || nav.classList.contains("yk-nav--compact")) {
      const text = open ? (nav.lang || document.documentElement.lang).startsWith("en") ? "Close" : "Fermer" : label;
      if (toggle.textContent !== text) toggle.textContent = text;
    }
  }

  // Mesurer la ligne dépliée, même quand les liens sont actuellement dans le panneau.
  function overflows() {
    if (folded) list.setAttribute("data-yk-measure", "");
    const css = getComputedStyle(nav);
    const occupied = [...nav.children].filter(el => el !== toggle && el.getClientRects().length);
    const width = occupied.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0)
      + (occupied.length - 1) * (parseFloat(css.columnGap) || 0);
    const available = nav.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    if (folded) list.removeAttribute("data-yk-measure");
    return width > available + 0.5;
  }

  function placeMarker() {
    if (!frame) return;
    const current = item();
    if (folded || !current?.offsetWidth) {
      list.style.removeProperty("--yk-nav-debut");
      list.style.removeProperty("--yk-nav-largeur");
      return;
    }
    const position = el => {
      list.style.setProperty("--yk-nav-debut", el.offsetLeft + "px");
      list.style.setProperty("--yk-nav-largeur", el.offsetWidth + "px");
    };
    if (!list.style.getPropertyValue("--yk-nav-debut")) {
      let previous;
      try {
        const [path, text, time] = JSON.parse(sessionStorage.getItem(key) || "[]");
        if (path === location.pathname) {
          sessionStorage.removeItem(key);
          if (Date.now() - time < 5000) previous = [...list.querySelectorAll(":scope > li:has(.yk-nav__group), :scope > li > a")]
            .find(el => el.textContent === text && el.offsetWidth);
        }
      } catch {}
      list.setAttribute("data-instant", "");
      position(previous || current);
      getComputedStyle(list, "::before").left;
      list.removeAttribute("data-instant");
    }
    position(current);
  }

  function layout() {
    if (signal.aborted || !nav.clientWidth) return;
    const compact = nav.classList.contains("yk-nav--compact");
    const next = compact || !large.matches || Boolean(toggle && overflows());
    if (folded !== next) {
      const initial = folded === undefined;
      const focus = document.activeElement;
      folded = next;
      nav.toggleAttribute("data-yk-folded", folded && Boolean(toggle));
      mobile(initial && folded && mobileOpen(), !folded && active?.contains(focus));
      if (!initial && toggle) {
        if (folded && list.contains(focus)) toggle.focus({preventScroll:true});
        if (!folded && focus === toggle) (item()?.querySelector("button") || item() || list.querySelector("a,button"))?.focus({preventScroll:true});
      }
    }
    for (const group of list.querySelectorAll(".yk-nav__group")) {
      group.classList.toggle("yk-nav__group--inline", folded);
      if (group !== active) panel(group).inert = true;
    }
    placeMarker();
    cover();
  }

  if (toggle) {
    toggle.hidden = false;
    on(toggle, "click", () => {
      toggle.focus({preventScroll:true});
      mobile(!mobileOpen());
    });
  }
  on(nav, "click", e => {
    const link = e.target.closest("a[href]");
    if (link) {
      if (link.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
      const current = item();
      if (frame && !folded && current && link.origin === location.origin && link.pathname !== location.pathname &&
          !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !link.target) {
        try { sessionStorage.setItem(key, JSON.stringify([link.pathname,current.textContent,Date.now()])); } catch {}
      }
      mobile(false);
      return;
    }
    const button = e.target.closest(".yk-menu__trigger");
    const group = button?.closest(".yk-nav__group");
    if (!group) return;
    button.focus({preventScroll:true});
    if (active === group && !passive) closeGroup(false, !e.detail);
    else openGroup(group, false, !e.detail);
  });

  // Le survol ne doit ni déplacer le focus ni refermer une liste parcourue au clavier.
  on(list, "pointerover", e => {
    const group = e.target.closest(".yk-nav__group");
    if (!group || group.contains(e.relatedTarget) || folded || !mouse.matches || e.pointerType !== "mouse" ||
        !(openOnHover ?? nav.hasAttribute("data-yk-hover"))) return;
    if (active === group) clearTimeout(timeout);
    else if (!active || passive) openGroup(group, true, false);
  });
  on(list, "pointerout", e => {
    if (!passive || !active?.contains(e.target) || active.contains(e.relatedTarget) || e.pointerType !== "mouse") return;
    const delay = parseFloat(getComputedStyle(active).getPropertyValue("--yk-duration-nav-close"));
    clearTimeout(timeout);
    timeout = setTimeout(() => closeGroup(false, false), delay);
  });
  const outside = e => {
    if (!nav.contains(e.target) && mobileOpen()) mobile(false);
    else if (active && !active.contains(e.target)) closeGroup();
    else if (active && e.type === "focusin" && panel(active).contains(e.target)) {
      clearTimeout(timeout);
      passive = false;
    }
  };
  on(document, "pointerdown", outside);
  on(document, "focusin", outside);
  on(mouse, "change", () => closeGroup());
  on(document, "keydown", e => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    if (active) {
      const restore = active.contains(document.activeElement);
      closeGroup(restore);
      if (restore) e.preventDefault();
    } else if (mobileOpen()) {
      mobile(false);
      toggle.focus();
      e.preventDefault();
    }
  });

  // Tab reste natif. Flèches, Début, Fin et recherche par initiale sont des raccourcis.
  on(list, "keydown", e => {
    const group = e.target.closest(".yk-nav__group");
    if (!group || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const links = [...panel(group).querySelectorAll('a[href]:not([aria-disabled="true"])')];
    const i = links.indexOf(e.target), n = links.length;
    if (!n) return;
    let j;
    if (e.key === "ArrowDown") j = (i + 1) % n;
    else if (e.key === "ArrowUp") j = i < 0 ? n - 1 : (i + n - 1) % n;
    else if (i < 0) return;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else if (e.key.length === 1 && e.key !== " ") {
      const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
      for (let k=1; k<=n; k++) {
        const index = (i+k)%n;
        const label = links[index].querySelector(".yk-menu__label") || links[index];
        if (plain(label.textContent).startsWith(plain(e.key))) { j=index; break; }
      }
    }
    if (j === undefined) return;
    e.preventDefault();
    if (active !== group) openGroup(group,false,true);
    links[j].focus();
  });

  if (frame) {
    const scroll = () => {
      frame.toggleAttribute("data-defile", window.scrollY > 16);
      cover();
    };
    scroll();
    window.addEventListener("scroll",scroll,{passive:true,signal});
  }
  if (tooltips) for (const root of nav.querySelectorAll(".yk-tooltip")) attachTooltip(root,signal);
  // Le passage des liens sans script à la barre active ne doit pas jouer le fondu de fermeture.
  for (const group of list.querySelectorAll(".yk-nav__group")) group.setAttribute("data-instant", "");
  nav.setAttribute("data-yk-ready","");
  layout();
  // Le repli modifie la hauteur. Attendre la trame suivante pour laisser finir la mesure.
  const observer = new ResizeObserver(() => requestAnimationFrame(layout));
  observer.observe(nav);
  const changes = new MutationObserver(() => {
    if (active && !list.contains(active)) closeGroup();
    layout();
  });
  changes.observe(list,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-current"]});
  changes.observe(nav,{attributes:true,attributeFilter:["lang","class"]});
  on(window,"resize",layout);
  document.fonts?.ready.then(layout);
  if (document.fonts) on(document.fonts,"loadingdone",layout);
  function dispose() {
    if (signal.aborted) return;
    controller.abort();
    observer.disconnect();
    changes.disconnect();
    closeGroup();
    delete nav[navOwner];
    nav.removeAttribute("data-yk-ready");
    nav.removeAttribute("data-yk-folded");
    nav.style.removeProperty("--yk-nav-image");
    if (toggle) toggle.hidden = true;
    list.inert = false;
    for (const group of list.querySelectorAll(".yk-nav__group")) {
      group.classList.remove("yk-nav__group--inline");
      group.removeAttribute("data-instant");
      panel(group).inert = false;
    }
  }
  nav[navOwner] = dispose;
  return dispose;
}

export { attachNav };
