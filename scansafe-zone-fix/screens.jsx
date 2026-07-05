/* ScanSafe — Main tab screens */

/* Icône nourriture par mots-clés — 2 passes : nom+marque d'abord (prioritaire),
   puis ingrédients. L'ordre des règles privilégie le "type" du produit (chocolat
   avant lait : un produit chocolaté contient du lait, pas l'inverse). Repli: Package. */
function recentFoodIcon(product) {
  if (!product) return "Package";
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const primary = norm(`${product.name} ${product.brand}`);
  const full = primary + " " + norm((product.ingredients || []).join(" "));
  const RULES = [
    [/soda|\bcola\b|limonade|gazeifiee|gazeuse|petillant/, "CupSoda"],
    [/jus de|nectar/, "GlassWater"],
    [/\beau\b/, "GlassWater"],
    [/cafe|\bthe\b|infusion/, "Coffee"],
    [/nutella|tartiner|chocolat|cacao|noisette/, "Cookie"],
    [/biscuit|cookie|gateau|patisserie|madeleine|donut|beignet/, "Cookie"],
    [/bonbon|confiserie|gelifie/, "Candy"],
    [/glace|sorbet/, "IceCreamCone"],
    [/pain|croissant|brioche|viennoiserie/, "Croissant"],
    [/cereale|\bble\b|pates|\briz\b|farine|avoine|muesli/, "Wheat"],
    [/pizza/, "Pizza"],
    [/burger/, "Hamburger"],
    [/sandwich/, "Sandwich"],
    [/poisson|thon|saumon|sardine|crevette|surimi/, "Fish"],
    [/poulet|dinde|volaille/, "Drumstick"],
    [/jambon|porc|charcuterie|saucisse/, "Ham"],
    [/boeuf|viande|steak/, "Beef"],
    [/oeuf/, "Egg"],
    [/soupe|potage|bouillon/, "Soup"],
    [/chips|snack|cracker|popcorn|apero/, "Popcorn"],
    [/salade|legume|epinard|brocoli|haricot/, "Salad"],
    [/carotte/, "Carrot"],
    [/banane/, "Banana"],
    [/yaourt|yogourt|lait|fromage|creme|beurre/, "Milk"],
    [/pomme|fruit|compote|cerise|fraise|orange|citron/, "Apple"],
  ];
  for (const hay of [primary, full]) {
    for (const [re, icon] of RULES) { if (re.test(hay)) return icon; }
  }
  return "Package";
}

function RecentScanRow({ product, date, onClick }) {
  const scoreNumber = Number.isFinite(product.score) ? Math.max(0, Math.min(10, product.score)) : null;
  const score = scoreNumber !== null
    ? String(Math.max(1, Math.min(10, Math.round(scoreNumber))))
    : "—";
  const status = window.SS.STATUS[product.status] || { label: "Statut inconnu", color: "amber" };
  const tone = status.color === "green" ? "safe" : status.color === "red" ? "avoid" : "warn";
  const brandLabel = product.brand || "Produit scanné";

  return (
    <div
      className={`home-recent-row home-recent-row-${tone}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="home-recent-art">
        <ProductImg product={product} alt={product.name || "Produit"} iconName={recentFoodIcon(product)} iconSize={24} iconColor="var(--recent-strong)" iconStroke={2.1} />
      </div>
      <div className="home-recent-content">
        <div className="home-recent-title-row">
          <div className="home-recent-title">{product.name || "Produit"}</div>
        </div>
        <div className="home-recent-meta">
          <span>{brandLabel}{date ? ` · ${date}` : ""}</span>
        </div>
      </div>
      <div className="home-recent-side">
        <span className="alt-row-score" style={{ "--ps": window.SS.getScoreTone(scoreNumber !== null ? scoreNumber : NaN).rgb }}>
          <span className="alt-row-score-num">
            <strong>{scoreNumber !== null ? score : "N/D"}</strong>
            {scoreNumber !== null && <span className="alt-row-score-tot">/10</span>}
          </span>
        </span>
      </div>
      <Icon className="home-recent-chevron" name="ChevronRight" size={18} color="var(--ink3)" stroke={2.2} />
    </div>
  );
}

// ---------------- HOME ----------------
// Icônes 3D des tuiles Accueil : images premium (extraites de la réf. utilisateur, fond transparent)
function GlowStat3DIcon({ tone }) {
  const src = tone === "recalls" ? "./assets/stat-triangle.png"
            : tone === "courses" ? "./assets/stat-basket.png"
            : "./assets/stat-bell.png";
  return <img src={src} alt="" draggable="false" className="home-stat-img" />;
}

function GlowStatsWidgets({ items }) {
  return (
    <div className="home-stat-board" aria-label="Statistiques ScanSafe">
      {items.map((item) => {
        const content = (
          <React.Fragment>
            <span className={`home-stat-icon home-stat-icon-${item.tone}`} aria-hidden="true">
              <GlowStat3DIcon tone={item.tone} />
            </span>
            <span className="home-stat-value">{item.value}</span>
            <span className="home-stat-title">{item.title}</span>
            {item.sub && <span className="home-stat-sub">{item.sub}</span>}
          </React.Fragment>
        );

        return item.onClick ? (
          <button
            key={item.title}
            type="button"
            className={`home-stat-tile home-stat-tile-${item.tone} tappable`}
            onClick={item.onClick}
            aria-label={`Ouvrir ${item.title}`}
          >
            {content}
          </button>
        ) : (
          <div key={item.title} className={`home-stat-tile home-stat-tile-${item.tone}`}>
            {content}
          </div>
        );
      })}
      <style>{`
        .app [data-page="home"] .home-stat-board { display:grid !important; grid-template-columns:repeat(3,1fr) !important; gap:10px !important; align-items:stretch !important; }
        .app [data-page="home"] .home-stat-tile { display:flex !important; flex-direction:column !important; align-items:center !important; justify-content:flex-start !important; text-align:center !important; gap:0 !important; padding:12px 8px 11px !important; border-radius:20px !important; background:#ffffff !important; border:1px solid #EEE7DD !important; box-shadow:0 6px 16px rgba(60,40,20,.06) !important; min-height:0 !important; transition:transform .16s ease, box-shadow .16s ease !important; }
        .app [data-page="home"] .home-stat-tile.tappable { cursor:pointer; -webkit-tap-highlight-color:transparent; }
        .app [data-page="home"] .home-stat-tile.tappable:active { transform:scale(.965) !important; box-shadow:0 3px 10px rgba(60,40,20,.05) !important; }
        .app [data-page="home"] .home-stat-tile-recalls { background:linear-gradient(180deg,#ffffff,#FFF5F4) !important; border-color:#F6E0DD !important; }
        .app [data-page="home"] .home-stat-tile-courses { background:linear-gradient(180deg,#ffffff,#F4FBF6) !important; border-color:#DDEEE2 !important; }
        /* AUCUN pad derrière l'icône : une seule icône visible, rien d'autre */
        .app [data-page="home"] .home-stat-icon,
        .app [data-page="home"] .home-stat-icon-alerts,
        .app [data-page="home"] .home-stat-icon-recalls,
        .app [data-page="home"] .home-stat-icon-courses { width:auto !important; height:48px !important; border:none !important; border-radius:0 !important; display:grid !important; place-items:center !important; margin:0 0 6px !important; background:transparent !important; box-shadow:none !important; }
        .app [data-page="home"] .home-stat-icon::before,
        .app [data-page="home"] .home-stat-icon::after { content:none !important; display:none !important; }
        .app [data-page="home"] .home-stat-img { width:48px !important; height:48px !important; object-fit:contain !important; display:block !important; filter:none !important; }
        .app [data-page="home"] .home-stat-value,
        .app [data-page="home"] .home-stat-tile-recalls .home-stat-value,
        .app [data-page="home"] .home-stat-tile-courses .home-stat-value { font-size:22px !important; font-weight:900 !important; color:#16151A !important; line-height:1.02 !important; font-variant-numeric:tabular-nums !important; letter-spacing:-.02em !important; }
        .app [data-page="home"] .home-stat-title { font-size:13px !important; font-weight:850 !important; color:#16151A !important; margin-top:3px !important; }
        .app [data-page="home"] .home-stat-sub { font-size:10.5px !important; font-weight:600 !important; color:#9A948C !important; margin-top:2px !important; line-height:1.25 !important; }
        .dark .app [data-page="home"] .home-stat-tile { background:#161C24 !important; border-color:#252E38 !important; box-shadow:0 6px 16px rgba(0,0,0,.30) !important; }
        .dark .app [data-page="home"] .home-stat-tile-recalls { background:linear-gradient(180deg,#171015,#1E1517) !important; border-color:#3A2A2C !important; }
        .dark .app [data-page="home"] .home-stat-tile-courses { background:linear-gradient(180deg,#101711,#131E17) !important; border-color:#26382C !important; }
        .dark .app [data-page="home"] .home-stat-value,
        .dark .app [data-page="home"] .home-stat-tile-recalls .home-stat-value,
        .dark .app [data-page="home"] .home-stat-tile-courses .home-stat-value,
        .dark .app [data-page="home"] .home-stat-title { color:#F4F2F7 !important; }
        .dark .app [data-page="home"] .home-stat-sub { color:#8B949E !important; }
        .dark .app [data-page="home"] .home-stat-icon,
        .dark .app [data-page="home"] .home-stat-icon-alerts,
        .dark .app [data-page="home"] .home-stat-icon-recalls,
        .dark .app [data-page="home"] .home-stat-icon-courses { background:transparent !important; box-shadow:none !important; }
        .dark .app [data-page="home"] .home-stat-tile.tappable:active { box-shadow:0 3px 10px rgba(0,0,0,.26) !important; }
      `}</style>
    </div>
  );
}

// Carte produit premium réutilisable (Alternatives, Recherche, Historique, Favoris…)
// Inspiration : grande image arrondie + titre + infos + score + statut + bouton pilule + cœur.
/* Rangée compacte "Alternative saine" : tuile icône + nom/raison/statut + badge score
   dynamique (1→10 rouge→vert) + chevron. Toute la rangée est tappable (Découvrir). */
function HealthyAltRow({ name, sub, score, icon, color = "blue", index = 0, onAction, dark }) {
  const c = window.SS.COLORS[color] || window.SS.COLORS.blue;
  const hasScore = Number(score) > 0;
  const n = hasScore ? Math.round(Number(score)) : null;
  const tone = window.SS.getScoreTone(hasScore ? Number(score) : NaN);
  const meta = hasScore ? scanResultScoreMeta(Number(score)) : null;
  return (
    <button type="button" className="alt-row" style={{ "--i": index }} onClick={onAction} aria-label={`${name}${hasScore ? `, score ${n} sur 10` : ""}`}>
      <span className="alt-row-icon" style={{ background: dark ? `${c.ink}24` : c.pastel }}>
        <Icon name={icon || "Package"} size={23} color={c.ink} stroke={2.1} />
      </span>
      <span className="alt-row-body">
        <span className="alt-row-name">{name}</span>
        {sub && <span className="alt-row-sub">{sub}</span>}
        {meta && (
          <span className="alt-row-status" style={{ color: meta.color }}>
            <span className="alt-row-dot" style={{ background: meta.color }} />{meta.label}
          </span>
        )}
      </span>
      <span className="alt-row-score" style={{ "--ps": tone.rgb }}>
        <span className="alt-row-score-num"><strong>{hasScore ? n : "N/D"}</strong>{hasScore && <span className="alt-row-score-tot">/10</span>}</span>
      </span>
      <Icon name="ChevronRight" size={18} color="var(--ink3)" stroke={2.4} />
    </button>
  );
}

/* ── Rappels produits (RappelConso officiel) ─────────────────────────────── */
function RecallImg({ src, name }) {
  const [bad, setBad] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (!src || bad) {
    return (
      <span className="recall-card-noimg" aria-hidden="true">
        <Icon name="PackageX" size={26} color="var(--red)" stroke={2.1} />
      </span>
    );
  }
  return (
    <React.Fragment>
      <img className="recall-card-bg" src={src} alt="" aria-hidden="true" draggable="false" />
      <img className={`recall-card-photo${loaded ? " is-loaded" : ""}`} src={src} alt={name || ""} loading="lazy" draggable="false"
        onLoad={() => setLoaded(true)} onError={() => setBad(true)} />
    </React.Fragment>
  );
}

function recallShortHazard(r) {
  const blob = ((r.reason || "") + " " + (r.risk || "")).toLowerCase();
  const hit = RECALL_DANGER_WORDS.find((w) => blob.includes(w));
  if (hit) return hit.charAt(0).toUpperCase() + hit.slice(1);
  let base = (r.reason || "").split(" · ")[0].replace(/[.\s·]+$/, "").trim();
  if (base.length > 42) base = base.slice(0, 40).trim() + "…";
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "";
}

function compactRecallText(value = "", max = 48) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text || text.length <= max) return text;
  return `${text.slice(0, Math.max(12, max - 1)).trim()}…`;
}

function compactHomeRecallName(name = "") {
  const clean = String(name || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const firstPart = clean.split(/\s+et\s+/i)[0]?.trim();
  const base = firstPart && firstPart.length >= 20 ? firstPart : clean;
  return compactRecallText(base, 48);
}

function compactHomeRecallHazard(r = {}, fallback = "") {
  const blob = `${r.reason || ""} ${r.risk || ""} ${fallback || ""}`.toLowerCase();
  if (blob.includes("listeria")) return "Listeria";
  if (blob.includes("salmon")) return "Salmonelle";
  if (blob.includes("toxine")) return "Toxine";
  if (blob.includes("dlc")) return "DLC manquante";
  if (blob.includes("allerg")) return "Allergène";
  return compactRecallText(fallback, 28);
}

function recallTotalNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

function formatRecallNumber(value) {
  const n = recallTotalNumber(value);
  if (n === null) return "\u2014";
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function RecallCard({ r, index, className = "" }) {
  const app = window.useApp();
  const dateLabel = (() => {
    const p = (r.date || "").split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : (r.date || "");
  })();
  const hazard = recallShortHazard(r);
  const isHomeCard = String(className || "").split(/\s+/).includes("home-recall-card-clean");
  const displayName = isHomeCard ? compactHomeRecallName(r.name) : r.name;
  const displayHazard = isHomeCard ? compactHomeRecallHazard(r, hazard) : hazard;
  const cardClass = ["recall-card", "tappable", className].filter(Boolean).join(" ");
  return (
    <button type="button" className={cardClass} style={{ "--i": index || 0 }}
      onClick={() => app.go("recallDetail", { recall: r })}
      aria-label={`Produit rappelé : ${r.name}${hazard ? ` (${hazard})` : ""}. Voir le détail.`}>
      <div className="recall-card-media">
        <RecallImg src={r.image} name={r.name} />
        <span className="recall-card-flag"><Icon name="TriangleAlert" size={10.5} color="#fff" stroke={2.6} />Rappel</span>
      </div>
      <div className="recall-card-body">
        <div className="recall-card-name">{displayName}</div>
        {!isHomeCard && <div className="recall-card-brand">{r.brand || r.category || "Produit alimentaire"}</div>}
        {displayHazard && (
          <div className="recall-card-hazard">
            <Icon name="TriangleAlert" size={12} color="var(--red)" stroke={2.5} />
            <span>{displayHazard}</span>
          </div>
        )}
        <div className="recall-card-foot">
          {dateLabel && <span className="recall-card-date"><Icon name="CalendarDays" size={11.5} color="currentColor" stroke={2.3} />{dateLabel}</span>}
          <span className="recall-card-more">Détails <Icon name="ArrowUpRight" size={12} color="currentColor" stroke={2.4} /></span>
        </div>
      </div>
    </button>
  );
}

// Pager fluide pour un carrousel horizontal : suivi 1:1 du doigt + aimantation
// par carte à la fin, distance pilotée par la vitesse (petit swipe = 1 carte,
// gros swipe = plusieurs). Amélioration progressive : pose touch-action/snap via
// JS et les restaure au cleanup, donc le scroll natif reste si le JS ne tourne pas.
function setupRecallPager(el) {
  if (!el || typeof window === "undefined") return () => {};
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prev = { touchAction: el.style.touchAction, snap: el.style.scrollSnapType, behavior: el.style.scrollBehavior };
  el.style.touchAction = "pan-y";
  el.style.scrollSnapType = "none";
  el.style.scrollBehavior = "auto";

  let down = false, decided = false, horizontal = false, dragging = false;
  let startX = 0, startY = 0, startScroll = 0, lastX = 0, lastT = 0, vx = 0, movedX = 0, raf = 0;

  const pageW = () => {
    const cards = el.querySelectorAll(".recall-card");
    if (cards.length >= 2) return Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft);
    if (cards.length === 1) return cards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 11);
    return Math.max(1, el.clientWidth * 0.8);
  };
  const stopTween = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const tweenTo = (target) => {
    stopTween();
    const from = el.scrollLeft;
    const dist = target - from;
    if (Math.abs(dist) < 1) { el.scrollLeft = target; return; }
    if (reduce) { el.scrollLeft = target; return; }
    const dur = Math.min(640, Math.max(300, Math.abs(dist) * 0.72));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now;
      const p = Math.min(1, (now - t0) / dur);
      el.scrollLeft = from + dist * ease(p);
      raf = p < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };
  const settle = () => {
    const pw = pageW();
    const startIndex = Math.round(startScroll / pw);
    const sV = -vx; // vitesse du scroll (opposée au doigt), px/ms
    let idx = Math.round((el.scrollLeft + sV * 260) / pw);
    if (Math.abs(sV) > 0.08 && idx === startIndex) idx = startIndex + (sV > 0 ? 1 : -1);
    idx = Math.max(startIndex - 6, Math.min(startIndex + 6, idx));
    const max = el.scrollWidth - el.clientWidth;
    tweenTo(Math.max(0, Math.min(max, idx * pw)));
  };

  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    stopTween();
    down = true; decided = false; horizontal = false; dragging = false; movedX = 0;
    startX = e.clientX; startY = e.clientY; startScroll = el.scrollLeft;
    lastX = e.clientX; lastT = e.timeStamp || performance.now(); vx = 0;
  };
  const onMove = (e) => {
    if (!down) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!decided) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      decided = true;
      horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal) { dragging = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} }
      else { down = false; return; }
    }
    if (!horizontal) return;
    if (e.cancelable) e.preventDefault();
    movedX = Math.abs(dx);
    el.scrollLeft = startScroll - dx;
    const now = e.timeStamp || performance.now();
    const dt = now - lastT;
    if (dt > 0) { vx = (e.clientX - lastX) / dt; lastX = e.clientX; lastT = now; }
  };
  const onUp = (e) => {
    if (!dragging) { down = false; return; }
    down = false; dragging = false;
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    settle();
  };
  const onClickCapture = (e) => {
    if (movedX > 8) { e.preventDefault(); e.stopPropagation(); }
    movedX = 0;
  };

  el.addEventListener("pointerdown", onDown, { passive: true });
  el.addEventListener("pointermove", onMove, { passive: false });
  el.addEventListener("pointerup", onUp, { passive: true });
  el.addEventListener("pointercancel", onUp, { passive: true });
  el.addEventListener("click", onClickCapture, true);

  return () => {
    stopTween();
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("click", onClickCapture, true);
    el.style.touchAction = prev.touchAction;
    el.style.scrollSnapType = prev.snap;
    el.style.scrollBehavior = prev.behavior;
  };
}

function RecallsSection({ onCountChange } = {}) {
  const app = window.useApp();
  const [items, setItems] = useState(() => window.SS.recalls.cached() || []);
  const [loading, setLoading] = useState(() => (window.SS.recalls.cached() || []).length === 0);
  const [offline, setOffline] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (loading || offline || !items.length) return;
    const el = scrollRef.current;
    if (!el) return;
    let frame = requestAnimationFrame(() => { el.scrollLeft = 0; });
    const resetOnReturn = () => {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      requestAnimationFrame(() => {
        if (scrollRef.current) scrollRef.current.scrollLeft = 0;
      });
    };
    window.addEventListener("pageshow", resetOnReturn);
    window.addEventListener("focus", resetOnReturn);
    document.addEventListener("visibilitychange", resetOnReturn);
    const cleanupPager = setupRecallPager(el);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", resetOnReturn);
      window.removeEventListener("focus", resetOnReturn);
      document.removeEventListener("visibilitychange", resetOnReturn);
      cleanupPager?.();
    };
  }, [loading, offline, items.length]);

  const run = React.useCallback(() => {
    window.SS.recalls.load(10).then((res) => {
      const list = res.items || [];
      setItems(list);
      onCountChange?.(recallTotalNumber(res.totalCount));
      setOffline(res.live === false && list.length === 0);
      setLoading(false);
    }).catch(() => { onCountChange?.(recallTotalNumber(window.SS.recalls.cachedTotal?.())); setLoading(false); });
  }, [onCountChange]);

  useEffect(() => {
    let alive = true;
    window.SS.recalls.load(10).then((res) => {
      if (!alive) return;
      const list = res.items || [];
      setItems(list);
      onCountChange?.(recallTotalNumber(res.totalCount));
      setOffline(res.live === false && list.length === 0);
      setLoading(false);
    }).catch(() => { if (alive) { onCountChange?.(recallTotalNumber(window.SS.recalls.cachedTotal?.())); setLoading(false); } });
    return () => { alive = false; };
  }, [onCountChange]);

  return (
    <div className="recall-sec home-recalls-clean">
      <div className="recall-sec-head">
        <div className="recall-sec-main">
          <div className="recall-sec-copy">
            <h3 className="recall-sec-title">Produits rappelés</h3>
          </div>
        </div>
        <button type="button" className="recall-sec-more tappable" onClick={() => app.go("recallsList")}>
          <span>Tout voir</span>
          <Icon name="ChevronRight" size={14} color="currentColor" stroke={2.35} />
        </button>
      </div>
      <p className="recall-sec-desc">À vérifier avant achat ou consommation.</p>

      {loading ? (
        <div className="recall-scroll" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="recall-card recall-card-skel home-recall-card-clean" />)}
        </div>
      ) : (offline || items.length === 0) ? (
        <ScanSafeState
          type={offline ? "offline" : "incomplete_sources"}
          compact
          title={offline ? "Rappels indisponibles" : "Aucun rappel charge"}
          message={offline ? "Les rappels officiels ne sont pas accessibles hors ligne." : "Nous n'avons pas pu charger les derniers rappels pour le moment."}
          primaryActionLabel="Reessayer"
          secondaryActionLabel={null}
          onPrimary={() => { setLoading(true); setOffline(false); run(); }}
        />
      ) : (
        <div className="recall-scroll" ref={scrollRef}>
          {items.map((r, i) => <RecallCard key={r.id || i} r={r} index={i} className="home-recall-card-clean" />)}
        </div>
      )}
    </div>
  );
}

function RecallsListScreen() {
  const app = window.useApp();
  const cached = window.SS.recalls.cached() || [];
  const cachedTotal = recallTotalNumber(window.SS.recalls.cachedTotal?.());
  const [items, setItems] = useState(cached);
  const [totalCount, setTotalCount] = useState(cachedTotal);
  const [loading, setLoading] = useState(cached.length === 0);
  const [source, setSource] = useState(cached.length ? "cache" : "");
  const [offline, setOffline] = useState(false);

  const load = React.useCallback(() => {
    setLoading(true);
    setOffline(false);
    window.SS.recalls.load(50).then((res) => {
      const list = res.items || [];
      setItems(list);
      setTotalCount(recallTotalNumber(res.totalCount));
      setSource(res.source || "network");
      setOffline(res.live === false && list.length === 0);
      setLoading(false);
    }).catch(() => {
      setTotalCount(recallTotalNumber(window.SS.recalls.cachedTotal?.()));
      setOffline(true);
      setLoading(false);
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  const [query, setQuery] = useState("");
  const stale = source === "cache-stale";
  const recallDate = (r) => {
    const p = (r.date || "").split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : (r.date || "");
  };
  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter((r) => [r.name, r.brand, r.reason, r.category, r.date, recallDate(r), r.distributors, r.references, r.packaging]
        .some((f) => (f || "").toString().toLowerCase().includes(q)))
    : items;
  const totalLabel = totalCount !== null ? formatRecallNumber(totalCount) : "";
  const listTitle = items.length
    ? (q
      ? `${filtered.length} r\u00e9sultat(s) · ${items.length} affich\u00e9s${totalLabel ? ` · ${totalLabel} officiels` : ""}`
      : `${items.length} affich\u00e9s${totalLabel ? ` · ${totalLabel} officiels` : ""}`)
    : "RappelConso";

  return (
    <SubPage title="Produits rappelés" subtitle={listTitle} onBack={app.back}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="recall-search">
          <Icon name="Search" size={18} color="var(--ink3)" stroke={2.2} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un produit rappelé…"
            aria-label="Rechercher un produit rappelé"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          {query && (
            <button type="button" className="recall-search-clear" onClick={() => setQuery("")} aria-label="Effacer la recherche">
              <Icon name="X" size={15} color="var(--ink2)" stroke={2.5} />
            </button>
          )}
        </div>
        {stale && (
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "var(--amber)", fontWeight: 750, padding: "0 2px" }}>
            <Icon name="WifiOff" size={14} color="var(--amber)" stroke={2.2} />
            Affichage hors ligne (cache)
          </div>
        )}

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card recall-card-skel" style={{ width: "100%", height: 112, borderRadius: 22 }} />
            ))}
          </div>
        ) : (offline || !items.length) ? (
          <ScanSafeState
            type={offline ? "offline" : "incomplete_sources"}
            title={offline ? "Rappels indisponibles" : "Aucun rappel charge"}
            message={offline ? "Les rappels officiels ne sont pas accessibles pour le moment." : "Nous n'avons pas pu charger les derniers rappels."}
            primaryActionLabel="Reessayer"
            secondaryActionLabel={null}
            onPrimary={load}
          />
        ) : filtered.length === 0 ? (
          <div className="recall-empty-search">
            <Icon name="SearchX" size={30} color="var(--ink3)" stroke={2} />
            <div className="recall-empty-title">Aucun rappel trouvé</div>
            <div className="recall-empty-msg">Essayez un autre nom, une marque ou un code-barres.</div>
            <button type="button" className="recall-empty-clear tappable" onClick={() => setQuery("")}>Effacer la recherche</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map((r, i) => {
              const hazard = recallShortHazard(r) || "Rappel";
              const date = recallDate(r);
              return (
                <button
                  key={r.id || i}
                  type="button"
                  className="card tappable"
                  onClick={() => app.go("recallDetail", { recall: r })}
                  aria-label={`Voir le rappel ${r.name || "produit"}`}
                  style={{
                    padding: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 11,
                    textAlign: "left",
                    borderRadius: 22,
                    border: "1px solid rgba(239,68,68,.13)",
                    background: "var(--card)",
                    width: "100%",
                  }}
                >
                  <div style={{
                    width: 70,
                    height: 70,
                    borderRadius: 17,
                    overflow: "hidden",
                    background: window.SS.COLORS.red.pastel,
                    display: "grid",
                    placeItems: "center",
                    flex: "none",
                  }}>
                    {r.image ? (
                      <img src={r.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <Icon name="Package" size={26} color="var(--red)" stroke={2.1} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 14.2,
                      fontWeight: 900,
                      color: "var(--ink)",
                      lineHeight: 1.18,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}>{r.name || "Produit alimentaire"}</div>
                    <div style={{
                      fontSize: 11.8,
                      color: "var(--ink2)",
                      fontWeight: 700,
                      marginTop: 4,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}>{r.brand || r.category || "Rappel officiel"}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7, minWidth: 0 }}>
                      <span style={{
                        fontSize: 10.8,
                        color: "var(--red)",
                        background: window.SS.COLORS.red.pastel,
                        borderRadius: 999,
                        padding: "4px 7px",
                        fontWeight: 850,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "62%",
                      }}>{hazard}</span>
                      {date && (
                        <span style={{ fontSize: 10.8, color: "var(--ink3)", fontWeight: 750, flex: "none" }}>
                          {date}
                        </span>
                      )}
                    </div>
                  </div>
                  <Icon name="ChevronRight" size={18} color="var(--ink3)" stroke={2.3} />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </SubPage>
  );
}

function ShoppingHomeCard({ app }) {
  const items = app.shoppingList || [];
  const needed = items.filter(item => item.status !== "bought").length;
  const bought = items.filter(item => item.status === "bought").length;
  return (
    <button type="button" className="card tappable" onClick={() => app.go("shoppingList")}
      aria-label={`Liste de courses, ${needed} a acheter`}
      style={{
        width: "100%",
        padding: 14,
        display: "flex",
        alignItems: "center",
        gap: 12,
        borderRadius: 22,
        border: "1px solid rgba(255,107,53,.18)",
        background: "linear-gradient(135deg, rgba(255,107,53,.13), var(--card) 56%)",
        boxShadow: "0 16px 34px -24px rgba(255,107,53,.45)",
        textAlign: "left",
      }}>
      <span style={{
        width: 48,
        height: 48,
        borderRadius: 16,
        display: "grid",
        placeItems: "center",
        background: window.SS.COLORS.orange.pastel,
        border: "1px solid rgba(255,107,53,.18)",
        flex: "none",
      }}>
        <Icon name="ShoppingBasket" size={24} color="var(--accent)" stroke={2.35} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 16, fontWeight: 900, color: "var(--ink)", letterSpacing: "-.02em" }}>Liste de courses</span>
        <span style={{ display: "block", fontSize: 12.5, color: "var(--ink2)", fontWeight: 700, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {needed ? `${needed} a acheter` : "Tout est coche"} · {bought} achete{bought > 1 ? "s" : ""}
        </span>
      </span>
      <span style={{
        minWidth: 42,
        height: 34,
        padding: "0 11px",
        borderRadius: 999,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--accent)",
        color: "#fff",
        fontSize: 14,
        fontWeight: 900,
        flex: "none",
      }}>{needed}</span>
    </button>
  );
}

/* ── Page détail d'un rappel : pourquoi ce produit est dangereux + que faire ── */
const RECALL_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const RECALL_DANGER_WORDS = ["salmonelle", "salmonella", "listeria monocytogenes", "listeria", "escherichia", "e. coli", "corps étrangers", "corps étranger", "allergènes", "allergène", "oxyde d'éthylène", "histamine", "pesticide", "plastique", "métal", "morceaux de verre", "verre", "toxine", "botulisme", "moisissure", "mercure"];

function recallClean(v) {
  const s = (v == null ? "" : String(v)).trim();
  return (!s || s === "undefined" || s === "null" || s === "NaN") ? "" : s;
}
function recallCap(v) { const s = recallClean(v); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }
function recallFormatDate(v) {
  const s = recallClean(v); const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const mo = RECALL_MONTHS[parseInt(m[2], 10) - 1];
  return mo ? `${parseInt(m[3], 10)} ${mo} ${m[1]}` : "";
}
function recallCatIcon(category) {
  const c = category.toLowerCase();
  const map = [["poisson", "Fish"], ["viande", "Beef"], ["charcut", "Beef"], ["volaille", "Beef"], ["lait", "Milk"], ["fromage", "Milk"], ["laitier", "Milk"], ["œuf", "Egg"], ["oeuf", "Egg"], ["céréal", "Wheat"], ["boulanger", "Wheat"], ["pain", "Wheat"], ["fruit", "Apple"], ["légume", "Carrot"], ["chocolat", "Candy"], ["confiser", "Candy"], ["boisson", "CupSoda"], ["plat", "Utensils"]];
  const hit = map.find(([k]) => c.includes(k));
  return hit ? hit[1] : "Package";
}

function RecallStoreChip({ name, logo, color }) {
  const [bad, setBad] = useState(false);
  if (logo && !bad) {
    return <span className="rcl-store rcl-store-logo"><img src={logo} alt={name} loading="lazy" draggable="false" onError={() => setBad(true)} /></span>;
  }
  return <span className="rcl-store"><span className="rcl-store-badge" style={{ background: color }}>{(name || "?").charAt(0)}</span>{name}</span>;
}

function RecallDetailScreen(props) {
  const app = window.useApp();
  const r = props.recall || {};
  const [scrolled, setScrolled] = useState(false);
  const [imgBad, setImgBad] = useState(false);
  const [imgZoom, setImgZoom] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [zonesOpen, setZonesOpen] = useState(false); // repli des zones de vente (anti-carte-interminable)
  // Visionneuse photo : bouton Retour Android ferme d'abord la photo (pas la page).
  React.useEffect(() => {
    if (!imgZoom) return;
    return app.registerBackHandler(() => { setImgZoom(false); return true; });
  }, [imgZoom]);
  const zoomTarget = typeof document !== "undefined" ? document.querySelector(".phone-screen") : null;

  const name = recallClean(r.name) || "Produit rappelé";
  const brand = recallCap(r.brand);
  const category = recallCap(r.category);
  const reason = recallCap(r.reason);
  const risk = recallCap(r.risk);
  const image = recallClean(r.image);
  const link = recallClean(r.link);
  const nature = recallClean(r.nature);
  const dateLabel = recallFormatDate(r.date);

  const adviceItems = recallClean(r.advice).split(" · ").map(recallCap).filter(Boolean);
  const compensation = recallClean(r.compensation);
  const compensationItems = compensation ? compensation.split(" · ").map((s) => s.trim()).filter(Boolean) : [];
  const compEmoji = (txt) => {
    const t = (txt || "").toLowerCase();
    if (/rembours/.test(t)) return "💶";
    if (/[ée]change/.test(t)) return "🔄";
    if (/remplac/.test(t)) return "🔁";
    if (/r[ée]par/.test(t)) return "🔧";
    if (/avoir|bon/.test(t)) return "🎟️";
    if (/retrait|rapport|reprise|retour|magasin|point de vente/.test(t)) return "🏬";
    if (/destruction|d[ée]tru|jeter/.test(t)) return "🗑️";
    if (/contact|num[ée]ro|t[ée]l[ée]phone/.test(t)) return "📞";
    return "✅";
  };
  // Icône SVG cohérente (remplace l'emoji) selon le type de compensation
  const compIcon = (txt) => {
    const t = (txt || "").toLowerCase();
    if (/rembours/.test(t)) return "BadgeEuro";
    if (/[ée]change/.test(t)) return "RefreshCw";
    if (/remplac/.test(t)) return "Repeat";
    if (/r[ée]par/.test(t)) return "Wrench";
    if (/avoir|bon/.test(t)) return "Ticket";
    if (/retrait|rapport|reprise|retour|magasin|point de vente/.test(t)) return "Store";
    if (/destruction|d[ée]tru|jeter/.test(t)) return "Trash2";
    if (/contact|num[ée]ro|t[ée]l[ée]phone/.test(t)) return "Phone";
    return "Check";
  };

  // Couleur de marque par enseigne (mini-logo : pastille couleur + initiale).
  // Faute des vrais fichiers logo (marques déposées) + liste dynamique RappelConso.
  const STORE_COLORS = {
    auchan: "#E2001A", leclerc: "#0066B3", "e.leclerc": "#0066B3", intermarch: "#E2001A",
    carrefour: "#004E9F", lidl: "#0050AA", aldi: "#001E64", casino: "#D50032", monoprix: "#EC6608",
    franprix: "#009EE0", cora: "#E30613", netto: "#E30613", spar: "#009640", picard: "#004B87",
    biocoop: "#7AB800", "grand frais": "#009640", colruyt: "#E30613", metro: "#003D7D",
    "super u": "#E2001A", "hyper u": "#E2001A", "u express": "#E2001A", naturalia: "#6AA84F",
  };
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const storeColor = (name) => {
    const t = norm(name);
    for (const k in STORE_COLORS) { if (t.includes(k)) return STORE_COLORS[k]; }
    return "#6F6A7A";
  };
  // Vrais logos embarqués (assets/stores/) ; repli sur la pastille couleur si absent/échec.
  const STORE_LOGOS = {
    auchan: "assets/stores/auchan.png",
    carrefour: "assets/stores/carrefour.png",
    intermarch: "assets/stores/intermarche.png",
    leclerc: "assets/stores/leclerc.png",
  };
  const storeLogo = (name) => {
    const t = norm(name);
    for (const k in STORE_LOGOS) { if (t.includes(k)) return STORE_LOGOS[k]; }
    return null;
  };
  const splitStores = (v) => (v || "").split(" · ").map((s) => s.trim()).filter(Boolean);
  // "Distributeur" qui est en réalité une phrase de la fiche ("voir ci-joint la liste…")
  // → affiché comme note, pas comme un faux chip d'enseigne avec badge inventé.
  const isDistributorNote = (s) => s.length > 26 || /voir|liste|ci-joint|concern|magasin|point de vente/i.test(s);

  const infoRows = [
    { label: "Modèles / Lot", value: recallClean(r.references), wide: true, icon: "Tag", iconColor: "#3B82F6" },
    { label: "Conditionnement", value: recallCap(r.packaging), icon: "Package", iconColor: "#F59E0B" },
    { label: "Zone de vente", value: recallCap(r.zone), zone: true, wide: true, icon: "MapPin", iconColor: "#3B82F6" },
    { label: "Distributeurs", value: recallCap(r.distributors), wide: true, store: true, icon: "Store", iconColor: "#8B5CF6" },
  ].filter((x) => x.value);
  const contact = recallClean(r.contact);
  const contactTel = /\d/.test(contact) ? contact.replace(/[^\d+]/g, "") : "";
  const contactDisplay = /^0\d{9}$/.test(contactTel) ? contactTel.replace(/(\d{2})(?=\d)/g, "$1 ") : contact;
  const shortMotif = reason ? (reason.length > 96 ? reason.slice(0, 94).trim() + "…" : reason) : "Information non disponible dans la fiche chargée.";
  const whyLong = (reason.length + risk.length) > 180;

  return (
    <div className="app push-enter">
      <StatusBar />
      <div className="scroll app-content recall-page"
        onScroll={(e) => { const s = e.currentTarget.scrollTop > 8; setScrolled((p) => (p === s ? p : s)); }}>

        <div className={`recall-topbar${scrolled ? " scrolled" : ""}`}>
          <button className="recall-back tappable" onClick={app.back} aria-label="Retour">
            <Icon name="ArrowLeft" size={20} color="var(--ink)" stroke={2.3} />
          </button>
          <span className="recall-topbar-title">Rappel officiel</span>
          <span className="recall-topbar-spacer" aria-hidden="true" />
        </div>

        <div className="rcl-wrap">
          {/* B — Produit rappelé : photo dans une zone dédiée, texte à part (jamais par-dessus) */}
          <section className="rcl-hero">
            <div className="rcl-hero-media">
              <div
                className={`rcl-photo-frame${image && !imgBad ? " is-zoomable" : ""}`}
                role={image && !imgBad ? "button" : undefined}
                tabIndex={image && !imgBad ? 0 : undefined}
                aria-label={image && !imgBad ? "Agrandir la photo du produit" : undefined}
                onClick={image && !imgBad ? () => setImgZoom(true) : undefined}
                onKeyDown={image && !imgBad ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setImgZoom(true); } } : undefined}
              >
                {image && !imgBad
                  ? <img className="rcl-hero-img" src={image} alt={name} draggable="false" loading="lazy" onError={() => setImgBad(true)} />
                  : <div className="rcl-hero-fallback"><Icon name="PackageX" size={40} color="#dc2626" stroke={1.9} /></div>}
              </div>
              <span className="rcl-hero-flag"><Icon name="TriangleAlert" size={11} color="#fff" stroke={2.6} />Rappel</span>
              {image && !imgBad && (
                <span className="rcl-photo-zoom-hint" aria-hidden="true">
                  <Icon name="Maximize2" size={12} color="#fff" stroke={2.5} />
                </span>
              )}
            </div>
            <div className="rcl-hero-info">
              <div className="rcl-hero-top">
                <div className="rcl-hero-name">{name}</div>
                {brand && <div className="rcl-hero-brand">{brand}</div>}
              </div>
              {(category || dateLabel) && (
                <div className="rcl-hero-chips">
                  {category && <span className="rcl-chip rcl-chip-cat">{category}</span>}
                  {dateLabel && <span className="rcl-chip rcl-chip-date">{dateLabel}</span>}
                </div>
              )}
            </div>
          </section>

          {/* D/E — actions principales dans une carte compacte */}
          <section className="rcl-merged">
            {/* D — Pourquoi ce rappel : fiche officielle, résumé + détail */}
            <div className="rcl-block rcl-block-red">
              <div className="rcl-sec-title"><Icon name="TriangleAlert" size={16} color="#dc2626" stroke={2.4} />Pourquoi ce rappel</div>
              <p className="rcl-why-msg">{reason || "Motif non précisé par la source officielle."}</p>
              {risk && (
                <div className="rcl-conseq">
                  <span className="rcl-conseq-label">Conséquence</span>
                  <span className="rcl-conseq-val">{risk}</span>
                </div>
              )}
            </div>

            {/* E — Que faire : checklist d'actions */}
            <div className="rcl-block">
              <div className="rcl-sec-title">Que faire</div>
              {adviceItems.length > 0 ? (
                <ul className="rcl-checks">
                  {adviceItems.map((a, i) => (
                    <li key={i}><span className="rcl-check-ic"><Icon name="Check" size={14} color="var(--green)" stroke={2.8} /></span><span>{a}</span></li>
                  ))}
                </ul>
              ) : (
                <div className="rcl-row-v muted">Information non disponible dans la fiche chargée.</div>
              )}
              {compensation && (
                <div className="rcl-comp">
                  <span className="rcl-comp-label">Compensation</span>
                  {compensationItems.map((it, i) => (
                    <span key={i} className="rcl-comp-item"><Icon name={compIcon(it)} size={13} color="currentColor" stroke={2.5} />{it}</span>
                  ))}
                </div>
              )}
            </div>

          </section>

          {/* Informations complémentaires : carte séparée pour éviter les chevauchements avec le bouton officiel */}
          {(infoRows.length > 0 || contact) && (
            <section className="rcl-info-card">
              <div className="rcl-sec-title"><Icon name="Info" size={16} color="var(--accent)" stroke={2.4} />Informations</div>
              <div className="rcl-info-grid">
                {infoRows.map((row, i) => {
                  const zoneParts = row.zone ? splitStores(row.value) : null;
                  return (
                    <div key={i} className={`rcl-info-cell${row.wide ? " wide" : ""}`}>
                      <div className="rcl-info-k">
                        {row.icon && <Icon name={row.icon} size={12} color={row.iconColor} stroke={2.5} />}
                        {row.label}
                        {zoneParts && zoneParts.length > 1 && <em className="rcl-zone-count"> · {zoneParts.length} zones</em>}
                      </div>
                      {row.store ? (
                        <div className="rcl-stores">
                          {splitStores(row.value).map((s, j) => (
                            isDistributorNote(s)
                              ? <span key={j} className="rcl-dist-note"><Icon name="FileText" size={15} color="var(--ink3)" stroke={2.2} /><span>{s}</span></span>
                              : <RecallStoreChip key={j} name={s} logo={storeLogo(s)} color={storeColor(s)} />
                          ))}
                        </div>
                      ) : zoneParts ? (
                        (() => {
                          const ZONE_LIMIT = 12;
                          const overflow = zoneParts.length > ZONE_LIMIT;
                          const shown = overflow && !zonesOpen ? zoneParts.slice(0, ZONE_LIMIT) : zoneParts;
                          return (
                            <React.Fragment>
                              <div className="rcl-zone-chips">
                                {shown.map((z, j) => <span key={j} className="rcl-zone-chip">{z}</span>)}
                              </div>
                              {overflow && (
                                <button type="button" className="rcl-more" onClick={() => setZonesOpen((v) => !v)}>
                                  {zonesOpen ? "Voir moins" : `Voir toutes les zones (${zoneParts.length})`}
                                  <Icon name={zonesOpen ? "ChevronUp" : "ChevronDown"} size={14} color="var(--accent)" stroke={2.5} />
                                </button>
                              )}
                            </React.Fragment>
                          );
                        })()
                      ) : (
                        <div className="rcl-info-v">{row.value}</div>
                      )}
                    </div>
                  );
                })}
                {contact && (
                  <div className="rcl-info-cell wide">
                    <div className="rcl-contact-row">
                      <div className="rcl-contact-main">
                        <div className="rcl-info-k"><Icon name="Phone" size={12} color="#22C55E" stroke={2.5} />Contact</div>
                        <div className="rcl-info-v">{contactTel ? <a className="rcl-tel" href={`tel:${contactTel}`}>{contactDisplay}</a> : contact}</div>
                      </div>
                      {contactTel && (
                        <a className="rcl-call-pill tappable" href={`tel:${contactTel}`} aria-label={`Appeler le ${contactDisplay}`}>
                          <Icon name="Phone" size={14} color="currentColor" stroke={2.4} />Appeler
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="recall-cta-bar rcl-cta-inline">
            {link ? (
              <a className="recall-cta tappable" href={link} target="_blank" rel="noopener noreferrer" aria-label="Ouvrir la fiche officielle de l'État sur RappelConso">
                Voir sur le site officiel de l'État <Icon name="ExternalLink" size={18} color="#fff" stroke={2.4} />
              </a>
            ) : (
              <button type="button" className="recall-cta recall-cta-disabled" disabled>Fiche non disponible</button>
            )}
          </div>
        </div>

        <style>{`
          .rcl-wrap { display:flex; flex-direction:column; gap:13px; padding:12px 16px calc(24px + env(safe-area-inset-bottom)); }
          .rcl-hero { position:relative; isolation:isolate; display:flex; align-items:stretch; gap:13px; padding:14px; background:var(--card); border:1px solid var(--border); border-radius:24px; overflow:hidden; box-shadow:0 14px 30px rgba(40,20,16,.10), inset 0 1px 0 rgba(255,255,255,.72); }
          .rcl-hero-media { position:relative; flex:none; width:132px; min-height:140px; display:grid; place-items:center; padding:0; border:1px solid var(--border); border-radius:16px; background:var(--bg); overflow:hidden; }
          .rcl-photo-frame { width:100%; height:100%; min-width:0; min-height:0; display:grid; place-items:center; overflow:hidden; }
          .rcl-photo-frame.is-zoomable { cursor:zoom-in; -webkit-tap-highlight-color:transparent; }
          .rcl-photo-zoom-hint { position:absolute; right:7px; bottom:7px; z-index:2; width:24px; height:24px; border-radius:8px; display:grid; place-items:center; background:rgba(10,12,16,.55); pointer-events:none; }
          /* Visionneuse photo plein écran (tap image → agrandir ; tap / X / Retour → fermer) */
          .rcl-img-zoom { position:absolute; inset:0; z-index:600; display:flex; align-items:center; justify-content:center; background:rgba(8,8,12,.92); animation:rclZoomFade .2s ease both; }
          .rcl-img-zoom img { max-width:92%; max-height:80%; object-fit:contain; border-radius:14px; animation:rclZoomImg .22s cubic-bezier(.22,1,.36,1) both; }
          .rcl-img-zoom-close { position:absolute; top:calc(14px + env(safe-area-inset-top)); right:14px; width:40px; height:40px; border-radius:999px; border:1px solid rgba(255,255,255,.22); background:rgba(255,255,255,.12); display:grid; place-items:center; cursor:pointer; }
          @keyframes rclZoomFade { from { opacity:0; } to { opacity:1; } }
          @keyframes rclZoomImg { from { opacity:0; transform:scale(.92); } to { opacity:1; transform:none; } }
          @media (prefers-reduced-motion: reduce) { .rcl-img-zoom, .rcl-img-zoom img { animation:none; } }
          .rcl-hero-img { width:100%; height:100%; object-fit:cover; object-position:center; display:block; }
          .rcl-hero-flag { position:absolute; top:8px; left:8px; z-index:2; display:inline-flex; align-items:center; gap:4px; background:#dc2626; color:#fff; font-size:10.5px; font-weight:850; letter-spacing:.02em; padding:4px 8px 4px 6px; border-radius:999px; box-shadow:0 4px 10px rgba(220,38,38,.34); }
          .rcl-hero-fallback { width:74px; height:74px; border-radius:20px; display:grid; place-items:center; background:rgba(220,38,38,.10); }
          .rcl-hero-info { position:relative; flex:1; min-width:0; padding:0; background:transparent; display:flex; flex-direction:column; justify-content:center; }
          .rcl-hero-kicker { display:flex; align-items:center; flex-wrap:wrap; gap:7px; margin-bottom:8px; }
          .rcl-risk-badge { display:inline-flex; align-items:center; gap:5px; color:#dc2626; background:rgba(220,38,38,.09); border:1px solid rgba(220,38,38,.18); padding:5px 10px 5px 8px; border-radius:999px; font-size:11px; font-weight:900; letter-spacing:.01em; }
          .rcl-official-badge { display:inline-flex; align-items:center; justify-content:center; color:var(--ink2); background:var(--bg); border:1px solid var(--border); padding:5px 10px; border-radius:999px; font-size:11px; font-weight:850; }
          .dark .rcl-risk-badge { color:#ff9184; background:rgba(220,38,38,.15); border-color:rgba(220,38,38,.30); }
          .rcl-hero-name { font-family:'BL Melody', 'Manrope', sans-serif; font-size:16.5px; font-weight:900; line-height:1.25; letter-spacing:-.01em; color:var(--ink); display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
          .rcl-hero-brand { margin-top:3px; font-size:13px; font-weight:700; color:var(--ink2); }
          .rcl-hero-chips { position:absolute; left:0; right:0; bottom:0; display:flex; flex-wrap:nowrap; align-items:center; gap:5px; margin:0; overflow:hidden; }
          .rcl-chip { display:inline-flex; align-items:center; flex:none; white-space:nowrap; font-size:10px; font-weight:700; color:var(--ink2); background:var(--bg); border:1px solid var(--border); padding:4px 6px; border-radius:8px; }
          .rcl-chip-cat { display:block; flex:0 1 auto; min-width:32px; overflow:hidden; text-overflow:ellipsis; }
          .rcl-chip-date { flex:none; }

          .rcl-noeat { display:flex; align-items:center; gap:13px; padding:14px 15px; border-radius:20px; background:rgba(220,38,38,.10); border:1px solid rgba(220,38,38,.24); }
          .rcl-noeat-ic { width:44px; height:44px; border-radius:14px; background:#dc2626; display:grid; place-items:center; flex:none; box-shadow:0 6px 16px rgba(220,38,38,.32); }
          .rcl-noeat-t { font-size:16px; font-weight:900; color:#dc2626; letter-spacing:-.01em; }
          .dark .rcl-noeat-t { color:#ff8a80; }
          .rcl-noeat-s { font-size:12.5px; color:var(--ink2); margin-top:2px; line-height:1.35; }

          .rcl-sec { background:var(--card); border:1px solid var(--border); border-radius:22px; padding:16px; box-shadow:0 8px 22px rgba(40,20,16,.05), inset 0 1px 0 rgba(255,255,255,.62); }
          /* Carte fusionnée : uniquement le motif et les actions, fond neutre */
          .rcl-merged { background:var(--card); border:1px solid var(--border); border-radius:22px; overflow:hidden; box-shadow:0 8px 22px rgba(40,20,16,.05), inset 0 1px 0 rgba(255,255,255,.62); }
          .rcl-block { padding:16px; }
          .rcl-block + .rcl-block { border-top:1px solid var(--border); }
          .rcl-block-red .rcl-sec-title { color:#dc2626; }
          .dark .rcl-block-red .rcl-sec-title { color:#ff8a80; }
          .rcl-why-msg { font-size:14px; color:var(--ink); line-height:1.55; margin:0 0 9px; }
          .rcl-why-msg:last-child { margin-bottom:0; }
          .rcl-why-msg strong { font-weight:800; color:var(--ink); }
          .rcl-conseq { display:inline-flex; align-items:center; flex-wrap:wrap; gap:5px 8px; margin-top:11px; padding:8px 12px; border-radius:12px; background:rgba(220,38,38,.07); border:1px solid rgba(220,38,38,.17); }
          .rcl-conseq-label { font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:.04em; color:#dc2626; }
          .rcl-conseq-val { font-size:12.5px; font-weight:700; color:var(--ink); }
          .dark .rcl-conseq { background:rgba(220,38,38,.13); border-color:rgba(220,38,38,.28); }
          .dark .rcl-conseq-label { color:#ff8a80; }
          .dark .rcl-conseq-val { color:rgba(255,255,255,.9); }
          .rcl-sec-title { display:flex; align-items:center; gap:8px; font-family:'BL Melody', 'Manrope', sans-serif; font-size:14.5px; font-weight:800; color:var(--ink); letter-spacing:-.01em; margin-bottom:13px; }
          .rcl-rec { display:flex; flex-direction:column; gap:13px; }
          .rcl-row-k { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.04em; color:var(--ink3); }
          .rcl-row-v { font-size:14px; color:var(--ink); line-height:1.5; margin-top:4px; }
          .rcl-row-v.rcl-danger { color:#dc2626; font-weight:700; }
          .dark .rcl-row-v.rcl-danger { color:#ff8a80; }
          .rcl-row-v.muted { color:var(--ink3); font-style:italic; }
          .rcl-clamp { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
          .rcl-more { margin-top:13px; display:inline-flex; align-items:center; gap:5px; font-size:12.5px; font-weight:800; color:var(--accent); background:none; border:none; padding:0; cursor:pointer; font-family:inherit; }

          .rcl-checks { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:11px; }
          .rcl-checks li { display:flex; gap:10px; align-items:flex-start; font-size:13.5px; color:var(--ink); line-height:1.45; }
          .rcl-check-ic { width:24px; height:24px; border-radius:8px; background:rgba(34,197,94,.14); display:grid; place-items:center; flex:none; margin-top:1px; }
          .rcl-comp { margin-top:13px; display:flex; align-items:center; flex-wrap:wrap; gap:6px 8px; font-size:12.5px; font-weight:700; color:#15803d; background:rgba(34,197,94,.10); border:1px solid rgba(34,197,94,.20); border-radius:12px; padding:10px 11px; }
          .dark .rcl-comp { color:#7ee2a8; }
          .rcl-comp-label { font-weight:800; }
          .rcl-comp-item { display:inline-flex; align-items:center; gap:5px; background:rgba(34,197,94,.16); border:1px solid rgba(34,197,94,.24); border-radius:8px; padding:3px 9px; font-weight:700; text-transform:capitalize; }
          .rcl-comp-item svg { flex:none; }
          .dark .rcl-comp-item { background:rgba(34,197,94,.14); border-color:rgba(34,197,94,.28); }
          .rcl-comp-emoji { font-family:"Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",sans-serif; font-size:14px; line-height:1; }

          .rcl-info-card { background:var(--card); border:1px solid var(--border); border-radius:22px; padding:16px; box-shadow:0 8px 22px rgba(40,20,16,.05), inset 0 1px 0 rgba(255,255,255,.62); }
          .dark .rcl-info-card { background:#111826; border-color:rgba(255,255,255,.09); box-shadow:0 16px 36px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.05); }
          .rcl-info-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
          .rcl-info-cell { min-width:0; padding:11px 12px; border-radius:15px; background:rgba(20,28,45,.035); border:1px solid rgba(20,28,45,.06); }
          .rcl-info-cell + .rcl-info-cell { border-top:1px solid rgba(20,28,45,.06); }
          .dark .rcl-info-cell { background:rgba(255,255,255,.04); border-color:rgba(255,255,255,.07); }
          .dark .rcl-info-cell + .rcl-info-cell { border-top-color:rgba(255,255,255,.07); }
          .rcl-info-cell.wide { grid-column:1 / -1; }
          .rcl-zone-count { font-style:normal; text-transform:none; letter-spacing:0; color:var(--accent); }
          .rcl-zone-chips { display:flex; flex-wrap:wrap; gap:5px; margin-top:6px; }
          .rcl-zone-chip {
            font-size:10.5px; font-weight:700; color:var(--blue, #185fa5);
            background:rgba(59,130,246,.09); border:1px solid rgba(59,130,246,.16);
            padding:3px 8px; border-radius:8px; white-space:nowrap;
          }
          .dark .rcl-zone-chip { color:#8ab8f0; background:rgba(59,130,246,.14); border-color:rgba(59,130,246,.26); }
          .rcl-dist-note { display:flex; align-items:flex-start; gap:7px; font-size:12.5px; color:var(--ink2); line-height:1.4; }
          .rcl-dist-note svg { flex:none; margin-top:1px; }
          .rcl-contact-row { display:flex; align-items:center; justify-content:space-between; gap:10px; }
          .rcl-contact-main { min-width:0; }
          .rcl-call-pill {
            flex:none; display:inline-flex; align-items:center; gap:6px;
            padding:8px 13px; border-radius:999px; text-decoration:none;
            color:var(--accent); background:rgba(255,107,53,.10); border:1px solid rgba(255,107,53,.22);
            font-size:12px; font-weight:800;
          }
          .dark .rcl-call-pill { color:#ff9a73; background:rgba(255,107,53,.14); border-color:rgba(255,107,53,.30); }
          .rcl-info-k { display:flex; align-items:center; gap:5px; font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:.02em; color:var(--ink3); }
          .rcl-info-k svg { flex:none; }
          .dark .rcl-info-k { color:rgba(255,255,255,.5); }
          .rcl-info-v { font-size:13px; color:var(--ink); margin-top:4px; line-height:1.42; word-break:break-word; }
          .dark .rcl-info-v { color:rgba(255,255,255,.92); }
          .rcl-stores { display:flex; flex-wrap:wrap; gap:6px; margin-top:5px; }
          .rcl-store { display:inline-flex; align-items:center; gap:6px; background:var(--bg); border:1px solid var(--border); border-radius:9px; padding:3px 9px 3px 3px; font-size:12px; font-weight:700; color:var(--ink); text-transform:capitalize; }
          .dark .rcl-store { background:rgba(255,255,255,.08); border-color:rgba(255,255,255,.12); color:rgba(255,255,255,.88); }
          .rcl-store-badge { width:19px; height:19px; border-radius:6px; display:grid; place-items:center; color:#fff; font-size:10.5px; font-weight:900; flex:none; text-transform:uppercase; }
          .rcl-store-logo { padding:5px 10px; background:#ffffff; border-color:rgba(0,0,0,.08); }
          .rcl-store-logo img { height:16px; width:auto; max-width:92px; object-fit:contain; display:block; }
          .rcl-tel { color:var(--accent); font-weight:700; text-decoration:none; }
          .rcl-source { display:flex; align-items:center; gap:7px; font-size:11.5px; color:var(--ink3); padding:2px 4px; }
          .rcl-cta-inline { position:static !important; left:auto !important; right:auto !important; bottom:auto !important; z-index:auto !important; padding:16px 0 4px !important; background:transparent !important; box-shadow:none !important; }
          .rcl-cta-inline .recall-cta { min-height:50px; height:50px; box-shadow:0 8px 18px rgba(255,107,53,.28); }
          .dark .rcl-cta-inline .recall-cta { box-shadow:0 6px 15px rgba(255,107,53,.20); }
          @media (max-width:380px) {
            .rcl-wrap { padding-inline:14px; }
            .rcl-hero-media { width:116px; min-height:124px; padding:0; }
            .rcl-hero-name { font-size:15.5px; }
          }
        `}</style>
      </div>

      {/* Visionneuse : portal au-dessus de tout (même pattern que la caméra/ScanSheet) */}
      {imgZoom && image && !imgBad && zoomTarget && ReactDOM.createPortal(
        <div className="rcl-img-zoom" role="dialog" aria-label="Photo du produit en grand" onClick={() => setImgZoom(false)}>
          <button type="button" className="rcl-img-zoom-close tappable" aria-label="Fermer la photo" onClick={(e) => { e.stopPropagation(); setImgZoom(false); }}>
            <Icon name="X" size={20} color="#fff" stroke={2.5} />
          </button>
          <img src={image} alt={name} draggable="false" />
        </div>,
        zoomTarget
      )}
    </div>
  );
}

function HomeScreen() {
  const app = window.useApp();
  const toast = useToast();
  const dark = useDarkMode();
  const [tip, setTip] = useState(0);
  const [recallCount, setRecallCount] = useState(() => recallTotalNumber(window.SS.recalls.cachedTotal?.()));
  useEffect(() => {
    const t = setInterval(() => setTip((x) => (x + 1) % window.SS.TIPS.length), 5000);
    return () => clearInterval(t);
  }, []);
  const active = app.activeProfile();
  const recent = app.history.slice(0, 3).map(h => ({ ...window.SS.productById(h.productId), imageUrl: h.imageUrl, date: h.date })).filter(p => p && p.id);
  const openAlerts = app.alerts.filter(a => !a.resolved);
  const shoppingItems = app.shoppingList || [];
  const shoppingNeeded = shoppingItems.filter(item => item.status !== "bought").length;
  const stats = [
    { icon: "Bell", tone: "alerts", value: openAlerts.length, title: "Alertes", sub: openAlerts.length ? "À traiter" : "Aucune alerte active" },
    { icon: "TriangleAlert", tone: "recalls", value: recallCount ? formatRecallNumber(recallCount) : "13 180", title: "Rappels", sub: "Rappels enregistrés", onClick: () => app.go("recallsList") },
    { icon: "ShoppingBasket", tone: "courses", value: Math.max(1, shoppingNeeded || 0), title: "Courses", sub: "Liste active", onClick: () => app.go("shoppingList") },
  ];
  const quick = [
    { id: "favorites", icon: "Heart", color: "rose", label: "Favoris" },
    { id: "history", icon: "History", color: "blue", label: "Historique" },
    { id: "allergies", icon: "ShieldAlert", color: "amber", label: "Allergies" },
    { id: "preferences", icon: "Leaf", color: "green", label: "Préférences" },
    { id: "objectives", icon: "Target", color: "purple", label: "Objectifs" },
    { id: "family", icon: "Users", color: "sky", label: "Famille", tab: true },
    { id: "premium", icon: "Gem", color: "orange", label: "Premium" },
    { id: "settings", icon: "Settings", color: "slate", label: "Paramètres" },
  ];

  return (
    <div className="scroll page-enter app-content" data-page="home">
      <AnimatedContent className="home-orange-shell" distance={30} duration={0.7}>
        <div className="home-orange-card">
          <div className="home-orange-aura home-orange-aura-main" />
          <div className="home-orange-aura home-orange-aura-soft" />
          <div className="home-orange-sheen" />

          <div className="home-orange-content">
            <div className="home-hero-top">
              <div className="home-hero-hello">
                <div className="home-hero-eyebrow">Bonjour</div>
              </div>
              <div className="home-hero-actions">
                <button className={"btn tappable home-hero-icon-btn" + (openAlerts.length > 0 ? " has-alerts" : "")} onClick={() => app.go("alerts", { tab: true })} aria-label="Alertes">
                  <Icon name="Bell" size={20} color="#17172A" stroke={2.15} />
                  {openAlerts.length > 0 && <span className="home-hero-badge">{openAlerts.length}</span>}
                </button>
              </div>
            </div>

            <button type="button" className="home-hero-scan tappable" onClick={() => app.go("scanner", { tab: true })} aria-label="Scanner un produit">
              <div className="home-hero-scan-row">
                <div className="home-hero-scan-icon">
                  <Icon name="ScanLine" size={34} color="#fff" stroke={2.35} />
                </div>
                <div className="home-hero-scan-copy">
                  <h2>Scanner un produit</h2>
                  <div className="home-hero-detect">
                    <span>Détecte :</span>
                    <FlipFadeText
                      words={["Allergènes", "Additifs", "Colorants", "Sucres", "Édulcorants", "Conservateurs"]}
                      interval={2200}
                      textStyle={{ fontSize: 16, fontWeight: 700, color: "#fff", letterSpacing: 0 }}
                    />
                  </div>
                </div>
              </div>
            </button>

            <FamilyAvatarStrip app={app} toast={toast} variant="hero" />
          </div>
        </div>
      </AnimatedContent>

      <div style={{ padding: "14px 16px 20px", display: "flex", flexDirection: "column", gap: 13 }}>
        {/* stats */}
        <AnimatedContent delay={0} distance={26} duration={0.55}>
          <GlowStatsWidgets items={stats} />
        </AnimatedContent>

        {/* produits rappelés (RappelConso officiel) */}
        <Anim delay={100}><RecallsSection onCountChange={setRecallCount} /></Anim>

        {/* ── Assistant IA card */}
        <Anim delay={80} className="home-assistant-compact">
          <AssistantMascot
            variant="home"
            state="normal"
            motion="hello"
            message="Posez-moi une question."
            onClick={() => app.go("aiChat", { type: "general", transition: "homeAssistant" })}
          />
        </Anim>

        {/* tip of day */}
        <Anim delay={60}>
          <div className="card home-tip-card">
            <div className="home-tip-head">
              <span className="home-tip-icon" aria-hidden="true">
                <Icon name="Sparkles" size={19} color="currentColor" stroke={2.3} />
              </span>
              <div className="home-tip-title">
                <span>Conseil du jour</span>
              </div>
              <span className="home-tip-count">{tip + 1}/{window.SS.TIPS.length}</span>
            </div>
            <p className="home-tip-copy">
              <SplitText key={tip} text={window.SS.TIPS[tip]} delay={48} duration={0.65} />
            </p>
            <div className="home-tip-dots">
              {window.SS.TIPS.map((_, i) => (
                <button key={i} type="button" className={i === tip ? "active" : ""}
                  onClick={() => setTip(i)} aria-label={`Conseil ${i + 1} sur ${window.SS.TIPS.length}`} />
              ))}
            </div>
          </div>
        </Anim>

        {/* recent scans */}
        <Anim><div>
          <div className="home-recent-head">
            <h3 className="sec-title">Scans récents</h3>
            <button className="btn btn-ghost home-recent-see-all" onClick={() => app.go("history")}>
              <span>Voir tout</span>
              <Icon name="ChevronRight" size={15} color="currentColor" stroke={2.25} />
            </button>
          </div>
          <div className="card home-recent-list">
            {recent.length === 0 ? (
              <div className="home-recent-empty">Aucun scan encore</div>
            ) : recent.map((p, i) => (
              <RecentScanRow key={`${p.id}-${i}`} product={p} date={p.date} onClick={() => app.go("product", { id: p.id })} />
            ))}
          </div>
        </div></Anim>

        {/* quick access */}
        <Anim><div className="card home-quick-card" style={{ padding: 16 }}>
          <h3 className="sec-title" style={{ marginBottom: 14 }}>Accès rapides</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
            {quick.map((q) => (
              <button key={q.id} className="btn btn-ghost quick-btn quick-btn-bare" onClick={() => app.go(q.id, q.tab ? { tab: true } : undefined)}
                style={{ flexDirection: "column", gap: 8, padding: 0 }}>
                <PastelIcon icon={q.icon} color={q.color} size={62} iconSize={28} radius={20} stroke={2.1} />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--ink)", textAlign: "center", lineHeight: 1.15, minHeight: 28, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>{q.label}</span>
              </button>
            ))}
          </div>
        </div></Anim>

        {/* disclaimer */}
        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}

function Disclaimer({ style: extraStyle }) {
  return (
    <div style={{ display: "flex", gap: 9, padding: "0 4px", alignItems: "flex-start", ...extraStyle }}>
      <Icon name="Info" size={15} color="var(--ink3)" style={{ marginTop: 2, flex: "none" }} />
      <p style={{ fontSize: 11.5, lineHeight: 1.5, color: "var(--ink3)", margin: 0 }}>Cette application fournit une aide à la décision et ne remplace pas un avis médical. Vérifiez toujours l'étiquette officielle.</p>
    </div>
  );
}

// alert card (shared)
function AlertCard({ alert, onClick, onResolve, compact }) {
  const cfg = {
    critical: { color: "red", icon: "ShieldAlert", label: "Critique" },
    important: { color: "amber", icon: "AlertTriangle", label: "Important" },
    resolved: { color: "green", icon: "CheckCircle2", label: "Résolu" },
  }[alert.level];
  const product = window.SS.productById(alert.productId);
  const prof = window.SS.PROFILES.find(p => p.id === alert.profileId);
  const c = window.SS.COLORS[cfg.color];
  return (
    <div className="card tappable" onClick={onClick} style={{ padding: 14, borderLeft: `3px solid ${c.ink}` }}>
      <div style={{ display: "flex", gap: 12 }}>
        <PastelIcon icon={cfg.icon} color={cfg.color} size={46} iconSize={23} radius={14} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 800, flex: 1, minWidth: 0, lineHeight: 1.25 }}>{alert.title}</span>
            <span className="chip" style={{ background: c.pastel, color: c.ink, padding: "3px 9px", fontSize: 11, flex: "none", whiteSpace: "nowrap" }}>{cfg.label}</span>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink2)", marginTop: 2 }}>{product ? product.name : ""} · {prof ? prof.name : ""}</div>
          <p style={{ fontSize: 13, color: "var(--ink2)", margin: "7px 0 0", lineHeight: 1.45 }}>{alert.desc}</p>
          {!compact && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 11 }}>
              <span style={{ fontSize: 11.5, color: "var(--ink3)" }}>{alert.date}</span>
              {!alert.resolved && onResolve && (
                <button className="btn tappable" onClick={(e) => { e.stopPropagation(); onResolve(alert.id); }}
                  style={{ background: window.SS.COLORS.green.pastel, color: "var(--green)", borderRadius: 11, padding: "7px 13px", fontSize: 12.5 }}>
                  <Icon name="Check" size={14} color="var(--green)" stroke={2.6} /> Résolu
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// compact alert card for home screen
function CompactAlertCard({ alert, app }) {
  const toast = useToast();
  const cfg = {
    critical: { color: "red",   icon: "ShieldAlert",   label: "Critique",  bg: "rgba(239,68,68,.05)"  },
    important:{ color: "amber", icon: "AlertTriangle", label: "Important", bg: "rgba(245,158,11,.05)" },
    resolved: { color: "green", icon: "CheckCircle2",  label: "Résolu",   bg: "rgba(34,197,94,.05)"  },
  }[alert.level] || { color: "amber", icon: "AlertTriangle", label: "Alerte", bg: "rgba(245,158,11,.05)" };
  const product = window.SS.productById(alert.productId);
  const prof = window.SS.PROFILES.find(p => p.id === alert.profileId);
  const c = window.SS.COLORS[cfg.color];
  return (
    <div className="card tappable home-alert-card" onClick={() => app.go("alertDetail", { id: alert.id })}
      style={{ overflow: "hidden" }}>
      <div style={{ padding: "12px 14px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: c.pastel, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <Icon name={cfg.icon} size={22} color={c.ink} stroke={2.3} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14.5, fontWeight: 800 }}>{alert.title}</span>
              <span style={{ fontSize: 11, fontWeight: 700, background: c.ink, color: "#fff", borderRadius: 99, padding: "2px 8px", flex: "none" }}>{cfg.label}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 3 }}>
              {product ? product.name : ""} · {prof ? prof.name : ""}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink2)", marginTop: 5, lineHeight: 1.45 }}>{alert.desc}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <span style={{ fontSize: 11, color: "var(--ink3)" }}>{alert.date}</span>
          <div style={{ display: "flex", gap: 7 }}>
            {!alert.resolved && (
              <button onClick={e => { e.stopPropagation(); app.resolveAlert(alert.id); toast({ type: "success", title: "Alerte résolue" }); }}
                style={{ background: c.pastel, color: c.ink, border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}>
                <Icon name="Check" size={13} color={c.ink} stroke={2.6} /> Résolu
              </button>
            )}
            <button onClick={e => { e.stopPropagation(); app.go("alertDetail", { id: alert.id }); }}
              style={{ background: "rgba(23,23,42,.07)", color: "var(--ink)", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}>
              Voir <Icon name="ArrowRight" size={12} color="var(--ink)" stroke={2.4} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- SCANNER ----------------

// Scan limit: 30 per 30 minutes, stored in localStorage.
const SCAN_LIMIT = 30;
const SCAN_WINDOW_MS = 30 * 60 * 1000;

function useScanLimit() {
  const loadState = () => {
    try {
      const s = JSON.parse(localStorage.getItem('ss_scan_limit') || 'null');
      if (!s) return { count: 0, windowStart: Date.now() };
      if (Date.now() - s.windowStart >= SCAN_WINDOW_MS) return { count: 0, windowStart: Date.now() };
      return { ...s, count: Math.min(SCAN_LIMIT, Math.max(0, Number(s.count) || 0)) };
    } catch { return { count: 0, windowStart: Date.now() }; }
  };
  const [lim, setLim] = useState(loadState);

  // Sync every 5s so the countdown stays live
  useEffect(() => {
    const iv = setInterval(() => {
      setLim(prev => {
        if (Date.now() - prev.windowStart >= SCAN_WINDOW_MS) {
          const next = { count: 0, windowStart: Date.now() };
          localStorage.setItem('ss_scan_limit', JSON.stringify(next));
          return next;
        }
        const next = { ...prev, count: Math.min(SCAN_LIMIT, Math.max(0, Number(prev.count) || 0)) };
        if (next.count !== prev.count) localStorage.setItem('ss_scan_limit', JSON.stringify(next));
        return next;
      });
    }, 5000);
    return () => clearInterval(iv);
  }, []);

  const increment = () => {
    setLim(prev => {
      const base = Date.now() - prev.windowStart >= SCAN_WINDOW_MS ? { count: 0, windowStart: Date.now() } : prev;
      const next = { ...base, count: Math.min(SCAN_LIMIT, base.count + 1) };
      localStorage.setItem('ss_scan_limit', JSON.stringify(next));
      return next;
    });
  };

  const remaining = Math.max(0, SCAN_LIMIT - lim.count);
  const msLeft = Math.max(0, SCAN_WINDOW_MS - (Date.now() - lim.windowStart));
  const minLeft = Math.ceil(msLeft / 60000);
  return { count: lim.count, remaining, minLeft, increment, limit: SCAN_LIMIT, pct: lim.count / SCAN_LIMIT };
}

function ScanQuotaBar({ scanLim, compact = false }) {
  const used = Math.min(scanLim.limit, Math.max(0, Number(scanLim.count) || 0));
  const level = scanLim.remaining <= 0
    ? "empty"
    : used <= 10
    ? "good"
    : used <= 22
    ? "medium"
    : "low";
  const label = scanLim.remaining > 0
    ? `${scanLim.remaining} scan${scanLim.remaining > 1 ? "s" : ""} restant${scanLim.remaining > 1 ? "s" : ""}`
    : "Limite atteinte";
  return (
    <div
      className={`scan-quota-bar scan-quota-${level}${compact ? " scan-quota-compact" : ""}`}
      style={{ "--scan-used-pct": `${Math.min(100, Math.max(0, scanLim.pct * 100))}%` }}
      aria-label={`${scanLim.remaining} scans restants`}
    >
      <div className="scan-quota-main">
        <span className="scan-quota-icon">
          <Icon name="ScanQrCode" size={15} color="currentColor" stroke={2.5} />
        </span>
        <span className="scan-quota-copy">
          <strong>{label}</strong>
        </span>
        <span className="scan-quota-count">{used}/{scanLim.limit}</span>
      </div>
      <div className="scan-quota-track" aria-hidden="true">
        <span className="scan-quota-fill" />
        <span key={scanLim.count} className="scan-quota-cursor" />
      </div>
    </div>
  );
}

/* Compte progressif d'un nombre (de la valeur précédente vers la cible) — transform/opacity-safe. */
function useCountUp(target, duration = 700) {
  const [val, setVal] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    const safe = typeof target === "number" && isFinite(target) ? target : 0;
    const from = fromRef.current;
    if (safe === from) { setVal(safe); return; }
    let raf, start;
    const step = (t) => {
      if (start == null) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(from + (safe - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else fromRef.current = safe;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

/* ── Scanner « Assiette » : photo → estimation de calories (mock IA vision) ── */
function MealScan({ app, toast, scanLim }) {
  const dark = useDarkMode();
  const fileRef = useRef(null);
  const [image, setImage] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [keepPhoto, setKeepPhoto] = useState(false);
  const [mealError, setMealError] = useState("");

  const pickFile = (capture) => {
    const el = fileRef.current;
    if (!el) return;
    if (capture) el.setAttribute("capture", "environment"); else el.removeAttribute("capture");
    el.value = "";
    el.click();
  };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { setImage(String(reader.result || "")); setResult(null); setMealError(""); };
    reader.readAsDataURL(f);
  };
  const analyze = async () => {
    if (!image) return;
    if (scanLim && scanLim.remaining <= 0) { toast({ type: "warning", title: "Limite atteinte" }); return; }
    setAnalyzing(true); setResult(null); setMealError("");
    try {
      const r = await window.SS.mealVision.analyze(image);
      setResult(r);
      if (r && r.demo) toast({ type: "info", title: "Mode démo", sub: "Branche ton backend IA pour analyser la vraie photo." });
      if (scanLim && scanLim.increment) scanLim.increment();
    } catch (e) {
      setMealError("plate_scan_failed");
      toast({ type: "error", title: "Analyse impossible", sub: "Réessayez dans un instant." });
    } finally {
      setAnalyzing(false);
    }
  };
  const reset = () => { setImage(null); setResult(null); setAnalyzing(false); setMealError(""); };

  if (result) {
    return <MealResult result={result} image={image} keepPhoto={keepPhoto} setKeepPhoto={setKeepPhoto} app={app} toast={toast} onAnother={reset} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
      <div className="card" style={{ padding: 18 }}>
        {image ? (
          <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", aspectRatio: "4/3", background: "#15171f" }}>
            <img src={image} alt="Aperçu du repas" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            {!analyzing && (
              <button className="tappable" onClick={() => pickFile(false)}
                style={{ position: "absolute", top: 10, right: 10, display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 11px", borderRadius: 999, background: "rgba(0,0,0,.5)", color: "#fff", border: "none", fontSize: 12, fontWeight: 700, backdropFilter: "blur(6px)" }}>
                <Icon name="RefreshCw" size={13} color="#fff" stroke={2.3} /> Changer
              </button>
            )}
          </div>
        ) : (
          <div style={{ aspectRatio: "4/3", borderRadius: 20, border: "2px dashed var(--border)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: "var(--bg)", textAlign: "center", padding: 16 }}>
            <PastelIcon icon="Utensils" color="orange" size={64} radius={22} iconSize={32} />
            <div style={{ fontSize: 15, fontWeight: 800 }}>Analyser un repas</div>
            <div style={{ fontSize: 12.5, color: "var(--ink2)", maxWidth: 250, lineHeight: 1.5 }}>Prenez une photo de votre assiette pour une <strong>estimation</strong> des calories.</div>
          </div>
        )}

        {analyzing ? (
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 9, padding: "8px 0" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid var(--border)", borderTopColor: "var(--accent)", animation: "ssSpin .8s linear infinite" }} />
            <div style={{ fontSize: 14, fontWeight: 800, color: "var(--ink2)" }}>Analyse du repas…</div>
            <FlipFadeText words={["Détection des aliments…", "Estimation des portions…", "Calcul des calories…"]} interval={900} textStyle={{ fontSize: 12, color: "var(--ink3)", fontWeight: 600 }} />
          </div>
        ) : image ? (
          <button className="btn" onClick={analyze}
            style={{ marginTop: 16, width: "100%", padding: 16, borderRadius: 16, background: "linear-gradient(135deg, #ff8c5a, #ff7540)", color: "#fff", fontSize: 16, fontWeight: 800, border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", fontFamily: "inherit" }}>
            <Icon name="Sparkles" size={20} color="#fff" stroke={2.3} /> Analyser le repas
          </button>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 16 }}>
            <button className="btn" onClick={() => pickFile(true)}
              style={{ padding: 14, borderRadius: 15, background: "linear-gradient(135deg, #ff8c5a, #ff7540)", color: "#fff", fontSize: 14, fontWeight: 800, border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "inherit" }}>
              <Icon name="Camera" size={18} color="#fff" stroke={2.4} /> Prendre une photo
            </button>
            <button className="btn tappable" onClick={() => pickFile(false)}
              style={{ padding: 14, borderRadius: 15, background: "var(--bg)", border: "1.5px solid var(--border)", color: "var(--ink)", fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Icon name="Image" size={18} color="var(--ink2)" stroke={2.3} /> Importer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MealResult({ result, image, keepPhoto, setKeepPhoto, app, toast, onAnother }) {
  const [foods, setFoods] = useState(() => (result.foods || []).map(f => ({
    name: f.name,
    portionEstimate: f.portionEstimate,
    caloriesEstimate: typeof f.caloriesEstimate === "number" ? f.caloriesEstimate : null,
    confidence: f.confidence,
  })));
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const recommendations = (Array.isArray(result.recommendations) ? result.recommendations : []).filter(r => typeof r === "string" && r.trim());

  const total = Math.round(foods.reduce((s, f) => s + (typeof f.caloriesEstimate === "number" ? f.caloriesEstimate : 0), 0));
  const display = useCountUp(total, 700);
  const shown = editing ? total : display;

  const patchFood = (i, patch) => { setFoods(fs => fs.map((f, j) => j === i ? { ...f, ...patch } : f)); setSaved(false); };
  const removeFood = (i) => { setFoods(fs => fs.filter((_, j) => j !== i)); setSaved(false); };
  const addFood = () => { setFoods(fs => [...fs, { name: "Nouvel aliment", portionEstimate: "1 portion", caloriesEstimate: 50, confidence: "medium" }]); setSaved(false); };
  const parseKcal = (v) => { const s = String(v).trim(); if (!s) return null; const n = parseInt(s, 10); return isFinite(n) && n >= 0 ? n : null; };

  const conf = {
    high:   { label: "Confiance élevée", color: "var(--green)", soft: "rgba(34,197,94,.13)" },
    medium: { label: "Confiance moyenne", color: "var(--amber)", soft: "rgba(245,158,11,.14)" },
    low:    { label: "Confiance faible", color: "var(--ink2)", soft: "var(--bg)" },
  }[result.confidence] || { label: "Aliments à confirmer", color: "var(--ink2)", soft: "var(--bg)" };

  const m = result.macros || null;
  const macroList = m ? [["Protéines", m.proteins, "blue"], ["Glucides", m.carbs, "amber"], ["Lipides", m.fats, "purple"]] : [];

  const inputStyle = { width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--card)", color: "var(--ink)", fontSize: 13, fontFamily: "inherit", fontWeight: 600 };

  const save = () => {
    app.addMeal({
      id: result.id,
      type: "meal",
      image: keepPhoto ? (image || null) : null,
      totalCaloriesEstimate: total,
      confidence: result.confidence,
      foods: foods.map(f => ({ name: (f.name || "Aliment").trim() || "Aliment", portionEstimate: f.portionEstimate || "", caloriesEstimate: typeof f.caloriesEstimate === "number" ? f.caloriesEstimate : null, confidence: f.confidence || null })),
      macros: result.macros || null,
      date: "À l'instant",
    });
    setSaved(true);
    toast({ type: "success", title: "Repas enregistré", sub: `≈ ${total} kcal dans l'historique` });
  };

  return (
    <div className="meal-result card" style={{ padding: 0, overflow: "hidden" }}>
      {image && (
        <div style={{ aspectRatio: "16/10", background: "#15171f" }}>
          <img src={image} alt="Repas analysé" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      )}
      <div style={{ padding: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", rowGap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "var(--ink3)", letterSpacing: ".06em", textTransform: "uppercase" }}>Analyse du repas</span>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
            {result.demo && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 800, color: "var(--accent)", background: "var(--accent-pastel)", border: "1px solid rgba(255,107,53,.28)", padding: "4px 8px", borderRadius: 999 }}>
                <Icon name="FlaskConical" size={11} color="var(--accent)" stroke={2.4} /> Mode démo
              </span>
            )}
            <span style={{ fontSize: 11, fontWeight: 800, color: conf.color, background: conf.soft, padding: "5px 10px", borderRadius: 999 }}>{conf.label}</span>
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: 11.5, fontWeight: 700, color: "var(--ink3)" }}>Total estimé</div>
        <div style={{ marginTop: 2, display: "flex", alignItems: "baseline", gap: 7, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 800, color: "var(--ink2)" }}>≈</span>
          <strong style={{ fontSize: 38, fontWeight: 900, color: "var(--accent)", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{shown}</strong>
          <span style={{ fontSize: 15, fontWeight: 800, color: "var(--ink2)" }}>kcal estimées</span>
        </div>
        {result.demo && (
          <div style={{ marginTop: 8, fontSize: 11.5, color: "var(--ink3)", lineHeight: 1.45 }}>
            Analyse estimée à confirmer — vérifiez et corrigez les aliments ci-dessous.
          </div>
        )}

        {macroList.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
            {macroList.map(([label, val, color]) => {
              const c = window.SS.COLORS[color] || window.SS.COLORS.orange;
              return (
                <div key={label} style={{ background: "var(--bg)", border: "1px solid var(--border-soft)", borderRadius: 14, padding: "10px 6px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 850, color: c.ink, fontVariantNumeric: "tabular-nums" }}>{typeof val === "number" && val > 0 ? `≈ ${val} g` : "—"}</div>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink3)", marginTop: 2 }}>{label}</div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "18px 0 4px" }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)" }}>Aliments détectés</span>
          <button className="tappable" onClick={() => setEditing(e => !e)}
            style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, fontWeight: 800, color: "var(--accent)", background: "var(--accent-pastel)", border: "none", borderRadius: 999, padding: "6px 11px", cursor: "pointer", fontFamily: "inherit" }}>
            <Icon name={editing ? "Check" : "SlidersHorizontal"} size={14} color="var(--accent)" stroke={2.3} /> {editing ? "Terminé" : "Modifier"}
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--ink3)", marginBottom: 10 }}>Uniquement ce qui est visible sur la photo.</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {foods.map((f, i) => {
            const uncertain = typeof f.caloriesEstimate !== "number";
            if (editing) {
              return (
                <div key={i} className="meal-food" style={{ "--i": i, background: "var(--bg)", border: "1px solid var(--border-soft)", borderRadius: 14, padding: "11px 13px" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input value={f.name} onChange={e => patchFood(i, { name: e.target.value })} placeholder="Nom de l'aliment" style={{ ...inputStyle, fontWeight: 800 }} />
                    <button className="tappable" onClick={() => removeFood(i)} aria-label="Supprimer" style={{ flex: "none", width: 34, height: 34, borderRadius: 10, border: "1px solid var(--border)", background: "var(--card)", display: "grid", placeItems: "center", cursor: "pointer" }}>
                      <Icon name="Trash2" size={15} color="#ef4444" stroke={2.2} />
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <input value={f.portionEstimate || ""} onChange={e => patchFood(i, { portionEstimate: e.target.value })} placeholder="Portion (ex : 1 tranche)" style={{ ...inputStyle, flex: 2, minWidth: 0 }} />
                    <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                      <input value={typeof f.caloriesEstimate === "number" ? f.caloriesEstimate : ""} onChange={e => patchFood(i, { caloriesEstimate: parseKcal(e.target.value) })} inputMode="numeric" placeholder="kcal" style={{ ...inputStyle, paddingRight: 38, textAlign: "right" }} />
                      <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 11, fontWeight: 700, color: "var(--ink3)", pointerEvents: "none" }}>kcal</span>
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div key={i} className="meal-food" style={{ "--i": i, background: "var(--bg)", border: "1px solid var(--border-soft)", borderRadius: 14, padding: "11px 13px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "var(--ink)", overflowWrap: "anywhere" }}>{f.name || "Aliment"}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink3)", marginTop: 2 }}>{uncertain ? ((f.portionEstimate && f.portionEstimate !== "quantité incertaine") ? f.portionEstimate : "Quantité exacte non fournie") : `Portion estimée : ${f.portionEstimate}`}</div>
                  </div>
                  <div style={{ flex: "none", textAlign: "right" }}>
                    {uncertain
                      ? <span style={{ fontSize: 11.5, fontWeight: 800, color: "var(--amber)" }}>À confirmer</span>
                      : <span style={{ fontSize: 14.5, fontWeight: 850, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>≈ {f.caloriesEstimate} kcal</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {editing && (
          <button className="tappable" onClick={addFood}
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", marginTop: 8, padding: "11px 0", borderRadius: 12, border: "1.5px dashed var(--border)", background: "transparent", color: "var(--accent)", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>
            <Icon name="Plus" size={16} color="var(--accent)" stroke={2.5} /> Ajouter un aliment oublié
          </button>
        )}

        {recommendations.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)" }}>Recommandations</span>
            <div style={{ fontSize: 11, color: "var(--ink3)", margin: "2px 0 10px" }}>Suggestions pour compléter le repas (pas des aliments détectés).</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recommendations.map((r, i) => (
                <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start", background: "var(--accent-pastel)", border: "1px solid rgba(255,107,53,.16)", borderRadius: 13, padding: "10px 12px" }}>
                  <Icon name="Leaf" size={15} color="var(--accent)" stroke={2.3} style={{ flex: "none", marginTop: 1 }} />
                  <span style={{ fontSize: 12.5, color: "var(--ink2)", lineHeight: 1.4, fontWeight: 600 }}>{r}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button className="tappable" onClick={() => { setKeepPhoto(k => !k); setSaved(false); }}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", marginTop: 14, padding: "11px 13px", borderRadius: 14, background: "var(--bg)", border: "1px solid var(--border-soft)", textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
          <Icon name={keepPhoto ? "ImageDown" : "ImageOff"} size={18} color="var(--ink2)" stroke={2.2} />
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 700, color: "var(--ink2)" }}>{keepPhoto ? "Conserver la photo dans l'historique" : "Ne pas conserver la photo"}</span>
          <span style={{ width: 40, height: 24, borderRadius: 999, background: keepPhoto ? "var(--accent)" : "var(--border)", position: "relative", flex: "none", transition: "background .2s" }}>
            <span style={{ position: "absolute", top: 2, left: keepPhoto ? 18 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
          </span>
        </button>

        <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 12 }}>
          <Icon name="Info" size={15} color="var(--ink3)" stroke={2.2} style={{ flex: "none", marginTop: 1 }} />
          <span style={{ fontSize: 11, color: "var(--ink3)", lineHeight: 1.45 }}>Cette estimation est indicative et ne remplace pas un avis professionnel.</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
          <button className="btn" onClick={save} disabled={saved}
            style={{ width: "100%", padding: 15, borderRadius: 16, color: "#fff", fontSize: 15, fontWeight: 800, border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, cursor: saved ? "default" : "pointer", fontFamily: "inherit", background: saved ? "var(--green)" : "linear-gradient(135deg, #ff8c5a, #ff7540)" }}>
            <Icon name={saved ? "Check" : "BookmarkPlus"} size={19} color="#fff" stroke={2.4} /> {saved ? "Enregistré dans l'historique" : "Enregistrer dans l'historique"}
          </button>
          <button className="btn tappable" onClick={onAnother}
            style={{ width: "100%", padding: 14, borderRadius: 16, background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)", fontSize: 14.5, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
            <Icon name="RotateCcw" size={17} color="var(--ink2)" stroke={2.3} /> Scanner une autre assiette
          </button>
        </div>
      </div>
    </div>
  );
}

function ScannerScreen() {
  const app = window.useApp();
  const toast = useToast();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const [mode, setMode] = useState("barcode");
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraErrorType, setCameraErrorType] = useState("camera_unavailable");
  const [result, setResult] = useState(null);
  const [query, setQuery] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [offLoading, setOffLoading] = useState(false);
  const [offNotFound, setOffNotFound] = useState(false);
  const [offErrorType, setOffErrorType] = useState("");
  const [camOpen, setCamOpen] = useState(false);              // écran caméra plein écran ouvert
  const [codeDetected, setCodeDetected] = useState(false);    // « Code détecté » affiché pendant la recherche
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const lastScanRef = useRef({ code: "", t: 0 });             // anti double-scan (cooldown)
  const camSessionRef = useRef(0);                            // jeton de session : invalide les inits caméra obsolètes
  const scanLim = useScanLimit();

  const cameraMessageFor = (error) => {
    const name = error?.name || "";
    if (!window.isSecureContext && !location.hostname.includes("localhost") && location.hostname !== "127.0.0.1") {
      return "La caméra demande une connexion sécurisée. Ouvrez l'application en HTTPS ou sur localhost.";
    }
    if (name === "NotAllowedError" || name === "SecurityError") {
      return "Accès caméra refusé. Autorisez la caméra dans le navigateur ou utilisez la saisie manuelle.";
    }
    if (name === "NotFoundError" || name === "OverconstrainedError") {
      return "Aucune caméra compatible n'a été trouvée. Utilisez la saisie manuelle du code-barres.";
    }
    if (name === "NotReadableError" || name === "AbortError") {
      return "La caméra est déjà utilisée ou temporairement indisponible. Fermez les autres applications puis réessayez.";
    }
    return "Impossible d'accéder à la caméra. Utilisez la saisie manuelle ou réessayez après avoir vérifié les autorisations.";
  };

  const stopCamera = () => {
    if (scanTimerRef.current) clearInterval(scanTimerRef.current);
    scanTimerRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
    setCodeDetected(false);
    setTorchSupported(false);
    setTorchOn(false);
  };

  useEffect(() => () => stopCamera(), []);

  // Bloque le scroll de la page pendant que l'écran caméra plein écran est ouvert.
  useEffect(() => {
    if (camOpen) document.body.classList.add("scanning-active");
    else document.body.classList.remove("scanning-active");
    return () => document.body.classList.remove("scanning-active");
  }, [camOpen]);

  // ── Recherche par code-barres via Open Food Facts ──
  const lookupBarcode = async (codeRaw) => {
    const code = String(codeRaw != null ? codeRaw : barcodeInput).replace(/\D/g, "");
    if (code.length < 8) {
      setOffNotFound(false);
      setOffErrorType("invalid_barcode");
      toast({ type: "warning", title: "Code-barres invalide", sub: "Entrez au moins 8 chiffres." });
      return;
    }
    if (scanLim.remaining <= 0) {
      setOffNotFound(false);
      setOffErrorType("scan_quota_reached");
      toast({ type: "warning", title: "Limite atteinte" });
      return;
    }
    setOffLoading(true); setOffNotFound(false); setOffErrorType(""); setResult(null);
    try {
      const p = await window.SSOFF.fetchProduct(code);
      setOffLoading(false);
      if (!p) { setOffNotFound(true); setCodeDetected(false); return; }
      setResult(p);
      stopCamera();                                    // coupe le flux caméra proprement
      setCamOpen(false);                               // ferme l'écran caméra → la fiche résultat monte du bas
      app.addScan(p.id, window.SS.getProductImage(p));
      scanLim.increment();
      const active = app.activeProfile();
      const hit = p.allergens.find(a => active.allergies.includes(a));
      if (hit) toast({ type: "error", title: "Allergène déclaré", sub: `${window.SS.allergenById(hit).label} — profil ${active.name}` });
      else if (p.score < 4) toast({ type: "warning", title: "Produit peu adapté à vos préférences", sub: p.name });
      else toast({ type: "success", title: "Produit trouvé", sub: p.name });
    } catch (e) {
      setOffLoading(false);
      setCodeDetected(false);
      setOffErrorType(navigator.onLine === false ? "offline" : "product_api_error");
      toast({ type: "error", title: "Erreur réseau", sub: "Vérifiez votre connexion et réessayez." });
    }
  };

  // Privilégie la caméra arrière PRINCIPALE (évite l'ultra grand-angle 0.5x / téléobjectif),
  // avec repli sûr : un téléphone mono-caméra reçoit simplement le flux "environment".
  const getRearStream = async () => {
    const base = { width: { ideal: 1280 }, height: { ideal: 720 } };
    let stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, ...base }, audio: false,
    });
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === "videoinput");
      if (cams.length > 1) {
        const isUltra = (l) => /ultra|wide|grand.?angle|0\.5|t[ée]l[ée]/i.test(l || "");
        const isBack = (l) => /back|rear|environment|arri[èe]re/i.test(l || "");
        const main = cams.find((d) => isBack(d.label) && !isUltra(d.label)) || cams.find((d) => !isUltra(d.label));
        const track = stream.getVideoTracks()[0];
        const curId = track && track.getSettings ? track.getSettings().deviceId : null;
        if (main && main.deviceId && main.deviceId !== curId) {
          stream.getTracks().forEach((t) => t.stop());
          stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: main.deviceId }, ...base }, audio: false,
          });
        }
      }
    } catch (e) { /* labels indisponibles / un seul capteur → on garde le flux environment */ }
    return stream;
  };

  const openCamera = () => {
    if (scanLim.remaining <= 0) {
      setOffErrorType("scan_quota_reached");
      toast({ type: "warning", title: "Limite atteinte" });
      return;
    }
    lastScanRef.current = { code: "", t: 0 };
    setOffNotFound(false); setOffErrorType(""); setCameraError("");
    setCamOpen(true);
    startCameraScan();
  };
  const closeCamera = () => {
    camSessionRef.current++;                           // invalide toute init caméra encore en cours
    stopCamera();
    setCamOpen(false);
    setOffNotFound(false); setOffErrorType(""); setCameraError("");
  };

  const startCameraScan = async () => {
    if (scanLim.remaining <= 0) {
      setOffErrorType("scan_quota_reached");
      toast({ type: "warning", title: "Limite atteinte" });
      return;
    }
    stopCamera();                                      // nettoie un éventuel flux encore actif (réessai)
    const session = ++camSessionRef.current;           // toute init plus ancienne devient obsolète
    setCameraError("");
    setOffErrorType("");
    setOffNotFound(false);
    setResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraErrorType("camera_unavailable");
      setCameraError("La caméra n'est pas disponible dans ce navigateur. Entrez le code-barres manuellement.");
      return;
    }

    if (!("BarcodeDetector" in window)) {
      setCameraErrorType("camera_unavailable");
      setCameraError("Ce navigateur ne sait pas lire les codes-barres directement. Entrez le code-barres manuellement.");
      return;
    }

    try {
      const stream = await getRearStream();
      if (session !== camSessionRef.current) {         // annulé/réessayé pendant l'init → on éteint ce flux orphelin
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setScanning(true);
      requestAnimationFrame(async () => {
        if (session !== camSessionRef.current || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        if (session !== camSessionRef.current) return;

        // Best-effort : focus continu + léger zoom (meilleure lecture) + détection de la torche.
        // Aucun de ces réglages n'est bloquant : si non supporté → silencieux, pas d'erreur.
        try {
          const track = stream.getVideoTracks()[0];
          const caps = track && track.getCapabilities ? track.getCapabilities() : {};
          const adv = [];
          if (Array.isArray(caps.focusMode) && caps.focusMode.includes("continuous")) adv.push({ focusMode: "continuous" });
          if (caps.zoom && typeof caps.zoom.max === "number" && caps.zoom.max > 1) {
            const z = Math.min(caps.zoom.max, Math.max(caps.zoom.min || 1, 1.4));
            if (z > 1) adv.push({ zoom: z });
          }
          if (adv.length) await track.applyConstraints({ advanced: adv });
          if (caps.torch) setTorchSupported(true);
        } catch (e) { /* réglages avancés non supportés → on continue sans */ }

        const detector = new window.BarcodeDetector({
          formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"],
        });
        scanTimerRef.current = setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const codes = await detector.detect(videoRef.current);
            // Un seul traitement à la fois : si la détection a été mise en pause ou la session
            // fermée pendant que detect() était en vol, on ignore ce résultat (pas de double recherche).
            if (!scanTimerRef.current || session !== camSessionRef.current) return;
            const value = codes[0]?.rawValue;
            if (!value) return;
            // Cooldown anti double-scan : ignore le même code pendant 1,8 s.
            const now = Date.now();
            if (lastScanRef.current.code === value && now - lastScanRef.current.t < 1800) return;
            lastScanRef.current = { code: value, t: now };
            // Pause de la DÉTECTION seulement : la caméra reste visible pendant la recherche.
            if (scanTimerRef.current) { clearInterval(scanTimerRef.current); scanTimerRef.current = null; }
            setCodeDetected(true);
            setBarcodeInput(value);
            lookupBarcode(value);
          } catch {}
        }, 420);
      });
    } catch (error) {
      stopCamera();
      setCameraErrorType((error?.name === "NotAllowedError" || error?.name === "SecurityError") ? "camera_permission_denied" : "camera_unavailable");
      setCameraError(cameraMessageFor(error));
    }
  };

  const suggestions = ["Yaourt fraise", "Soda orange", "Biscuits chocolat", "Pâtes complètes"];
  const searchResults = query.trim().length < 2 ? [] : window.SS.PRODUCTS
    .filter((product) => `${product.name} ${product.brand}`.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 6);
  const activeIdx = ["barcode","plate","search"].indexOf(mode);

  // Lampe torche (uniquement si le matériel la supporte — sinon le bouton n'apparaît pas).
  const toggleTorch = async () => {
    const track = streamRef.current && streamRef.current.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn }] });
      setTorchOn(!torchOn);
    } catch (e) { /* torche non disponible → on n'affiche pas d'erreur */ }
  };

  // État "problème" affiché DANS l'écran caméra (jamais en bas de page) — chaque cas a son message.
  const camNetErr = offErrorType === "product_api_error" || offErrorType === "offline";
  const camBadCode = offErrorType === "invalid_barcode";
  const camProblem = offNotFound || !!cameraError || camNetErr || camBadCode;
  const camProblemMeta = offNotFound
    ? { icon: "PackageX", title: "Produit non trouvé", sub: "Ce code-barres n'est pas encore disponible." }
    : cameraError
    ? (cameraErrorType === "camera_permission_denied"
      ? { icon: "CameraOff", title: "Autorisation caméra refusée", sub: cameraError }
      : { icon: "CameraOff", title: "Caméra indisponible", sub: cameraError })
    : camBadCode
    ? { icon: "ScanBarcode", title: "Code-barres illisible", sub: "Le code n'a pas pu être lu correctement. Replacez-le bien à plat dans le cadre." }
    : { icon: "WifiOff", title: "Erreur réseau", sub: "Vérifiez votre connexion et réessayez." };
  const retryScan = () => {
    lastScanRef.current = { code: "", t: 0 };          // un même code rescanné après échec → nouvelle recherche propre
    setOffNotFound(false); setOffErrorType(""); setCameraError(""); setCodeDetected(false);
    startCameraScan();
  };
  const camTarget = typeof document !== "undefined" ? document.querySelector(".phone-screen") : null;

  return (
    <div className="scroll page-enter app-content" data-page="scanner">
      <PageHeader title="Scanner" />
      <div style={{ padding: "8px 18px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Mode tabs — iOS glass segmented control ── */}
        <div className="scanner-segmented-control" style={{ position: "relative" }}>
          <div className="ss-btn-3d-slide" style={{
            position: "absolute", top: 4, bottom: 4, left: 4,
            width: "calc((100% - 8px) / 3)",
            transform: `translateX(calc(${activeIdx} * 100%))`,
            borderRadius: 999,
            transition: "transform .32s cubic-bezier(.22, 1, .36, 1)",
            pointerEvents: "none",
            zIndex: 1,
          }} />
          {[["barcode","ScanBarcode","Code-barres"], ["plate","Utensils","Calories"], ["search","Search","Recherche"]].map(([k, ic, l]) => {
            const on = mode === k;
            return (
              <button key={k} className={`scanner-segmented-item${on ? " active" : ""}`}
                onClick={() => { stopCamera(); setMode(k); setResult(null); }}>
                <span className="scanner-segmented-icon">
                  <Icon name={ic} size={18} color="currentColor" stroke={on ? 2.4 : 2} />
                </span>
                <span className="scanner-segmented-label">{l}</span>
              </button>
            );
          })}
        </div>

        <div className="scanner-mode-panel" key={mode}>
        {mode === "barcode" && (
          <div className="card" style={{ padding: 18 }}>
            <div className="scanner-visual-frame" style={{ position: "relative", aspectRatio: "1/1", borderRadius: 22, background: "#15171f", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {[[16,16,"tl"],[16,16,"tr"],[16,16,"bl"],[16,16,"br"]].map((_, i) => {
                const pos = ["tl","tr","bl","br"][i];
                const base = { position: "absolute", width: 38, height: 38, border: "3px solid var(--accent)" };
                const m = 26;
                const s = { ...base,
                  top: pos[0]==="t"?m:"auto", bottom: pos[0]==="b"?m:"auto",
                  left: pos[1]==="l"?m:"auto", right: pos[1]==="r"?m:"auto",
                  borderTopWidth: pos[0]==="t"?3:0, borderBottomWidth: pos[0]==="b"?3:0,
                  borderLeftWidth: pos[1]==="l"?3:0, borderRightWidth: pos[1]==="r"?3:0,
                  borderRadius: pos==="tl"?"12px 0 0 0":pos==="tr"?"0 12px 0 0":pos==="bl"?"0 0 0 12px":"0 0 12px 0" };
                return <div key={i} style={s} />;
              })}
              <Icon name="ScanBarcode" size={64} color="rgba(255,255,255,.35)" stroke={1.6} />
              <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, textAlign: "center" }}>
                <FlipFadeText words={["Allergènes","Additifs","Colorants","Édulcorants","Sucres","Conservateurs"]} interval={1900} textStyle={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,.7)", letterSpacing: ".04em" }} />
              </div>
            </div>

            {/* Bouton orange : ouvre l'écran caméra plein écran dédié (ombre STABLE, sans glow animé) */}
            <button className="btn ss-btn-3d" style={{ position: "relative", marginTop: 16, width: "100%", padding: 16, borderRadius: 17, color: "#fff", fontSize: 16, fontWeight: 800, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "inherit", opacity: scanLim.remaining <= 0 ? .45 : 1 }}
              onClick={openCamera}>
              <Icon name="ScanLine" size={22} color="#fff" stroke={2.4} />
              Scanner maintenant
            </button>
            <ScanQuotaBar scanLim={scanLim} />
            {scanLim.remaining <= 0 && (
              <div style={{ marginTop: 12 }}>
                <ScanSafeState
                  type="scan_quota_reached"
                  compact
                  onPrimary={() => app.go("premium")}
                  onSecondary={() => setOffErrorType("")}
                />
              </div>
            )}
            {cameraError && !camOpen && (
              <div style={{ marginTop: 12 }}>
                <ScanSafeState
                  type={cameraErrorType}
                  compact
                  message={cameraError}
                  onPrimary={() => openCamera()}
                  onSecondary={() => document.getElementById("barcode-manual")?.focus()}
                />
              </div>
            )}

            {/* Secondary action buttons with pastel icons */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 12 }}>
              {[
                { icon: "Keyboard", color: "purple", label: "Saisie",     action: () => document.getElementById("barcode-manual")?.focus() },
                { icon: "History", color: "blue",   label: "Historique",  action: () => app.go("history") },
                { icon: "Search",  color: "orange", label: "Recherche",   action: () => setMode("search") },
              ].map(({ icon, color, label, action }) => (
                  <button key={label} className="btn tappable quick-btn" onClick={action}
                    style={{ flexDirection: "column", gap: 8, padding: "14px 4px", borderRadius: 14, background: "var(--bg)", border: `1.5px solid var(--border)` }}>
                    <PastelIcon icon={icon} color={color} size={54} iconSize={28} radius={17} />
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--ink2)" }}>{label}</span>
                  </button>
              ))}
            </div>

            {/* ── Saisie manuelle du code-barres ── */}
            <section className="manual-barcode-card" aria-label="Saisie manuelle du code-barres">
              <div className="manual-barcode-head">
                <span className="manual-barcode-icon">
                  <Icon name="Keyboard" size={18} color="var(--accent)" stroke={2.35} />
                </span>
                <span className="manual-barcode-title">
                  <strong>Entrer un code-barres</strong>
                </span>
              </div>

              <div className="manual-barcode-form">
                <label className="manual-barcode-input-wrap" htmlFor="barcode-manual">
                  <Icon name="ScanBarcode" size={18} color="var(--accent)" stroke={2.25} />
                  <input id="barcode-manual" className="manual-barcode-input" value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value.replace(/[^\d\s]/g, ""))}
                    onKeyDown={(e) => { if (e.key === "Enter") lookupBarcode(); }}
                    placeholder="Code-barres" inputMode="numeric"
                    aria-label="Code-barres manuel" />
                </label>
                <button className="manual-barcode-submit btn tappable" onClick={() => lookupBarcode()} disabled={offLoading}>
                  <Icon name={offLoading ? "LoaderCircle" : "Search"} size={16} color="#fff" stroke={2.45} />
                  <span>{offLoading ? "Recherche…" : "Rechercher"}</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {mode === "search" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 15px" }}>
              <div className="scanner-search-ic" style={{ width: 36, height: 36, borderRadius: 11, background: window.SS.COLORS.orange.pastel, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                <Icon name="Search" size={18} color="var(--accent)" stroke={2.2} />
              </div>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un produit…"
                style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontFamily: "inherit", fontSize: 15, fontWeight: 600, color: "var(--ink)" }} />
              {query && <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer" }}><Icon name="X" size={16} color="var(--ink3)" /></button>}
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink2)", margin: "2px 4px 10px" }}>Suggestions</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                {suggestions.map((s) => (
                  <button key={s} className="btn tappable scanner-suggest-chip" onClick={() => setQuery(s)}
                    style={{ gap: 7, padding: "10px 14px", borderRadius: 12, background: window.SS.COLORS.orange.pastel, border: `1.5px solid ${window.SS.COLORS.orange.ink}30`, fontSize: 13.5, color: "var(--accent)", fontWeight: 700 }}>
                    <Icon name="Search" size={14} color="var(--accent)" /> {s}
                  </button>
                ))}
              </div>
            </div>
            {query.trim().length >= 2 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink2)", margin: "2px 4px 0" }}>
                  {searchResults.length ? "Produits trouvés" : "Aucun produit trouvé"}
                </div>
                {searchResults.map((product) => (
                  <button key={product.id} className="card tappable" onClick={() => {
                    if (scanLim.remaining <= 0) {
                      toast({ type: "warning", title: "Limite atteinte" });
                      return;
                    }
                    setResult(product);
                    app.addScan(product.id, window.SS.getProductImage(product));
                    scanLim.increment();
                  }} style={{ width: "100%", padding: 13, display: "flex", alignItems: "center", gap: 12, textAlign: "left", color: "var(--ink)" }}>
                    <ScoreBadge score={product.score} />
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 14.5, fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{product.name}</span>
                      <span style={{ display: "block", fontSize: 12.5, color: "var(--ink2)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{product.brand}</span>
                    </span>
                    <Icon name="ChevronRight" size={18} color="var(--ink3)" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === "plate" && <MealScan app={app} toast={toast} scanLim={scanLim} />}
        </div>

        {offLoading && !camOpen && (
          <div className="card push-enter" style={{ padding: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", border: "3px solid var(--border)", borderTopColor: "var(--accent)", animation: "ssSpin .8s linear infinite" }}></div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink2)" }}>Recherche du produit…</div>
          </div>
        )}

        {offErrorType && !camOpen && (
          <ScanSafeState
            type={offErrorType}
            onPrimary={() => {
              if (offErrorType === "scan_quota_reached") app.go("premium");
              else lookupBarcode();
            }}
            onSecondary={() => {
              setOffErrorType("");
              if (offErrorType === "invalid_barcode" || offErrorType === "product_api_error" || offErrorType === "offline") {
                document.getElementById("barcode-manual")?.focus();
              }
            }}
          />
        )}

        {offNotFound && !camOpen && (
          <ScanSafeState
            type="product_not_found"
            onPrimary={() => { setOffNotFound(false); setMode("search"); }}
            onSecondary={() => { setOffNotFound(false); setBarcodeInput(""); document.getElementById("barcode-manual")?.focus(); }}
          />
        )}

        <ScanSheet open={!!result} onClose={() => setResult(null)}>
          {(close) => result && <ScanResult product={result} app={app} toast={toast} onClose={close} />}
        </ScanSheet>
        {!result && mode !== "plate" && (
          <div className="home-assistant-compact" style={{ marginTop: 14, marginBottom: 0 }}>
            <AssistantMascot
              variant="home"
              motion="hello"
              state={offLoading || scanning ? "analyzing" : offNotFound || cameraError ? "error" : "normal"}
              message={
                offLoading || scanning
                  ? "J'analyse le produit..."
                  : offNotFound || cameraError
                  ? "Je peux vous aider autrement."
                  : "Posez-moi une question."
              }
              onClick={() => app.go("aiChat", { type: "general" })}
            />
          </div>
        )}

        <style>{`@keyframes scanLine { 0%{top:26px} 50%{top:calc(100% - 28px)} 100%{top:26px} } @keyframes ssSpin { to { transform: rotate(360deg) } } @keyframes scannerPanelIn { from { opacity: 0; transform: translateY(9px) scale(.992); } to { opacity: 1; transform: none; } } .scanner-mode-panel { animation: scannerPanelIn .34s cubic-bezier(.22, 1, .36, 1) both; } @media (prefers-reduced-motion: reduce) { .scanner-mode-panel { animation: none; } }`}</style>
      </div>

      {/* ── Écran caméra plein écran dédié (portal au-dessus de tout) ── */}
      {camOpen && camTarget && ReactDOM.createPortal(
        <div className="scanner-cam-overlay" role="dialog" aria-modal="true" aria-label="Scanner le code-barres">
          <video ref={videoRef} playsInline muted className="scanner-cam-video" style={{ opacity: scanning ? 1 : 0 }} />
          <div className="scanner-cam-scrim" />

          <div className="scanner-cam-top">
            <button className="scanner-cam-iconbtn" onClick={closeCamera} aria-label="Fermer">
              <Icon name="X" size={20} color="#fff" stroke={2.4} />
            </button>
            <span className="scanner-cam-title">Scanner le code-barres</span>
            {torchSupported ? (
              <button className={`scanner-cam-iconbtn${torchOn ? " scanner-cam-torch-on" : ""}`} onClick={toggleTorch}
                aria-label={torchOn ? "Éteindre la lampe" : "Allumer la lampe"}>
                <Icon name={torchOn ? "Zap" : "ZapOff"} size={19} color="#fff" stroke={2.2} />
              </button>
            ) : (
              <span style={{ width: 42, height: 42, flex: "none" }} />
            )}
          </div>

          <div className="scanner-cam-stage">
            {offLoading ? (
              <div className="scanner-cam-loading">
                {codeDetected && (
                  <span className="scanner-cam-detected">
                    <Icon name="Check" size={14} color="#4ade80" stroke={3} /> Code détecté
                  </span>
                )}
                <div className="scanner-cam-spinner" />
                <span>Recherche du produit…</span>
              </div>
            ) : camProblem ? (
              <div className="scanner-cam-panel">
                <span className="scanner-cam-panel-ic">
                  <Icon name={camProblemMeta.icon} size={30} color="var(--accent)" stroke={2} />
                </span>
                <div className="scanner-cam-panel-t">{camProblemMeta.title}</div>
                <div className="scanner-cam-panel-s">{camProblemMeta.sub}</div>
                <div className="scanner-cam-panel-btns">
                  <button className="scanner-cam-retry" onClick={retryScan}>Réessayer</button>
                  <button className="scanner-cam-altbtn" onClick={() => { closeCamera(); setMode("search"); }}>Recherche manuelle</button>
                </div>
              </div>
            ) : (
              <React.Fragment>
                <div className="scanner-cam-frame">
                  <span className="scanner-cam-corner tl" /><span className="scanner-cam-corner tr" />
                  <span className="scanner-cam-corner bl" /><span className="scanner-cam-corner br" />
                  <div className="scanner-cam-sweep" />
                </div>
                <p className="scanner-cam-hint">{scanning ? "Placez le code-barres dans le cadre" : "Démarrage de la caméra…"}</p>
              </React.Fragment>
            )}
          </div>

          <div className="scanner-cam-bottom">
            <button className="scanner-cam-cancel" onClick={closeCamera}>
              <Icon name="X" size={20} color="#fff" stroke={2.4} /> Annuler le scan
            </button>
            <button className="scanner-cam-manual" onClick={() => { closeCamera(); setMode("search"); }}>Saisir le code manuellement</button>
          </div>

          <style>{`
            body.scanning-active { overflow: hidden; touch-action: none; }
            .scanner-cam-overlay { position:absolute; inset:0; z-index:600; background:#070b12; display:flex; flex-direction:column; overflow:hidden; animation:scanCamIn .26s ease both; }
            .scanner-cam-torch-on { background:var(--accent) !important; box-shadow:0 6px 16px rgba(255,107,53,.4); }
            .scanner-cam-detected { display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:800; color:#4ade80; background:rgba(34,197,94,.16); border:1px solid rgba(34,197,94,.32); padding:6px 12px; border-radius:999px; }
            @keyframes scanCamIn { from{opacity:0} to{opacity:1} }
            .scanner-cam-video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:opacity .3s ease; }
            .scanner-cam-scrim { position:absolute; inset:0; pointer-events:none; background:radial-gradient(120% 120% at 50% 42%, transparent 50%, rgba(0,0,0,.62) 100%); }
            .scanner-cam-top { position:relative; z-index:3; display:flex; align-items:center; gap:10px; padding:calc(10px + env(safe-area-inset-top)) 14px 8px; }
            .scanner-cam-iconbtn { width:42px; height:42px; border-radius:14px; border:none; flex:none; background:rgba(255,255,255,.13); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); display:grid; place-items:center; cursor:pointer; }
            .scanner-cam-title { flex:1; text-align:center; color:#fff; font-size:14.5px; font-weight:700; opacity:.92; }
            .scanner-cam-stage { position:relative; z-index:2; flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; padding:0 24px; }
            .scanner-cam-frame { position:relative; width:min(74vw, 240px); height:min(74vw, 240px); }
            .scanner-cam-corner { position:absolute; width:42px; height:42px; border:3px solid var(--accent); }
            .scanner-cam-corner.tl { top:0; left:0; border-right:0; border-bottom:0; border-radius:14px 0 0 0; }
            .scanner-cam-corner.tr { top:0; right:0; border-left:0; border-bottom:0; border-radius:0 14px 0 0; }
            .scanner-cam-corner.bl { bottom:0; left:0; border-right:0; border-top:0; border-radius:0 0 0 14px; }
            .scanner-cam-corner.br { bottom:0; right:0; border-left:0; border-top:0; border-radius:0 0 14px 0; }
            .scanner-cam-sweep { position:absolute; left:10px; right:10px; height:2.5px; border-radius:999px; background:linear-gradient(90deg, transparent, #ff3b30, #ff6b35, transparent); box-shadow:0 0 18px rgba(255,80,40,.6); animation:scanCamSweep 1.9s ease-in-out infinite alternate; }
            @keyframes scanCamSweep { from{top:12px} to{top:calc(100% - 14px)} }
            .scanner-cam-hint { color:rgba(255,255,255,.74); font-size:13px; font-weight:600; margin:0; text-align:center; }
            .scanner-cam-loading { display:flex; flex-direction:column; align-items:center; gap:14px; }
            .scanner-cam-spinner { width:44px; height:44px; border-radius:50%; border:3px solid rgba(255,255,255,.18); border-top-color:var(--accent); animation:ssSpin .8s linear infinite; }
            .scanner-cam-loading span { font-size:14px; font-weight:700; color:rgba(255,255,255,.82); }
            .scanner-cam-panel { width:100%; max-width:320px; background:rgba(16,21,30,.82); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,.1); border-radius:24px; padding:24px 20px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:6px; }
            .scanner-cam-panel-ic { width:62px; height:62px; border-radius:20px; background:rgba(255,107,53,.16); display:grid; place-items:center; margin-bottom:4px; }
            .scanner-cam-panel-t { color:#fff; font-size:17px; font-weight:800; }
            .scanner-cam-panel-s { color:rgba(255,255,255,.64); font-size:13px; line-height:1.45; }
            .scanner-cam-panel-btns { display:flex; flex-direction:column; gap:9px; width:100%; margin-top:14px; }
            .scanner-cam-retry { padding:13px; border-radius:14px; border:none; background:linear-gradient(135deg,#ff8c5a,#ff7540); color:#fff; font-weight:800; font-size:14.5px; cursor:pointer; box-shadow:0 8px 18px rgba(255,107,53,.26); }
            .scanner-cam-altbtn { padding:13px; border-radius:14px; border:1px solid rgba(255,255,255,.18); background:transparent; color:#fff; font-weight:700; font-size:14px; cursor:pointer; }
            .scanner-cam-bottom { position:relative; z-index:3; padding:0 18px calc(20px + env(safe-area-inset-bottom)); display:flex; flex-direction:column; align-items:center; gap:13px; }
            .scanner-cam-cancel { width:100%; padding:15px; border-radius:16px; border:none; cursor:pointer; background:linear-gradient(135deg,#ff8c5a,#ff7540); color:#fff; font-size:15.5px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:9px; box-shadow:0 8px 20px rgba(255,107,53,.3); }
            .scanner-cam-cancel:active { transform:scale(.985); }
            .scanner-cam-manual { background:none; border:none; color:rgba(255,255,255,.6); font-size:12.5px; font-weight:600; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
            @media (prefers-reduced-motion: reduce) { .scanner-cam-sweep, .scanner-cam-overlay { animation:none; } }
          `}</style>
        </div>,
        camTarget
      )}
    </div>
  );
}

function scanResultScoreMeta(score) {
  if (score >= 7.5) return { label: "Bon choix", tone: "good", color: "var(--green)", soft: "rgba(34,197,94,.13)" };
  if (score >= 4) return { label: "À surveiller", tone: "watch", color: "var(--amber)", soft: "rgba(245,158,11,.15)" };
  return { label: "Peu adapté", tone: "alert", color: "var(--red)", soft: "rgba(239,68,68,.13)" };
}

function scanResultDetailLevelMeta(level) {
  return {
    low: { label: "Faible", pct: 28, color: "var(--green)", tone: "good" },
    medium: { label: "Moyen", pct: 58, color: "var(--amber)", tone: "watch" },
    high: { label: "Élevé", pct: 88, color: "var(--red)", tone: "alert" },
  }[level] || { label: "Information non disponible", pct: 8, color: "var(--ink3)", tone: "muted" };
}

// Détail nutrition centralisé : seuils par nutriment → statut, couleur, jauge (zones), description.
// dir "low"  = moins c'est mieux (sucre, sel, matières grasses, calories) : vert→orange→rouge.
// dir "high" = plus c'est mieux (protéines, fibres) : "faible" n'est PAS une alerte → neutre→vert.
function getNutritionDetail(label, rawValue, level) {
  const TH = {
    "Sucre":            { dir: "low",  unit: "g",    max: 30,  low: 5,   high: 22.5, grade: true,  noun: "le sucre" },
    "Sel":              { dir: "low",  unit: "g",    max: 2.5, low: 0.3, high: 1.5,  grade: true,  noun: "le sel" },
    "Matières grasses": { dir: "low",  unit: "g",    max: 20,  low: 3,   high: 10,   grade: true,  noun: "les matières grasses" },
    "Protéines":        { dir: "high", unit: "g",    max: 25,  low: 5,   high: 12,   grade: false, src: "protéines" },
    "Fibres":           { dir: "high", unit: "g",    max: 12,  low: 3,   high: 6,    grade: false, src: "fibres" },
    "Calories":         { dir: "low",  unit: "kcal", max: 450, low: 100, high: 300,  grade: false, noun: "les calories" },
  }[label] || { dir: "low", unit: "g", max: 100, low: 5, high: 20, grade: false, noun: "ce nutriment" };

  const clean = String(rawValue == null ? "" : rawValue).replace(/\s*\/\s*100\s*g/i, "").trim();
  const noneDetected = /^non d[ée]tect[ée]$/i.test(clean);
  const m = clean.match(/^([0-9]+(?:[.,][0-9]+)?)\s*([^\s/]+)?/);
  const num = (m && !noneDetected) ? parseFloat(m[1].replace(",", ".")) : NaN;
  const hasNum = Number.isFinite(num);

  const pc = (x) => Math.max(0, Math.min(100, x * 100));
  const seg0 = pc(TH.low / TH.max);
  const seg1 = pc((TH.high - TH.low) / TH.max);
  const zoneColors = TH.dir === "low"
    ? ["var(--green)", "var(--amber)", "var(--red)"]
    : ["var(--ink3)", "var(--amber)", "var(--green)"];
  const zones = [
    { w: seg0, color: zoneColors[0], label: "Faible" },
    { w: seg1, color: zoneColors[1], label: TH.dir === "low" ? "Moyen" : "Correct" },
    { w: Math.max(0, 100 - seg0 - seg1), color: zoneColors[2], label: "Élevé" },
  ];
  const thresholds = { low: TH.low, high: TH.high, max: TH.max, direction: TH.dir, unit: TH.unit };

  if (noneDetected) {
    return { label, hasValue: true, valueText: "0", unit: "g", status: "Non détecté", color: "var(--green)", tone: "good",
      progress: 3, zones, thresholds, dir: TH.dir,
      description: "Ce nutriment n'a pas été détecté dans le produit. Rien à signaler ici.",
      tip: "Vérifiez quand même la portion réelle si vous consommez une grande quantité." };
  }
  if (!hasNum) {
    return { label, hasValue: false, valueText: "Non fourni", unit: "", status: "Information non disponible",
      color: "var(--ink3)", tone: "muted", progress: 0, zones, thresholds, dir: TH.dir,
      description: "La source ne fournit pas la quantité exacte pour ce nutriment.",
      tip: "Consultez l'étiquette du produit si cette information est importante pour vous." };
  }

  const unit = ((m[2] || TH.unit).replace(/[^a-zA-Zµ]/g, "")) || TH.unit;
  const progress = Math.max(2, Math.min(100, (num / TH.max) * 100));
  const levelMap = { low: "Faible", medium: "Moyen", high: "Élevé" };
  let status, color, tone;
  if (TH.dir === "low") {
    status = (TH.grade && levelMap[level]) || (num <= TH.low ? "Faible" : num <= TH.high ? "Moyen" : "Élevé");
    if (status === "Faible") { color = "var(--green)"; tone = "good"; }
    else if (status === "Moyen") { color = "var(--amber)"; tone = "watch"; }
    else { color = "var(--red)"; tone = "alert"; }
  } else {
    status = num < TH.low ? "Faible" : num < TH.high ? "Correct" : "Élevé";
    if (status === "Faible") { color = "var(--ink3)"; tone = "muted"; }
    else if (status === "Correct") { color = "var(--amber)"; tone = "watch"; }
    else { color = "var(--green)"; tone = "good"; }
  }

  const valueText = num % 1 ? num.toFixed(1) : String(num);
  let description;
  if (TH.dir === "low") {
    description = status === "Faible"
      ? "Cette quantité est faible pour 100 g. C'est plutôt rassurant pour ce produit."
      : status === "Moyen"
      ? "Cette quantité est modérée pour 100 g. À consommer avec un peu d'attention."
      : `Cette quantité est élevée. Comparez avec d'autres produits si vous souhaitez limiter ${TH.noun}.`;
    var tip = status === "Faible"
      ? "Bon repère pour comparer avec des produits similaires."
      : status === "Moyen"
      ? "Regardez la taille de la portion avant de décider."
      : "Cherchez une alternative plus basse si c'est une priorité pour votre profil.";
  } else {
    description = status === "Faible"
      ? `Cette quantité est faible, mais ce n'est pas un défaut en soi : les ${TH.src} ne sont pas un point à éviter.`
      : status === "Correct"
      ? `Cette quantité de ${TH.src} est correcte pour 100 g.`
      : `Bonne source de ${TH.src} : cette quantité est élevée, c'est plutôt positif.`;
    var tip = status === "Faible"
      ? "Ce point sert surtout à comparer, pas à bloquer le produit."
      : status === "Correct"
      ? "Repère utile si vous cherchez un produit plus équilibré."
      : "Point positif pour ce nutriment, selon vos objectifs.";
  }

  return { label, hasValue: true, valueText, unit, status, color, tone, progress, zones, thresholds, dir: TH.dir, description, tip };
}

function scanResultValue(product, keys, unit = "g / 100 g") {
  const pools = [product.nutrients, product.nutritionValues, product.nutriments, product.nutriments_100g].filter(Boolean);
  for (const pool of pools) {
    for (const key of keys) {
      const raw = pool?.[key];
      if (raw === undefined || raw === null || raw === "" || raw === "unknown") continue;
      const value = Number(raw);
      if (Number.isFinite(value) && value === 0 && unit === "g / 100 g") return "Non détecté";
      if (Number.isFinite(value)) return `${value % 1 ? value.toFixed(1) : value.toFixed(0)} ${unit}`;
    }
  }
  return "";
}

function scanResultNutrientValue(product, keys, unit = "g / 100 g") {
  const value = scanResultValue(product, keys, unit);
  return {
    hasValue: Boolean(value),
    value: value || "Quantité exacte non fournie",
  };
}

function ScanIngredientBar({ icon, label, value, level }) {
  const meta = scanResultLevelMeta(level);
  const displayValue = value || meta.label;
  return (
    <div className={`scan-ingredient-row scan-ingredient-row-${meta.tone}`} style={{ "--ingredient-color": meta.color, "--ingredient-pct": `${meta.pct}%` }}>
      <div className="scan-ingredient-name">
        <Icon name={icon} size={15} color="var(--ingredient-color)" stroke={2.35} />
        <span>{label}</span>
      </div>
      <div className="scan-ingredient-track" aria-hidden="true"><span /></div>
      <strong>{displayValue}</strong>
    </div>
  );
}

function scanResultIndicatorMeta(kind, value) {
  if (kind === "nutri") {
    const tone = { A: "good", B: "good", C: "watch", D: "watch", E: "alert" }[value] || "muted";
    const pct = { A: 86, B: 70, C: 52, D: 34, E: 18 }[value] || 10;
    return {
      icon: "Gauge",
      title: "Nutri-Score",
      value: value || "N/D",
      tone,
      color: tone === "good" ? "var(--green)" : tone === "alert" ? "var(--red)" : tone === "watch" ? "var(--amber)" : "var(--ink3)",
      pct,
      text: value ? "Qualité nutritionnelle globale." : "Information non disponible.",
      detail: value ? "Repère officiel du produit." : "",
    };
  }
  if (kind === "nova") {
    const tone = value >= 4 ? "alert" : value >= 3 ? "watch" : value ? "good" : "muted";
    const pct = value ? Math.max(16, Math.min(92, (5 - Number(value)) * 23)) : 10;
    return {
      icon: "Factory",
      title: "NOVA",
      value: value || "N/D",
      tone,
      color: tone === "good" ? "var(--green)" : tone === "alert" ? "var(--red)" : tone === "watch" ? "var(--amber)" : "var(--ink3)",
      pct,
      text: value ? (value >= 4 ? "Ultra-transformé." : value >= 3 ? "Transformé." : "Peu transformé.") : "Information non disponible.",
      detail: value ? "Niveau de transformation alimentaire." : "",
    };
  }
  const tone = { A: "good", B: "good", C: "watch", D: "watch", E: "alert" }[value] || "muted";
  const pct = { A: 86, B: 70, C: 52, D: 34, E: 18 }[value] || 10;
  return {
    icon: "Leaf",
    title: "Eco-Score",
    value: value || "N/D",
    tone,
    color: tone === "good" ? "var(--green)" : tone === "alert" ? "var(--red)" : tone === "watch" ? "var(--amber)" : "var(--ink3)",
    pct,
    text: value ? "Impact environnemental estimé." : "Information non disponible.",
    detail: value ? "Score d’impact indiqué par la source." : "",
  };
}

function scanResultLevelMeta(level) {
  return {
    low: { label: "Faible", pct: 28, color: "var(--green)", tone: "good", text: "Risque faible pour cet indicateur." },
    medium: { label: "Moyen", pct: 58, color: "var(--amber)", tone: "watch", text: "A surveiller selon la quantite consommee." },
    high: { label: "Eleve", pct: 88, color: "var(--red)", tone: "alert", text: "Point important a verifier avant consommation." },
  }[level] || { label: "Non disponible", pct: 8, color: "var(--ink3)", tone: "muted", text: "La source ne fournit pas assez de donnees." };
}

function ScanIngredientIndicator({ meta }) {
  return (
    <div className={`scan-ingredient-indicator scan-ingredient-indicator-${meta.tone}`} style={{ "--ingredient-color": meta.color }}>
      <span className="scan-ingredient-indicator-icon"><Icon name={meta.icon} size={14} color="var(--ingredient-color)" stroke={2.35} /></span>
      <span>
        <small>{meta.title}</small>
        <strong>{meta.value}</strong>
      </span>
      <em>{meta.text}</em>
    </div>
  );
}

function ScanIngredientBarDetailed({ icon, label, value, level, detail, hasValue = false }) {
  const meta = scanResultDetailLevelMeta(level);
  const displayValue = hasValue ? value : "Quantité exacte non fournie";
  const normalizedLabel = resultNormalize(label);
  const defaultDetail = normalizedLabel.includes("sucre") ? "Sucres simples pour 100 g."
    : normalizedLabel.includes("sel") ? "Sel estime pour 100 g."
    : normalizedLabel.includes("grasse") ? "Graisses declarees par la source."
    : normalizedLabel.includes("prote") ? "Apport utile pour comparer les produits."
    : normalizedLabel.includes("fibre") ? "Indique si le produit est plus rassasiant."
    : normalizedLabel.includes("calorie") ? "Energie declaree pour 100 g."
    : normalizedLabel.includes("additif") ? "Nombre d'additifs declares dans la composition."
    : normalizedLabel.includes("allerg") ? "Allergenes bruts indiques par la source."
    : "";
  return (
    <div className={`scan-ingredient-row scan-ingredient-row-${meta.tone}`} style={{ "--ingredient-color": meta.color, "--ingredient-pct": `${meta.pct}%` }}>
      <div className="scan-ingredient-row-head">
        <div className="scan-ingredient-name">
          <span className="scan-ingredient-icon"><Icon name={icon} size={15} color="var(--ingredient-color)" stroke={2.35} /></span>
          <span><b>{label}</b>{(detail || defaultDetail) && <small>{detail || defaultDetail}</small>}</span>
        </div>
        <strong>{displayValue}</strong>
      </div>
      <div className="scan-ingredient-track" aria-hidden="true"><span /></div>
      <div className="scan-ingredient-explain">
        <span>{meta.label}</span>
        {hasValue && <small>{meta.text}</small>}
      </div>
    </div>
  );
}

/* Jauge « escalier » (croquis utilisateur validé) : 5 barres COLLÉES de hauteur
   croissante — SUCRE UNIQUEMENT (périmètre demandé). Les 2 barres du milieu
   partagent la bande officielle « Moyen » (low→high) et les 2 dernières la bande
   « Élevé » : aucun seuil inventé, la frontière intermédiaire n'affiche pas de
   chiffre. La zone allumée suit le statut de la pill (jamais incohérent). */
const SNV_STAIRS_LABELS = new Set(["Sucre"]);
function NutrientZoneStairs({ detail }) {
  const th = detail.thresholds || {};
  const num = parseFloat(String(detail.valueText).replace(",", "."));
  const midOfBand = Number.isFinite(th.low) && Number.isFinite(th.high) ? (th.low + th.high) / 2 : NaN;
  const zi = detail.status === "Faible" ? 0
    : detail.status === "Moyen" ? (Number.isFinite(num) && Number.isFinite(midOfBand) && num >= midOfBand ? 2 : 1)
    : (Number.isFinite(num) && Number.isFinite(th.max) && num >= th.max ? 4 : 3);
  const fmt = (x) => (Number.isFinite(x) ? String(x) : "");
  const labels = ["0", fmt(th.low), "", fmt(th.high), fmt(th.max) + "+"];
  return (
    <div className="snv-stairs" aria-hidden="true">
      <div className="snv-stairs-bars">
        {[0, 1, 2, 3, 4].map(i => <span key={i} className={`snv-stair snv-stair-${i}${i === zi ? " is-on" : ""}`} />)}
      </div>
      <div className="snv-stairs-labels">
        {labels.map((l, i) => <span key={i} className={i === zi ? "is-on" : undefined}>{l}</span>)}
      </div>
    </div>
  );
}

// Compact premium nutrient widget (inspired by health-app gauge tiles): icon + name + big value/level + slim level bar.
function ScanNutrientTile({ icon, label, value, level, hasValue, onOpen }) {
  const d = getNutritionDetail(label, value, level);
  const isEmpty = !d.hasValue;
  const isCalories = label === "Calories";
  const isFibres = label === "Fibres";
  const hasStairs = !isEmpty && !isCalories && d.dir === "low" && SNV_STAIRS_LABELS.has(label);
  return (
    <div
      className={`scan-nutri-tile scan-nutri-v2 scan-nutri-tappable scan-nutri-tile-${d.tone}${isEmpty ? " is-empty" : ""}${isCalories ? " scan-nutri-tile-cal" : ""}${isFibres ? " scan-nutri-tile-fibres-util" : ""}`}
      style={{ "--nt-color": d.color, "--nt-pct": `${d.progress}%`, "--fibres-pct": d.hasValue ? `${Math.max(2, Math.min(100, d.progress))}%` : "0%" }}
      role="button"
      tabIndex={0}
      onClick={() => onOpen && onOpen(d)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen && onOpen(d); } }}
      aria-label={`${label} : ${d.valueText}${d.unit ? " " + d.unit : ""}${d.hasValue ? ", " + d.status : ""}. Voir le détail`}
    >
      {isFibres ? (
        <React.Fragment>
          <div className="snv-fibres-top">
            <span className="snv-fibres-title">Fibres</span>
            <Icon name="ChevronRight" size={15} color="currentColor" stroke={2.5} />
          </div>
          <div className="snv-fibres-values">
            <span>
              <small>Quantité</small>
              <strong>{d.valueText}</strong>
            </span>
            <span>
              <small>Repère</small>
              <strong>{d.hasValue ? d.status : "Non fourni"}</strong>
            </span>
          </div>
          <div className={`snv-fibres-bar${d.hasValue ? "" : " is-muted"}`} aria-hidden="true">
            <i />
          </div>
          <div className="snv-fibres-markers" aria-hidden="true">
            <span><b />Bas</span>
            <span><b />Bon</span>
            <span><b />Haut</span>
          </div>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <div className="snv-head">
            <span className="snv-ic"><Icon name={icon} size={15} color="var(--nt-color)" stroke={2.4} /></span>
            <span className="snv-head-end">
              {d.hasValue && <span className="snv-level">{d.status}</span>}
              <Icon name="ChevronRight" size={15} color="var(--ink3)" stroke={2.4} />
            </span>
          </div>
          <div className="snv-name">{label}</div>
          {isCalories ? (
        <CaloriesGauge value={d.valueText} unit={d.unit} progress={d.hasValue ? d.progress : 0} color={d.color} hasValue={d.hasValue} />
          ) : (
            <React.Fragment>
              <div className="snv-value"><strong>{d.valueText}</strong>{d.unit && <small>{d.unit}</small>}</div>
              {hasStairs ? <NutrientZoneStairs detail={d} /> : <div className="snv-track" aria-hidden="true"><i /></div>}
            </React.Fragment>
          )}
        </React.Fragment>
      )}
    </div>
  );
}

/* Mini speedometer, uniquement pour la tuile « Calories ».
   Arc de fond gris + arc de remplissage à la couleur du niveau (vert/ambre/rouge
   ScanSafe, pas cyan), + petit curseur qui tourne selon le pourcentage.
   Nombre + unité au centre. Animation à l'apparition. */
function CaloriesGauge({ value, unit, progress, color, hasValue }) {
  const p = Math.max(0, Math.min(100, Number(progress) || 0));
  const ARC = 220; // longueur de l'arc (rayon 70)
  const [fill, setFill] = React.useState(0);
  React.useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hasValue) { setFill(0); return; }
    if (reduce) { setFill(p); return; }
    const t = setTimeout(() => setFill(p), 60);
    return () => clearTimeout(t);
  }, [p, hasValue]);
  const angle = -90 + (180 * fill) / 100;
  return (
    <div className="snv-cal-gauge" aria-hidden="true">
      <svg viewBox="0 0 200 132" className="snv-cal-svg">
        <path d="M 30 120 A 70 70 0 0 1 170 120" fill="none" stroke="var(--border)" strokeWidth="14" strokeLinecap="round" />
        <path d="M 30 120 A 70 70 0 0 1 170 120" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
              strokeDasharray={ARC} strokeDashoffset={ARC - (ARC * fill) / 100}
              style={{ transition: "stroke-dashoffset .55s cubic-bezier(.22,.61,.36,1)", filter: `drop-shadow(0 0 5px ${color === "var(--ink3)" ? "transparent" : "currentColor"})`, color }} />
        <g style={{ transformOrigin: "100px 120px", transform: `rotate(${angle}deg)`, transition: "transform .55s cubic-bezier(.22,.61,.36,1)" }}>
          <line x1="100" y1="42" x2="100" y2="60" stroke={hasValue ? "var(--ink)" : "var(--ink3)"} strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
      <div className="snv-cal-text" style={{ color: hasValue ? color : "var(--ink3)" }}>
        <strong>{value}</strong>
        {unit && <small>{unit}</small>}
      </div>
    </div>
  );
}

// Feuille détail nutrition — style dashboard santé (Apple Watch) : grande valeur + jauge 3 zones + curseur.
function NutriDetailContent({ detail, onClose }) {
  const NUTRI_ICON = { "Sucre": "Candy", "Sel": "Droplet", "Matières grasses": "Droplets", "Protéines": "Dumbbell", "Fibres": "Wheat", "Calories": "Flame" };
  const icon = NUTRI_ICON[detail.label] || "Activity";
  const isFibres = detail.label === "Fibres";
  const clampPosition = (value) => Math.max(4, Math.min(96, Number.isFinite(Number(value)) ? Number(value) : 0));
  const targetPosition = detail.hasValue ? clampPosition(detail.progress) : 0;
  const [fill, setFill] = React.useState(detail.hasValue ? 4 : 0);
  React.useEffect(() => {
    if (!detail.hasValue) { setFill(0); return; }
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFill(4);
    if (reduce) { setFill(targetPosition); return; }
    const t = setTimeout(() => setFill(targetPosition), 180);
    return () => clearTimeout(t);
  }, [detail.label, detail.progress, detail.hasValue]);
  const gaugeLabel = detail.hasValue
    ? `Niveau ${detail.label.toLowerCase()} ${detail.status.toLowerCase()}, ${detail.valueText}${detail.unit ? " " + detail.unit : ""} pour 100 grammes`
    : `${detail.label}, quantité exacte non fournie`;
  // Dégradé lisse construit à partir des zones (sémantique : faible→élevé). Couleurs déjà orientées par getNutritionDetail.
  const gz = detail.zones || [];
  const trackGradient = gz.length === 3
    ? `linear-gradient(90deg, ${gz[0].color} 0%, ${gz[0].color} ${Math.max(0, Math.round(gz[0].w) - 8)}%, ${gz[1].color} ${Math.round(gz[0].w + gz[1].w / 2)}%, ${gz[2].color} ${Math.min(100, Math.round(gz[0].w + gz[1].w) + 8)}%, ${gz[2].color} 100%)`
    : "linear-gradient(90deg, var(--green), var(--amber), var(--red))";
  return (
    <div className={`nd-content${isFibres ? " nd-content-fibres-util" : ""}`} style={{ "--nd-color": detail.color, "--fibres-detail-pct": detail.hasValue ? `${Math.max(2, Math.min(100, detail.progress))}%` : "0%" }}>
      <div className="nd-bar">
        <button type="button" className="nd-back tappable" onClick={onClose} aria-label="Retour au résultat produit">
          <Icon name="ArrowLeft" size={18} color="var(--ink)" stroke={2.4} />
        </button>
        <span className="nd-bar-title">Détail nutrition — {detail.label}</span>
        <span className="nd-bar-spacer" aria-hidden="true" />
      </div>
      <section className={`nd-hero${isFibres ? " nd-hero-fibres-util" : ""}`}>
        <div className="nd-hero-top">
          <span className="nd-ic"><Icon name={icon} size={21} color="var(--nd-color)" stroke={2.3} /></span>
          <div className="nd-hero-id">
            <strong>{detail.label}</strong>
            <small>pour 100 g</small>
          </div>
          <span className="nd-status">{detail.status}</span>
        </div>
        {isFibres ? (
          <div className="nd-fibres-util-values">
            <span>
              <small>Quantité</small>
              <strong>{detail.valueText}</strong>
            </span>
            <span>
              <small>Repère</small>
              <strong>{detail.hasValue ? detail.status : "Non fourni"}</strong>
            </span>
          </div>
        ) : detail.label !== "Calories" && (
          <div className="nd-value">
            {detail.hasValue ? (
              <React.Fragment><strong>{detail.valueText}</strong>{detail.unit ? <small>{detail.unit}</small> : null}</React.Fragment>
            ) : (
              <strong className="nd-value-na">Non fourni</strong>
            )}
          </div>
        )}
        <div className={`nd-gauge${detail.hasValue ? "" : " nd-gauge-empty"}${detail.label === "Calories" ? " nd-gauge-cal" : ""}`} aria-label={gaugeLabel}>
          {isFibres ? (
            <React.Fragment>
              <div className={`nd-fibres-util-bar${detail.hasValue ? "" : " is-muted"}`} role="meter" aria-label={gaugeLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={detail.hasValue ? Math.round(targetPosition) : undefined}>
                <i />
              </div>
              <div className="nd-fibres-util-markers" aria-hidden="true">
                <span><b />Bas</span>
                <span><b />Bon</span>
                <span><b />Haut</span>
              </div>
            </React.Fragment>
          ) : detail.label === "Calories" ? (
            <div className="nd-cal-large">
              <CaloriesGauge value={detail.valueText} unit={detail.unit} progress={detail.hasValue ? detail.progress : 0} color={detail.color} hasValue={detail.hasValue} />
              {detail.hasValue && (
                <div className="nutrition-level-labels" aria-hidden="true">
                  <span>Faible</span>
                  <span>Moyen</span>
                  <span>Élevé</span>
                </div>
              )}
            </div>
          ) : (
            <React.Fragment>
              <div
                className={`nutrition-level-track${detail.hasValue ? "" : " is-disabled"}`}
                style={detail.hasValue ? { "--level-position": `${fill}%`, "--level-color": detail.color, background: trackGradient } : undefined}
                role="meter"
                aria-label={gaugeLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={detail.hasValue ? Math.round(targetPosition) : undefined}
              >
                {detail.hasValue && <div className="nutrition-level-thumb" />}
              </div>
              {detail.hasValue ? (
                <div className="nutrition-level-labels" aria-hidden="true">
                  <span>Faible</span>
                  <span>Moyen</span>
                  <span>Élevé</span>
                </div>
              ) : null}
            </React.Fragment>
          )}
        </div>
      </section>
      <section className="nd-desc">
        <div className="nd-desc-head">
          <Icon name="Info" size={15} color="var(--nd-color)" stroke={2.4} />
          <span>Ce que ça veut dire</span>
        </div>
        <p>{detail.description}</p>
      </section>
      {detail.tip ? (
        <section className="nd-tip">
          <div className="nd-desc-head">
            <Icon name="Lightbulb" size={15} color="var(--nd-color)" stroke={2.4} />
            <span>Conseil simple</span>
          </div>
          <p>{detail.tip}</p>
        </section>
      ) : null}
    </div>
  );
}

function ScanScoreRing({ score, meta, tone }) {
  const numeric = Number(score);
  const hasScore = Number.isFinite(numeric) && numeric > 0;
  const clamped = hasScore ? Math.max(0, Math.min(10, numeric)) : 0;
  const display = hasScore ? String(Math.max(1, Math.min(10, Math.round(clamped)))) : "N/D";
  const ringColor = tone?.color || meta?.color || "var(--accent)";
  const ringRgb = tone?.rgb || "255,107,53";

  return (
    <div
      className="scan-score-ring"
      style={{
        "--ring-color": ringColor,
        "--ring-rgb": ringRgb,
        "--ring-soft": `rgba(${ringRgb}, .14)`,
        "--ring-border": `rgba(${ringRgb}, .26)`,
        "--ring-deg": `${clamped * 36}deg`,
      }}
    >
      <div className="scan-score-ring-dial" aria-label={hasScore ? `Score ${display} sur 10` : "Score non disponible"}>
        <div className="scan-score-ring-core">
          <span className="scan-score-ring-value">
            <strong>{display}</strong>
            {hasScore && <em>/10</em>}
          </span>
        </div>
      </div>
      <div className="scan-score-ring-copy">
        <strong>{hasScore ? meta.label : "Non disponible"}</strong>
        <small>{hasScore ? "score ScanSafe" : "score manquant"}</small>
      </div>
    </div>
  );
}

// Official score widget card (Nutri-Score / NOVA / Eco-Score).
// Style capsule verticale "batterie" (réf. utilisateur validée) : le remplissage
// coloré monte selon la note ; la note reste l'info principale, centrée dans le tube.
function ScanScoreOfficial({ meta }) {
  const has = meta.tone !== "muted";
  const VERDICT = { good: "Bon", watch: "Moyen", alert: "Mauvais" };
  const verdict = VERDICT[meta.tone] || "Non disponible";
  const pct = has ? Math.max(10, Math.min(100, meta.pct)) : 0;
  const lit = has && pct >= 55;   // le remplissage atteint la note centrée → lettre blanche
  const full = has && pct >= 78;  // le remplissage atteint le verdict du haut → texte blanc
  return (
    <div
      className={`scan-cap${has ? "" : " scan-cap-nd"}${lit ? " scan-cap-lit" : ""}${full ? " scan-cap-full" : ""}`}
      style={{ "--cap-color": has ? meta.color : "var(--ink3)", "--cap-pct": `${pct}%` }}
      aria-label={`${meta.title} : ${meta.value}${has ? ", " + verdict : ""}`}
    >
      <span className="scan-cap-tube" aria-hidden="true">
        <i className="scan-cap-fill" />
        <span className="scan-cap-verdict">{has ? verdict : ""}</span>
        <strong className="scan-cap-grade">{meta.value}</strong>
      </span>
      <span className="scan-cap-name">{meta.title}</span>
    </div>
  );
}

// Composition — rangée compacte (variante B validée) : pastille teintée, titre + statut,
// éléments fusionnés en une ligne (ellipsis), badge compteur, chevron si détail dispo.
// Même API/props qu'avant : le sheet de détail (onOpen) et les aria-labels sont inchangés.
function ScanCompoCard({ icon, color, title, count, items, emptyLabel, statusOn, onOpen }) {
  const has = count > 0;
  const clickable = has && !!onOpen;
  const open = () => { if (clickable) onOpen({ title, icon, color, items: items || [] }); };
  const line = has ? (items || []).join(", ") : (emptyLabel || "Aucun");
  return (
    <div
      className={`scan-compo-row${has ? "" : " is-empty"}${clickable ? " is-tappable" : ""}`}
      style={{ "--dc-color": `var(--${color})` }}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={open}
      onKeyDown={clickable ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } } : undefined}
      aria-label={clickable ? `${title}, ${count} élément${count > 1 ? "s" : ""}. Voir le détail` : undefined}
    >
      <span className="scan-compo-row-icon"><Icon name={icon} size={19} color="var(--dc-color)" stroke={2.25} /></span>
      <span className="scan-compo-row-main">
        <span className="scan-compo-row-title">{title}{has && <em> · {statusOn || "Présent"}</em>}</span>
        <span className="scan-compo-row-line">{line}</span>
      </span>
      {has && <span className="scan-compo-row-count">{count}</span>}
      {clickable ? <Icon name="ChevronRight" size={15} color="var(--ink3)" stroke={2.4} /> : null}
    </div>
  );
}

// Résout un élément (chip) vers son entrée de la base ingrédients/additifs/allergènes.
function resolveCompoItem(raw) {
  const SS = window.SS || {};
  const q = String(raw == null ? "" : raw).trim();
  let m = null;
  if (q && SS.searchIngredients) { const r = SS.searchIngredients(q); if (r && r.length) m = r[0]; }
  // Rapprochement par préfixe (gère les variantes de langue/orthographe, ex. "carragenina" → Carraghénane).
  if (!m && q.length >= 5 && Array.isArray(SS.INGREDIENTS)) {
    const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
    const nq = norm(q);
    if (nq.length >= 5) {
      const pre = nq.slice(0, 6);
      m = SS.INGREDIENTS.find(ing => {
        if (norm(ing.name).startsWith(pre)) return true;
        return (ing.synonyms || []).some(s => { const ns = norm(s); return ns.length >= 5 && (ns.startsWith(pre) || nq.startsWith(ns.slice(0, 6))); });
      }) || null;
    }
  }
  if (m) return { name: m.name, category: m.category, type: m.type, synonyms: m.synonyms || [], tags: m.tags || [], risk: m.defaultRisk, desc: m.desc || null, icon: m.icon, color: m.color, raw: q };
  return { name: q, category: null, type: "generic", synonyms: [], tags: [], risk: null, desc: null, icon: null, color: null, raw: q };
}

// Fiche détail Composition : liste des éléments d'une catégorie avec leur explication.
function CompoDetailContent({ detail, onClose }) {
  const RISK = {
    high:   { label: "Risque élevé",   color: "var(--red)" },
    medium: { label: "Risque modéré",  color: "var(--amber)" },
    low:    { label: "Risque faible",  color: "var(--green)" },
  };
  const items = (detail.items || []).map(resolveCompoItem);
  return (
    <div className="nd-content compo-detail" style={{ "--nd-color": `var(--${detail.color})` }}>
      <div className="nd-bar">
        <button type="button" className="nd-back tappable" onClick={onClose} aria-label="Retour au résultat produit">
          <Icon name="ArrowLeft" size={18} color="var(--ink)" stroke={2.4} />
        </button>
        <span className="nd-bar-title">{detail.title}</span>
        <span className="nd-bar-spacer" aria-hidden="true" />
      </div>
      <div className="compo-detail-list">
        {items.map((it, i) => {
          const isAllergen = it.type === "allergen";
          const isPositive = it.type === "regime" || it.type === "nutrition";
          const risk = it.risk ? RISK[it.risk] : null;
          const pill = isAllergen
            ? { label: "Allergène", color: "var(--red)" }
            : isPositive
            ? { label: "Positif", color: "var(--green)" }
            : risk;
          const metaBits = [];
          if (it.category) metaBits.push(it.category);
          else metaBits.push("Ingrédient");
          if (it.tags && it.tags.length) metaBits.push(it.tags.slice(0, 2).join(", "));
          return (
            <div className="compo-item" key={i} style={{ "--ci-color": it.color ? `var(--${it.color})` : "var(--ink3)" }}>
              <span className="compo-item-ic"><Icon name={it.icon || detail.icon} size={18} color="var(--ci-color)" stroke={2.3} /></span>
              <div className="compo-item-body">
                <div className="compo-item-name">{it.name}</div>
                <div className="compo-item-meta">{metaBits.join(" · ")}</div>
                {it.desc ? (
                  <p className="compo-item-desc">{it.desc}</p>
                ) : it.synonyms && it.synonyms.length ? (
                  <p className="compo-item-desc">Aussi appelé : {it.synonyms.slice(0, 3).join(", ")}.</p>
                ) : (
                  <p className="compo-item-desc">Information détaillée non disponible pour cet élément.</p>
                )}
              </div>
              {pill ? <span className="compo-item-pill" style={{ "--pill": pill.color }}>{pill.label}</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Compact ingredient chip (tap → reveal detail via toast).
function ScanChip({ item, onTap }) {
  return (
    <button type="button" className={`scan-dash-chip scan-dash-chip-${item.tone}`} onClick={onTap}>
      <Icon name={item.icon} size={13} color="currentColor" stroke={2.4} />
      <span>{item.title}</span>
    </button>
  );
}

// "À retenir" — surfaces the most important/dangerous points at the top of the result.
function ScanFlagRow({ icon, tone, title, sub }) {
  const color = tone === "alert" ? "var(--red)" : tone === "watch" ? "var(--amber)" : "var(--green)";
  return (
    <div className="scan-dash-flag" style={{ "--fl-color": color }}>
      <span className="scan-dash-flag-icon"><Icon name={icon} size={16} color="currentColor" stroke={2.5} /></span>
      <div className="scan-dash-flag-copy">
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

function ScanInsightItem({ item }) {
  return (
    <article className={`scan-insight-item scan-insight-${item.tone}`}>
      <span className="scan-insight-icon"><Icon name={item.icon} size={18} color="var(--insight-color)" stroke={2.4} /></span>
      <span className="scan-insight-copy">
        {item.kicker && <b className="scan-insight-kicker">{item.kicker}</b>}
        <strong>{item.title}</strong>
        {item.detail && <small>{item.detail}</small>}
      </span>
      <em>{item.tone === "alert" ? "Important" : item.tone === "watch" ? "À vérifier" : "OK"}</em>
    </article>
  );
}

function ScanVerdictWidget({ title, count, icon, tone }) {
  if (!count) return null;
  return (
    <article className={`scan-verdict-widget scan-verdict-${tone}`}>
      <span><Icon name={icon} size={19} color="var(--verdict-color)" stroke={2.4} /></span>
      <b className="scan-verdict-count">{count}</b>
      <strong>{title}</strong>
      <small>{count > 1 ? "points" : "point"}</small>
    </article>
  );
}

// Compact verdict count widget (À éviter / À surveiller / Rassurant) — image-inspired stat tile.
function ScanVerdictTile({ icon, label, count, tone, avatars }) {
  const color = tone === "alert" ? "var(--red)" : tone === "watch" ? "var(--amber)" : tone === "info" ? "var(--blue)" : "var(--green)";
  const faces = Array.isArray(avatars) ? avatars : [];
  const hasFaces = faces.length > 0;
  return (
    <div className={`scan-insight-sum-tile${count ? "" : " is-muted"}${hasFaces ? " scan-insight-sum-tile-faces" : ""}`} style={{ "--vt-color": color }}>
      {hasFaces ? (
        <div className="scan-insight-sum-faces">
          {faces.slice(0, 4).map((p, i) => (
            <span className="scan-insight-sum-face" key={p.id} style={{ marginLeft: i === 0 ? 0 : -11, zIndex: faces.length - i }}>
              <Avatar3D profile={p} size={30} />
            </span>
          ))}
          {faces.length > 4 && <span className="scan-insight-sum-face-more">+{faces.length - 4}</span>}
        </div>
      ) : (
        <React.Fragment>
          <span className="scan-insight-sum-icon"><Icon name={icon} size={15} color="currentColor" stroke={2.4} /></span>
          <div className="scan-insight-sum-count">{count}</div>
        </React.Fragment>
      )}
      <div className="scan-insight-sum-label">{label}</div>
    </div>
  );
}

function ScanInsightColumn({ title, subtitle, icon, tone, items }) {
  if (!items.length) return null;
  return (
    <div className={`scan-insight-column scan-insight-column-${tone}`}>
      <div className="scan-insight-column-head">
        <span><Icon name={icon} size={17} color="var(--insight-color)" stroke={2.35} /> {title}</span>
        {subtitle && <small>{subtitle}</small>}
      </div>
      <div className="scan-insight-list">
        {items.map(item => <ScanInsightItem key={item.key} item={item} />)}
      </div>
    </div>
  );
}

function ScanScoreCard({ meta }) {
  return (
    <article className={`scan-score-mini scan-score-mini-${meta.tone}`} style={{ "--score-mini-color": meta.color, "--score-mini-pct": `${meta.pct}%` }}>
      <span className="scan-score-mini-arc" aria-hidden="true">
        <i />
        <b>{meta.value}</b>
      </span>
      <span className="scan-score-mini-copy">
        <small>{meta.title}</small>
        <strong>{meta.text}</strong>
        {meta.detail && <em>{meta.detail}</em>}
      </span>
      <Icon name={meta.icon} size={17} color="var(--score-mini-color)" stroke={2.25} />
    </article>
  );
}

function buildIngredientInsightGroups(product, nutritionRows, resultAlerts) {
  const avoid = [];
  const watch = [];
  const good = [];
  const addItem = (target, item) => {
    if (!target.some(existing => existing.key === item.key)) target.push(item);
  };

  const INSIGHT_KICKER = { allergen: "Allergène", avoid: "À éviter", additive: "Additif", nutrition: "Nutrition" };
  resultAlerts.forEach(alert => {
    const item = {
      key: alert.key,
      icon: alert.icon,
      tone: alert.level === "critical" ? "alert" : "watch",
      kicker: INSIGHT_KICKER[alert.type] || alert.title,
      title: alert.trigger,
      detail: alert.text,
    };
    addItem(alert.level === "critical" || alert.type === "avoid" ? avoid : watch, item);
  });

  if (product?.nova >= 4) {
    addItem(watch, {
      key: "nova-high",
      icon: "Factory",
      tone: "watch",
      kicker: "Transformation",
      title: `NOVA ${product.nova}`,
      detail: "Produit ultra-transformé à consommer avec modération.",
    });
  }

  nutritionRows.forEach(row => {
    if (row.level === "medium") {
      addItem(watch, {
        key: `nutri-${row.label}`,
        icon: row.icon,
        tone: "watch",
        kicker: "Nutrition",
        title: `${row.label} moyen`,
        detail: row.hasValue ? row.value : "Niveau moyen, quantité exacte non fournie.",
      });
    }
  });

  if (!product?.additives?.length) {
    addItem(good, { key: "no-additives", icon: "ShieldCheck", tone: "good", kicker: "Composition", title: "Aucun additif", detail: "La composition ne liste pas d'additif à vérifier." });
  }
  if (product?.tags?.length) {
    product.tags.slice(0, 2).forEach(label => addItem(good, { key: `label-${label}`, icon: "BadgeCheck", tone: "good", kicker: "Label", title: label, detail: "Label ou repère indiqué par la source." }));
  }
  nutritionRows.filter(row => row.level === "low").slice(0, 3).forEach(row => {
    addItem(good, {
      key: `low-${row.label}`,
      icon: row.icon,
      tone: "good",
      kicker: "Nutrition",
      title: `${row.label} faible`,
      detail: row.hasValue ? row.value : "Niveau faible indiqué, quantité exacte non fournie.",
    });
  });
  if (!good.length && !avoid.length && !watch.length) {
    addItem(good, { key: "no-critical", icon: "ShieldCheck", tone: "good", kicker: "Bilan", title: "Aucun point critique", detail: "Aucune alerte personnalisée importante." });
  }

  return {
    avoid: avoid.slice(0, 4),
    watch: watch.slice(0, 4),
    good: good.slice(0, 4),
  };
}

function productCountLevel(count, highAt = 1, mediumAt = 1) {
  if (!count) return "low";
  if (count >= highAt) return "high";
  if (count >= mediumAt) return "medium";
  return "low";
}

function resultNormalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function resultIngredientMatches(product, ingredient) {
  if (!ingredient) return false;
  const haystack = [
    ...(product?.ingredients || []),
    product?.ingredientsText || "",
    ...(product?.additives || []),
  ].map(resultNormalize).filter(part => part.length >= 3);
  const needles = [ingredient.name, ...(ingredient.synonyms || [])].map(resultNormalize).filter(needle => needle.length >= 3);
  return haystack.some(part => needles.some(needle => part === needle || part.includes(needle) || needle.includes(part)));
}

function buildResultAlerts(product, profiles) {
  const alerts = [];
  const seen = new Set();
  const add = (alert) => {
    const key = `${alert.type}|${resultNormalize(alert.trigger)}|${resultNormalize(alert.profileName || "product")}`;
    if (seen.has(key)) return;
    seen.add(key);
    alerts.push({ ...alert, key });
  };

  (profiles || []).forEach(profile => {
    (product?.allergens || []).forEach(allergenId => {
      if (!(profile.allergies || []).includes(allergenId)) return;
      const allergen = window.SS.allergenById(allergenId);
      add({
        type: "allergen",
        icon: "ShieldAlert",
        tone: "alert",
        level: "critical",
        title: "Allergène détecté",
        trigger: allergen?.label || allergenId,
        profileId: profile.id,
        profileName: profile.name || "Profil",
        text: "Allergène déclaré dans la composition du produit.",
      });
    });

    (profile.avoidList || []).forEach(ingredientId => {
      const ingredient = window.SS.ingredientById(ingredientId);
      if (!resultIngredientMatches(product, ingredient)) return;
      add({
        type: "avoid",
        icon: "AlertTriangle",
        tone: "watch",
        level: "warning",
        title: "Ingrédient à éviter",
        trigger: ingredient?.name || ingredientId,
        profileId: profile.id,
        profileName: profile.name || "Profil",
        text: "Ingrédient présent dans la composition du produit.",
      });
    });
  });

  (product?.additives || []).forEach(additive => {
    add({
      type: "additive",
      icon: "FlaskConical",
      tone: "watch",
      level: "warning",
      title: "Additif à surveiller",
      trigger: additive,
      profileName: "",
      text: "Présent dans la composition du produit.",
    });
  });

  [
    { key: "sugar", label: "Sucre élevé" },
    { key: "salt", label: "Sel élevé" },
    { key: "fat", label: "Graisses élevées" },
  ].forEach(item => {
    if (product?.nutri?.[item.key] !== "high") return;
    add({
      type: "nutrition",
      icon: "Activity",
      tone: "watch",
      level: "warning",
      title: "Nutrition à surveiller",
      trigger: item.label,
      profileName: "",
      text: "Repère nutritionnel élevé.",
    });
  });

  return alerts;
}

function resultHasProfileCheckData(product) {
  return Boolean(
    (product?.allergens || []).length ||
    (product?.ingredients || []).length ||
    (product?.additives || []).length ||
    String(product?.ingredientsText || "").trim()
  );
}

function buildConcernedProfileGroups(profiles, alerts) {
  const profileList = Array.isArray(profiles) ? profiles : [];
  const profileById = new Map(profileList.map((profile, index) => [profile.id, { profile, index }]));
  const grouped = new Map();

  (alerts || []).forEach(alert => {
    if (!alert?.profileId || !alert?.trigger) return;
    const profileEntry = profileById.get(alert.profileId);
    if (!profileEntry) return;

    if (!grouped.has(alert.profileId)) {
      grouped.set(alert.profileId, {
        profileId: alert.profileId,
        name: profileEntry.profile.name || "Profil",
        profile: profileEntry.profile,
        order: profileEntry.index,
        triggers: [],
        critical: false,
      });
    }

    const entry = grouped.get(alert.profileId);
    const level = alert.level === "critical" ? "critical" : "warning";
    const label = String(alert.trigger).trim();
    const existing = entry.triggers.find(t => resultNormalize(t.label) === resultNormalize(label));

    if (existing) {
      if (level === "critical") existing.level = "critical";
      return;
    }

    entry.triggers.push({
      label,
      level,
      type: alert.type === "allergen" ? "allergen" : "avoid",
    });
    if (level === "critical") entry.critical = true;
  });

  return Array.from(grouped.values())
    .map(entry => ({
      ...entry,
      triggers: entry.triggers.sort((a, b) => (a.level === b.level ? 0 : a.level === "critical" ? -1 : 1)),
    }))
    .sort((a, b) => (Number(b.critical) - Number(a.critical)) || (a.order - b.order));
}

function ScanInfoCard({ icon, color = "orange", title, subtitle, children }) {
  return (
    <div className="scan-result-info-card">
      <div className="scan-result-info-head">
        <PastelIcon icon={icon} color={color} size={38} radius={13} iconSize={19} />
        <span>
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </span>
      </div>
      <div className="scan-result-info-body">{children}</div>
    </div>
  );
}

/* Bottom sheet that rises over the scanner (handle, drag-to-dismiss, blurred scrim).
   Rendered via portal into .phone-screen so it sits above the bottom nav.
   `children` is a render-prop receiving an animated `close()` callback. */
function ScanSheet({ open, onClose, children }) {
  const app = window.useApp();
  const [render, setRender] = useState(open);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const dragging = useRef(null);
  const dragYRef = useRef(0);
  const bodyRef = useRef(null);
  const sheetRef = useRef(null);
  const finishCloseRef = useRef(null);
  const prefersReduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DRAG_THRESHOLD = 6;
  const DISMISS_AT = 100;

  useEffect(() => {
    if (!open) return;
    setRender(true);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    return () => cancelAnimationFrame(id);
  }, [open]);

  const setDrag = (v) => { dragYRef.current = v; setDragY(v); };

  const finishClose = () => {
    setVisible(false);
    setDrag(0);
    setTimeout(() => { setRender(false); onClose && onClose(); }, prefersReduced ? 0 : 240);
  };
  finishCloseRef.current = finishClose;

  // Drag-to-dismiss fiable sur mobile (WebView APK) : on écoute les VRAIS évènements
  // tactiles en non-passif → on peut preventDefault() et empêcher le scroll natif de
  // « voler » le geste. Le drag ne s'amorce que depuis la poignée OU quand le contenu
  // est tout en haut (scrollTop 0) et qu'on tire vers le bas ; sinon le scroll reste normal.
  useEffect(() => {
    if (!render) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    let startY = null, active = false, fromHandle = false;
    const onStart = (e) => {
      if (!e.touches || e.touches.length !== 1) { startY = null; return; }
      fromHandle = !!(e.target.closest && e.target.closest(".scan-sheet-handle"));
      if (!fromHandle && (!bodyRef.current || bodyRef.current.scrollTop > 0)) { startY = null; return; }
      startY = e.touches[0].clientY;
      active = false;
    };
    const onMove = (e) => {
      if (startY == null) return;
      const delta = e.touches[0].clientY - startY;
      if (!active) {
        if (delta <= DRAG_THRESHOLD) return;                                   // ignore micro / vers le haut
        if (!fromHandle && bodyRef.current && bodyRef.current.scrollTop > 0) { startY = null; return; }
        active = true;
      }
      e.preventDefault();                                                      // bloque le scroll natif pendant le drag
      setDrag(Math.max(0, delta));
    };
    const onEnd = () => {
      if (active) {
        if (dragYRef.current > DISMISS_AT) { if (finishCloseRef.current) finishCloseRef.current(); }
        else setDrag(0);                                                       // drag trop faible → remise en place
      }
      startY = null; active = false; fromHandle = false;
    };
    sheet.addEventListener("touchstart", onStart, { passive: true });
    sheet.addEventListener("touchmove", onMove, { passive: false });
    sheet.addEventListener("touchend", onEnd, { passive: true });
    sheet.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      sheet.removeEventListener("touchstart", onStart);
      sheet.removeEventListener("touchmove", onMove);
      sheet.removeEventListener("touchend", onEnd);
      sheet.removeEventListener("touchcancel", onEnd);
    };
  }, [render]);

  useEffect(() => {
    if (!open || !app?.registerBackHandler) return;
    return app.registerBackHandler(() => {
      finishClose();
      return true;
    });
  }, [open]);

  if (!render) return null;
  const target = typeof document !== "undefined" ? document.querySelector(".phone-screen") : null;
  if (!target) return null;

  const onPointerDown = (e) => {
    if (e.pointerType === "touch") return;             // tactile géré par les listeners non-passifs (drag fiable APK)
    const fromHandle = !!(e.target.closest && e.target.closest(".scan-sheet-handle"));
    if (!fromHandle && (!bodyRef.current || bodyRef.current.scrollTop > 0)) return;
    dragging.current = { startY: e.clientY, active: false };
  };
  const onPointerMove = (e) => {
    const d = dragging.current;
    if (!d) return;
    const delta = e.clientY - d.startY;
    if (!d.active) {
      if (delta <= DRAG_THRESHOLD) return;
      d.active = true;
    }
    setDrag(Math.max(0, delta));
  };
  const onPointerUp = () => {
    const d = dragging.current;
    dragging.current = null;
    if (!d || !d.active) return;
    if (dragYRef.current > DISMISS_AT) finishClose();
    else setDrag(0);
  };

  const sheet = (
    <div className={`scan-sheet-root${visible ? " is-visible" : ""}${dragY > 0 ? " is-dragging" : ""}`} role="dialog" aria-modal="true">
      <div className="scan-sheet-backdrop" onClick={finishClose} />
      <div className="scan-sheet" ref={sheetRef} style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
           onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="scan-sheet-handle" aria-hidden="true" />
        <div className="scan-sheet-body" ref={bodyRef}>
          {typeof children === "function" ? children(finishClose) : children}
        </div>
      </div>
      <style>{`
        .scan-sheet-root { position:absolute; inset:0; z-index:300; }
        .scan-sheet-backdrop { position:absolute; inset:0; background:rgba(13,17,23,.5); -webkit-backdrop-filter:blur(3px); backdrop-filter:blur(3px); opacity:0; transition:opacity .3s ease; }
        .scan-sheet-root.is-visible .scan-sheet-backdrop { opacity:1; }
        .scan-sheet { position:absolute; left:0; right:0; bottom:0; height:94%; max-height:94%; background:var(--bg); border-radius:26px 26px 0 0; box-shadow:0 -14px 44px rgba(0,0,0,.28); display:flex; flex-direction:column; overflow:hidden; transform:translateY(100%); transition:transform .34s cubic-bezier(.16,1,.3,1); will-change:transform; }
        .scan-sheet-root.is-visible .scan-sheet { transform:translateY(0); }
        .scan-sheet-root.is-dragging .scan-sheet { transition:none; }
        .scan-sheet-handle { flex:none; height:24px; display:flex; align-items:center; justify-content:center; cursor:grab; touch-action:none; }
        .scan-sheet-handle::before { content:""; width:42px; height:5px; border-radius:99px; background:var(--border); }
        .dark .scan-sheet-handle::before { background:rgba(255,255,255,.2); }
        .scan-sheet-body { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; touch-action:pan-y; }
        .scan-sheet-body > .scan-result-dashboard { min-height:auto; box-sizing:border-box; padding-left:18px; padding-right:18px; padding-bottom:calc(30px + env(safe-area-inset-bottom)); }
        .scan-sheet-root.is-visible .scan-sheet-body > .scan-result-dashboard > * { animation:ssSheetSection .5s both; }
        @keyframes ssSheetSection { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(1){animation-delay:.03s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(2){animation-delay:.07s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(3){animation-delay:.11s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(4){animation-delay:.15s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(5){animation-delay:.19s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(6){animation-delay:.23s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(7){animation-delay:.27s}
        .scan-sheet-body > .scan-result-dashboard > *:nth-child(8){animation-delay:.31s}
        @media (prefers-reduced-motion: reduce) {
          .scan-sheet, .scan-sheet-backdrop { transition:none; }
          .scan-sheet-body > .scan-result-dashboard > * { animation:none !important; }
        }
      `}</style>
    </div>
  );
  return ReactDOM.createPortal(sheet, target);
}

function ScanResult({ product, app, toast, onClose, showDetailsAction = true }) {
  const active = app.activeProfile();
  const hit = (product.allergens || []).filter(a => (active?.allergies || []).includes(a));
  const fav = app.favorites.includes(product.id);
  const [showConcernDetails, setShowConcernDetails] = useState(false);
  const [nutriDetail, setNutriDetail] = useState(null);
  const [compoDetail, setCompoDetail] = useState(null);
  const aiProvenance = buildProductAIProvenance(product, app.profiles);
  const sourceInfo = getProductSourceInfo(product);
  const scoreMeta = scanResultScoreMeta(product.score);
  const ingredients = product.ingredients || [];
  const avoidList = active?.avoidList || [];
  const avoidHits = [];
  avoidList.forEach(avId => {
    const ing = window.SS.ingredientById(avId);
    if (ing && resultIngredientMatches(product, ing)) avoidHits.push(ing);
  });
  const labels = product.tags || [];
  const detailIngredients = ingredients.slice(0, 7);
  const sugarValue = scanResultNutrientValue(product, ["sugars_100g", "sugar_100g", "sugar"]);
  const saltValue = scanResultNutrientValue(product, ["salt_100g", "salt"]);
  const fatValue = scanResultNutrientValue(product, ["saturated-fat_100g", "fat_100g", "fat"]);
  const proteinValue = scanResultNutrientValue(product, ["proteins_100g", "proteins", "protein"]);
  const fiberValue = scanResultNutrientValue(product, ["fiber_100g", "fibers_100g", "fiber", "fibers"]);
  const calorieValue = scanResultNutrientValue(product, ["energy-kcal_100g", "energy_kcal_100g", "calories"], "kcal / 100 g");
  const nutritionRows = [
    { icon: "Candy", label: "Sucre", level: product.nutri?.sugar, ...sugarValue },
    { icon: "Droplet", label: "Sel", level: product.nutri?.salt, ...saltValue },
    { icon: "Droplets", label: "Matières grasses", level: product.nutri?.fat, ...fatValue },
    { icon: "Dumbbell", label: "Protéines", level: proteinValue.hasValue ? "low" : null, ...proteinValue },
    { icon: "Wheat", label: "Fibres", level: fiberValue.hasValue ? "low" : null, ...fiberValue },
    { icon: "Flame", label: "Calories", level: calorieValue.hasValue ? "low" : null, ...calorieValue },
  ];
  const ingredientIndicators = [
    scanResultIndicatorMeta("nutri", product.nutriscore),
    scanResultIndicatorMeta("nova", product.nova),
    scanResultIndicatorMeta("eco", product.ecoscore),
  ];
  const resultAlerts = buildResultAlerts(product, app.profiles);
  const ingredientGroups = buildIngredientInsightGroups(product, nutritionRows, resultAlerts);
  const concernedProfilesGrouped = buildConcernedProfileGroups(app.profiles, resultAlerts);
  const profileCheckDataKnown = resultHasProfileCheckData(product);

  const heroTone = window.SS.getScoreTone(Number(product.score) > 0 ? Number(product.score) : NaN);
  const hasScore = Number(product.score) > 0;
  const heroScoreInt = hasScore ? Math.max(1, Math.min(10, Math.round(Number(product.score)))) : null;
  const productAlreadyBought = (app.shoppingList || []).some(item => item.productId === product.id && item.status === "bought");
  const canBuyProduct = hasScore && Number(product.score) >= 7 && hit.length === 0 && !productAlreadyBought;
  const nutritionShown = nutritionRows;
  const indicatorsShown = ingredientIndicators.filter(m => m.tone !== "muted");
  const dataLimited = !nutritionShown.length || !indicatorsShown.length || !detailIngredients.length || !labels.length;
  const verdictGloss = scoreMeta.tone === "good" ? "Bon profil global" : scoreMeta.tone === "watch" ? "À consommer avec attention" : "Peu adapté à votre profil";
  const heroLine = hasScore ? verdictGloss : "Données insuffisantes pour vérifier complètement ce produit";
  const heroVerdictLabel = hasScore ? scoreMeta.label : "Analyse limitée";
  const heroMetaLine = [product.brand, product.barcode].filter(Boolean).join(" · ") || "Analyse produit";
  const heroBalancePosition = hasScore ? Math.max(5, Math.min(95, (10 - Number(product.score)) * 10)) : 50;

  const productDetailsNode = (
    <section className="scan-dash-card scan-widget-card ss-widget scan-result-details-card">
      <div className="scan-result-detail-panel scan-widget-nutrition">
        <div className="scan-dash-card-title"><span><Icon name="Activity" size={16} color="var(--accent)" stroke={2.3} /> Nutrition</span><small>pour 100 g</small></div>
        {nutritionShown.length ? (
          <div className="scan-nutri-grid">
            {nutritionShown.map(row => <ScanNutrientTile key={row.label} {...row} onOpen={(d) => setNutriDetail(d)} />)}
          </div>
        ) : (
          <div className="scan-widget-empty">Données nutritionnelles non disponibles.</div>
        )}
      </div>

      <div className="scan-result-detail-divider" />

      <div className="scan-result-detail-panel scan-widget-scores">
        <div className="scan-dash-card-title"><span><Icon name="Gauge" size={16} color="var(--accent)" stroke={2.3} /> Scores officiels</span></div>
        <div className="scan-dash-scores">
          {ingredientIndicators.map(meta => <ScanScoreOfficial key={meta.title} meta={meta} />)}
        </div>
      </div>

      <div className="scan-result-detail-divider" />

      <div className="scan-result-detail-panel scan-widget-composition">
        <div className="scan-dash-card-title"><span><Icon name="Boxes" size={16} color="var(--accent)" stroke={2.3} /> Composition</span></div>
        <div className="scan-dash-compo">
          <ScanCompoCard icon="ShieldAlert" color={product.allergens.length ? "red" : "green"} title="Allergènes" count={product.allergens.length} items={product.allergens.map(a => window.SS.allergenById(a)?.label || a)} emptyLabel="Aucun" statusOn="Contient" onOpen={setCompoDetail} />
          <ScanCompoCard icon="FlaskConical" color={product.additives.length ? "purple" : "green"} title="Additifs" count={product.additives.length} items={product.additives} emptyLabel="Aucun" statusOn="Présent" onOpen={setCompoDetail} />
          <ScanCompoCard icon="ListChecks" color="accent" title="Ingrédients" count={detailIngredients.length} items={detailIngredients} emptyLabel="Non fournis" statusOn="Listés" onOpen={setCompoDetail} />
          <ScanCompoCard icon="Tags" color={labels.length ? "green" : "ink3"} title="Labels" count={labels.length} items={labels} emptyLabel="Aucun" statusOn="Certifié" onOpen={setCompoDetail} />
        </div>
      </div>
    </section>
  );

  return (
    <div className={`scan-result-dashboard scan-result-light push-enter scan-result-${scoreMeta.tone}`} style={{ "--result-color": heroTone.color, "--result-soft": `rgba(${heroTone.rgb}, .13)` }}>
      <div className="scan-result-header">
        <button className="scan-result-back tappable" onClick={onClose} aria-label="Retour">
          <Icon name="ArrowLeft" size={18} color="var(--ink)" stroke={2.4} />
        </button>
        <div><span>Résultat produit</span></div>
        <button className="scan-result-back tappable" onClick={() => { app.toggleFavorite(product.id); toast({ type: fav ? "info" : "success", title: fav ? "Retiré des favoris" : "Ajouté aux favoris" }); }} aria-label="Favori">
          <Icon name="Heart" size={18} color={fav ? "var(--rose)" : "var(--ink2)"} fill={fav ? "var(--rose)" : "none"} stroke={2.2} />
        </button>
      </div>

      {/* 1. HERO DASHBOARD — produit + score + verdict dans une seule carte */}
      <section className="scan-dash-hero scan-dash-summary-card ss-widget">
        <div className="scan-dash-hero-top">
          <div className="scan-dash-hero-id">
            <div className="scan-dash-thumb">
              <ProductImg product={product} iconName="Package" iconSize={26} iconColor="var(--accent)" iconStroke={1.9} />
            </div>
            <div className="scan-dash-hero-copy">
              <h2>{product.name || "Produit scanné"}</h2>
              <p>{heroMetaLine}</p>
            </div>
          </div>
          {hasScore && (
            <span className="alt-row-score scan-hero-score" style={{ "--ps": heroTone.rgb }} aria-label={`Score ${heroScoreInt} sur 10`}>
              <span className="alt-row-score-num">
                <strong>{heroScoreInt}</strong>
                <span className="alt-row-score-tot">/10</span>
              </span>
            </span>
          )}
        </div>
        <div className="scan-dash-integrated-verdict">
          <div className="scan-dash-verdict-head">
          <strong style={{ color: heroTone.color }}>{heroVerdictLabel}</strong>
          <small>{heroLine}</small>
          </div>
          <div className="scan-dash-balance" aria-hidden="true">
            <span className="scan-dash-balance-marker" style={{ left: `${heroBalancePosition}%` }} />
          </div>
          <div className="scan-dash-balance-legend"><span>Bon choix</span><span>À surveiller</span><span>À éviter</span></div>
        </div>
      </section>

      {/* Profils concernés — uniquement si au moins un profil est réellement concerné */}
      {concernedProfilesGrouped.length > 0 ? (
        <section className={`scan-dash-card scan-concerned-card ss-widget${concernedProfilesGrouped.some(grp => grp.critical) ? " has-critical" : " has-warning"}`}>
          <div className="scan-dash-card-title">
            <span>Profils concernés</span>
            <button
              type="button"
              className="scan-concerned-toggle tappable"
              onClick={() => setShowConcernDetails(v => !v)}
              aria-expanded={showConcernDetails}
            >
              <span>{concernedProfilesGrouped.length} profil{concernedProfilesGrouped.length > 1 ? "s" : ""}</span>
              <Icon name={showConcernDetails ? "ChevronUp" : "ChevronDown"} size={13} color="currentColor" stroke={2.5} />
            </button>
          </div>
          <div className="scan-concerned-list">
            {concernedProfilesGrouped.map(grp => (
              <div className={`scan-concerned-row${grp.critical ? " is-critical" : ""}`} key={grp.profileId}>
                <span className="scan-concerned-av">
                  {grp.profile ? <Avatar3D profile={grp.profile} size={40} /> : <span className="scan-concerned-av-fb"><Icon name="User" size={19} color="var(--ink3)" stroke={2.2} /></span>}
                </span>
                <div className="scan-concerned-body">
                  <div className="scan-concerned-name">{grp.name}</div>
                  <div className="scan-concerned-chips">
                    {grp.triggers.slice(0, 3).map((t, i) => (
                      <span className={`scan-concerned-chip scan-concerned-chip-${t.level}`} key={`${t.label}-${i}`}>
                        <Icon name={t.level === "critical" ? "ShieldAlert" : "AlertTriangle"} size={10} color="currentColor" stroke={2.6} />
                        {t.label}
                      </span>
                    ))}
                    {grp.triggers.length > 3 && (
                      <span className="scan-concerned-chip scan-concerned-chip-more">+{grp.triggers.length - 3}</span>
                    )}
                  </div>
                </div>
                <span className="scan-concerned-status">{grp.critical ? "À éviter" : "À surveiller"}</span>
              </div>
            ))}
          </div>
          {showConcernDetails && (
            <div className="scan-concerned-why">
              <strong>Pourquoi ces profils sont concernés ?</strong>
              {concernedProfilesGrouped.map(grp => (
                <div className="scan-concerned-why-row" key={`why-${grp.profileId}`}>
                  <span>{grp.name}</span>
                  <b>{grp.triggers.map(t => t.label).join(", ")}</b>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : !profileCheckDataKnown ? (
        <div className="scan-concerned-note">
          <Icon name="Info" size={15} color="var(--ink3)" stroke={2.3} />
          <span>Données insuffisantes pour vérifier les profils.</span>
        </div>
      ) : null}

      {/* 5. NUTRITION / SCORES / COMPOSITION — une seule page de détails */}
      {productDetailsNode}

      {/* 8. SOURCES (accordéon fermé) */}
      <SourcesOriginCard product={product} profiles={app.profiles} />

      {/* IA Léa — carte assistant (même look que l'accueil) */}
      <div className="home-assistant-compact" style={{ marginTop: 8, marginBottom: 0 }}>
        <AssistantMascot
          variant="home"
          motion="hello"
          state={hit.length || avoidHits.length ? "alert" : "product"}
          message={hit.length || avoidHits.length ? "Aller plus loin avec Léa — un point est à surveiller." : "Aller plus loin avec Léa."}
          onClick={() => app.go("aiChat", { type: "product", productId: product.id, ...aiProvenance })}
        />
      </div>

      {/* 9. ACTION PRINCIPALE */}
      <div className={`scan-result-actions${canBuyProduct ? "" : " scan-result-actions-single"}`}>
        {canBuyProduct && (
          <button className="btn btn-primary" onClick={() => {
            app.addShoppingProduct(product, "bought");
            toast({ type: "success", title: "Produit achete", sub: "Ajoute a la liste de courses" });
          }}>
            <Icon name="ShoppingBasket" size={18} color="#fff" stroke={2.4} /> Acheter
          </button>
        )}
        <button className={canBuyProduct ? "btn tappable scan-result-secondary" : "btn btn-primary"} onClick={() => { showDetailsAction ? onClose() : app.go("scanner", { tab: true }); }}>
          <Icon name="ScanLine" size={18} color={canBuyProduct ? "var(--ink2)" : "#fff"} stroke={2.4} /> {canBuyProduct ? "Scanner" : "Scanner un autre produit"}
        </button>
      </div>

      <ScanSheet open={!!nutriDetail} onClose={() => setNutriDetail(null)}>
        {(close) => nutriDetail ? <NutriDetailContent detail={nutriDetail} onClose={close} /> : null}
      </ScanSheet>

      <ScanSheet open={!!compoDetail} onClose={() => setCompoDetail(null)}>
        {(close) => compoDetail ? <CompoDetailContent detail={compoDetail} onClose={close} /> : null}
      </ScanSheet>
    </div>
  );
}

function ScanResultLegacy({ product, app, toast, onClose }) {
  const dark = useDarkMode();
  const active = app.activeProfile();
  const hit = product.allergens.filter(a => active.allergies.includes(a));
  const fav = app.favorites.includes(product.id);
  const aiProvenance = buildProductAIProvenance(product, app.profiles);

  // Check ingredients against avoid/prefer lists
  const avoidList = active.avoidList || [];
  const preferList = active.preferList || [];
  const ingredients = product.ingredients || [];

  const avoidHits = [];
  const preferHits = [];
  avoidList.forEach(avId => {
    const ing = window.SS.ingredientById(avId);
    if (!ing) return;
    const found = ingredients.some(pi => {
      const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
      const npi = norm(pi);
      return norm(ing.name).includes(npi) || npi.includes(norm(ing.name)) || ing.synonyms.some(syn => npi.includes(norm(syn)) || norm(syn).includes(npi));
    });
    if (found) avoidHits.push(ing);
  });
  preferList.forEach(prId => {
    const ing = window.SS.ingredientById(prId);
    if (!ing) return;
    const found = ingredients.some(pi => {
      const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
      const npi = norm(pi);
      return norm(ing.name).includes(npi) || npi.includes(norm(ing.name)) || ing.synonyms.some(syn => npi.includes(norm(syn)) || norm(syn).includes(npi));
    }) || product.tags.some(t => {
      const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
      return ing.synonyms.some(syn => norm(syn).includes(norm(t)) || norm(t).includes(norm(syn)));
    });
    if (found) preferHits.push(ing);
  });

  return (
    <div className="card push-enter" style={{ padding: 16, border: `1.5px solid ${hit.length || avoidHits.length ? "var(--red)" : "var(--border)"}` }}>
      <div style={{ display: "flex", gap: 13, alignItems: "center" }}>
        <ProductImg product={product} hideWhenEmpty imgStyle={{ width: 54, height: 54, borderRadius: 14, objectFit: "cover", border: "1px solid var(--border)", background: "#fff", flex: "none" }} />
        <ScoreDonut score={product.score} size={56} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 800 }}>{product.name}</div>
          <div style={{ fontSize: 13, color: "var(--ink2)" }}>{product.brand}</div>
          <div style={{ marginTop: 6 }}><StatusBadge status={product.status} /></div>
        </div>
      </div>

      {/* Open Food Facts badges */}
      {(product.nutriscore || product.nova || product.ecoscore) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
          {product.nutriscore && <Chip color={{ A: "green", B: "green", C: "amber", D: "orange", E: "red" }[product.nutriscore] || "slate"}>Nutri-Score {product.nutriscore}</Chip>}
          {product.nova && <Chip color={product.nova >= 4 ? "red" : product.nova >= 3 ? "amber" : "green"}>NOVA {product.nova}</Chip>}
          {product.ecoscore && <Chip color={{ A: "green", B: "green", C: "amber", D: "orange", E: "red" }[product.ecoscore] || "slate"}>Eco-Score {product.ecoscore}</Chip>}
        </div>
      )}

      {/* Allergen alert */}
      {hit.length > 0 && (
        <div style={{ marginTop: 13, padding: 12, borderRadius: 14, background: window.SS.COLORS.red.pastel, display: "flex", gap: 9, alignItems: "center" }}>
          <Icon name="ShieldAlert" size={20} color="var(--red)" stroke={2.3} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--red)" }}>Allergène déclaré : {hit.map(a => window.SS.allergenById(a).label).join(", ")} ({active.name})</span>
        </div>
      )}

      {/* Avoid list alerts */}
      {avoidHits.length > 0 && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, background: dark ? "rgba(245,158,11,.12)" : window.SS.COLORS.amber.pastel, display: "flex", gap: 9, alignItems: "flex-start", border: dark ? "1px solid rgba(245,158,11,.25)" : "none", borderRadius: 14 }}>
          <Icon name="AlertTriangle" size={20} color="var(--amber)" stroke={2.3} style={{ flex: "none", marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "var(--amber)" : "#92600A" }}>Ingrédient que vous avez choisi d'éviter</div>
            <div style={{ fontSize: 12, color: dark ? "var(--amber)" : "#92600A", marginTop: 3 }}>
              {avoidHits.map(i => i.name).join(", ")} — déconseillé selon votre profil.
            </div>
          </div>
        </div>
      )}

      {/* Prefer list positives */}
      {preferHits.length > 0 && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, background: dark ? "rgba(34,197,94,.12)" : window.SS.COLORS.green.pastel, display: "flex", gap: 9, alignItems: "flex-start", border: dark ? "1px solid rgba(34,197,94,.25)" : "none", borderRadius: 14 }}>
          <Icon name="CheckCircle2" size={20} color="var(--green)" stroke={2.3} style={{ flex: "none", marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "var(--green)" : "#166534" }}>Point positif selon vos préférences</div>
            <div style={{ fontSize: 12, color: dark ? "var(--green)" : "#166534", marginTop: 3 }}>
              {preferHits.map(i => i.name).join(", ")}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 13 }}>
        {product.allergens.map(a => <Chip key={a} color="amber">{window.SS.allergenById(a).label}</Chip>)}
        {product.additives.map(a => <Chip key={a} color="purple">{a}</Chip>)}
      </div>
      <SourcesOriginCard product={product} profiles={app.profiles} />
      <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => app.go("product", { id: product.id })}>
        Voir détails <Icon name="ArrowRight" size={18} color="#fff" stroke={2.4} />
      </button>
      <div className="home-assistant-compact" style={{ marginTop: 8, marginBottom: 0 }}>
        <AssistantMascot
          variant="home"
          motion="hello"
          state={hit.length || avoidHits.length ? "alert" : "product"}
          message={hit.length || avoidHits.length ? "Un ingrédient est à surveiller." : "Je peux expliquer ce produit."}
          onClick={() => app.go("aiChat", { type: "product", productId: product.id, ...aiProvenance })}
        />
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <button className="btn tappable" onClick={() => { app.toggleFavorite(product.id); toast({ type: fav ? "info" : "success", title: fav ? "Retiré des favoris" : "Ajouté aux favoris" }); }}
          style={{ flex: 1, gap: 7, padding: 13, borderRadius: 13, background: "var(--bg)", border: "1px solid var(--border)", color: "var(--ink)", fontSize: 13.5 }}>
          <Icon name="Heart" size={17} color={fav ? "var(--rose)" : "var(--ink2)"} fill={fav ? "var(--rose)" : "none"} stroke={2.2} /> {fav ? "Favori" : "Favoris"}
        </button>
        <button className="btn tappable" onClick={() => app.go("help", {
          reportContext: {
            productId: product.id,
            productName: product.name,
            brand: product.brand,
            barcode: product.barcode || product.code || product.id,
            score: product.score,
            source: "Open Food Facts",
            section: "Résultat produit",
          }
        })}
          style={{ flex: 1, gap: 7, padding: 13, borderRadius: 13, background: "var(--bg)", border: "1px solid var(--border)", color: "var(--ink)", fontSize: 13.5 }}>
          <Icon name="Flag" size={17} color="var(--ink2)" stroke={2.2} /> Signaler
        </button>
      </div>
    </div>
  );
}

// ---------------- ALERTS ----------------

/* Full alert card for the Alerts tab */
function AlertCardFull({ alert, app }) {
  const toast = useToast();
  const base = {
    critical:  { color: "red",   icon: "ShieldAlert",   label: "Critique"  },
    important: { color: "amber", icon: "AlertTriangle", label: "Important" },
  }[alert.level] || { color: "amber", icon: "AlertTriangle", label: "Alerte" };
  const resolved = !!alert.resolved;
  const tone = resolved ? "green" : base.color;
  const c = window.SS.COLORS[tone];
  const product = window.SS.productById(alert.productId);
  const prof = window.SS.PROFILES.find(p => p.id === alert.profileId);
  return (
    <div
      className={`alertx alertx-${tone}${resolved ? " alertx-done" : ""}${alert.level === "critical" && !resolved ? " alertx-crit" : ""}`}
      style={{ "--ax": c.ink, "--axp": c.pastel }}
      onClick={() => app.go("alertDetail", { id: alert.id })}
      role="button" tabIndex={0}
    >
      <span className="alertx-rail" aria-hidden="true" />
      <div className="alertx-head">
        <span className="alertx-ic">
          <Icon name={resolved ? "CheckCircle2" : base.icon} size={21} color={c.ink} stroke={2.3} />
        </span>
        <div className="alertx-headmain">
          <div className="alertx-titlerow">
            <span className="alertx-title">{alert.title}</span>
            <span className="alertx-badge">{resolved ? "Résolu" : base.label}</span>
          </div>
          {(product || prof) && (
            <div className="alertx-tags">
              {product && <span className="alertx-tag"><Icon name="Package" size={11.5} color="var(--ink3)" stroke={2.2} />{product.name}</span>}
              {prof && <span className="alertx-tag"><Icon name="User" size={11.5} color="var(--ink3)" stroke={2.2} />{prof.name}</span>}
            </div>
          )}
        </div>
      </div>

      {alert.ingredient && !resolved
        ? <div className="alertx-reason"><span className="alertx-reason-k">{alert.ingredient}</span><span className="alertx-reason-d">{alert.desc}</span></div>
        : <p className="alertx-desc">{alert.desc}</p>}

      <div className="alertx-foot">
        <span className="alertx-date"><Icon name="Clock" size={12} color="var(--ink3)" stroke={2.2} />{alert.date}</span>
        <div className="alertx-acts">
          {!resolved && (
            <button className="alertx-act alertx-act-ok" onClick={e => { e.stopPropagation(); app.resolveAlert(alert.id); toast({ type: "success", title: "Alerte résolue" }); }}>
              <Icon name="Check" size={13} color="#16a34a" stroke={2.7} /> Résolu
            </button>
          )}
          <button className="alertx-act alertx-act-ai" onClick={e => { e.stopPropagation(); app.go("aiChat", { type: "alert", alert, productId: alert.productId }); }}>
            <Icon name="Sparkles" size={13} color="var(--accent)" stroke={2.4} /> Expliquer
          </button>
          <button className="alertx-act alertx-act-go" onClick={e => { e.stopPropagation(); app.go("alertDetail", { id: alert.id }); }} aria-label="Voir le détail">
            <Icon name="ArrowRight" size={14} color="var(--ink2)" stroke={2.4} />
          </button>
        </div>
      </div>
    </div>
  );
}

function AlertsScreen() {
  const app = window.useApp();
  const cachedRecallTotal = recallTotalNumber(window.SS.recalls.cachedTotal?.());
  const [alertRecalls, setAlertRecalls] = useState(() => (window.SS.recalls.cached() || []).slice(0, 10));
  const [alertRecallsTotal, setAlertRecallsTotal] = useState(cachedRecallTotal);
  const [alertRecallsLoading, setAlertRecallsLoading] = useState(() => (window.SS.recalls.cached() || []).length === 0);
  const [alertRecallsLoadingMore, setAlertRecallsLoadingMore] = useState(false);
  const [alertRecallsOffline, setAlertRecallsOffline] = useState(false);
  const [recallSearch, setRecallSearch] = useState("");

  const loadAlertRecalls = React.useCallback(() => {
    setAlertRecallsLoading(true);
    setAlertRecallsOffline(false);
    window.SS.recalls.load(10).then((res) => {
      const list = (res.items || []).slice(0, 10);
      setAlertRecalls(list);
      setAlertRecallsTotal(recallTotalNumber(res.totalCount));
      setAlertRecallsOffline(res.live === false && list.length === 0);
      setAlertRecallsLoading(false);
    }).catch(() => {
      const cached = (window.SS.recalls.cached() || []).slice(0, 10);
      setAlertRecalls(cached);
      setAlertRecallsTotal(recallTotalNumber(window.SS.recalls.cachedTotal?.()));
      setAlertRecallsOffline(true);
      setAlertRecallsLoading(false);
    });
  }, []);

  useEffect(() => { loadAlertRecalls(); }, [loadAlertRecalls]);

  const mergeRecalls = (base, next) => {
    const seen = new Set();
    const out = [];
    [...(base || []), ...(next || [])].forEach((r) => {
      if (!r) return;
      const key = r.id || [r.name, r.brand, r.date, r.reason].join("|");
      if (seen.has(key)) return;
      seen.add(key);
      out.push(r);
    });
    return out;
  };
  const loadMoreAlertRecalls = React.useCallback(() => {
    if (alertRecallsLoadingMore) return;
    setAlertRecallsLoadingMore(true);
    const offset = alertRecalls.length;
    const loader = window.SS.recalls.loadPage
      ? window.SS.recalls.loadPage(50, offset)
      : window.SS.recalls.load(offset + 50);
    loader.then((res) => {
      const next = res.items || [];
      setAlertRecalls((current) => mergeRecalls(current, next));
      setAlertRecallsTotal(recallTotalNumber(res.totalCount));
      setAlertRecallsOffline(res.live === false && !next.length);
      setAlertRecallsLoadingMore(false);
    }).catch(() => {
      setAlertRecallsLoadingMore(false);
    });
  }, [alertRecalls.length, alertRecallsLoadingMore]);

  const recallTotalLabel = alertRecallsTotal !== null ? formatRecallNumber(alertRecallsTotal) : "\u2014";
  const canLoadMoreRecalls = !alertRecallsLoading && !alertRecallsOffline && (alertRecallsTotal === null || alertRecalls.length < alertRecallsTotal);
  const recallVisibleLabel = alertRecalls.length ? `${formatRecallNumber(alertRecalls.length)} affichés` : "";
  const recallSearchTerm = recallSearch.trim();
  const normalizeRecallSearch = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const filteredAlertRecalls = React.useMemo(() => {
    if (!recallSearchTerm) return alertRecalls;
    const needle = normalizeRecallSearch(recallSearchTerm);
    return alertRecalls.filter((recall) => {
      const haystack = [
        recall?.name,
        recall?.brand,
        recall?.category,
        recall?.reason,
        recall?.risk,
        recall?.date
      ].map(normalizeRecallSearch).join(" ");
      return haystack.includes(needle);
    });
  }, [alertRecalls, recallSearchTerm]);
  const hasRecallSearch = recallSearchTerm.length > 0;
  const recallListCountLabel = hasRecallSearch
    ? `${filteredAlertRecalls.length} résultat${filteredAlertRecalls.length > 1 ? "s" : ""}`
    : "Liste des produits";

  return (
    <div className="scroll page-enter app-content alerts-luxe-page" data-page="alerts">
      <div className="alerts-luxe-shell">
        <Anim>
          <section className="alerts-recall-section">
            <div className="alerts-clean-title alerts-recall-section-title">
            <div>
              <h1>Produits rappelés</h1>
              <p>À vérifier avant consommation.</p>
            </div>
            </div>

            <div className="alerts-luxe-hero alerts-luxe-hero-red alerts-recall-hero">
            <div className="alerts-luxe-status alerts-recall-status">
              <span className="alerts-recall-hero-ic" aria-hidden="true">
                <Icon name="AlertTriangle" size={22} color="#EF4444" stroke={2.4} />
              </span>
              <div className="alerts-luxe-status-main">
                <strong>{recallTotalLabel} rappels officiels</strong>
                <span className="alerts-recall-hero-src">
                  RappelConso · base publique de l'État
                </span>
              </div>
              {alertRecallsOffline
                ? <em className="alerts-recall-mode">Hors ligne</em>
                : <span className="alerts-recall-hero-badge">Officiel</span>}
            </div>
            </div>

            <label className="alerts-recall-search" aria-label="Rechercher un produit rappelé">
              <Icon name="Search" size={17} color="var(--ink3)" stroke={2.5} />
              <input
                value={recallSearch}
                onChange={(event) => setRecallSearch(event.target.value)}
                placeholder="Rechercher un produit"
                type="search"
                autoComplete="off"
              />
              {hasRecallSearch && (
                <button
                  type="button"
                  className="alerts-recall-search-clear tappable"
                  onClick={() => setRecallSearch("")}
                  aria-label="Effacer la recherche"
                >
                  <Icon name="X" size={14} color="var(--ink2)" stroke={2.7} />
                </button>
              )}
            </label>

            <div className="alerts-recalls-head alerts-recalls-head-clean">
              <div>
                <strong>{recallListCountLabel}</strong>
                {alertRecallsOffline && alertRecalls.length > 0 && <em>Hors ligne</em>}
              </div>
            </div>

        <div className="alerts-luxe-list alerts-recall-list">
          {alertRecallsLoading ? (
            [0, 1, 2].map((i) => (
              <Anim key={i} delay={i * 45}>
                <div className="recall-card recall-card-skel alerts-recall-skel" aria-hidden="true" />
              </Anim>
            ))
          ) : alertRecalls.length === 0 ? (
            <Anim>
              <ScanSafeState
                type={alertRecallsOffline ? "offline" : "incomplete_sources"}
                compact
                title={alertRecallsOffline ? "Rappels indisponibles" : "Aucun rappel chargé"}
                message={alertRecallsOffline ? "Les rappels officiels ne sont pas accessibles pour le moment." : "Nous n'avons pas pu charger les derniers produits rappelés."}
                primaryActionLabel="Réessayer"
                secondaryActionLabel={null}
                onPrimary={loadAlertRecalls}
              />
            </Anim>
          ) : hasRecallSearch && filteredAlertRecalls.length === 0 ? (
            <Anim>
              <div className="alerts-recall-search-empty">
                <Icon name="Search" size={20} color="var(--accent)" stroke={2.4} />
                <strong>Aucun produit trouvé</strong>
                <span>Essayez un autre nom ou une marque.</span>
              </div>
            </Anim>
          ) : filteredAlertRecalls.map((r, i) => (
            <Anim key={r.id || i} delay={Math.min(i * 35, 240)}>
              <RecallCard r={r} index={i} />
            </Anim>
          )).concat(canLoadMoreRecalls && !hasRecallSearch ? [
            <Anim key="load-more-recalls" delay={80}>
              <button
                type="button"
                className="alerts-recall-load-more tappable"
                onClick={loadMoreAlertRecalls}
                disabled={alertRecallsLoadingMore}
              >
                <span>{alertRecallsLoadingMore ? "Chargement..." : "Charger plus de produits"}</span>
                <small>{recallVisibleLabel}{recallTotalLabel ? ` · ${recallTotalLabel} officiels` : ""}</small>
              </button>
            </Anim>
          ] : [])}
        </div>
          </section>
        </Anim>
      </div>

      <style>{`
        .alert-status { display:flex; align-items:center; gap:13px; padding:15px 16px; border-radius:22px; border:1px solid var(--border); }
        .alert-status-ic { width:50px; height:50px; border-radius:16px; display:grid; place-items:center; flex:none; }
        .alert-status-tx { flex:1; min-width:0; }
        .alert-status-t { font-size:17px; font-weight:850; letter-spacing:-.01em; color:var(--ink); }
        .alert-status-s { font-size:12.5px; color:var(--ink2); margin-top:2px; }
        .alert-status-btn { flex:none; display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:800; color:#fff; border:none; cursor:pointer; padding:9px 12px; border-radius:13px; font-family:inherit; }
        .alert-status-red   { background:rgba(239,68,68,.10);  border-color:rgba(239,68,68,.24); }
        .alert-status-red   .alert-status-ic{ background:rgba(239,68,68,.16); }
        .alert-status-red   .alert-status-btn{ background:#ef4444; box-shadow:0 6px 16px rgba(239,68,68,.32); }
        .alert-status-amber { background:rgba(245,158,11,.11); border-color:rgba(245,158,11,.24); }
        .alert-status-amber .alert-status-ic{ background:rgba(245,158,11,.17); }
        .alert-status-amber .alert-status-btn{ background:#f59e0b; box-shadow:0 6px 16px rgba(245,158,11,.30); }
        .alert-status-green { background:rgba(34,197,94,.10);  border-color:rgba(34,197,94,.22); }
        .alert-status-green .alert-status-ic{ background:rgba(34,197,94,.16); }

        .alert-chips { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; margin:0 -2px; padding:0 2px 2px; }
        .alert-chips::-webkit-scrollbar { display:none; }
        .alert-chip { flex:1 1 0; min-width:74px; display:flex; flex-direction:column; align-items:flex-start; gap:1px; padding:9px 12px; border-radius:15px; background:var(--card); border:1px solid var(--border); cursor:pointer; transition:transform .14s ease; }
        .alert-chip:active { transform:scale(.97); }
        .alert-chip-n { font-size:18px; font-weight:900; line-height:1.15; color:var(--ink); }
        .alert-chip-l { font-size:11px; font-weight:700; color:var(--ink3); white-space:nowrap; }
        .alert-chip-red .alert-chip-n{ color:#ef4444; } .alert-chip-amber .alert-chip-n{ color:#f59e0b; } .alert-chip-green .alert-chip-n{ color:#22c55e; }
        .alert-chip.on { border-width:1.5px; }
        .alert-chip-slate.on{ border-color:var(--accent); background:rgba(255,107,53,.10); } .alert-chip-slate.on .alert-chip-n{ color:var(--accent); }
        .alert-chip-red.on{ border-color:#ef4444; background:rgba(239,68,68,.10); }
        .alert-chip-amber.on{ border-color:#f59e0b; background:rgba(245,158,11,.11); }
        .alert-chip-green.on{ border-color:#22c55e; background:rgba(34,197,94,.10); }

        .alertx { position:relative; background:var(--card); border:1px solid var(--border); border-radius:20px; padding:14px 15px 13px 18px; overflow:hidden; cursor:pointer; box-shadow:0 4px 14px rgba(20,20,40,.05); transition:transform .14s ease; }
        .alertx:active { transform:scale(.992); }
        .alertx-rail { position:absolute; left:0; top:0; bottom:0; width:4px; background:var(--ax); }
        .alertx-crit::after { content:""; position:absolute; inset:0; border-radius:20px; border:1.5px solid rgba(239,68,68,.30); pointer-events:none; }
        .alertx-done { opacity:.72; }
        .alertx-done .alertx-rail { background:var(--border); }
        .alertx-head { display:flex; gap:12px; align-items:flex-start; }
        .alertx-ic { width:42px; height:42px; border-radius:13px; background:var(--axp); display:grid; place-items:center; flex:none; }
        .dark .alertx-ic { background:rgba(255,255,255,.06); }
        .alertx-headmain { flex:1; min-width:0; }
        .alertx-titlerow { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .alertx-title { font-size:15.5px; font-weight:800; color:var(--ink); }
        .alertx-badge { font-size:10px; font-weight:800; letter-spacing:.02em; color:var(--ax); background:var(--axp); padding:3px 8px; border-radius:7px; }
        .dark .alertx-badge { background:rgba(255,255,255,.09); }
        .alertx-tags { display:flex; gap:7px; flex-wrap:wrap; margin-top:5px; }
        .alertx-tag { display:inline-flex; align-items:center; gap:4px; font-size:11.5px; font-weight:600; color:var(--ink2); background:var(--bg); border:1px solid var(--border); padding:3px 8px; border-radius:8px; }
        .alertx-reason { display:flex; flex-direction:column; gap:2px; margin:11px 0; padding:9px 11px; background:var(--bg); border:1px solid var(--border); border-radius:12px; }
        .alertx-reason-k { font-size:12.5px; font-weight:800; color:var(--ax); }
        .alertx-reason-d { font-size:12.5px; color:var(--ink2); line-height:1.4; }
        .alertx-desc { font-size:13px; color:var(--ink2); line-height:1.45; margin:11px 0; }
        .alertx-foot { display:flex; align-items:center; justify-content:space-between; gap:8px; }
        .alertx-date { display:inline-flex; align-items:center; gap:4px; font-size:11.5px; font-weight:600; color:var(--ink3); }
        .alertx-acts { display:flex; gap:7px; }
        .alertx-act { display:inline-flex; align-items:center; gap:4px; font-size:12px; font-weight:700; color:var(--ink); background:var(--bg); border:1px solid var(--border); padding:7px 10px; border-radius:11px; cursor:pointer; font-family:inherit; }
        .alertx-act-ok { color:#16a34a; background:rgba(34,197,94,.10); border-color:rgba(34,197,94,.22); }
        .alertx-act-ai { color:var(--accent); background:rgba(255,107,53,.10); border-color:rgba(255,107,53,.20); }
        .alertx-act-go { padding:7px 9px; }

        .alerts-luxe-page {
          background:
            linear-gradient(180deg, rgba(255,255,255,.58), rgba(255,247,239,.34) 48%, rgba(255,255,255,0));
        }
        .dark .alerts-luxe-page {
          background:
            radial-gradient(circle at 50% -12%, rgba(255,107,53,.13), transparent 28%),
            linear-gradient(180deg, rgba(9,18,31,.96), rgba(5,9,15,0) 62%);
        }
        .alerts-luxe-shell { padding:58px 18px 104px; display:flex; flex-direction:column; gap:14px; }
        .alerts-luxe-hero {
          position:relative; overflow:hidden; border-radius:30px; padding:18px;
          border:1px solid rgba(20,28,45,.08);
          background:rgba(255,255,255,.86);
          box-shadow:0 18px 42px rgba(47,31,20,.10), inset 0 1px 0 rgba(255,255,255,.84);
        }
        .alerts-luxe-hero::before {
          content:""; position:absolute; inset:auto -18% -44% -18%; height:120px;
          background:linear-gradient(90deg, rgba(34,197,94,.28), rgba(255,183,77,.24), rgba(239,68,68,.20));
          filter:blur(28px); opacity:.55; pointer-events:none;
        }
        .dark .alerts-luxe-hero {
          background:linear-gradient(145deg, rgba(21,31,45,.94), rgba(10,16,26,.92));
          border-color:rgba(255,255,255,.10);
          box-shadow:0 18px 42px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .dark .alerts-luxe-hero::before { opacity:.22; }
        .alerts-luxe-head { position:relative; z-index:1; display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
        .alerts-luxe-kicker { display:inline-flex; color:var(--accent); font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:.08em; }
        .alerts-luxe-copy h1 { margin:5px 0 3px; color:var(--ink); font-size:31px; line-height:.98; font-weight:950; letter-spacing:-.045em; }
        .alerts-luxe-copy p { margin:0; color:var(--ink2); font-size:13px; line-height:1.35; font-weight:650; }
        .alerts-luxe-icon {
          width:52px; height:52px; display:grid; place-items:center; flex:none; border-radius:20px;
          background:rgba(255,255,255,.72); border:1px solid rgba(20,28,45,.07);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.8);
        }
        .dark .alerts-luxe-icon { background:rgba(255,255,255,.07); border-color:rgba(255,255,255,.10); }
        .alerts-luxe-status {
          position:relative; z-index:1; margin-top:17px; display:flex; align-items:center; justify-content:space-between; gap:12px;
          padding:14px; border-radius:22px; background:rgba(255,255,255,.64); border:1px solid rgba(20,28,45,.07);
        }
        .dark .alerts-luxe-status { background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08); }
        .alerts-luxe-status-main { min-width:0; display:flex; flex-direction:column; gap:2px; }
        .alerts-luxe-status-main strong { color:var(--ink); font-size:17px; font-weight:920; letter-spacing:-.02em; }
        .alerts-luxe-status-main span { color:var(--ink2); font-size:12.5px; font-weight:650; line-height:1.28; }
        .alerts-luxe-resolve {
          flex:none; display:inline-flex; align-items:center; gap:6px; border:none; padding:10px 12px; border-radius:15px;
          color:#fff; font-size:12px; font-weight:900; font-family:inherit;
          background:linear-gradient(145deg, #ff8b64, #ff6b35); box-shadow:0 12px 22px rgba(255,107,53,.25);
        }
        .alerts-luxe-safe-pill { flex:none; color:#16a34a; background:rgba(34,197,94,.12); border:1px solid rgba(34,197,94,.20); padding:8px 11px; border-radius:999px; font-size:12px; font-weight:900; }
        .alerts-luxe-metrics { position:relative; z-index:1; display:grid; grid-template-columns:repeat(3, 1fr); gap:9px; margin-top:12px; }
        .alerts-luxe-metrics div { min-width:0; border-radius:18px; padding:11px 10px; background:rgba(255,255,255,.58); border:1px solid rgba(20,28,45,.06); }
        .dark .alerts-luxe-metrics div { background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08); }
        .alerts-luxe-metrics strong { display:block; color:var(--ink); font-size:23px; font-weight:950; line-height:1; letter-spacing:-.03em; }
        .alerts-luxe-metrics span { display:block; margin-top:4px; color:var(--ink3); font-size:11px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .alerts-luxe-filter {
          display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; padding:7px; border-radius:24px;
          background:rgba(255,255,255,.70); border:1px solid rgba(20,28,45,.07); box-shadow:0 12px 24px rgba(45,32,20,.07);
        }
        .dark .alerts-luxe-filter { background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08); box-shadow:0 14px 28px rgba(0,0,0,.22); }
        .alerts-luxe-chip { min-width:0; min-height:58px; border:0; border-radius:18px; background:transparent; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; font-family:inherit; transition:transform .16s ease, background .16s ease; }
        .alerts-luxe-chip:active { transform:scale(.97); }
        .alerts-luxe-chip.on { background:#fff; box-shadow:0 10px 20px rgba(36,26,18,.08), inset 0 1px 0 rgba(255,255,255,.88); }
        .dark .alerts-luxe-chip.on { background:rgba(255,255,255,.10); box-shadow:inset 0 1px 0 rgba(255,255,255,.08); }
        .alerts-luxe-chip-n { color:var(--ink); font-size:18px; line-height:1; font-weight:950; letter-spacing:-.02em; }
        .alerts-luxe-chip-l { color:var(--ink3); font-size:10.5px; line-height:1.1; font-weight:850; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
        .alerts-luxe-chip-red .alerts-luxe-chip-n { color:#ef4444; }
        .alerts-luxe-chip-amber .alerts-luxe-chip-n { color:#f59e0b; }
        .alerts-luxe-chip-green .alerts-luxe-chip-n { color:#22c55e; }
        .alerts-luxe-list { display:flex; flex-direction:column; gap:12px; }
        .alerts-recall-section {
          display:flex;
          flex-direction:column;
          gap:13px;
        }
        .alerts-recall-section-title {
          padding:0 2px;
        }
        .alerts-recall-section-title p {
          margin-top:3px;
        }
        .alerts-recall-hero::before {
          background:linear-gradient(90deg, rgba(239,68,68,.22), rgba(255,107,53,.20), rgba(255,183,77,.17));
        }
        .alerts-recall-hero .alerts-luxe-status {
          align-items:flex-start; padding:16px; min-height:72px;
        }
        /* Une SEULE carte : la carte intérieure est neutralisée, le contenu
           (icône + texte + badge) est placé directement dans la grande carte. */
        .alerts-recall-hero .alerts-recall-status {
          align-items:center !important;
          padding:0 !important;
          min-height:0 !important;
          border-radius:0 !important;
          background:transparent !important;
          border:none !important;
          box-shadow:none !important;
          margin-top:0 !important;
        }
        .dark .alerts-recall-hero .alerts-recall-status {
          background:transparent !important;
          border:none !important;
          box-shadow:none !important;
        }
        .alerts-recall-hero .alerts-recall-status {
          justify-content:flex-start !important;
          gap:12px !important;
        }
        .alerts-recall-hero-ic {
          flex:none; width:44px; height:44px; border-radius:14px;
          display:grid; place-items:center;
          background:rgba(239,68,68,.10);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.6);
        }
        .dark .alerts-recall-hero-ic {
          background:rgba(239,68,68,.16);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
        }
        .alerts-recall-hero .alerts-luxe-status-main {
          flex:1; min-width:0; padding-left:0;
        }
        .alerts-recall-hero .alerts-luxe-status-main strong {
          font-size:18px;
          line-height:1.08;
          letter-spacing:-.025em;
        }
        .alerts-recall-hero-src {
          display:flex !important; align-items:center; gap:5px;
          max-width:100%; margin-top:3px;
          color:var(--ink2); font-size:11.5px !important; font-weight:600;
          line-height:1.2;
        }
        .alerts-recall-hero-src svg { flex:none; }
        .alerts-recall-hero-badge {
          flex:none; align-self:center;
          display:inline-flex; align-items:center;
          height:24px; padding:0 11px; border-radius:999px;
          background:rgba(34,197,94,.12); color:#16A34A;
          font-size:11px; font-weight:850; letter-spacing:.02em; white-space:nowrap;
        }
        .dark .alerts-recall-hero-badge {
          background:rgba(34,197,94,.16); color:#4ADE80;
        }
        .alerts-recall-search {
          min-height:50px;
          display:flex;
          align-items:center;
          gap:10px;
          padding:0 12px;
          border-radius:20px;
          background:rgba(255,255,255,.86);
          border:1px solid rgba(20,28,45,.075);
          box-shadow:0 12px 24px rgba(48,33,22,.07), inset 0 1px 0 rgba(255,255,255,.78);
        }
        .dark .alerts-recall-search {
          background:rgba(255,255,255,.065);
          border-color:rgba(255,255,255,.10);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
        }
        .alerts-recall-search input {
          flex:1;
          min-width:0;
          height:48px;
          border:0;
          outline:0;
          background:transparent;
          color:var(--ink);
          font-family:inherit;
          font-size:14px;
          font-weight:750;
          letter-spacing:-.01em;
          -webkit-appearance:none;
          appearance:none;
        }
        .alerts-recall-search input::placeholder {
          color:var(--ink3);
          font-weight:750;
        }
        .alerts-recall-search input::-webkit-search-decoration,
        .alerts-recall-search input::-webkit-search-cancel-button,
        .alerts-recall-search input::-webkit-search-results-button,
        .alerts-recall-search input::-webkit-search-results-decoration {
          display:none;
        }
        .alerts-recall-search-clear {
          width:30px;
          height:30px;
          border:0;
          border-radius:50%;
          display:grid;
          place-items:center;
          flex:none;
          background:rgba(20,28,45,.07);
          font-family:inherit;
          cursor:pointer;
        }
        .dark .alerts-recall-search-clear {
          background:rgba(255,255,255,.10);
        }
        .alerts-recalls-head-clean {
          margin-top:0;
          padding:0 2px;
        }
        .alerts-recalls-head-clean strong {
          font-size:19px;
        }
        .alerts-recall-total-pill {
          flex:none; min-width:92px; min-height:54px; border-radius:18px; padding:8px 11px;
          display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;
          background:rgba(255,255,255,.78); border:1px solid rgba(20,28,45,.07);
          box-shadow:0 10px 22px rgba(48,33,22,.06), inset 0 1px 0 rgba(255,255,255,.70);
        }
        .dark .alerts-recall-total-pill {
          background:rgba(255,255,255,.07); border-color:rgba(255,255,255,.09);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.05);
        }
        .alerts-recall-total-pill strong {
          max-width:100%; color:var(--ink); font-size:18px; line-height:1; font-weight:950;
          letter-spacing:-.025em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .alerts-recall-total-pill span,
        .alerts-recall-mode {
          color:var(--ink3); font-size:10px; line-height:1; font-weight:850; white-space:nowrap;
        }
        .alerts-recall-mode {
          position:absolute; right:16px; bottom:12px; font-style:normal; color:var(--accent);
        }
        .alerts-recall-summary-grid {
          position:relative; z-index:1; display:grid; grid-template-columns:repeat(2, minmax(0, 1fr));
          gap:9px; margin-top:12px;
        }
        .alerts-recall-summary-grid div {
          min-width:0; min-height:58px; border-radius:19px; padding:10px 9px;
          display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;
          background:rgba(255,255,255,.64); border:1px solid rgba(20,28,45,.07);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.58);
        }
        .dark .alerts-recall-summary-grid div {
          background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.05);
        }
        .alerts-recall-summary-grid strong {
          max-width:100%; color:var(--ink); font-size:18px; line-height:1; font-weight:950;
          letter-spacing:-.025em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .alerts-recall-summary-grid span {
          color:var(--ink3); font-size:10px; line-height:1; font-weight:850; white-space:nowrap;
        }
        .alerts-recalls-head {
          display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin:2px 2px -2px;
        }
        .alerts-recalls-head div { min-width:0; display:flex; flex-direction:column; gap:2px; }
        .alerts-recalls-head span {
          color:var(--accent); font-size:10px; line-height:1; font-weight:950; letter-spacing:.09em; text-transform:uppercase;
        }
        .alerts-recalls-head strong {
          color:var(--ink); font-size:20px; line-height:1.05; font-weight:950; letter-spacing:-.035em;
        }
        .alerts-recalls-head em {
          color:var(--ink3); font-style:normal; font-size:11px; font-weight:800;
        }
        .alerts-recalls-more {
          flex:none; display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:34px;
          border:1px solid rgba(255,107,53,.20); border-radius:999px; padding:8px 11px;
          color:var(--accent); background:rgba(255,107,53,.09); font-family:inherit; font-size:12px; font-weight:900;
        }
        .alerts-recall-list { gap:11px; }
        .alerts-recall-list .recall-card {
          width:100% !important; min-width:0; height:132px; scroll-snap-align:none;
          padding:9px; gap:10px; border-radius:25px;
        }
        .alerts-recall-list .recall-card-media { width:88px; border-radius:18px; }
        .alerts-recall-list .recall-card-name { font-size:14.4px; line-height:1.13; }
        .alerts-recall-list .recall-card-brand { font-size:11.2px; }
        .alerts-recall-list .recall-card-hazard { max-width:100%; font-size:10.8px; padding:5px 8px; }
        .alerts-recall-list .recall-card-foot { padding-top:3px; }
        .alerts-recall-list .recall-card-skel,
        .alerts-recall-skel { width:100% !important; height:132px; }
        .alerts-recall-search-empty {
          min-height:112px;
          border-radius:24px;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:6px;
          text-align:center;
          padding:18px;
          background:rgba(255,255,255,.78);
          border:1px dashed rgba(255,107,53,.30);
          color:var(--ink2);
        }
        .dark .alerts-recall-search-empty {
          background:rgba(255,255,255,.055);
          border-color:rgba(255,107,53,.26);
        }
        .alerts-recall-search-empty strong {
          color:var(--ink);
          font-size:14px;
          font-weight:920;
          line-height:1.1;
        }
        .alerts-recall-search-empty span {
          color:var(--ink3);
          font-size:12px;
          font-weight:750;
          line-height:1.25;
        }
        .alerts-recall-load-more {
          width:100%; min-height:58px; border-radius:22px; border:1px solid rgba(255,107,53,.22);
          background:linear-gradient(145deg, rgba(255,255,255,.86), rgba(255,245,238,.72));
          box-shadow:0 12px 26px rgba(48,33,22,.08), inset 0 1px 0 rgba(255,255,255,.76);
          color:var(--accent); font-family:inherit; display:flex; flex-direction:column;
          align-items:center; justify-content:center; gap:4px;
        }
        .alerts-recall-load-more span {
          font-size:13px; font-weight:950; line-height:1;
        }
        .alerts-recall-load-more small {
          color:var(--ink2); font-size:10.5px; font-weight:850; line-height:1;
        }
        .alerts-recall-load-more:disabled {
          opacity:.72;
        }
        .dark .alerts-recall-load-more {
          background:rgba(255,255,255,.055); border-color:rgba(255,107,53,.24);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
        }

        .alertx {
          position:relative; background:rgba(255,255,255,.84); border:1px solid rgba(20,28,45,.075);
          border-radius:26px; padding:15px; overflow:hidden; cursor:pointer;
          box-shadow:0 14px 30px rgba(48,33,22,.08), inset 0 1px 0 rgba(255,255,255,.72);
        }
        .dark .alertx {
          background:linear-gradient(145deg, rgba(23,32,46,.92), rgba(12,18,28,.90));
          border-color:rgba(255,255,255,.09);
          box-shadow:0 14px 30px rgba(0,0,0,.24), inset 0 1px 0 rgba(255,255,255,.06);
        }
        .alertx-rail { display:none; }
        .alertx-crit::after { content:none; }
        .alertx-done { opacity:.84; }
        .alertx-ic { width:45px; height:45px; border-radius:17px; box-shadow:inset 0 1px 0 rgba(255,255,255,.55); }
        .alertx-title { font-size:16px; line-height:1.12; font-weight:920; letter-spacing:-.015em; }
        .alertx-badge { border-radius:999px; padding:4px 9px; font-size:10px; font-weight:900; }
        .alertx-tag { max-width:100%; border-radius:999px; padding:4px 8px; font-weight:750; background:rgba(255,255,255,.52); border-color:rgba(20,28,45,.06); }
        .dark .alertx-tag { background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08); }
        .alertx-reason { margin:12px 0; padding:11px 12px; border-radius:18px; background:rgba(255,255,255,.48); border-color:rgba(20,28,45,.06); }
        .dark .alertx-reason { background:rgba(255,255,255,.045); border-color:rgba(255,255,255,.07); }
        .alertx-act { min-height:34px; border-radius:14px; font-weight:850; background:rgba(255,255,255,.58); border-color:rgba(20,28,45,.07); white-space:nowrap; }
        .dark .alertx-act { background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.08); }
        .alertx-act-go { width:34px; padding:0; }
        @media (max-width: 380px) {
          .alerts-luxe-shell { padding-left:14px; padding-right:14px; }
          .alerts-luxe-copy h1 { font-size:28px; }
          .alerts-luxe-filter { gap:6px; padding:6px; }
          .alerts-luxe-chip { min-height:54px; border-radius:16px; }
          .alerts-luxe-chip-l { font-size:9.8px; }
          .alertx-foot { align-items:flex-start; flex-direction:column; }
          .alertx-acts { width:100%; justify-content:flex-end; }
        }

        /* Alertes redesign v2 — plus calme, moins dashboard, plus mobile app. */
        .alerts-luxe-page {
          background:
            radial-gradient(circle at 50% -10%, rgba(255,107,53,.08), transparent 24%),
            linear-gradient(180deg, rgba(255,250,245,.78), rgba(255,255,255,0) 48%) !important;
        }
        .dark .alerts-luxe-page {
          background:
            radial-gradient(circle at 50% -10%, rgba(255,107,53,.10), transparent 24%),
            linear-gradient(180deg, rgba(8,13,21,.98), rgba(6,10,16,0) 58%) !important;
        }
        .alerts-luxe-shell {
          padding: 58px 18px 108px !important;
          gap: 12px !important;
        }
        .alerts-clean-title {
          display:flex;
          align-items:flex-start;
          justify-content:space-between;
          gap:14px;
          padding: 0 2px 2px;
        }
        .alerts-clean-title h1 {
          margin:0;
          color:var(--ink);
          font-size:30px;
          line-height:1;
          font-weight:950;
          letter-spacing:-.045em;
        }
        .alerts-clean-title p {
          margin:6px 0 0;
          color:var(--ink2);
          font-size:13px;
          line-height:1.35;
          font-weight:650;
        }
        .alerts-clean-signal {
          flex:none;
          display:inline-flex;
          align-items:center;
          gap:6px;
          min-height:36px;
          padding:0 11px;
          border-radius:999px;
          border:1px solid rgba(20,28,45,.08);
          background:rgba(255,255,255,.68);
          color:var(--ink);
          font-size:12px;
          font-weight:900;
          box-shadow:0 10px 22px rgba(45,32,20,.07);
        }
        .dark .alerts-clean-signal {
          border-color:rgba(255,255,255,.10);
          background:rgba(255,255,255,.06);
          box-shadow:0 10px 22px rgba(0,0,0,.22);
        }
        .alerts-luxe-hero {
          padding: 12px !important;
          border-radius: 26px !important;
          background: rgba(255,255,255,.78) !important;
          border-color: rgba(20,28,45,.075) !important;
          box-shadow: 0 14px 32px rgba(48,33,22,.08), inset 0 1px 0 rgba(255,255,255,.76) !important;
        }
        .alerts-luxe-hero::before { content:none !important; }
        .dark .alerts-luxe-hero {
          background: linear-gradient(145deg, rgba(20,28,40,.90), rgba(11,17,27,.88)) !important;
          border-color: rgba(255,255,255,.09) !important;
          box-shadow: 0 16px 34px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.07) !important;
        }
        .alerts-luxe-status {
          margin-top:0 !important;
          padding: 4px 4px 12px !important;
          border:0 !important;
          background:transparent !important;
          border-radius:0 !important;
          box-shadow:none !important;
        }
        .alerts-luxe-icon {
          width:46px !important;
          height:46px !important;
          border-radius:17px !important;
          background:rgba(255,255,255,.62) !important;
        }
        .dark .alerts-luxe-icon { background:rgba(255,255,255,.075) !important; }
        .alerts-luxe-status-main strong { font-size:17px !important; line-height:1.08; }
        .alerts-luxe-status-main span { font-size:12.3px !important; }
        .alerts-luxe-resolve {
          width:38px !important;
          height:38px !important;
          padding:0 !important;
          justify-content:center !important;
          border-radius:15px !important;
        }
        .alerts-luxe-safe-pill {
          padding:8px 10px !important;
          border-radius:14px !important;
        }
        .alerts-luxe-metrics {
          grid-template-columns:repeat(4, minmax(0, 1fr)) !important;
          gap:7px !important;
          margin-top:0 !important;
        }
        .alerts-luxe-metrics div {
          padding:9px 8px !important;
          border-radius:16px !important;
          background:rgba(255,255,255,.55) !important;
        }
        .dark .alerts-luxe-metrics div { background:rgba(255,255,255,.055) !important; }
        .alerts-luxe-metrics strong { font-size:20px !important; }
        .alerts-luxe-metrics span { font-size:10px !important; }
        .alerts-luxe-filter {
          border-radius:20px !important;
          padding:5px !important;
          gap:4px !important;
          box-shadow:none !important;
          background:rgba(255,255,255,.55) !important;
        }
        .alerts-luxe-filter-embedded {
          margin-top: 10px !important;
          background: rgba(255,255,255,.42) !important;
          border-color: rgba(20,28,45,.065) !important;
        }
        .dark .alerts-luxe-filter { background:rgba(255,255,255,.055) !important; }
        .dark .alerts-luxe-filter-embedded {
          background: rgba(255,255,255,.045) !important;
          border-color: rgba(255,255,255,.075) !important;
        }
        .alerts-luxe-chip {
          min-height:42px !important;
          border-radius:15px !important;
          gap:1px !important;
        }
        .alerts-luxe-chip.on {
          background:var(--accent) !important;
          box-shadow:0 8px 18px rgba(255,107,53,.22) !important;
        }
        .alerts-luxe-chip.on .alerts-luxe-chip-n,
        .alerts-luxe-chip.on .alerts-luxe-chip-l {
          color:#fff !important;
        }
        .alerts-luxe-chip-n { font-size:15px !important; }
        .alerts-luxe-chip-l { font-size:9.6px !important; }
        .alertx {
          border-radius:22px !important;
          padding:13px !important;
          background:rgba(255,255,255,.76) !important;
          box-shadow:0 12px 26px rgba(48,33,22,.07), inset 0 1px 0 rgba(255,255,255,.70) !important;
        }
        .dark .alertx {
          background:linear-gradient(145deg, rgba(18,26,38,.90), rgba(10,15,24,.88)) !important;
          box-shadow:0 12px 26px rgba(0,0,0,.24), inset 0 1px 0 rgba(255,255,255,.06) !important;
        }
        .alertx-head { gap:10px !important; }
        .alertx-ic {
          width:38px !important;
          height:38px !important;
          border-radius:14px !important;
        }
        .alertx-title { font-size:15px !important; }
        .alertx-badge { padding:3px 8px !important; font-size:9.6px !important; }
        .alertx-tags { margin-top:6px !important; gap:6px !important; }
        .alertx-tag {
          font-size:10.8px !important;
          padding:3px 7px !important;
          border-radius:10px !important;
        }
        .alertx-reason,
        .alertx-desc {
          margin:10px 0 !important;
        }
        .alertx-reason {
          padding:9px 10px !important;
          border-radius:15px !important;
        }
        .alertx-foot { gap:8px !important; }
        .alertx-act-ai {
          background:rgba(255,107,53,.10) !important;
          border-color:rgba(255,107,53,.18) !important;
        }
      `}</style>
    </div>
  );
}

// ---------------- FAMILY ----------------
function FamilyScreenLegacy() {
  const app = window.useApp();
  const toast = useToast();
  const dark = useDarkMode();
  return (
    <div className="scroll page-enter app-content" data-page="family">
      <div style={{ padding: "58px 20px 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ textAlign: "left", flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, whiteSpace: "nowrap" }}>Ma Famille</h1>
          <div style={{ fontSize: 13.5, color: "var(--ink2)", marginTop: 3 }}>{app.profiles.length} profil{app.profiles.length > 1 ? "s" : ""}</div>
        </div>
      </div>
      <div style={{ padding: "8px 18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ background: dark ? "rgba(59,130,246,.12)" : window.SS.COLORS.blue.pastel, borderRadius: 18, padding: 14, display: "flex", gap: 11, alignItems: "center", border: dark ? "1px solid rgba(59,130,246,.22)" : "none" }}>
          <Icon name="Info" size={20} color="var(--blue)" stroke={2.2} style={{ flex: "none" }} />
          <span style={{ fontSize: 13, color: dark ? "#93B9E0" : "#2A4D7A", fontWeight: 600, lineHeight: 1.4 }}>Le profil actif détermine les allergènes détectés lors du scan.</span>
        </div>
        {app.profiles.map((p) => {
          const isActive = p.id === app.activeProfileId;
          return (
            <div key={p.id} className="card tappable" onClick={() => { app.setActiveProfile(p.id); toast({ type: "success", title: `Profil actif : ${p.name}` }); }}
              style={{ padding: 16, border: isActive ? "1.5px solid var(--accent)" : "1px solid var(--border)" }}>
              <div style={{ display: "flex", gap: 13, alignItems: "center" }}>
                <Avatar3D profile={p} size={52} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 17, fontWeight: 800 }}>{p.name}</span>
                    {isActive && <span className="chip" style={{ background: "var(--accent-pastel)", color: "var(--accent)", padding: "2px 9px", fontSize: 11 }}>Actif</span>}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink2)", marginTop: 2 }}>{p.role} • {p.age} ans</div>
                </div>
                <div style={{ display: "flex", gap: 7 }}>
                  <button className="btn tappable" onClick={(e) => { e.stopPropagation(); app.go("editProfile", { mode: "edit", id: p.id }); }}
                    style={{ width: 36, height: 36, borderRadius: 11, background: "var(--bg)", border: "1px solid var(--border)" }}>
                    <Icon name="Pencil" size={16} color="var(--ink2)" stroke={2.2} />
                  </button>
                  {p.id !== "moi" && (
                    <button className="btn tappable" onClick={(e) => { e.stopPropagation(); app.confirmDelete(p); }}
                      style={{ width: 36, height: 36, borderRadius: 11, background: dark ? "rgba(239,68,68,.15)" : window.SS.COLORS.red.pastel, border: dark ? "1px solid rgba(239,68,68,.25)" : "none" }}>
                      <Icon name="Trash2" size={16} color="var(--red)" stroke={2.2} />
                    </button>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 13 }}>
                {p.allergies.length === 0 ? <span style={{ fontSize: 12.5, color: "var(--ink3)" }}>Aucune allergie</span>
                  : p.allergies.map(a => <Chip key={a} color="red">{window.SS.allergenById(a).label}</Chip>)}
              </div>
            </div>
          );
        })}
        <button className="btn tappable" onClick={() => app.go("editProfile", { mode: "add" })}
          style={{ padding: 15, borderRadius: 18, border: "1.5px dashed var(--border)", background: "transparent", color: "var(--accent)", fontSize: 14.5, gap: 8 }}>
          <Icon name="Plus" size={19} color="var(--accent)" stroke={2.4} /> Ajouter une personne
        </button>
      </div>
    </div>
  );
}

function FamilyScreen() {
  const app = window.useApp();
  const toast = useToast();
  const dark = useDarkMode();
  const preferenceItems = Object.values(window.SS.PREFERENCES || {}).flat();
  const preferenceLabel = (id) => preferenceItems.find((item) => item.id === id)?.label || id;
  const profileTags = (p) => [
    ...(p.allergies || []).map((id) => ({ kind: "allergy", label: window.SS.allergenById(id).label })),
    ...(p.prefs || []).map((id) => ({ kind: "pref", label: preferenceLabel(id) })),
  ].filter((item) => item.label);

  return (
    <div className="scroll page-enter app-content" data-page="family">
      <div style={{ padding: "58px 20px 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ textAlign: "left", flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, whiteSpace: "nowrap" }}>Ma Famille</h1>
          <div style={{ fontSize: 13.5, color: "var(--ink2)", marginTop: 3 }}>{app.profiles.length} profil{app.profiles.length > 1 ? "s" : ""}</div>
        </div>
      </div>

      <div style={{ padding: "8px 18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="family-profile-grid">
          {app.profiles.map((p) => {
            const isActive = p.id === app.activeProfileId;
            const tags = profileTags(p);
            const visibleTags = tags.slice(0, 3);
            const hiddenCount = Math.max(0, tags.length - visibleTags.length);

            return (
              <div key={p.id} role="button" tabIndex={0} className={`family-profile-card tappable ${isActive ? "active" : ""}`}
                onClick={() => { app.setActiveProfile(p.id); toast({ type: "success", title: `Profil actif : ${p.name}` }); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); app.setActiveProfile(p.id); toast({ type: "success", title: `Profil actif : ${p.name}` }); } }}>
                <div className="family-profile-card-top">
                  <Avatar3D profile={p} size={58} />
                  <button className="family-profile-edit btn tappable" type="button"
                    aria-label={`Modifier ${p.name}`}
                    onClick={(e) => { e.stopPropagation(); app.go("editProfile", { mode: "edit", id: p.id }); }}>
                    <Icon name="Pencil" size={15} color="var(--ink2)" stroke={2.2} />
                  </button>
                  {isActive && <span className="family-active-badge">Actif</span>}
                </div>

                <span className="family-profile-name">{p.name}</span>
                <span className="family-profile-meta">{p.role} · {p.age} ans</span>

                <span className="family-profile-tags">
                  {visibleTags.length ? visibleTags.map((tag, index) => (
                    <span key={`${tag.kind}-${tag.label}-${index}`} className={`family-mini-tag ${tag.kind}`}>
                      {tag.label}
                    </span>
                  )) : <span className="family-mini-empty">Aucune allergie</span>}
                  {hiddenCount > 0 && <span className="family-mini-tag more">+{hiddenCount}</span>}
                </span>
              </div>
            );
          })}

          <div className="family-profile-card family-add-card tappable" role="button" tabIndex={0}
            onClick={() => app.go("editProfile", { mode: "add" })}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); app.go("editProfile", { mode: "add" }); } }}>
            <span className="family-add-icon"><Icon name="Plus" size={24} color="var(--accent)" stroke={2.5} /></span>
            <span className="family-add-title">Ajouter une personne</span>
            <span className="family-add-sub">Créer un profil</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- PROFILE ----------------
function ProfileScreen() {
  const app = window.useApp();
  const active = app.activeProfile();
  const dark = useDarkMode();
  const preferenceItems = Object.values(window.SS.PREFERENCES || {}).flat();
  const preferenceLabel = (id) => preferenceItems.find((item) => item.id === id)?.label || id;
  const profileAllergenIcons = {
    gluten: "WheatOff",
    lait: "MilkOff",
    arachide: "Nut",
    noix: "TreeDeciduous",
    oeuf: "Egg",
    poisson: "Fish",
    crustaces: "Waves",
    soja: "Leaf",
    sesame: "Flower2",
    moutarde: "Zap",
    celeri: "Sprout",
    lupin: "Sprout",
    mollusques: "Shell",
    sulfites: "FlaskConical",
  };
  const profilePrefIcons = {
    Halal: "BadgeCheck",
    Kosher: "BadgeCheck",
    Vegan: "Sprout",
    "Végétarien": "Leaf",
    "Pescétarien": "Fish",
    "Sans porc": "Ban",
    "Sans alcool": "WineOff",
    "Sans gluten": "WheatOff",
    "Sans lactose": "MilkOff",
    "Faible sucre": "CandyOff",
    "Faible sel": "Droplet",
    "Sans huile de palme": "TreePalm",
    "Sans OGM": "DnaOff",
    "Sans additifs": "FlaskConical",
    "Sans colorants": "Pipette",
    Bio: "Leaf",
    "Sans boissons gazeuses": "CupSoda",
    "Sans caféine": "Coffee",
  };
  const profilePrefColors = {
    Halal: "green",
    Kosher: "blue",
    Vegan: "green",
    "Végétarien": "green",
    "Pescétarien": "sky",
    "Sans porc": "rose",
    "Sans alcool": "purple",
    "Sans gluten": "amber",
    "Sans lactose": "blue",
    "Faible sucre": "rose",
    "Faible sel": "sky",
    "Sans huile de palme": "amber",
    "Sans OGM": "purple",
    "Sans additifs": "purple",
    "Sans colorants": "orange",
    Bio: "green",
    "Sans boissons gazeuses": "rose",
    "Sans caféine": "amber",
  };
  const profileChoiceTiles = [
    ...(active.allergies || []).map((id) => {
      const meta = window.SS.allergenById?.(id);
      return {
        id: `allergy-${id}`,
        kind: "allergen",
        label: meta?.label || id,
        icon: profileAllergenIcons[id] || "ShieldAlert",
        color: meta?.color || "red",
      };
    }),
    ...(active.avoidList || []).map((id) => {
      const meta = window.SS.ingredientById?.(id);
      return {
        id: `avoid-${id}`,
        kind: "ingredient",
        label: meta?.name || id,
        icon: meta?.icon || "CircleOff",
        color: meta?.color || "amber",
      };
    }),
    ...(active.prefs || active.preferences || []).map((id) => {
      const label = preferenceLabel(id);
      const pref = preferenceItems.find((item) => item.id === id || item.label === label);
      return {
        id: `pref-${id}`,
        kind: "preference",
        label,
        icon: profilePrefIcons[label] || pref?.icon || "Leaf",
        color: profilePrefColors[label] || pref?.color || "green",
        blocked: /^Sans /.test(label),
        low: /^Faible /.test(label),
      };
    }),
  ].filter((item) => item.label).slice(0, 6);
  const profileChoiceTotal = (active.allergies || []).length
    + (active.avoidList || []).length
    + (active.prefs || active.preferences || []).length;
  const profileHeroMetrics = [];
  const heroFamilyProfiles = app.profiles.filter((p) => p.id !== active.id).slice(0, 5);
  const sections = [
    { title: "COMPTE", rows: [
      { id: "personalInfo", icon: "User", color: "blue", label: "Mon profil", sub: "Nom, date de naissance" },
      { id: "security", icon: "Lock", color: "green", label: "Sécurité du compte", sub: "Mot de passe, confidentialité" },
    ]},
    { title: "SANTÉ & FAMILLE", rows: [
      { id: "allergies", icon: "ShieldAlert", color: "red", label: "Allergies & ingrédients", sub: "Allergènes à détecter" },
      { id: "preferences", icon: "Leaf", color: "green", label: "Préférences alimentaires", sub: "Régimes, restrictions" },
      { id: "family", icon: "Users", color: "sky", label: "Profils famille", sub: "Gérer les membres", tab: true },
      { id: "objectives", icon: "Target", color: "purple", label: "Objectifs santé", sub: "Vos priorités" },
    ]},
    { title: "APPLICATION", rows: [
      { id: "appearance", icon: app.dark ? "Moon" : "Sun", color: "orange", label: "Apparence", sub: app.dark ? "Mode sombre activé" : "Mode clair activé", action: "toggleDark" },
      { id: "notifications", icon: "Bell", color: "amber", label: "Notifications & alertes", sub: "Push, rappels" },
      { id: "history", icon: "History", color: "blue", label: "Historique", sub: "Vos scans" },
      { id: "favorites", icon: "Heart", color: "rose", label: "Favoris", sub: "Produits sauvegardés" },
      { id: "scanner", icon: "Camera", color: "slate", label: "Scanner & permissions", sub: "Caméra, galerie", tab: true },
    ]},
    { title: "DONNÉES & ABONNEMENT", rows: [
      { id: "sources", icon: "ShieldCheck", color: "purple", label: "Données & confidentialité", sub: "RGPD, export" },
      { id: "premium", icon: "Gem", color: "orange", label: "Premium", sub: "Débloquer les options" },
      { id: "language", icon: "Globe", color: "sky", label: "Langue & région", sub: "Français · France" },
    ]},
    { title: "SUPPORT", rows: [
      { id: "help", icon: "HelpCircle", color: "blue", label: "Aide & contact", sub: "FAQ, nous écrire" },
      { id: "logout", icon: "LogOut", color: "red", label: "Déconnexion", sub: "" },
    ]},
  ];
  const cardRef = useRef(null);
  return (
    <div className="scroll page-enter app-content" data-page="profile">

      {/* Hero Paramètres : zone sélectionnée uniquement */}
      <div ref={cardRef} className="settings-profile-hero">
        <div className="settings-profile-hero-sheen" aria-hidden="true" />

        <div className="settings-profile-title-row">
          <div>
            <h1>Paramètres</h1>
            <p>Profil actif et préférences de scan</p>
          </div>
          <span className="settings-profile-active-pill">
            <Icon name="ShieldCheck" size={14} color="#fff" stroke={2.5} />
            Actif
          </span>
        </div>

        <div className="settings-profile-id-card">
          <div className="settings-profile-avatar-ring">
            <Avatar3D profile={active} size={68} />
          </div>
          <div className="settings-profile-main">
            <strong>{active.name || app.userName || "Alex"}</strong>
            <span>{active.role}{active.age ? " · " + active.age + " ans" : ""}</span>
            <div className="settings-profile-mini-row">
              <span>{app.profiles.length} profil{app.profiles.length > 1 ? "s" : ""}</span>
              <span>{app.history.length} scan{app.history.length > 1 ? "s" : ""}</span>
            </div>
          </div>
          {heroFamilyProfiles.length > 0 && (
            <div className="settings-profile-family-stack">
              {heroFamilyProfiles.slice(0, 2).map((p) => (
                <button key={p.id} className="btn tappable" onClick={() => app.setActiveProfile(p.id)} aria-label={`Activer ${p.name}`}>
                  <Avatar3D profile={p} size={38} />
                </button>
              ))}
              <button className="btn tappable settings-profile-family-add" onClick={() => app.go("family", { tab: true })} aria-label="Ajouter un profil">
                <Icon name="Plus" size={18} color="var(--accent)" stroke={2.8} />
              </button>
            </div>
          )}
        </div>

        {profileHeroMetrics.length > 0 && (
          <div className="settings-profile-metrics" aria-label="Résumé santé du profil">
            {profileHeroMetrics.map((metric) => {
              const colorCfg = window.SS.COLORS[metric.color] || window.SS.COLORS.amber;
              return (
                <button
                  key={metric.id}
                  type="button"
                  className="settings-profile-metric"
                  onClick={() => app.go(metric.go)}
                  style={{ "--metric-bg": colorCfg.pastel, "--metric-color": colorCfg.ink }}
                >
                  <Icon name={metric.icon} size={16} color={colorCfg.ink} stroke={2.35} />
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="profile-hero-choices settings-profile-choices">
          <div className="profile-hero-choices-head">
            <Icon name="Sparkles" size={13} color="currentColor" stroke={2.4} />
            <span>Choix sélectionnés</span>
          </div>
          {profileChoiceTiles.length > 0 ? (
            <div className="profile-hero-choice-cloud">
              {profileChoiceTiles.map((choice) => {
                const colorCfg = window.SS.COLORS[choice.color] || window.SS.COLORS.amber;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    className={`profile-hero-choice-tile profile-hero-choice-${choice.kind}`}
                    aria-label={choice.label}
                    onClick={() => choice.kind === "preference" ? app.go("preferences") : app.go("allergies")}
                    style={{
                      "--food-tone": colorCfg.pastel,
                      "--food-icon": colorCfg.ink,
                    }}
                  >
                    <span className="profile-hero-choice-visual" aria-hidden="true">
                      <Icon name={choice.icon} size={16} color={colorCfg.ink} stroke={2.35} />
                    </span>
                    <span className="profile-hero-choice-label">{choice.label}</span>
                  </button>
                );
              })}
              {profileChoiceTotal > profileChoiceTiles.length && (
                <button type="button" className="profile-hero-choice-more" onClick={() => app.go("allergies")}>
                  +{profileChoiceTotal - profileChoiceTiles.length}
                </button>
              )}
            </div>
          ) : (
            <button type="button" className="profile-hero-choice-empty" onClick={() => app.go("allergies")}>
              Ajouter des allergies ou préférences
            </button>
          )}
        </div>
      </div>

      {/* reste de la page */}
      <div style={{ padding: "20px 18px 32px", display: "flex", flexDirection: "column", gap: 16 }}>

        {sections.map((sec) => (
          <div key={sec.title}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "var(--ink3)", letterSpacing: ".06em", margin: "0 6px 9px" }}>{sec.title}</div>
            <div className="card" style={{ overflow: "hidden" }}>
              {sec.rows.map((r, i) => (
                <div key={r.id + i}>
                  <div className="row-link settings-menu-row" onClick={() => r.action === "toggleDark" ? app.toggleDark() : app.go(r.id, r.tab ? { tab: true } : undefined)}>
                    <PastelIcon icon={r.icon} color={r.color} size={46} iconSize={23} radius={14} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 700, color: r.id === "logout" ? "var(--red)" : "var(--ink)" }}>{r.label}</div>
                      {r.sub && <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 1 }}>{r.sub}</div>}
                    </div>
                    {r.action === "toggleDark"
                      ? <span className={`settings-theme-toggle ${app.dark ? "on" : ""}`} aria-hidden="true"><span /></span>
                      : <span className="settings-menu-chev" aria-hidden="true"><Icon name="ChevronRight" size={17} color="var(--ink3)" stroke={2.4} /></span>}
                  </div>
                  {i < sec.rows.length - 1 && <div style={{ height: 1, background: "var(--border-soft)", margin: "0 14px 0 73px" }} />}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{ height: 8 }} />
      </div>

      <style>{`
        /* Liste Paramètres — améliorations scopées (aucun impact hors [data-page="profile"]) */
        .app [data-page="profile"] .settings-menu-row { padding:15px 14px !important; }
        .app [data-page="profile"] .settings-menu-row .pastel {
          box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 3px 8px rgba(40,25,15,.07) !important;
        }
        .app [data-page="profile"] .settings-menu-chev {
          flex:none; width:28px; height:28px; border-radius:9px;
          display:flex; align-items:center; justify-content:center;
          background: var(--border-soft);
          transition: background .16s ease, transform .16s ease;
        }
        .dark .app [data-page="profile"] .settings-menu-chev { background: rgba(255,255,255,.06); }
        .app [data-page="profile"] .settings-menu-row:active .settings-menu-chev {
          background: color-mix(in srgb, var(--accent) 16%, transparent);
          transform: translateX(3px);
        }
        .app [data-page="profile"] .settings-menu-row:active .settings-menu-chev svg { stroke: var(--accent) !important; }
      `}</style>
    </div>
  );
}

// ── helpers ──────────────────────────────────────────────

// ── FamilyAvatarStrip ────────────────────────────────────
function FamilyAvatarStrip({ app, toast, variant = "default" }) {
  const [tipped, setTipped] = useState(null);
  const active = app.activeProfile();
  const isHero = variant === "hero";
  const avatarSize = isHero ? 50 : 50;
  const avatarOverlap = isHero ? -14 : -14;
  const plusSize = isHero ? 46 : 50;

  // Tap once → tooltip; tap again on same → activate profile
  const handleAvatarTap = (p, i) => {
    if (tipped === p.id) {
      app.setActiveProfile(p.id);
      toast({ type: "success", title: `Profil actif : ${p.name}` });
      setTipped(null);
    } else {
      setTipped(p.id);
      setTimeout(() => setTipped(t => t === p.id ? null : t), 2000);
    }
  };

  return (
    <div className={`card home-family-card${isHero ? " home-family-card-hero" : ""}`} style={{ padding: isHero ? 12 : 16 }}>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: isHero ? 10 : 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: isHero ? 12 : 9 }}>
          {!isHero && <PastelIcon icon="Users" color="orange" size={30} iconSize={16} radius={15} />}
          <span style={{ fontSize: isHero ? 16.5 : 15, fontWeight: 850, color: "var(--ink)", letterSpacing: isHero ? "-.03em" : undefined }}>Ma Famille</span>
          {!isHero && (
            <span style={{ fontSize: 11, fontWeight: 850, background: "var(--accent)", color: "#fff", borderRadius: 99, padding: "2px 8px", lineHeight: 1.5, textAlign: "center" }}>
              {app.profiles.length}
            </span>
          )}
        </div>
        <button onClick={() => app.go("family", { tab: true })}
          style={{ fontSize: isHero ? 14 : 12.5, fontWeight: 800, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", padding: "4px 6px" }}>
          Gérer →
        </button>
      </div>

      {/* Body: avatar switcher (left) + active profile info (right) */}
      <div style={{ display: "flex", alignItems: "center", gap: isHero ? 18 : 14 }}>
        <div style={{ display: "flex", alignItems: "center", flex: "none" }}>
          {app.profiles.map((p, i) => {
            const isActive = p.id === app.activeProfileId;
            const isTipped = tipped === p.id;
            const clr = window.SS.COLORS[p.avatarColor] || window.SS.COLORS.orange;
            return (
              <div key={p.id} style={{ position: "relative", marginLeft: i === 0 ? 0 : avatarOverlap, zIndex: isActive ? 50 : (app.profiles.length - i) }}>
                {isTipped && (
                  <div style={{ position: "absolute", bottom: "calc(100% + 9px)", left: "50%", transform: "translateX(-50%)",
                    background: "#1c2230", color: "#fff", borderRadius: 10, padding: "5px 11px",
                    fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", zIndex: 99, pointerEvents: "none" }}>
                    {p.name}
                    <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #1c2230" }} />
                  </div>
                )}
                <button onClick={() => handleAvatarTap(p, i)}
                  style={{ display: "block", border: "none", cursor: "pointer", background: "none", padding: 0,
                    transform: isActive ? "scale(1.08) translateY(-2px)" : "scale(1)",
                    transition: "transform .22s cubic-bezier(.34,1.56,.64,1)" }}>
                  <div style={{ borderRadius: "50%", overflow: "hidden",
                    boxShadow: isActive ? `0 0 0 3px var(--card), 0 0 0 5px ${clr.ink}` : "0 0 0 3px var(--card)",
                    transition: "box-shadow .22s ease" }}>
                    <Avatar3D profile={p} size={avatarSize} />
                  </div>
                  {isActive && <div style={{ position: "absolute", bottom: isHero ? 2 : 1, right: isHero ? 2 : 1, width: isHero ? 18 : 14, height: isHero ? 18 : 14, borderRadius: "50%", background: "var(--accent)", border: isHero ? "3px solid var(--card)" : "2.5px solid var(--card)" }} />}
                </button>
              </div>
            );
          })}
          <div style={{ marginLeft: avatarOverlap, zIndex: 0 }}>
            <button onClick={() => app.go("family", { tab: true })}
              style={{ width: plusSize, height: plusSize, borderRadius: "50%", background: "var(--bg)", border: "none",
                boxShadow: "0 0 0 3px var(--card), 0 0 0 5px var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon name="Plus" size={isHero ? 27 : 20} color="var(--ink2)" stroke={2.2} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: isHero ? 16.5 : 14.5, fontWeight: 850, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: isHero ? "-.03em" : undefined, lineHeight: 1.15 }}>{active.name}</div>
          {(!isHero || active.allergies.length > 0) && (
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 4, flexWrap: "wrap" }}>
              {!isHero && (
                <span style={{ flex: "none", fontSize: 10.5, fontWeight: 850, background: "var(--accent-pastel)", color: "var(--accent)", borderRadius: 999, padding: "2px 8px", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--accent)" }} /> Actif
                </span>
              )}
              {!isHero && (
                <span style={{ fontSize: 12, color: "var(--ink2)", fontWeight: 650 }}>{active.role}{active.age ? " · " + active.age + " ans" : ""}</span>
              )}
              {active.allergies.length > 0 && (
                <span style={{ fontSize: 10.5, fontWeight: 700, background: "rgba(239,68,68,.13)", color: "var(--red)", borderRadius: 999, padding: "2px 8px" }}>
                  {active.allergies.length} allergie{active.allergies.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { HomeScreen, ScannerScreen, AlertsScreen, FamilyScreen, ProfileScreen, AlertCard, AlertCardFull, CompactAlertCard, Disclaimer, FamilyAvatarStrip });
