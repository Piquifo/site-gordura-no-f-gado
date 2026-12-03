/* Manual do Fígado Magro: entradas ao rolar, títulos palavra por palavra, carrossel infinito,
   paralaxe, barra de progresso, total que conta e barra fixa no celular. */
(() => {
  const d = document;
  d.documentElement.classList.add("js");

  // títulos: cada palavra sobe de dentro de uma máscara
  let i = 0;
  const quebrar = no => [...no.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = d.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return f.appendChild(d.createTextNode(" "));
        const a = d.createElement("span"), b = d.createElement("span");
        a.className = "pal";
        b.textContent = p;
        b.style.setProperty("--i", i++);
        a.appendChild(b);
        f.appendChild(a);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) {
      quebrar(n);
    }
  });

  d.querySelectorAll(".titulo").forEach(t => {
    i = 0;
    t.setAttribute("aria-label", t.textContent.replace(/\s+/g, " ").trim());
    quebrar(t);
  });

  // entradas ao rolar, escalonadas dentro de cada grupo
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const pai = e.target.parentElement;
    // dentro de carrossel, os vizinhos fora da tela aparecem juntos (senão entram invisíveis)
    (pai.matches(".rolavel, .faixa-trilho") ? [...pai.children] : [e.target]).forEach(x => {
      x.classList.add("vis");
      io.unobserve(x);
    });
  }), { rootMargin: "0px 0px -10% 0px", threshold: .1 });

  d.querySelectorAll(".rev, .rev-img, .titulo, .olho").forEach(el => {
    const grupo = [...el.parentElement.children].filter(x => x.matches(".rev, .rev-img"));
    if (el.matches(".rev, .rev-img")) {
      el.style.setProperty("--d", Math.min(grupo.indexOf(el), 6) * 0.09 + "s");
    }
    io.observe(el);
  });

  // carrosséis infinitos: andam sozinhos, param ao tocar, segurar ou passar o mouse, e dá pra arrastar
  const celular = matchMedia("(max-width: 980px)");
  const carrossel = (el, trilho, vel, soCelular) => {
    if (!el || !trilho) return;
    [...trilho.children].forEach(f => {
      const c = f.cloneNode(true);
      c.classList.add("clone", "vis");
      c.setAttribute("aria-hidden", "true");
      c.querySelectorAll("img").forEach(img => { img.alt = ""; });
      trilho.appendChild(c);
    });
    const metade = () => {
      const c = trilho.querySelector(".clone");
      return c ? c.offsetLeft - trilho.firstElementChild.offsetLeft : 0;
    };
    let pos = 0, parado = false, volta = 0, ult = performance.now(), arr = null;
    const parar = () => { parado = true; clearTimeout(volta); };
    const seguir = ms => {
      clearTimeout(volta);
      volta = setTimeout(() => { parado = false; pos = el.scrollLeft; }, ms);
    };
    el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") parar(); });
    el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !arr) seguir(300); });
    el.addEventListener("pointerdown", e => {
      parar();
      if (e.pointerType === "mouse") {
        arr = { x: e.clientX, s: el.scrollLeft };
        el.classList.add("arrastando");
        el.setPointerCapture(e.pointerId);
      }
    });
    el.addEventListener("pointermove", e => {
      if (arr) el.scrollLeft = arr.s - (e.clientX - arr.x);
    });
    const solta = e => {
      if (arr) { arr = null; el.classList.remove("arrastando"); }
      if (e.pointerType !== "mouse") seguir(1500);
    };
    el.addEventListener("pointerup", solta);
    el.addEventListener("pointercancel", solta);
    el.addEventListener("touchstart", parar, { passive: true });
    el.addEventListener("touchend", () => seguir(1500), { passive: true });
    el.addEventListener("dragstart", e => e.preventDefault());

    const passo = t => {
      const dt = Math.min(50, t - ult);
      ult = t;
      const m = !soCelular || celular.matches ? metade() : 0;
      if (m > 0) {
        if (!parado) {
          pos += vel * dt / 1000;
          el.scrollLeft = pos;
        } else {
          pos = el.scrollLeft;
        }
        if (el.scrollLeft >= m) {
          el.scrollLeft -= m;
          pos = el.scrollLeft;
        } else if (el.scrollLeft <= 0 && parado) {
          el.scrollLeft += m;
          pos = el.scrollLeft;
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  carrossel(d.querySelector(".faixa"), d.querySelector(".faixa-trilho"), 45, false);
  d.querySelectorAll(".rolavel").forEach(r => carrossel(r, r, 32, true));

  // barra de progresso e paralaxe leve
  const barraP = d.getElementById("progresso"), par = [...d.querySelectorAll("[data-paralaxe]")];
  let pedido = false;
  const quadro = () => {
    pedido = false;
    const h = d.documentElement, y = h.scrollTop, max = h.scrollHeight - innerHeight;
    if (barraP) barraP.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      const c = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `translateY(${(-c * +el.dataset.paralaxe).toFixed(1)}px)`;
    });
  };
  addEventListener("scroll", () => {
    if (!pedido) { pedido = true; requestAnimationFrame(quadro); }
  }, { passive: true });
  quadro();

  // total da oferta conta até R$ 447,70
  const tot = d.querySelector("[data-conta]");
  if (tot) {
    const fim = +tot.dataset.conta, fmt = v => "R$ " + v.toFixed(2).replace(".", ",");
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      const t0 = performance.now();
      const passo = t => {
        const p = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - p, 3);
        tot.textContent = fmt(fim * e);
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }, { threshold: .6 }).observe(tot);
  }

  // barra fixa no celular: aparece depois do hero, some na oferta
  const barra = d.getElementById("barra-cta"), hero = d.querySelector(".hero"), oferta = d.getElementById("oferta");
  if (barra && hero && oferta) {
    let passou = false, naOferta = false;
    const mostra = () => {
      const on = passou && !naOferta;
      barra.classList.toggle("on", on);
      barra.setAttribute("aria-hidden", !on);
      barra.querySelector("a").tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(es => { passou = !es[0].isIntersecting; mostra(); }).observe(hero);
    new IntersectionObserver(es => { naOferta = es[0].isIntersecting; mostra(); }, { threshold: .2 }).observe(oferta);
  }

  // só uma pergunta aberta por vez
  d.querySelectorAll(".faq details").forEach(det => det.addEventListener("toggle", () => {
    if (det.open) d.querySelectorAll(".faq details[open]").forEach(o => o !== det && (o.open = false));
  }));

  const ano = d.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  // repassa UTMs/parâmetros da URL para o checkout e dispara InitiateCheckout no Meta Pixel
  const params = new URLSearchParams(location.search);
  d.querySelectorAll('a[href*="pay.kirvano.com"]').forEach(link => {
    if ([...params].length) {
      const url = new URL(link.href);
      params.forEach((v, k) => { if (!url.searchParams.has(k)) url.searchParams.set(k, v); });
      link.href = url.toString();
    }
    link.addEventListener("click", () => {
      if (typeof fbq === "function") {
        fbq("track", "InitiateCheckout", { value: 47.90, currency: "BRL" });
      }
    });
  });
})();
