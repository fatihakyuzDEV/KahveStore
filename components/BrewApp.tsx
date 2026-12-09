"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import gsap from "gsap";
import { beanURI, cupSVG, money, productVisual, type CupTheme } from "@/lib/visuals";
import { SIZES } from "@/lib/sizes";
import type { CartLine, ProductDTO } from "@/lib/types";

const CAT_LABEL: Record<string, string> = { hot: "Sıcak", cold: "Soğuk" };
const CART_KEY = "brewcoffee-cart-v2";

type View = "home" | "shop";

function loadCart(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function BrewApp() {
  const { data: session, status, update } = useSession();
  const [view, setView] = useState<View>("home");
  const [filter, setFilter] = useState("all");
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [featured, setFeatured] = useState<ProductDTO[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [sel, setSel] = useState(0);
  const [openSizeSlug, setOpenSizeSlug] = useState<string | null>(null);
  const [detail, setDetail] = useState<ProductDTO | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authMsg, setAuthMsg] = useState("");
  const [authOk, setAuthOk] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [dim, setDim] = useState(false);
  const [theme, setTheme] = useState<CupTheme | null>(null);
  const [switching, setSwitching] = useState(false);

  const cupRef = useRef<HTMLDivElement>(null);
  const berriesFG = useRef<HTMLDivElement>(null);
  const berriesBG = useRef<HTMLDivElement>(null);
  const leavesBG = useRef<HTMLDivElement>(null);
  const homeActive = useRef(true);
  const switchSpin = useRef(0);
  const isSwitching = useRef(false);
  const berryData = useRef<
    { el: HTMLImageElement; rx: number; ry: number; angle: number; baseX: number; baseY: number }[]
  >([]);
  const mouse = useRef({ x: 0, y: 0, px: -999, py: -999 });
  const cur = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setCart(loadCart());
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.products || []).map((p: ProductDTO & { theme: unknown }) => ({
          ...p,
          theme: p.theme as CupTheme,
        }));
        setProducts(list);
        const fav = list.filter((p: ProductDTO) => p.featured);
        setFeatured(fav);
        if (fav[0]?.theme) {
          setTheme(fav[0].theme);
          applyCssTheme(fav[0].theme);
        }
      })
      .catch(console.error);
  }, []);

  const applyCssTheme = (t: CupTheme) => {
    const root = document.documentElement;
    const body = document.body;
    if (t.inner) {
      root.style.setProperty("--bg-inner", t.inner);
      body.style.setProperty("--bg-inner", t.inner);
    }
    if (t.mid) {
      root.style.setProperty("--bg-mid", t.mid);
      body.style.setProperty("--bg-mid", t.mid);
    }
    if (t.outer) {
      root.style.setProperty("--bg-outer", t.outer);
      body.style.setProperty("--bg-outer", t.outer);
    }
  };

  const switchType = useCallback((t: CupTheme) => {
    if (isSwitching.current) return;
    isSwitching.current = true;
    setSwitching(true);
    setTheme(t);
    gsap.to([document.documentElement, document.body], {
      "--bg-inner": t.inner,
      "--bg-mid": t.mid,
      "--bg-outer": t.outer,
      duration: 1.5,
      ease: "power2.inOut",
    } as gsap.TweenVars);

    const o = { val: 0, blur: 0 };
    const cupEl = cupRef.current;
    gsap.to(o, {
      val: 360,
      blur: 15,
      duration: 0.6,
      ease: "power2.in",
      onUpdate: () => {
        switchSpin.current = o.val;
        if (cupEl) cupEl.style.filter = `blur(${o.blur}px)`;
      },
      onComplete: () => {
        setTheme({ ...t });
        gsap.to(o, {
          val: 720,
          blur: 0,
          duration: 1.5,
          ease: "back.out(0.7)",
          onUpdate: () => {
            switchSpin.current = o.val;
            if (cupEl) cupEl.style.filter = `blur(${o.blur}px)`;
          },
          onComplete: () => {
            switchSpin.current = 0;
            if (cupEl) cupEl.style.filter = "none";
            isSwitching.current = false;
            setSwitching(false);
          },
        });
      },
    });

    berryData.current.forEach((berry) => {
      const cx = window.innerWidth / 2 - berry.el.offsetLeft - berry.el.offsetWidth / 2;
      const cy = window.innerHeight / 2 - berry.el.offsetTop - berry.el.offsetHeight / 2;
      const nx = (Math.random() - 0.5) * 200;
      const ny = (Math.random() - 0.5) * 200;
      const a = berry.angle;
      gsap.set(berry.el, { rotation: a, x: berry.baseX, y: berry.baseY });
      gsap
        .timeline()
        .to(berry.el, {
          x: cx,
          y: cy,
          rotation: a + 45,
          scale: 0.1,
          opacity: 0,
          duration: 0.5,
          ease: "power2.in",
          onComplete: () => {
            berry.el.src = beanURI(t.bean || "#2a160a");
          },
        })
        .to(berry.el, { duration: 0.3 })
        .to(berry.el, {
          x: nx,
          y: ny,
          rotation: a + 90,
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: "back.out(1.5)",
          onComplete: () => {
            berry.angle = a + 90;
            berry.baseX = nx;
            berry.baseY = ny;
            berry.rx = 0;
            berry.ry = 0;
          },
        });
    });
  }, []);

  useEffect(() => {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".berry"));
    const bean = theme?.bean || "#2a160a";
    berryData.current = imgs.map((el) => {
      el.src = beanURI(bean);
      return { el, rx: 0, ry: 0, angle: Math.random() * 360, baseX: 0, baseY: 0 };
    });
  }, [theme?.bean, view]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = e.clientY / window.innerHeight - 0.5;
      mouse.current.px = e.clientX;
      mouse.current.py = e.clientY;
    };
    window.addEventListener("mousemove", onMove);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!homeActive.current) return;
      const time = Date.now() * 0.001;
      cur.current.x += (mouse.current.x - cur.current.x) * 0.05;
      cur.current.y += (mouse.current.y - cur.current.y) * 0.05;
      if (cupRef.current) {
        cupRef.current.style.transform = `perspective(1200px) rotate(12deg) rotateY(${cur.current.x * 40 + switchSpin.current}deg) rotateX(${-cur.current.y * 20}deg)`;
      }
      if (berriesFG.current)
        berriesFG.current.style.transform = `translate(${cur.current.x * 60}px,${cur.current.y * 60}px)`;
      if (berriesBG.current)
        berriesBG.current.style.transform = `translate(${cur.current.x * -30}px,${cur.current.y * -30}px)`;
      if (leavesBG.current)
        leavesBG.current.style.transform = `translate(${cur.current.x * -15}px,${cur.current.y * -15}px)`;

      if (!isSwitching.current) {
        berryData.current.forEach((berry, i) => {
          const r = berry.el.getBoundingClientRect();
          const bx0 = r.left + r.width / 2;
          const by0 = r.top + r.height / 2;
          const dx = mouse.current.px - bx0;
          const dy = mouse.current.py - by0;
          const d = Math.sqrt(dx * dx + dy * dy);
          let trx = 0,
            try_ = 0,
            sm = 1;
          if (d < 400 && d > 0) {
            const f = (400 - d) / 400;
            trx = (dx / d) * f * -80;
            try_ = (dy / d) * f * -80;
            sm = 1 + f * 5;
          }
          berry.rx += (trx - berry.rx) * 0.1;
          berry.ry += (try_ - berry.ry) * 0.1;
          berry.angle += 0.2 * sm;
          const dur = [5, 7, 6, 8, 5.5, 6.5, 9, 11, 10][i % 9];
          const ph = (time + i * 0.7) * ((Math.PI * 2) / dur);
          berry.el.style.transform = `translate(${berry.rx + berry.baseX}px,${berry.ry + berry.baseY + Math.sin(ph) * 15}px) rotate(${berry.angle + Math.cos(ph) * 6}deg)`;
        });
      }
      document.querySelectorAll<HTMLElement>(".leaf").forEach((leaf, i) => {
        const dur = 10 + i * 2;
        const ph = (time + i * 1.2) * ((Math.PI * 2) / dur);
        leaf.style.transform = `translate(${Math.cos(ph * 0.5) * 15}px,${Math.sin(ph) * 20}px) rotate(${Math.sin(ph * 0.3) * 15}deg)`;
      });
    };
    animate();

    const bc = document.getElementById("bubbles-container");
    const bubbleTimer = window.setInterval(() => {
      if (!bc) return;
      const b = document.createElement("div");
      b.className = "bubble";
      const s = Math.random() * 20 + 10;
      b.style.width = b.style.height = s + "px";
      b.style.left = Math.random() * 100 + "%";
      b.style.bottom = "-50px";
      b.style.opacity = String(Math.random() * 0.4 + 0.2);
      const d = Math.random() * 6 + 4;
      b.style.animation = `floatUp ${d}s linear forwards`;
      bc.appendChild(b);
      setTimeout(() => b.remove(), d * 1000);
    }, 400);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      clearInterval(bubbleTimer);
    };
  }, []);

  useEffect(() => {
    homeActive.current = view === "home";
  }, [view]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartSum = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);

  const filtered = useMemo(
    () => products.filter((p) => filter === "all" || p.category === filter),
    [products, filter]
  );

  const goView = (next: View, nextFilter?: string) => {
    if (nextFilter) setFilter(nextFilter);
    if (next === view && next === "shop") return;
    const from = document.getElementById("view-" + view);
    const to = document.getElementById("view-" + next);
    if (!from || !to) {
      setView(next);
      return;
    }
    homeActive.current = false;
    gsap
      .timeline({
        onComplete: () => {
          setView(next);
          homeActive.current = next === "home";
        },
      })
      .to(from, {
        opacity: 0,
        y: 30,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => {
          from.classList.remove("active");
          gsap.set(from, { clearProps: "opacity,y" });
          to.classList.add("active");
          gsap.set(to, { opacity: 0, y: 40 });
        },
      })
      .to(to, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" });
  };

  const addToCart = (p: ProductDTO, qty: number, sizeId: string, fromEl?: HTMLElement | null) => {
    const size = SIZES.find((s) => s.id === sizeId) || SIZES[1];
    const key = `${p.id}-${size.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: p.id,
          name: `${p.name} · ${size.label}`,
          price: p.price + size.extra,
          qty,
          size: size.id,
          sizeLabel: size.label,
          visual: p.visual,
          theme: p.theme,
        },
      ];
    });
    if (fromEl) flyToCart(fromEl, p);
  };

  const flyToCart = (fromEl: HTMLElement, p: ProductDTO) => {
    const cartBtn = document.getElementById("cart-btn");
    if (!cartBtn) return;
    const a = fromEl.getBoundingClientRect();
    const b = cartBtn.getBoundingClientRect();
    const clone = document.createElement("div");
    clone.className = "fly-clone";
    clone.innerHTML = productVisual(p.visual, p.theme);
    clone.style.left = a.left + a.width / 2 - 24 + "px";
    clone.style.top = a.top + a.height / 2 - 24 + "px";
    document.body.appendChild(clone);
    gsap.to(clone, {
      left: b.left + b.width / 2 - 24,
      top: b.top + b.height / 2 - 24,
      scale: 0.35,
      opacity: 0.2,
      duration: 0.7,
      ease: "power2.in",
      onComplete: () => clone.remove(),
    });
  };

  const openAuth = (mode: "login" | "register" = "login") => {
    setAuthMode(mode);
    setAuthMsg("");
    setAuthOk(false);
    setAuthOpen(true);
    setDim(true);
    setUserMenuOpen(false);
  };

  const closeOverlays = () => {
    setDetail(null);
    setCartOpen(false);
    setAuthOpen(false);
    setCheckoutOpen(false);
    setDim(false);
    setUserMenuOpen(false);
  };

  async function onAuthSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim();
    const password = String(fd.get("password") || "");
    setAuthMsg("");
    setAuthOk(false);

    if (authMode === "register") {
      const name = String(fd.get("name") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthMsg(data.error || "Kayıt başarısız.");
        return;
      }
      const login = await signIn("credentials", { email, password, redirect: false });
      if (login?.error) {
        setAuthMsg("Kayıt oldu, giriş yapılamadı.");
        return;
      }
      await update();
      setAuthOk(true);
      setAuthMsg("Hoş geldin! Üyeliğin hazır.");
      setTimeout(() => {
        setAuthOpen(false);
        setDim(false);
      }, 600);
      return;
    }

    const login = await signIn("credentials", { email, password, redirect: false });
    if (login?.error) {
      setAuthMsg("E-posta veya şifre hatalı.");
      return;
    }
    await update();
    setAuthOk(true);
    setAuthMsg("Giriş başarılı.");
    setTimeout(() => {
      setAuthOpen(false);
      setDim(false);
    }, 500);
  }

  async function onCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCheckoutError("");
    if (!session?.user) {
      setCheckoutOpen(false);
      openAuth("login");
      setCheckoutError("Sipariş için giriş yapmalısın.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        address: fd.get("address"),
        items: cart.map((c) => ({ productId: c.productId, size: c.size, qty: c.qty })),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCheckoutError(data.error || "Sipariş başarısız.");
      if (res.status === 401) {
        setCheckoutOpen(false);
        openAuth("login");
      }
      return;
    }
    setCart([]);
    setCheckoutSuccess(true);
    for (let i = 0; i < 12; i++) {
      const img = document.createElement("img");
      img.src = beanURI(featured[i % Math.max(featured.length, 1)]?.theme.bean || "#2a160a");
      img.className = "fly-clone";
      const card = document.getElementById("checkout-card")?.getBoundingClientRect();
      if (!card) break;
      img.style.left = card.left + card.width / 2 + "px";
      img.style.top = card.top + card.height / 2 + "px";
      document.body.appendChild(img);
      gsap.to(img, {
        x: (Math.random() - 0.5) * 360,
        y: (Math.random() - 0.5) * 280 - 40,
        rotation: Math.random() * 360,
        opacity: 0,
        scale: 0.2,
        duration: 0.9 + Math.random() * 0.4,
        ease: "power2.out",
        onComplete: () => img.remove(),
      });
    }
  }

  const shopTitle = filter === "hot" ? "Sıcak" : filter === "cold" ? "Soğuk" : "Mağaza";
  const logged = status === "authenticated" && !!session?.user;

  return (
    <>
      <div id="bubbles-container" />
      <div className={`overlay-dim${dim ? " open" : ""}`} onClick={closeOverlays} />

      <header className="header">
        <button className="logo" type="button" onClick={() => goView("home")} aria-label="BrewCoffee ana sayfa">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM17 10h1.5a2.5 2.5 0 0 1 0 5H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 3c-1 1.5 1 2.5 0 4M12 3c-1 1.5 1 2.5 0 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>BrewCoffee</span>
        </button>
        <nav className="nav">
          <button className={`nav-item${view === "home" ? " active" : ""}`} type="button" onClick={() => goView("home")}>
            Ana Sayfa
          </button>
          <button className={`nav-item${view === "shop" && filter === "all" ? " active" : ""}`} type="button" onClick={() => goView("shop", "all")}>
            Mağaza
          </button>
          <button className={`nav-item${view === "shop" && filter === "hot" ? " active" : ""}`} type="button" onClick={() => goView("shop", "hot")}>
            Sıcak
          </button>
          <button className={`nav-item${view === "shop" && filter === "cold" ? " active" : ""}`} type="button" onClick={() => goView("shop", "cold")}>
            Soğuk
          </button>
        </nav>
        <div className="header-actions">
          <div style={{ position: "relative" }}>
            <button
              className={`user-btn${logged ? " logged" : ""}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (logged) setUserMenuOpen((v) => !v);
                else openAuth("login");
              }}
            >
              {logged ? (
                <>
                  <span className="user-avatar">{(session.user.name || "B")[0].toUpperCase()}</span>
                  <span>{(session.user.name || "Üye").split(" ")[0]}</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2" />
                    <path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <span>Giriş</span>
                </>
              )}
            </button>
            <div className={`user-menu${userMenuOpen ? " open" : ""}`}>
              <div className="user-menu-name">{session?.user?.name}</div>
              <div className="user-menu-mail">{session?.user?.email}</div>
              <button
                type="button"
                onClick={async () => {
                  await signOut({ redirect: false });
                  setUserMenuOpen(false);
                }}
              >
                Çıkış Yap
              </button>
            </div>
          </div>
          <button
            className="cart-btn"
            id="cart-btn"
            type="button"
            onClick={() => {
              setCartOpen(true);
              setDim(true);
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 6h15l-1.5 9h-12z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M6 6L5 3H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="9" cy="20" r="1.5" fill="currentColor" />
              <circle cx="17" cy="20" r="1.5" fill="currentColor" />
            </svg>
            Sepet
            <span className={`cart-badge${cartCount > 0 ? " show" : ""}`}>{cartCount}</span>
          </button>
        </div>
      </header>

      <section className={`view${view === "home" ? " active" : ""}`} id="view-home" style={view === "home" ? undefined : {}}>
        <div className="hero-content">
          <div className="leaves-container" ref={leavesBG}>
            {[1, 2, 3, 4].map((n) => (
              <svg key={n} className={`leaf l${n}`} viewBox="0 0 64 64">
                <path d="M8 56C8 26 28 6 58 6c0 30-20 50-50 50z" fill="#2f7d4f" />
                <path d="M8 56L50 14M24 42l0-12M32 34l0-12M18 48l-8-2" stroke="#9be3b0" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            ))}
          </div>
          <div className="hero-left">
            <h1 className="main-title">
              Taze
              <br />
              Kavrum
            </h1>
            <p className="description">
              Çekirdeğin en saf halini keşfedin.
              <br />
              Her yudumda taze kavrulmuş aroma —
              <br />
              hepsi tek bir fincanda.
            </p>
            <button className="primary-btn" type="button" onClick={() => goView("shop", "all")}>
              Sipariş Ver<span className="plus-icon">+</span>
            </button>
            <div className="award-badge">
              <div className="award-icon">↓</div>
              <div className="award-text">
                <span className="award-title">TASARIM ÖDÜLLERİ</span>
                <span className="award-subtitle">PREMİUM KAHVE 2026</span>
              </div>
            </div>
          </div>
          <div className="berries-container-bg" ref={berriesBG}>
            <img className="berry b7" alt="" />
            <img className="berry b8" alt="" />
            <img className="berry b9" alt="" />
          </div>
          <div className="hero-center">
            <div id="cup" ref={cupRef} dangerouslySetInnerHTML={{ __html: theme ? cupSVG(theme) : "" }} />
          </div>
          <div className="berries-container" ref={berriesFG}>
            <img className="berry b1" alt="" />
            <img className="berry b2" alt="" />
            <img className="berry b3" alt="" />
            <img className="berry b4" alt="" />
            <img className="berry b5" alt="" />
            <img className="berry b6" alt="" />
          </div>
          <div className="hero-right">
            <div className="fav-panel">
              <div className="fav-label">En çok tercih</div>
              <div className="fav-list">
                {featured.map((p, i) => (
                  <div className="fav-item" key={p.id}>
                    <div
                      className={`fav-card${i === sel ? " active" : ""}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSel(i);
                        if (p.theme) switchType(p.theme);
                      }}
                    >
                      <div className="fav-visual" dangerouslySetInnerHTML={{ __html: productVisual(p.visual, p.theme) }} />
                      <div className="fav-meta">
                        <span className="fav-name">{p.name}</span>
                        <span className="fav-price">{money(p.price)}</span>
                      </div>
                      <button
                        className="fav-add"
                        type="button"
                        aria-label={`${p.name} boy seç`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSel(i);
                          if (p.theme) switchType(p.theme);
                          setOpenSizeSlug((s) => (s === p.slug ? null : p.slug));
                        }}
                      >
                        +
                      </button>
                    </div>
                    <div className={`fav-size${openSizeSlug === p.slug ? " open" : ""}`}>
                      {SIZES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const visual = (e.currentTarget.closest(".fav-item") as HTMLElement)?.querySelector(".fav-visual") as HTMLElement;
                            addToCart(p, 1, s.id, visual);
                            setOpenSizeSlug(null);
                          }}
                        >
                          {s.label}
                          <span>{money(p.price + s.extra)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <h2 className="side-title">
              Tam
              <br />
              Kıvamında
            </h2>
          </div>
        </div>
      </section>

      <section className={`view${view === "shop" ? " active" : ""}`} id="view-shop">
        <div className="view-scroll">
          <div className="shop-head">
            <div>
              <h1 className="shop-title">{shopTitle}</h1>
              <p className="shop-sub">Sıcak ve soğuk kahve türleri — taze kavrum, BrewCoffee kıvamı.</p>
            </div>
            <div className="filters">
              {["all", "hot", "cold"].map((f) => (
                <button key={f} className={`filter-btn${filter === f ? " active" : ""}`} type="button" onClick={() => setFilter(f)}>
                  {f === "all" ? "Tümü" : CAT_LABEL[f]}
                </button>
              ))}
            </div>
          </div>
          <div className="product-grid">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="shop-card"
                onClick={() => {
                  setDetail(p);
                  setDetailQty(1);
                  setDim(true);
                  if (p.theme?.inner) applyCssTheme(p.theme);
                }}
              >
                <div className="shop-card-visual" dangerouslySetInnerHTML={{ __html: productVisual(p.visual, p.theme) }} />
                <div className="shop-card-meta">
                  <div className="shop-card-cat">
                    {CAT_LABEL[p.category]} · {p.type}
                  </div>
                  <div className="shop-card-name">{p.name}</div>
                  <div className="shop-card-row">
                    <span className="shop-card-price">{money(p.price)}</span>
                    <button
                      className="shop-add"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(p, 1, "M", e.currentTarget.closest(".shop-card")?.querySelector(".shop-card-visual") as HTMLElement);
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <aside className={`detail-panel${detail ? " open" : ""}`}>
        <button className="panel-close" type="button" onClick={() => { setDetail(null); if (!cartOpen && !authOpen && !checkoutOpen) setDim(false); }}>
          ×
        </button>
        {detail && (
          <>
            <div className="detail-visual" dangerouslySetInnerHTML={{ __html: productVisual(detail.visual, detail.theme) }} />
            <div className="detail-cat">
              {CAT_LABEL[detail.category]} · {detail.type}
            </div>
            <h2 className="detail-name">{detail.name}</h2>
            <p className="detail-desc">{detail.description}</p>
            <div className="detail-price">{money(detail.price)}</div>
            <div className="qty-row">
              <button className="qty-btn" type="button" onClick={() => setDetailQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span className="qty-val">{detailQty}</span>
              <button className="qty-btn" type="button" onClick={() => setDetailQty((q) => q + 1)}>
                +
              </button>
            </div>
            <div className="fav-size open" style={{ marginTop: 0 }}>
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    addToCart(detail, detailQty, s.id, document.querySelector(".detail-visual") as HTMLElement);
                    setDetail(null);
                    setCartOpen(true);
                  }}
                >
                  {s.label}
                  <span>{money(detail.price + s.extra)}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </aside>

      <aside className={`cart-drawer${cartOpen ? " open" : ""}`}>
        <div className="cart-head">
          <h2>Sepet</h2>
          <button className="panel-close" type="button" onClick={() => { setCartOpen(false); if (!detail && !authOpen && !checkoutOpen) setDim(false); }}>
            ×
          </button>
        </div>
        <div className="cart-items">
          {!cart.length ? (
            <div className="cart-empty">
              Sepetin boş.
              <br />
              Mağazadan bir şeyler ekle.
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-line" key={item.key}>
                <div className="cart-line-visual" dangerouslySetInnerHTML={{ __html: productVisual(item.visual, item.theme) }} />
                <div className="cart-line-info">
                  <div className="cart-line-name">{item.name}</div>
                  <div className="cart-line-price">{money(item.price)}</div>
                </div>
                <div className="cart-line-actions">
                  <button type="button" onClick={() => setCart((c) => c.map((x) => (x.key === item.key ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))}>
                    −
                  </button>
                  <span>{item.qty}</span>
                  <button type="button" onClick={() => setCart((c) => c.map((x) => (x.key === item.key ? { ...x, qty: x.qty + 1 } : x)))}>
                    +
                  </button>
                  <button type="button" aria-label="Sil" onClick={() => setCart((c) => c.filter((x) => x.key !== item.key))}>
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="cart-foot">
          <div className="cart-total">
            <span>Toplam</span>
            <span>{money(cartSum)}</span>
          </div>
          <button
            className="checkout-btn"
            type="button"
            disabled={!cart.length}
            onClick={() => {
              if (!logged) {
                setCartOpen(false);
                openAuth("login");
                return;
              }
              setCartOpen(false);
              setCheckoutSuccess(false);
              setCheckoutError("");
              setCheckoutOpen(true);
              setDim(true);
            }}
          >
            Ödemeye Geç
          </button>
        </div>
      </aside>

      <div className={`auth-overlay${authOpen ? " open" : ""}`}>
        <div className="auth-card" id="auth-card">
          <button className="auth-close" type="button" onClick={() => { setAuthOpen(false); if (!cartOpen && !detail && !checkoutOpen) setDim(false); }}>
            ×
          </button>
          <h2>{authMode === "login" ? "Giriş" : "Üye Ol"}</h2>
          <p className="auth-lead">
            {authMode === "login"
              ? "BrewCoffee üyeliğinle siparişlerin seni beklesin."
              : "Hemen üye ol, sıcak ve soğuk kahvelere özel erişim."}
          </p>
          <div className="auth-tabs">
            <button className={`auth-tab${authMode === "login" ? " active" : ""}`} type="button" onClick={() => setAuthMode("login")}>
              Giriş Yap
            </button>
            <button className={`auth-tab${authMode === "register" ? " active" : ""}`} type="button" onClick={() => setAuthMode("register")}>
              Üye Ol
            </button>
          </div>
          <form className={`form-grid${authMode === "register" ? " is-register" : ""}`} id="auth-form" onSubmit={onAuthSubmit}>
            <label className="auth-only-register">
              Ad Soyad
              <input name="name" placeholder="Adınız" autoComplete="name" required={authMode === "register"} />
            </label>
            <label>
              E-posta
              <input name="email" type="email" required placeholder="ornek@mail.com" autoComplete="email" />
            </label>
            <label className="auth-only-register">
              Telefon
              <input name="phone" type="tel" placeholder="05xx xxx xx xx" autoComplete="tel" required={authMode === "register"} />
            </label>
            <label>
              Şifre
              <input name="password" type="password" required placeholder="••••••••" minLength={4} autoComplete={authMode === "login" ? "current-password" : "new-password"} />
            </label>
            <div className={`auth-msg${authOk ? " ok" : ""}`}>{authMsg}</div>
            <div className="form-actions">
              <button type="button" className="btn-ghost" onClick={() => { setAuthOpen(false); setDim(false); }}>
                Vazgeç
              </button>
              <button type="submit" className="btn-accent">
                {authMode === "login" ? "Giriş Yap" : "Kayıt Ol"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className={`checkout-overlay${checkoutOpen ? " open" : ""}`}>
        <div className="checkout-card" id="checkout-card">
          {!checkoutSuccess ? (
            <div className="checkout-form">
              <h2>Ödeme</h2>
              <p>Siparişini tamamla — taze kavrum kapına gelsin.</p>
              <form className="form-grid" onSubmit={onCheckout}>
                <label>
                  Ad Soyad
                  <input name="name" required defaultValue={session?.user?.name || ""} placeholder="Adınız" />
                </label>
                <label>
                  E-posta
                  <input name="email" type="email" required defaultValue={session?.user?.email || ""} placeholder="ornek@mail.com" />
                </label>
                <label>
                  Telefon
                  <input name="phone" required defaultValue={session?.user?.phone || ""} placeholder="05xx xxx xx xx" />
                </label>
                <label>
                  Adres
                  <textarea name="address" rows={3} required placeholder="Teslimat adresi" />
                </label>
                {checkoutError && <div className="auth-msg">{checkoutError}</div>}
                <div className="form-actions">
                  <button type="button" className="btn-ghost" onClick={() => { setCheckoutOpen(false); setDim(false); }}>
                    Vazgeç
                  </button>
                  <button type="submit" className="btn-accent">
                    Siparişi Onayla
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="success-state show">
              <div className="success-icon">✓</div>
              <h2>Sipariş alındı</h2>
              <p>BrewCoffee mutfağı hazırlanıyor. Afiyet olsun.</p>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn-accent"
                  style={{ width: "100%" }}
                  onClick={() => {
                    setCheckoutOpen(false);
                    setDim(false);
                    goView("home");
                  }}
                >
                  Ana Sayfaya Dön
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {switching ? null : null}
    </>
  );
}
