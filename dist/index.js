var Ec = Object.defineProperty;
var Ac = (e, t, n) => t in e ? Ec(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var fn = (e, t, n) => Ac(e, typeof t != "symbol" ? t + "" : t, n);
/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function hr(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const De = {}, di = [], ui = () => {
}, ol = () => !1, to = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), no = (e) => e.startsWith("onUpdate:"), Ye = Object.assign, rl = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Mc = Object.prototype.hasOwnProperty, Te = (e, t) => Mc.call(e, t), be = Array.isArray, Kn = (e) => ji(e) === "[object Map]", Da = (e) => ji(e) === "[object Set]", ns = (e) => ji(e) === "[object Date]", Ne = (e) => typeof e == "function", Fe = (e) => typeof e == "string", Kt = (e) => typeof e == "symbol", Oe = (e) => e !== null && typeof e == "object", sl = (e) => (Oe(e) || Ne(e)) && Ne(e.then) && Ne(e.catch), ll = Object.prototype.toString, ji = (e) => ll.call(e), Nc = (e) => ji(e).slice(8, -1), dl = (e) => ji(e) === "[object Object]", vr = (e) => Fe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Gi = /* @__PURE__ */ hr(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), zc = 1e4, io = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const a = t[i];
    return a !== void 0 ? a : (++n > zc && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, Oc = /-\w/g, Ft = /* @__PURE__ */ io((e) => e.replace(Oc, (t) => t.slice(1).toUpperCase())), Lc = /\B([A-Z])/g, Xn = /* @__PURE__ */ io(
  (e) => e.replace(Lc, "-$1").toLowerCase()
), cl = /* @__PURE__ */ io((e) => e.charAt(0).toUpperCase() + e.slice(1)), $o = /* @__PURE__ */ io((e) => e ? `on${cl(e)}` : ""), nn = (e, t) => !Object.is(e, t), Po = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, ul = (e, t, n, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, Rc = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, Dc = (e) => {
  const t = Fe(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let is;
const ao = () => is || (is = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function oo(e) {
  if (be(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], a = Fe(i) ? Hc(i) : oo(i);
      if (a)
        for (const o in a)
          t[o] = a[o];
    }
    return t;
  } else if (Fe(e) || Oe(e))
    return e;
}
const Vc = /;(?![^(]*\))/g, Uc = /:([^]+)/, jc = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Hc(e) {
  const t = {};
  return e.replace(jc, (n) => n.startsWith("/*") ? "" : n).split(Vc).forEach((n) => {
    if (n) {
      const i = n.split(Uc);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function fe(e) {
  let t = "";
  if (Fe(e))
    t = e;
  else if (be(e))
    for (let n = 0; n < e.length; n++) {
      const i = fe(e[n]);
      i && (t += i + " ");
    }
  else if (Oe(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Fc = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Bc = /* @__PURE__ */ hr(Fc);
function fl(e) {
  return !!e || e === "";
}
function Jc(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let a = 0; i && a < e.length; a++)
    i = ro(e[a], t[a], n);
  return i;
}
function as(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), a = new Uint8Array(i.length);
  for (const o of e) {
    let r = -1;
    for (let s = 0; s < i.length; s++)
      if (!a[s] && ro(o, i[s], n)) {
        r = s;
        break;
      }
    if (r < 0) return !1;
    a[r] = 1;
  }
  return !0;
}
function Kc(e, t, n) {
  let i = Kn(e), a = Kn(t);
  if (i || a || (i = Da(e), a = Da(t), i || a))
    return i && a ? as(e, t, n) : !1;
  const o = Object.keys(e).length, r = Object.keys(t).length;
  if (o !== r)
    return !1;
  for (const s in e) {
    const c = Te(e, s), f = Te(t, s);
    if (c && !f || !c && f || !ro(e[s], t[s], n))
      return !1;
  }
  return rs(e) === rs(t);
}
function os(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [a, o] = n;
  if (a.has(e) || o.has(t))
    return a.get(e) === t && o.get(t) === e;
  a.set(e, t), o.set(t, e);
  const r = i(e, t, n);
  return a.delete(e), o.delete(t), r;
}
function ro(e, t, n) {
  if (e === t) return !0;
  let i = ns(e), a = ns(t);
  return i || a ? i && a ? e.getTime() === t.getTime() : !1 : (i = Kt(e), a = Kt(t), i || a ? e === t : (i = be(e), a = be(t), i || a ? i && a ? os(e, t, n, Jc) : !1 : (i = Oe(e), a = Oe(t), i || a ? !i || !a ? !1 : os(e, t, n, Kc) : String(e) === String(t))));
}
function rs(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ji(e) : String(e);
}
const pl = (e) => !!(e && e.__v_isRef === !0), O = (e) => Fe(e) ? e : e == null ? "" : be(e) || Oe(e) && (e.toString === ll || !Ne(e.toString)) ? pl(e) ? O(e.value) : JSON.stringify(e, ml, 2) : String(e), ml = (e, t) => pl(t) ? ml(e, t.value) : Kn(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, a], o) => (n[To(i, o) + " =>"] = a, n),
    {}
  )
} : Da(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => To(n))
} : Kt(t) ? To(t) : Oe(t) && !be(t) && !dl(t) ? String(t) : t, To = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Kt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Je;
class gl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Je && (Je.active ? (this.parent = Je, this.index = (Je.scopes || (Je.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes) {
        const i = this.scopes.slice();
        for (t = 0, n = i.length; t < n; t++)
          i[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const a = this.scopes.slice();
        for (t = 0, n = a.length; t < n; t++)
          a[t].resume();
      }
      const i = this.effects.slice();
      for (t = 0, n = i.length; t < n; t++)
        i[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = Je;
      try {
        return Je = this, t();
      } finally {
        Je = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Je, Je = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Je === this)
        Je = this.prevScope;
      else {
        let t = Je;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let n, i;
      for (n = 0, i = this.effects.length; n < i; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, i = this.cleanups.length; n < i; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const a = this.scopes.slice();
        for (n = 0, i = a.length; n < i; n++)
          a[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const a = this.parent.scopes.pop();
        a && a !== this && (this.parent.scopes[this.index] = a, a.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function kl() {
  return Je;
}
function Wc(e, t = !1) {
  Je && (Je.active ? Je.cleanups.push(e) : e());
}
let ze;
const Eo = /* @__PURE__ */ new WeakSet();
class hl {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Je && (Je.active ? Je.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Eo.has(this) && (Eo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || bl(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, ss(this), yl(this);
    const t = ze, n = Bt;
    ze = this, Bt = !0;
    try {
      return this.fn();
    } finally {
      xl(this), ze = t, Bt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        xr(t);
      this.deps = this.depsTail = void 0, ss(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Eo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Zo(this) && this.run();
  }
  get dirty() {
    return Zo(this);
  }
}
let vl = 0, Yi, Zi;
function bl(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Zi, Zi = e;
    return;
  }
  e.next = Yi, Yi = e;
}
function br() {
  vl++;
}
function yr() {
  if (--vl > 0)
    return;
  if (Zi) {
    let t = Zi;
    for (Zi = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Yi; ) {
    let t = Yi;
    for (Yi = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (i) {
          e || (e = i);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function yl(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function xl(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const a = i.prevDep;
    i.version === -1 ? (i === n && (n = a), xr(i), qc(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = a;
  }
  e.deps = t, e.depsTail = n;
}
function Zo(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (wl(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function wl(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === sa) || (e.globalVersion = sa, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Zo(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = ze, i = Bt;
  ze = e, Bt = !0;
  try {
    yl(e);
    const a = e.fn(e._value);
    (t.version === 0 || nn(a, e._value)) && (e.flags |= 128, e._value = a, t.version++);
  } catch (a) {
    throw t.version++, a;
  } finally {
    ze = n, Bt = i, xl(e), e.flags &= -3;
  }
}
function xr(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: a } = e;
  if (i && (i.nextSub = a, e.prevSub = void 0), a && (a.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      xr(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function qc(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Bt = !0;
const _l = [];
function $n() {
  _l.push(Bt), Bt = !1;
}
function Pn() {
  const e = _l.pop();
  Bt = e === void 0 ? !0 : e;
}
function ss(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = ze;
    ze = void 0;
    try {
      t();
    } finally {
      ze = n;
    }
  }
}
let sa = 0;
class Gc {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class wr {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!ze || !Bt || ze === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== ze)
      n = this.activeLink = new Gc(ze, this), ze.deps ? (n.prevDep = ze.depsTail, ze.depsTail.nextDep = n, ze.depsTail = n) : ze.deps = ze.depsTail = n, Sl(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = ze.depsTail, n.nextDep = void 0, ze.depsTail.nextDep = n, ze.depsTail = n, ze.deps === n && (ze.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, sa++, this.notify(t);
  }
  notify(t) {
    br();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      yr();
    }
  }
}
function Sl(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        Sl(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Xo = /* @__PURE__ */ new WeakMap(), fi = /* @__PURE__ */ Symbol(
  ""
), Qo = /* @__PURE__ */ Symbol(
  ""
), zi = /* @__PURE__ */ Symbol(
  ""
);
function nt(e, t, n) {
  if (Bt && ze) {
    let i = Xo.get(e);
    i || Xo.set(e, i = /* @__PURE__ */ new Map());
    let a = i.get(n);
    a || (i.set(n, a = new wr()), a.map = i, a.key = n), a.track();
  }
}
function vn(e, t, n, i, a, o) {
  const r = Xo.get(e);
  if (!r) {
    sa++;
    return;
  }
  const s = (c) => {
    c && c.trigger();
  };
  if (br(), t === "clear")
    r.forEach(s);
  else {
    const c = be(e), f = c && vr(n);
    if (c && n === "length") {
      const d = Number(i);
      r.forEach((m, y) => {
        (y === "length" || y === zi || !Kt(y) && y >= d) && s(m);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && s(r.get(n)), f && s(r.get(zi)), t) {
        case "add":
          c ? f && s(r.get("length")) : (s(r.get(fi)), Kn(e) && s(r.get(Qo)));
          break;
        case "delete":
          c || (s(r.get(fi)), Kn(e) && s(r.get(Qo)));
          break;
        case "set":
          Kn(e) && s(r.get(fi));
          break;
      }
  }
  yr();
}
function wi(e) {
  const t = /* @__PURE__ */ Se(e);
  return t === e || (nt(t, "iterate", zi), /* @__PURE__ */ $t(e)) ? t : /* @__PURE__ */ Wt(e) ? /* @__PURE__ */ xn(e) ? t.map((n) => Gn(Pt(n))) : t.map(Gn) : t.map(Pt);
}
function so(e) {
  return nt(e = /* @__PURE__ */ Se(e), "iterate", zi), e;
}
const Yc = (e) => Gn(Pt(e));
function gn(e) {
  return /* @__PURE__ */ Wt(e) ? /* @__PURE__ */ xn(e) ? Yc : Gn : Pt;
}
const Zc = {
  __proto__: null,
  [Symbol.iterator]() {
    return Ao(this, Symbol.iterator, gn(this));
  },
  concat(...e) {
    return wi(this).concat(
      ...e.map((t) => be(t) ? wi(t) : t)
    );
  },
  entries() {
    const e = gn(this);
    return Ao(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return pn(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return pn(
      this,
      "filter",
      e,
      t,
      (n) => n.map(gn(this)),
      arguments
    );
  },
  find(e, t) {
    return pn(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => gn(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return pn(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return pn(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => gn(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return pn(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return pn(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Mo(this, "includes", e);
  },
  indexOf(...e) {
    return Mo(this, "indexOf", e);
  },
  join(e) {
    return wi(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Mo(this, "lastIndexOf", e);
  },
  map(e, t) {
    return pn(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Hi(this, "pop");
  },
  push(...e) {
    return Hi(this, "push", e);
  },
  reduce(e, ...t) {
    return ds(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return ds(this, "reduceRight", e, t);
  },
  shift() {
    return Hi(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return pn(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Hi(this, "splice", e);
  },
  toReversed() {
    return wi(this).toReversed();
  },
  toSorted(e) {
    return wi(this).toSorted(e);
  },
  toSpliced(...e) {
    return wi(this).toSpliced(...e);
  },
  unshift(...e) {
    return Hi(this, "unshift", e);
  },
  values() {
    return Ao(this, "values", gn(this));
  }
};
function Ao(e, t, n) {
  const i = so(e), a = i[t], o = a.call(i);
  if (i !== e && !/* @__PURE__ */ $t(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const r = Object.create(Object.getPrototypeOf(o));
      return r.next = () => ls(o.next(), n), a !== Cl[t] && Object.defineProperties(r, {
        return: {
          get() {
            const s = o.return;
            return typeof s == "function" ? s.bind(o) : s;
          }
        },
        throw: {
          get() {
            const s = o.throw;
            return typeof s == "function" ? s.bind(o) : s;
          }
        }
      }), r;
    }
    o._next = o.next, o.next = () => ls(o._next(), n);
  }
  return o;
}
function ls(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Cl = Array.prototype;
function pn(e, t, n, i, a, o) {
  const r = so(e), s = r !== e && !/* @__PURE__ */ $t(e), c = r[t];
  if (c !== Cl[t]) {
    const m = c.apply(e, o);
    return s ? Pt(m) : m;
  }
  let f = n;
  if (r !== e)
    if (s) {
      const m = gn(e);
      f = function(y, _) {
        return n.call(this, m(y), _, e);
      };
    } else n.length > 2 && (f = function(m, y) {
      return n.call(this, m, y, e);
    });
  const d = c.call(r, f, i);
  return s && a ? a(d) : d;
}
function ds(e, t, n, i) {
  const a = so(e), o = a !== e && !/* @__PURE__ */ $t(e);
  let r = n, s = !1;
  if (a !== e)
    if (o) {
      const f = gn(e);
      s = i.length === 0, r = function(d, m, y) {
        return s && (s = !1, d = f(d)), n.call(this, d, f(m), y, e);
      };
    } else n.length > 3 && (r = function(f, d, m) {
      return n.call(this, f, d, m, e);
    });
  const c = a[t](r, ...i);
  return s ? gn(e)(c) : c;
}
function Mo(e, t, n) {
  const i = /* @__PURE__ */ Se(e);
  nt(i, "iterate", zi);
  const a = i[t](...n);
  return (a === -1 || a === !1) && /* @__PURE__ */ Cr(n[0]) ? (n[0] = /* @__PURE__ */ Se(n[0]), i[t](...n)) : a;
}
function Hi(e, t, n = []) {
  $n(), br();
  const i = (/* @__PURE__ */ Se(e))[t].apply(e, n);
  return yr(), Pn(), i;
}
const Xc = /* @__PURE__ */ hr("__proto__,__v_isRef,__isVue"), Il = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Kt)
);
function Qc(e) {
  Kt(e) || (e = String(e));
  const t = /* @__PURE__ */ Se(this);
  return nt(t, "has", e), t.hasOwnProperty(e);
}
class $l {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, i) {
    if (n === "__v_skip") return t.__v_skip;
    const a = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !a;
    if (n === "__v_isReadonly")
      return a;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return i === (a ? o ? du : Al : o ? El : Tl).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const r = be(t);
    if (!a) {
      let c;
      if (r && (c = Zc[n]))
        return c;
      if (n === "hasOwnProperty")
        return Qc;
    }
    const s = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ rt(t) ? t : i
    );
    if ((Kt(n) ? Il.has(n) : Xc(n)) || (a || nt(t, "get", n), o))
      return s;
    if (/* @__PURE__ */ rt(s)) {
      const c = r && vr(n) ? s : s.value;
      return a && Oe(c) ? /* @__PURE__ */ la(c) : c;
    }
    return Oe(s) ? a ? /* @__PURE__ */ la(s) : /* @__PURE__ */ st(s) : s;
  }
}
class Pl extends $l {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, a) {
    let o = t[n];
    const r = be(t) && vr(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Wt(o);
      if (!/* @__PURE__ */ $t(i) && !/* @__PURE__ */ Wt(i) && (o = /* @__PURE__ */ Se(o), i = /* @__PURE__ */ Se(i)), !r && /* @__PURE__ */ rt(o) && !/* @__PURE__ */ rt(i))
        return f || (o.value = i), !0;
    }
    const s = r ? Number(n) < t.length : Te(t, n), c = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ rt(t) ? t : a
    );
    return t === /* @__PURE__ */ Se(a) && c && (s ? nn(i, o) && vn(t, "set", n, i) : vn(t, "add", n, i)), c;
  }
  deleteProperty(t, n) {
    const i = Te(t, n);
    t[n];
    const a = Reflect.deleteProperty(t, n);
    return a && i && vn(t, "delete", n, void 0), a;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!Kt(n) || !Il.has(n)) && nt(t, "has", n), i;
  }
  ownKeys(t) {
    return nt(
      t,
      "iterate",
      be(t) ? "length" : fi
    ), Reflect.ownKeys(t);
  }
}
class eu extends $l {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const tu = /* @__PURE__ */ new Pl(), nu = /* @__PURE__ */ new eu(), iu = /* @__PURE__ */ new Pl(!0);
const er = (e) => e, Pa = (e) => Reflect.getPrototypeOf(e);
function au(e, t, n) {
  return function(...i) {
    const a = this.__v_raw, o = /* @__PURE__ */ Se(a), r = Kn(o), s = e === "entries" || e === Symbol.iterator && r, c = e === "keys" && r, f = a[e](...i), d = n ? er : t ? Gn : Pt;
    return !t && nt(
      o,
      "iterate",
      c ? Qo : fi
    ), Ye(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: m, done: y } = f.next();
          return y ? { value: m, done: y } : {
            value: s ? [d(m[0]), d(m[1])] : d(m),
            done: y
          };
        }
      }
    );
  };
}
function Ta(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function ou(e, t) {
  const n = {
    get(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ Se(o), s = /* @__PURE__ */ Se(a);
      e || (nn(a, s) && nt(r, "get", a), nt(r, "get", s));
      const { has: c } = Pa(r), f = t ? er : e ? Gn : Pt;
      if (c.call(r, a))
        return f(o.get(a));
      if (c.call(r, s))
        return f(o.get(s));
      o !== r && o.get(a);
    },
    get size() {
      const a = this.__v_raw;
      return !e && nt(/* @__PURE__ */ Se(a), "iterate", fi), a.size;
    },
    has(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ Se(o), s = /* @__PURE__ */ Se(a);
      return e || (nn(a, s) && nt(r, "has", a), nt(r, "has", s)), a === s ? o.has(a) : o.has(a) || o.has(s);
    },
    forEach(a, o) {
      const r = this, s = r.__v_raw, c = /* @__PURE__ */ Se(s), f = t ? er : e ? Gn : Pt;
      return !e && nt(c, "iterate", fi), s.forEach((d, m) => a.call(o, f(d), f(m), r));
    }
  };
  return Ye(
    n,
    e ? {
      add: Ta("add"),
      set: Ta("set"),
      delete: Ta("delete"),
      clear: Ta("clear")
    } : {
      add(a) {
        const o = /* @__PURE__ */ Se(this), r = Pa(o), s = /* @__PURE__ */ Se(a), c = !t && !/* @__PURE__ */ $t(a) && !/* @__PURE__ */ Wt(a) ? s : a;
        return r.has.call(o, c) || nn(a, c) && r.has.call(o, a) || nn(s, c) && r.has.call(o, s) || (o.add(c), vn(o, "add", c, c)), this;
      },
      set(a, o) {
        !t && !/* @__PURE__ */ $t(o) && !/* @__PURE__ */ Wt(o) && (o = /* @__PURE__ */ Se(o));
        const r = /* @__PURE__ */ Se(this), { has: s, get: c } = Pa(r);
        let f = s.call(r, a);
        f || (a = /* @__PURE__ */ Se(a), f = s.call(r, a));
        const d = c.call(r, a);
        return r.set(a, o), f ? nn(o, d) && vn(r, "set", a, o) : vn(r, "add", a, o), this;
      },
      delete(a) {
        const o = /* @__PURE__ */ Se(this), { has: r, get: s } = Pa(o);
        let c = r.call(o, a);
        c || (a = /* @__PURE__ */ Se(a), c = r.call(o, a)), s && s.call(o, a);
        const f = o.delete(a);
        return c && vn(o, "delete", a, void 0), f;
      },
      clear() {
        const a = /* @__PURE__ */ Se(this), o = a.size !== 0, r = a.clear();
        return o && vn(
          a,
          "clear",
          void 0,
          void 0
        ), r;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((a) => {
    n[a] = au(a, e, t);
  }), n;
}
function _r(e, t) {
  const n = ou(e, t);
  return (i, a, o) => a === "__v_isReactive" ? !e : a === "__v_isReadonly" ? e : a === "__v_isShallow" ? t : a === "__v_raw" ? i : Reflect.get(
    Te(n, a) && a in i ? n : i,
    a,
    o
  );
}
const ru = {
  get: /* @__PURE__ */ _r(!1, !1)
}, su = {
  get: /* @__PURE__ */ _r(!1, !0)
}, lu = {
  get: /* @__PURE__ */ _r(!0, !1)
};
const Tl = /* @__PURE__ */ new WeakMap(), El = /* @__PURE__ */ new WeakMap(), Al = /* @__PURE__ */ new WeakMap(), du = /* @__PURE__ */ new WeakMap();
function cu(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function st(e) {
  return /* @__PURE__ */ Wt(e) ? e : Sr(
    e,
    !1,
    tu,
    ru,
    Tl
  );
}
// @__NO_SIDE_EFFECTS__
function uu(e) {
  return Sr(
    e,
    !1,
    iu,
    su,
    El
  );
}
// @__NO_SIDE_EFFECTS__
function la(e) {
  return Sr(
    e,
    !0,
    nu,
    lu,
    Al
  );
}
function Sr(e, t, n, i, a) {
  if (!Oe(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = a.get(e);
  if (o)
    return o;
  const r = cu(Nc(e));
  if (r === 0)
    return e;
  const s = new Proxy(
    e,
    r === 2 ? i : n
  );
  return a.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function xn(e) {
  return /* @__PURE__ */ Wt(e) ? /* @__PURE__ */ xn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function $t(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Cr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Se(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Se(t) : e;
}
function fu(e) {
  return !Te(e, "__v_skip") && Object.isExtensible(e) && ul(e, "__v_skip", !0), e;
}
const Pt = (e) => Oe(e) ? /* @__PURE__ */ st(e) : e, Gn = (e) => Oe(e) ? /* @__PURE__ */ la(e) : e;
// @__NO_SIDE_EFFECTS__
function rt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function pe(e) {
  return pu(e, !1);
}
function pu(e, t) {
  return /* @__PURE__ */ rt(e) ? e : new mu(e, t);
}
class mu {
  constructor(t, n) {
    this.dep = new wr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Se(t), this._value = n ? t : Pt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ $t(t) || /* @__PURE__ */ Wt(t);
    t = i ? t : /* @__PURE__ */ Se(t), nn(t, n) && (this._rawValue = t, this._value = i ? t : Pt(t), this.dep.trigger());
  }
}
function p(e) {
  return /* @__PURE__ */ rt(e) ? e.value : e;
}
const gu = {
  get: (e, t, n) => t === "__v_raw" ? e : p(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const a = e[t];
    return /* @__PURE__ */ rt(a) && !/* @__PURE__ */ rt(n) ? (a.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function Ml(e) {
  return /* @__PURE__ */ xn(e) ? e : new Proxy(e, gu);
}
class ku {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new wr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = sa - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ze !== this)
      return bl(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return wl(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function hu(e, t, n = !1) {
  let i, a;
  return Ne(e) ? i = e : (i = e.get, a = e.set), new ku(i, a, n);
}
const Ea = {}, Va = /* @__PURE__ */ new WeakMap();
let ri;
function vu(e, t = !1, n = ri) {
  if (n) {
    let i = Va.get(n);
    i || Va.set(n, i = []), i.push(e);
  }
}
function bu(e, t, n = De) {
  const { immediate: i, deep: a, once: o, scheduler: r, augmentJob: s, call: c, onStop: f } = n, d = (V) => a ? V : /* @__PURE__ */ $t(V) || a === !1 || a === 0 ? kn(V, 1) : kn(V);
  let m, y, _, T, x = !1, P = !1;
  if (/* @__PURE__ */ rt(e) ? (y = () => e.value, x = /* @__PURE__ */ $t(e)) : /* @__PURE__ */ xn(e) ? (y = () => d(e), x = !0) : be(e) ? (P = !0, x = e.some((V) => /* @__PURE__ */ xn(V) || /* @__PURE__ */ $t(V)), y = () => e.map((V) => {
    if (/* @__PURE__ */ rt(V))
      return V.value;
    if (/* @__PURE__ */ xn(V))
      return d(V);
    if (Ne(V))
      return c ? c(V, 2) : V();
  })) : Ne(e) ? t ? y = c ? () => c(e, 2) : e : y = () => {
    if (_) {
      $n();
      try {
        _();
      } finally {
        Pn();
      }
    }
    const V = ri;
    ri = m;
    try {
      return c ? c(e, 3, [T]) : e(T);
    } finally {
      ri = V;
    }
  } : y = ui, t && a) {
    const V = y, F = a === !0 ? 1 / 0 : a;
    y = () => kn(V(), P ? F + 1 : F);
  }
  const z = kl(), D = () => {
    m.stop(), z && z.active && rl(z.effects, m);
  };
  let H = !1;
  if (o && t) {
    const V = t;
    t = (...F) => {
      H = !0;
      try {
        return V(...F);
      } finally {
        D();
      }
    };
  }
  let X = P ? new Array(e.length).fill(Ea) : Ea;
  const J = (V) => {
    if (!(H || !(m.flags & 1) || !m.dirty && !V))
      if (t) {
        const F = m.run();
        if (V || a || x || (P ? F.some((re, Y) => nn(re, X[Y])) : nn(F, X))) {
          const re = ri;
          $n();
          try {
            _ && _(), ri = m;
            const Y = [
              F,
              // pass undefined as the old value when it's changed for the first time
              X === Ea ? void 0 : P && X[0] === Ea ? [] : X,
              T
            ];
            X = F, c ? c(t, 3, Y) : (
              // @ts-expect-error
              t(...Y)
            );
          } finally {
            ri = re, Pn();
          }
        }
      } else
        m.run();
  };
  return s && s(J), m = new hl(y), m.scheduler = r ? () => r(J, !1) : J, T = (V) => vu(V, !1, m), _ = m.onStop = () => {
    const V = Va.get(m);
    if (V) {
      if (c)
        c(V, 4);
      else
        for (const F of V) F();
      Va.delete(m);
    }
  }, f && (m.onStop = () => {
    _(), f();
  }), t ? i ? J(!0) : X = m.run() : r ? r(J.bind(null, !0), !0) : m.run(), D.pause = m.pause.bind(m), D.resume = m.resume.bind(m), D.stop = D, D;
}
function kn(e, t = 1 / 0, n) {
  if (t <= 0 || !Oe(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ rt(e))
    kn(e.value, t, n);
  else if (be(e))
    if (/* @__PURE__ */ xn(e) && !/* @__PURE__ */ Wt(e) && !/* @__PURE__ */ $t(e)) {
      const i = /* @__PURE__ */ Se(e);
      nt(i, "iterate", zi);
      for (let a = 0; a < i.length; a++) {
        const o = i[a];
        kn(/* @__PURE__ */ rt(o) ? o : Pt(o), t, n);
      }
    } else
      for (let i = 0; i < e.length; i++)
        kn(e[i], t, n);
  else if (Da(e) || Kn(e))
    e.forEach((i) => {
      kn(i, t, n);
    });
  else if (dl(e)) {
    for (const a in e)
      kn(e[a], t, n);
    const i = /* @__PURE__ */ Se(e);
    for (const a of Object.getOwnPropertySymbols(i))
      Object.prototype.propertyIsEnumerable.call(i, a) && kn(e[a], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function ya(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (a) {
    lo(a, t, n);
  }
}
function qt(e, t, n, i) {
  if (Ne(e)) {
    const a = ya(e, t, n, i);
    return a && sl(a) && a.catch((o) => {
      lo(o, t, n, void 0, !0);
    }), a;
  }
  if (be(e)) {
    const a = [];
    for (let o = 0; o < e.length; o++)
      a.push(qt(e[o], t, n, i));
    return a;
  }
}
function lo(e, t, n, i = !0, a = !1) {
  const o = t ? t.vnode : null, { errorHandler: r, throwUnhandledErrorInProduction: s } = t && t.appContext.config || De;
  if (t) {
    let c = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const m = c.ec;
      if (m && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!a || c.scope.active)) {
        for (let y = 0; y < m.length; y++)
          if (m[y](e, f, d) === !1)
            return;
      }
      c = c.parent;
    }
    if (r) {
      $n(), ya(r, null, 10, [
        e,
        f,
        d
      ]), Pn();
      return;
    }
  }
  yu(e, n, o, i, s);
}
function yu(e, t, n, i = !0, a = !1) {
  if (a)
    throw e;
  console.error(e);
}
const ct = [];
let Dt = -1;
const en = [];
let Rn = null, _i = 0;
const Nl = /* @__PURE__ */ Promise.resolve();
let Ua = null;
function co(e) {
  const t = Ua || Nl;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function xu(e) {
  let t = Dt + 1, n = ct.length;
  for (; t < n; ) {
    const i = t + n >>> 1, a = ct[i], o = da(a);
    o < e || o === e && a.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function uo(e) {
  if (!(e.flags & 1)) {
    const t = da(e), n = ct[ct.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= da(n) ? ct.push(e) : ct.splice(xu(t), 0, e), e.flags |= 1, zl();
  }
}
function zl() {
  Ua || (Ua = Nl.then(Rl));
}
function wu(e) {
  if (!be(e))
    Rn && e.id === -1 ? Rn.splice(_i + 1, 0, e) : e.flags & 1 || (en.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      en.push(e[t]);
  zl();
}
function Ol(e, t, n, i = Dt + 1) {
  for (; i < ct.length; i++) {
    const a = ct[i];
    if (a && a.flags & 2) {
      if (e && a.id !== e.uid || t !== void 0 && !(a.id >= t))
        continue;
      ct.splice(i, 1), i = e ? i - 1 : Dt, a.flags & 4 && (a.flags &= -2), a(), a.flags & 4 || (a.flags &= -2);
    }
  }
}
function Ll(e, t, n = 0) {
  if (en.length) {
    let i = en, a = 0;
    if (t) {
      i = [];
      for (let r = 0; r < en.length; r++) {
        const s = en[r];
        (s.i !== void 0 ? !s.i || s.i.uid < n : t.has(s)) ? en[a++] = s : i.push(s);
      }
    }
    const o = [...new Set(i)].sort((r, s) => da(r) - da(s));
    if (en.length = a, Rn) {
      for (let r = 0; r < o.length; r++)
        Rn.push(o[r]);
      return;
    }
    for (Rn = o, _i = 0; _i < Rn.length; _i++) {
      const r = Rn[_i];
      r.flags & 4 && (r.flags &= -2), r.flags & 8 || r(), r.flags &= -2;
    }
    Rn = null, _i = 0;
  }
}
let No = !1;
function _u(e, t) {
  if (No) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(en);
  e(), No = !0;
  try {
    Ol(void 0, t), Ll(void 0, n, t);
  } finally {
    No = !1;
  }
}
const da = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Rl(e) {
  try {
    for (Dt = 0; Dt < ct.length; Dt++) {
      const t = ct[Dt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ya(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Dt < ct.length; Dt++) {
      const t = ct[Dt];
      t && (t.flags &= -2);
    }
    Dt = -1, ct.length = 0, Ll(), Ua = null, (ct.length || en.length) && Rl();
  }
}
let kt = null, Dl = null;
function ja(e) {
  const t = kt;
  return kt = e, Dl = e && e.type.__scopeId || null, t;
}
function Q(e, t = kt, n) {
  if (!t || e._n)
    return e;
  const i = (...a) => {
    i._d && Ba(-1);
    const o = ja(t), r = Sn.length;
    let s;
    try {
      s = e(...a);
    } finally {
      for (let c = Sn.length; c > r; c--) Nr();
      ja(o), i._d && Ba(1);
    }
    return s;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function ni(e, t, n, i) {
  let a = e;
  if (i === "beforeMount")
    e._mount = e;
  else if (i === "beforeUpdate") {
    const s = t && t._mount;
    s && (s._latest = e, e._mount = s);
  } else if (i === "mounted") {
    const s = e._latest;
    e._mount = e._latest = void 0, s && (a = s, s._mount = void 0);
  }
  const o = a.dirs, r = t && t.dirs;
  for (let s = 0; s < o.length; s++) {
    let c = o[s];
    r ? c.oldValue = r[s].value : i === "mounted" && c.oldValue !== void 0 && (c = Ye({}, c, { oldValue: void 0 }));
    let f = c.dir[i];
    f && ($n(), qt(f, n, 8, [
      e.el,
      c,
      a,
      t
    ]), Pn());
  }
}
function Su(e, t) {
  if (_t) {
    let n = _t.provides;
    const i = _t.parent && _t.parent.provides;
    i === n && (n = _t.provides = Object.create(i)), n[e] = t;
  }
}
function Ir(e, t, n = !1) {
  const i = zr();
  if (i || Pi) {
    let a = Pi ? Pi._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (a && e in a)
      return a[e];
    if (arguments.length > 1)
      return n && Ne(t) ? t.call(i && i.proxy) : t;
  }
}
const Cu = /* @__PURE__ */ Symbol.for("v-scx"), Iu = () => Ir(Cu);
function dn(e, t, n) {
  return $u(e, t, n);
}
function $u(e, t, n = De) {
  const { immediate: i, deep: a, flush: o, once: r } = n, s = Ye({}, n), c = t && i || !t && o !== "post";
  let f;
  if (ma) {
    if (o === "sync") {
      const T = Iu();
      f = T.__watcherHandles || (T.__watcherHandles = []);
    } else if (!c) {
      const T = () => {
      };
      return T.stop = ui, T.resume = ui, T.pause = ui, T;
    }
  }
  let d = _t, m;
  if (d && kl() !== d.scope)
    if (d.scope.active) {
      const T = d.scope.run(() => new gl());
      T.run(
        () => Wc(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, m && (m.i = null);
            })
          )
        )
      ), s.onStop = () => T.stop();
    } else
      d = null;
  s.call = (T, x, P) => qt(T, d, x, P);
  let y = !1;
  o === "post" ? s.scheduler = (T) => {
    T.i = d, lt(T, d && d.suspense);
  } : o !== "sync" && (y = !0, s.scheduler = (T, x) => {
    x ? T() : uo(T);
  }), s.augmentJob = (T) => {
    m = T, t && (T.flags |= 4), y && (T.flags |= 2, d && (T.id = d.uid, T.i = d));
  };
  const _ = bu(e, t, s);
  return ma && (f ? f.push(_) : c && _()), _;
}
const Pu = /* @__PURE__ */ Symbol("_vte"), fo = (e) => e.__isTeleport, yt = /* @__PURE__ */ Symbol("_leaveCb"), Fi = /* @__PURE__ */ Symbol("_enterCb");
function Vl() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return Er(() => {
    e.isMounted = !0;
  }), Qn(() => {
    e.isUnmounting = !0;
  }), e;
}
const Et = [Function, Array], Ul = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: Et,
  onEnter: Et,
  onAfterEnter: Et,
  onEnterCancelled: Et,
  // leave
  onBeforeLeave: Et,
  onLeave: Et,
  onAfterLeave: Et,
  onLeaveCancelled: Et,
  // appear
  onBeforeAppear: Et,
  onAppear: Et,
  onAfterAppear: Et,
  onAppearCancelled: Et
}, Tu = {
  name: "BaseTransition",
  props: Ul,
  setup(e, { slots: t }) {
    const n = zr(), i = Vl();
    return () => {
      const a = t.default && $r(t.default(), !0), o = a && a.length ? jl(a) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? q() : void 0
      );
      if (!o)
        return;
      const r = /* @__PURE__ */ Se(e), { mode: s } = r;
      if (i.isLeaving)
        return zo(o);
      const c = Ha(o);
      if (!c)
        return zo(o);
      const f = ca(
        c,
        r,
        i,
        n
      );
      c.type !== it && wn(c, f);
      let d = n.subTree && Ha(n.subTree);
      if (d && d.type !== it && !si(d, c) && ua(n.subTree)) {
        let m = ca(
          d,
          r,
          i,
          n
        );
        if (wn(d, m), s === "out-in" && c.type !== it)
          return i.isLeaving = !0, m.afterLeave = () => {
            if (i.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const y = () => {
                  n.job.flags & 8 || n.update();
                };
                y.i = n, uo(y);
              } else
                n.update();
            delete m.afterLeave, d = void 0;
          }, zo(o);
        s === "in-out" && c.type !== it ? m.delayLeave = (y, _, T) => {
          const x = Hl(
            i,
            d
          );
          x[String(d.key)] = d, y[yt] = () => {
            _(), y[yt] = void 0, delete f.delayedLeave, delete m.delayLeave, d = void 0;
          }, f.delayedLeave = () => {
            T(), delete f.delayedLeave, delete m.delayLeave, d = void 0;
          };
        } : d = void 0;
      } else d && (d = void 0);
      return o;
    };
  }
};
function jl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== it) {
        t = n;
        break;
      }
  }
  return t;
}
const Eu = Tu;
function Hl(e, t) {
  const { leavingVNodes: n } = e;
  let i = n.get(t.type);
  return i || (i = /* @__PURE__ */ Object.create(null), n.set(t.type, i)), i;
}
function ca(e, t, n, i) {
  const {
    appear: a,
    mode: o,
    persisted: r = !1,
    onBeforeEnter: s,
    onEnter: c,
    onAfterEnter: f,
    onEnterCancelled: d,
    onBeforeLeave: m,
    onLeave: y,
    onAfterLeave: _,
    onLeaveCancelled: T,
    onBeforeAppear: x,
    onAppear: P,
    onAfterAppear: z,
    onAppearCancelled: D
  } = t, H = String(e.key), X = Hl(n, e), J = (re, Y) => {
    re && qt(
      re,
      i,
      9,
      Y
    );
  }, V = (re, Y) => {
    const te = Y[1];
    J(re, Y), be(re) ? re.every((B) => B.length <= 1) && te() : re.length <= 1 && te();
  }, F = {
    mode: o,
    persisted: r,
    beforeEnter(re) {
      let Y = s;
      if (!n.isMounted)
        if (a)
          Y = x || s;
        else
          return;
      re[yt] && re[yt](
        !0
        /* cancelled */
      );
      const te = X[H];
      if (te && si(e, te)) {
        let B = te.el[yt];
        if (!B) {
          const j = ua(te);
          B = j && j.el[yt];
        }
        B && B();
      }
      J(Y, [re]);
    },
    enter(re) {
      if (re[yt]) {
        F.delayedLeave && F.delayedLeave();
        return;
      }
      let Y = c, te = f, B = d;
      if (!n.isMounted)
        if (a)
          Y = P || c, te = z || f, B = D || d;
        else
          return;
      let j = !1;
      re[Fi] = (C) => {
        j || (j = !0, C ? J(B, [re]) : J(te, [re]), F.delayedLeave && F.delayedLeave(), re[Fi] = void 0);
      };
      const U = re[Fi].bind(null, !1);
      Y ? V(Y, [re, U]) : U();
    },
    leave(re, Y) {
      const te = String(e.key);
      if (re[Fi] && re[Fi](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return Y();
      J(m, [re]);
      let B = !1;
      re[yt] = (U) => {
        B || (B = !0, Y(), U ? J(T, [re]) : J(_, [re]), re[yt] = void 0, X[te] === e && delete X[te]);
      };
      const j = re[yt].bind(null, !1);
      X[te] = e, y ? V(y, [re, j]) : j();
    },
    clone(re) {
      const Y = ca(re, t, n, i);
      return Y.afterLeave = () => {
        F.afterLeave && F.afterLeave();
      }, Y.delayLeave = (te, B, j) => {
        F.delayLeave ? F.delayLeave(te, B, j) : j();
      }, Y.delayedLeave = () => {
        F.delayedLeave && F.delayedLeave();
      }, Y;
    }
  };
  return F;
}
function zo(e) {
  if (Pr(e))
    return e = Yn(e), e.children = null, e;
}
function Ha(e) {
  if (!Pr(e))
    return fo(e.type) && e.children ? jl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Ne(n.default))
      return n.default();
  }
}
function wn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    wn(
      fo(n.type) && Ha(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && wn(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ke && be(e.children)) {
    const n = Jl(e.children, !1);
    n && wn(n, t);
  }
}
function $r(e, t = !1, n) {
  let i = [], a = 0;
  for (let o = 0; o < e.length; o++) {
    let r = e[o];
    const s = n == null ? r.key : String(n) + String(r.key != null ? r.key : o);
    r.type === ke ? (r.patchFlag & 128 && a++, i = i.concat(
      $r(r.children, t, s)
    )) : (t || r.type !== it) && i.push(s != null ? Yn(r, { key: s }) : r);
  }
  if (a > 1)
    for (let o = 0; o < i.length; o++)
      i[o].patchFlag = -2;
  return i;
}
function ua(e) {
  if (e.component)
    return ua(e.component.subTree);
  if (e.type === ke) {
    const t = be(e.children) && Jl(e.children, !1);
    return t ? ua(t) : void 0;
  }
  if (e.type !== it)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ve(e, t) {
  return Ne(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ye({ name: e.name }, t, { setup: e })
  ) : e;
}
function Au(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function cs(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Fa = /* @__PURE__ */ new WeakMap();
function Xi(e, t, n, i, a = !1) {
  if (be(e)) {
    e.forEach(
      (x, P) => Xi(
        x,
        t && (be(t) ? t[P] : t),
        n,
        i,
        a
      )
    );
    return;
  }
  if ($i(i) && !a) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Xi(e, t, n, i.component.subTree);
    return;
  }
  const o = i.shapeFlag & 4 ? Lr(i.component) : i.el, r = a ? null : o, { i: s, r: c } = e, f = t && t.r, d = s.refs === De ? s.refs = {} : s.refs, m = s.setupState, y = /* @__PURE__ */ Se(m), _ = m === De ? ol : (x) => cs(d, x) ? !1 : Te(y, x), T = (x, P) => !(P && cs(d, P));
  if (f != null && f !== c) {
    if (us(t), Fe(f))
      d[f] = null, _(f) && (m[f] = null);
    else if (/* @__PURE__ */ rt(f)) {
      const x = t;
      T(f, x.k) && (f.value = null), x.k && (d[x.k] = null);
    }
  }
  if (Ne(c))
    ya(c, s, 12, [r, d]);
  else {
    const x = Fe(c), P = /* @__PURE__ */ rt(c);
    if (x || P) {
      const z = () => {
        if (e.f) {
          const D = x ? _(c) ? m[c] : d[c] : T() || !e.k ? c.value : d[e.k];
          if (a)
            be(D) && rl(D, o);
          else if (be(D))
            D.includes(o) || D.push(o);
          else if (x)
            d[c] = [o], _(c) && (m[c] = d[c]);
          else {
            const H = [o];
            T(c, e.k) && (c.value = H), e.k && (d[e.k] = H);
          }
        } else x ? (d[c] = r, _(c) && (m[c] = r)) : P && (T(c, e.k) && (c.value = r), e.k && (d[e.k] = r));
      };
      if (r) {
        const D = () => {
          z(), Fa.delete(e);
        };
        D.id = -1, Fa.set(e, D), lt(D, n);
      } else
        us(e), z();
    }
  }
}
function us(e) {
  const t = Fa.get(e);
  t && (t.flags |= 8, Fa.delete(e));
}
ao().requestIdleCallback;
ao().cancelIdleCallback;
const $i = (e) => !!e.type.__asyncLoader, Pr = (e) => e.type.__isKeepAlive;
function Mu(e, t, n = _t, i = !1) {
  if (n) {
    const a = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      $n();
      const s = Or(n), c = qt(t, n, e, r);
      return s(), Pn(), c;
    });
    return i ? a.unshift(o) : a.push(o), o;
  }
}
const Tr = (e) => (t, n = _t) => {
  (!ma || e === "sp") && Mu(e, (...i) => t(...i), n);
}, Er = Tr("m"), Nu = Tr("u"), Qn = Tr(
  "bum"
), zu = /* @__PURE__ */ Symbol.for("v-ndc");
function Ee(e, t, n, i) {
  let a;
  const o = n, r = be(e);
  if (r || Fe(e)) {
    const s = r && /* @__PURE__ */ xn(e);
    let c = !1, f = !1;
    s && (c = !/* @__PURE__ */ $t(e), f = /* @__PURE__ */ Wt(e), e = so(e)), a = new Array(e.length);
    for (let d = 0, m = e.length; d < m; d++)
      a[d] = t(
        c ? f ? Gn(Pt(e[d])) : Pt(e[d]) : e[d],
        d,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      a = [];
    else {
      a = new Array(e);
      for (let s = 0; s < e; s++)
        a[s] = t(s + 1, s, void 0, o);
    }
  else if (Oe(e))
    if (e[Symbol.iterator])
      a = Array.from(
        e,
        (s, c) => t(s, c, void 0, o)
      );
    else {
      const s = Object.keys(e);
      a = new Array(s.length);
      for (let c = 0, f = s.length; c < f; c++) {
        const d = s[c];
        a[c] = t(e[d], d, c, o);
      }
    }
  else
    a = [];
  return a;
}
function _n(e, t, n, i, a, o) {
  if (n == null && (n = {}), kt.ce || kt.parent && $i(kt.parent) && kt.parent.ce) {
    const f = o != null && n.key == null ? Ye({}, n, { key: o }) : n, d = Object.keys(f).length > 0;
    return t !== "default" && (f.name = t), w(), we(
      ke,
      null,
      [v("slot", f, i && i())],
      d ? -2 : 64
    );
  }
  let r = e[t];
  r && r._c && (r._d = !1);
  const s = Sn.length;
  w();
  let c;
  try {
    const f = r && Fl(r(n)), d = n.key || o || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    f && f.key;
    c = we(
      ke,
      {
        key: (d && !Kt(d) ? d : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!f && i ? "_fb" : "")
      },
      f || (i ? i() : []),
      f && e._ === 1 ? 64 : -2
    );
  } catch (f) {
    for (let d = Sn.length; d > s; d--) Nr();
    throw f;
  } finally {
    r && r._c && (r._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Fl(e) {
  return e.some((t) => Oi(t) ? !(t.type === it || t.type === ke && !Fl(t.children)) : !0) ? e : null;
}
const tr = (e) => e ? rd(e) ? Lr(e) : tr(e.parent) : null, Qi = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ye(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => tr(e.parent),
    $root: (e) => tr(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => e.type,
    $forceUpdate: (e) => e.f || (e.f = () => {
      uo(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = co.bind(e.proxy)),
    $watch: (e) => ui
  })
), Oo = (e, t) => e !== De && !e.__isScriptSetup && Te(e, t), Ou = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: a, props: o, accessCache: r, type: s, appContext: c } = e;
    if (t[0] !== "$") {
      const y = r[t];
      if (y !== void 0)
        switch (y) {
          case 1:
            return i[t];
          case 2:
            return a[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (Oo(i, t))
          return r[t] = 1, i[t];
        if (Te(o, t))
          return r[t] = 3, o[t];
        if (n !== De && Te(n, t))
          return r[t] = 4, n[t];
        r[t] = 0;
      }
    }
    const f = Qi[t];
    let d, m;
    if (f)
      return t === "$attrs" && nt(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = s.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== De && Te(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      m = c.config.globalProperties, Te(m, t)
    )
      return m[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: a, ctx: o } = e;
    return Oo(a, t) ? (a[t] = n, !0) : Te(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: a, props: o, type: r }
  }, s) {
    let c;
    return !!(n[s] || Oo(t, s) || Te(o, s) || Te(i, s) || Te(Qi, s) || Te(a.config.globalProperties, s) || (c = r.__cssModules) && c[s]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Te(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Bl() {
  return {
    app: null,
    config: {
      isNativeTag: ol,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let Lu = 0;
function Ru(e, t) {
  return function(i, a = null) {
    Ne(i) || (i = Ye({}, i)), a != null && !Oe(a) && (a = null);
    const o = Bl(), r = /* @__PURE__ */ new WeakSet(), s = [];
    let c = !1;
    const f = o.app = {
      _uid: Lu++,
      _component: i,
      _props: a,
      _container: null,
      _context: o,
      _instance: null,
      version: gf,
      get config() {
        return o.config;
      },
      set config(d) {
      },
      use(d, ...m) {
        return r.has(d) || (d && Ne(d.install) ? (r.add(d), d.install(f, ...m)) : Ne(d) && (r.add(d), d(f, ...m))), f;
      },
      mixin(d) {
        return f;
      },
      component(d, m) {
        return m ? (o.components[d] = m, f) : o.components[d];
      },
      directive(d, m) {
        return m ? (o.directives[d] = m, f) : o.directives[d];
      },
      mount(d, m, y) {
        if (!c) {
          const _ = f._ceVNode || v(i, a);
          return _.appContext = o, y === !0 ? y = "svg" : y === !1 && (y = void 0), e(_, d, y), c = !0, f._container = d, d.__vue_app__ = f, Lr(_.component);
        }
      },
      onUnmount(d) {
        s.push(d);
      },
      unmount() {
        c && (qt(
          s,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(d, m) {
        return o.provides[d] = m, f;
      },
      runWithContext(d) {
        const m = Pi;
        Pi = f;
        try {
          return d();
        } finally {
          Pi = m;
        }
      }
    };
    return f;
  };
}
let Pi = null;
const Du = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ft(t)}Modifiers`] || e[`${Xn(t)}Modifiers`];
function Vu(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || De;
  let a = n;
  const o = t.startsWith("update:"), r = o && Du(i, t.slice(7));
  r && (r.trim && (a = n.map((d) => Fe(d) ? d.trim() : d)), r.number && (a = a.map(Rc)));
  let s, c = i[s = $o(t)] || // also try camelCase event handler (#2249)
  i[s = $o(Ft(t))];
  !c && o && (c = i[s = $o(Xn(t))]), c && qt(
    c,
    e,
    6,
    a
  );
  const f = i[s + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[s])
      return;
    e.emitted[s] = !0, qt(
      f,
      e,
      6,
      a
    );
  }
}
function Uu(e, t, n = !1) {
  const i = t.emitsCache, a = i.get(e);
  if (a !== void 0)
    return a;
  const o = e.emits;
  let r = {};
  return o ? (be(o) ? o.forEach((s) => r[s] = null) : Ye(r, o), Oe(e) && i.set(e, r), r) : (Oe(e) && i.set(e, null), null);
}
function po(e, t) {
  return !e || !to(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Te(e, t[0].toLowerCase() + t.slice(1)) || Te(e, Xn(t)) || Te(e, t));
}
function fs(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: a,
    propsOptions: [o],
    slots: r,
    attrs: s,
    emit: c,
    render: f,
    renderCache: d,
    props: m,
    data: y,
    setupState: _,
    ctx: T,
    inheritAttrs: x
  } = e, P = ja(e);
  let z, D;
  try {
    if (n.shapeFlag & 4) {
      const X = a || i, J = X;
      z = tn(
        f.call(
          J,
          X,
          d,
          m,
          _,
          y,
          T
        )
      ), D = s;
    } else {
      const X = t;
      z = tn(
        X.length > 1 ? X(
          m,
          { attrs: s, slots: r, emit: c }
        ) : X(
          m,
          null
        )
      ), D = t.props ? s : ju(s);
    }
  } catch (X) {
    Sn.length = 0, lo(X, e, 1), z = v(it);
  }
  let H = z;
  if (D && x !== !1) {
    const X = Object.keys(D), { shapeFlag: J } = H;
    X.length && J & 7 && (o && X.some(no) && (D = Hu(
      D,
      o
    )), H = Yn(H, D, !1, !0));
  }
  if (n.dirs && (H = Yn(H, null, !1, !0), H.dirs = H.dirs ? H.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const X = fo(H.type) && Ha(H) || H;
    wn(X, n.transition);
  }
  return z = H, ja(P), z;
}
function Jl(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const a = e[i];
    if (Oi(a)) {
      if (a.type !== it || a.children === "v-if") {
        if (n)
          return;
        n = a;
      }
    } else
      return;
  }
  return n;
}
const ju = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || to(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Hu = (e, t) => {
  const n = {};
  for (const i in e)
    (!no(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function Fu(e, t, n) {
  const { props: i, children: a, component: o } = e, { props: r, children: s, patchFlag: c } = t, f = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return i ? ps(i, r, f) : !!r;
    if (c & 8) {
      const d = t.dynamicProps;
      for (let m = 0; m < d.length; m++) {
        const y = d[m];
        if (Kl(r, i, y) && !po(f, y))
          return !0;
      }
    }
  } else
    return (a || s) && (!s || !s.$stable) ? !0 : i === r ? !1 : i ? r ? ps(i, r, f) : !0 : !!r;
  return !1;
}
function ps(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let a = 0; a < i.length; a++) {
    const o = i[a];
    if (!Te(e, o) || Kl(t, e, o) && !po(n, o))
      return !0;
  }
  return !1;
}
function Kl(e, t, n) {
  const i = e[n], a = t[n];
  return n === "style" && Oe(i) && Oe(a) ? !ro(i, a) : i !== a;
}
function Bu({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const a = t.subTree;
    if (a.suspense && a.suspense.activeBranch === e && (a.suspense.vnode.el = a.el = i, e = a), a === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Wl = {}, ql = () => Object.create(Wl), Gl = (e) => Object.getPrototypeOf(e) === Wl;
function Ju(e, t, n, i = !1) {
  const a = {}, o = ql();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Yl(e, t, a, o);
  for (const r in e.propsOptions[0])
    r in a || (a[r] = void 0);
  n ? e.props = i ? a : /* @__PURE__ */ uu(a) : e.type.props ? e.props = a : e.props = o, e.attrs = o;
}
function Ku(e, t, n, i) {
  const {
    props: a,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, s = /* @__PURE__ */ Se(a), [c] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const d = e.vnode.dynamicProps;
      for (let m = 0; m < d.length; m++) {
        let y = d[m];
        if (po(e.emitsOptions, y))
          continue;
        const _ = t[y];
        if (c)
          if (Te(o, y))
            _ !== o[y] && (o[y] = _, f = !0);
          else {
            const T = Ft(y);
            a[T] = nr(
              c,
              s,
              T,
              _,
              e,
              !1
            );
          }
        else
          _ !== o[y] && (o[y] = _, f = !0);
      }
    }
  } else {
    Yl(e, t, a, o) && (f = !0);
    let d;
    for (const m in s)
      (!t || // for camelCase
      !Te(t, m) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = Xn(m)) === m || !Te(t, d))) && (c ? n && // for camelCase
      (n[m] !== void 0 || // for kebab-case
      n[d] !== void 0) && (a[m] = nr(
        c,
        s,
        m,
        void 0,
        e,
        !0
      )) : delete a[m]);
    if (o !== s)
      for (const m in o)
        (!t || !Te(t, m)) && (delete o[m], f = !0);
  }
  f && vn(e.attrs, "set", "");
}
function Yl(e, t, n, i) {
  const [a, o] = e.propsOptions;
  let r = !1, s;
  if (t)
    for (let c in t) {
      if (Gi(c))
        continue;
      const f = t[c];
      let d;
      a && Te(a, d = Ft(c)) ? !o || !o.includes(d) ? n[d] = f : (s || (s = {}))[d] = f : po(e.emitsOptions, c) || (!(c in i) || f !== i[c]) && (i[c] = f, r = !0);
    }
  if (o) {
    const c = /* @__PURE__ */ Se(n), f = s || De;
    for (let d = 0; d < o.length; d++) {
      const m = o[d];
      n[m] = nr(
        a,
        c,
        m,
        f[m],
        e,
        !Te(f, m)
      );
    }
  }
  return r;
}
function nr(e, t, n, i, a, o) {
  const r = e[n];
  if (r != null) {
    const s = Te(r, "default");
    if (s && i === void 0) {
      const c = r.default;
      if (r.type !== Function && !r.skipFactory && Ne(c)) {
        const { propsDefaults: f } = a;
        if (n in f)
          i = f[n];
        else {
          const d = Or(a);
          i = f[n] = c.call(
            null,
            t
          ), d();
        }
      } else
        i = c;
      a.ce && a.ce._setProp(n, i);
    }
    r[
      0
      /* shouldCast */
    ] && (o && !s ? i = !1 : r[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === Xn(n)) && (i = !0));
  }
  return i;
}
function Wu(e, t, n = !1) {
  const i = t.propsCache, a = i.get(e);
  if (a)
    return a;
  const o = e.props, r = {}, s = [];
  if (!o)
    return Oe(e) && i.set(e, di), di;
  if (be(o))
    for (let f = 0; f < o.length; f++) {
      const d = Ft(o[f]);
      ms(d) && (r[d] = De);
    }
  else if (o)
    for (const f in o) {
      const d = Ft(f);
      if (ms(d)) {
        const m = o[f], y = r[d] = be(m) || Ne(m) ? { type: m } : Ye({}, m), _ = y.type;
        let T = !1, x = !0;
        if (be(_))
          for (let P = 0; P < _.length; ++P) {
            const z = _[P], D = Ne(z) && z.name;
            if (D === "Boolean") {
              T = !0;
              break;
            } else D === "String" && (x = !1);
          }
        else
          T = Ne(_) && _.name === "Boolean";
        y[
          0
          /* shouldCast */
        ] = T, y[
          1
          /* shouldCastTrue */
        ] = x, (T || Te(y, "default")) && s.push(d);
      }
    }
  const c = [r, s];
  return Oe(e) && i.set(e, c), c;
}
function ms(e) {
  return e[0] !== "$" && !Gi(e);
}
const Ar = (e) => e === "_" || e === "_ctx" || e === "$stable", Mr = (e) => be(e) ? e.map(tn) : [tn(e)], qu = (e, t, n) => {
  if (t._n)
    return t;
  const i = Q((...a) => Mr(t(...a)), n);
  return i._c = !1, i;
}, Zl = (e, t, n) => {
  const i = e._ctx;
  for (const a in e) {
    if (Ar(a)) continue;
    const o = e[a];
    if (Ne(o))
      t[a] = qu(a, o, i);
    else if (o != null) {
      const r = Mr(o);
      t[a] = () => r;
    }
  }
}, Xl = (e, t) => {
  const n = Mr(t);
  e.slots.default = () => n;
}, Ql = (e, t, n) => {
  for (const i in t)
    (n || !Ar(i)) && (e[i] = t[i]);
}, Gu = (e, t, n) => {
  const i = e.slots = ql();
  if (e.vnode.shapeFlag & 32) {
    const a = t._;
    a ? (Ql(i, t, n), n && ul(i, "_", a, !0)) : Zl(t, i);
  } else t && Xl(e, t);
}, Yu = (e, t, n) => {
  const { vnode: i, slots: a } = e;
  let o = !0, r = De;
  if (i.shapeFlag & 32) {
    const s = t._;
    s ? n && s === 1 ? o = !1 : Ql(a, t, n) : (o = !t.$stable, Zl(t, a)), r = t;
  } else t && (Xl(e, t), r = { default: 1 });
  if (o)
    for (const s in a)
      !Ar(s) && r[s] == null && delete a[s];
}, lt = nf;
function Zu(e) {
  return Xu(e);
}
function Xu(e, t) {
  const n = ao();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: a,
    patchProp: o,
    createElement: r,
    createText: s,
    createComment: c,
    setText: f,
    setElementText: d,
    parentNode: m,
    nextSibling: y,
    setScopeId: _ = ui,
    insertStaticContent: T
  } = e, x = (g, u, h, K = null, Z = null, ne = null, ie = void 0, A = null, S = !!u.dynamicChildren) => {
    if (g === u)
      return;
    g && !si(g, u) && (K = je(g), R(g, Z, ne, !0), g = null), u.patchFlag === -2 && (S = !1, u.dynamicChildren = null), u.dynamicChildren && g && g.dynamicChildren && g.dynamicChildren.hasOnce && (u.dynamicChildren === di && (u.dynamicChildren = []), u.dynamicChildren.hasOnce = !0);
    const { type: I, ref: oe, shapeFlag: W } = u;
    switch (I) {
      case mo:
        P(g, u, h, K);
        break;
      case it:
        z(g, u, h, K);
        break;
      case Ro:
        g == null && D(u, h, K, ie);
        break;
      case ke:
        j(
          g,
          u,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S
        );
        break;
      default:
        W & 1 ? J(
          g,
          u,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S
        ) : W & 6 ? U(
          g,
          u,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S
        ) : (W & 64 || W & 128) && I.process(
          g,
          u,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S,
          Xe
        );
    }
    oe != null && Z ? Xi(oe, g && g.ref, ne, u || g, !u) : oe == null && g && g.ref != null && Xi(g.ref, null, ne, g, !0);
  }, P = (g, u, h, K) => {
    if (g == null)
      i(
        u.el = s(u.children),
        h,
        K
      );
    else {
      const Z = u.el = g.el;
      u.children !== g.children && f(Z, u.children);
    }
  }, z = (g, u, h, K) => {
    g == null ? i(
      u.el = c(u.children || ""),
      h,
      K
    ) : u.el = g.el;
  }, D = (g, u, h, K) => {
    [g.el, g.anchor] = T(
      g.children,
      u,
      h,
      K,
      g.el,
      g.anchor
    );
  }, H = ({ el: g, anchor: u }, h, K) => {
    let Z;
    for (; g && g !== u; )
      Z = y(g), i(g, h, K), g = Z;
    i(u, h, K);
  }, X = ({ el: g, anchor: u }) => {
    let h;
    for (; g && g !== u; )
      h = y(g), a(g), g = h;
    a(u);
  }, J = (g, u, h, K, Z, ne, ie, A, S) => {
    if (u.type === "svg" ? ie = "svg" : u.type === "math" && (ie = "mathml"), g == null)
      V(
        u,
        h,
        K,
        Z,
        ne,
        ie,
        A,
        S
      );
    else {
      const I = g.el && g.el._isVueCE ? g.el : null;
      try {
        I && I._beginPatch(), Y(
          g,
          u,
          Z,
          ne,
          ie,
          A,
          S
        );
      } finally {
        I && I._endPatch();
      }
    }
  }, V = (g, u, h, K, Z, ne, ie, A) => {
    let S, I;
    const { props: oe, shapeFlag: W, transition: G, dirs: ce } = g;
    if (S = g.el = r(
      g.type,
      ne,
      oe && oe.is,
      oe
    ), W & 8 ? d(S, g.children) : W & 16 && re(
      g.children,
      S,
      null,
      K,
      Z,
      Lo(g, ne),
      ie,
      A
    ), ce && ni(g, null, K, "created"), F(S, g, g.scopeId, ie, K), oe) {
      for (const ve in oe)
        ve !== "value" && !Gi(ve) && o(S, ve, null, oe[ve], ne, K);
      "value" in oe && o(S, "value", null, oe.value, ne), (I = oe.onVnodeBeforeMount) && Xt(I, K, g);
    }
    ce && ni(g, null, K, "beforeMount");
    const he = Qu(Z, G);
    he ? G.beforeEnter(S) : G && !G.persisted && (S[tf] = !0), i(S, u, h), ((I = oe && oe.onVnodeMounted) || he || ce) && lt(() => {
      try {
        I && Xt(I, K, g), he && G.enter(S), ce && ni(g, null, K, "mounted");
      } finally {
      }
    }, Z);
  }, F = (g, u, h, K, Z) => {
    if (h && _(g, h), K)
      for (let ne = 0; ne < K.length; ne++)
        _(g, K[ne]);
    if (Z) {
      let ne = Z.subTree;
      if (u === ne || nd(ne.type) && (ne.ssContent === u || ne.ssFallback === u)) {
        const ie = Z.vnode;
        F(
          g,
          ie,
          ie.scopeId,
          ie.slotScopeIds,
          Z.parent
        );
      }
    }
  }, re = (g, u, h, K, Z, ne, ie, A, S = 0) => {
    for (let I = S; I < g.length; I++) {
      const oe = g[I] = A ? hn(g[I]) : tn(g[I]);
      x(
        null,
        oe,
        u,
        h,
        K,
        Z,
        ne,
        ie,
        A
      );
    }
  }, Y = (g, u, h, K, Z, ne, ie) => {
    const A = u.el = g.el;
    let { patchFlag: S, dynamicChildren: I, dirs: oe } = u;
    S |= g.patchFlag & 16;
    const W = g.props || De, G = u.props || De;
    let ce;
    if (h && ii(h, !1), (ce = G.onVnodeBeforeUpdate) && Xt(ce, h, u, g), oe && ni(u, g, h, "beforeUpdate"), h && ii(h, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    I && (!g.dynamicChildren || g.dynamicChildren.length !== I.length) && (S = 0, ie = !1, I = null), (W.innerHTML && G.innerHTML == null || W.textContent && G.textContent == null) && d(A, ""), I ? te(
      g.dynamicChildren,
      I,
      A,
      h,
      K,
      Lo(u, Z),
      ne
    ) : ie || se(
      g,
      u,
      A,
      null,
      h,
      K,
      Lo(u, Z),
      ne,
      !1
    ), S > 0) {
      if (S & 16)
        B(A, W, G, h, Z);
      else if (S & 2 && W.class !== G.class && o(A, "class", null, G.class, Z), S & 4 && o(A, "style", W.style, G.style, Z), S & 8) {
        const he = u.dynamicProps;
        for (let ve = 0; ve < he.length; ve++) {
          const _e = he[ve], Be = W[_e], Qe = G[_e];
          (Qe !== Be || _e === "value") && o(A, _e, Be, Qe, Z, h);
        }
      }
      S & 1 && g.children !== u.children && d(A, u.children);
    } else !ie && I == null && B(A, W, G, h, Z);
    ((ce = G.onVnodeUpdated) || oe) && lt(() => {
      ce && Xt(ce, h, u, g), oe && ni(u, g, h, "updated");
    }, K);
  }, te = (g, u, h, K, Z, ne, ie) => {
    for (let A = 0; A < u.length; A++) {
      const S = g[A], I = u[A], oe = S.el || ea(S), W = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        oe && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (S.type === ke || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !si(S, I) || // - In the case of a component, it could contain anything.
        S.shapeFlag & 198) ? m(oe) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          h
        )
      );
      x(
        S,
        I,
        W,
        null,
        K,
        Z,
        ne,
        ie,
        !0
      );
    }
  }, B = (g, u, h, K, Z) => {
    if (u !== h) {
      if (u !== De)
        for (const ne in u)
          !Gi(ne) && !(ne in h) && o(
            g,
            ne,
            u[ne],
            null,
            Z,
            K
          );
      for (const ne in h) {
        if (Gi(ne)) continue;
        const ie = h[ne], A = u[ne];
        ie !== A && ne !== "value" && o(g, ne, A, ie, Z, K);
      }
      "value" in h && o(g, "value", u.value, h.value, Z);
    }
  }, j = (g, u, h, K, Z, ne, ie, A, S) => {
    const I = u.el = g ? g.el : s(""), oe = u.anchor = g ? g.anchor : s("");
    let { patchFlag: W, dynamicChildren: G, slotScopeIds: ce } = u;
    ce && (A = A ? A.concat(ce) : ce), g == null ? (i(I, h, K), i(oe, h, K), re(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      u.children || [],
      h,
      oe,
      Z,
      ne,
      ie,
      A,
      S
    )) : W > 0 && W & 64 && G && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    g.dynamicChildren && g.dynamicChildren.length === G.length ? (te(
      g.dynamicChildren,
      G,
      h,
      Z,
      ne,
      ie,
      A
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (u.key != null || Z && u === Z.subTree) && ed(
      g,
      u,
      !0
      /* shallow */
    )) : se(
      g,
      u,
      h,
      oe,
      Z,
      ne,
      ie,
      A,
      S
    );
  }, U = (g, u, h, K, Z, ne, ie, A, S) => {
    u.slotScopeIds = A, g == null ? u.shapeFlag & 512 ? Z.ctx.activate(
      u,
      h,
      K,
      ie,
      S
    ) : C(
      u,
      h,
      K,
      Z,
      ne,
      ie,
      S
    ) : k(g, u, S);
  }, C = (g, u, h, K, Z, ne, ie) => {
    const A = g.component = df(
      g,
      K,
      Z
    );
    if (Pr(g) && (A.ctx.renderer = Xe), cf(A, !1, ie), A.asyncDep) {
      if (Z && Z.registerDep(
        A,
        b,
        ie,
        ne
      ), !g.el) {
        const S = A.subTree = v(it);
        z(null, S, u, h), g.placeholder = S.el;
      }
    } else
      b(
        A,
        g,
        u,
        h,
        Z,
        ne,
        ie
      );
  }, k = (g, u, h) => {
    const K = u.component = g.component;
    if (Fu(g, u, h))
      if (K.asyncDep && !K.asyncResolved) {
        u.el = g.el, u.placeholder = g.placeholder, E(K, u, h);
        return;
      } else
        K.next = u, K.update();
    else
      u.el = g.el, u.placeholder = g.placeholder, K.vnode = u;
  }, b = (g, u, h, K, Z, ne, ie) => {
    const A = () => {
      if (g.isMounted) {
        let { next: W, bu: G, u: ce, parent: he, vnode: ve } = g;
        {
          const Yt = td(g);
          if (Yt) {
            W && (W.el = ve.el, E(g, W, ie)), Yt.asyncDep.then(() => {
              const un = () => {
                g.job.flags & 8 || (Z && Z.pendingBranch ? lt(un, Z) : I());
              };
              un.flags = 48, lt(un, Z);
            });
            return;
          }
        }
        let _e = W, Be;
        ii(g, !1), W ? (W.el = ve.el, E(g, W, ie)) : W = ve, G && Po(G), (Be = W.props && W.props.onVnodeBeforeUpdate) && Xt(Be, he, W, ve), ii(g, !0);
        const Qe = fs(g), Lt = g.subTree;
        g.subTree = Qe, x(
          Lt,
          Qe,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          m(
            Lt.el || ea(Lt)
          ),
          // anchor may have changed if it's in a fragment
          je(Lt),
          g,
          Z,
          ne
        ), W.el = Qe.el, _e === null && Bu(g, Qe.el), ce && lt(ce, Z), (Be = W.props && W.props.onVnodeUpdated) && lt(
          () => Xt(Be, he, W, ve),
          Z
        );
      } else {
        let W;
        const { el: G, props: ce } = u, { bm: he, m: ve, parent: _e, root: Be, type: Qe } = g, Lt = $i(u);
        ii(g, !1), he && Po(he), !Lt && (W = ce && ce.onVnodeBeforeMount) && Xt(W, _e, u), ii(g, !0);
        {
          Be.ce && Be.ce._hasShadowRoot() && Be.ce._injectChildStyle(
            Qe,
            g.parent ? g.parent.type : void 0
          );
          const Yt = g.subTree = fs(g);
          x(
            null,
            Yt,
            h,
            K,
            g,
            Z,
            ne
          ), u.el = Yt.el;
        }
        if (ve && lt(ve, Z), !Lt && (W = ce && ce.onVnodeMounted)) {
          const Yt = u;
          lt(
            () => Xt(W, _e, Yt),
            Z
          );
        }
        (u.shapeFlag & 256 || _e && $i(_e.vnode) && _e.vnode.shapeFlag & 256) && g.a && lt(g.a, Z), g.isMounted = !0, u = h = K = null;
      }
    };
    g.scope.on();
    const S = g.effect = new hl(A);
    g.scope.off();
    const I = g.update = S.run.bind(S), oe = g.job = S.runIfDirty.bind(S);
    oe.i = g, oe.id = g.uid, S.scheduler = () => uo(oe), ii(g, !0), I();
  }, E = (g, u, h) => {
    u.component = g;
    const K = g.vnode.props;
    g.vnode = u, g.next = null, Ku(g, u.props, K, h), Yu(g, u.children, h), $n(), Ol(g), Pn();
  }, se = (g, u, h, K, Z, ne, ie, A, S = !1) => {
    const I = g && g.children, oe = g ? g.shapeFlag : 0, W = u.children, { patchFlag: G, shapeFlag: ce } = u;
    if (G > 0) {
      if (G & 128) {
        L(
          I,
          W,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S
        );
        return;
      } else if (G & 256) {
        me(
          I,
          W,
          h,
          K,
          Z,
          ne,
          ie,
          A,
          S
        );
        return;
      }
    }
    ce & 8 ? (oe & 16 && Ie(I, Z, ne), W !== I && d(h, W)) : oe & 16 ? ce & 16 ? L(
      I,
      W,
      h,
      K,
      Z,
      ne,
      ie,
      A,
      S
    ) : Ie(I, Z, ne, !0) : (oe & 8 && d(h, ""), ce & 16 && re(
      W,
      h,
      K,
      Z,
      ne,
      ie,
      A,
      S
    ));
  }, me = (g, u, h, K, Z, ne, ie, A, S) => {
    g = g || di, u = u || di;
    const I = g.length, oe = u.length, W = Math.min(I, oe);
    let G;
    for (G = 0; G < W; G++) {
      const ce = u[G] = S ? hn(u[G]) : tn(u[G]);
      x(
        g[G],
        ce,
        h,
        null,
        Z,
        ne,
        ie,
        A,
        S
      );
    }
    I > oe ? Ie(
      g,
      Z,
      ne,
      !0,
      !1,
      W
    ) : re(
      u,
      h,
      K,
      Z,
      ne,
      ie,
      A,
      S,
      W
    );
  }, L = (g, u, h, K, Z, ne, ie, A, S) => {
    let I = 0;
    const oe = u.length;
    let W = g.length - 1, G = oe - 1;
    for (; I <= W && I <= G; ) {
      const ce = g[I], he = u[I] = S ? hn(u[I]) : tn(u[I]);
      if (si(ce, he))
        x(
          ce,
          he,
          h,
          null,
          Z,
          ne,
          ie,
          A,
          S
        );
      else
        break;
      I++;
    }
    for (; I <= W && I <= G; ) {
      const ce = g[W], he = u[G] = S ? hn(u[G]) : tn(u[G]);
      if (si(ce, he))
        x(
          ce,
          he,
          h,
          null,
          Z,
          ne,
          ie,
          A,
          S
        );
      else
        break;
      W--, G--;
    }
    if (I > W) {
      if (I <= G) {
        const ce = G + 1, he = ce < oe ? u[ce].el : K;
        for (; I <= G; )
          x(
            null,
            u[I] = S ? hn(u[I]) : tn(u[I]),
            h,
            he,
            Z,
            ne,
            ie,
            A,
            S
          ), I++;
      }
    } else if (I > G)
      for (; I <= W; )
        R(g[I], Z, ne, !0), I++;
    else {
      const ce = I, he = I, ve = /* @__PURE__ */ new Map();
      for (I = he; I <= G; I++) {
        const vt = u[I] = S ? hn(u[I]) : tn(u[I]);
        vt.key != null && ve.set(vt.key, I);
      }
      let _e, Be = 0;
      const Qe = G - he + 1;
      let Lt = !1, Yt = 0;
      const un = new Array(Qe);
      for (I = 0; I < Qe; I++) un[I] = 0;
      for (I = ce; I <= W; I++) {
        const vt = g[I];
        if (Be >= Qe) {
          R(vt, Z, ne, !0);
          continue;
        }
        let Zt;
        if (vt.key != null)
          Zt = ve.get(vt.key);
        else
          for (_e = he; _e <= G; _e++)
            if (un[_e - he] === 0 && si(vt, u[_e])) {
              Zt = _e;
              break;
            }
        Zt === void 0 ? R(vt, Z, ne, !0) : (un[Zt - he] = I + 1, Zt >= Yt ? Yt = Zt : Lt = !0, x(
          vt,
          u[Zt],
          h,
          null,
          Z,
          ne,
          ie,
          A,
          S
        ), Be++);
      }
      const Qr = Lt ? ef(un) : di;
      for (_e = Qr.length - 1, I = Qe - 1; I >= 0; I--) {
        const vt = he + I, Zt = u[vt], es = u[vt + 1], ts = vt + 1 < oe ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          es.el || ea(es)
        ) : K;
        un[I] === 0 ? x(
          null,
          Zt,
          h,
          ts,
          Z,
          ne,
          ie,
          A,
          S
        ) : Lt && (_e < 0 || I !== Qr[_e] ? M(Zt, h, ts, 2) : _e--);
      }
    }
  }, M = (g, u, h, K, Z = null) => {
    const { el: ne, type: ie, transition: A, children: S, shapeFlag: I } = g;
    if (I & 6) {
      M(g.component.subTree, u, h, K);
      return;
    }
    if (I & 128) {
      g.suspense.move(u, h, K);
      return;
    }
    if (I & 64) {
      ie.move(g, u, h, Xe);
      return;
    }
    if (ie === ke) {
      i(ne, u, h);
      for (let W = 0; W < S.length; W++)
        M(S[W], u, h, K);
      i(g.anchor, u, h);
      return;
    }
    if (ie === Ro) {
      H(g, u, h);
      return;
    }
    if (K !== 2 && I & 1 && A)
      if (K === 0)
        A.persisted && !ne[yt] ? i(ne, u, h) : (A.beforeEnter(ne), i(ne, u, h), lt(() => A.enter(ne), Z));
      else {
        const { leave: W, delayLeave: G, afterLeave: ce } = A, he = () => {
          g.ctx.isUnmounted ? a(ne) : i(ne, u, h);
        }, ve = () => {
          const _e = ne._isLeaving || !!ne[yt];
          ne._isLeaving && ne[yt](
            !0
            /* cancelled */
          ), A.persisted && !_e ? he() : W(ne, () => {
            he(), ce && ce();
          });
        };
        G ? G(ne, he, ve) : ve();
      }
    else
      i(ne, u, h);
  }, R = (g, u, h, K = !1, Z = !1) => {
    const {
      type: ne,
      props: ie,
      ref: A,
      children: S,
      dynamicChildren: I,
      shapeFlag: oe,
      patchFlag: W,
      dirs: G,
      cacheIndex: ce,
      memo: he
    } = g;
    if ((W === -2 || I && I.hasOnce) && (Z = !1), A != null && ($n(), Xi(A, null, h, g, !0), Pn()), ce != null && (!g.ctx || g.ctx === u) && (u.renderCache[ce] = void 0), oe & 256 && u.ctx.deactivate(g))
      return;
    const ve = oe & 1 && G, _e = !$i(g);
    let Be;
    if (_e && (Be = ie && ie.onVnodeBeforeUnmount) && Xt(Be, u, g), oe & 6)
      xe(g.component, h, K);
    else {
      if (oe & 128) {
        g.suspense.unmount(h, K);
        return;
      }
      ve && ni(g, null, u, "beforeUnmount"), oe & 64 ? g.type.remove(
        g,
        u,
        h,
        Xe,
        K
      ) : I && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !I.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (ne !== ke || W > 0 && W & 64) ? Ie(
        I,
        u,
        h,
        !1,
        !0
      ) : (ne === ke && W & 384 || !Z && oe & 16) && Ie(S, u, h), K && ue(g);
    }
    const Qe = he != null && ce == null;
    (_e && (Be = ie && ie.onVnodeUnmounted) || ve || Qe) && lt(() => {
      Be && Xt(Be, u, g), ve && ni(g, null, u, "unmounted"), Qe && (g.el = null);
    }, h);
  }, ue = (g) => {
    const { type: u, el: h, anchor: K, transition: Z } = g, ne = u === ke;
    if (ne && !Z) {
      ge(h, K);
      return;
    }
    if (u === Ro) {
      X(g), Z && !Z.persisted && Z.afterLeave && Z.afterLeave();
      return;
    }
    const ie = ne ? ua(g) : g, A = () => {
      ne ? m(h) && ge(h, K) : a(h), Z && !Z.persisted && Z.afterLeave && Z.afterLeave();
    };
    if (ie && ie.shapeFlag & 1 && Z && !Z.persisted) {
      const { leave: S, delayLeave: I } = Z, oe = ie.el, W = () => S(oe, A);
      I ? I(oe, A, W) : W();
    } else
      A();
  }, ge = (g, u) => {
    let h;
    for (; g !== u; )
      h = y(g), a(g), g = h;
    a(u);
  }, xe = (g, u, h) => {
    const { bum: K, scope: Z, job: ne, subTree: ie, um: A, m: S, a: I } = g;
    gs(S), gs(I), K && Po(K), Z.stop(), ne ? (ne.flags |= 8, R(ie, g, u, h)) : ie && (ie.transition = g.vnode.transition, R(ie, g, u, h)), A && lt(A, u);
    const oe = () => {
      g.isUnmounted = !0;
    };
    oe.flags = 16, lt(oe, u);
  }, Ie = (g, u, h, K = !1, Z = !1, ne = 0) => {
    for (let ie = ne; ie < g.length; ie++)
      R(g[ie], u, h, K, Z);
  }, je = (g) => {
    if (g.shapeFlag & 6)
      return je(g.component.subTree);
    if (g.shapeFlag & 128)
      return g.suspense.next();
    const u = y(g.anchor || g.el), h = u && u[Pu];
    return h ? y(h) : u;
  }, Re = (g, u, h) => {
    const K = g && u._vnode ? void 0 : g && g.component ? g.component.uid : lf();
    _u(() => {
      g == null ? u._vnode && R(u._vnode, null, null, !0) : x(
        u._vnode || null,
        g,
        u,
        null,
        null,
        null,
        h
      ), u._vnode = g;
    }, K);
  }, Xe = {
    p: x,
    um: R,
    m: M,
    r: ue,
    mt: C,
    mc: re,
    pc: se,
    pbc: te,
    n: je,
    o: e
  };
  return {
    render: Re,
    hydrate: void 0,
    createApp: Ru(Re)
  };
}
function Lo({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ii({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Qu(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function ed(e, t, n = !1) {
  const i = e.children, a = t.children;
  if (be(i) && be(a))
    for (let o = 0; o < i.length; o++) {
      const r = i[o];
      let s = a[o];
      s.shapeFlag & 1 && !s.dynamicChildren && ((s.patchFlag <= 0 || s.patchFlag === 32) && (s = a[o] = hn(a[o]), s.el = r.el), !n && s.patchFlag !== -2 && ed(r, s)), s.type === mo && (s.patchFlag === -1 && (s = a[o] = hn(s)), s.el = r.el), s.type === it && !s.el && (s.el = r.el);
    }
}
function ef(e) {
  const t = e.slice(), n = [0];
  let i, a, o, r, s;
  const c = e.length;
  for (i = 0; i < c; i++) {
    const f = e[i];
    if (f !== 0) {
      if (a = n[n.length - 1], e[a] < f) {
        t[i] = a, n.push(i);
        continue;
      }
      for (o = 0, r = n.length - 1; o < r; )
        s = o + r >> 1, e[n[s]] < f ? o = s + 1 : r = s;
      f < e[n[o]] && (o > 0 && (t[i] = n[o - 1]), n[o] = i);
    }
  }
  for (o = n.length, r = n[o - 1]; o-- > 0; )
    n[o] = r, r = t[r];
  return n;
}
function td(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : td(t);
}
function gs(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function ea(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return ea(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? ea(n.activeBranch) : null;
}
const nd = (e) => e.__isSuspense, tf = /* @__PURE__ */ Symbol("_deferredEnter");
function nf(e, t) {
  t && t.pendingBranch ? be(e) ? t.effects.push(...e) : t.effects.push(e) : wu(e);
}
const ke = /* @__PURE__ */ Symbol.for("v-fgt"), mo = /* @__PURE__ */ Symbol.for("v-txt"), it = /* @__PURE__ */ Symbol.for("v-cmt"), Ro = /* @__PURE__ */ Symbol.for("v-stc"), Sn = [];
let It = null;
function w(e = !1) {
  Sn.push(It = e ? null : []);
}
function Nr() {
  Sn.pop(), It = Sn[Sn.length - 1] || null;
}
let fa = 1;
function Ba(e, t = !1) {
  fa += e, e < 0 && It && t && (It.hasOnce = !0);
}
function id(e) {
  return e.dynamicChildren = fa > 0 ? It || di : null, Nr(), fa > 0 && It && It.push(e), e;
}
function $(e, t, n, i, a, o) {
  return id(
    l(
      e,
      t,
      n,
      i,
      a,
      o,
      !0
    )
  );
}
function we(e, t, n, i, a) {
  return id(
    v(
      e,
      t,
      n,
      i,
      a,
      !0
    )
  );
}
function Oi(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function si(e, t) {
  return e.type === t.type && e.key === t.key;
}
const ad = ({ key: e }) => e ?? null, Oa = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Fe(e) || /* @__PURE__ */ rt(e) || Ne(e) ? { i: kt, r: e, k: t, f: !!n } : e : null);
function l(e, t = null, n = null, i = 0, a = null, o = e === ke ? 0 : 1, r = !1, s = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && ad(t),
    ref: t && Oa(t),
    scopeId: Dl,
    slotScopeIds: null,
    children: n,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: o,
    patchFlag: i,
    dynamicProps: a,
    dynamicChildren: null,
    appContext: null,
    ctx: kt
  };
  return s ? (Ja(c, n), o & 128 && e.normalize(c)) : n && (c.shapeFlag |= Fe(n) ? 8 : 16), fa > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  It && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && It.push(c), c;
}
const v = af;
function af(e, t = null, n = null, i = 0, a = null, o = !1) {
  if ((!e || e === zu) && (e = it), Oi(e)) {
    const s = Yn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Ja(s, n), fa > 0 && !o && It && (s.shapeFlag & 6 ? It[It.indexOf(e)] = s : It.push(s)), s.patchFlag = -2, s;
  }
  if (mf(e) && (e = e.__vccOpts), t) {
    t = of(t);
    let { class: s, style: c } = t;
    s && !Fe(s) && (t.class = fe(s)), Oe(c) && (/* @__PURE__ */ Cr(c) && !be(c) && (c = Ye({}, c)), t.style = oo(c));
  }
  const r = Fe(e) ? 1 : nd(e) ? 128 : fo(e) ? 64 : Oe(e) ? 4 : Ne(e) ? 2 : 0;
  return l(
    e,
    t,
    n,
    i,
    a,
    r,
    o,
    !0
  );
}
function of(e) {
  return e ? /* @__PURE__ */ Cr(e) ? Ye({}, e) : Gl(e) ? Ye({}, e[ld] || e) : e : null;
}
function Yn(e, t, n = !1, i = !1) {
  const { props: a, ref: o, patchFlag: r, children: s, transition: c } = e, f = t ? rf(a || {}, t) : a, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && ad(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? be(o) ? o.concat(Oa(t)) : [o, Oa(t)] : Oa(t)
    ) : o,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: s,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== ke ? r === -1 ? 16 : r | 16 : r,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: c,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Yn(e.ssContent),
    ssFallback: e.ssFallback && Yn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && i && wn(
    d,
    c.clone(d)
  ), d;
}
function ye(e = " ", t = 0) {
  return v(mo, null, e, t);
}
function q(e = "", t = !1) {
  return t ? (w(), we(it, null, e)) : v(it, null, e);
}
function tn(e) {
  return e == null || typeof e == "boolean" ? v(it) : be(e) ? v(
    ke,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Oi(e) ? hn(e) : v(mo, null, String(e));
}
function hn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Yn(e);
}
function Ja(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (be(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const a = t.default;
      a && (a._c && (a._d = !1), Ja(e, a()), a._c && (a._d = !0));
      return;
    } else {
      n = 32;
      const a = t._;
      !a && !Gl(t) ? t._ctx = kt : a === 3 && kt && (kt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Ne(t)) {
    if (i & 65) {
      Ja(e, { default: t });
      return;
    }
    t = { default: t, _ctx: kt }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [ye(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function rf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const a in i)
      if (a === "class")
        t.class !== i.class && (t.class = fe([t.class, i.class]));
      else if (a === "style")
        t.style = oo([t.style, i.style]);
      else if (to(a)) {
        const o = t[a], r = i[a];
        r && o !== r && !(be(o) && o.includes(r)) ? t[a] = o ? [].concat(o, r) : r : r == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !no(a) && (t[a] = r);
      } else a !== "" && (t[a] = i[a]);
  }
  return t;
}
function Xt(e, t, n, i = null) {
  qt(e, t, 7, [
    n,
    i
  ]);
}
const sf = /* @__PURE__ */ Bl();
let od = 0;
function lf() {
  return od;
}
function df(e, t, n) {
  const i = e.type, a = (t ? t.appContext : e.appContext) || sf, o = {
    uid: od++,
    vnode: e,
    type: i,
    parent: t,
    appContext: a,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new gl(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(a.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Wu(i, a),
    emitsOptions: Uu(i, a),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: De,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: De,
    data: De,
    props: De,
    attrs: De,
    slots: De,
    refs: De,
    setupState: De,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Vu.bind(null, o), e.ce && e.ce(o), o;
}
let _t = null;
const zr = () => _t || kt;
let Ka, pa;
{
  const e = ao(), t = (n, i) => {
    let a;
    return (a = e[n]) || (a = e[n] = []), a.push(i), (o) => {
      a.length > 1 ? a.forEach((r) => r(o)) : a[0](o);
    };
  };
  Ka = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => _t = n
  ), pa = t(
    "__VUE_SSR_SETTERS__",
    (n) => ma = n
  );
}
const Or = (e) => {
  const t = _t;
  return Ka(e), e.scope.on(), () => {
    e.scope.off(), Ka(t);
  };
}, ks = () => {
  _t && _t.scope.off(), Ka(null);
};
function rd(e) {
  return e.vnode.shapeFlag & 4;
}
let ma = !1;
function cf(e, t = !1, n = !1) {
  t && pa(t);
  const { props: i, children: a } = e.vnode, o = rd(e);
  Ju(e, i, o, t), Gu(e, a, n || t);
  const r = o ? uf(e, t) : void 0;
  return t && pa(!1), r;
}
function uf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ou);
  const { setup: i } = n;
  if (i) {
    $n();
    const a = e.setupContext = i.length > 1 ? pf(e) : null, o = Or(e), r = ya(
      i,
      e,
      0,
      [
        e.props,
        a
      ]
    ), s = sl(r);
    if (Pn(), o(), (s || e.sp) && !$i(e) && Au(e), s) {
      if (r.then(ks, ks), t)
        return r.then((c) => {
          pa(!0);
          try {
            hs(e, c, t);
          } finally {
            pa(!1);
          }
        }).catch((c) => {
          lo(c, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = r;
    } else
      hs(e, r);
  } else
    sd(e);
}
function hs(e, t, n) {
  Ne(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Oe(t) && (e.setupState = Ml(t)), sd(e);
}
function sd(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || ui);
}
const ld = /* @__PURE__ */ Symbol(), ff = {
  get(e, t) {
    return nt(e, "get", ""), t === ld ? e : e[t];
  }
};
function pf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, ff),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Lr(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ml(fu(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Qi)
        return Qi[n](e);
    },
    has(t, n) {
      return n in t || n in Qi;
    }
  })) : e.proxy;
}
function mf(e) {
  return Ne(e) && "__vccOpts" in e;
}
const le = (e, t) => /* @__PURE__ */ hu(e, t, ma);
function dd(e, t, n) {
  try {
    Ba(-1);
    const i = arguments.length;
    return i === 2 ? Oe(t) && !be(t) ? Oi(t) ? v(e, null, [t]) : v(e, t) : v(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && Oi(n) && (n = [n]), v(e, t, n));
  } finally {
    Ba(1);
  }
}
const gf = "3.5.47";
/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ir;
const vs = typeof window < "u" && window.trustedTypes;
if (vs)
  try {
    ir = /* @__PURE__ */ vs.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const cd = ir ? (e) => ir.createHTML(e) : (e) => e, kf = "http://www.w3.org/2000/svg", hf = "http://www.w3.org/1998/Math/MathML", mn = typeof document < "u" ? document : null, bs = mn && /* @__PURE__ */ mn.createElement("template"), vf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const a = t === "svg" ? mn.createElementNS(kf, e) : t === "mathml" ? mn.createElementNS(hf, e) : n ? mn.createElement(e, { is: n }) : mn.createElement(e);
    return e === "select" && i && i.multiple != null && a.setAttribute("multiple", i.multiple), a;
  },
  createText: (e) => mn.createTextNode(e),
  createComment: (e) => mn.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => mn.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, i, a, o) {
    const r = n ? n.previousSibling : t.lastChild;
    if (a && (a === o || a.nextSibling))
      for (; t.insertBefore(a.cloneNode(!0), n), !(a === o || !(a = a.nextSibling)); )
        ;
    else {
      bs.innerHTML = cd(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const s = bs.content;
      if (i === "svg" || i === "mathml") {
        const c = s.firstChild;
        for (; c.firstChild; )
          s.appendChild(c.firstChild);
        s.removeChild(c);
      }
      t.insertBefore(s, n);
    }
    return [
      // first
      r ? r.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, An = "transition", Bi = "animation", Li = /* @__PURE__ */ Symbol("_vtc"), ud = {
  name: String,
  type: String,
  css: {
    type: Boolean,
    default: !0
  },
  duration: [String, Number, Object],
  enterFromClass: String,
  enterActiveClass: String,
  enterToClass: String,
  appearFromClass: String,
  appearActiveClass: String,
  appearToClass: String,
  leaveFromClass: String,
  leaveActiveClass: String,
  leaveToClass: String
}, fd = /* @__PURE__ */ Ye(
  {},
  Ul,
  ud
), bf = (e) => (e.displayName = "Transition", e.props = fd, e), Rr = /* @__PURE__ */ bf(
  (e, { slots: t }) => dd(Eu, pd(e), t)
), ai = (e, t = []) => {
  be(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, ys = (e) => e ? be(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function pd(e) {
  const t = {};
  for (const j in e)
    j in ud || (t[j] = e[j]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: i,
    duration: a,
    enterFromClass: o = `${n}-enter-from`,
    enterActiveClass: r = `${n}-enter-active`,
    enterToClass: s = `${n}-enter-to`,
    appearFromClass: c = o,
    appearActiveClass: f = r,
    appearToClass: d = s,
    leaveFromClass: m = `${n}-leave-from`,
    leaveActiveClass: y = `${n}-leave-active`,
    leaveToClass: _ = `${n}-leave-to`
  } = e, T = yf(a), x = T && T[0], P = T && T[1], {
    onBeforeEnter: z,
    onEnter: D,
    onEnterCancelled: H,
    onLeave: X,
    onLeaveCancelled: J,
    onBeforeAppear: V = z,
    onAppear: F = D,
    onAppearCancelled: re = H
  } = t, Y = (j, U, C, k) => {
    j._enterResolve = void 0, j._enterCancelled = k, zn(j, U ? d : s), zn(j, U ? f : r), C && C();
  }, te = (j, U) => {
    j._leaveResolve = void 0, j._isLeaving = !1, zn(j, m), zn(j, _), zn(j, y), U && U();
  }, B = (j) => (U, C) => {
    const k = j ? F : D, b = () => {
      U._enterResolve === b && Y(U, j, C);
    };
    U._enterResolve = b, ai(k, [U, b]), xs(() => {
      zn(U, j ? c : o), U._enterResolve === b && (Qt(U, j ? d : s), ys(k) || ws(U, i, x, b));
    });
  };
  return Ye(t, {
    onBeforeEnter(j) {
      ai(z, [j]), Qt(j, o), Qt(j, r);
    },
    onBeforeAppear(j) {
      ai(V, [j]), Qt(j, c), Qt(j, f);
    },
    onEnter: B(!1),
    onAppear: B(!0),
    onLeave(j, U) {
      j._isLeaving = !0;
      const C = () => {
        j._leaveResolve === C && te(j, U);
      };
      j._leaveResolve = C, Qt(j, m), j._enterCancelled ? (Qt(j, y), ar(j)) : (ar(j), Qt(j, y)), xs(() => {
        j._leaveResolve === C && (zn(j, m), Qt(j, _), ys(X) || ws(j, i, P, C));
      }), ai(X, [j, C]);
    },
    onEnterCancelled(j) {
      Y(j, !1, void 0, !0), ai(H, [j]);
    },
    onAppearCancelled(j) {
      Y(j, !0, void 0, !0), ai(re, [j]);
    },
    onLeaveCancelled(j) {
      te(j), ai(J, [j]);
    }
  });
}
function yf(e) {
  if (e == null)
    return null;
  if (Oe(e))
    return [Do(e.enter), Do(e.leave)];
  {
    const t = Do(e);
    return [t, t];
  }
}
function Do(e) {
  return Dc(e);
}
function Qt(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[Li] || (e[Li] = /* @__PURE__ */ new Set())).add(t);
}
function zn(e, t) {
  t.split(/\s+/).forEach((i) => i && e.classList.remove(i));
  const n = e[Li];
  n && (n.delete(t), n.size || (e[Li] = void 0));
}
function xs(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let xf = 0;
function ws(e, t, n, i) {
  const a = e._endId = ++xf, o = () => {
    a === e._endId && i();
  };
  if (n != null)
    return setTimeout(o, n);
  const { type: r, timeout: s, propCount: c } = md(e, t);
  if (!r)
    return i();
  const f = r + "end";
  let d = 0;
  const m = () => {
    e.removeEventListener(f, y), o();
  }, y = (_) => {
    _.target === e && ++d >= c && m();
  };
  setTimeout(() => {
    d < c && m();
  }, s + 1), e.addEventListener(f, y);
}
function md(e, t) {
  const n = window.getComputedStyle(e), i = (T) => (n[T] || "").split(", "), a = i(`${An}Delay`), o = i(`${An}Duration`), r = _s(a, o), s = i(`${Bi}Delay`), c = i(`${Bi}Duration`), f = _s(s, c);
  let d = null, m = 0, y = 0;
  t === An ? r > 0 && (d = An, m = r, y = o.length) : t === Bi ? f > 0 && (d = Bi, m = f, y = c.length) : (m = Math.max(r, f), d = m > 0 ? r > f ? An : Bi : null, y = d ? d === An ? o.length : c.length : 0);
  const _ = d === An && /\b(?:transform|all)(?:,|$)/.test(
    i(`${An}Property`).toString()
  );
  return {
    type: d,
    timeout: m,
    propCount: y,
    hasTransform: _
  };
}
function _s(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, i) => Ss(n) + Ss(e[i])));
}
function Ss(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ar(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function wf(e, t, n) {
  const i = e[Li];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Cs = /* @__PURE__ */ Symbol("_vod"), gd = /* @__PURE__ */ Symbol("_vsh"), _f = /* @__PURE__ */ Symbol(""), Sf = /(?:^|;)\s*display\s*:/;
function Cf(e, t, n) {
  const i = e.style, a = Fe(n);
  let o = !1;
  if (n && !a) {
    if (t)
      if (Fe(t))
        for (const r of t.split(";")) {
          const s = r.slice(0, r.indexOf(":")).trim();
          n[s] == null && qi(i, s, "");
        }
      else
        for (const r in t)
          n[r] == null && qi(i, r, "");
    for (const r in n) {
      r === "display" && (o = !0);
      const s = n[r];
      s != null ? $f(
        e,
        r,
        !Fe(t) && t ? t[r] : void 0,
        s
      ) || qi(i, r, s) : qi(i, r, "");
    }
  } else if (a) {
    if (t !== n) {
      const r = i[_f];
      r && (n += ";" + r), i.cssText = n, o = Sf.test(n);
    }
  } else t && e.removeAttribute("style");
  Cs in e && ((!a || t !== n) && (e[Cs] = o ? i.display : ""), e[gd] && (i.display = "none"));
}
const Aa = /\s*!important$/;
function qi(e, t, n) {
  if (be(n))
    n.forEach((i) => qi(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    Aa.test(n) ? e.setProperty(t, n.replace(Aa, ""), "important") : e.setProperty(t, n);
  else {
    const i = If(e, t);
    Aa.test(n) ? e.setProperty(
      Xn(i),
      n.replace(Aa, ""),
      "important"
    ) : e[i] = n;
  }
}
const Is = ["Webkit", "Moz", "ms"], Vo = {};
function If(e, t) {
  const n = Vo[t];
  if (n)
    return n;
  let i = Ft(t);
  if (i !== "filter" && i in e)
    return Vo[t] = i;
  i = cl(i);
  for (let a = 0; a < Is.length; a++) {
    const o = Is[a] + i;
    if (o in e)
      return Vo[t] = o;
  }
  return t;
}
function $f(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Fe(i) && n === i;
}
const $s = "http://www.w3.org/1999/xlink";
function Ps(e, t, n, i, a, o = Bc(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS($s, t.slice(6, t.length)) : e.setAttributeNS($s, t, n) : n == null || o && !fl(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : Kt(n) ? String(n) : n
  );
}
function Ts(e, t, n, i, a) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? cd(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const s = o === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (s !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let r = !1;
  if (n === "" || n == null) {
    const s = typeof e[t];
    s === "boolean" ? n = fl(n) : n == null && s === "string" ? (n = "", r = !0) : s === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(a || t);
}
function Pf(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function Tf(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const Es = /* @__PURE__ */ Symbol("_vei");
function Ef(e, t, n, i, a = null) {
  const o = e[Es] || (e[Es] = {}), r = o[t];
  if (i && r)
    r.value = i;
  else {
    const [s, c] = Nf(t);
    if (i) {
      const f = o[t] = Lf(
        i,
        a
      );
      Pf(e, s, f, c);
    } else r && (Tf(e, s, r, c), o[t] = void 0);
  }
}
const Af = /(Once|Passive|Capture)$/, Mf = /^on:?(?:Once|Passive|Capture)$/;
function Nf(e) {
  let t, n;
  for (; (n = e.match(Af)) && !Mf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Xn(e.slice(2)), t];
}
let Uo = 0;
const zf = /* @__PURE__ */ Promise.resolve(), Of = () => Uo || (zf.then(() => Uo = 0), Uo = Date.now());
function Lf(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const a = n.value;
    if (be(a)) {
      const o = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        o.call(i), i._stopped = !0;
      };
      const r = a.slice(), s = [i];
      for (let c = 0; c < r.length && !i._stopped; c++) {
        const f = r[c];
        f && qt(
          f,
          t,
          5,
          s
        );
      }
    } else
      qt(
        a,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = Of(), n;
}
const As = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Rf = (e, t, n, i, a, o) => {
  const r = a === "svg";
  t === "class" ? wf(e, i, r) : t === "style" ? Cf(e, n, i) : to(t) ? no(t) || Ef(e, t, n, i, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Df(e, t, i, r)) ? (Ts(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Ps(e, t, i, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Vf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Fe(i))) ? Ts(e, Ft(t), i, o, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), Ps(e, t, i, r));
};
function Df(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && As(t) && Ne(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const a = e.tagName;
    if (a === "IMG" || a === "VIDEO" || a === "CANVAS" || a === "SOURCE")
      return !1;
  }
  return As(t) && Fe(n) ? !1 : t in e;
}
function Vf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = Ft(t);
  return Array.isArray(n) ? n.some((a) => Ft(a) === i) : Object.keys(n).some((a) => Ft(a) === i);
}
const kd = /* @__PURE__ */ new WeakMap(), hd = /* @__PURE__ */ new WeakMap(), Wa = /* @__PURE__ */ Symbol("_moveCb"), Ms = /* @__PURE__ */ Symbol("_enterCb"), or = /* @__PURE__ */ new WeakMap(), Uf = (e) => (delete e.props.mode, e), jf = /* @__PURE__ */ Uf({
  name: "TransitionGroup",
  props: /* @__PURE__ */ Ye({}, fd, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = zr(), i = Vl();
    let a, o, r, s;
    const c = () => (s === void 0 && (s = a.length > 0 && Gf(
      a[0].el,
      n.vnode.el,
      Ns(e)
    )), s);
    return Nu(() => {
      if (or.delete(n), !c()) {
        a = [], r = void 0;
        return;
      }
      const f = Ns(e);
      a.forEach(Ff);
      const d = r && qf(r, n.vnode.el);
      r = void 0, a.forEach((y) => Bf(y, d));
      const m = a.filter(Jf);
      ar(n.vnode.el), m.forEach((y) => {
        const _ = y.el, T = _.style;
        Qt(_, f), T.transform = T.webkitTransform = T.transitionDuration = "";
        const x = _[Wa] = (P) => {
          P && P.target !== _ || (!P || P.propertyName.endsWith("transform")) && (_.removeEventListener("transitionend", x), _[Wa] = null, zn(_, f));
        };
        _.addEventListener("transitionend", x);
      }), a = [];
    }), () => {
      const f = /* @__PURE__ */ Se(e), d = pd(f);
      let m = f.tag || ke;
      if (a = [], s = void 0, o)
        for (let y = 0; y < o.length; y++) {
          const _ = o[y];
          _.el && _.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !_.el[gd] && (a.push(_), wn(
            _,
            ca(
              _,
              d,
              i,
              n
            )
          ), kd.set(_, go(_.el)));
        }
      o = t.default ? $r(t.default()) : [];
      for (let y = 0; y < o.length; y++) {
        const _ = o[y];
        _.key != null && wn(
          _,
          ca(_, d, i, n)
        );
      }
      return a.length && (r = Kf(n), or.set(n, c)), v(m, null, o);
    };
  }
}), Hf = jf;
function Ff(e) {
  const t = e.el;
  t[Wa] && t[Wa](), t[Ms] && t[Ms]();
}
function Ns(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function Bf(e, t) {
  hd.set(e, go(e.el, t));
}
function Jf(e) {
  const t = kd.get(e), n = hd.get(e), i = t.left - n.left, a = t.top - n.top;
  if (i || a) {
    const o = e.el, r = o.style, s = o.getBoundingClientRect();
    let c = 1, f = 1;
    return o.offsetWidth && (c = s.width / o.offsetWidth), o.offsetHeight && (f = s.height / o.offsetHeight), (!Number.isFinite(c) || c === 0) && (c = 1), (!Number.isFinite(f) || f === 0) && (f = 1), Math.abs(c - 1) < 0.01 && (c = 1), Math.abs(f - 1) < 0.01 && (f = 1), r.transform = r.webkitTransform = `translate(${i / c}px,${a / f}px)`, r.transitionDuration = "0s", e;
  }
}
function go(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function Kf(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const i = or.get(n);
    if (i) {
      const a = Wf(n.vnode.el, e.vnode.el);
      a && (t || (t = [])).push(
        Ye(go(a), { item: a, willMove: i })
      );
    }
  }
  return t;
}
function Wf(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function qf(e, t) {
  const n = e.find((i) => i.willMove() && i.item.contains(t));
  return n && go(n.item, n);
}
function Gf(e, t, n) {
  const i = e.cloneNode(), a = e[Li];
  a && a.forEach((s) => {
    s.split(/\s+/).forEach((c) => c && i.classList.remove(c));
  }), n.split(/\s+/).forEach((s) => s && i.classList.add(s)), i.style.display = "none";
  const o = t.nodeType === 1 ? t : t.parentNode;
  o.appendChild(i);
  const { hasTransform: r } = md(i);
  return o.removeChild(i), r;
}
const Yf = ["ctrl", "shift", "alt", "meta"], Zf = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => Yf.some((n) => e[`${n}Key`] && !t.includes(n))
}, qe = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), i = t.join(".");
  return n[i] || (n[i] = ((a, ...o) => {
    for (let r = 0; r < t.length; r++) {
      const s = Zf[t[r]];
      if (s && s(a, t)) return;
    }
    return e(a, ...o);
  }));
}, Xf = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Jn = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), i = t.join("."), a = n[i];
  if (a) return a;
  const o = t.some((r) => r === "left" || r === "right");
  return n[i] = ((r) => {
    if (!("key" in r))
      return o ? e(r) : void 0;
    const s = Xn(r.key);
    if (t.some(
      (c) => c === s || Xf[c] === s
    ))
      return e(r);
  });
}, Qf = /* @__PURE__ */ Ye({ patchProp: Rf }, vf);
let zs;
function ep() {
  return zs || (zs = Zu(Qf));
}
const vd = ((...e) => {
  const t = ep().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const a = np(i);
    if (!a) return;
    const o = t._component;
    !Ne(o) && !o.render && !o.template && (o.template = a.innerHTML), a.nodeType === 1 && (a.textContent = "");
    const r = n(a, !1, tp(a));
    return a instanceof Element && (a.removeAttribute("v-cloak"), a.setAttribute("data-v-app", "")), r;
  }, t;
});
function tp(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function np(e) {
  return Fe(e) ? document.querySelector(e) : e;
}
function La(e, t) {
  if (!t) return [];
  const n = [];
  for (let i = e.indexOf(t); i >= 0; i = e.indexOf(t, i + 1)) n.push(i);
  return n;
}
function bd(e, t) {
  return (e.slice(0, t).match(/\n[\t ]*\n/g) ?? []).length;
}
function yd(e, t, n) {
  if (!Number.isInteger(t) || !Number.isInteger(n) || t < 0 || n <= t || n > e.length)
    throw new Error("选句范围无效");
  const i = e.slice(t, n);
  return {
    exact: i,
    prefix: e.slice(Math.max(0, t - 32), t),
    suffix: e.slice(n, n + 32),
    occurrenceIndex: La(e, i).indexOf(t),
    paragraphIndex: bd(e, t)
  };
}
function gi(e, t) {
  const n = La(e, t.exact), i = (r, s, c) => ({ status: r, start: s, end: c, paragraphIndex: bd(e, s) }), a = t.prefix.length + t.suffix.length;
  let o;
  if (n.length) {
    const r = n.map((d) => ({ start: d, score: (t.prefix && e.slice(0, d).endsWith(t.prefix) ? t.prefix.length : 0) + (t.suffix && e.slice(d + t.exact.length).startsWith(t.suffix) ? t.suffix.length : 0) })), s = Math.max(...r.map((d) => d.score)), c = r.filter((d) => d.score === s), f = c.length === 1 ? c[0] : c.find((d) => d.start === n[t.occurrenceIndex]);
    if (f && (s === a || !t.prefix && !t.suffix))
      return i("exact", f.start, f.start + t.exact.length);
    f && s > 0 && (o = f);
  }
  if (t.prefix && t.suffix) {
    const r = [], s = La(e, t.suffix);
    for (const c of La(e, t.prefix)) {
      const f = c + t.prefix.length;
      for (const d of s)
        if (d > f && r.push([f, d]), r.length > 1) return { status: "orphaned" };
    }
    if (r.length === 1) return i("context", r[0][0], r[0][1]);
  }
  return o ? i("exact", o.start, o.start + t.exact.length) : { status: "orphaned" };
}
const xd = /* @__PURE__ */ new Set([
  "P",
  "DIV",
  "BLOCKQUOTE",
  "LI",
  "PRE",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "SECTION",
  "ARTICLE",
  "HEADER",
  "FOOTER",
  "FIGURE",
  "FIGCAPTION",
  "TABLE",
  "TR",
  "UL",
  "OL"
]), ip = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
function wd(e) {
  return !!(ip.has(e.tagName) || e.hasAttribute("data-inkframe-ignore") || e.classList.contains("ink-floor-card-host") || e.classList.contains("ink-orphaned-zone"));
}
function ap(e) {
  if (/\S/.test(e.data)) return !1;
  const t = e.parentElement;
  if (!t) return !1;
  for (const n of Array.from(t.children))
    if (!wd(n) && xd.has(n.tagName))
      return !0;
  return !1;
}
function _d(e) {
  let t = "";
  const n = [];
  let i = 0, a = !1;
  const o = () => {
    a && (a = !1, t.length && (t.endsWith(`

`) || (t += t.endsWith(`
`) ? `
` : `

`, i += 1)));
  }, r = (s, c) => {
    if (s.nodeType === 3) {
      const m = s;
      if (!m.data.length || ap(m)) return;
      o();
      const y = t.length;
      t += m.data, n.push({
        node: m,
        start: y,
        end: t.length,
        paragraphIndex: i
      });
      return;
    }
    if (s.nodeType !== 1) return;
    const f = s;
    if (!c && wd(f)) return;
    if (!c && f.tagName === "BR") {
      o(), t += `
`;
      return;
    }
    const d = !c && xd.has(f.tagName);
    d && t.length > 0 && (a = !0);
    for (const m of Array.from(f.childNodes))
      r(m, !1);
    d && t.length > 0 && (a = !0);
  };
  return r(e, !0), { text: t, segments: n };
}
function at() {
  var e, t;
  return (t = (e = window.SillyTavern) == null ? void 0 : e.getContext) == null ? void 0 : t.call(e);
}
function Ot() {
  const e = at();
  if (!e) throw new Error("SillyTavern 尚未就绪");
  return e;
}
function gt(e = Ot()) {
  var n, i, a;
  const t = ((n = e.getCurrentChatId) == null ? void 0 : n.call(e)) ?? e.chatId ?? "";
  if (e.groupId) return `group:${e.groupId}:${t}`;
  if (e.characterId !== void 0 && e.characterId !== null && e.characterId !== "") {
    const o = Number(e.characterId);
    return `char:${(Number.isInteger(o) ? (a = (i = e.characters) == null ? void 0 : i[o]) == null ? void 0 : a.avatar : void 0) || String(e.characterId)}:${t}`;
  }
  return t;
}
function Dr(e = Ot()) {
  var t;
  return { ...(t = e.getRequestHeaders) == null ? void 0 : t.call(e), "Content-Type": "application/json" };
}
function op(e = Ot()) {
  var o;
  const t = e, n = t.chatCompletionSettings;
  if (t.mainApi && t.mainApi !== "openai") throw new Error("跟随酒馆主 API 需要选择聊天补全 API");
  if (!n || typeof n.chat_completion_source != "string") throw new Error("无法读取酒馆主 API 连接，请切换到独立提示词渠道");
  const i = (r) => typeof n[r] == "string" ? n[r] : "", a = ((o = t.getChatCompletionModel) == null ? void 0 : o.call(t)) || i("openai_model");
  if (!a) throw new Error("酒馆主 API 尚未选择模型");
  return { source: n.chat_completion_source, model: a, reverseProxy: i("reverse_proxy"), proxyPassword: i("proxy_password"), customUrl: i("custom_url"), customIncludeHeaders: i("custom_include_headers"), customIncludeBody: i("custom_include_body"), customExcludeBody: i("custom_exclude_body") };
}
class We extends Error {
  constructor(n) {
    super(n.message ?? n.userMessage, { cause: n.cause });
    fn(this, "code");
    fn(this, "userMessage");
    fn(this, "httpStatus");
    fn(this, "retryAfterSec");
    fn(this, "rawDetail");
    this.name = "BackendError", this.code = n.code, this.userMessage = n.userMessage, this.httpStatus = n.httpStatus, this.retryAfterSec = n.retryAfterSec, this.rawDetail = n.rawDetail;
  }
}
const On = {
  portrait: { width: 832, height: 1216 },
  landscape: { width: 1216, height: 832 },
  square: { width: 1024, height: 1024 }
}, Vr = [
  "nai-diffusion-5-full",
  "nai-diffusion-5-full-medium",
  "nai-diffusion-5-curated",
  "nai-diffusion-4-5-full",
  "nai-diffusion-4-5-curated"
];
function qa(...e) {
  return e.map((t) => (t == null ? void 0 : t.trim().replace(/^[,，\s]+|[,，\s]+$/g, "").replace(/(?:[,，]\s*){2,}/g, ", ")) ?? "").filter(Boolean).join(", ");
}
function ko(e, t = []) {
  const n = [...e];
  for (const i of t) {
    const a = i.name.trim().toLocaleLowerCase(), o = n.filter((r) => r.id !== i.id && r.name.trim().toLocaleLowerCase() !== a);
    n.splice(0, n.length, ...o, i);
  }
  return n;
}
function ki(e, t, n) {
  const i = t.replace(/^@/, "").trim().toLocaleLowerCase();
  return (n ? e.find((a) => a.id === n) : void 0) ?? e.find((a) => [a.name, ...a.aliases].some((o) => o.toLocaleLowerCase() === i));
}
function Os(e, t) {
  var n, i, a, o;
  return t === "natural" ? ((n = e == null ? void 0 : e.natural) == null ? void 0 : n.trim()) || ((i = e == null ? void 0 : e.tags) == null ? void 0 : i.trim()) || "" : ((a = e == null ? void 0 : e.tags) == null ? void 0 : a.trim()) || ((o = e == null ? void 0 : e.natural) == null ? void 0 : o.trim()) || "";
}
function Sd(e, t, n = "tags") {
  const i = t == null ? void 0 : t.trim();
  return qa(Os(e.staticTraits, n), i || Os(e.defaultDynamic, n));
}
function Ls(e, t, n) {
  var a;
  const i = ki(t, e.name, e.cardId);
  return i ? Sd(i, e.dynamicOverride, n) : ((a = e.dynamicOverride) == null ? void 0 : a.trim()) || e.name;
}
function Rs(e, t, n, i = [], a = /* @__PURE__ */ new Set()) {
  const o = t.flatMap((s) => [s.name, ...s.aliases]).filter(Boolean).sort((s, c) => c.length - s.length);
  if (!o.length) return e;
  const r = new RegExp("@(" + o.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/[A-Za-z0-9_]$/.test(s) ? "(?![A-Za-z0-9_])" : "")).join("|") + ")", "gi");
  return e.replace(r, (s, c) => {
    const f = ki(t, c);
    if (a.has(f.id)) return n === "natural" ? f.name : "";
    a.add(f.id);
    const d = i.find((m) => {
      var y;
      return ((y = ki(t, m.name, m.cardId)) == null ? void 0 : y.id) === f.id;
    });
    return Sd(f, d == null ? void 0 : d.dynamicOverride, n);
  });
}
const Ur = "lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page";
function jr(e, t, n) {
  if (e !== "custom") return { ...On[e] };
  const i = (a) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(a) ? a : 1024) / 64) * 64));
  return { width: i(t), height: i(n) };
}
function Hr(e, t, n, i = [], a = []) {
  var T, x;
  const o = ko(i, a), r = t.backendType === "nai" && ((T = t.naiParams) == null ? void 0 : T.useCharCaptions), s = t.backendType === "nai" && ((x = t.naiParams) == null ? void 0 : x.model) === "nai-diffusion-5-full-medium", c = /* @__PURE__ */ new Set(), f = e.characters.filter((P) => {
    var D;
    const z = ((D = ki(o, P.name, P.cardId)) == null ? void 0 : D.id) ?? P.name.toLocaleLowerCase();
    return c.has(z) ? !1 : (c.add(z), !0);
  });
  r || c.clear();
  const d = Rs(e.basePrompt, o, t.promptMode, f, c), m = f.map((P) => {
    var z;
    return { positive: Ls(P, o, t.promptMode), negative: s ? "" : ((z = P.negative) == null ? void 0 : z.trim()) ?? "" };
  }), y = r ? [] : f.filter((P) => {
    var D;
    const z = ((D = ki(o, P.name, P.cardId)) == null ? void 0 : D.id) ?? P.name.toLocaleLowerCase();
    return c.has(z) ? !1 : (c.add(z), !0);
  }).map((P) => Ls(P, o, t.promptMode)), _ = e.nlPrompt === void 0 ? void 0 : Rs(e.nlPrompt, o, "natural", f);
  return {
    positive: qa(n.positivePrefix, qa(d, ...y), n.positiveSuffix),
    nl: _,
    negative: s ? Ur : e.negativeOverride !== void 0 ? e.negativeOverride : n.negativePrompt,
    charCaptions: r ? m.slice(0, t.naiParams.model.startsWith("nai-diffusion-5-") ? 22 : 6) : void 0
  };
}
var St = Uint8Array, Ci = Uint16Array, rp = Int32Array, Cd = new St([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), Id = new St([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), sp = new St([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), $d = function(e, t) {
  for (var n = new Ci(31), i = 0; i < 31; ++i)
    n[i] = t += 1 << e[i - 1];
  for (var a = new rp(n[30]), i = 1; i < 30; ++i)
    for (var o = n[i]; o < n[i + 1]; ++o)
      a[o] = o - n[i] << 5 | i;
  return { b: n, r: a };
}, Pd = $d(Cd, 2), Td = Pd.b, lp = Pd.r;
Td[28] = 258, lp[258] = 28;
var dp = $d(Id, 0), cp = dp.b, rr = new Ci(32768);
for (var Le = 0; Le < 32768; ++Le) {
  var Mn = (Le & 43690) >> 1 | (Le & 21845) << 1;
  Mn = (Mn & 52428) >> 2 | (Mn & 13107) << 2, Mn = (Mn & 61680) >> 4 | (Mn & 3855) << 4, rr[Le] = ((Mn & 65280) >> 8 | (Mn & 255) << 8) >> 1;
}
var ta = (function(e, t, n) {
  for (var i = e.length, a = 0, o = new Ci(t); a < i; ++a)
    e[a] && ++o[e[a] - 1];
  var r = new Ci(t);
  for (a = 1; a < t; ++a)
    r[a] = r[a - 1] + o[a - 1] << 1;
  var s;
  if (n) {
    s = new Ci(1 << t);
    var c = 15 - t;
    for (a = 0; a < i; ++a)
      if (e[a])
        for (var f = a << 4 | e[a], d = t - e[a], m = r[e[a] - 1]++ << d, y = m | (1 << d) - 1; m <= y; ++m)
          s[rr[m] >> c] = f;
  } else
    for (s = new Ci(i), a = 0; a < i; ++a)
      e[a] && (s[a] = rr[r[e[a] - 1]++] >> 15 - e[a]);
  return s;
}), xa = new St(288);
for (var Le = 0; Le < 144; ++Le)
  xa[Le] = 8;
for (var Le = 144; Le < 256; ++Le)
  xa[Le] = 9;
for (var Le = 256; Le < 280; ++Le)
  xa[Le] = 7;
for (var Le = 280; Le < 288; ++Le)
  xa[Le] = 8;
var Ed = new St(32);
for (var Le = 0; Le < 32; ++Le)
  Ed[Le] = 5;
var up = /* @__PURE__ */ ta(xa, 9, 1), fp = /* @__PURE__ */ ta(Ed, 5, 1), jo = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Rt = function(e, t, n) {
  var i = t / 8 | 0;
  return (e[i] | e[i + 1] << 8) >> (t & 7) & n;
}, Ho = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, pp = function(e) {
  return (e + 7) / 8 | 0;
}, Fr = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new St(e.subarray(t, n));
}, mp = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
], xt = function(e, t, n) {
  var i = new Error(t || mp[e]);
  if (i.code = e, Error.captureStackTrace && Error.captureStackTrace(i, xt), !n)
    throw i;
  return i;
}, gp = function(e, t, n, i) {
  var a = e.length, o = i ? i.length : 0, r = a * 8, s = !n, c = t.i, f = s || c != 2, d = t.f || 0, m = t.p || 0, y = t.b || 0, _ = t.l, T = t.d, x = t.m, P = t.n;
  if (!a || d && !_)
    return s ? new St(0) : n.subarray(0, t.b || 0);
  s && (n = new St(a * 3));
  var z = function(g) {
    var u = n.length;
    if (g > u) {
      var h = new St(Math.max(u * 2, g));
      h.set(n), n = h;
    }
  };
  do {
    if (!_) {
      d = Rt(e, m, 1);
      var D = Rt(e, m + 1, 3);
      if (m += 3, D)
        if (D == 1)
          _ = up, T = fp, x = 9, P = 5;
        else if (D == 2) {
          var V = Rt(e, m, 31) + 257, F = Rt(e, m + 10, 15) + 4, re = V + Rt(e, m + 5, 31) + 1;
          m += 14;
          for (var Y = new St(re), te = new St(19), B = 0; B < F; ++B)
            te[sp[B]] = Rt(e, m + B * 3, 7);
          m += F * 3;
          for (var j = jo(te), U = (1 << j) - 1, C = ta(te, j, 1), B = 0; B < re; ) {
            var k = C[Rt(e, m, U)];
            m += k & 15;
            var H = k >> 4;
            if (H < 16)
              Y[B++] = H;
            else {
              var b = 0, E = 0;
              for (H == 16 ? (E = 3 + Rt(e, m, 3), m += 2, b = Y[B - 1]) : H == 17 ? (E = 3 + Rt(e, m, 7), m += 3) : H == 18 && (E = 11 + Rt(e, m, 127), m += 7); E--; )
                Y[B++] = b;
            }
          }
          var se = Y.subarray(0, V), me = Y.subarray(V);
          x = jo(se), P = jo(me), _ = ta(se, x, 1), T = ta(me, P, 1);
        } else
          xt(1);
      else {
        var H = pp(m) + 4, X = e[H - 4] | e[H - 3] << 8, J = H + X;
        if (J > a) {
          xt(0);
          break;
        }
        f && z(y + X), n.set(e.subarray(H, Math.min(J, H + n.length - y)), y), t.b = y += X, t.p = m = J * 8, t.f = d;
        continue;
      }
      if (m > r) {
        xt(0);
        break;
      }
    }
    f && z(y + 131072);
    for (var L = (1 << x) - 1, M = (1 << P) - 1, R = m; ; R = m) {
      var b = _[Ho(e, m) & L], ue = b >> 4;
      if (m += b & 15, m > r) {
        xt(0);
        break;
      }
      if (b || xt(2), ue < 256)
        n[y++] = ue;
      else if (ue == 256) {
        R = m, _ = null;
        break;
      } else {
        var ge = ue - 254;
        if (ue > 264) {
          var B = ue - 257, xe = Cd[B];
          ge = Rt(e, m, (1 << xe) - 1) + Td[B], m += xe;
        }
        var Ie = T[Ho(e, m) & M], je = Ie >> 4;
        Ie || xt(3), m += Ie & 15;
        var me = cp[je];
        if (je > 3) {
          var xe = Id[je];
          me += Ho(e, m) & (1 << xe) - 1, m += xe;
        }
        if (m > r) {
          xt(0);
          break;
        }
        f && z(y + 131072);
        var Re = y + ge;
        if (y < me) {
          var Xe = o - me, Tt = Math.min(me, Re);
          for (Xe + y < 0 && xt(3); y < Tt; ++y)
            n[y] = i[Xe + y];
        }
        for (; y < Re; ++y)
          n[y] = n[y - me];
      }
    }
    t.l = _, t.p = R, t.b = y, t.f = d, _ && (d = 1, t.m = x, t.d = T, t.n = P);
  } while (!d && (f || y < n.length));
  return y != n.length && s ? Fr(n, 0, y) : n.subarray(0, y);
}, kp = /* @__PURE__ */ new St(0), an = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, Nt = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, na = function(e, t) {
  return Nt(e, t) + Nt(e, t + 4) * 4294967296;
};
function hp(e, t) {
  return gp(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var sr = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), vp = 0;
try {
  sr.decode(kp, { stream: !0 }), vp = 1;
} catch {
}
var bp = function(e) {
  for (var t = "", n = 0; ; ) {
    var i = e[n++], a = (i > 127) + (i > 223) + (i > 239);
    if (n + a > e.length)
      return { s: t, r: Fr(e, n - 1) };
    a ? a == 3 ? (i = ((i & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023)) : a & 1 ? t += String.fromCharCode((i & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((i & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(i);
  }
};
function Ds(e, t) {
  if (t) {
    for (var n = "", i = 0; i < e.length; i += 16384)
      n += String.fromCharCode.apply(null, e.subarray(i, i + 16384));
    return n;
  } else {
    if (sr)
      return sr.decode(e);
    var a = bp(e), o = a.s, n = a.r;
    return n.length && xt(8), o;
  }
}
var yp = function(e, t) {
  return t + 30 + an(e, t + 26) + an(e, t + 28);
}, xp = function(e, t, n) {
  return t ? Ds(e) : n ? n(e) : Ds(e, !0);
}, wp = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, _p = function(e, t, n) {
  var i = an(e, t + 28), a = an(e, t + 30), o = xp(e.subarray(t + 46, t + 46 + i), an(e, t + 8) & 2048, n), r = t + 46 + i, s = Sp(e, r, a, Nt(e, t + 20), Nt(e, t + 24), Nt(e, t + 42)), c = s[0], f = s[1], d = s[2];
  return [an(e, t + 10), wp(Nt(e, t + 12)), c, f, o, r + a + an(e, t + 32), Nt(e, t + 38), d];
}, Sp = function(e, t, n, i, a, o) {
  var r = i == 4294967295, s = a == 4294967295, c = o == 4294967295, f = t + n, d = r + s + c;
  if (d) {
    for (; t + 4 < f; t += 4 + an(e, t + 2))
      if (an(e, t) == 1)
        return [
          r ? na(e, t + 4 + 8 * s) : i,
          s ? na(e, t + 4) : a,
          c ? na(e, t + 4 + 8 * (s + r)) : o,
          1
        ];
  }
  return [i, a, o, 0];
};
function Cp(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), i = e.length, a = i - 22; Nt(e, a) != 101010256; --a)
    (a < 0 || i - a > 65558) && xt(13);
  var o = an(e, a + 8), r = Nt(e, a + 16);
  if (Nt(e, a - 20) == 117853008) {
    var s = na(e, a - 12);
    Nt(e, s) == 101075792 && (o = Nt(e, s + 32), r = na(e, s + 48));
  }
  if (!o)
    return n;
  for (var c = t, f = 0; f < o; ++f) {
    var d = _p(e, r, c), m = d[0];
    d[1];
    var y = d[2], _ = d[3], T = d[4], x = d[5];
    d[6];
    var P = d[7], z = yp(e, P);
    r = x, (r > i || z + y > i || m == 8 && _ > y * 1032) && xt(13), m ? m == 8 ? n[T] = hp(e.subarray(z, z + y), { out: new St(_) }) : xt(14, "unknown compression type " + m) : n[T] = Fr(e, z, z + y);
  }
  return n;
}
const Ip = new TextDecoder();
function Ae(e) {
  throw new We({ code: "INVALID_RESPONSE", userMessage: "生图服务未返回有效图片，请查看错误原文", rawDetail: e });
}
const Dn = (e, t, n) => String.fromCharCode(...e.subarray(t, t + n));
function $p(e) {
  let t = 4294967295;
  for (const n of e) {
    t ^= n;
    for (let i = 0; i < 8; i++) t = t >>> 1 ^ (t & 1 ? 3988292384 : 0);
  }
  return (t ^ 4294967295) >>> 0;
}
function Vs(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (e[0] === 137 && Dn(e, 1, 7) === `PNG\r

`) {
    let n = 8, i = !1, a = !1;
    for (; n + 12 <= e.length; ) {
      const o = t.getUint32(n), r = Dn(e, n + 4, 4);
      if ((n + o + 12 > e.length || $p(e.subarray(n + 4, n + 8 + o)) !== t.getUint32(n + 8 + o)) && Ae("PNG 数据损坏（区块长度或 CRC 错误）"), n === 8 && (r !== "IHDR" || o !== 13 || !t.getUint32(n + 8) || !t.getUint32(n + 12)) && Ae("PNG 缺少有效 IHDR"), i || (i = r === "IDAT"), n += o + 12, r === "IEND") {
        a = o === 0 && n === e.length;
        break;
      }
    }
    return (!i || !a) && Ae("PNG 数据不完整"), { bytes: e, mimeType: "image/png", extension: "png", format: "PNG" };
  }
  if (e[0] === 255 && e[1] === 216 && e[2] === 255) {
    let n = 2, i = !1, a = !1, o = !1;
    for (; n < e.length; ) {
      for (e[n++] !== 255 && Ae("JPEG 区块标记损坏"); e[n] === 255; ) n++;
      const r = e[n++];
      if (r === 217) {
        o = n === e.length;
        break;
      }
      if (r === 1 || r !== void 0 && r >= 208 && r <= 215) continue;
      (r === void 0 || n + 2 > e.length) && Ae("JPEG 数据不完整");
      const s = t.getUint16(n);
      if ((s < 2 || n + s > e.length) && Ae("JPEG 区块长度错误"), r >= 192 && r <= 207 && ![196, 200, 204].includes(r) && ((s < 8 || !t.getUint16(n + 3) || !t.getUint16(n + 5)) && Ae("JPEG 帧尺寸无效"), i = !0), n += s, r === 218)
        for ((!i || s < 6) && Ae("JPEG 扫描区块无效"), a = !0; n < e.length; ) {
          if (e[n] !== 255) {
            n++;
            continue;
          }
          const c = e[n + 1];
          if (c === 0 || c !== void 0 && c >= 208 && c <= 215) {
            n += 2;
            continue;
          }
          break;
        }
    }
    return (!i || !a || !o) && Ae("JPEG 数据不完整"), { bytes: e, mimeType: "image/jpeg", extension: "jpg", format: "JPEG" };
  }
  if (Dn(e, 0, 4) === "RIFF" && Dn(e, 8, 4) === "WEBP") {
    (e.length < 20 || t.getUint32(4, !0) + 8 !== e.length) && Ae("WebP 数据损坏");
    let n = 12, i = !1;
    for (; n + 8 <= e.length; ) {
      const a = Dn(e, n, 4), o = t.getUint32(n + 4, !0);
      (a === "ANIM" || a === "ANMF" || a === "VP8X" && e[n + 8] & 2) && Ae("不支持动态 WebP"), (o === 0 || n + 8 + o > e.length) && Ae("WebP 区块损坏"), a === "VP8 " && (o < 10 || Dn(e, n + 11, 3) !== "*") && Ae("WebP VP8 帧损坏"), a === "VP8L" && (o < 5 || e[n + 8] !== 47) && Ae("WebP VP8L 帧损坏"), i || (i = a === "VP8 " || a === "VP8L"), n += 8 + o + o % 2;
    }
    return (!i || n !== e.length) && Ae("WebP 缺少有效图像区块"), { bytes: e, mimeType: "image/webp", extension: "webp", format: "WebP" };
  }
}
async function jn(e, t = {}, n = 0) {
  var i;
  if ((i = t.signal) == null || i.throwIfAborted(), n > 6 && Ae("图片响应嵌套层数过多"), e instanceof ArrayBuffer && (e = new Uint8Array(e)), e instanceof Uint8Array) {
    const a = Vs(e);
    if (a) return a;
    if (e[0] === 80 && e[1] === 75 && [3, 5, 6].includes(e[2] ?? -1)) {
      let o;
      try {
        o = Cp(e);
      } catch (r) {
        Ae(`ZIP / ZIP64 解包失败：${String(r)}`);
      }
      for (const r of Object.values(o)) {
        const s = Vs(r);
        if (s) return { ...s, format: `ZIP/${s.format}` };
      }
      Ae("ZIP 中没有有效图片");
    }
    e = Ip.decode(e);
  }
  if (typeof e == "string") {
    const a = e.trim();
    if ((/^<(!doctype|html|head|body)\b/i.test(a) || /^</.test(a)) && Ae(a), /^[\[{]/.test(a) || a.startsWith('"')) {
      let s;
      try {
        s = JSON.parse(a);
      } catch {
        Ae(a);
      }
      const c = await jn(s, t, n + 1);
      return { ...c, format: `JSON/${c.format}` };
    }
    if (/^https?:\/\//i.test(a)) {
      const s = await (t.fetcher ?? fetch)(a, { signal: t.signal });
      s.ok || Ae(`图片 URL HTTP ${s.status}: ${await s.text()}`);
      const c = await jn(await s.arrayBuffer(), t, n + 1);
      return { ...c, format: `URL/${c.format}` };
    }
    const o = /^data:image\/(?:png|jpe?g|webp);base64,([\s\S]+)$/i.exec(a), r = ((o == null ? void 0 : o[1]) ?? a).replace(/\s/g, "");
    if (r.length >= 8 && r.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(r)) {
      let s;
      try {
        s = Uint8Array.from(atob(r), (f) => f.charCodeAt(0));
      } catch {
        Ae(a);
      }
      s[0] === 137 || s[0] === 255 || Dn(s, 0, 4) === "RIFF" || Dn(s, 0, 2) === "PK" || Ae(a);
      const c = await jn(s, t, n + 1);
      return { ...c, format: `${o ? "DataURL" : "Base64"}/${c.format}` };
    }
    Ae(a || "响应为空");
  }
  if (typeof e == "object" && e !== null) {
    if (Array.isArray(e))
      return e.length || Ae("图片数组为空"), jn(e[0], t, n + 1);
    const a = e;
    (a.error || a.errors || a.message && !a.image && !a.data && !a.images && !a.base64 && !a.b64_json && !a.url) && Ae(JSON.stringify(a));
    for (const o of ["b64_json", "base64", "image", "url", "data", "images"])
      if (a[o] !== void 0) return jn(a[o], t, n + 1);
    Ae(JSON.stringify(a));
  }
  Ae("无法识别生图响应");
}
function Ad(e) {
  const t = new URL(e.endpoint);
  if (!["https:", "http:"].includes(t.protocol)) throw new We({ code: "CONFIG_ERROR", userMessage: "NAI 地址必须为 HTTP(S) URL" });
  const n = t.pathname.replace(/\/+$/, "");
  return e.autoAppendPath && !n.endsWith("/ai/generate-image") && (t.pathname = n + "/ai/generate-image"), t.toString();
}
function Pp(e) {
  return Number.isFinite(e) ? Math.trunc(Math.abs(e)) >>> 0 : 0;
}
function Md() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0];
}
function Tp(e) {
  const t = e.profile.naiParams;
  if (e.connection.type !== "nai" || !t || !Vr.includes(t.model)) throw new We({ code: "CONFIG_ERROR", userMessage: "仅支持清单中的 NAI V4.5 / V5 模型" });
  const n = t.model.startsWith("nai-diffusion-5-"), i = t.model === "nai-diffusion-5-full-medium", a = (t.useCharCaptions ? e.prompt.charCaptions ?? [] : []).slice(0, n ? 22 : 6), o = i ? Ur : e.prompt.negative, r = Pp(e.seed), s = [{ x: 0.5, y: 0.5 }];
  return { input: e.prompt.positive, model: t.model, action: "generate", parameters: {
    params_version: n ? 4 : 3,
    width: e.dimensions.width,
    height: e.dimensions.height,
    seed: r,
    extra_noise_seed: r,
    n_samples: 1,
    steps: i ? 14 : t.steps,
    scale: t.scale,
    sampler: i ? "k_euler_ancestral" : t.sampler,
    cfg_rescale: i ? 0 : t.cfgRescale,
    noise_schedule: n ? "karras" : t.noiseSchedule,
    ...n ? { straight_alpha: !0 } : {},
    legacy: !1,
    legacy_v3_extend: !1,
    dynamic_thresholding: !1,
    deliberate_euler_ancestral_bug: !1,
    prefer_brownian: !0,
    sm: !1,
    sm_dyn: !1,
    add_original_image: !0,
    controlnet_strength: 1,
    negative_prompt: o,
    ucPreset: i ? 2 : 0,
    qualityToggle: !1,
    v4_prompt: { caption: { base_caption: e.prompt.positive, char_captions: a.map((c) => ({ char_caption: c.positive, centers: s })) }, use_coords: !1, use_order: !0 },
    v4_negative_prompt: { caption: { base_caption: o, char_captions: a.map((c) => ({ char_caption: i ? "" : c.negative, centers: s })) }, legacy_uc: !1 }
  } };
}
function ho(e, t = 12e4) {
  const n = new AbortController();
  let i = !1;
  const a = () => n.abort(e == null ? void 0 : e.reason);
  e != null && e.aborted ? a() : e == null || e.addEventListener("abort", a, { once: !0 });
  const o = setTimeout(() => {
    i = !0, n.abort();
  }, t > 0 ? t : 12e4);
  return { signal: n.signal, isTimedOut: () => i, dispose: () => {
    clearTimeout(o), e == null || e.removeEventListener("abort", a);
  } };
}
function Ep(e) {
  const t = e.trim();
  if (!t || !t.startsWith("{")) return "";
  try {
    const n = JSON.parse(t), i = n.detail && typeof n.detail == "object" ? n.detail : void 0, a = n.error && typeof n.error == "object" ? n.error : void 0, o = (i == null ? void 0 : i.message) ?? n.message ?? (a == null ? void 0 : a.message) ?? (typeof n.detail == "string" ? n.detail : void 0);
    return typeof o == "string" && o.trim() ? o.trim().slice(0, 180) : "";
  } catch {
    return "";
  }
}
async function on(e, t) {
  var i, a, o;
  (i = t.signal) == null || i.throwIfAborted();
  let n;
  try {
    n = await fetch(e, t);
  } catch (r) {
    throw (a = t.signal) != null && a.aborted ? r : new We({ code: "CORS", userMessage: "连接失败：请检查地址、网络与 CORS；直连服务需启用 CORS 或使用反向代理 / ST 代理", rawDetail: String(r), cause: r });
  }
  if ((o = t.signal) == null || o.throwIfAborted(), !n.ok) {
    const r = await n.text(), s = n.headers.get("Retry-After"), c = s === null ? void 0 : /^\d+(?:\.\d+)?$/.test(s) ? Number(s) : Math.max(0, Math.ceil((Date.parse(s) - Date.now()) / 1e3)), f = Ep(r);
    throw new We({
      code: n.status === 429 ? "RATE_LIMIT" : [401, 403].includes(n.status) ? "AUTH" : "HTTP_ERROR",
      httpStatus: n.status,
      retryAfterSec: Number.isFinite(c) ? c : void 0,
      userMessage: n.status === 429 ? `请求过于频繁${c !== void 0 ? `，请等待 ${c} 秒后手动重试` : "，请稍后手动重试"}` : [401, 403].includes(n.status) ? "鉴权失败，请检查 API Key 与访问权限" : `服务返回 HTTP ${n.status}${f ? `：${f}` : ""}`,
      rawDetail: r
    });
  }
  return n;
}
function vo(e, t) {
  return t.signal.aborted ? new We({ code: t.isTimedOut() ? "TIMEOUT" : "CANCELLED", userMessage: t.isTimedOut() ? "请求超时，未自动重试" : "任务已取消", cause: e }) : e instanceof We ? e : new We({ code: "INVALID_RESPONSE", userMessage: "服务响应处理失败", rawDetail: String(e), cause: e });
}
async function Nd(e) {
  var a;
  const t = Tp(e), n = Ad(e.connection), i = ho(e.signal, e.connection.timeoutMs);
  try {
    (a = e.onPayloadReady) == null || a.call(e, t, n);
    const o = await on(n, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.secret}` }, body: JSON.stringify(t), signal: i.signal }), r = await jn(await o.arrayBuffer(), { signal: i.signal, fetcher: on });
    return i.signal.throwIfAborted(), { ...r, responseFormat: r.format, seed: t.parameters.seed, ...e.dimensions, payloadSent: t, endpoint: n };
  } catch (o) {
    throw vo(o, i);
  } finally {
    i.dispose();
  }
}
function ht(e) {
  if (typeof e != "string" || !e || e !== e.trim() || e.startsWith("//") || /[\\?#\x00-\x1f]/.test(e) || /^(?:data:|blob:|https?:)/i.test(e)) return !1;
  let t;
  try {
    t = decodeURIComponent(e);
  } catch {
    return !1;
  }
  return t.split("/").some((n) => n === ".." || n === ".") || /[\\?#\x00-\x1f]/.test(t) ? !1 : /^\/?(?:user\/)?images\/.+\.(?:png|jpe?g|webp)$/i.test(t);
}
function Ap(e) {
  const t = [];
  for (let n = 0; n < e.length; n += 32768) t.push(String.fromCharCode(...e.subarray(n, n + 32768)));
  return btoa(t.join(""));
}
async function Br(e, t = {}) {
  var o, r;
  if ((o = t.signal) == null || o.throwIfAborted(), !e.bytes.length) throw new Error("不能上传空图片");
  const i = await (await on("/api/images/upload", {
    method: "POST",
    headers: { ...t.headers ?? Dr(), "Content-Type": "application/json" },
    signal: t.signal,
    body: JSON.stringify({ image: Ap(e.bytes), format: e.extension, filename: t.filename ?? `inkframe-${crypto.randomUUID()}.${e.extension}`, ch_name: t.characterName ?? "Inkframe" })
  })).json();
  (r = t.signal) == null || r.throwIfAborted();
  const a = i && typeof i == "object" && "path" in i ? i.path : void 0;
  if (typeof a != "string" || !ht(a)) throw new We({ code: "INVALID_RESPONSE", userMessage: "图片上传成功响应中缺少有效服务端路径", rawDetail: JSON.stringify(i) });
  return a;
}
function rn(e) {
  return String(e.swipe_id ?? 0);
}
function zd(e, t = !1) {
  var a;
  const n = (a = e.extra) == null ? void 0 : a.inkframe;
  if (n !== void 0) {
    const o = n;
    if (!o || o.version !== 1 || !o.bySwipe || typeof o.bySwipe != "object" || Array.isArray(o.bySwipe)) throw new Error("消息 Inkframe 数据格式无效");
    return o;
  }
  if (!t) return;
  const i = { version: 1, bySwipe: /* @__PURE__ */ Object.create(null) };
  return e.extra ?? (e.extra = {}), e.extra.inkframe = i, i;
}
function sn(e, t = rn(e), n = !1) {
  const i = zd(e, n);
  if (!i) return;
  if (Object.hasOwn(i.bySwipe, t)) {
    const o = i.bySwipe[t];
    if (!o || !Array.isArray(o.annotations)) throw new Error("消息 swipe 标注桶格式无效");
    return o;
  }
  if (!n) return;
  const a = { annotations: [] };
  return Object.defineProperty(i.bySwipe, t, { value: a, enumerable: !0, configurable: !0, writable: !0 }), a;
}
function Us(e, t) {
  const n = e.bySwipe;
  let i = Object.hasOwn(n, String(t));
  delete n[String(t)];
  const a = Object.keys(n).filter((o) => /^(?:0|[1-9]\d*)$/.test(o) && Number.isSafeInteger(Number(o)) && Number(o) > t).sort((o, r) => Number(o) - Number(r));
  for (const o of a) {
    const r = n[o];
    delete n[o], Object.defineProperty(n, String(Number(o) - 1), { value: r, enumerable: !0, configurable: !0, writable: !0 }), i = !0;
  }
  return i;
}
function Mp(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return !1;
  const t = e;
  return t.version === 1 && !!t.bySwipe && typeof t.bySwipe == "object" && !Array.isArray(t.bySwipe);
}
function Np(e, t) {
  var o;
  if (!Number.isSafeInteger(t) || t < 0) return !1;
  const n = /* @__PURE__ */ new Set();
  let i = !1;
  const a = zd(e);
  if (a && (n.add(a), i = Us(a, t) || i), Array.isArray(e.swipe_info))
    for (const r of e.swipe_info) {
      const s = (o = r == null ? void 0 : r.extra) == null ? void 0 : o.inkframe;
      Mp(s) && !n.has(s) && (n.add(s), i = Us(s, t) || i);
    }
  return i;
}
function Od(e, t, n = rn(e)) {
  const i = sn(e, n, !0);
  if (i.annotations.some((a) => a.id === t.id)) throw new Error("标注 id 已存在");
  for (const a of t.candidates) if (!ht(a.path)) throw new Error("候选图片必须使用酒馆服务端相对路径");
  i.annotations.push(t);
}
function zp(e, t, n = rn(e)) {
  const i = sn(e, n);
  if (!i) return !1;
  const a = i.annotations.findIndex((o) => o.id === t);
  return a < 0 ? !1 : (i.annotations.splice(a, 1), !0);
}
function Op(e, t) {
  if (!ht(t.path)) throw new Error("候选图片必须先保存到酒馆服务端，禁止 Base64");
  e.candidates.some((n) => n.id === t.id) || (e.candidates.push(t), !e.selectedCandidateId && !e.manuallyHidden && (e.selectedCandidateId = t.id));
}
function Lp(e, t) {
  if (t !== null && !e.candidates.some((n) => n.id === t)) throw new Error("候选图片不存在");
  e.selectedCandidateId = t, e.manuallyHidden = t === null;
}
async function Rp(e = Ot()) {
  if (e.saveChatConditional) await e.saveChatConditional();
  else if (e.saveChat) await e.saveChat();
  else throw new Error("酒馆未提供聊天保存接口");
}
function Dp(e) {
  let t = null, n = null;
  const i = (c) => {
    if (c.button !== 0) return;
    const f = e.tokenAt(c.target);
    f && (c.preventDefault(), !f.element.dataset.inkAnnId && (t = n = f.index, e.preview(t, n)));
  }, a = (c) => {
    if (t === null) return;
    const f = e.tokenAt(c.target);
    f && (n = f.index, e.preview(t, n));
  }, o = () => {
    t !== null && n !== null && e.addRange(t, n), t = n = null, e.preview(null);
  }, r = (c) => {
    const f = e.tokenAt(c.target);
    f && e.selectExisting(f);
  };
  e.root.addEventListener("mousedown", i), e.root.addEventListener("mouseover", a), e.root.addEventListener("mousemove", a), e.root.addEventListener("click", r);
  const s = e.root.ownerDocument;
  return s.addEventListener("mouseup", o), () => {
    e.root.removeEventListener("mousedown", i), e.root.removeEventListener("mouseover", a), e.root.removeEventListener("mousemove", a), e.root.removeEventListener("click", r), s.removeEventListener("mouseup", o);
  };
}
function Vp(e, t = {}) {
  let n, i;
  const a = () => {
    clearTimeout(i), i = void 0;
  }, o = (d) => d.preventDefault(), r = (d) => {
    if (a(), n = void 0, d.touches.length !== 1) return;
    const m = d.touches[0], y = e.tokenAt(d.target);
    y && (n = { id: m.identifier, x: m.clientX, y: m.clientY, token: y, moved: !1, long: !1 }, i = setTimeout(() => {
      var _;
      !n || n.moved || (n.long = !0, !e.selectExisting(y) && (e.setRangeAnchor(y.index), e.preview(y.index, y.index), (_ = navigator.vibrate) == null || _.call(navigator, 15)));
    }, t.longPressMs ?? 200));
  }, s = (d) => {
    if (!n) return;
    const m = Array.from(d.touches).find((y) => y.identifier === n.id);
    (!m || d.touches.length !== 1 || Math.hypot(m.clientX - n.x, m.clientY - n.y) > 10) && (n.moved = !0, a(), n.long && (e.setRangeAnchor(null), e.preview(null)));
  }, c = (d) => {
    a();
    const m = n;
    if (n = void 0, !m || m.moved || !Array.from(d.changedTouches).some((_) => _.identifier === m.id) || (d.preventDefault(), m.long || e.selectExisting(m.token))) return;
    const y = e.getRangeAnchor();
    if (y !== null)
      e.addRange(y, m.token.index), e.setRangeAnchor(null), e.preview(null);
    else if (t.rangeMode)
      e.setRangeAnchor(m.token.index), e.preview(m.token.index, m.token.index);
    else {
      const _ = e.tokens.filter((T) => T.sentIndex === m.token.sentIndex);
      e.addRange(_[0].index, _.at(-1).index, !0);
    }
  }, f = () => {
    a(), n = void 0, e.setRangeAnchor(null), e.preview(null);
  };
  return e.root.addEventListener("contextmenu", o), e.root.addEventListener("selectstart", o), e.root.addEventListener("touchstart", r, { passive: !0 }), e.root.addEventListener("touchmove", s, { passive: !0 }), e.root.addEventListener("touchend", c, { passive: !1 }), e.root.addEventListener("touchcancel", f), () => {
    f(), e.root.removeEventListener("contextmenu", o), e.root.removeEventListener("selectstart", o), e.root.removeEventListener("touchstart", r), e.root.removeEventListener("touchmove", s), e.root.removeEventListener("touchend", c), e.root.removeEventListener("touchcancel", f);
  };
}
const Ue = /* @__PURE__ */ st({
  active: !1,
  chatId: "",
  messageId: null,
  swipeId: "",
  inputMode: "desktop",
  selections: [],
  rangeAnchorToken: null
});
let He;
const ia = (e, t) => e.start < t.end && t.start < e.end;
function bo(e = null, t = e) {
  if (!He) return;
  const n = e === null ? -1 : Math.min(e, t ?? e), i = e === null ? -1 : Math.max(e, t ?? e);
  for (const a of He.tokens)
    a.element.classList.toggle("ink-highlight-pending", Ue.selections.some((o) => ia(a, o)) || a.index >= n && a.index <= i && !a.element.dataset.inkAnnId);
}
function Up(e, t, n = !1) {
  var m, y, _;
  if (!He || !Number.isInteger(e) || !Number.isInteger(t)) return;
  const i = He.tokens[Math.min(e, t)], a = He.tokens[Math.max(e, t)];
  if (!i || !a) return;
  let o = i.start, r = a.end;
  if (!He.fullText.slice(o, r).trim()) return;
  const s = /* @__PURE__ */ new Set();
  let c = !0;
  for (; c; ) {
    c = !1;
    for (const T of Ue.selections) {
      if (s.has(T)) continue;
      const x = n && (T.end <= o && !He.fullText.slice(T.end, o).trim() || r <= T.start && !He.fullText.slice(r, T.start).trim());
      (ia({ start: o, end: r }, T) || x) && (o = Math.min(o, T.start), r = Math.max(r, T.end), s.add(T), c = !0);
    }
  }
  if (He.saved.some((T) => ia({ start: o, end: r }, T))) {
    (y = (m = He.callbacks).onNotice) == null || y.call(m, "这段文字已有标注，请选择其他片段。");
    return;
  }
  const f = He.tokens.filter((T) => ia(T, { start: o, end: r })), d = {
    id: ((_ = [...s][0]) == null ? void 0 : _.id) ?? crypto.randomUUID(),
    start: o,
    end: r,
    tokenStart: f[0].index,
    tokenEnd: f.at(-1).index,
    anchor: yd(He.fullText, o, r),
    preview: He.fullText.slice(o, r)
  };
  return Ue.selections = [...Ue.selections.filter((T) => !s.has(T)), d].sort((T, x) => T.start - x.start), bo(), d;
}
function jp(e) {
  Ue.selections = Ue.selections.filter((t) => t.id !== e), bo();
}
function Hp() {
  Ue.selections = [], Ue.rangeAnchorToken = null, bo();
}
function Fp(e, t, n, i = {}) {
  var V, F, re;
  bn();
  const a = Ot(), o = (V = a.chat) == null ? void 0 : V[e];
  if (!o) throw new Error("消息不存在");
  const r = t.matches(".mes_text") ? t : t.querySelector(".mes_text");
  if (!r) throw new Error("消息正文容器不存在");
  const s = gt(a), c = rn(o);
  if (i.chatId !== void 0 && i.chatId !== s || i.swipeId !== void 0 && i.swipeId !== c) return;
  const { text: f, segments: d } = _d(r), m = o.mes, y = d.map((Y) => ({ ...Y, wrappers: [] })), _ = [];
  let T = 0, x = !1, P = 0, z = 0;
  for (const Y of y) {
    (Y.paragraphIndex !== z || f.slice(P, Y.start).includes(`
`)) && (x = !0);
    let te = Y.start;
    const B = r.ownerDocument.createDocumentFragment(), j = Y.node.data.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{Script=Latin}\p{N}_]+(?:['’][\p{Script=Latin}\p{N}_]+)*|\s+|[^\s]/gu) ?? [];
    for (const U of j) {
      x && !/^[\s”’"'」』）)\]】]+$/.test(U) && (T++, x = !1);
      const C = r.ownerDocument.createElement("span");
      C.className = "ink-token", C.textContent = U;
      const k = { element: C, index: _.length, start: te, end: te + U.length, sentIndex: T };
      Object.assign(C.dataset, { inkTok: String(k.index), inkSent: String(T), inkStart: String(k.start), inkEnd: String(k.end) }), _.push(k), Y.wrappers.push(C), B.append(C), te = k.end, /[.!?。！？\n]/u.test(U) && (x = !0);
    }
    Y.node.replaceWith(B), P = Y.end, z = Y.paragraphIndex;
  }
  const D = [];
  for (const Y of ((F = sn(o, c)) == null ? void 0 : F.annotations) ?? []) {
    const te = gi(f, Y.anchor), B = te.status === "orphaned" ? gi(m, Y.anchor) : te;
    if (B.status !== "orphaned") {
      D.push({ ...B, id: Y.id });
      for (const j of _.filter((U) => ia(U, B)))
        j.element.classList.add("ink-highlight-saved"), j.element.dataset.inkAnnId = Y.id;
    }
  }
  He = { root: r, fullText: f, expectedMessageText: m, tokens: _, originals: y, saved: D, callbacks: n, cleanup: () => {
  }, style: r.getAttribute("style"), hadClass: r.classList.contains("ink-annotating") }, r.classList.add("ink-annotating"), r.style.setProperty("user-select", "none"), r.style.setProperty("-webkit-user-select", "none"), r.style.setProperty("-webkit-touch-callout", "none"), Object.assign(Ue, { active: !0, chatId: s, messageId: e, swipeId: c, inputMode: i.inputMode ?? ((re = window.matchMedia) != null && re.call(window, "(pointer: coarse)").matches ? "mobile" : "desktop"), selections: [], rangeAnchorToken: null });
  const H = {
    root: r,
    tokens: _,
    tokenAt: (Y) => {
      const te = Y instanceof Element ? Y.closest(".ink-token") : null;
      return te && r.contains(te) ? _.find((B) => B.element === te) : void 0;
    },
    preview: bo,
    addRange: Up,
    selectExisting: (Y) => {
      var B;
      const te = Y.element.dataset.inkAnnId;
      return te ? ((B = n.onSelectExisting) == null || B.call(n, te), !0) : !1;
    },
    getRangeAnchor: () => Ue.rangeAnchorToken,
    setRangeAnchor: (Y) => {
      Ue.rangeAnchorToken = Y;
    }
  }, X = Ue.inputMode === "mobile" ? Vp(H, { rangeMode: i.rangeMode }) : Dp(H), J = (Y) => {
    Y.key === "Escape" && !Y.isComposing && (Y.preventDefault(), bn());
  };
  r.ownerDocument.addEventListener("keydown", J), He.cleanup = () => {
    X(), r.ownerDocument.removeEventListener("keydown", J);
  };
}
function bn() {
  var t;
  const e = He;
  if (e) {
    e.cleanup();
    for (const { node: n, wrappers: i } of e.originals) {
      (t = i[0]) == null || t.replaceWith(n);
      for (const a of i.slice(1)) a.remove();
    }
    e.hadClass || e.root.classList.remove("ink-annotating"), e.root.className || e.root.removeAttribute("class"), e.style === null ? e.root.removeAttribute("style") : e.root.setAttribute("style", e.style);
  }
  He = void 0, Object.assign(Ue, { active: !1, chatId: "", messageId: null, swipeId: "", inputMode: "desktop", selections: [], rangeAnchorToken: null });
}
async function Bp() {
  if (!He || Ue.messageId === null) return;
  const e = He.callbacks.onConfirm, t = {
    chatId: Ue.chatId,
    messageId: Ue.messageId,
    swipeId: Ue.swipeId,
    expectedMessageText: He.expectedMessageText,
    domText: He.fullText,
    selections: Ue.selections.map((n) => ({ ...n, anchor: { ...n.anchor } }))
  };
  bn(), t.selections.length && await e(t);
}
const Ze = /* @__PURE__ */ st(/* @__PURE__ */ new Map());
function Gt(e) {
  return JSON.stringify([e.chatId, e.messageId, e.swipeId, e.annotationId]);
}
function Ga(e, t, n, i = {}) {
  const a = Gt(e), o = Ze.get(a);
  if (o && o.phase !== "error") return;
  const r = {
    key: a,
    target: { ...e },
    phase: t,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: n,
    ...i.reusePending ? { pendingCandidate: o == null ? void 0 : o.pendingCandidate, pendingDraft: o == null ? void 0 : o.pendingDraft } : {}
  };
  return Ze.set(a, r), r;
}
function Ri(e, t) {
  var n;
  return ((n = Ze.get(Gt(e))) == null ? void 0 : n.runToken) === t;
}
function Jp(e, t, n, i) {
  const a = Gt(e), o = Ze.get(a);
  if (!o || o.runToken !== t) return;
  const r = {
    key: a,
    target: { ...e },
    phase: n,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: i,
    pendingCandidate: o.pendingCandidate,
    pendingDraft: o.pendingDraft
  };
  return Ze.set(a, r), r;
}
function yn(e, t, n) {
  const i = Ze.get(Gt(e));
  return !i || i.runToken !== t ? !1 : (Object.assign(i, n), !0);
}
function Kp(e) {
  const t = Gt(e), n = Ze.get(t);
  n && (n.pendingCandidate = void 0, n.pendingDraft = void 0, n.phase === "error" && n.failedPhase === "saving" && Ze.delete(t));
}
function zt(e, t) {
  return Ri(e, t) ? Ze.delete(Gt(e)) : !1;
}
function bi(e) {
  var n;
  const t = Ze.get(Gt(e));
  t && (Ze.delete(t.key), (n = t.cancel) == null || n.call(t));
}
function lr(e) {
  for (const t of [...Ze.values()]) (e === void 0 || t.target.chatId === e) && bi(t.target);
}
const Fo = "阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。", Wp = [
  { id: "nai-columns", name: "NAI V4.5/V5 分栏预设", builtin: !0, targetHint: "nai", systemRules: "为 NovelAI V4.5/V5 编写英文 Danbooru 标签。basePrompt 只写公共场景、构图与光线。每个角色单独放入 characters，使用 characterRef 引用名录角色；dynamicOverride 写本次服装、表情和动作，非空时会完全替换默认动态。不得猜测画幅。V4.5 最多 6 个角色，V5 最多 22 个角色。", extraRules: "", contextTemplate: Fo },
  { id: "anima-hybrid", name: "ComfyUI Anima 混合预设", builtin: !0, targetHint: "anima", systemRules: "为 Anima 生成英文标签 basePrompt 与补充镜头关系的英文自然语言 nlPrompt。角色放入 characters，使用 characterRef；dynamicOverride 描述本次动态并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: Fo },
  { id: "moss-natural", name: "ComfyUI Moss 自然语言预设", builtin: !0, targetHint: "moss", systemRules: "为 Moss 编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: Fo }
], qp = [
  { id: "default-style", name: "默认画风", builtin: !0, positivePrefix: "very aesthetic, masterpiece", positiveSuffix: "no text", negativePrompt: Ur }
], Gp = [
  { id: "llm-default", name: "独立提示词 API", mode: "custom", baseUrl: "", model: "", stream: !0, temperature: 0.7, maxTokens: 2048, timeoutMs: 12e4 }
], Yp = [
  { id: "nai-official", type: "nai", name: "NovelAI 官方", endpoint: "https://image.novelai.net", autoAppendPath: !0, timeoutMs: 12e4 },
  { id: "comfy-default", type: "comfyui", name: "ComfyUI", channel: "st_proxy", endpoint: "http://127.0.0.1:8188", timeoutMs: 12e4 }
], Zp = [
  { id: "nai-5", name: "NAI V5", backendType: "nai", connectionId: "nai-official", promptMode: "tags", llmPresetId: "nai-columns", defaultStylePresetId: "default-style", defaultSize: "portrait", naiParams: { model: "nai-diffusion-5-full", steps: 23, scale: 5, cfgRescale: 0, sampler: "k_euler_ancestral", noiseSchedule: "karras", useCharCaptions: !0 } },
  { id: "comfy-anima", name: "ComfyUI Anima", backendType: "comfyui", connectionId: "comfy-default", promptMode: "hybrid", llmPresetId: "anima-hybrid", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } },
  { id: "comfy-moss", name: "ComfyUI Moss", backendType: "comfyui", connectionId: "comfy-default", promptMode: "natural", llmPresetId: "moss-natural", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } }
];
function Ya() {
  return JSON.parse(JSON.stringify({ version: 1, theme: "auto", showFloatingBall: !1, activeLlmConnectionId: "llm-default", activeProfileId: "nai-5", contextPreviousMessages: 1, autoSelectOnAssistantMessage: !1, autoSelectMaxSentences: 2, autoGenerateAfterPrompt: !1, imageHistoryLimit: 500, llmConnections: Gp, imageConnections: Yp, profiles: Zp, llmPresets: Wp, stylePresets: qp, globalCharacters: [] }));
}
const Ld = "inkframe_secrets_v1", yi = "(?:x[_-]?api[_-]?key|api[_-]?key|x[_-]?auth[_-]?token|authorization|proxy[_-]?password|password|secrets?|token|access[_-]?token|refresh[_-]?token|auth[_-]?value|cookie|set[_-]?cookie)", Xp = new RegExp(`^${yi}$`, "i"), Qp = new RegExp(`(?:^|[^A-Za-z0-9_-])${yi}["']?\\s*:`, "i"), em = new RegExp(`(["'])(${yi})\\1(\\s*:\\s*)(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|[^,\\s}\\]]+)`, "gi"), tm = new RegExp(`(\\\\"${yi}\\\\"\\s*:\\s*\\\\")[\\s\\S]*?(?=\\\\")`, "gi"), nm = new RegExp(`((?:^|[^A-Za-z0-9_-])${yi}\\s*:[ \\t]*)([^\\r\\n<>]+)`, "gi"), im = new RegExp(`([?&](?:${yi}|key)=)[^&#\\s"'<>]*`, "gi"), am = new RegExp(`https?:\\/\\/[^/@\\s]+@|[?&](?:${yi}|key)=`, "i"), om = /\bBearer\s+[^\s"'<>;,}]+|\b(?:sk|pst)-[A-Za-z0-9_.-]+/i;
function wa() {
  const e = localStorage.getItem(Ld);
  if (e === null) return {};
  const t = JSON.parse(e);
  if (!t || typeof t != "object" || Array.isArray(t) || Object.values(t).some((n) => typeof n != "string")) throw new Error("本地密钥库格式无效");
  return t;
}
function ga(e) {
  return wa()[e] ?? "";
}
function Rd(e, t) {
  const n = wa();
  t.trim() ? Object.defineProperty(n, e, { value: t.trim(), enumerable: !0, configurable: !0, writable: !0 }) : delete n[e], localStorage.setItem(Ld, JSON.stringify(n));
}
function Dd(e) {
  Rd(e, "");
}
function Vd(e) {
  return Xp.test(e);
}
function hi(e) {
  const t = e.replace(/\\u([a-f0-9]{4})/gi, (n, i) => String.fromCharCode(parseInt(i, 16))).replace(/\\(["'])/g, "$1");
  return Qp.test(t) || am.test(t) || om.test(t);
}
function Jr(e) {
  const t = Object.values(wa()).filter(Boolean).sort((o, r) => r.length - o.length), n = /* @__PURE__ */ new WeakSet(), i = (o) => {
    if (t.includes(o)) return "***";
    if (/^\s*[[{"]/.test(o)) {
      let r;
      try {
        r = JSON.parse(o);
      } catch {
      }
      if (r !== null && typeof r == "object") return JSON.stringify(a(r));
      if (typeof r == "string") return JSON.stringify(i(r));
    }
    for (const r of t)
      r.length >= 6 && (o = o.split(r).join("***"));
    return o.replace(tm, "$1***").replace(em, (r, s, c, f) => `${s}${c}${s}${f}"***"`).replace(nm, "$1***").replace(/\bBearer\s+[^\s"'<>;,}]+/gi, "Bearer ***").replace(/\b(?:sk|pst)-[A-Za-z0-9_.-]+/g, "***").replace(/(https?:\/\/)[^/@\s]+@/gi, "$1***@").replace(im, "$1***");
  }, a = (o) => {
    if (typeof o == "string") return i(o);
    if (!o || typeof o != "object") return o;
    if (n.has(o)) return "[Circular]";
    n.add(o);
    const r = Array.isArray(o) ? o.map(a) : Object.fromEntries(Object.entries(o).map(([s, c]) => [s, Vd(s) ? "***" : a(c)]));
    return n.delete(o), r;
  };
  return a(e);
}
const Kr = {
  llm: "llm:",
  nai: "nai:",
  comfyui: "comfy:"
};
function li(e) {
  return `${Kr.llm}${e}`;
}
function Hn(e) {
  return `${Kr.nai}${e}`;
}
function Fn(e) {
  return `${Kr.comfyui}${e}`;
}
function yo(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error(`${t} 必须为对象`);
  return e;
}
function Vt(e, t, n) {
  const i = yo(e, n);
  return Object.fromEntries(t.filter((a) => i[a] !== void 0).map((a) => [a, i[a]]));
}
function ot(e, t) {
  if (typeof e != "string") throw new Error(`${t} 必须为字符串`);
}
function Ln(e, t) {
  if (typeof e != "boolean") throw new Error(`${t} 必须为布尔值`);
}
function bt(e, t, n) {
  if (!t.includes(e)) throw new Error(`${n} 取值无效`);
}
function At(e, t, n, i, a = !1) {
  if (typeof e != "number" || !Number.isFinite(e) || e < t || e > n || a && !Number.isInteger(e)) throw new Error(`${i} 超出范围`);
}
function Vn(e, t, n) {
  if (!Array.isArray(e)) throw new Error(`${t} 必须为数组`);
  const i = /* @__PURE__ */ new Set();
  return e.map((a) => {
    const o = n(a);
    if (ot(o.id, `${t}.id`), ot(o.name, `${t}.name`), !o.id || i.has(o.id)) throw new Error(`${t} 存在空或重复 id`);
    return i.add(o.id), o;
  });
}
function Ud(e, t) {
  const n = e[t];
  if (n === void 0 || typeof n == "string" && !n.trim()) {
    delete e[t];
    return;
  }
  if (typeof n != "string" || !ht(n)) throw new Error(`${t} 必须为有效的服务端图片路径`);
}
function Wr(e) {
  const t = Vt(e, ["id", "name", "avatarImage", "aliases", "briefNote", "staticTraits", "defaultDynamic"], "角色卡");
  if (Ud(t, "avatarImage"), Ti(t.avatarImage), !Array.isArray(t.aliases) || t.aliases.some((n) => typeof n != "string")) throw new Error("角色 aliases 必须为字符串数组");
  if (t.briefNote !== void 0 && ot(t.briefNote, "briefNote"), t.staticTraits = Vt(t.staticTraits, ["tags", "natural"], "staticTraits"), ot(t.staticTraits.tags, "staticTraits.tags"), ot(t.staticTraits.natural, "staticTraits.natural"), t.defaultDynamic !== void 0) {
    t.defaultDynamic = Vt(t.defaultDynamic, ["tags", "natural"], "defaultDynamic");
    for (const [n, i] of Object.entries(t.defaultDynamic)) ot(i, `defaultDynamic.${n}`);
  }
  return t;
}
function _a(e) {
  const t = { ...Ya(), ...yo(e, "配置") };
  bt(t.version, [1], "version"), bt(t.theme, ["auto", "dark", "light"], "theme");
  for (const n of ["showFloatingBall", "autoSelectOnAssistantMessage", "autoGenerateAfterPrompt"]) Ln(t[n], n);
  for (const n of ["activeLlmConnectionId", "activeProfileId"]) ot(t[n], n);
  return At(t.contextPreviousMessages, 0, 5, "前文楼数", !0), At(t.autoSelectMaxSentences, 1, 5, "自动选句数量", !0), At(t.imageHistoryLimit, 50, 5e3, "imageHistoryLimit", !0), t.llmConnections = Vn(t.llmConnections, "LLM 连接", (n) => {
    const i = Vt(n, ["id", "name", "mode", "baseUrl", "model", "stream", "temperature", "maxTokens", "timeoutMs"], "LLM 连接");
    if (bt(i.mode, ["custom", "st_main"], "LLM mode"), ot(i.baseUrl, "baseUrl"), ot(i.model, "model"), Ln(i.stream, "stream"), hi(i.baseUrl)) throw new Error("LLM 连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return At(i.temperature, 0, 2, "temperature"), At(i.maxTokens, 1, 1e6, "maxTokens", !0), At(i.timeoutMs, 1, 36e5, "timeoutMs", !0), i;
  }), t.imageConnections = Vn(t.imageConnections, "生图连接", (n) => {
    const i = Vt(n, ["id", "name", "type", "endpoint", "autoAppendPath", "channel", "authHeaderName", "timeoutMs"], "生图连接");
    if (bt(i.type, ["nai", "comfyui"], "backend"), ot(i.endpoint, "endpoint"), At(i.timeoutMs, 1, 36e5, "timeoutMs", !0), hi(i.endpoint)) throw new Error("生图连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return i.type === "nai" ? (Ln(i.autoAppendPath, "autoAppendPath"), delete i.channel, delete i.authHeaderName) : (bt(i.channel, ["st_proxy", "direct"], "ComfyUI channel"), i.authHeaderName !== void 0 && ot(i.authHeaderName, "authHeaderName"), delete i.autoAppendPath), i;
  }), t.profiles = Vn(t.profiles, "模型方案", (n) => {
    const i = Vt(n, ["id", "name", "backendType", "connectionId", "promptMode", "llmPresetId", "defaultStylePresetId", "defaultSize", "defaultCustomWidth", "defaultCustomHeight", "naiParams", "comfyParams"], "方案");
    bt(i.backendType, ["nai", "comfyui"], "backendType"), bt(i.promptMode, ["tags", "hybrid", "natural"], "promptMode"), bt(i.defaultSize, ["portrait", "landscape", "square", "custom"], "defaultSize");
    for (const a of ["connectionId", "llmPresetId", "defaultStylePresetId"]) ot(i[a], a);
    for (const a of ["defaultCustomWidth", "defaultCustomHeight"]) i[a] !== void 0 && At(i[a], 64, 2048, a, !0);
    if (i.backendType === "nai") {
      const a = Vt(i.naiParams, ["model", "steps", "scale", "cfgRescale", "sampler", "noiseSchedule", "useCharCaptions", "varietyBoost", "seed"], "NAI 参数");
      bt(a.model, Vr, "NAI 模型"), bt(a.sampler, ["k_euler", "k_euler_ancestral", "k_dpmpp_2s_ancestral", "k_dpmpp_2m", "k_dpmpp_2m_sde", "k_dpmpp_sde", "ddim"], "sampler"), bt(a.noiseSchedule, ["karras", "exponential", "polyexponential"], "noiseSchedule"), At(a.steps, 1, 50, "steps", !0), At(a.scale, 0, 100, "scale"), At(a.cfgRescale, 0, 1, "cfgRescale"), Ln(a.useCharCaptions, "useCharCaptions"), a.seed !== void 0 && At(a.seed, 0, Number.MAX_SAFE_INTEGER - 1, "seed", !0), a.varietyBoost !== void 0 && Ln(a.varietyBoost, "varietyBoost"), i.naiParams = a, delete i.comfyParams;
    } else {
      i.comfyParams = Vt(i.comfyParams, ["workflowJson"], "ComfyUI 参数");
      const a = i.comfyParams.workflowJson;
      ot(a, "workflowJson"), Ti(a), delete i.naiParams;
    }
    return i;
  }), t.llmPresets = Vn(t.llmPresets, "LLM 预设", (n) => {
    const i = Vt(n, ["id", "name", "note", "builtin", "targetHint", "systemRules", "extraRules", "contextTemplate"], "LLM 预设");
    i.note !== void 0 && (ot(i.note, "note"), Ti(i.note)), bt(i.targetHint, ["nai", "anima", "moss", "custom"], "targetHint");
    for (const a of ["systemRules", "extraRules", "contextTemplate"]) ot(i[a], a);
    return i.builtin !== void 0 && Ln(i.builtin, "builtin"), i;
  }), t.stylePresets = Vn(t.stylePresets, "画风预设", (n) => {
    const i = Vt(n, ["id", "name", "coverImage", "builtin", "positivePrefix", "positiveSuffix", "negativePrompt"], "画风预设");
    Ud(i, "coverImage"), Ti(i.coverImage);
    for (const a of ["positivePrefix", "positiveSuffix", "negativePrompt"]) ot(i[a], a);
    return i.builtin !== void 0 && Ln(i.builtin, "builtin"), i;
  }), t.globalCharacters = Vn(t.globalCharacters, "角色卡", Wr), Vt(t, Object.keys(Ya()), "配置");
}
const N = /* @__PURE__ */ st(Ya()), vi = /* @__PURE__ */ pe(""), Me = /* @__PURE__ */ st({ version: 1, characters: [] });
function rm(e = at()) {
  const t = _a((e == null ? void 0 : e.extensionSettings.inkframe) ?? Ya()), n = JSON.parse(JSON.stringify(N));
  return Fd(n, t), Object.assign(N, t), Hd(e), N;
}
function jd(e = Ot()) {
  var n;
  const t = _a(N);
  e.extensionSettings.inkframe = t, xo(t), (n = e.saveSettingsDebounced) == null || n.call(e);
}
function Hd(e = at()) {
  var i;
  try {
    vi.value = e ? gt(e) : "";
  } catch {
    vi.value = "";
  }
  const t = yo(((i = e == null ? void 0 : e.chatMetadata) == null ? void 0 : i.inkframe) ?? { version: 1, characters: [] }, "聊天配置");
  bt(t.version, [1], "聊天 version");
  const n = { version: 1, characters: Vn(t.characters, "聊天角色", Wr) };
  for (const a of ["autoSelectOverride", "autoGenerateOverride"]) t[a] !== void 0 && (Ln(t[a], a), n[a] = t[a]);
  return delete Me.autoSelectOverride, delete Me.autoGenerateOverride, Object.assign(Me, n), Me;
}
async function sm(e = Ot()) {
  var t;
  if (!e.chatMetadata) throw new Error("当前没有可保存的聊天元数据");
  e.chatMetadata.inkframe = { version: 1, characters: Vn(Me.characters, "聊天角色", Wr), ...Me.autoSelectOverride !== void 0 ? { autoSelectOverride: Me.autoSelectOverride } : {}, ...Me.autoGenerateOverride !== void 0 ? { autoGenerateOverride: Me.autoGenerateOverride } : {} }, await ((t = e.saveMetadata) == null ? void 0 : t.call(e));
}
function Ti(e) {
  if (typeof e == "string" && hi(e)) throw new Error("配置含密钥字段或敏感请求头；请在本机密钥栏单独填写");
  if (!(!e || typeof e != "object"))
    for (const [t, n] of Object.entries(e)) {
      if (Vd(t)) throw new Error("导入配置含密钥字段；请在本机密钥栏单独填写");
      Ti(n);
    }
}
function js(e = N) {
  return JSON.stringify(_a(e), null, 2);
}
const lm = [
  "version",
  "llmConnections",
  "imageConnections",
  "profiles",
  "llmPresets",
  "stylePresets",
  "globalCharacters"
];
function Hs(e) {
  const t = e.trim().replace(/\/+$/, "");
  try {
    const n = new URL(t);
    return `${n.origin.toLowerCase()}${n.pathname.replace(/\/+$/, "")}`;
  } catch {
    return t.toLowerCase();
  }
}
const ci = "inkframe_endpoints_v1";
function dr(e) {
  const t = {};
  for (const n of e.llmConnections)
    t[li(n.id)] = `llm|${n.mode}|${Hs(n.baseUrl)}`;
  for (const n of e.imageConnections) {
    const i = n.type === "nai" ? Hn(n.id) : Fn(n.id), a = n.type === "comfyui" ? `|${n.channel}|${n.authHeaderName ?? ""}` : "";
    t[i] = `${n.type}${a}|${Hs(n.endpoint)}`;
  }
  return t;
}
function dm() {
  try {
    const e = localStorage.getItem(ci);
    if (!e) return {};
    const t = JSON.parse(e);
    return !t || typeof t != "object" || Array.isArray(t) ? {} : t;
  } catch {
    return {};
  }
}
function xo(e) {
  const t = wa(), n = Object.keys(t);
  if (!n.length) {
    localStorage.getItem(ci) !== null && localStorage.removeItem(ci);
    return;
  }
  const i = dr(e), a = {};
  for (const o of n)
    i[o] && (a[o] = i[o]);
  Object.keys(a).length ? localStorage.setItem(ci, JSON.stringify(a)) : localStorage.removeItem(ci);
}
function Fd(e, t) {
  const n = wa(), i = Object.keys(n);
  if (!i.length) {
    localStorage.getItem(ci) !== null && localStorage.removeItem(ci);
    return;
  }
  const a = dm(), o = dr(e), r = dr(t);
  for (const s of i) {
    const c = a[s] ?? o[s];
    c && (!r[s] || r[s] !== c) && Dd(s);
  }
  xo(t);
}
function Bo(e, t) {
  Rd(e, t), xo(N);
}
function Fs(e) {
  Dd(e), xo(N);
}
function cm(e, t = Ot()) {
  const n = JSON.parse(e), i = yo(n, "导入配置");
  for (const r of lm)
    if (!Object.hasOwn(i, r))
      throw new Error("不是完整的 Inkframe 全局配置文件；单条预设请前往「预设库」导入");
  Ti(n);
  const a = _a(n), o = JSON.parse(JSON.stringify(N));
  return Fd(o, a), Object.assign(N, a), jd(t), N;
}
const um = ':host,:host([data-theme="dark"]),[data-theme=dark]{--ink-color-scheme: dark;--ink-bg-base: #16171c;--ink-bg-elevated: #1e2028;--ink-bg-subtle: #252832;--ink-bg-hover: #2c303d;--ink-bg-active: #343949;--ink-bg-glass: rgba(24, 26, 34, .86);--ink-bg-scrim: rgba(11, 12, 16, .72);--ink-text-primary: #ece8e1;--ink-text-secondary: #9b9892;--ink-text-muted: #6e6c67;--ink-text-inverse: #171614;--ink-accent: #d4a359;--ink-accent-hover: #e0b26c;--ink-accent-active: #be8e46;--ink-accent-soft: rgba(212, 163, 89, .14);--ink-accent-soft-hover: rgba(212, 163, 89, .22);--ink-accent-border: rgba(212, 163, 89, .36);--ink-success: #79b48a;--ink-success-soft: rgba(121, 180, 138, .14);--ink-success-border: rgba(121, 180, 138, .34);--ink-warning: #d8a256;--ink-warning-soft: rgba(216, 162, 86, .14);--ink-warning-border: rgba(216, 162, 86, .34);--ink-danger: #d4726a;--ink-danger-hover: #e0837b;--ink-danger-active: #bf615a;--ink-danger-soft: rgba(212, 114, 106, .14);--ink-danger-border: rgba(212, 114, 106, .36);--ink-info: #7ea3c4;--ink-info-soft: rgba(126, 163, 196, .14);--ink-info-border: rgba(126, 163, 196, .34);--ink-border: rgba(255, 255, 255, .08);--ink-border-strong: rgba(255, 255, 255, .16);--ink-border-subtle: rgba(255, 255, 255, .045);--ink-focus-ring: 0 0 0 2px rgba(212, 163, 89, .38);--ink-shadow-sm: 0 2px 8px rgba(0, 0, 0, .24), 0 1px 2px rgba(0, 0, 0, .18);--ink-shadow-md: 0 10px 28px rgba(0, 0, 0, .36), 0 2px 6px rgba(0, 0, 0, .22);--ink-shadow-lg: 0 22px 58px rgba(0, 0, 0, .5), 0 4px 16px rgba(0, 0, 0, .28);--ink-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;--ink-font-serif: Georgia, "Songti SC", "Noto Serif SC", STSong, serif;--ink-font-mono: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;--ink-text-xs: 12px;--ink-text-sm: 13px;--ink-text-base: 14px;--ink-text-md: 15px;--ink-text-lg: 17px;--ink-text-xl: 20px;--ink-space-1: 4px;--ink-space-2: 8px;--ink-space-3: 12px;--ink-space-4: 16px;--ink-space-5: 20px;--ink-space-6: 24px;--ink-radius-xs: 4px;--ink-radius-sm: 7px;--ink-radius-md: 10px;--ink-radius-lg: 14px;--ink-radius-xl: 18px;--ink-radius-pill: 9999px;--ink-ease: cubic-bezier(.22, 1, .36, 1);--ink-duration-fast: .15s;--ink-duration-normal: .19s;--ink-duration-slow: .22s;--ink-touch-min: 44px;--ink-safe-bottom: env(safe-area-inset-bottom, 0px);--ink-z-dropdown: 100;--ink-z-modal: 25000;--ink-z-confirm: 26000;--ink-z-toast: 27000}:host([data-theme="light"]),[data-theme=light]{--ink-color-scheme: light;--ink-bg-base: #faf8f4;--ink-bg-elevated: #f2ede4;--ink-bg-subtle: #ebe4d8;--ink-bg-hover: #e3dacb;--ink-bg-active: #d9cebc;--ink-bg-glass: rgba(250, 248, 244, .88);--ink-bg-scrim: rgba(34, 29, 25, .42);--ink-text-primary: #2b2623;--ink-text-secondary: #686058;--ink-text-muted: #938a80;--ink-text-inverse: #faf8f4;--ink-accent: #9c6e2c;--ink-accent-hover: #875d22;--ink-accent-active: #724d1a;--ink-accent-soft: rgba(156, 110, 44, .11);--ink-accent-soft-hover: rgba(156, 110, 44, .18);--ink-accent-border: rgba(156, 110, 44, .34);--ink-success: #3e7a52;--ink-success-soft: rgba(62, 122, 82, .11);--ink-success-border: rgba(62, 122, 82, .28);--ink-warning: #a66c1f;--ink-warning-soft: rgba(166, 108, 31, .11);--ink-warning-border: rgba(166, 108, 31, .28);--ink-danger: #b54842;--ink-danger-hover: #9f3c37;--ink-danger-active: #8b332e;--ink-danger-soft: rgba(181, 72, 66, .1);--ink-danger-border: rgba(181, 72, 66, .28);--ink-info: #3d5a6c;--ink-info-soft: rgba(61, 90, 108, .11);--ink-info-border: rgba(61, 90, 108, .28);--ink-border: rgba(43, 38, 35, .1);--ink-border-strong: rgba(43, 38, 35, .19);--ink-border-subtle: rgba(43, 38, 35, .06);--ink-focus-ring: 0 0 0 2px rgba(156, 110, 44, .3);--ink-shadow-sm: 0 2px 8px rgba(43, 38, 35, .06), 0 1px 2px rgba(43, 38, 35, .04);--ink-shadow-md: 0 10px 28px rgba(43, 38, 35, .1), 0 2px 6px rgba(43, 38, 35, .06);--ink-shadow-lg: 0 24px 60px rgba(43, 38, 35, .16), 0 6px 16px rgba(43, 38, 35, .08)}:host{all:initial;display:block;color-scheme:var(--ink-color-scheme);font-family:var(--ink-font-sans);font-size:var(--ink-text-base);line-height:1.5;color:var(--ink-text-primary);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}*,*:before,*:after{box-sizing:border-box}button,input,textarea{font-family:inherit;font-size:inherit;color:inherit}@media(prefers-reduced-motion:reduce){:host,:host([data-theme="dark"]),:host([data-theme="light"]),[data-theme=dark],[data-theme=light]{--ink-duration-fast: .01ms;--ink-duration-normal: .01ms;--ink-duration-slow: .01ms}*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}', fm = '::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--ink-border-strong);border-radius:var(--ink-radius-pill)}::-webkit-scrollbar-thumb:hover{background:var(--ink-text-muted)}.ink-icon{display:inline-block;flex-shrink:0;vertical-align:middle;pointer-events:none}@keyframes ink-spin{to{transform:rotate(360deg)}}.ink-spinner{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.75px solid currentColor;border-right-color:transparent;animation:ink-spin .68s linear infinite;flex-shrink:0}.ink-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;border-radius:var(--ink-radius-sm);font-weight:500;letter-spacing:.01em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;text-decoration:none;background:transparent;color:var(--ink-text-primary);transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-btn:active:not(:disabled){transform:translateY(.5px)}.ink-btn:disabled{opacity:.46;cursor:not-allowed}.ink-btn--sm{height:30px;padding:0 11px;font-size:var(--ink-text-xs);border-radius:var(--ink-radius-sm)}.ink-btn--md{height:36px;padding:0 15px;font-size:var(--ink-text-sm);border-radius:var(--ink-radius-sm)}.ink-btn--icon.ink-btn--sm{width:30px;padding:0}.ink-btn--icon.ink-btn--md{width:36px;padding:0}.ink-btn--primary{background:var(--ink-accent);color:var(--ink-text-inverse);border-color:transparent;box-shadow:0 1px 2px #00000029}.ink-btn--primary:hover:not(:disabled){background:var(--ink-accent-hover)}.ink-btn--primary:active:not(:disabled){background:var(--ink-accent-active)}.ink-btn--secondary{background:var(--ink-bg-subtle);color:var(--ink-text-primary);border-color:var(--ink-border)}.ink-btn--secondary:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-btn--secondary:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--ghost{background:transparent;color:var(--ink-text-secondary);border-color:transparent}.ink-btn--ghost:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-btn--ghost:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--danger{background:var(--ink-danger-soft);color:var(--ink-danger);border-color:var(--ink-danger-border)}.ink-btn--danger:hover:not(:disabled){background:var(--ink-danger);color:#fff;border-color:var(--ink-danger)}.ink-btn--danger:active:not(:disabled){background:var(--ink-danger-active)}.ink-btn--capsule{border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border-color:var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-sm)}.ink-btn--capsule:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-accent-border)}.ink-btn--loading{cursor:progress}.ink-field{display:flex;flex-direction:column;gap:6px;width:100%}.ink-field-label{display:inline-flex;align-items:center;gap:6px;font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);letter-spacing:.02em}.ink-field-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;min-height:16px}.ink-field-hint{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.45}.ink-field-error{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.45}.ink-field-count{margin-left:auto;flex-shrink:0;font-size:11px;font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-input-wrap{display:flex;align-items:center;gap:8px;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-input-wrap--sm{min-height:32px}.ink-input-wrap--md{min-height:38px}.ink-input-wrap:hover:not(.ink-input-wrap--disabled){border-color:var(--ink-border-strong)}.ink-input-wrap:focus-within:not(.ink-input-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-input-wrap--error,.ink-input-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-input-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-input{flex:1;min-width:0;width:100%;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.45;padding:6px 0}.ink-input::placeholder{color:var(--ink-text-muted)}.ink-input:disabled{cursor:not-allowed}.ink-input-affix{display:inline-flex;align-items:center;color:var(--ink-text-muted);flex-shrink:0}.ink-input-toggle{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:-4px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-input-toggle:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-input-toggle:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap{display:flex;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-textarea-wrap:hover:not(.ink-textarea-wrap--disabled){border-color:var(--ink-border-strong)}.ink-textarea-wrap:focus-within:not(.ink-textarea-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap--error,.ink-textarea-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-textarea-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-textarea{width:100%;min-width:0;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.55;padding:9px 11px}.ink-textarea::placeholder{color:var(--ink-text-muted)}.ink-textarea--mono{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);line-height:1.6}.ink-textarea--resize-none{resize:none}.ink-textarea--resize-vertical{resize:vertical}.ink-select{position:relative;width:100%}.ink-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;background:var(--ink-bg-subtle);color:var(--ink-text-primary);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-select-trigger--sm{min-height:32px;font-size:var(--ink-text-xs)}.ink-select-trigger--md{min-height:38px;font-size:var(--ink-text-sm)}.ink-select-trigger:hover:not(:disabled){border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-select-trigger:focus-visible,.ink-select-trigger--open{outline:none;border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-select-trigger--error{border-color:var(--ink-danger-border)}.ink-select-trigger:disabled{opacity:.5;cursor:not-allowed}.ink-select-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-thumb{width:24px;height:24px;border-radius:5px;object-fit:cover;object-position:center 20%;flex-shrink:0;border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-select-trigger--sm .ink-select-thumb{width:20px;height:20px;border-radius:4px}.ink-select-placeholder{color:var(--ink-text-muted)}.ink-select-chevron{color:var(--ink-text-muted);transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-select-trigger--open .ink-select-chevron{transform:rotate(180deg);color:var(--ink-accent)}.ink-select-menu{position:absolute;top:calc(100% + 5px);left:0;right:0;z-index:var(--ink-z-dropdown);max-height:272px;overflow-y:auto;padding:5px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-md);box-shadow:var(--ink-shadow-md)}.ink-select-group-label{padding:7px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-text-muted);-webkit-user-select:none;user-select:none}.ink-select-group-label:not(:first-child){margin-top:4px;padding-top:9px;border-top:1px solid var(--ink-border-subtle)}.ink-select-option{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 9px;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-primary);text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-select-option--active:not(.ink-select-option--disabled),.ink-select-option:hover:not(.ink-select-option--disabled){background:var(--ink-bg-hover)}.ink-select-option--selected{background:var(--ink-accent-soft)}.ink-select-option--selected:hover:not(.ink-select-option--disabled),.ink-select-option--selected.ink-select-option--active:not(.ink-select-option--disabled){background:var(--ink-accent-soft-hover)}.ink-select-option--disabled{opacity:.42;cursor:not-allowed}.ink-select-option-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-select-option-label{font-size:var(--ink-text-sm);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option--selected .ink-select-option-label{color:var(--ink-accent);font-weight:500}.ink-select-option-subtitle{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option-check{color:var(--ink-accent);flex-shrink:0}.ink-select-empty{padding:14px 10px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-dropdown-enter-active,.ink-dropdown-leave-active{transition:opacity var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease);transform-origin:top center}.ink-dropdown-enter-from,.ink-dropdown-leave-to{opacity:0;transform:translateY(-4px) scale(.985)}.ink-switch{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;width:100%;cursor:pointer;-webkit-user-select:none;user-select:none}.ink-switch--disabled{opacity:.48;cursor:not-allowed}.ink-switch-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-switch-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);line-height:1.4}.ink-switch-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-switch-control{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;cursor:inherit;flex-shrink:0;margin-top:1px}.ink-switch-control:focus-visible .ink-switch-track{box-shadow:var(--ink-focus-ring)}.ink-switch-track{position:relative;display:inline-flex;align-items:center;width:40px;height:22px;padding:2px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-strong);transition:background-color var(--ink-duration-normal) var(--ink-ease),border-color var(--ink-duration-normal) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-switch-track--checked{background:var(--ink-accent);border-color:var(--ink-accent)}.ink-switch-thumb{width:16px;height:16px;border-radius:50%;background:var(--ink-text-secondary);box-shadow:0 1px 3px #00000047;transform:translate(0);transition:transform var(--ink-duration-normal) var(--ink-ease),background-color var(--ink-duration-normal) var(--ink-ease)}.ink-switch-track--checked .ink-switch-thumb{transform:translate(18px);background:var(--ink-text-inverse)}.ink-modal-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-modal);display:flex;align-items:center;justify-content:center;padding:24px;background:var(--ink-bg-scrim);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.ink-modal{position:relative;display:flex;flex-direction:column;width:100%;max-height:min(86vh,820px);background:var(--ink-bg-base);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl);box-shadow:var(--ink-shadow-lg);overflow:hidden;outline:none}.ink-modal--sm{max-width:440px}.ink-modal--md{max-width:620px}.ink-modal--lg{max-width:860px}.ink-modal--xl{max-width:1040px}.ink-modal-handle{display:none}.ink-modal-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px 16px;border-bottom:1px solid var(--ink-border);flex-shrink:0}.ink-modal-heading{display:flex;flex-direction:column;gap:4px;min-width:0}.ink-modal-title{margin:0;font-size:var(--ink-text-lg);font-weight:600;letter-spacing:-.01em;color:var(--ink-text-primary);line-height:1.3}.ink-modal-subtitle{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-modal-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;margin:-4px -6px 0 0;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-modal-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-modal-close:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-modal-body{flex:1;min-height:0;overflow-y:auto;padding:20px 24px}.ink-modal-footer{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 24px 18px;border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated);flex-shrink:0}.ink-modal-enter-active,.ink-modal-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-active .ink-modal,.ink-modal-leave-active .ink-modal,.ink-modal-enter-active .ink-confirm,.ink-modal-leave-active .ink-confirm{transition:transform var(--ink-duration-slow) var(--ink-ease),opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-from,.ink-modal-leave-to{opacity:0}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal,.ink-modal-enter-from .ink-confirm,.ink-modal-leave-to .ink-confirm{opacity:0;transform:translateY(10px) scale(.985)}.ink-confirm-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-confirm);display:flex;align-items:center;justify-content:center;padding:20px;background:var(--ink-bg-scrim);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}.ink-confirm{width:100%;max-width:400px;padding:22px 24px 20px;background:var(--ink-bg-elevated);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-lg);box-shadow:var(--ink-shadow-lg);outline:none}.ink-confirm-header{display:flex;align-items:center;gap:12px;margin-bottom:10px}.ink-confirm-badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);color:var(--ink-accent);flex-shrink:0}.ink-confirm-badge--danger{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-confirm-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-confirm-message{margin:0 0 20px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.6;white-space:pre-wrap}.ink-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px}.ink-toast-region{position:fixed;z-index:var(--ink-z-toast);display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 28px))}.ink-toast-region--top-right{top:18px;right:18px;align-items:flex-end}.ink-toast-region--bottom-center{bottom:calc(20px + var(--ink-safe-bottom));left:50%;transform:translate(-50%);align-items:center}.ink-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;min-width:220px;max-width:100%;padding:10px 12px 10px 14px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--ink-shadow-md)}.ink-toast--info{border-color:var(--ink-info-border)}.ink-toast--success{border-color:var(--ink-success-border)}.ink-toast--warning{border-color:var(--ink-warning-border)}.ink-toast--error{border-color:var(--ink-danger-border)}.ink-toast-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.ink-toast--info .ink-toast-icon{color:var(--ink-info)}.ink-toast--success .ink-toast-icon{color:var(--ink-success)}.ink-toast--warning .ink-toast-icon{color:var(--ink-warning)}.ink-toast--error .ink-toast-icon{color:var(--ink-danger)}.ink-toast-message{flex:1;min-width:0;font-size:var(--ink-text-sm);line-height:1.4;word-break:break-word}.ink-toast-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-toast-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-toast-enter-active,.ink-toast-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-toast-enter-from,.ink-toast-leave-to{opacity:0;transform:translateY(-6px) scale(.96)}.ink-tabs{position:relative;display:flex}.ink-tabs--horizontal{flex-direction:row;align-items:center;gap:4px;border-bottom:1px solid var(--ink-border);overflow-x:auto;scrollbar-width:none}.ink-tabs--horizontal::-webkit-scrollbar{display:none}.ink-tabs--vertical{flex-direction:column;align-items:stretch;gap:3px}.ink-tab{position:relative;display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-sm);font-weight:500;white-space:nowrap;cursor:pointer;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab{padding:10px 14px;border-radius:var(--ink-radius-sm) var(--ink-radius-sm) 0 0}.ink-tabs--vertical .ink-tab{justify-content:flex-start;padding:9px 13px;border-radius:var(--ink-radius-sm);text-align:left}.ink-tab:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-tab--active{color:var(--ink-text-primary)}.ink-tabs--vertical .ink-tab--active{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-tab--disabled{opacity:.42;cursor:not-allowed}.ink-tab:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-tabs--horizontal .ink-tab:after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:var(--ink-accent);transform:scaleX(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab--active:after{transform:scaleX(1);opacity:1}.ink-tabs--vertical .ink-tab:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:2.5px;border-radius:0 2px 2px 0;background:var(--ink-accent);transform:scaleY(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--vertical .ink-tab--active:before{transform:scaleY(1);opacity:1}.ink-tab-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.ink-tab-badge{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:11px;font-family:var(--ink-font-mono);line-height:1}.ink-tab--active .ink-tab-badge{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 24px;border:1px dashed var(--ink-border-strong);border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated)}.ink-empty--compact{padding:26px 18px}.ink-empty-medallion{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;margin-bottom:14px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-empty--compact .ink-empty-medallion{width:40px;height:40px;margin-bottom:10px}.ink-empty-title{margin:0 0 6px;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-empty-desc{margin:0;max-width:360px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.55}.ink-empty-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:18px}@media(max-width:768px){.ink-modal-backdrop{align-items:flex-end;padding:0}.ink-modal{max-width:100%;width:100%;height:auto;max-height:90vh;max-height:90dvh;border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0;border-bottom:none}.ink-modal-handle{display:block;width:38px;height:4px;margin:10px auto 2px;border-radius:var(--ink-radius-pill);background:var(--ink-border-strong);flex-shrink:0}.ink-modal-header{padding:12px 18px 14px}.ink-modal-body{padding:16px 18px}.ink-modal-footer{padding:12px 18px calc(14px + var(--ink-safe-bottom))}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal{opacity:1;transform:translateY(100%)}.ink-toast-region--top-right{top:calc(12px + env(safe-area-inset-top,0px));right:auto;bottom:auto;left:50%;transform:translate(-50%);align-items:center}.ink-btn--md,.ink-select-trigger--md,.ink-input-wrap--md,.ink-modal-close{min-height:var(--ink-touch-min)}.ink-btn--icon.ink-btn--md,.ink-modal-close{min-width:var(--ink-touch-min)}.ink-select-option{min-height:var(--ink-touch-min)}}@media(pointer:coarse){.ink-btn,.ink-select-trigger,.ink-select-option,.ink-modal-close,.ink-input-toggle,.ink-toast-close,.ink-tab{min-height:var(--ink-touch-min)}.ink-btn--icon,.ink-modal-close,.ink-input-toggle,.ink-toast-close{min-width:var(--ink-touch-min)}}', pm = "@keyframes ink-shimmer{0%{background-position:-180% 0}to{background-position:180% 0}}@keyframes ink-card-flash{0%{box-shadow:0 0 #d4a3598c}50%{box-shadow:0 0 0 4px #d4a35947}to{box-shadow:0 0 #d4a35900}}@keyframes ink-cta-pulse{0%,to{box-shadow:0 1px 3px #0000002e,0 0 #d4a35947}50%{box-shadow:0 2px 10px #d4a35942,0 0 0 3px #d4a3591f}}.ink-ann-bar{position:relative;display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(12px + var(--ink-safe-bottom));border-radius:var(--ink-radius-xl);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary)}.ink-ann-bar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-ann-bar-status{display:inline-flex;align-items:center;gap:8px;min-width:0}.ink-ann-bar-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);font-size:var(--ink-text-xs);font-weight:600;letter-spacing:.01em}.ink-ann-bar-hint{font-size:var(--ink-text-xs);color:var(--ink-text-secondary)}.ink-ann-bar-anchor-tip{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:var(--ink-text-xs);line-height:1.35}.ink-ann-bar-anchor-clear{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border:none;border-radius:var(--ink-radius-pill);background:transparent;color:inherit;font-size:11px;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:2px;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-ann-bar-anchor-clear:hover{opacity:.8}.ink-ann-bar-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow-y:auto;padding:2px 0}.ink-ann-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 6px 4px 9px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);color:var(--ink-text-primary);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip:hover{border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-ann-chip-idx{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:50%;background:var(--ink-accent-soft);color:var(--ink-accent);font-size:10px;font-family:var(--ink-font-mono);font-weight:600;flex-shrink:0}.ink-ann-chip-text{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--ink-font-serif);color:var(--ink-text-primary)}.ink-ann-chip-remove{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip-remove:hover{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-ann-chip-remove:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-ann-bar-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-ann-bar-secondary{display:inline-flex;align-items:center;gap:6px}.ink-ann-bar-cta{border-radius:var(--ink-radius-pill);padding-left:16px;padding-right:16px}.ink-ann-bar-cta--ready{animation:ink-cta-pulse 2.4s var(--ink-ease) infinite}.ink-ann-bar-cta--ready:hover:not(:disabled){transform:translateY(-1px)}.ink-card{position:relative;width:100%;max-width:680px;margin:0 auto;border-radius:12px;color:var(--ink-text-primary);transition:box-shadow var(--ink-duration-normal) var(--ink-ease)}.ink-card--flash{animation:ink-card-flash 1.1s var(--ink-ease) 1}.ink-card-orphan-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);color:var(--ink-text-secondary);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-card-quote{display:flex;align-items:baseline;gap:8px;min-width:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-card-quote-mark{width:2px;align-self:stretch;min-height:13px;border-radius:2px;background:var(--ink-accent);opacity:.72;flex-shrink:0}.ink-card-quote-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-card-error{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 14px;margin-bottom:8px;border-radius:11px;background:var(--ink-danger-soft);border:1px solid var(--ink-danger-border);color:var(--ink-text-primary)}.ink-card-error-body{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1}.ink-card-error-icon{color:var(--ink-danger);margin-top:2px;flex-shrink:0}.ink-card-error-content{display:flex;flex-direction:column;gap:3px;min-width:0}.ink-card-error-title{font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-danger)}.ink-card-error-message{font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.5;word-break:break-word}.ink-card-error-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-skeleton{position:relative;display:flex;flex-direction:column;justify-content:space-between;width:100%;max-height:460px;min-height:180px;padding:14px 16px;border-radius:12px;border:1px solid var(--ink-border);background:linear-gradient(110deg,var(--ink-bg-elevated) 24%,var(--ink-bg-subtle) 45%,var(--ink-bg-elevated) 66%);background-size:260% 100%;animation:ink-shimmer 2.1s linear infinite;overflow:hidden;box-shadow:var(--ink-shadow-sm)}.ink-card-skeleton-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.ink-card-skeleton-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;margin:auto 0;padding:16px 0;text-align:center}.ink-card-skeleton-orb{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-card-skeleton-status{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);letter-spacing:.01em}.ink-card-skeleton-meta{font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-card-skeleton-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px}.ink-card-draft{display:flex;flex-direction:column;gap:10px;padding:13px 15px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border);box-shadow:var(--ink-shadow-sm)}.ink-card-draft-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.ink-card-draft-meta{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-draft-summary{margin:0;font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-secondary);line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.ink-card-draft-summary--empty{font-family:var(--ink-font-sans);font-style:italic;color:var(--ink-text-muted)}.ink-card-draft-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}.ink-card-gallery{position:relative;display:flex;justify-content:center;width:100%;border-radius:12px;overflow:hidden;background:var(--ink-bg-elevated);box-shadow:var(--ink-shadow-md)}.ink-card-gallery-figure{position:relative;margin:0;width:100%;display:flex;justify-content:center;align-items:center;background:var(--ink-bg-base)}.ink-card-gallery-img{display:block;width:100%;height:auto;max-height:74vh;object-fit:contain;border-radius:12px;cursor:pointer;user-select:none;-webkit-user-select:none}.ink-card-quote-overlay{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:2}.ink-card-quote-pill{display:inline-flex;align-items:center;gap:6px;max-width:min(82%,440px);padding:4px 10px;border-radius:var(--ink-radius-pill);background:#1011167a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);color:#f2eee8e6;font-family:var(--ink-font-serif);font-size:11px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-card-counter-pill{position:absolute;right:10px;bottom:10px;z-index:2;padding:3px 9px;border-radius:var(--ink-radius-pill);background:#1011168a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:#f2eee8eb;font-family:var(--ink-font-mono);font-size:11px;line-height:1.35;pointer-events:none;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-card-busy-pill{position:absolute;top:42px;left:50%;transform:translate(-50%);z-index:4;display:inline-flex;align-items:center;gap:8px;padding:6px 10px 6px 12px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-accent-border);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary);font-size:var(--ink-text-xs);white-space:nowrap}.ink-card-toolbar{position:absolute;left:50%;bottom:12px;transform:translate(-50%,6px);z-index:3;display:inline-flex;align-items:center;gap:2px;max-width:calc(100% - 20px);padding:4px 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);opacity:0;pointer-events:none;transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-gallery:hover .ink-card-toolbar,.ink-card-gallery:focus-within .ink-card-toolbar,.ink-card-gallery--controls-visible .ink-card-toolbar{opacity:1;pointer-events:auto;transform:translate(-50%)}.ink-card-gallery:hover .ink-card-counter-pill,.ink-card-gallery--controls-visible .ink-card-counter-pill{opacity:.35}.ink-card-tool-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-primary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-tool-btn:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-card-tool-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-card-tool-btn:disabled{opacity:.38;cursor:not-allowed}.ink-card-tool-sep{width:1px;height:16px;margin:0 3px;background:var(--ink-border-strong);flex-shrink:0}.ink-card-tool-count{padding:0 5px;font-family:var(--ink-font-mono);font-size:11px;color:var(--ink-text-secondary);white-space:nowrap;-webkit-user-select:none;user-select:none}.ink-card-hidden{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 13px;border-radius:10px;background:var(--ink-bg-elevated);border:1px dashed var(--ink-border-strong);flex-wrap:wrap}.ink-card-hidden-info{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.ink-card-hidden-meta{font-size:var(--ink-text-xs);color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-card-hidden-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-editor{margin-top:8px;padding:15px 16px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);box-shadow:var(--ink-shadow-sm);display:flex;flex-direction:column;gap:14px}.ink-card-editor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ink-card-size-group{display:flex;flex-direction:column;gap:6px}.ink-card-size-pills{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);width:fit-content;max-width:100%;flex-wrap:wrap}.ink-card-size-pill{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;border:none;border-radius:5px;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-size-pill:hover{color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-card-size-pill--active{background:var(--ink-accent);color:var(--ink-text-inverse)}.ink-card-size-pill--active:hover{background:var(--ink-accent-hover);color:var(--ink-text-inverse)}.ink-card-custom-dims{display:grid;grid-template-columns:repeat(2,minmax(0,140px));gap:10px;margin-top:4px}.ink-card-chars{display:flex;flex-direction:column;gap:8px}.ink-card-char-row{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border)}.ink-card-char-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-card-char-name{display:inline-flex;align-items:center;gap:5px;font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-card-char-note{font-size:11px;color:var(--ink-text-muted)}.ink-card-preview-box{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base);overflow:hidden}.ink-card-preview-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 12px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;text-align:left;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-preview-toggle:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-card-preview-toggle-left{display:inline-flex;align-items:center;gap:7px}.ink-card-preview-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-preview-chevron--open{transform:rotate(180deg)}.ink-card-preview-body{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-card-preview-section{display:flex;flex-direction:column;gap:4px}.ink-card-preview-label{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-text-muted)}.ink-card-preview-code{margin:0;padding:8px 10px;border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-subtle);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word}.ink-card-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--ink-border-subtle)}.ink-card-editor-footer-group{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-lightbox-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) + 40);display:flex;flex-direction:column;background:#0c0d12eb;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#ece8e1;outline:none}.ink-lightbox-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.08);background:#121319b8;flex-shrink:0}.ink-lightbox-title-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.ink-lightbox-counter{padding:3px 9px;border-radius:var(--ink-radius-pill);background:#d4a35929;border:1px solid rgba(212,163,89,.36);color:#e0b26c;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);flex-shrink:0}.ink-lightbox-quote{font-family:var(--ink-font-serif);font-size:var(--ink-text-sm);color:#ece8e1d6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-lightbox-top-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-lightbox-icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;min-width:36px;padding:0 11px;border:1px solid rgba(255,255,255,.14);border-radius:var(--ink-radius-pill);background:#ffffff0f;color:#ece8e1;font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-icon-btn:hover:not(:disabled){background:#ffffff24;border-color:#d4a35973;color:#fff}.ink-lightbox-icon-btn--active{background:#d4a35938;border-color:#d4a35985;color:#e0b26c}.ink-lightbox-icon-btn--starred{background:#d4a3593d;border-color:#d4a35994;color:#e6b86a}.ink-lightbox-icon-btn--danger:hover:not(:disabled){background:#d4726a3d;border-color:#d4726a8a;color:#f0958e}.ink-lightbox-icon-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-main{position:relative;flex:1;min-height:0;display:flex;overflow:hidden}.ink-lightbox-stage{position:relative;flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;padding:20px 56px calc(20px + var(--ink-safe-bottom));touch-action:pan-y}.ink-lightbox-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 24px 64px #0000009e;user-select:none;-webkit-user-select:none}.ink-lightbox-broken{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:32px 40px;border-radius:var(--ink-radius-lg);border:1px dashed rgba(255,255,255,.18);background:#ffffff0a;color:#ece8e1ad;font-size:var(--ink-text-sm)}.ink-lightbox-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#16171cb8;color:#ece8e1;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-nav:hover{background:#d4a3593d;border-color:#d4a3598f;color:#fff}.ink-lightbox-nav:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-nav--prev{left:14px}.ink-lightbox-nav--next{right:14px}.ink-lightbox-drawer{width:380px;max-width:100%;height:100%;display:flex;flex-direction:column;background:var(--ink-bg-base);color:var(--ink-text-primary);border-left:1px solid var(--ink-border-strong);flex-shrink:0}.ink-lightbox-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--ink-border)}.ink-lightbox-drawer-title{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary)}.ink-lightbox-drawer-body{flex:1;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px}.ink-lightbox-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ink-lightbox-meta-cell{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border)}.ink-lightbox-meta-label{font-size:10.5px;color:var(--ink-text-muted);letter-spacing:.03em}.ink-lightbox-meta-value{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-lightbox-seed-row{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}.ink-lightbox-mini-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-mini-btn:hover{background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-lightbox-params-section{display:flex;flex-direction:column;gap:6px}.ink-lightbox-param-chips{display:flex;flex-wrap:wrap;gap:5px}.ink-param-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-elevated);border:1px solid var(--ink-border);font-size:11px;line-height:1.4}.ink-param-chip-k{color:var(--ink-text-muted)}.ink-param-chip-v{font-family:var(--ink-font-mono);color:var(--ink-text-primary)}.ink-lightbox-workflow-head{display:flex;align-items:center;gap:4px;padding-right:6px}.ink-lightbox-workflow-head .ink-card-preview-toggle{flex:1;min-width:0}.ink-lightbox-workflow-copy{flex-shrink:0}.ink-lightbox-workflow-code{max-height:240px;overflow:auto}.ink-lightbox-bind-section{display:flex;flex-direction:column;gap:8px}.ink-lightbox-bind-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-lightbox-bind-panel{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-lightbox-bind-panel-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px}.ink-lightbox-quote-block{display:flex;flex-direction:column;gap:4px}.ink-lightbox-quote-body{margin:0;padding:7px 10px;border-left:2.5px solid var(--ink-accent);border-radius:0 var(--ink-radius-xs) var(--ink-radius-xs) 0;background:var(--ink-bg-elevated);font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.55}.ink-lightbox-drawer-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px calc(12px + var(--ink-safe-bottom));border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated)}@media(max-width:768px){.ink-card-editor-grid{grid-template-columns:1fr}.ink-card-custom-dims{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-lightbox-main{flex-direction:column}.ink-lightbox-stage{padding:14px 12px}.ink-lightbox-nav--prev{left:8px}.ink-lightbox-nav--next{right:8px}.ink-lightbox-drawer{width:100%;height:56vh;max-height:60dvh;border-left:none;border-top:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0}}@media(pointer:coarse),(max-width:768px){.ink-ann-chip-remove{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min);margin:-10px -6px -10px -2px}.ink-ann-bar-anchor-clear{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-tool-btn{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min)}.ink-card-size-pill{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-preview-toggle{min-height:var(--ink-touch-min)}.ink-lightbox-icon-btn{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}}@media(prefers-reduced-motion:reduce){.ink-card-skeleton,.ink-card--flash,.ink-ann-bar-cta--ready{animation:none!important}}", mm = ".ink-annotating{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.ink-token{border-radius:3px;cursor:pointer;transition:background-color .15s cubic-bezier(.22,1,.36,1)}.ink-token:hover{background-color:#d4a35924}.ink-highlight-pending{background-color:#d4a35947;border-bottom:1.5px solid rgba(212,163,89,.72);border-radius:3px;padding:0 1px;box-decoration-break:clone;-webkit-box-decoration-break:clone}.ink-highlight-saved{background-color:#9b989229;border-bottom:1px dashed rgba(155,152,146,.55);border-radius:3px;padding:0 1px;cursor:pointer;box-decoration-break:clone;-webkit-box-decoration-break:clone;transition:background-color .16s cubic-bezier(.22,1,.36,1),border-color .16s cubic-bezier(.22,1,.36,1)}.ink-highlight-saved:hover,.ink-highlight-active{background-color:#d4a35938;border-bottom-color:#d4a359bf}.ink-floor-actions{display:inline-flex;align-items:center;gap:2px}.ink-floor-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:6px;background:transparent;color:inherit;opacity:.72;cursor:pointer;transition:opacity .15s cubic-bezier(.22,1,.36,1),background-color .15s cubic-bezier(.22,1,.36,1),color .15s cubic-bezier(.22,1,.36,1)}.ink-floor-btn:hover{opacity:1;background-color:#d4a35924;color:#d4a359}.ink-floor-btn.ink-floor-btn--active{opacity:1;background-color:#d4a35933;color:#d4a359}.ink-floor-btn svg{width:15px;height:15px;display:block;pointer-events:none}.ink-card-host,.ink-bar-host{display:block;margin:10px 0}@media(pointer:coarse),(max-width:768px){.ink-floor-btn{min-width:44px;min-height:44px}}@media(prefers-reduced-motion:reduce){.ink-token,.ink-highlight-saved,.ink-floor-btn{transition:none!important}}", cr = "inkframe-host-styles", ur = [
  { id: "tokens", css: um },
  { id: "components", css: `${fm}
${pm}` }
];
let Ma = null;
const Bs = /* @__PURE__ */ new Map();
function Bd() {
  var e;
  return typeof CSSStyleSheet < "u" && typeof ((e = CSSStyleSheet.prototype) == null ? void 0 : e.replaceSync) == "function";
}
function Jd(e) {
  const t = new CSSStyleSheet();
  return t.replaceSync(e), t;
}
function gm() {
  if (!Bd()) return null;
  if (!Ma)
    try {
      Ma = ur.map((e) => Jd(e.css));
    } catch {
      return Ma = null, null;
    }
  return Ma;
}
function km(e) {
  if (!Bd()) return null;
  const t = Bs.get(e);
  if (t) return t;
  try {
    const n = Jd(e);
    return Bs.set(e, n), n;
  } catch {
    return null;
  }
}
function Js(e, t, n) {
  if (e.querySelector(`style[data-inkframe-style="${t}"]`)) return;
  const a = (e.ownerDocument ?? document).createElement("style");
  a.setAttribute("data-inkframe-style", t), a.textContent = n, e.prepend(a);
}
function hm(e, t) {
  const n = t ? (Array.isArray(t) ? t : [t]).filter((o) => o.length > 0) : [], i = gm();
  if (i !== null && "adoptedStyleSheets" in e && Array.isArray(e.adoptedStyleSheets))
    try {
      const o = [...i];
      for (const c of n) {
        const f = km(c);
        f && o.push(f);
      }
      const r = Array.from(e.adoptedStyleSheets);
      let s = !1;
      for (const c of o)
        r.includes(c) || (r.push(c), s = !0);
      return s && (e.adoptedStyleSheets = r), "adopted";
    } catch {
    }
  for (let o = ur.length - 1; o >= 0; o -= 1) {
    const r = ur[o];
    r && Js(e, r.id, r.css);
  }
  return n.forEach((o, r) => {
    Js(e, `extra-${r}`, o);
  }), "fallback";
}
function qr(e = document) {
  const t = e.getElementById(cr);
  if (t && t.tagName === "STYLE")
    return t;
  const n = e.createElement("style");
  return n.id = cr, n.textContent = mm, (e.head ?? e.documentElement).appendChild(n), n;
}
function vm(e = document) {
  var t;
  (t = e.getElementById(cr)) == null || t.remove();
}
function bm(e) {
  if (!e) return null;
  const t = e.trim().toLowerCase();
  if (!t || t === "transparent" || t === "none") return null;
  const n = t.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (!n) return null;
  const i = Number(n[1]), a = Number(n[2]), o = Number(n[3]);
  let r = 1;
  return n[4] !== void 0 && (r = n[4].endsWith("%") ? Number(n[4].slice(0, -1)) / 100 : Number(n[4])), Number.isNaN(i) || Number.isNaN(a) || Number.isNaN(o) || Number.isNaN(r) || r <= 0.05 ? null : { r: i, g: a, b: o, a: r };
}
function ym({ r: e, g: t, b: n }) {
  return (0.299 * e + 0.587 * t + 0.114 * n) / 255;
}
function xm(e, t) {
  const n = [
    e.querySelector("#chat"),
    e.body,
    e.documentElement
  ];
  for (const i of n)
    if (i)
      try {
        const a = t.getComputedStyle(i).backgroundColor, o = bm(a);
        if (o)
          return ym(o) >= 0.55 ? "light" : "dark";
      } catch {
      }
  return null;
}
function wo(e, t) {
  if (e === "dark" || e === "light") return e;
  const n = (t == null ? void 0 : t.doc) ?? (typeof document < "u" ? document : void 0), i = (t == null ? void 0 : t.win) ?? (typeof window < "u" ? window : void 0);
  if (n && i) {
    const a = xm(n, i);
    if (a) return a;
  }
  if (i && typeof i.matchMedia == "function")
    try {
      if (i.matchMedia("(prefers-color-scheme: light)").matches)
        return "light";
      if (i.matchMedia("(prefers-color-scheme: dark)").matches)
        return "dark";
    } catch {
    }
  return "dark";
}
const _o = /* @__PURE__ */ pe("auto"), Gr = /* @__PURE__ */ pe("dark"), Za = /* @__PURE__ */ new Set();
function So(e, t) {
  e.setAttribute("data-theme", t);
}
function Xa(e, t) {
  _o.value = e;
  const n = wo(e, t);
  Gr.value = n;
  for (const i of Za)
    So(i, n);
  return n;
}
function wm(e) {
  const t = wo(_o.value, e);
  Gr.value = t;
  for (const n of Za)
    So(n, t);
  return t;
}
function _m(e, t) {
  const n = wo(_o.value, t);
  return Gr.value = n, So(e, n), Za.add(e), () => {
    Za.delete(e);
  };
}
function Sm(e) {
  const t = typeof document < "u" ? document : void 0, n = typeof window < "u" ? window : void 0, i = [], a = () => {
    _o.value === "auto" && wm({ doc: t, win: n });
  };
  if (n && typeof n.matchMedia == "function")
    try {
      const o = n.matchMedia("(prefers-color-scheme: light)");
      typeof o.addEventListener == "function" && (o.addEventListener("change", a), i.push(() => o.removeEventListener("change", a)));
    } catch {
    }
  if (t && typeof MutationObserver < "u") {
    const o = new MutationObserver(a), r = {
      attributes: !0,
      attributeFilter: ["class", "style", "data-theme"]
    };
    t.documentElement && o.observe(t.documentElement, r), t.body && o.observe(t.body, r);
    const s = t.querySelector("#chat");
    s && o.observe(s, r), i.push(() => o.disconnect());
  }
  return () => {
    for (const o of i) o();
  };
}
const Cm = 229;
function Sa(e) {
  return !!(e.isComposing || e.key === "Process" || e.keyCode === Cm);
}
function Im(e) {
  if (!e || typeof e != "object") return !1;
  const t = e, n = typeof t.tagName == "string" ? t.tagName.toUpperCase() : "";
  if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || t.isContentEditable) return !0;
  if (typeof t.getAttribute == "function") {
    const i = t.getAttribute("contenteditable");
    if (i !== null && i !== "false") return !0;
  }
  return !1;
}
function ka(e, t) {
  var n, i;
  return (t == null ? void 0 : t.stopPropagation) !== !1 && e.stopPropagation(), Sa(e) ? !1 : (e.key === "Enter" ? (n = t == null ? void 0 : t.onEnter) == null || n.call(t, e) : e.key === "Escape" && ((i = t == null ? void 0 : t.onEscape) == null || i.call(t, e)), !0);
}
function $m(e) {
  const t = (n) => {
    const i = n, o = (typeof i.composedPath == "function" ? i.composedPath() : [])[0] ?? i.target;
    Im(o) && i.stopPropagation();
  };
  return e.addEventListener("keydown", t), e.addEventListener("keyup", t), e.addEventListener("keypress", t), () => {
    e.removeEventListener("keydown", t), e.removeEventListener("keyup", t), e.removeEventListener("keypress", t);
  };
}
function Kd(e = {}) {
  var s;
  const t = ((s = e.env) == null ? void 0 : s.doc) ?? document, n = e.host ?? t.createElement(e.tagName ?? "div");
  e.id && (n.id = e.id), e.className && (n.className = e.className);
  const i = n.shadowRoot ?? n.attachShadow({ mode: "open" });
  hm(i, e.extraCss);
  let a = i.querySelector("[data-inkframe-mount]");
  a || (a = t.createElement("div"), a.setAttribute("data-inkframe-mount", "true"), i.appendChild(a));
  let o = null;
  e.theme && e.theme !== "auto" ? So(n, wo(e.theme, e.env)) : o = _m(n, e.env);
  const r = e.guardInputs === !1 ? null : $m(i);
  return {
    host: n,
    shadowRoot: i,
    mountTarget: a,
    dispose() {
      o == null || o(), r == null || r();
    }
  };
}
const Ks = "http://www.w3.org/2000/svg", fr = /* @__PURE__ */ new WeakMap();
function Pm(e, t) {
  const n = e.createElementNS(Ks, "svg");
  n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "1.65"), n.setAttribute("stroke-linecap", "round"), n.setAttribute("stroke-linejoin", "round"), n.setAttribute("aria-hidden", "true");
  for (const i of t) {
    const a = e.createElementNS(Ks, "path");
    a.setAttribute("d", i), n.appendChild(a);
  }
  return n;
}
const Tm = [
  "m9 11-6 6v3h9l3-3",
  "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"
], Em = [
  "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  "M20 3v4",
  "M22 5h-4",
  "M4 17v2",
  "M5 18H3"
];
function Am(e) {
  const t = e.querySelector(".mes_buttons");
  if (t)
    return { container: t, prepend: !1 };
  const n = e.querySelector(".mes_block");
  if (n) {
    const i = n.querySelector(".ch_name, .mes_header");
    return i ? { container: i, prepend: !1 } : { container: n, prepend: !0 };
  }
  return { container: e, prepend: !1 };
}
function Ws(e, t, n, i, a) {
  const o = e.createElement("button");
  return o.type = "button", o.className = "ink-floor-btn", o.title = n, o.setAttribute("aria-label", n), o.setAttribute("data-inkframe-action", t), o.setAttribute("data-inkframe-ignore", "true"), o.appendChild(Pm(e, i)), o.addEventListener("click", (r) => {
    r.stopPropagation();
    const s = fr.get(a);
    s && (t === "annotate" ? s.handlers.onAnnotate(s.messageId, s.mesEl) : s.handlers.onAutoSelect(s.messageId, s.mesEl));
  }), o;
}
function Mm(e, t, n) {
  const i = e.ownerDocument ?? document;
  qr(i);
  const { container: a, prepend: o } = Am(e), r = e.querySelector(
    '.ink-floor-actions[data-inkframe-ignore="true"]'
  );
  if (r)
    return fr.set(r, { messageId: t, mesEl: e, handlers: n }), r.parentElement !== a && (o ? a.prepend(r) : a.appendChild(r)), r;
  const s = i.createElement("span");
  s.className = "ink-floor-actions", s.setAttribute("data-inkframe-ignore", "true"), fr.set(s, { messageId: t, mesEl: e, handlers: n });
  const c = Ws(
    i,
    "annotate",
    "标注选句配图",
    Tm,
    s
  ), f = Ws(
    i,
    "auto-select",
    "AI 选句配图",
    Em,
    s
  );
  return s.append(c, f), o ? a.prepend(s) : a.appendChild(s), s;
}
const Nm = ["width", "height", "stroke-width", "role", "aria-label", "aria-hidden"], zm = ["d", "fill"], Om = ["cx", "cy", "r", "fill"], Lm = ["x", "y", "width", "height", "rx", "ry", "fill"], Rm = ["x1", "y1", "x2", "y2"], Dm = ["points"], Vm = ["points", "fill"], Um = {
  highlighter: [
    { tag: "path", d: "m9 11-6 6v3h9l3-3" },
    { tag: "path", d: "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" }
  ],
  sparkles: [
    {
      tag: "path",
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
    },
    { tag: "path", d: "M20 3v4" },
    { tag: "path", d: "M22 5h-4" },
    { tag: "path", d: "M4 17v2" },
    { tag: "path", d: "M5 18H3" }
  ],
  image: [
    { tag: "rect", x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
    { tag: "circle", cx: 9, cy: 9, r: 2 },
    { tag: "path", d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }
  ],
  refresh: [
    { tag: "path", d: "M21 12a9 9 0 1 1-2.64-6.36" },
    { tag: "polyline", points: "21 3 21 9 15 9" }
  ],
  trash: [
    { tag: "path", d: "M3 6h18" },
    { tag: "path", d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" },
    { tag: "path", d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" },
    { tag: "line", x1: 10, y1: 11, x2: 10, y2: 17 },
    { tag: "line", x1: 14, y1: 11, x2: 14, y2: 17 }
  ],
  eye: [
    { tag: "path", d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" },
    { tag: "circle", cx: 12, cy: 12, r: 3 }
  ],
  "eye-off": [
    { tag: "path", d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" },
    { tag: "path", d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" },
    { tag: "path", d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" },
    { tag: "line", x1: 2, y1: 2, x2: 22, y2: 22 }
  ],
  expand: [
    { tag: "polyline", points: "15 3 21 3 21 9" },
    { tag: "polyline", points: "9 21 3 21 3 15" },
    { tag: "line", x1: 21, y1: 3, x2: 14, y2: 10 },
    { tag: "line", x1: 3, y1: 21, x2: 10, y2: 14 }
  ],
  download: [
    { tag: "path", d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" },
    { tag: "polyline", points: "7 10 12 15 17 10" },
    { tag: "line", x1: 12, y1: 15, x2: 12, y2: 3 }
  ],
  "chevron-left": [{ tag: "polyline", points: "15 18 9 12 15 6" }],
  "chevron-right": [{ tag: "polyline", points: "9 18 15 12 9 6" }],
  "chevron-down": [{ tag: "polyline", points: "6 9 12 15 18 9" }],
  close: [
    { tag: "line", x1: 18, y1: 6, x2: 6, y2: 18 },
    { tag: "line", x1: 6, y1: 6, x2: 18, y2: 18 }
  ],
  settings: [
    {
      tag: "path",
      d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
    },
    { tag: "circle", cx: 12, cy: 12, r: 3 }
  ],
  check: [{ tag: "polyline", points: "20 6 9 17 4 12" }],
  plus: [
    { tag: "line", x1: 12, y1: 5, x2: 12, y2: 19 },
    { tag: "line", x1: 5, y1: 12, x2: 19, y2: 12 }
  ],
  copy: [
    { tag: "rect", x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 },
    { tag: "path", d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }
  ],
  search: [
    { tag: "circle", cx: 11, cy: 11, r: 8 },
    { tag: "line", x1: 21, y1: 21, x2: 16.65, y2: 16.65 }
  ],
  alert: [
    { tag: "path", d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" },
    { tag: "line", x1: 12, y1: 9, x2: 12, y2: 13 },
    { tag: "line", x1: 12, y1: 17, x2: 12.01, y2: 17 }
  ],
  terminal: [
    { tag: "polyline", points: "4 17 10 11 4 5" },
    { tag: "line", x1: 12, y1: 19, x2: 20, y2: 19 }
  ],
  user: [
    { tag: "path", d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" },
    { tag: "circle", cx: 12, cy: 7, r: 4 }
  ],
  sliders: [
    { tag: "line", x1: 4, y1: 21, x2: 4, y2: 14 },
    { tag: "line", x1: 4, y1: 10, x2: 4, y2: 3 },
    { tag: "line", x1: 12, y1: 21, x2: 12, y2: 12 },
    { tag: "line", x1: 12, y1: 8, x2: 12, y2: 3 },
    { tag: "line", x1: 20, y1: 21, x2: 20, y2: 16 },
    { tag: "line", x1: 20, y1: 12, x2: 20, y2: 3 },
    { tag: "line", x1: 2, y1: 14, x2: 6, y2: 14 },
    { tag: "line", x1: 10, y1: 8, x2: 14, y2: 8 },
    { tag: "line", x1: 18, y1: 16, x2: 22, y2: 16 }
  ],
  link: [
    { tag: "path", d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" },
    { tag: "path", d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }
  ],
  palette: [
    { tag: "circle", cx: 13.5, cy: 6.5, r: 0.75 },
    { tag: "circle", cx: 17.5, cy: 10.5, r: 0.75 },
    { tag: "circle", cx: 8.5, cy: 7.5, r: 0.75 },
    { tag: "circle", cx: 6.5, cy: 12.5, r: 0.75 },
    {
      tag: "path",
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"
    }
  ],
  edit: [
    { tag: "path", d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" },
    { tag: "path", d: "M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z" }
  ],
  upload: [
    { tag: "path", d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" },
    { tag: "polyline", points: "17 8 12 3 7 8" },
    { tag: "line", x1: 12, y1: 3, x2: 12, y2: 15 }
  ],
  layers: [
    { tag: "polygon", points: "12 2 2 7 12 12 22 7 12 2" },
    { tag: "polyline", points: "2 17 12 22 22 17" },
    { tag: "polyline", points: "2 12 12 17 22 12" }
  ],
  info: [
    { tag: "circle", cx: 12, cy: 12, r: 10 },
    { tag: "line", x1: 12, y1: 16, x2: 12, y2: 12 },
    { tag: "line", x1: 12, y1: 8, x2: 12.01, y2: 8 }
  ],
  "x-circle": [
    { tag: "circle", cx: 12, cy: 12, r: 10 },
    { tag: "line", x1: 15, y1: 9, x2: 9, y2: 15 },
    { tag: "line", x1: 9, y1: 9, x2: 15, y2: 15 }
  ],
  star: [
    {
      tag: "polygon",
      points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
    }
  ],
  "star-filled": [
    {
      tag: "polygon",
      points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",
      fill: "currentColor"
    }
  ],
  "external-link": [
    { tag: "path", d: "M15 3h6v6" },
    { tag: "path", d: "M10 14 21 3" },
    { tag: "path", d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }
  ]
}, ee = /* @__PURE__ */ Ve({
  __name: "SvgIcon",
  props: {
    name: {},
    size: { default: 16 },
    strokeWidth: { default: 1.65 },
    ariaLabel: {}
  },
  setup(e) {
    const t = e, n = le(() => Um[t.name] ?? []), i = le(
      () => typeof t.size == "number" ? `${t.size}px` : t.size
    );
    return (a, o) => (w(), $("svg", {
      class: "ink-icon",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      width: i.value,
      height: i.value,
      "stroke-width": e.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      role: e.ariaLabel ? "img" : void 0,
      "aria-label": e.ariaLabel,
      "aria-hidden": e.ariaLabel ? void 0 : "true"
    }, [
      (w(!0), $(ke, null, Ee(n.value, (r, s) => (w(), $(ke, { key: s }, [
        r.tag === "path" ? (w(), $("path", {
          key: 0,
          d: r.d,
          fill: r.fill
        }, null, 8, zm)) : r.tag === "circle" ? (w(), $("circle", {
          key: 1,
          cx: r.cx,
          cy: r.cy,
          r: r.r,
          fill: r.fill
        }, null, 8, Om)) : r.tag === "rect" ? (w(), $("rect", {
          key: 2,
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
          rx: r.rx,
          ry: r.ry,
          fill: r.fill
        }, null, 8, Lm)) : r.tag === "line" ? (w(), $("line", {
          key: 3,
          x1: r.x1,
          y1: r.y1,
          x2: r.x2,
          y2: r.y2
        }, null, 8, Rm)) : r.tag === "polyline" ? (w(), $("polyline", {
          key: 4,
          points: r.points
        }, null, 8, Dm)) : r.tag === "polygon" ? (w(), $("polygon", {
          key: 5,
          points: r.points,
          fill: r.fill
        }, null, 8, Vm)) : q("", !0)
      ], 64))), 128))
    ], 8, Nm));
  }
}), jm = ["type", "disabled", "aria-busy", "aria-label", "title"], Hm = {
  key: 0,
  class: "ink-spinner",
  "aria-hidden": "true"
}, ae = /* @__PURE__ */ Ve({
  __name: "InkButton",
  props: {
    variant: { default: "secondary" },
    size: { default: "md" },
    loading: { type: Boolean, default: !1 },
    disabled: { type: Boolean, default: !1 },
    iconOnly: { type: Boolean, default: !1 },
    type: { default: "button" },
    title: {},
    ariaLabel: {}
  },
  emits: ["click"],
  setup(e, { emit: t }) {
    const n = e, i = t;
    function a(o) {
      if (n.disabled || n.loading) {
        o.preventDefault();
        return;
      }
      i("click", o);
    }
    return (o, r) => (w(), $("button", {
      type: e.type,
      class: fe(["ink-btn", [
        `ink-btn--${e.variant}`,
        `ink-btn--${e.size}`,
        {
          "ink-btn--icon": e.iconOnly,
          "ink-btn--loading": e.loading
        }
      ]]),
      disabled: e.disabled || e.loading,
      "aria-busy": e.loading ? "true" : void 0,
      "aria-label": e.ariaLabel,
      title: e.title,
      onClick: a
    }, [
      e.loading ? (w(), $("span", Hm)) : q("", !0),
      !e.loading || !e.iconOnly ? _n(o.$slots, "default", {}, void 0, void 0, 1) : q("", !0)
    ], 10, jm));
  }
}), Fm = { class: "ink-field" }, Bm = ["for"], Jm = ["id", "disabled", "aria-expanded", "aria-invalid", "aria-activedescendant"], Km = ["src"], Wm = {
  key: 0,
  class: "ink-select-empty"
}, qm = {
  key: 0,
  class: "ink-select-group-label",
  role: "presentation"
}, Gm = ["id", "data-option-index", "disabled", "aria-selected", "aria-disabled", "onMouseenter", "onClick"], Ym = ["src", "onError"], Zm = { class: "ink-select-option-main" }, Xm = { class: "ink-select-option-label" }, Qm = {
  key: 0,
  class: "ink-select-option-subtitle"
}, eg = {
  key: 1,
  class: "ink-field-footer"
}, tg = {
  key: 0,
  class: "ink-field-error"
}, ng = {
  key: 1,
  class: "ink-field-hint"
};
let ig = 1;
const Ge = /* @__PURE__ */ Ve({
  __name: "InkSelect",
  props: {
    modelValue: {},
    options: {},
    placeholder: { default: "请选择..." },
    emptyText: { default: "暂无可选项" },
    label: {},
    hint: {},
    error: {},
    disabled: { type: Boolean, default: !1 },
    size: { default: "md" },
    id: {}
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = `ink-select-${ig++}`, o = le(() => n.id ?? `${a}-trigger`), r = `${a}-listbox`, s = /* @__PURE__ */ pe(null), c = /* @__PURE__ */ pe(null), f = /* @__PURE__ */ pe(null), d = /* @__PURE__ */ pe(!1), m = /* @__PURE__ */ pe(-1), y = /* @__PURE__ */ st({});
    function _(C) {
      return !!(C && !y[C]);
    }
    function T(C) {
      C && (y[C] = !0);
    }
    const x = le(() => {
      const C = [], k = /* @__PURE__ */ new Map(), b = [];
      for (const E of n.options) {
        const se = E.group ?? null;
        let me = k.get(se);
        me || (me = [], k.set(se, me), b.push(se)), me.push(E);
      }
      for (const E of b) {
        const se = k.get(E);
        se && C.push(...se);
      }
      return C;
    }), P = le(() => {
      const C = [];
      let k;
      return x.value.forEach((b, E) => {
        const se = b.group ?? null;
        (se !== k || C.length === 0) && (k = se, C.push({ group: se, items: [] }));
        const me = C[C.length - 1];
        me == null || me.items.push({ option: b, flatIndex: E });
      }), C;
    }), z = le(
      () => x.value.find((C) => C.value === n.modelValue) ?? null
    );
    function D() {
      return x.value.findIndex((C) => !C.disabled);
    }
    function H() {
      var C;
      for (let k = x.value.length - 1; k >= 0; k -= 1)
        if (!((C = x.value[k]) != null && C.disabled)) return k;
      return -1;
    }
    function X(C, k) {
      var se;
      const b = x.value.length;
      if (b === 0) return -1;
      let E = C;
      for (let me = 0; me < b; me += 1)
        if (E = (E + k + b) % b, !((se = x.value[E]) != null && se.disabled)) return E;
      return -1;
    }
    function J() {
      co(() => {
        const C = f.value;
        if (!C || m.value < 0) return;
        const k = C.querySelector(
          `[data-option-index="${m.value}"]`
        );
        k && typeof k.scrollIntoView == "function" && k.scrollIntoView({ block: "nearest" });
      });
    }
    function V(C) {
      if (n.disabled) return;
      d.value = !0;
      const k = x.value.findIndex(
        (b) => b.value === n.modelValue && !b.disabled
      );
      k >= 0 ? m.value = k : C === -1 ? m.value = H() : m.value = D(), J();
    }
    function F(C = !1) {
      var k;
      d.value && (d.value = !1, m.value = -1, C && ((k = c.value) == null || k.focus()));
    }
    function re() {
      d.value ? F() : V();
    }
    function Y(C) {
      C.disabled || (i("update:modelValue", C.value), i("change", C.value), F(!0));
    }
    function te(C) {
      if (!n.disabled) {
        if (Sa(C)) {
          C.stopPropagation();
          return;
        }
        switch (C.key) {
          case "ArrowDown":
            C.preventDefault(), C.stopPropagation(), d.value ? (m.value = X(m.value, 1), J()) : V(1);
            break;
          case "ArrowUp":
            C.preventDefault(), C.stopPropagation(), d.value ? (m.value = X(
              m.value < 0 ? 0 : m.value,
              -1
            ), J()) : V(-1);
            break;
          case "Home":
            d.value && (C.preventDefault(), C.stopPropagation(), m.value = D(), J());
            break;
          case "End":
            d.value && (C.preventDefault(), C.stopPropagation(), m.value = H(), J());
            break;
          case "Enter":
          case " ":
            if (C.preventDefault(), C.stopPropagation(), !d.value)
              V();
            else if (m.value >= 0) {
              const k = x.value[m.value];
              k && !k.disabled && Y(k);
            }
            break;
          case "Escape":
            d.value && (C.preventDefault(), C.stopPropagation(), F(!0));
            break;
          case "Tab":
            d.value && F(!1);
            break;
          default:
            ka(C);
            break;
        }
      }
    }
    let B = null;
    function j(C) {
      const k = s.value;
      if (!k) return;
      const b = typeof C.composedPath == "function" ? C.composedPath() : [];
      if (b.length > 0) {
        if (b.includes(k)) return;
      } else if (C.target instanceof Node && k.contains(C.target))
        return;
      F(!1);
    }
    function U() {
      B == null || B();
      const C = s.value, k = C == null ? void 0 : C.getRootNode(), b = /* @__PURE__ */ new Set();
      k && (k instanceof ShadowRoot || k instanceof Document) && b.add(k), typeof document < "u" && b.add(document);
      for (const E of b)
        E.addEventListener("pointerdown", j, !0), E.addEventListener("mousedown", j, !0);
      B = () => {
        for (const E of b)
          E.removeEventListener("pointerdown", j, !0), E.removeEventListener("mousedown", j, !0);
        B = null;
      };
    }
    return dn(d, (C) => {
      C ? U() : B == null || B();
    }), Qn(() => {
      B == null || B();
    }), (C, k) => {
      var b, E;
      return w(), $("div", Fm, [
        e.label ? (w(), $("label", {
          key: 0,
          for: o.value,
          class: "ink-field-label"
        }, O(e.label), 9, Bm)) : q("", !0),
        l("div", {
          ref_key: "containerRef",
          ref: s,
          class: "ink-select",
          onKeydown: te
        }, [
          l("button", {
            id: o.value,
            ref_key: "triggerRef",
            ref: c,
            type: "button",
            role: "combobox",
            class: fe(["ink-select-trigger", [
              `ink-select-trigger--${e.size}`,
              {
                "ink-select-trigger--open": d.value,
                "ink-select-trigger--error": !!e.error
              }
            ]]),
            disabled: e.disabled,
            "aria-expanded": d.value ? "true" : "false",
            "aria-haspopup": "listbox",
            "aria-controls": r,
            "aria-invalid": e.error ? "true" : void 0,
            "aria-activedescendant": d.value && m.value >= 0 ? `${a}-opt-${m.value}` : void 0,
            onClick: re
          }, [
            _((b = z.value) == null ? void 0 : b.thumbnail) ? (w(), $("img", {
              key: 0,
              class: "ink-select-thumb",
              src: (E = z.value) == null ? void 0 : E.thumbnail,
              alt: "",
              onError: k[0] || (k[0] = (se) => {
                var me;
                return T((me = z.value) == null ? void 0 : me.thumbnail);
              })
            }, null, 40, Km)) : q("", !0),
            l("span", {
              class: fe(["ink-select-value", { "ink-select-placeholder": !z.value }])
            }, O(z.value ? z.value.label : e.placeholder), 3),
            v(ee, {
              name: "chevron-down",
              size: 15,
              class: "ink-select-chevron"
            })
          ], 10, Jm),
          v(Rr, { name: "ink-dropdown" }, {
            default: Q(() => [
              d.value ? (w(), $("div", {
                key: 0,
                id: r,
                ref_key: "menuRef",
                ref: f,
                role: "listbox",
                class: "ink-select-menu"
              }, [
                x.value.length === 0 ? (w(), $("div", Wm, O(e.emptyText), 1)) : (w(!0), $(ke, { key: 1 }, Ee(P.value, (se, me) => (w(), $(ke, {
                  key: se.group ?? `ungrouped-${me}`
                }, [
                  se.group ? (w(), $("div", qm, O(se.group), 1)) : q("", !0),
                  (w(!0), $(ke, null, Ee(se.items, (L) => (w(), $("button", {
                    id: `${a}-opt-${L.flatIndex}`,
                    key: String(L.option.value),
                    type: "button",
                    role: "option",
                    class: fe(["ink-select-option", {
                      "ink-select-option--selected": L.option.value === e.modelValue,
                      "ink-select-option--active": L.flatIndex === m.value,
                      "ink-select-option--disabled": !!L.option.disabled
                    }]),
                    "data-option-index": L.flatIndex,
                    disabled: L.option.disabled,
                    "aria-selected": L.option.value === e.modelValue ? "true" : "false",
                    "aria-disabled": L.option.disabled ? "true" : void 0,
                    onMouseenter: (M) => !L.option.disabled && (m.value = L.flatIndex),
                    onClick: (M) => Y(L.option)
                  }, [
                    _(L.option.thumbnail) ? (w(), $("img", {
                      key: 0,
                      class: "ink-select-thumb",
                      src: L.option.thumbnail,
                      alt: "",
                      loading: "lazy",
                      onError: (M) => T(L.option.thumbnail)
                    }, null, 40, Ym)) : q("", !0),
                    l("span", Zm, [
                      l("span", Xm, O(L.option.label), 1),
                      L.option.subtitle ? (w(), $("span", Qm, O(L.option.subtitle), 1)) : q("", !0)
                    ]),
                    L.option.value === e.modelValue ? (w(), we(ee, {
                      key: 1,
                      name: "check",
                      size: 14,
                      class: "ink-select-option-check"
                    })) : q("", !0)
                  ], 42, Gm))), 128))
                ], 64))), 128))
              ], 512)) : q("", !0)
            ]),
            _: 1
          })
        ], 544),
        e.error || e.hint ? (w(), $("div", eg, [
          e.error ? (w(), $("span", tg, O(e.error), 1)) : e.hint ? (w(), $("span", ng, O(e.hint), 1)) : q("", !0)
        ])) : q("", !0)
      ]);
    };
  }
}), ag = {
  key: 0,
  class: "ink-switch-text"
}, og = {
  key: 0,
  class: "ink-switch-label"
}, rg = {
  key: 1,
  class: "ink-switch-desc"
}, sg = ["id", "disabled", "aria-checked", "aria-label"], Ei = /* @__PURE__ */ Ve({
  __name: "InkSwitch",
  props: {
    modelValue: { type: Boolean },
    label: {},
    description: {},
    disabled: { type: Boolean, default: !1 },
    id: {}
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = e, i = t;
    function a() {
      if (n.disabled) return;
      const r = !n.modelValue;
      i("update:modelValue", r), i("change", r);
    }
    function o(r) {
      n.disabled || (r.key === " " || r.key === "Enter") && (r.preventDefault(), r.stopPropagation(), a());
    }
    return (r, s) => (w(), $("div", {
      class: fe(["ink-switch", { "ink-switch--disabled": e.disabled }]),
      onClick: a
    }, [
      e.label || e.description ? (w(), $("div", ag, [
        e.label ? (w(), $("span", og, O(e.label), 1)) : q("", !0),
        e.description ? (w(), $("span", rg, O(e.description), 1)) : q("", !0)
      ])) : q("", !0),
      l("button", {
        id: e.id,
        type: "button",
        role: "switch",
        class: "ink-switch-control",
        disabled: e.disabled,
        "aria-checked": e.modelValue ? "true" : "false",
        "aria-label": e.label ? void 0 : "切换开关",
        onClick: qe(a, ["stop"]),
        onKeydown: o
      }, [
        l("span", {
          class: fe(["ink-switch-track", { "ink-switch-track--checked": e.modelValue }])
        }, [...s[0] || (s[0] = [
          l("span", { class: "ink-switch-thumb" }, null, -1)
        ])], 2)
      ], 40, sg)
    ], 2));
  }
}), lg = { class: "ink-field" }, dg = ["for"], cg = {
  key: 0,
  class: "ink-input-affix"
}, ug = ["id", "type", "value", "placeholder", "disabled", "readonly", "maxlength", "min", "max", "step", "autocomplete", "aria-invalid"], fg = ["disabled", "aria-label", "title"], pg = {
  key: 2,
  class: "ink-input-affix"
}, mg = {
  key: 1,
  class: "ink-field-footer"
}, gg = {
  key: 0,
  class: "ink-field-error"
}, kg = {
  key: 1,
  class: "ink-field-hint"
}, hg = {
  key: 2,
  class: "ink-field-count"
}, Ce = /* @__PURE__ */ Ve({
  __name: "InkInput",
  props: {
    modelValue: {},
    type: { default: "text" },
    label: {},
    placeholder: {},
    hint: {},
    error: {},
    disabled: { type: Boolean, default: !1 },
    readonly: { type: Boolean, default: !1 },
    maxlength: {},
    showCount: { type: Boolean, default: !1 },
    min: {},
    max: {},
    step: {},
    autocomplete: {},
    id: {},
    size: { default: "md" }
  },
  emits: ["update:modelValue", "enter", "escape", "focus", "blur"],
  setup(e, { emit: t }) {
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = Ir(n, null), r = /* @__PURE__ */ pe(!1), s = le(() => i.type === "password" ? r.value ? "text" : "password" : i.type), c = le(() => String(i.modelValue ?? "")), f = le(() => !i.showCount && i.maxlength === void 0 ? "" : i.maxlength !== void 0 ? `${c.value.length}/${i.maxlength}` : String(c.value.length));
    function d(T) {
      const x = T.target;
      a("update:modelValue", x.value);
    }
    function m(T) {
      ka(T, {
        onEnter: (x) => a("enter", x),
        onEscape: (x) => {
          a("escape", x), o == null || o();
        }
      });
    }
    function y(T) {
      ka(T);
    }
    function _() {
      i.disabled || (r.value = !r.value);
    }
    return (T, x) => (w(), $("div", lg, [
      e.label ? (w(), $("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, O(e.label), 9, dg)) : q("", !0),
      l("div", {
        class: fe(["ink-input-wrap", [
          `ink-input-wrap--${e.size}`,
          {
            "ink-input-wrap--error": !!e.error,
            "ink-input-wrap--disabled": e.disabled
          }
        ]])
      }, [
        T.$slots.prefix ? (w(), $("span", cg, [
          _n(T.$slots, "prefix")
        ])) : q("", !0),
        l("input", {
          id: e.id,
          class: "ink-input",
          type: s.value,
          value: c.value,
          placeholder: e.placeholder,
          disabled: e.disabled,
          readonly: e.readonly,
          maxlength: e.maxlength,
          min: e.min,
          max: e.max,
          step: e.step,
          autocomplete: e.autocomplete,
          "aria-invalid": e.error ? "true" : void 0,
          onInput: d,
          onKeydown: m,
          onKeyup: y,
          onKeypress: y,
          onFocus: x[0] || (x[0] = (P) => a("focus", P)),
          onBlur: x[1] || (x[1] = (P) => a("blur", P))
        }, null, 40, ug),
        e.type === "password" ? (w(), $("button", {
          key: 1,
          type: "button",
          class: "ink-input-toggle",
          disabled: e.disabled,
          "aria-label": r.value ? "隐藏密钥" : "显示密钥",
          title: r.value ? "隐藏" : "显示",
          onClick: _
        }, [
          v(ee, {
            name: r.value ? "eye-off" : "eye",
            size: 15
          }, null, 8, ["name"])
        ], 8, fg)) : q("", !0),
        T.$slots.suffix ? (w(), $("span", pg, [
          _n(T.$slots, "suffix")
        ])) : q("", !0)
      ], 2),
      e.error || e.hint || f.value ? (w(), $("div", mg, [
        e.error ? (w(), $("span", gg, O(e.error), 1)) : e.hint ? (w(), $("span", kg, O(e.hint), 1)) : q("", !0),
        f.value ? (w(), $("span", hg, O(f.value), 1)) : q("", !0)
      ])) : q("", !0)
    ]));
  }
}), vg = { class: "ink-field" }, bg = ["for"], yg = ["id", "value", "placeholder", "disabled", "readonly", "rows", "maxlength", "aria-invalid"], xg = {
  key: 1,
  class: "ink-field-footer"
}, wg = {
  key: 0,
  class: "ink-field-error"
}, _g = {
  key: 1,
  class: "ink-field-hint"
}, Sg = {
  key: 2,
  class: "ink-field-count"
}, tt = /* @__PURE__ */ Ve({
  __name: "InkTextarea",
  props: {
    modelValue: {},
    label: {},
    placeholder: {},
    hint: {},
    error: {},
    disabled: { type: Boolean, default: !1 },
    readonly: { type: Boolean, default: !1 },
    rows: { default: 4 },
    maxlength: {},
    showCount: { type: Boolean, default: !1 },
    monospace: { type: Boolean, default: !1 },
    resize: { default: "vertical" },
    id: {}
  },
  emits: ["update:modelValue", "escape", "focus", "blur"],
  setup(e, { emit: t }) {
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = Ir(n, null), r = le(() => {
      if (!i.showCount && i.maxlength === void 0) return "";
      const d = (i.modelValue ?? "").length;
      return i.maxlength !== void 0 ? `${d}/${i.maxlength}` : String(d);
    });
    function s(d) {
      const m = d.target;
      a("update:modelValue", m.value);
    }
    function c(d) {
      ka(d, {
        onEscape: (m) => {
          a("escape", m), o == null || o();
        }
      });
    }
    function f(d) {
      ka(d);
    }
    return (d, m) => (w(), $("div", vg, [
      e.label ? (w(), $("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, O(e.label), 9, bg)) : q("", !0),
      l("div", {
        class: fe(["ink-textarea-wrap", {
          "ink-textarea-wrap--error": !!e.error,
          "ink-textarea-wrap--disabled": e.disabled
        }])
      }, [
        l("textarea", {
          id: e.id,
          class: fe(["ink-textarea", [
            `ink-textarea--resize-${e.resize}`,
            { "ink-textarea--mono": e.monospace }
          ]]),
          value: e.modelValue,
          placeholder: e.placeholder,
          disabled: e.disabled,
          readonly: e.readonly,
          rows: e.rows,
          maxlength: e.maxlength,
          "aria-invalid": e.error ? "true" : void 0,
          onInput: s,
          onKeydown: c,
          onKeyup: f,
          onKeypress: f,
          onFocus: m[0] || (m[0] = (y) => a("focus", y)),
          onBlur: m[1] || (m[1] = (y) => a("blur", y))
        }, null, 42, yg)
      ], 2),
      e.error || e.hint || r.value ? (w(), $("div", xg, [
        e.error ? (w(), $("span", wg, O(e.error), 1)) : e.hint ? (w(), $("span", _g, O(e.hint), 1)) : q("", !0),
        r.value ? (w(), $("span", Sg, O(r.value), 1)) : q("", !0)
      ])) : q("", !0)
    ]));
  }
});
let Cg = 1;
const Qa = [], Co = /* @__PURE__ */ pe(null);
let pi = null;
function Wd() {
  if (pi) return;
  const e = Qa.shift() ?? null;
  pi = e, Co.value = e ? {
    id: e.id,
    title: e.title,
    message: e.message,
    confirmText: e.confirmText,
    cancelText: e.cancelText,
    danger: e.danger
  } : null;
}
const ft = /* @__PURE__ */ la(Co);
function Na(e) {
  const t = pi;
  t && (pi = null, Co.value = null, t.resolve(e), Wd());
}
function Ig() {
  if (pi) {
    const e = pi;
    pi = null, Co.value = null, e.resolve(!1);
  }
  for (; Qa.length > 0; ) {
    const e = Qa.shift();
    e == null || e.resolve(!1);
  }
}
function xi() {
  function e(t) {
    const n = typeof t == "string" ? { title: "确认操作", message: t } : t;
    return new Promise((i) => {
      Qa.push({
        id: Cg++,
        title: n.title,
        message: n.message,
        confirmText: n.confirmText ?? (n.danger ? "确认删除" : "确认"),
        cancelText: n.cancelText ?? "取消",
        danger: !!n.danger,
        resolve: i
      }), Wd();
    });
  }
  return { confirm: e };
}
const $g = ["aria-label"], Pg = {
  key: 0,
  class: "ink-modal-header"
}, Tg = { class: "ink-modal-heading" }, Eg = {
  key: 0,
  class: "ink-modal-title"
}, Ag = {
  key: 1,
  class: "ink-modal-subtitle"
}, Mg = { class: "ink-modal-body" }, Ng = {
  key: 1,
  class: "ink-modal-footer"
}, zg = /* @__PURE__ */ Ve({
  __name: "InkModal",
  props: {
    open: { type: Boolean },
    title: {},
    subtitle: {},
    width: { default: "md" },
    closeOnBackdrop: { type: Boolean, default: !0 },
    closeOnEsc: { type: Boolean, default: !0 },
    showClose: { type: Boolean, default: !0 }
  },
  emits: ["update:open", "close"],
  setup(e, { emit: t }) {
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = /* @__PURE__ */ pe(null);
    function r() {
      a("update:open", !1), a("close");
    }
    function s() {
      !i.open || !i.closeOnEsc || ft.value || r();
    }
    Su(n, s);
    function c(y) {
      i.closeOnBackdrop && y.target === y.currentTarget && r();
    }
    function f(y) {
      !i.open || !i.closeOnEsc || y.key === "Escape" && (Sa(y) || ft.value || (y.preventDefault(), y.stopPropagation(), r()));
    }
    let d = null;
    function m() {
      var x;
      d == null || d();
      const y = (x = o.value) == null ? void 0 : x.getRootNode(), _ = y instanceof ShadowRoot || y instanceof Document ? y : document, T = (P) => f(P);
      _.addEventListener("keydown", T), d = () => {
        _.removeEventListener("keydown", T), d = null;
      };
    }
    return dn(
      () => i.open,
      (y) => {
        y ? co(() => {
          var _;
          m(), (_ = o.value) == null || _.focus({ preventScroll: !0 });
        }) : d == null || d();
      },
      { immediate: !0 }
    ), Qn(() => {
      d == null || d();
    }), (y, _) => (w(), we(Rr, { name: "ink-modal" }, {
      default: Q(() => [
        e.open ? (w(), $("div", {
          key: 0,
          class: "ink-modal-backdrop",
          onClick: c
        }, [
          l("div", {
            ref_key: "panelRef",
            ref: o,
            role: "dialog",
            "aria-modal": "true",
            "aria-label": e.title,
            tabindex: "-1",
            class: fe(["ink-modal", `ink-modal--${e.width}`]),
            onKeydown: f
          }, [
            _[0] || (_[0] = l("div", {
              class: "ink-modal-handle",
              "aria-hidden": "true"
            }, null, -1)),
            y.$slots.header || e.title || e.showClose ? (w(), $("div", Pg, [
              _n(y.$slots, "header", {}, () => [
                l("div", Tg, [
                  e.title ? (w(), $("h2", Eg, O(e.title), 1)) : q("", !0),
                  e.subtitle ? (w(), $("p", Ag, O(e.subtitle), 1)) : q("", !0)
                ])
              ]),
              e.showClose ? (w(), $("button", {
                key: 0,
                type: "button",
                class: "ink-modal-close",
                "aria-label": "关闭弹窗",
                onClick: r
              }, [
                v(ee, {
                  name: "close",
                  size: 17
                })
              ])) : q("", !0)
            ])) : q("", !0),
            l("div", Mg, [
              _n(y.$slots, "default")
            ]),
            y.$slots.footer ? (w(), $("div", Ng, [
              _n(y.$slots, "footer")
            ])) : q("", !0)
          ], 42, $g)
        ])) : q("", !0)
      ]),
      _: 3
    }));
  }
}), Og = ["aria-label"], Lg = { class: "ink-confirm-header" }, Rg = { class: "ink-confirm-title" }, Dg = { class: "ink-confirm-message" }, Vg = { class: "ink-confirm-actions" }, Ug = /* @__PURE__ */ Ve({
  __name: "InkConfirm",
  setup(e) {
    const t = /* @__PURE__ */ pe(null);
    function n(r) {
      r.target === r.currentTarget && Na(!1);
    }
    function i(r) {
      ft.value && (Sa(r) || r.key === "Escape" && (r.preventDefault(), r.stopPropagation(), Na(!1)));
    }
    let a = null;
    function o() {
      var f;
      a == null || a();
      const r = (f = t.value) == null ? void 0 : f.getRootNode(), s = r instanceof ShadowRoot || r instanceof Document ? r : document, c = (d) => i(d);
      s.addEventListener("keydown", c), a = () => {
        s.removeEventListener("keydown", c), a = null;
      };
    }
    return dn(
      ft,
      (r) => {
        r ? co(() => {
          var s;
          o(), (s = t.value) == null || s.focus({ preventScroll: !0 });
        }) : a == null || a();
      },
      { immediate: !0 }
    ), Qn(() => {
      a == null || a();
    }), (r, s) => (w(), we(Rr, { name: "ink-modal" }, {
      default: Q(() => [
        p(ft) ? (w(), $("div", {
          key: 0,
          class: "ink-confirm-backdrop",
          onClick: n
        }, [
          l("div", {
            ref_key: "dialogRef",
            ref: t,
            role: "alertdialog",
            "aria-modal": "true",
            "aria-label": p(ft).title,
            tabindex: "-1",
            class: "ink-confirm",
            onKeydown: i
          }, [
            l("div", Lg, [
              l("span", {
                class: fe(["ink-confirm-badge", { "ink-confirm-badge--danger": p(ft).danger }])
              }, [
                v(ee, {
                  name: p(ft).danger ? "alert" : "info",
                  size: 18
                }, null, 8, ["name"])
              ], 2),
              l("h3", Rg, O(p(ft).title), 1)
            ]),
            l("p", Dg, O(p(ft).message), 1),
            l("div", Vg, [
              v(ae, {
                variant: "ghost",
                onClick: s[0] || (s[0] = (c) => p(Na)(!1))
              }, {
                default: Q(() => [
                  ye(O(p(ft).cancelText), 1)
                ]),
                _: 1
              }),
              v(ae, {
                variant: p(ft).danger ? "danger" : "primary",
                onClick: s[1] || (s[1] = (c) => p(Na)(!0))
              }, {
                default: Q(() => [
                  ye(O(p(ft).confirmText), 1)
                ]),
                _: 1
              }, 8, ["variant"])
            ])
          ], 40, Og)
        ])) : q("", !0)
      ]),
      _: 1
    }));
  }
}), jg = 5, Hg = 3200, Fg = 4500;
let Bg = 1;
const mi = /* @__PURE__ */ pe([]), ha = /* @__PURE__ */ new Map(), qd = /* @__PURE__ */ la(mi);
function eo(e) {
  const t = ha.get(e);
  t !== void 0 && (clearTimeout(t), ha.delete(e));
  const n = mi.value.findIndex((i) => i.id === e);
  n !== -1 && mi.value.splice(n, 1);
}
function Gd() {
  for (const e of ha.values())
    clearTimeout(e);
  ha.clear(), mi.value = [];
}
function Ji(e, t = "info") {
  const n = typeof e == "string" ? { message: e, type: t } : e, i = n.type ?? t, a = n.duration ?? (i === "error" ? Fg : Hg), o = Bg++, r = {
    id: o,
    message: n.message,
    type: i,
    duration: a
  };
  for (mi.value.push(r); mi.value.length > jg; ) {
    const s = mi.value[0];
    if (!s) break;
    eo(s.id);
  }
  if (a > 0) {
    const s = setTimeout(() => {
      eo(o);
    }, a);
    ha.set(o, s);
  }
  return o;
}
function En() {
  return {
    toasts: qd,
    show: (e) => Ji(e, "info"),
    info: (e, t) => Ji({ message: e, type: "info", duration: t }),
    success: (e, t) => Ji({ message: e, type: "success", duration: t }),
    warning: (e, t) => Ji({ message: e, type: "warning", duration: t }),
    error: (e, t) => Ji({ message: e, type: "error", duration: t }),
    dismiss: eo,
    clear: Gd
  };
}
const Jg = ["role"], Kg = { class: "ink-toast-icon" }, Wg = { class: "ink-toast-message" }, qg = ["onClick"], Gg = /* @__PURE__ */ Ve({
  __name: "InkToast",
  props: {
    position: { default: "top-right" }
  },
  setup(e) {
    const t = {
      info: "info",
      success: "check",
      warning: "alert",
      error: "x-circle"
    };
    return (n, i) => (w(), $("div", {
      class: fe(["ink-toast-region", `ink-toast-region--${e.position}`]),
      role: "region",
      "aria-label": "通知提示",
      "aria-live": "polite"
    }, [
      v(Hf, { name: "ink-toast" }, {
        default: Q(() => [
          (w(!0), $(ke, null, Ee(p(qd), (a) => (w(), $("div", {
            key: a.id,
            class: fe(["ink-toast", `ink-toast--${a.type}`]),
            role: a.type === "error" ? "alert" : "status"
          }, [
            l("span", Kg, [
              v(ee, {
                name: t[a.type],
                size: 15
              }, null, 8, ["name"])
            ]),
            l("span", Wg, O(a.message), 1),
            l("button", {
              type: "button",
              class: "ink-toast-close",
              "aria-label": "关闭通知",
              onClick: (o) => p(eo)(a.id)
            }, [
              v(ee, {
                name: "close",
                size: 13
              })
            ], 8, qg)
          ], 10, Jg))), 128))
        ]),
        _: 1
      })
    ], 2));
  }
}), Yg = ["aria-orientation"], Zg = ["disabled", "aria-selected", "tabindex", "onClick", "onKeydown"], Xg = { class: "ink-tab-label" }, Qg = {
  key: 1,
  class: "ink-tab-badge"
}, Yd = /* @__PURE__ */ Ve({
  __name: "InkTabs",
  props: {
    modelValue: {},
    tabs: {},
    orientation: { default: "horizontal" }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = /* @__PURE__ */ pe([]), i = e, a = t;
    function o(s) {
      s.disabled || s.id === i.modelValue || (a("update:modelValue", s.id), a("change", s.id));
    }
    function r(s, c) {
      var _, T, x, P;
      const f = i.orientation === "vertical" ? "ArrowUp" : "ArrowLeft", d = i.orientation === "vertical" ? "ArrowDown" : "ArrowRight";
      let m = -1;
      const y = i.tabs.length;
      if (y !== 0) {
        if (s.key === d)
          for (let z = 1; z <= y; z += 1) {
            const D = (c + z) % y;
            if (!((_ = i.tabs[D]) != null && _.disabled)) {
              m = D;
              break;
            }
          }
        else if (s.key === f)
          for (let z = 1; z <= y; z += 1) {
            const D = (c - z + y) % y;
            if (!((T = i.tabs[D]) != null && T.disabled)) {
              m = D;
              break;
            }
          }
        else if (s.key === "Home")
          m = i.tabs.findIndex((z) => !z.disabled);
        else if (s.key === "End") {
          for (let z = y - 1; z >= 0; z -= 1)
            if (!((x = i.tabs[z]) != null && x.disabled)) {
              m = z;
              break;
            }
        }
        if (m !== -1) {
          s.preventDefault(), s.stopPropagation();
          const z = i.tabs[m];
          z && (o(z), (P = n.value[m]) == null || P.focus());
        }
      }
    }
    return (s, c) => (w(), $("div", {
      role: "tablist",
      class: fe(["ink-tabs", `ink-tabs--${e.orientation}`]),
      "aria-orientation": e.orientation
    }, [
      (w(!0), $(ke, null, Ee(e.tabs, (f, d) => (w(), $("button", {
        key: f.id,
        ref_for: !0,
        ref: (m) => {
          n.value[d] = m;
        },
        type: "button",
        role: "tab",
        class: fe(["ink-tab", {
          "ink-tab--active": f.id === e.modelValue,
          "ink-tab--disabled": !!f.disabled
        }]),
        disabled: f.disabled,
        "aria-selected": f.id === e.modelValue ? "true" : "false",
        tabindex: f.id === e.modelValue ? 0 : -1,
        onClick: (m) => o(f),
        onKeydown: (m) => r(m, d)
      }, [
        f.icon ? (w(), we(ee, {
          key: 0,
          name: f.icon,
          size: 15
        }, null, 8, ["name"])) : q("", !0),
        l("span", Xg, O(f.label), 1),
        f.badge !== void 0 && f.badge !== null && f.badge !== "" ? (w(), $("span", Qg, O(f.badge), 1)) : q("", !0)
      ], 42, Zg))), 128))
    ], 10, Yg));
  }
}), ek = {
  class: "ink-empty-medallion",
  "aria-hidden": "true"
}, tk = { class: "ink-empty-title" }, nk = {
  key: 0,
  class: "ink-empty-desc"
}, ik = {
  key: 1,
  class: "ink-empty-actions"
}, Cn = /* @__PURE__ */ Ve({
  __name: "InkEmptyState",
  props: {
    icon: { default: "sparkles" },
    title: {},
    description: {},
    compact: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (t, n) => (w(), $("div", {
      class: fe(["ink-empty", { "ink-empty--compact": e.compact }])
    }, [
      l("div", ek, [
        _n(t.$slots, "icon", {}, () => [
          v(ee, {
            name: e.icon,
            size: e.compact ? 18 : 22
          }, null, 8, ["name", "size"])
        ])
      ]),
      l("h3", tk, O(e.title), 1),
      e.description ? (w(), $("p", nk, O(e.description), 1)) : q("", !0),
      t.$slots.default || t.$slots.secondary ? (w(), $("div", ik, [
        _n(t.$slots, "default"),
        _n(t.$slots, "secondary")
      ])) : q("", !0)
    ], 2));
  }
}), ak = ["data-ink-card-id"], ok = {
  key: 0,
  class: "ink-card-error",
  role: "alert"
}, rk = { class: "ink-card-error-body" }, sk = { class: "ink-card-error-content" }, lk = { class: "ink-card-error-message" }, dk = { class: "ink-card-error-actions" }, ck = ["data-ink-phase"], uk = { class: "ink-card-skeleton-header" }, fk = { class: "ink-card-quote" }, pk = ["title"], mk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, gk = { class: "ink-card-skeleton-center" }, kk = {
  class: "ink-card-skeleton-orb",
  "aria-hidden": "true"
}, hk = { class: "ink-card-skeleton-status" }, vk = { class: "ink-card-skeleton-meta" }, bk = { class: "ink-card-skeleton-footer" }, yk = { class: "ink-card-gallery-figure" }, xk = ["src", "alt"], wk = { class: "ink-card-quote-overlay" }, _k = ["title"], Sk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Ck = {
  key: 0,
  class: "ink-card-busy-pill",
  role: "status",
  "aria-live": "polite"
}, Ik = {
  class: "ink-card-counter-pill",
  "data-ink-counter": ""
}, $k = {
  class: "ink-card-toolbar",
  role: "toolbar",
  "aria-label": "插图操作栏"
}, Pk = { class: "ink-card-tool-count" }, Tk = ["disabled"], Ek = ["title", "aria-label"], Ak = {
  key: 3,
  class: "ink-card-hidden",
  "data-ink-state": "hidden"
}, Mk = { class: "ink-card-hidden-info" }, Nk = { class: "ink-card-quote" }, zk = ["title"], Ok = { class: "ink-card-hidden-meta" }, Lk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Rk = { class: "ink-card-hidden-actions" }, Dk = {
  key: 4,
  class: "ink-card-draft",
  "data-ink-state": "draft"
}, Vk = { class: "ink-card-draft-head" }, Uk = { class: "ink-card-quote" }, jk = ["title"], Hk = { class: "ink-card-draft-meta" }, Fk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Bk = { class: "ink-card-badge ink-card-badge--accent" }, Jk = { class: "ink-card-badge" }, Kk = { class: "ink-card-draft-actions" }, Wk = {
  key: 5,
  class: "ink-card-editor",
  "aria-label": "插图提示词微调面板",
  "data-ink-editor": ""
}, qk = { class: "ink-card-editor-grid" }, Gk = { class: "ink-card-size-group" }, Yk = { class: "ink-field-label" }, Zk = {
  class: "ink-card-size-pills",
  role: "group",
  "aria-label": "固定画幅"
}, Xk = ["data-ink-size", "aria-pressed", "onClick"], Qk = {
  key: 0,
  class: "ink-card-custom-dims"
}, eh = {
  key: 1,
  class: "ink-card-chars"
}, th = { class: "ink-card-char-head" }, nh = { class: "ink-card-char-name" }, ih = { class: "ink-card-char-note" }, ah = { class: "ink-card-preview-box" }, oh = ["aria-expanded"], rh = { class: "ink-card-preview-toggle-left" }, sh = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-preview": ""
}, lh = { class: "ink-card-preview-section" }, dh = { class: "ink-card-preview-code" }, ch = {
  key: 0,
  class: "ink-card-preview-section"
}, uh = { class: "ink-card-preview-code" }, fh = { class: "ink-card-preview-section" }, ph = { class: "ink-card-preview-code" }, mh = {
  key: 1,
  class: "ink-card-preview-section"
}, gh = { class: "ink-card-preview-label" }, kh = { class: "ink-card-editor-footer" }, hh = { class: "ink-card-editor-footer-group" }, vh = { class: "ink-card-editor-footer-group" }, bh = /* @__PURE__ */ Ve({
  __name: "IllustrationCard",
  props: {
    annotation: {},
    runtime: {},
    isOrphaned: { type: Boolean, default: !1 },
    profiles: {},
    stylePresets: {},
    globalCharacters: {},
    chatCharacters: {}
  },
  emits: ["generate", "rerun-prompt", "cancel", "update-draft", "delete", "select-candidate", "open-lightbox"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = [
      { value: "portrait", label: "竖" },
      { value: "landscape", label: "横" },
      { value: "square", label: "方" },
      { value: "custom", label: "自定义" }
    ], { confirm: o } = xi(), r = /* @__PURE__ */ pe(!1), s = /* @__PURE__ */ pe(!1), c = /* @__PURE__ */ pe(!1), f = le(
      () => n.profiles.find((u) => u.id === n.annotation.draft.profileId) ?? n.profiles[0]
    ), d = le(
      () => {
        var u, h;
        return n.annotation.draft.stylePresetId ?? ((u = f.value) == null ? void 0 : u.defaultStylePresetId) ?? ((h = n.stylePresets[0]) == null ? void 0 : h.id) ?? "";
      }
    ), m = le(
      () => n.stylePresets.find((u) => u.id === d.value) ?? n.stylePresets[0] ?? {
        id: "__fallback__",
        name: "默认画风",
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      }
    ), y = le(
      () => {
        var u, h;
        return ((u = f.value) == null ? void 0 : u.backendType) === "nai" && ((h = f.value.naiParams) == null ? void 0 : h.model) === "nai-diffusion-5-full-medium";
      }
    ), _ = le(
      () => {
        var u, h;
        return ((u = f.value) == null ? void 0 : u.promptMode) === "hybrid" || ((h = f.value) == null ? void 0 : h.backendType) === "comfyui" || n.annotation.draft.nlPrompt !== void 0;
      }
    ), T = le(
      () => {
        var u, h;
        return ((u = f.value) == null ? void 0 : u.backendType) === "nai" && !!((h = f.value.naiParams) != null && h.useCharCaptions) && !y.value;
      }
    ), x = le(
      () => {
        var u, h;
        return jr(
          n.annotation.draft.sizePreset,
          n.annotation.draft.customWidth ?? ((u = f.value) == null ? void 0 : u.defaultCustomWidth),
          n.annotation.draft.customHeight ?? ((h = f.value) == null ? void 0 : h.defaultCustomHeight)
        );
      }
    ), P = le(() => ({
      aspectRatio: `${x.value.width} / ${x.value.height}`
    })), z = le(() => {
      const u = a.find((h) => h.value === n.annotation.draft.sizePreset);
      return (u == null ? void 0 : u.label) ?? "竖";
    }), D = le(() => {
      const u = n.annotation.selectedCandidateId;
      return u ? n.annotation.candidates.find((h) => h.id === u) ?? null : null;
    }), H = le(() => D.value ? n.annotation.candidates.findIndex((u) => u.id === D.value.id) : -1), X = le(() => n.annotation.candidates.length > 0), J = le(
      () => n.annotation.selectedCandidateId === null && X.value
    ), V = le(() => {
      var h;
      const u = (h = n.runtime) == null ? void 0 : h.phase;
      return u === "prompting" || u === "queued" || u === "generating" ? u : null;
    }), F = le(() => V.value !== null), re = le(() => {
      var u;
      return ((u = n.runtime) == null ? void 0 : u.phase) === "error";
    }), Y = le(() => {
      var u;
      if (V.value === "prompting") return "正在生成提示词…";
      if (V.value === "queued") {
        const h = (u = n.runtime) == null ? void 0 : u.queuePosition;
        return h !== void 0 && h > 0 ? `排队第 ${h} 位` : "排队中…";
      }
      return V.value === "generating" ? "绘图中…" : "";
    }), te = le(
      () => n.profiles.map((u) => {
        var h;
        return {
          value: u.id,
          label: u.name,
          subtitle: u.backendType === "nai" ? ((h = u.naiParams) == null ? void 0 : h.model) ?? "NovelAI" : `ComfyUI · ${u.promptMode}`,
          group: u.backendType === "nai" ? "NovelAI" : "ComfyUI"
        };
      })
    ), B = le(
      () => n.stylePresets.map((u) => ({
        value: u.id,
        label: u.name,
        thumbnail: u.coverImage
      }))
    ), j = le(
      () => ko(n.globalCharacters, n.chatCharacters)
    ), U = le(() => !r.value || !s.value || !f.value ? null : Hr(
      n.annotation.draft,
      f.value,
      m.value,
      n.globalCharacters,
      n.chatCharacters
    ));
    function C(u) {
      return ki(j.value, u.name, u.cardId);
    }
    function k(u) {
      var K, Z;
      const h = C(u);
      return h != null && h.defaultDynamic ? !!((K = h.defaultDynamic.tags) != null && K.trim() || (Z = h.defaultDynamic.natural) != null && Z.trim()) : !1;
    }
    function b(u) {
      const h = n.annotation.candidates;
      if (h.length <= 1 || H.value < 0) return;
      const K = (H.value + u + h.length) % h.length, Z = h[K];
      Z && i("select-candidate", Z.id);
    }
    function E() {
      const u = n.annotation.candidates[n.annotation.candidates.length - 1];
      u && i("select-candidate", u.id);
    }
    function se() {
      c.value = !1, i("select-candidate", null);
    }
    function me() {
      var h;
      const u = (h = n.runtime) == null ? void 0 : h.failedPhase;
      if (u === "prompting") {
        i("rerun-prompt", { retrySave: !0 });
        return;
      }
      if (u === "saving") {
        i("generate", { retrySave: !0 });
        return;
      }
      if (u === "generating") {
        i("generate");
        return;
      }
      !n.annotation.draft.basePrompt.trim() && !X.value ? i("rerun-prompt") : i("generate");
    }
    async function L() {
      await o({
        title: "删除标注",
        message: "仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。",
        confirmText: "确认删除",
        cancelText: "取消",
        danger: !0
      }) && i("delete");
    }
    function M() {
      const u = D.value;
      if (!u || typeof document > "u") return;
      const h = document.createElement("a");
      h.href = u.path, h.download = u.path.split("/").pop() || `inkframe-${u.id}.png`, h.rel = "noopener", document.body.appendChild(h), h.click(), h.remove();
    }
    function R(u) {
      i("update-draft", { profileId: String(u) });
    }
    function ue(u) {
      i("update-draft", { stylePresetId: String(u) });
    }
    function ge(u) {
      if (u === "custom") {
        i("update-draft", {
          sizePreset: "custom",
          customWidth: n.annotation.draft.customWidth ?? x.value.width,
          customHeight: n.annotation.draft.customHeight ?? x.value.height
        });
        return;
      }
      i("update-draft", { sizePreset: u });
    }
    function xe(u) {
      const h = u.trim();
      if (!h) return;
      const K = Number(h);
      return Number.isFinite(K) && K > 0 ? Math.round(K) : void 0;
    }
    function Ie(u) {
      i("update-draft", { customWidth: xe(u) });
    }
    function je(u) {
      i("update-draft", { customHeight: xe(u) });
    }
    function Re(u) {
      i("update-draft", { basePrompt: u });
    }
    function Xe(u) {
      i("update-draft", { nlPrompt: u });
    }
    function Tt(u) {
      i("update-draft", { negativeOverride: u === "" ? void 0 : u });
    }
    function g(u, h, K) {
      const Z = n.annotation.draft.characters.map(
        (ne, ie) => ie === u ? {
          ...ne,
          [h]: K
        } : { ...ne }
      );
      i("update-draft", { characters: Z });
    }
    return (u, h) => {
      var K, Z, ne;
      return w(), $("article", {
        class: fe(["ink-card", { "ink-card--orphaned": e.isOrphaned }]),
        "data-ink-card-id": e.annotation.id
      }, [
        re.value ? (w(), $("div", ok, [
          l("div", rk, [
            v(p(ee), {
              name: "alert",
              size: 16,
              class: "ink-card-error-icon"
            }),
            l("div", sk, [
              h[16] || (h[16] = l("span", { class: "ink-card-error-title" }, "生成遇到问题", -1)),
              l("span", lk, O(((K = e.runtime) == null ? void 0 : K.errorMessage) || "任务执行失败，请检查连接或稍后重试。"), 1)
            ])
          ]),
          l("div", dk, [
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "retry",
              onClick: me
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "refresh",
                  size: 13
                }),
                h[17] || (h[17] = l("span", null, "重试", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: h[0] || (h[0] = (ie) => r.value = !r.value)
            }, {
              default: Q(() => [
                l("span", null, O(r.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            })
          ])
        ])) : q("", !0),
        F.value && !D.value ? (w(), $("div", {
          key: 1,
          class: "ink-card-skeleton",
          style: oo(P.value),
          role: "status",
          "aria-live": "polite",
          "data-ink-phase": V.value
        }, [
          l("div", uk, [
            l("div", fk, [
              h[18] || (h[18] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, O(e.annotation.anchor.exact), 9, pk)
            ]),
            e.isOrphaned ? (w(), $("span", mk, "原文已变动（失锚）")) : q("", !0)
          ]),
          l("div", gk, [
            l("span", kk, [
              v(p(ee), {
                name: V.value === "prompting" ? "sparkles" : "image",
                size: 18
              }, null, 8, ["name"])
            ]),
            l("span", hk, O(Y.value), 1),
            l("span", vk, O(((Z = f.value) == null ? void 0 : Z.name) || e.annotation.draft.profileId) + " · " + O(x.value.width) + "×" + O(x.value.height), 1)
          ]),
          l("div", bk, [
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "cancel",
              onClick: h[1] || (h[1] = (ie) => i("cancel"))
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "x-circle",
                  size: 13
                }),
                h[19] || (h[19] = l("span", null, "取消", -1))
              ]),
              _: 1
            })
          ])
        ], 12, ck)) : D.value ? (w(), $("div", {
          key: 2,
          class: fe(["ink-card-gallery", { "ink-card-gallery--controls-visible": c.value }]),
          "data-ink-state": "ready"
        }, [
          l("figure", yk, [
            l("img", {
              class: "ink-card-gallery-img",
              src: D.value.path,
              alt: e.annotation.anchor.exact,
              loading: "lazy",
              onClick: h[2] || (h[2] = (ie) => c.value = !c.value)
            }, null, 8, xk),
            l("div", wk, [
              l("span", {
                class: "ink-card-quote-pill",
                title: e.annotation.anchor.exact
              }, O(e.annotation.anchor.exact), 9, _k),
              e.isOrphaned ? (w(), $("span", Sk, "原文已变动（失锚）")) : q("", !0)
            ]),
            F.value ? (w(), $("div", Ck, [
              h[21] || (h[21] = l("span", {
                class: "ink-spinner",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", null, O(Y.value), 1),
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "cancel",
                onClick: h[3] || (h[3] = qe((ie) => i("cancel"), ["stop"]))
              }, {
                default: Q(() => [...h[20] || (h[20] = [
                  ye(" 取消 ", -1)
                ])]),
                _: 1
              })
            ])) : q("", !0),
            l("span", Ik, O(H.value + 1) + "/" + O(e.annotation.candidates.length), 1),
            l("div", $k, [
              e.annotation.candidates.length > 1 ? (w(), $(ke, { key: 0 }, [
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "prev-candidate",
                  title: "上一张候选",
                  "aria-label": "上一张候选",
                  onClick: h[4] || (h[4] = qe((ie) => b(-1), ["stop"]))
                }, [
                  v(p(ee), {
                    name: "chevron-left",
                    size: 15
                  })
                ]),
                l("span", Pk, O(H.value + 1) + "/" + O(e.annotation.candidates.length), 1),
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "next-candidate",
                  title: "下一张候选",
                  "aria-label": "下一张候选",
                  onClick: h[5] || (h[5] = qe((ie) => b(1), ["stop"]))
                }, [
                  v(p(ee), {
                    name: "chevron-right",
                    size: 15
                  })
                ]),
                h[22] || (h[22] = l("span", {
                  class: "ink-card-tool-sep",
                  "aria-hidden": "true"
                }, null, -1))
              ], 64)) : q("", !0),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "regenerate",
                title: "再画一张",
                "aria-label": "再画一张",
                disabled: F.value,
                onClick: h[6] || (h[6] = qe((ie) => i("generate"), ["stop"]))
              }, [
                v(p(ee), {
                  name: "refresh",
                  size: 15
                })
              ], 8, Tk),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "toggle-editor",
                title: r.value ? "收起微调" : "改词与换画风",
                "aria-label": r.value ? "收起微调" : "改词与换画风",
                onClick: h[7] || (h[7] = qe((ie) => r.value = !r.value, ["stop"]))
              }, [
                v(p(ee), {
                  name: "sliders",
                  size: 15
                })
              ], 8, Ek),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "hide-image",
                title: "隐藏图片（保留候选）",
                "aria-label": "隐藏图片",
                onClick: qe(se, ["stop"])
              }, [
                v(p(ee), {
                  name: "eye-off",
                  size: 15
                })
              ]),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "open-lightbox",
                title: "全屏灯箱",
                "aria-label": "全屏灯箱",
                onClick: h[8] || (h[8] = qe((ie) => i("open-lightbox", D.value.id), ["stop"]))
              }, [
                v(p(ee), {
                  name: "expand",
                  size: 15
                })
              ]),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "download",
                title: "下载原图",
                "aria-label": "下载原图",
                onClick: qe(M, ["stop"])
              }, [
                v(p(ee), {
                  name: "download",
                  size: 15
                })
              ])
            ])
          ])
        ], 2)) : J.value ? (w(), $("div", Ak, [
          l("div", Mk, [
            l("div", Nk, [
              h[23] || (h[23] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, O(e.annotation.anchor.exact), 9, zk)
            ]),
            l("span", Ok, " 已隐藏 · " + O(e.annotation.candidates.length) + " 张候选 ", 1),
            e.isOrphaned ? (w(), $("span", Lk, "原文已变动（失锚）")) : q("", !0)
          ]),
          l("div", Rk, [
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "show-image",
              onClick: E
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "eye",
                  size: 13
                }),
                h[24] || (h[24] = l("span", null, "显示图片", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: h[9] || (h[9] = (ie) => r.value = !r.value)
            }, {
              default: Q(() => [
                l("span", null, O(r.value ? "收起草稿" : "展开草稿"), 1)
              ]),
              _: 1
            })
          ])
        ])) : (w(), $("div", Dk, [
          l("div", Vk, [
            l("div", Uk, [
              h[25] || (h[25] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, O(e.annotation.anchor.exact), 9, jk)
            ]),
            l("div", Hk, [
              e.isOrphaned ? (w(), $("span", Fk, "原文已变动（失锚）")) : q("", !0),
              l("span", Bk, O(((ne = f.value) == null ? void 0 : ne.name) || e.annotation.draft.profileId), 1),
              l("span", Jk, O(z.value) + " " + O(x.value.width) + "×" + O(x.value.height), 1)
            ])
          ]),
          l("p", {
            class: fe(["ink-card-draft-summary", { "ink-card-draft-summary--empty": !e.annotation.draft.basePrompt.trim() }])
          }, O(e.annotation.draft.basePrompt.trim() || "提示词草稿为空，可点击「展开微调」手写或重写提示词。"), 3),
          l("div", Kk, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: h[10] || (h[10] = (ie) => r.value = !r.value)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "sliders",
                  size: 13
                }),
                l("span", null, O(r.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "generate",
              onClick: h[11] || (h[11] = (ie) => i("generate"))
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "sparkles",
                  size: 13
                }),
                h[26] || (h[26] = l("span", null, "生成插图", -1))
              ]),
              _: 1
            })
          ])
        ])),
        r.value ? (w(), $("section", Wk, [
          l("div", qk, [
            v(p(Ge), {
              label: "模型方案",
              size: "sm",
              "model-value": e.annotation.draft.profileId,
              options: te.value,
              "onUpdate:modelValue": R
            }, null, 8, ["model-value", "options"]),
            v(p(Ge), {
              label: "画风预设",
              size: "sm",
              "model-value": d.value,
              options: B.value,
              "onUpdate:modelValue": ue
            }, null, 8, ["model-value", "options"])
          ]),
          l("div", Gk, [
            l("span", Yk, " 固定画幅（" + O(x.value.width) + " × " + O(x.value.height) + "） ", 1),
            l("div", Zk, [
              (w(), $(ke, null, Ee(a, (ie) => l("button", {
                key: ie.value,
                type: "button",
                class: fe(["ink-card-size-pill", {
                  "ink-card-size-pill--active": e.annotation.draft.sizePreset === ie.value
                }]),
                "data-ink-size": ie.value,
                "aria-pressed": e.annotation.draft.sizePreset === ie.value ? "true" : "false",
                onClick: (A) => ge(ie.value)
              }, O(ie.label), 11, Xk)), 64))
            ]),
            e.annotation.draft.sizePreset === "custom" ? (w(), $("div", Qk, [
              v(p(Ce), {
                type: "number",
                size: "sm",
                label: "宽度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customWidth ?? x.value.width,
                "onUpdate:modelValue": Ie
              }, null, 8, ["model-value"]),
              v(p(Ce), {
                type: "number",
                size: "sm",
                label: "高度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customHeight ?? x.value.height,
                "onUpdate:modelValue": je
              }, null, 8, ["model-value"])
            ])) : q("", !0)
          ]),
          v(p(tt), {
            label: "主提示词",
            rows: 3,
            monospace: "",
            placeholder: "场景、构图、光线与主体...",
            "model-value": e.annotation.draft.basePrompt,
            "onUpdate:modelValue": Re
          }, null, 8, ["model-value"]),
          _.value ? (w(), we(p(tt), {
            key: 0,
            label: "自然语言描述",
            rows: 2,
            placeholder: "补充自然语言画面描述...",
            "model-value": e.annotation.draft.nlPrompt ?? "",
            "onUpdate:modelValue": Xe
          }, null, 8, ["model-value"])) : q("", !0),
          v(p(tt), {
            label: "负面词覆盖",
            rows: 2,
            monospace: "",
            disabled: y.value,
            hint: y.value ? "性能版已锁定官方 Heavy UC" : "留空沿用画风负面词",
            placeholder: "留空则沿用画风预设负面词...",
            "model-value": e.annotation.draft.negativeOverride ?? "",
            "onUpdate:modelValue": Tt
          }, null, 8, ["disabled", "hint", "model-value"]),
          e.annotation.draft.characters.length > 0 ? (w(), $("div", eh, [
            h[27] || (h[27] = l("span", { class: "ink-field-label" }, "角色动态（固定外貌自动保留）", -1)),
            (w(!0), $(ke, null, Ee(e.annotation.draft.characters, (ie, A) => (w(), $("div", {
              key: `${ie.cardId ?? ie.name}-${A}`,
              class: "ink-card-char-row"
            }, [
              l("div", th, [
                l("span", nh, [
                  v(p(ee), {
                    name: "user",
                    size: 13
                  }),
                  l("span", null, "@" + O(ie.name), 1)
                ]),
                l("span", ih, O(k(ie) ? "留空回退默认常服" : "描述服装与动作"), 1)
              ]),
              v(p(Ce), {
                size: "sm",
                placeholder: "服装、表情、姿态...",
                "model-value": ie.dynamicOverride ?? "",
                "onUpdate:modelValue": (S) => g(A, "dynamicOverride", S)
              }, null, 8, ["model-value", "onUpdate:modelValue"]),
              T.value ? (w(), we(p(Ce), {
                key: 0,
                size: "sm",
                placeholder: "单角色负面词（可选）",
                "model-value": ie.negative ?? "",
                "onUpdate:modelValue": (S) => g(A, "negative", S)
              }, null, 8, ["model-value", "onUpdate:modelValue"])) : q("", !0)
            ]))), 128))
          ])) : q("", !0),
          l("div", ah, [
            l("button", {
              type: "button",
              class: "ink-card-preview-toggle",
              "data-ink-action": "toggle-preview",
              "aria-expanded": s.value ? "true" : "false",
              onClick: h[12] || (h[12] = (ie) => s.value = !s.value)
            }, [
              l("span", rh, [
                v(p(ee), {
                  name: "layers",
                  size: 14
                }),
                h[28] || (h[28] = l("span", null, "最终展开预览（实际发给生图模型）", -1))
              ]),
              v(p(ee), {
                name: "chevron-down",
                size: 14,
                class: fe(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": s.value }])
              }, null, 8, ["class"])
            ], 8, oh),
            s.value && U.value ? (w(), $("div", sh, [
              l("div", lh, [
                h[29] || (h[29] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
                l("pre", dh, O(U.value.positive || "（空）"), 1)
              ]),
              U.value.nl !== void 0 && U.value.nl !== "" ? (w(), $("div", ch, [
                h[30] || (h[30] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
                l("pre", uh, O(U.value.nl), 1)
              ])) : q("", !0),
              l("div", fh, [
                h[31] || (h[31] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
                l("pre", ph, O(U.value.negative || "（空）"), 1)
              ]),
              U.value.charCaptions && U.value.charCaptions.length > 0 ? (w(), $("div", mh, [
                l("span", gh, " 角色分栏 (charCaptions · " + O(U.value.charCaptions.length) + ") ", 1),
                (w(!0), $(ke, null, Ee(U.value.charCaptions, (ie, A) => (w(), $("pre", {
                  key: A,
                  class: "ink-card-preview-code"
                }, "#" + O(A + 1) + " + " + O(ie.positive || "（空）") + O(ie.negative ? `
    - ${ie.negative}` : ""), 1))), 128))
              ])) : q("", !0)
            ])) : q("", !0)
          ]),
          l("div", kh, [
            l("div", hh, [
              v(p(ae), {
                variant: "secondary",
                size: "sm",
                disabled: F.value,
                "data-ink-action": "rerun-prompt",
                onClick: h[13] || (h[13] = (ie) => i("rerun-prompt"))
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "refresh",
                    size: 13
                  }),
                  h[32] || (h[32] = l("span", null, "重写提示词", -1))
                ]),
                _: 1
              }, 8, ["disabled"]),
              v(p(ae), {
                variant: "danger",
                size: "sm",
                "data-ink-action": "delete",
                onClick: L
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "trash",
                    size: 13
                  }),
                  h[33] || (h[33] = l("span", null, "删除标注", -1))
                ]),
                _: 1
              })
            ]),
            l("div", vh, [
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                onClick: h[14] || (h[14] = (ie) => r.value = !1)
              }, {
                default: Q(() => [...h[34] || (h[34] = [
                  ye(" 收起 ", -1)
                ])]),
                _: 1
              }),
              v(p(ae), {
                variant: "primary",
                size: "sm",
                disabled: F.value,
                "data-ink-action": "editor-generate",
                onClick: h[15] || (h[15] = (ie) => i("generate"))
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "sparkles",
                    size: 13
                  }),
                  h[35] || (h[35] = l("span", null, "生成插图", -1))
                ]),
                _: 1
              }, 8, ["disabled"])
            ])
          ])
        ])) : q("", !0)
      ], 10, ak);
    };
  }
}), $e = /* @__PURE__ */ st([]), cn = /* @__PURE__ */ pe(!1), Tn = /* @__PURE__ */ pe(!1), Di = /* @__PURE__ */ pe(null);
let Wn = 0, pt, Ai, Un, Si, pr = Promise.resolve();
const aa = /* @__PURE__ */ new Set(), Zd = (e) => JSON.parse(JSON.stringify(e)), Yr = (e) => e.sort((t, n) => n.createdAt - t.createdAt || (t.id < n.id ? -1 : t.id > n.id ? 1 : 0)), Xd = () => new DOMException("图片历史会话已重置", "AbortError");
function In(e) {
  if (e !== Wn) throw Xd();
}
function Qd(e) {
  Di.value = e instanceof Error ? e.message : String(e);
}
const qs = "inkframe_history_scope_v1";
function mr() {
  var t, n;
  const e = (t = at()) == null ? void 0 : t.accountStorage;
  if (e && typeof e.getItem == "function" && typeof e.setItem == "function") {
    let i = ((n = e.getItem(qs)) == null ? void 0 : n.trim()) ?? "";
    return i || (i = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, e.setItem(qs, i)), `inkframe-history:${encodeURIComponent(i)}`;
  }
  return "inkframe-history";
}
function ec() {
  typeof indexedDB < "u" && Ai !== void 0 && Ai !== mr() && sc();
}
function tc(e) {
  In(e);
  const t = mr();
  return Ai !== t && (pt == null || pt.close(), pt = void 0, Un = void 0, Ai = t), pt ? Promise.resolve(pt) : Un || (Un = new Promise((n, i) => {
    let a = !1;
    const o = indexedDB.open(t, 1);
    o.onupgradeneeded = () => {
      o.result.createObjectStore("images", { keyPath: "id" }).createIndex("createdAt", "createdAt");
    }, o.onerror = () => i(o.error ?? new Error("无法打开图片历史数据库")), o.onblocked = () => {
      a = !0, i(new Error("图片历史数据库被其他连接占用"));
    }, o.onsuccess = () => {
      if (a || e !== Wn || Ai !== t || mr() !== t) {
        o.result.close(), i(Xd());
        return;
      }
      const r = o.result;
      pt = r, r.onversionchange = () => {
        r.close(), pt === r && (pt = void 0, Un = void 0);
      }, n(pt);
    };
  }), Un);
}
function nc(e, t, n) {
  return new Promise((i, a) => {
    const o = e.transaction("images", t);
    aa.add(o), o.oncomplete = () => {
      aa.delete(o), i(c());
    };
    let r;
    o.onabort = () => {
      aa.delete(o), a(r ?? o.error ?? new Error("图片历史事务已中止"));
    };
    const s = (f) => {
      r = f, o.abort();
    };
    let c;
    try {
      c = n(o.objectStore("images"), s);
    } catch (f) {
      s(f);
    }
  });
}
function Vi(e = {}) {
  if (ec(), Si) return Si;
  if (!e.force && cn.value) return Promise.resolve($e);
  const t = Wn;
  return Tn.value = !0, Di.value = null, Si = (async () => {
    try {
      let n = [...$e];
      if (typeof indexedDB < "u") {
        const i = await tc(t);
        In(t), n = await nc(i, "readonly", (a) => {
          const o = a.getAll();
          return () => o.result;
        });
      }
      return In(t), $e.splice(0, $e.length, ...Yr(n)), cn.value = !0, $e;
    } catch (n) {
      throw t === Wn && (Qd(n), Un = void 0), n;
    }
  })().finally(() => {
    t === Wn && (Tn.value = !1, Si = void 0);
  }), Si;
}
function Ca(e) {
  ec();
  const t = Wn, n = pr.then(async () => {
    In(t), await Vi(), In(t);
    try {
      const i = await e(t);
      return In(t), Di.value = null, i;
    } catch (i) {
      throw t === Wn && Qd(i), i;
    }
  });
  return pr = n.then(() => {
  }, () => {
  }), n;
}
function yh(e) {
  if (!Number.isInteger(e) || e < 0) throw new Error("图片历史上限必须为非负整数");
}
function ic(e, t) {
  return yh(t), Yr([...e]).reverse().filter((n) => !n.starred).slice(0, Math.max(0, e.length - t)).map((n) => n.id);
}
async function Ia(e, t) {
  In(e);
  const n = (a, o) => {
    const r = t(a), s = new Map(r.puts.map((d) => [d.id, Zd(d)])), c = new Set(r.deletes);
    for (const d of s.values()) o == null || o.put(d);
    for (const d of c) o == null || o.delete(d);
    const f = new Map(a.map((d) => [d.id, d]));
    for (const [d, m] of s) f.set(d, m);
    for (const d of c) f.delete(d);
    return { entries: [...f.values()], result: r.result };
  };
  let i;
  if (typeof indexedDB < "u") {
    const a = await tc(e);
    In(e), i = await nc(a, "readwrite", (o, r) => {
      const s = o.getAll();
      let c;
      return s.onsuccess = () => {
        try {
          c = n(s.result, o);
        } catch (f) {
          r(f);
        }
      }, () => c;
    });
  } else
    i = n([...$e]);
  return In(e), $e.splice(0, $e.length, ...Yr(i.entries)), i.result;
}
function ac(e, t) {
  if (!ht(e.path)) return Promise.reject(new Error("图片历史必须使用有效的服务端图片路径"));
  const n = Zd(e);
  return Ca((i) => Ia(i, (a) => {
    const o = a.find((c) => c.id === n.id), r = { ...n, starred: n.starred ?? (o == null ? void 0 : o.starred) ?? !1 }, s = [...a.filter((c) => c.id !== r.id), r];
    return { puts: [r], deletes: ic(s, t ?? N.imageHistoryLimit), result: r };
  }));
}
function oc(e) {
  return Ca((t) => Ia(t, (n) => {
    const i = n.find((o) => o.id === e), a = i && { ...i, starred: !i.starred };
    return { puts: a ? [a] : [], deletes: [], result: (a == null ? void 0 : a.starred) ?? !1 };
  }));
}
function rc(e) {
  const t = new Set(e);
  return Ca((n) => Ia(n, (i) => {
    const a = i.filter((o) => t.has(o.id)).map((o) => o.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
async function xh(e) {
  return await rc([e]) > 0;
}
function Gs(e = {}) {
  const t = e.keepStarred;
  return Ca((n) => Ia(n, (i) => {
    const a = i.filter((o) => !t || !o.starred).map((o) => o.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
function wh(e) {
  return Ca((t) => Ia(t, (n) => {
    const i = ic(n, e);
    return { puts: [], deletes: i, result: i.length };
  }));
}
function sc(e = {}) {
  Wn++;
  for (const t of aa) t.abort();
  aa.clear(), e.closeDb !== !1 && (pt == null || pt.close(), pt = void 0, Ai = void 0), Un = void 0, Si = void 0, pr = Promise.resolve(), $e.splice(0), cn.value = !1, Tn.value = !1, Di.value = null;
}
const de = /* @__PURE__ */ st({
  open: !1,
  mode: "annotation",
  target: null,
  annotation: null,
  candidateId: null,
  historyEntries: [],
  historyEntryId: null
});
function _h(e, t, n) {
  const i = e.candidates;
  if (i.length === 0) return;
  const a = t ?? e.selectedCandidateId, o = (a && i.some((r) => r.id === a) ? a : null) ?? i[0].id;
  de.mode = "annotation", de.historyEntries = [], de.historyEntryId = null, de.target = n ? { ...n } : null, de.annotation = e, de.candidateId = o, de.open = !0;
}
function lc() {
  if (!cn.value)
    return de.historyEntries;
  const e = new Map(
    $e.map((n) => [n.id, n])
  ), t = [];
  for (const n of de.historyEntries) {
    const i = e.get(n.id);
    i && t.push(i);
  }
  return t;
}
function dc() {
  if (!de.open || de.mode !== "history" || !cn.value) return;
  const e = new Map(
    $e.map((o) => [o.id, o])
  ), t = de.historyEntries, n = de.historyEntryId, i = n ? t.findIndex((o) => o.id === n) : -1, a = [];
  for (const o of t) {
    const r = e.get(o.id);
    r && a.push(r);
  }
  if (a.length === 0) {
    Ht();
    return;
  }
  if (de.historyEntries = a, !n || !e.has(n)) {
    let o = null;
    if (i >= 0) {
      for (let r = i + 1; r < t.length; r += 1) {
        const s = t[r].id;
        if (e.has(s)) {
          o = s;
          break;
        }
      }
      if (!o)
        for (let r = i - 1; r >= 0; r -= 1) {
          const s = t[r].id;
          if (e.has(s)) {
            o = s;
            break;
          }
        }
    }
    de.historyEntryId = o ?? a[0].id;
  }
}
function Sh(e, t) {
  let n;
  if (cn.value) {
    const a = new Map(
      $e.map((o) => [o.id, o])
    );
    n = [];
    for (const o of e) {
      const r = a.get(o.id);
      r && n.push(r);
    }
  } else
    n = [...e];
  if (n.length === 0) return;
  const i = n.some((a) => a.id === t) ? t : n[0].id;
  de.mode = "history", de.target = null, de.annotation = null, de.candidateId = null, de.historyEntries = n, de.historyEntryId = i, de.open = !0;
}
function Ht() {
  de.open = !1, de.mode = "annotation", de.target = null, de.annotation = null, de.candidateId = null, de.historyEntries = [], de.historyEntryId = null;
}
function Ch(e) {
  if (!de.open || de.mode !== "history") return;
  const t = de.historyEntries.findIndex((i) => i.id === e);
  if (t < 0) return;
  const n = de.historyEntryId === e;
  if (de.historyEntries.splice(t, 1), de.historyEntries.length === 0) {
    Ht();
    return;
  }
  if (n) {
    const i = Math.min(t, de.historyEntries.length - 1);
    de.historyEntryId = de.historyEntries[i].id;
  }
}
function Ih(e, t) {
  if (!de.open || de.mode !== "annotation") return !1;
  const n = de.target;
  if (!n || n.chatId !== e.chatId || n.messageId !== e.messageId || n.swipeId !== e.swipeId || n.annotationId !== e.annotationId)
    return !1;
  if (t.candidates.length === 0)
    return Ht(), !0;
  if (de.annotation = t, !(de.candidateId !== null && t.candidates.some((a) => a.id === de.candidateId))) {
    const a = t.selectedCandidateId;
    de.candidateId = (a && t.candidates.some((o) => o.id === a) ? a : null) ?? t.candidates[0].id;
  }
  return !0;
}
function oi(e) {
  var i;
  if (!de.open || de.mode !== "annotation") return !1;
  const t = e.chatId !== void 0 || e.messageId !== void 0 || e.swipeId !== void 0, n = de.target;
  return n ? e.chatId !== void 0 && n.chatId !== e.chatId || e.messageId !== void 0 && n.messageId !== e.messageId || e.swipeId !== void 0 && n.swipeId !== e.swipeId || e.annotationId !== void 0 && n.annotationId !== e.annotationId ? !1 : (Ht(), !0) : t || e.annotationId !== void 0 && ((i = de.annotation) == null ? void 0 : i.id) !== e.annotationId ? !1 : (Ht(), !0);
}
function Ki(e) {
  var o;
  if (de.mode === "history") {
    dc();
    const r = lc();
    if (r.length <= 1) return;
    const s = r.findIndex((d) => d.id === de.historyEntryId), f = ((s >= 0 ? s : 0) + e + r.length) % r.length;
    de.historyEntryId = r[f].id;
    return;
  }
  const t = (o = de.annotation) == null ? void 0 : o.candidates;
  if (!t || t.length <= 1) return;
  const n = t.findIndex((r) => r.id === de.candidateId), a = ((n >= 0 ? n : 0) + e + t.length) % t.length;
  de.candidateId = t[a].id;
}
dn(
  () => [cn.value, ...$e],
  () => {
    dc();
  }
);
const $h = /* @__PURE__ */ new Set([
  "P",
  "DIV",
  "BLOCKQUOTE",
  "PRE",
  "UL",
  "OL",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "SECTION",
  "ARTICLE",
  "TABLE",
  "FIGURE"
]);
function Jo(e) {
  return {
    ...e,
    anchor: { ...e.anchor },
    draft: {
      ...e.draft,
      characters: e.draft.characters.map((t) => ({ ...t }))
    },
    candidates: e.candidates.map((t) => {
      var n;
      return {
        ...t,
        finalPromptSnapshot: {
          ...t.finalPromptSnapshot,
          charCaptions: (n = t.finalPromptSnapshot.charCaptions) == null ? void 0 : n.map((i) => ({ ...i }))
        }
      };
    })
  };
}
function Ph(e) {
  const t = [];
  for (const n of Array.from(e.children))
    n instanceof HTMLElement && (n.hasAttribute("data-inkframe-ignore") || $h.has(n.tagName.toUpperCase()) && t.push(n));
  return t;
}
function Ys(e, t, n) {
  n.parentNode === e && n.previousSibling === t || e.insertBefore(n, t.nextSibling);
}
function Th(e, t, n) {
  n.parentNode === e && n.nextSibling === t || e.insertBefore(n, t);
}
function cc(e) {
  for (const t of Array.from(e.children))
    if (t instanceof HTMLElement && t.classList.contains("ink-orphaned-zone") && t.getAttribute("data-inkframe-ignore") === "true")
      return t;
  return null;
}
function Zs(e) {
  var t;
  e && ((t = cc(e)) == null || t.remove());
}
function Xs(e, t) {
  const n = e.querySelectorAll("[data-inkframe-card-id]");
  for (const i of n)
    t.has(i) || i.remove();
}
function Eh(e) {
  const t = /* @__PURE__ */ new Map();
  let n = null;
  function i(d) {
    d.flashTimer !== null && (clearTimeout(d.flashTimer), d.flashTimer = null), d.app.unmount(), d.hostHandle.dispose(), d.hostHandle.host.remove();
  }
  function a(d) {
    for (const y of d.cards.values())
      i(y);
    d.cards.clear();
    const m = d.mesEl.querySelector(".mes_text") ?? d.mesEl;
    Zs(m), t.delete(d.messageId);
  }
  function o(d) {
    const m = t.get(d);
    if (!m) {
      n !== null && oi({ chatId: n, messageId: d });
      return;
    }
    oi({
      chatId: m.chatId,
      messageId: m.messageId,
      swipeId: m.swipeId
    }), a(m);
  }
  function r() {
    for (const d of [...t.keys()])
      o(d);
    oi({}), n = null;
  }
  function s(d, m, y, _, T, x) {
    const P = Kd({
      className: "ink-card-host",
      env: { doc: d, win: d.defaultView ?? void 0 }
    });
    P.host.setAttribute("data-inkframe-ignore", "true"), P.host.setAttribute("data-inkframe-card-id", T.id);
    const z = /* @__PURE__ */ st({
      annotation: Jo(T),
      isOrphaned: x,
      chatId: m,
      messageId: y,
      swipeId: _
    }), H = vd(/* @__PURE__ */ Ve({
      name: "InkframeFloorCardWrapper",
      setup() {
        return () => {
          const X = Gt({
            chatId: z.chatId,
            messageId: z.messageId,
            swipeId: z.swipeId,
            annotationId: z.annotation.id
          });
          return dd(bh, {
            annotation: z.annotation,
            runtime: Ze.get(X),
            isOrphaned: z.isOrphaned,
            profiles: N.profiles,
            stylePresets: N.stylePresets,
            globalCharacters: N.globalCharacters,
            chatCharacters: Me.characters,
            onGenerate: (J) => {
              e.onGenerateImage(
                z.messageId,
                z.swipeId,
                z.annotation.id,
                J
              );
            },
            onRerunPrompt: (J) => {
              e.onRerunPrompt(
                z.messageId,
                z.swipeId,
                z.annotation.id,
                J
              );
            },
            onCancel: () => {
              e.onCancelTask(
                z.messageId,
                z.swipeId,
                z.annotation.id
              );
            },
            onUpdateDraft: (J) => {
              e.onUpdateDraft(
                z.messageId,
                z.swipeId,
                z.annotation.id,
                J
              );
            },
            onDelete: () => {
              oi({
                chatId: z.chatId,
                messageId: z.messageId,
                swipeId: z.swipeId,
                annotationId: z.annotation.id
              }), e.onDeleteAnnotation(
                z.messageId,
                z.swipeId,
                z.annotation.id
              );
            },
            onSelectCandidate: (J) => {
              e.onSelectCandidate(
                z.messageId,
                z.swipeId,
                z.annotation.id,
                J
              );
            },
            onOpenLightbox: (J) => {
              var Y;
              const V = {
                chatId: z.chatId,
                messageId: z.messageId,
                swipeId: z.swipeId,
                annotationId: z.annotation.id
              }, F = de.open, re = de.annotation;
              e.onOpenLightbox(z.annotation, J, V), de.open && de.target === null && (!F || de.annotation !== re) && ((Y = de.annotation) == null ? void 0 : Y.id) === V.annotationId && (de.target = V);
            }
          });
        };
      }
    }));
    return H.mount(P.mountTarget), {
      annotationId: T.id,
      hostHandle: P,
      app: H,
      state: z,
      flashTimer: null
    };
  }
  function c(d, m, y, _) {
    const T = d.ownerDocument ?? document;
    qr(T), Mm(d, y, {
      onAnnotate: (k, b) => e.onEnterAnnotation(k, b),
      onAutoSelect: (k) => {
        e.onAutoSelectMessage(k);
      }
    }), n !== null && n !== m && r(), n = m;
    const x = rn(_), P = sn(_, x), z = d.querySelector(".mes_text") ?? d, D = t.get(y);
    if (D && (D.chatId !== m || D.swipeId !== x ? o(y) : D.mesEl !== d && a(D)), !P || P.annotations.length === 0) {
      o(y), oi({ chatId: m, messageId: y, swipeId: x }), Zs(z), Xs(z, /* @__PURE__ */ new Set());
      return;
    }
    let H = t.get(y);
    H || (H = {
      chatId: m,
      messageId: y,
      swipeId: x,
      mesEl: d,
      cards: /* @__PURE__ */ new Map()
    }, t.set(y, H));
    const X = new Set(P.annotations.map((k) => k.id));
    for (const [k, b] of [...H.cards.entries()])
      X.has(k) || (i(b), H.cards.delete(k), oi({
        chatId: H.chatId,
        messageId: H.messageId,
        swipeId: H.swipeId,
        annotationId: k
      }));
    de.open && de.target && de.target.chatId === m && de.target.messageId === y && de.target.swipeId === x && !X.has(de.target.annotationId) && oi(de.target);
    const J = Ph(z), V = _d(z).text, F = _.mes ?? "", re = /* @__PURE__ */ new Map(), Y = [], te = [];
    for (const k of P.annotations) {
      let b = gi(V, k.anchor);
      if (b.status === "orphaned" && F !== V && (b = gi(F, k.anchor)), b.status === "orphaned")
        te.push(k);
      else if (J.length > 0) {
        const E = Math.max(0, Math.min(b.paragraphIndex, J.length - 1));
        let se = re.get(E);
        se || (se = [], re.set(E, se)), se.push({ annotation: k, start: b.start });
      } else
        Y.push({ annotation: k, start: b.start });
    }
    const B = (k, b) => k.start - b.start || k.annotation.createdAt - b.annotation.createdAt;
    for (const k of re.values())
      k.sort(B);
    Y.sort(B);
    const j = (k, b) => {
      const E = {
        chatId: m,
        messageId: y,
        swipeId: x,
        annotationId: k.id
      };
      Ih(E, Jo(k));
      const se = H.cards.get(k.id);
      if (se)
        return se.state.annotation = Jo(k), se.state.isOrphaned = b, se;
      const me = s(T, m, y, x, k, b);
      return H.cards.set(k.id, me), me;
    };
    for (let k = 0; k < J.length; k += 1) {
      const b = re.get(k);
      if (!b || b.length === 0) continue;
      let E = J[k];
      for (const se of b) {
        const me = j(se.annotation, !1);
        Ys(z, E, me.hostHandle.host), E = me.hostHandle.host;
      }
    }
    let U = cc(z);
    if (te.length > 0 ? U ? z.lastElementChild !== U && z.appendChild(U) : (U = T.createElement("div"), U.className = "ink-orphaned-zone", U.setAttribute("data-inkframe-ignore", "true"), z.appendChild(U)) : U && (U.remove(), U = null), Y.length > 0) {
      let k = U;
      for (let b = Y.length - 1; b >= 0; b -= 1) {
        const E = j(Y[b].annotation, !1);
        Th(z, k, E.hostHandle.host), k = E.hostHandle.host;
      }
    }
    if (U && te.length > 0) {
      let k = null;
      for (const b of te) {
        const E = j(b, !0);
        k === null ? (E.hostHandle.host.parentNode !== U || U.firstChild !== E.hostHandle.host) && U.insertBefore(E.hostHandle.host, U.firstChild) : Ys(U, k, E.hostHandle.host), k = E.hostHandle.host;
      }
    }
    const C = new Set(
      Array.from(H.cards.values(), (k) => k.hostHandle.host)
    );
    Xs(z, C);
  }
  function f(d) {
    for (const m of t.values()) {
      const y = m.cards.get(d);
      if (!y) continue;
      const _ = y.hostHandle.host;
      typeof _.scrollIntoView == "function" && _.scrollIntoView({ behavior: "smooth", block: "center" });
      const T = y.hostHandle.shadowRoot.querySelector(".ink-card");
      return T && (T.classList.remove("ink-card--flash"), T.classList.add("ink-card--flash"), y.flashTimer !== null && clearTimeout(y.flashTimer), y.flashTimer = setTimeout(() => {
        T.classList.remove("ink-card--flash"), y.flashTimer = null;
      }, 1200)), !0;
    }
    return !1;
  }
  return {
    hydrateMessage: c,
    scrollToAnnotation: f,
    disposeMessage: o,
    disposeAll: r
  };
}
function uc(e = "manual") {
  const t = {
    ...e === "manual" ? { index: { type: "integer", minimum: 1, description: "对应 [1]..[N]，每个编号恰好一次" } } : { quote: { type: "string", minLength: 1, description: "必须逐字摘录本楼正文原句，不得改写" } },
    basePrompt: { type: "string", minLength: 1 },
    nlPrompt: { type: "string" },
    characters: { type: "array", items: { type: "object", additionalProperties: !1, required: ["characterRef"], properties: { characterRef: { type: "string", description: "@角色名；不复述静态外貌" }, dynamicOverride: { type: "string", description: "非空时完全替换默认动态；必须包含所有本次需要保留的服装和动作" }, negative: { type: "string" } } } }
  };
  return `严格输出一个 JSON 数组，禁止解释、Markdown 或额外字段。不得生成宽高或画幅。手动模式按全部编号输出，自动模式输出不超过指定上限的原句。JSON Schema:
` + JSON.stringify({ type: "array", items: { type: "object", additionalProperties: !1, required: [e === "manual" ? "index" : "quote", "basePrompt", "characters"], properties: t } }, null, 2);
}
function fc(e) {
  const t = [], n = e.replace(/<think\b[^>]*>([\s\S]*?)<\/think\s*>/gi, (i, a) => (t.push(a), ""));
  if (/<\/?think\b/i.test(n)) throw new Error("思考块未闭合，无法解析提示词");
  return { text: n.trim(), thinkContent: t.join(`

`) };
}
const Qs = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function el(e, t) {
  if (Object.keys(e).some((n) => !t.includes(n))) throw new Error("提示词 JSON 含未约定字段");
}
function Ko(e, t) {
  if (e !== void 0 && typeof e != "string") throw new Error(`${t} 必须为字符串`);
  return e;
}
function Ah(e, t = { mode: "manual", selectionCount: 1 }) {
  const n = typeof t == "number" ? { mode: "manual", selectionCount: t } : t, i = fc(e), a = i.text.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, "$1").trim();
  let o;
  try {
    o = JSON.parse(a);
  } catch {
    throw new Error("提示词响应不是有效 JSON 数组");
  }
  if (!Array.isArray(o)) throw new Error("提示词响应必须是 JSON 数组");
  const r = n.selectionCount ?? 1;
  if (n.mode === "manual" && o.length !== r) throw new Error("返回数量与选句数量不一致");
  if (n.mode === "auto" && o.length > (n.maxSelections ?? 2)) throw new Error("自动选句超过数量上限");
  const s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), f = o.map((d) => {
    if (!Qs(d)) throw new Error("提示词条目必须为对象");
    if (el(d, [n.mode === "manual" ? "index" : "quote", "basePrompt", "nlPrompt", "characters"]), typeof d.basePrompt != "string" || !d.basePrompt.trim()) throw new Error("basePrompt 不能为空");
    if (!Array.isArray(d.characters)) throw new Error("characters 必须为数组");
    const m = { basePrompt: d.basePrompt.trim(), nlPrompt: Ko(d.nlPrompt, "nlPrompt"), characters: d.characters.map((y) => {
      if (!Qs(y)) throw new Error("角色槽必须为对象");
      if (el(y, ["characterRef", "dynamicOverride", "negative"]), typeof y.characterRef != "string" || !/^@\S/.test(y.characterRef.trim())) throw new Error("角色必须使用 @角色名 引用");
      return { name: y.characterRef.trim().slice(1), dynamicOverride: Ko(y.dynamicOverride, "dynamicOverride"), negative: Ko(y.negative, "negative") };
    }) };
    if (n.mode === "manual") {
      if (!Number.isInteger(d.index) || d.index < 1 || d.index > r || s.has(d.index)) throw new Error("选句编号缺失、重复或越界");
      m.index = d.index, s.add(m.index);
    } else {
      if (typeof d.quote != "string" || !d.quote.trim() || c.has(d.quote) || n.sourceText !== void 0 && !n.sourceText.includes(d.quote)) throw new Error("自动选句 quote 必须为本楼不重复的原文摘录");
      m.quote = d.quote, c.add(m.quote);
    }
    return m;
  });
  return n.mode === "manual" && f.sort((d, m) => d.index - m.index), { items: f, thinkContent: i.thinkContent, cleanedText: a };
}
function Mh(e) {
  var r;
  const t = e.mode ?? "manual", n = Math.max(0, Math.min(5, Math.floor(e.contextPreviousMessages ?? 1))), i = n ? (e.previousMessages ?? []).slice(-n).map((s, c) => `[前文 ${c + 1}] ${typeof s == "string" ? s : `${s.name ?? ""}: ${s.mes}`}`).join(`
`) : "", a = (e.characters ?? []).map((s) => {
    var c, f, d, m;
    return { name: s.name, aliases: s.aliases, briefNote: s.briefNote ?? "", hasDefaultDynamic: !!((f = (c = s.defaultDynamic) == null ? void 0 : c.tags) != null && f.trim() || (m = (d = s.defaultDynamic) == null ? void 0 : d.natural) != null && m.trim()) };
  }), o = t === "auto" ? `从本楼正文选择 0..${Math.max(1, Math.min(5, e.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。` : (e.selections ?? []).map((s, c) => `[${c + 1}] ${s}`).join(`
`);
  if (t === "manual" && !((r = e.selections) != null && r.length)) throw new Error("手动模式至少需要一条选句");
  return [
    { role: "system", content: [e.preset.systemRules, e.preset.extraRules, e.preset.contextTemplate, uc(t)].map((s) => s.trim()).filter(Boolean).join(`

`) },
    { role: "user", content: [i && `前文（仅供理解，不可选句）：
${i}`, `角色名录：
${JSON.stringify(a)}`, `本楼正文：
${e.text}`, `选句任务：
${o}`].filter(Boolean).join(`

`) }
  ];
}
function pc() {
  const e = new Uint32Array(2);
  let t;
  do
    crypto.getRandomValues(e), t = (e[0] & 2097151) * 4294967296 + e[1];
  while (t >= Number.MAX_SAFE_INTEGER);
  return t;
}
function jt(e) {
  throw new We({ code: "WORKFLOW_ERROR", userMessage: e });
}
const dt = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function mc(e, t, n, i) {
  (!Number.isSafeInteger(i) || i < 0 || i >= Number.MAX_SAFE_INTEGER) && jt("seed 必须是有效的非负安全整数"), [n.width, n.height].every((d) => Number.isInteger(d) && d > 0) || jt("画幅宽高必须为正整数");
  let a = !1, o = !1, r = "";
  for (let d = 0; d < e.length; d++) {
    const m = e[d];
    if (!a && m === "%") {
      const y = /^(%width%|%height%|%seed%)/.exec(e.slice(d));
      if (y) {
        r += JSON.stringify(y[0]), d += y[0].length - 1;
        continue;
      }
    }
    r += m, m === '"' && !o && (a = !a), o = m === "\\" && !o;
  }
  let s;
  try {
    s = JSON.parse(r);
  } catch {
    jt("工作流不是有效 JSON，请导出 ComfyUI API 格式");
  }
  (!dt(s) || !Object.keys(s).length || Object.values(s).some((d) => !dt(d) || typeof d.class_type != "string" || !dt(d.inputs))) && jt("工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）"), !e.includes("%prompt%") && !e.includes("%nl%") && jt("工作流至少需要 %prompt% 或 %nl% 占位符");
  const c = {
    "%prompt%": e.includes("%nl%") ? t.positive : qa(t.positive, t.nl),
    "%nl%": t.nl ?? "",
    "%negative_prompt%": t.negative,
    "%width%": n.width,
    "%height%": n.height,
    "%seed%": i
  }, f = (d) => typeof d == "string" ? Object.hasOwn(c, d) ? c[d] : d.replace(/%[a-z_]+%/gi, (m) => (Object.hasOwn(c, m) || jt(`未知工作流占位符：${m}`), String(c[m]))) : Array.isArray(d) ? d.map(f) : dt(d) ? Object.fromEntries(Object.entries(d).map(([m, y]) => [m, f(y)])) : d;
  return f(s);
}
function Wi(e, t) {
  return e.endpoint.replace(/\/+$/, "") + t;
}
function Nh(e, t = 500) {
  return new Promise((n, i) => {
    e.throwIfAborted();
    const a = () => {
      clearTimeout(o), i(e.reason);
    }, o = setTimeout(() => {
      e.removeEventListener("abort", a), n();
    }, t);
    e.addEventListener("abort", a, { once: !0 });
  });
}
async function gc(e) {
  var T, x;
  if (e.connection.type !== "comfyui" || !e.profile.comfyParams) throw new We({ code: "CONFIG_ERROR", userMessage: "缺少 ComfyUI 连接或工作流" });
  const t = e.connection, n = mc(e.profile.comfyParams.workflowJson, e.prompt, e.dimensions, e.seed), i = ho(e.signal, t.timeoutMs), a = { ...(T = e.getStHeaders) == null ? void 0 : T.call(e), "Content-Type": "application/json" }, o = { "Content-Type": "application/json" };
  t.authHeaderName && e.secret && (o[t.authHeaderName] = e.secret);
  const r = t.channel === "st_proxy" ? "/api/sd/comfy/generate" : Wi(t, "/prompt"), s = crypto.randomUUID(), c = t.channel === "st_proxy" ? { url: t.endpoint, prompt: JSON.stringify({ prompt: n }) } : { prompt: n, client_id: s };
  let f, d = !1, m;
  const y = async () => {
    let P;
    try {
      P = await (await on(Wi(t, "/queue"), { headers: o })).json();
    } catch {
    }
    const z = (J) => {
      if (!Array.isArray(J)) return;
      const V = J.find((F) => Array.isArray(F) && typeof F[1] == "string" && (f ? F[1] === f : dt(F[3]) && F[3].client_id === s));
      return Array.isArray(V) ? V[1] : void 0;
    }, D = dt(P) ? z(P.queue_running) : void 0, H = dt(P) ? z(P.queue_pending) : void 0, X = D ?? H ?? f;
    X && await on(Wi(t, D ? "/interrupt" : "/queue"), {
      method: "POST",
      headers: o,
      body: JSON.stringify(D ? { prompt_id: X } : { delete: [X] })
    });
  }, _ = () => {
    t.channel !== "direct" || !d || (m = y().catch((P) => console.warn("Inkframe ComfyUI 取消请求失败", P instanceof We ? P.code : "NETWORK")));
  };
  i.signal.addEventListener("abort", _, { once: !0 });
  try {
    (x = e.onPayloadReady) == null || x.call(e, c, r), d = !0;
    const P = await on(r, { method: "POST", headers: t.channel === "st_proxy" ? a : o, body: JSON.stringify(c), signal: i.signal });
    let z;
    if (t.channel === "st_proxy") {
      const D = await P.json();
      z = await jn(dt(D) && typeof D.data == "string" ? D.data : D, { signal: i.signal });
    } else {
      const D = await P.json();
      for ((!dt(D) || typeof D.prompt_id != "string") && jt(`ComfyUI 未返回 prompt_id：${JSON.stringify(D)}`), f = D.prompt_id; ; ) {
        i.signal.throwIfAborted();
        const X = await (await on(Wi(t, `/history/${encodeURIComponent(f)}`), { headers: o, signal: i.signal })).json();
        dt(X) || jt("ComfyUI history 格式无效");
        const J = X[f];
        if (dt(J)) {
          dt(J.status) && J.status.status_str === "error" && jt(`ComfyUI 执行失败：${JSON.stringify(J.status)}`), dt(J.outputs) || jt("ComfyUI 输出缺失");
          const F = Object.values(J.outputs).flatMap((te) => dt(te) && Array.isArray(te.images) ? te.images : [])[0];
          (!dt(F) || typeof F.filename != "string") && jt("ComfyUI 未返回有效图片文件");
          const re = new URLSearchParams({ filename: F.filename, subfolder: typeof F.subfolder == "string" ? F.subfolder : "", type: typeof F.type == "string" ? F.type : "output" }), Y = await on(Wi(t, `/view?${re}`), { headers: o, signal: i.signal });
          z = await jn(await Y.arrayBuffer(), { signal: i.signal });
          break;
        }
        await Nh(i.signal);
      }
    }
    return i.signal.throwIfAborted(), { ...z, responseFormat: z.format, seed: e.seed, ...e.dimensions, payloadSent: c, endpoint: r };
  } catch (P) {
    throw vo(P, i);
  } finally {
    i.signal.removeEventListener("abort", _), i.dispose(), await m;
  }
}
const zh = () => new We({ code: "CANCELLED", userMessage: "任务已取消" });
class tl {
  constructor(t, n = 1) {
    fn(this, "concurrency");
    fn(this, "pending", []);
    fn(this, "active", 0);
    this.concurrency = t === "nai" ? 1 : Math.max(1, Math.floor(n) || 1);
  }
  enqueue(t, n = {}) {
    var f, d;
    const i = new AbortController();
    let a, o;
    const r = new Promise((m, y) => {
      a = m, o = y;
    }), s = {
      controller: i,
      runToken: crypto.randomUUID(),
      position: 0,
      notify: n.onPosition,
      reject: o,
      running: !1,
      cancelled: !1,
      finished: !1,
      cleanup: () => {
        var m;
        return (m = n.signal) == null ? void 0 : m.removeEventListener("abort", c);
      },
      execute: async () => {
        try {
          i.signal.throwIfAborted();
          const m = await t(i.signal, s.runToken);
          s.cancelled || a(m);
        } catch (m) {
          s.cancelled || o(m);
        } finally {
          s.finished = !0, s.cleanup();
        }
      }
    }, c = () => {
      var m;
      s.cancelled || s.finished || (s.cancelled = !0, i.abort(), s.reject(zh()), s.cleanup(), s.running || (this.pending = this.pending.filter((y) => y !== s)), s.position = -1, (m = s.notify) == null || m.call(s, -1), this.updatePositions());
    };
    return (f = n.signal) == null || f.addEventListener("abort", c, { once: !0 }), (d = n.signal) != null && d.aborted ? c() : (this.pending.push(s), this.updatePositions(), this.drain()), { promise: r, cancel: c, runToken: s.runToken, get queuePosition() {
      return s.position;
    } };
  }
  updatePositions() {
    this.pending.forEach((t, n) => {
      var i;
      t.position = n + 1, (i = t.notify) == null || i.call(t, t.position);
    });
  }
  drain() {
    var t;
    for (; this.active < this.concurrency && this.pending.length; ) {
      const n = this.pending.shift();
      this.active++, n.running = !0, n.position = 0, (t = n.notify) == null || t.call(n, 0), this.updatePositions(), n.execute().finally(() => {
        this.active--, this.drain();
      });
    }
  }
}
const kc = { nai: new tl("nai"), comfyui: new tl("comfyui") }, et = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ke(e) {
  throw new We({ code: "INVALID_RESPONSE", userMessage: "提示词 API 响应无效，请查看错误原文", rawDetail: e });
}
function hc(e) {
  const t = e.connection;
  if (t.mode === "st_main") {
    const i = e.mainConfig ?? op();
    return {
      chat_completion_source: i.source,
      model: i.model,
      reverse_proxy: i.reverseProxy ?? "",
      proxy_password: i.proxyPassword ?? "",
      ...i.source === "custom" ? { custom_url: i.customUrl ?? "", custom_include_headers: i.customIncludeHeaders ?? "", custom_include_body: i.customIncludeBody ?? "", custom_exclude_body: i.customExcludeBody ?? "" } : {}
    };
  }
  if (!t.baseUrl.trim()) throw new We({ code: "CONFIG_ERROR", userMessage: "请先填写提示词 API 地址" });
  const n = new URL(t.baseUrl);
  if (!["http:", "https:"].includes(n.protocol)) throw new We({ code: "CONFIG_ERROR", userMessage: "提示词 API 地址必须是 HTTP(S) URL" });
  return { chat_completion_source: "openai", model: t.model, reverse_proxy: t.baseUrl.replace(/\/+$/, ""), proxy_password: e.secret ?? "" };
}
function Nn(e, t) {
  return e == null ? "" : (typeof e != "string" && Ke(t), e);
}
function vc(e, t) {
  (!et(e) || e.error != null || e.type === "error") && Ke(t);
  const n = { text: "", reasoning: "", finished: !1 }, i = (a, o = !1) => {
    Array.isArray(a) || Ke(t);
    for (const r of a)
      if (et(r) || Ke(t), o) {
        const s = Nn(r.text, t);
        r.thought ? n.reasoning += s : n.text += s;
      } else r.type === "thinking" ? n.reasoning += Nn(r.thinking, t) : r.type === "text" && (n.text += Nn(r.text, t));
  };
  if (Array.isArray(e.content))
    i(e.content);
  else if (et(e.responseContent) && Array.isArray(e.responseContent.parts))
    i(e.responseContent.parts, !0);
  else if (Array.isArray(e.candidates) && e.candidates.length) {
    const a = e.candidates[0];
    et(a) || Ke(t), a.content !== void 0 && (et(a.content) || Ke(t), i(a.content.parts, !0)), n.finished = typeof a.finishReason == "string" && !!a.finishReason;
  } else if (Array.isArray(e.choices) && e.choices.length) {
    const a = e.choices[0];
    et(a) || Ke(t);
    const o = et(a.delta) ? a.delta : et(a.message) ? a.message : void 0;
    n.text = Nn((o == null ? void 0 : o.content) ?? a.text, t), n.reasoning = Nn((o == null ? void 0 : o.reasoning_content) ?? (o == null ? void 0 : o.reasoning), t), n.finished = a.finish_reason !== void 0 && a.finish_reason !== null;
  } else e.type === "content_block_delta" ? (et(e.delta) || Ke(t), n.text = Nn(e.delta.text, t), n.reasoning = Nn(e.delta.thinking, t), n.finished = e.delta.stop_reason != null) : e.type === "message_stop" || e.type === "message-end" || e.type === "stream-end" ? n.finished = !0 : e.type === "message_delta" ? (et(e.delta) || Ke(t), n.finished = e.delta.stop_reason != null) : et(e.delta) && et(e.delta.message) && et(e.delta.message.content) ? (n.text = Nn(e.delta.message.content.text, t), n.finished = e.delta.finish_reason != null) : et(e.message) && Array.isArray(e.message.content) ? i(e.message.content) : !["message_start", "content_block_start", "content_block_stop", "ping", "message-start", "content-start", "content-end"].includes(String(e.type)) && !e.usage && Ke(t);
  return n;
}
function Oh(e, t) {
  const { text: n, reasoning: i } = vc(e, t);
  return n.trim() || Ke(t), i ? `<think>${i}</think>
${n}` : n;
}
async function Lh(e, t) {
  e.body || Ke("流式响应缺少 body");
  const n = e.body.getReader(), i = new TextDecoder();
  let a = "", o = "", r = "", s = "", c = !1, f = !1;
  const d = (y) => {
    const _ = y.split(/\r?\n/).filter((P) => P.startsWith("data:")).map((P) => P.slice(5).replace(/^ /, "")).join(`
`);
    if (!_) return;
    if (_.trim() === "[DONE]") {
      c = !0;
      return;
    }
    let T;
    try {
      T = JSON.parse(_);
    } catch {
      Ke(_);
    }
    const x = vc(T, _);
    r += x.text, s += x.reasoning, f || (f = x.finished);
  }, m = () => {
    n.cancel().catch((y) => console.warn("Inkframe LLM 流取消失败", String(y)));
  };
  t == null || t.addEventListener("abort", m, { once: !0 });
  try {
    for (t == null || t.throwIfAborted(); !c; ) {
      const y = await n.read();
      t == null || t.throwIfAborted();
      const _ = i.decode(y.value, { stream: !y.done });
      o += _, a += _;
      let T;
      for (; (T = /\r?\n\r?\n/.exec(a)) && (d(a.slice(0, T.index)), a = a.slice(T.index + T[0].length), !c); )
        ;
      if (y.done) {
        a.trim() && d(a);
        break;
      }
    }
    return !c && !f && Ke(`流式响应意外中断：${o}`), r.trim() || Ke(o || "提示词 API 返回空内容"), c && await n.cancel(), { text: s ? `<think>${s}</think>
${r}` : r, rawResponse: o };
  } finally {
    t == null || t.removeEventListener("abort", m), n.releaseLock();
  }
}
async function Rh(e) {
  var r, s, c;
  const t = "/api/backends/chat-completions/generate", n = e.connection, i = hc(e);
  if (!i.model) throw new We({ code: "CONFIG_ERROR", userMessage: "请先选择提示词模型" });
  if (!e.messages.length) throw new We({ code: "CONFIG_ERROR", userMessage: "提示词请求不能为空" });
  const a = { ...i, messages: e.messages, stream: n.stream, temperature: n.temperature, max_tokens: n.maxTokens }, o = ho(e.signal, n.timeoutMs || 12e4);
  try {
    (r = e.onPayloadReady) == null || r.call(e, a, t);
    const f = await on(t, { method: "POST", headers: { ...e.headers ?? Dr(), "Content-Type": "application/json" }, body: JSON.stringify(a), signal: o.signal });
    let d;
    if ((s = f.headers.get("content-type")) != null && s.includes("text/event-stream") || n.stream && !((c = f.headers.get("content-type")) != null && c.includes("application/json")))
      d = await Lh(f, o.signal);
    else {
      const m = await f.text();
      let y;
      try {
        y = JSON.parse(m);
      } catch {
        Ke(m);
      }
      d = { text: Oh(y, m), rawResponse: m };
    }
    return o.signal.throwIfAborted(), { ...d, payloadSent: a, httpStatus: f.status };
  } catch (f) {
    throw vo(f, o);
  } finally {
    o.dispose();
  }
}
async function bc(e) {
  const t = ho(e.signal, e.connection.timeoutMs || 12e4);
  try {
    const i = await (await on("/api/backends/chat-completions/status", { method: "POST", headers: { ...e.headers ?? Dr(), "Content-Type": "application/json" }, body: JSON.stringify(hc(e)), signal: t.signal })).text();
    let a;
    try {
      a = JSON.parse(i);
    } catch {
      Ke(i);
    }
    et(a) && a.error && Ke(i);
    const o = Array.isArray(a) ? a : et(a) ? a.data ?? a.models : void 0;
    Array.isArray(o) || Ke(i);
    const r = o.map((s) => typeof s == "string" ? s : et(s) && typeof s.id == "string" ? s.id : void 0);
    return r.some((s) => s === void 0) && Ke(i), t.signal.throwIfAborted(), [...new Set(r)];
  } catch (n) {
    throw vo(n, t);
  } finally {
    t.dispose();
  }
}
async function Dh(e) {
  return { ok: !0, models: await bc(e) };
}
const ut = /* @__PURE__ */ st([]);
function Zr(e) {
  const t = Jr({ ...e, id: e.id ?? crypto.randomUUID(), timestamp: e.timestamp ?? Date.now() });
  return ut.push(t), ut.length > 80 && ut.splice(0, ut.length - 80), t.id;
}
function Ct(e, t) {
  const n = ut.find((i) => i.id === e);
  n && Object.assign(n, Jr(t));
}
function Vh() {
  ut.splice(0);
}
function Uh(e) {
  const t = e === void 0 ? ut : ut.find((n) => n.id === e);
  if (t === void 0) throw new Error("调试日志不存在");
  return JSON.stringify(Jr(t), null, 2);
}
const gr = /* @__PURE__ */ new Set();
function jh(e) {
  return gr.add(e), () => {
    gr.delete(e);
  };
}
function Jt(e) {
  for (const t of gr) t(e);
}
function ei(e, t = {}) {
  var r;
  const n = Ot(), i = (r = n.chat) == null ? void 0 : r[e];
  if (!i) return;
  const a = gt(n), o = rn(i);
  if (!(t.chatId !== void 0 && t.chatId !== a || t.swipeId !== void 0 && t.swipeId !== o))
    return { context: n, message: i, messageId: e, chatId: a, swipeId: o, text: i.mes };
}
function Zn(e) {
  var n;
  const t = at();
  return !!t && gt(t) === e.chatId && ((n = t.chat) == null ? void 0 : n[e.messageId]) === e.message && rn(e.message) === e.swipeId && e.message.mes === e.text;
}
function va(e, t) {
  return { chatId: e.chatId, messageId: e.messageId, swipeId: e.swipeId, annotationId: t };
}
function ln(e, t) {
  var n;
  return (n = sn(e.message, e.swipeId)) == null ? void 0 : n.annotations.find((i) => i.id === t);
}
function Bn(e, t, n) {
  return Zn(e) && Ri(t, n) ? ln(e, t.annotationId) : void 0;
}
let nl = Promise.resolve();
function ti(e, t, n) {
  t(), Jt(e.messageId);
  const i = nl.then(async () => {
    try {
      await Rp(e.context);
    } catch (a) {
      throw n == null || n(), Jt(e.messageId), a;
    }
  });
  return nl = i.then(() => {
  }, () => {
  }), i;
}
function $a(e = N.activeProfileId) {
  const t = N.profiles.find((n) => n.id === e);
  if (!t) throw new Error("请先选择有效的模型方案");
  return t;
}
function yc(e, t, n, i, a) {
  var r, s;
  const o = {
    profileId: e.id,
    profileName: e.name,
    stylePresetId: t.id,
    stylePresetName: t.name,
    backendType: e.backendType,
    modelOrWorkflow: e.backendType === "nai" ? ((r = e.naiParams) == null ? void 0 : r.model) ?? "" : ((s = e.comfyParams) == null ? void 0 : s.workflowJson) ?? "",
    promptMode: e.promptMode,
    sizePreset: n.sizePreset,
    width: i.width,
    height: i.height,
    seed: i.seed,
    durationMs: a
  };
  if (e.backendType === "nai" && e.naiParams) {
    const { model: c, steps: f, scale: d, cfgRescale: m, sampler: y, noiseSchedule: _, useCharCaptions: T, varietyBoost: x } = e.naiParams, P = c === "nai-diffusion-5-full-medium";
    o.naiParams = {
      model: c,
      steps: P ? 14 : f,
      scale: d,
      cfgRescale: P ? 0 : m,
      sampler: P ? "k_euler_ancestral" : y,
      noiseSchedule: c.startsWith("nai-diffusion-5-") ? "karras" : _,
      useCharCaptions: T,
      varietyBoost: x
    };
  }
  return o;
}
function xc(e, t, n, i) {
  return {
    id: e,
    source: n,
    createdAt: Date.now(),
    anchor: { ...t },
    draft: {
      profileId: i.id,
      stylePresetId: i.defaultStylePresetId,
      sizePreset: i.defaultSize,
      customWidth: i.defaultCustomWidth,
      customHeight: i.defaultCustomHeight,
      basePrompt: "",
      characters: []
    },
    candidates: [],
    selectedCandidateId: null
  };
}
function wc(e, t) {
  const n = ko(N.globalCharacters, Me.characters);
  Object.assign(e.draft, {
    basePrompt: t.basePrompt,
    nlPrompt: t.nlPrompt,
    characters: t.characters.map((i) => {
      var a;
      return { ...i, cardId: (a = ki(n, i.name)) == null ? void 0 : a.id };
    })
  });
}
const oa = () => Me.autoGenerateOverride ?? N.autoGenerateAfterPrompt, Wo = () => Me.autoSelectOverride ?? N.autoSelectOnAssistantMessage;
function Ui(e) {
  return {
    errorSummary: e instanceof Error ? e.message : String(e),
    ...e instanceof We && e.httpStatus !== void 0 ? { httpStatus: e.httpStatus } : {},
    errorRaw: e instanceof We ? e.rawDetail ?? e.message : String(e)
  };
}
async function _c(e, t, n, i, a) {
  var m, y;
  const o = N.llmConnections.find((_) => _.id === N.activeLlmConnectionId);
  if (!o) throw new Error("请先配置提示词连接");
  const r = N.llmPresets.find((_) => _.id === t.llmPresetId);
  if (!r) throw new Error("提示词预设不存在");
  const s = Mh({
    preset: r,
    text: e.text,
    ...i,
    previousMessages: (m = e.context.chat) == null ? void 0 : m.slice(0, e.messageId),
    contextPreviousMessages: N.contextPreviousMessages,
    characters: ko(N.globalCharacters, Me.characters)
  });
  let c = { url: o.baseUrl, model: o.model, stream: o.stream, messages: s };
  const f = Date.now(), d = Zr({
    kind: "llm",
    status: "running",
    chatId: e.chatId,
    messageId: e.messageId,
    swipeId: e.swipeId,
    annotationIds: a,
    llmDetail: c
  });
  try {
    n.signal.throwIfAborted();
    const _ = await Rh({
      connection: JSON.parse(JSON.stringify(o)),
      secret: ga(li(o.id)),
      signal: n.signal,
      messages: s,
      onPayloadReady: (x, P) => {
        const z = x;
        c = { ...c, url: z.custom_url || z.reverse_proxy || P, model: z.model ?? o.model }, Ct(d, { llmDetail: c });
      }
    });
    c = { ...c, rawResponse: _.rawResponse }, Ct(d, { httpStatus: _.httpStatus, llmDetail: c }), c = { ...c, thinkContent: fc(_.text).thinkContent }, Ct(d, { llmDetail: c });
    const T = Ah(_.text, { ...i, selectionCount: (y = i.selections) == null ? void 0 : y.length, sourceText: e.text });
    return c = { ...c, parsedDraft: T.items }, Ct(d, {
      status: n.signal.aborted || !Zn(e) ? "cancelled" : "success",
      durationMs: Date.now() - f,
      llmDetail: c
    }), T.items;
  } catch (_) {
    const { errorRaw: T, ...x } = Ui(_);
    throw Ct(d, {
      status: n.signal.aborted || !Zn(e) ? "cancelled" : "error",
      durationMs: Date.now() - f,
      ...x,
      llmDetail: { ...c, errorRaw: T }
    }), _;
  }
}
async function Sc(e, t, n, i = {}) {
  const a = new AbortController(), o = [], r = () => {
    o.every((c) => !Ri(c.target, c.runToken)) && a.abort(), Jt(e.messageId);
  };
  for (const c of t) {
    const f = va(e, c.id), d = Ga(f, "prompting", r, { reusePending: i.retrySave });
    d && o.push({ target: f, runToken: d.runToken, annotation: c, pendingDraft: i.retrySave ? d.pendingDraft : void 0 });
  }
  if (!o.length) return [];
  n || Jt(e.messageId);
  const s = [];
  try {
    if (await (n == null ? void 0 : n()), !Zn(e) || a.signal.aborted) return [];
    const c = o.filter((_) => Bn(e, _.target, _.runToken));
    if (!c.length) return [];
    let f;
    i.retrySave && c.every((_) => _.pendingDraft) ? f = c.map((_) => _.pendingDraft) : f = await _c(
      e,
      $a(c[0].annotation.draft.profileId),
      a,
      { mode: "manual", selections: c.map((_) => _.annotation.anchor.exact) },
      c.map((_) => _.annotation.id)
    );
    const d = c.filter((_) => Bn(e, _.target, _.runToken));
    if (!d.length) return [];
    const m = /* @__PURE__ */ new Map();
    await ti(e, () => {
      for (let _ = 0; _ < c.length; _++) {
        const T = c[_], x = Bn(e, T.target, T.runToken);
        x && (m.set(x.id, JSON.parse(JSON.stringify(x.draft))), wc(x, f[_]), yn(T.target, T.runToken, { pendingDraft: f[_] }));
      }
    }, () => {
      for (let _ = 0; _ < c.length; _++) {
        const T = c[_], x = ln(e, T.target.annotationId), P = m.get(T.target.annotationId);
        x && P && (x.draft = P);
      }
    });
    const y = [];
    for (const _ of d) {
      yn(_.target, _.runToken, { pendingDraft: void 0 });
      const T = Bn(e, _.target, _.runToken);
      T && (s.push(T), oa() ? y.push(Xr(
        e.messageId,
        e.swipeId,
        T.id,
        { trigger: "auto", expectedRunToken: _.runToken }
      )) : zt(_.target, _.runToken));
    }
    await Promise.all(y);
  } catch (c) {
    for (const f of o) Bn(e, f.target, f.runToken) && (a.signal.aborted ? zt(f.target, f.runToken) : yn(f.target, f.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Ui(c).errorSummary }));
  } finally {
    for (const c of o) (!Zn(e) || !ln(e, c.target.annotationId)) && zt(c.target, c.runToken);
    Jt(e.messageId);
  }
  return s;
}
async function Hh(e, t, n = {}) {
  var m;
  const i = ei(e, n);
  if (!i) return [];
  if (n.expectedMessageText !== void 0 && i.message.mes !== n.expectedMessageText) throw new Error("消息正文已修改，请重新选择标注片段");
  if (!t.length) return [];
  const a = $a(), o = n.domText ?? i.text, r = (y) => {
    const _ = gi(o, y);
    return _.status !== "orphaned" || o === i.text ? _ : gi(i.text, y);
  }, s = ((m = sn(i.message, i.swipeId)) == null ? void 0 : m.annotations) ?? [], c = new Set(s.map((y) => y.id)), f = [];
  for (const y of s) {
    const _ = r(y.anchor);
    _.status !== "orphaned" && f.push(_);
  }
  const d = t.filter((y) => {
    if (c.has(y.id)) return !1;
    const _ = r(y.anchor);
    return _.status === "orphaned" || f.some((T) => _.start < T.end && T.start < _.end) ? !1 : (c.add(y.id), f.push(_), !0);
  }).map((y) => xc(y.id, y.anchor, "manual", a));
  return d.length ? Sc(i, d, () => ti(i, () => {
    for (const y of d) Od(i.message, y, i.swipeId);
  })) : [];
}
async function Fh(e, t, n, i = {}) {
  const a = ei(e, { swipeId: t }), o = a && ln(a, n);
  a && o && await Sc(a, [o], void 0, i);
}
function Ra(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
  return `${e.length}:${(t >>> 0).toString(16)}`;
}
async function Cc(e, t = {}) {
  var y, _, T;
  const n = ei(e, t), i = t.source ?? "manual";
  if (!n || !n.text.trim() || i === "auto" && !Wo()) return [];
  const a = Ra(n.text);
  if (i === "auto" && ((y = sn(n.message, n.swipeId)) == null ? void 0 : y.autoPlannedHash) === a) return [];
  const o = new AbortController(), r = va(n, "$auto-select"), s = Ga(r, "prompting", () => o.abort());
  if (!s) return [];
  const c = () => Zn(n) && Ri(r, s.runToken) && !o.signal.aborted && (i !== "auto" || Wo()), f = i === "auto" ? dn(Wo, (x) => {
    !x && Ri(r, s.runToken) && bi(r);
  }, { flush: "sync" }) : void 0, d = [], m = [];
  Jt(e);
  try {
    const x = $a(), P = await _c(
      n,
      x,
      o,
      { mode: "auto", maxSelections: Math.max(1, Math.min(5, t.maxSelections ?? N.autoSelectMaxSentences)) },
      []
    );
    if (!c()) return [];
    const z = [];
    for (const H of ((_ = sn(n.message, n.swipeId)) == null ? void 0 : _.annotations) ?? []) {
      const X = gi(n.text, H.anchor);
      X.status !== "orphaned" && z.push(X);
    }
    for (const H of P) {
      const X = H.quote;
      let J = n.text.indexOf(X);
      for (; J >= 0 && z.some((F) => J < F.end && J + X.length > F.start); ) J = n.text.indexOf(X, J + 1);
      if (J < 0) continue;
      const V = xc(crypto.randomUUID(), yd(n.text, J, J + X.length), i, x);
      wc(V, H), d.push(V), z.push({ start: J, end: J + X.length });
    }
    for (const H of d) {
      const X = va(n, H.id), J = Ga(X, "prompting");
      J && m.push({ target: X, runToken: J.runToken });
    }
    if (await ti(n, () => {
      for (const H of d) Od(n.message, H, n.swipeId);
      i === "auto" && (sn(n.message, n.swipeId, !0).autoPlannedHash = a);
    }), !c()) return [];
    zt(r, s.runToken);
    const D = [];
    for (const H of m)
      Bn(n, H.target, H.runToken) && (oa() ? D.push(Xr(
        e,
        n.swipeId,
        H.target.annotationId,
        { trigger: "auto", expectedRunToken: H.runToken }
      )) : zt(H.target, H.runToken));
    await Promise.all(D);
  } catch (x) {
    c() && yn(r, s.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Ui(x).errorSummary });
    for (const P of m) Bn(n, P.target, P.runToken) && yn(P.target, P.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Ui(x).errorSummary });
    return [];
  } finally {
    f == null || f(), zt(r, s.runToken);
    for (const x of m)
      (!Zn(n) || ((T = Ze.get(Gt(x.target))) == null ? void 0 : T.phase) !== "error") && zt(x.target, x.runToken);
    Jt(e);
  }
  return d;
}
async function Xr(e, t, n, i = {}) {
  var P, z, D, H;
  const a = ei(e, { swipeId: t }), o = a && ln(a, n);
  if (!a || !o) return;
  const r = va(a, n), s = new AbortController();
  if (i.trigger === "auto" && !oa()) {
    i.expectedRunToken && zt(r, i.expectedRunToken);
    return;
  }
  if (i.expectedRunToken && ((P = Ze.get(Gt(r))) == null ? void 0 : P.phase) !== "prompting") return;
  const c = i.expectedRunToken ? Jp(r, i.expectedRunToken, "queued", () => s.abort()) : Ga(r, "queued", () => s.abort(), { reusePending: i.retrySave });
  if (!c) return;
  const f = () => !s.signal.aborted && !!Bn(a, r, c.runToken) && (i.trigger !== "auto" || oa()), d = i.trigger === "auto" ? dn(oa, (X) => {
    !X && Ri(r, c.runToken) && bi(r);
  }, { flush: "sync" }) : void 0, m = Date.now();
  let y, _, T = "generating";
  const x = async (X) => {
    var re;
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    const J = ln(a, n), V = J.selectedCandidateId;
    await ti(a, () => {
      Op(J, X), T = "saving", yn(r, c.runToken, { pendingCandidate: X });
    }, () => {
      J.candidates = J.candidates.filter((Y) => Y.id !== X.id), J.selectedCandidateId === X.id && (J.selectedCandidateId = V);
    }), yn(r, c.runToken, { pendingCandidate: void 0 });
    const F = X.paramsSnapshot;
    try {
      await ac({
        ...X,
        source: "floor",
        ...r,
        quote: o.anchor.exact,
        profileName: (F == null ? void 0 : F.profileName) ?? ((re = N.profiles.find((Y) => Y.id === X.profileId)) == null ? void 0 : re.name) ?? X.profileId,
        stylePresetId: F == null ? void 0 : F.stylePresetId,
        stylePresetName: F == null ? void 0 : F.stylePresetName,
        durationMs: F == null ? void 0 : F.durationMs
      });
    } catch {
    }
  };
  Jt(e);
  try {
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    if (i.retrySave && c.pendingCandidate) {
      await x(c.pendingCandidate), zt(r, c.runToken);
      return;
    }
    const X = JSON.parse(JSON.stringify(o.draft)), J = JSON.parse(JSON.stringify($a(X.profileId))), V = N.imageConnections.find((b) => b.id === J.connectionId && b.type === J.backendType);
    if (!V) throw new Error("生图连接不存在或后端类型不匹配");
    const F = N.stylePresets.find((b) => b.id === (X.stylePresetId ?? J.defaultStylePresetId));
    if (!F) throw new Error("画风预设不存在");
    const re = JSON.parse(JSON.stringify(F)), Y = Hr(X, J, re, N.globalCharacters, Me.characters), te = jr(X.sizePreset, X.customWidth, X.customHeight), B = J.backendType === "nai" ? ((z = J.naiParams) == null ? void 0 : z.seed) ?? Md() : pc(), j = J.backendType === "nai" ? ((D = J.naiParams) == null ? void 0 : D.model) ?? "" : ((H = J.comfyParams) == null ? void 0 : H.workflowJson) ?? "";
    if (_ = {
      backendType: J.backendType,
      endpoint: V.endpoint,
      channel: V.type === "comfyui" ? V.channel : void 0,
      modelOrWorkflow: j,
      payload: null
    }, y = Zr({
      kind: "image",
      status: "running",
      chatId: a.chatId,
      messageId: e,
      swipeId: t,
      annotationIds: [n],
      imageDetail: _
    }), !f()) throw new DOMException("任务已失效", "AbortError");
    const C = await kc[J.backendType].enqueue((b) => {
      if (!f()) throw new DOMException("任务已失效", "AbortError");
      const E = {
        profile: J,
        connection: JSON.parse(JSON.stringify(V)),
        secret: ga(J.backendType === "nai" ? Hn(V.id) : Fn(V.id)),
        prompt: Y,
        dimensions: te,
        seed: B,
        signal: b,
        onPayloadReady: (se, me) => {
          _ = { ..._, payload: se, endpoint: me }, Ct(y, { imageDetail: _ });
        }
      };
      return J.backendType === "nai" ? Nd(E) : gc(E);
    }, { signal: s.signal, onPosition: (b) => {
      b >= 0 && yn(r, c.runToken, { phase: b === 0 ? "generating" : "queued", queuePosition: b || void 0 }) && Jt(e);
    } }).promise;
    if (_ = { ..._, endpoint: C.endpoint, payload: C.payloadSent, responseFormat: C.responseFormat }, Ct(y, { imageDetail: _ }), !f()) throw new DOMException("任务已失效", "AbortError");
    const k = await Br(C, { signal: s.signal });
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    await x({
      id: crypto.randomUUID(),
      path: k,
      createdAt: Date.now(),
      profileId: J.id,
      backendType: J.backendType,
      modelOrWorkflow: j,
      seed: C.seed,
      width: C.width,
      height: C.height,
      finalPromptSnapshot: Y,
      paramsSnapshot: yc(J, re, X, C, Date.now() - m)
    }), zt(r, c.runToken), Ct(y, { status: "success", durationMs: Date.now() - m, imageDetail: { ..._, savedPath: k } });
  } catch (X) {
    const J = !f(), { errorRaw: V, ...F } = Ui(X);
    y && Ct(y, {
      status: J ? "cancelled" : "error",
      durationMs: Date.now() - m,
      ...F,
      imageDetail: { ..._, errorRaw: V }
    }), J ? zt(r, c.runToken) : yn(r, c.runToken, { phase: "error", failedPhase: T, errorMessage: F.errorSummary });
  } finally {
    d == null || d(), (!Zn(a) || !ln(a, n)) && zt(r, c.runToken), Jt(e);
  }
}
async function Bh(e, t = {}) {
  var P, z, D, H, X, J, V, F;
  (P = t.signal) == null || P.throwIfAborted();
  const n = JSON.parse(JSON.stringify($a(t.profileId))), i = JSON.parse(JSON.stringify(e)), a = N.imageConnections.find((re) => re.id === n.connectionId && re.type === n.backendType);
  if (!a) throw new Error("生图连接不存在或后端类型不匹配");
  const o = JSON.parse(JSON.stringify(a)), r = ga(n.backendType === "nai" ? Hn(o.id) : Fn(o.id)), s = "A single anime girl portrait, upper body, looking at the viewer, clean simple background.", c = {
    profileId: n.id,
    stylePresetId: i.id,
    sizePreset: n.defaultSize,
    customWidth: n.defaultCustomWidth,
    customHeight: n.defaultCustomHeight,
    basePrompt: n.promptMode === "natural" ? s : "1girl, upper body, looking at viewer, simple background",
    ...n.promptMode === "hybrid" ? { nlPrompt: s } : {},
    characters: []
  }, f = Hr(c, n, i), d = jr(c.sizePreset, c.customWidth, c.customHeight), m = n.backendType === "nai" ? ((z = n.naiParams) == null ? void 0 : z.seed) ?? Md() : pc(), y = n.backendType === "nai" ? ((D = n.naiParams) == null ? void 0 : D.model) ?? "" : ((H = n.comfyParams) == null ? void 0 : H.workflowJson) ?? "";
  let _ = {
    backendType: n.backendType,
    endpoint: o.endpoint,
    channel: o.type === "comfyui" ? o.channel : void 0,
    modelOrWorkflow: y,
    payload: null
  };
  const T = Date.now(), x = Zr({ kind: "image", status: "running", imageDetail: _ });
  try {
    const re = await kc[n.backendType].enqueue((j) => {
      const U = {
        profile: n,
        connection: o,
        secret: r,
        prompt: f,
        dimensions: d,
        seed: m,
        signal: j,
        onPayloadReady: (C, k) => {
          _ = { ..._, payload: C, endpoint: k }, Ct(x, { imageDetail: _ });
        }
      };
      return n.backendType === "nai" ? Nd(U) : gc(U);
    }, { signal: t.signal }).promise;
    _ = { ..._, endpoint: re.endpoint, payload: re.payloadSent, responseFormat: re.responseFormat }, Ct(x, { imageDetail: _ }), (X = t.signal) == null || X.throwIfAborted();
    const Y = await Br(re, { signal: t.signal });
    if ((J = t.signal) == null || J.throwIfAborted(), !ht(Y)) throw new Error("图片上传返回了无效的服务端图片路径");
    const te = yc(n, i, c, re, Date.now() - T);
    let B = {
      id: crypto.randomUUID(),
      path: Y,
      createdAt: Date.now(),
      source: "style-preview",
      starred: !1,
      ...te,
      finalPromptSnapshot: f,
      paramsSnapshot: te
    };
    try {
      B = await ac(B);
    } catch {
    }
    return (V = t.signal) == null || V.throwIfAborted(), Ct(x, { status: "success", durationMs: Date.now() - T, imageDetail: { ..._, savedPath: Y } }), { path: Y, entry: B };
  } catch (re) {
    const { errorRaw: Y, ...te } = Ui(re);
    throw Ct(x, {
      status: (F = t.signal) != null && F.aborted ? "cancelled" : "error",
      durationMs: Date.now() - T,
      ...te,
      imageDetail: { ..._, errorRaw: Y }
    }), re;
  }
}
async function Jh(e, t, n, i) {
  var r;
  const a = ei(e, { swipeId: t }), o = a && ln(a, n);
  if (a && o) {
    const s = va(a, n);
    ((r = Ze.get(Gt(s))) == null ? void 0 : r.phase) === "prompting" && bi(s), Kp(s), await ti(a, () => {
      Object.assign(o.draft, i, i.characters === void 0 ? {} : { characters: i.characters.map((c) => ({ ...c })) });
      for (const c of ["negativeOverride", "stylePresetId", "nlPrompt", "customWidth", "customHeight"])
        Object.hasOwn(i, c) && i[c] === void 0 && delete o.draft[c];
    });
  }
}
function Ic(e, t, n) {
  bi({ chatId: gt(), messageId: e, swipeId: t, annotationId: n }), Jt(e);
}
async function Kh(e, t, n) {
  Ic(e, t, n);
  const i = ei(e, { swipeId: t });
  i && ln(i, n) && await ti(i, () => {
    zp(i.message, n, t);
  });
}
async function Wh(e, t, n, i) {
  const a = ei(e, { swipeId: t }), o = a && ln(a, n);
  a && o && await ti(a, () => Lp(o, i));
}
async function qh(e) {
  const t = ei(e.messageId);
  if (t) {
    for (const n of [...Ze.values()]) n.target.chatId === t.chatId && n.target.messageId === e.messageId && bi(n.target);
    await ti(t, () => {
      Np(t.message, e.swipeId);
    });
  }
}
function Gh(e) {
  return {
    onEnterAnnotation: (t, n) => Fp(t, n, {
      onConfirm: async (i) => {
        await Hh(i.messageId, i.selections, i);
      },
      onSelectExisting: (i) => {
        var a;
        return (a = e.onSelectExisting) == null ? void 0 : a.call(e, t, i);
      },
      onNotice: e.onNotice
    }),
    onAutoSelectMessage: async (t) => {
      await Cc(t, { source: "manual" });
    },
    onGenerateImage: Xr,
    onRerunPrompt: Fh,
    onCancelTask: Ic,
    onUpdateDraft: Jh,
    onDeleteAnnotation: Kh,
    onSelectCandidate: Wh,
    onOpenLightbox: e.onOpenLightbox
  };
}
const ra = /* @__PURE__ */ new Set();
let Ut, Mi, Ni;
function il() {
  Ni === void 0 && (Ni = requestAnimationFrame(() => {
    if (Ni = void 0, Mi) for (const e of ra) e(Mi);
  }));
}
function Yh(e) {
  const t = document.querySelector("#chat");
  if (!t) throw new Error("酒馆 #chat 尚未挂载");
  return Mi && Mi !== t && (Ut == null || Ut.disconnect(), Ut = void 0), Mi = t, ra.add(e), Ut || (Ut = new MutationObserver((n) => {
    n.some((a) => {
      const o = a.target instanceof Element ? a.target : a.target.parentElement;
      return !(o != null && o.closest("[data-inkframe-host], #inkframe-app-host"));
    }) && il();
  }), Ut.observe(t, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ["mesid", "swipeid"] })), il(), () => {
    ra.delete(e), ra.size || Zh();
  };
}
function Zh() {
  Ut == null || Ut.disconnect(), Ut = void 0, Mi = void 0, Ni !== void 0 && cancelAnimationFrame(Ni), Ni = void 0, ra.clear();
}
function Xh(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const { messageId: t, swipeId: n, newSwipeId: i } = e, a = (o) => typeof o == "number" && Number.isSafeInteger(o) && o >= 0;
  return a(t) && a(n) && a(i) ? { messageId: t, swipeId: n, newSwipeId: i } : void 0;
}
function $c(e, t, n = Ot()) {
  var o, r;
  const i = n.eventSource;
  if (!i) throw new Error("酒馆事件总线尚未就绪");
  const a = ((o = n.event_types) == null ? void 0 : o[e]) ?? ((r = n.eventTypes) == null ? void 0 : r[e]) ?? e;
  if (!i.off && !i.removeListener) throw new Error("酒馆事件总线缺少取消订阅接口");
  return i.on(a, t), () => {
    i.off ? i.off(a, t) : i.removeListener(a, t);
  };
}
function Qh(e, t = Ot()) {
  const n = [];
  try {
    for (const [i, a] of Object.entries(e)) n.push($c(i, a, t));
  } catch (i) {
    for (const a of n) a();
    throw i;
  }
  return () => {
    for (const i of n.splice(0)) i();
  };
}
function ev() {
  let e = !1, t = !1;
  const n = /* @__PURE__ */ new Set();
  return {
    start(i = {}) {
      e = !i.quiet && !i.dryRun && !["quiet", "dry-run", "impersonate"].includes(i.type ?? ""), t = !1;
    },
    stop() {
      t = !0, e = !1;
    },
    complete(i, a = {}) {
      return !e || t || a.isUser || a.isSystem || a.alreadyPlanned || n.has(i) ? (e = !1, !1) : (e = !1, n.add(i), !0);
    },
    reset() {
      e = !1, t = !1, n.clear();
    }
  };
}
const tv = {
  key: 0,
  class: "ink-ann-bar",
  role: "region",
  "aria-label": "句子标注待确认栏"
}, nv = { class: "ink-ann-bar-top" }, iv = { class: "ink-ann-bar-status" }, av = { class: "ink-ann-bar-badge" }, ov = {
  key: 0,
  class: "ink-ann-bar-hint"
}, rv = {
  key: 0,
  class: "ink-ann-bar-anchor-tip",
  role: "status",
  "aria-live": "polite"
}, sv = {
  key: 0,
  class: "ink-ann-bar-chips",
  role: "list"
}, lv = { class: "ink-ann-chip-idx" }, dv = ["title"], cv = ["data-ink-remove-id", "aria-label", "onClick"], uv = { class: "ink-ann-bar-actions" }, fv = { class: "ink-ann-bar-secondary" }, pv = /* @__PURE__ */ Ve({
  __name: "AnnotationBar",
  props: {
    session: {}
  },
  emits: ["remove", "clear", "confirm", "cancel", "clearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = le(() => n.session.selections.length), o = le(() => a.value > 0), r = le(() => n.session.rangeAnchorToken !== null), s = le(
      () => n.session.inputMode === "mobile" ? "轻点句子快选，或长按选择起止范围" : "按住左键拖过句子即可涂亮加入队列"
    );
    return (c, f) => e.session.active ? (w(), $("div", tv, [
      l("div", nv, [
        l("div", iv, [
          l("span", av, [
            v(p(ee), {
              name: "highlighter",
              size: 13
            }),
            l("span", null, "已选 " + O(a.value) + " 处", 1)
          ]),
          !o.value && !r.value ? (w(), $("span", ov, O(s.value), 1)) : q("", !0)
        ]),
        r.value ? (w(), $("div", rv, [
          f[4] || (f[4] = l("span", null, "已选起点，请轻点结束位置", -1)),
          l("button", {
            type: "button",
            class: "ink-ann-bar-anchor-clear",
            "data-ink-action": "clear-range-anchor",
            onClick: f[0] || (f[0] = (d) => i("clearRangeAnchor"))
          }, " 取消起点 ")
        ])) : q("", !0)
      ]),
      o.value ? (w(), $("div", sv, [
        (w(!0), $(ke, null, Ee(e.session.selections, (d, m) => (w(), $("div", {
          key: d.id,
          class: "ink-ann-chip",
          role: "listitem"
        }, [
          l("span", lv, O(m + 1), 1),
          l("span", {
            class: "ink-ann-chip-text",
            title: d.anchor.exact
          }, O(d.preview || d.anchor.exact), 9, dv),
          l("button", {
            type: "button",
            class: "ink-ann-chip-remove",
            "data-ink-remove-id": d.id,
            "aria-label": `移除第 ${m + 1} 处选句`,
            title: "移除此句",
            onClick: (y) => i("remove", d.id)
          }, [
            v(p(ee), {
              name: "close",
              size: 12
            })
          ], 8, cv)
        ]))), 128))
      ])) : q("", !0),
      l("div", uv, [
        l("div", fv, [
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: !o.value,
            "data-ink-action": "clear",
            onClick: f[1] || (f[1] = (d) => i("clear"))
          }, {
            default: Q(() => [...f[5] || (f[5] = [
              ye(" 清空 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "cancel",
            onClick: f[2] || (f[2] = (d) => i("cancel"))
          }, {
            default: Q(() => [...f[6] || (f[6] = [
              ye(" 取消 ", -1)
            ])]),
            _: 1
          })
        ]),
        v(p(ae), {
          variant: "primary",
          size: "sm",
          class: fe(["ink-ann-bar-cta", { "ink-ann-bar-cta--ready": o.value }]),
          disabled: !o.value,
          "data-ink-action": "confirm",
          onClick: f[3] || (f[3] = (d) => i("confirm"))
        }, {
          default: Q(() => [
            v(p(ee), {
              name: "sparkles",
              size: 14
            }),
            l("span", null, "生成提示词 (" + O(a.value) + ")", 1)
          ]),
          _: 1
        }, 8, ["class", "disabled"])
      ])
    ])) : q("", !0);
  }
}), mv = ".ink-app-settings-modal .ink-modal{height:min(84vh,780px)}.ink-app-settings-modal .ink-modal-header{padding:16px 24px 14px}.ink-app-settings-modal .ink-modal-body{padding:0;overflow:hidden;display:flex;flex-direction:column}.ink-settings-brand{display:flex;align-items:center;gap:12px;min-width:0}.ink-settings-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);flex-shrink:0}.ink-settings-brand-text{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-brand-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;letter-spacing:.01em;color:var(--ink-text-primary);line-height:1.25}.ink-settings-brand-sub{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.3}.ink-settings-shell{display:flex;flex:1;min-height:0;overflow:hidden}.ink-settings-nav{display:flex;flex-direction:column;justify-content:space-between;width:212px;flex-shrink:0;padding:16px 12px;border-right:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow-y:auto}.ink-settings-nav-summary{margin-top:20px;padding:12px 10px 4px;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:8px}.ink-settings-nav-meta{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-nav-meta-label{font-size:11px;letter-spacing:.04em;color:var(--ink-text-muted)}.ink-settings-nav-meta-value{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-settings-content{flex:1;min-width:0;min-height:0;overflow-y:auto;padding:24px 28px 32px;background:var(--ink-bg-base)}.ink-page{display:flex;flex-direction:column;gap:24px}.ink-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid var(--ink-border)}.ink-page-heading{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-page-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;color:var(--ink-text-primary);line-height:1.3}.ink-page-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-page-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-section{display:flex;flex-direction:column;gap:14px;padding-top:20px;border-top:1px solid var(--ink-border)}.ink-section:first-of-type,.ink-section--flush{padding-top:0;border-top:none}.ink-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-section-heading{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-section-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35;display:inline-flex;align-items:center;gap:8px}.ink-section-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-list-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 12px;border-bottom:1px solid var(--ink-border-subtle);transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-list-row:last-child{border-bottom:none}.ink-list-row:hover{background:var(--ink-bg-elevated)}.ink-list-row--editing{background:var(--ink-accent-soft)}.ink-list-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-list-title-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-list-title{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-list-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-list-mono{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted);word-break:break-all}.ink-list-actions{display:flex;align-items:center;gap:4px;flex-shrink:0;flex-wrap:wrap}.ink-editor{display:flex;flex-direction:column;gap:16px;padding:18px 20px;border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--ink-border)}.ink-editor-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary)}.ink-editor-grid{display:grid;gap:14px}.ink-editor-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-editor-grid--3{grid-template-columns:repeat(3,minmax(0,1fr))}.ink-editor-subblock{display:flex;flex-direction:column;gap:12px;padding-top:14px;border-top:1px solid var(--ink-border)}.ink-editor-subhead{display:flex;flex-direction:column;gap:3px}.ink-editor-subtitle{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);display:inline-flex;align-items:center;gap:8px}.ink-editor-subdesc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-editor-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--ink-border);flex-wrap:wrap}.ink-inline-row{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.ink-inline-grow{flex:1;min-width:180px}.ink-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);font-size:11px;font-weight:500;line-height:1.5;white-space:nowrap;border:1px solid transparent}.ink-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-badge--success{background:var(--ink-success-soft);border-color:var(--ink-success-border);color:var(--ink-success)}.ink-badge--warning{background:var(--ink-warning-soft);border-color:var(--ink-warning-border);color:var(--ink-warning)}.ink-badge--danger{background:var(--ink-danger-soft);border-color:var(--ink-danger-border);color:var(--ink-danger)}.ink-badge--info{background:var(--ink-info-soft);border-color:var(--ink-info-border);color:var(--ink-info)}.ink-badge--muted{background:var(--ink-bg-subtle);border-color:var(--ink-border);color:var(--ink-text-secondary)}.ink-badge--mono{font-family:var(--ink-font-mono)}.ink-segmented{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:var(--ink-radius-md);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);flex-wrap:wrap}.ink-segmented-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;padding:5px 12px;border:1px solid transparent;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-segmented-btn:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-segmented-btn--active{background:var(--ink-bg-base);color:var(--ink-accent);border-color:var(--ink-accent-border)}.ink-segmented-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-callout{display:flex;align-items:flex-start;gap:10px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:2.5px solid var(--ink-border-strong);background:var(--ink-bg-subtle);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-callout-icon{margin-top:2px;flex-shrink:0}.ink-callout-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-callout-title{font-weight:600;color:var(--ink-text-primary)}.ink-callout--info{border-left-color:var(--ink-info);background:var(--ink-info-soft)}.ink-callout--info .ink-callout-icon{color:var(--ink-info)}.ink-callout--accent{border-left-color:var(--ink-accent);background:var(--ink-accent-soft)}.ink-callout--accent .ink-callout-icon{color:var(--ink-accent)}.ink-callout--warning{border-left-color:var(--ink-warning);background:var(--ink-warning-soft)}.ink-callout--warning .ink-callout-icon{color:var(--ink-warning)}.ink-callout--danger{border-left-color:var(--ink-danger);background:var(--ink-danger-soft);color:var(--ink-text-primary)}.ink-callout--danger .ink-callout-icon,.ink-callout--danger .ink-callout-title{color:var(--ink-danger)}.ink-endpoint-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);flex-wrap:wrap}.ink-endpoint-preview-label{color:var(--ink-text-muted);flex-shrink:0}.ink-endpoint-preview-url{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-accent);word-break:break-all}.ink-endpoint-preview-err{color:var(--ink-danger)}.ink-placeholder-strip{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.ink-placeholder-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:var(--ink-radius-pill);font-family:var(--ink-font-mono);font-size:11px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted)}.ink-placeholder-chip--found{border-color:var(--ink-success-border);background:var(--ink-success-soft);color:var(--ink-success)}.ink-placeholder-chip--required-missing{border-color:var(--ink-warning-border);background:var(--ink-warning-soft);color:var(--ink-warning)}.ink-collapse{border-top:1px solid var(--ink-border);padding-top:12px}.ink-collapse-trigger{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);color:var(--ink-text-primary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-collapse-trigger:hover{background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-collapse-trigger:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-collapse-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease);color:var(--ink-text-muted)}.ink-collapse-chevron--open{transform:rotate(180deg);color:var(--ink-accent)}.ink-collapse-body{margin-top:10px;display:flex;flex-direction:column;gap:10px}.ink-code-block{margin:0;padding:11px 13px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:280px;overflow-y:auto}.ink-think-block{display:flex;flex-direction:column;gap:6px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:3px solid var(--ink-accent);background:var(--ink-accent-soft)}.ink-think-label{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--ink-accent)}.ink-think-text{margin:0;font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:220px;overflow-y:auto}.ink-filter-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-filter-pill{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:5px 12px;border-radius:var(--ink-radius-pill);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-filter-pill:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-filter-pill--active{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-filter-count{font-family:var(--ink-font-mono);font-size:11px;opacity:.85}.ink-log-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-log-item{border-bottom:1px solid var(--ink-border-subtle)}.ink-log-item:last-child{border-bottom:none}.ink-log-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px 10px;border:none;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-log-summary:hover{background:var(--ink-bg-elevated)}.ink-log-summary-main{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}.ink-log-summary-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.ink-log-time{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted)}.ink-log-error-line{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.4;word-break:break-word}.ink-log-summary-right{display:flex;align-items:center;gap:6px;flex-shrink:0}.ink-log-detail{padding:14px 16px 18px;background:var(--ink-bg-elevated);border-top:1px solid var(--ink-border-subtle);display:flex;flex-direction:column;gap:12px}.ink-kv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ink-kv-item{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-kv-label{font-size:11px;color:var(--ink-text-muted)}.ink-kv-value{font-family:var(--ink-font-mono);font-size:12px;color:var(--ink-text-primary);word-break:break-all}.ink-detail-block{display:flex;flex-direction:column;gap:5px}.ink-detail-label{font-size:11.5px;font-weight:600;color:var(--ink-text-secondary)}.ink-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--ink-border-subtle);flex-wrap:wrap}.ink-setting-row:last-child{border-bottom:none}.ink-setting-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-setting-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary)}.ink-setting-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-range-wrap{display:flex;align-items:center;gap:12px;min-width:200px}.ink-range{flex:1;accent-color:var(--ink-accent);cursor:pointer}.ink-range-value{min-width:44px;text-align:right;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-sr-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}.ink-style-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(216px,1fr));gap:14px}.ink-style-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-style-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-style-card--editing{border-color:var(--ink-accent-border);box-shadow:0 0 0 1px var(--ink-accent-border)}.ink-style-cover{position:relative;width:100%;aspect-ratio:4 / 3;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-style-cover:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-style-cover-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-style-card:hover .ink-style-cover-img{transform:scale(1.025)}.ink-style-cover-placeholder{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);background:radial-gradient(circle at 26% 24%,var(--ink-accent-soft) 0%,transparent 62%),linear-gradient(145deg,var(--ink-bg-subtle) 0%,var(--ink-bg-elevated) 100%)}.ink-style-cover-placeholder .ink-icon{color:var(--ink-accent);opacity:.72}.ink-style-builtin-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#10111694;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500;line-height:1.4}.ink-style-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px 9px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-style-card-name{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-style-card-actions{display:inline-flex;align-items:center;gap:2px;flex-shrink:0}.ink-char-avatar{width:40px;height:40px;border-radius:10px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}.ink-char-avatar img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-field{display:flex;flex-direction:column;gap:8px}.ink-media-editor-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.ink-media-thumb{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);overflow:hidden;flex-shrink:0}.ink-media-thumb--cover{width:120px;height:90px}.ink-media-thumb--avatar{width:64px;height:64px;border-radius:var(--ink-radius-md)}.ink-media-thumb img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-thumb-empty{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--ink-text-muted);font-size:11px;background:radial-gradient(circle at 30% 30%,var(--ink-accent-soft) 0%,transparent 65%),var(--ink-bg-subtle)}.ink-media-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:180px}.ink-history-picker{padding:10px;border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-history-picker-empty{padding:14px 8px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-history-picker-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;max-height:196px;overflow-y:auto}.ink-history-picker-item{position:relative;aspect-ratio:1 / 1;padding:0;border:1.5px solid var(--ink-border);border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-history-picker-item:hover{border-color:var(--ink-accent);transform:scale(1.03)}.ink-history-picker-item--selected{border-color:var(--ink-accent);box-shadow:0 0 0 1px var(--ink-accent)}.ink-history-picker-item img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-gallery-toolbar{display:flex;flex-direction:column;gap:10px}.ink-gallery-toolbar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-gallery-search{flex:1;min-width:200px;max-width:320px}.ink-gallery-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ink-gallery-loading{display:flex;align-items:center;justify-content:center;gap:10px;padding:40px 16px;color:var(--ink-text-secondary);font-size:var(--ink-text-sm)}.ink-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}.ink-gallery-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-gallery-media{position:relative;width:100%;aspect-ratio:3 / 4;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-gallery-media:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-gallery-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-gallery-card:hover .ink-gallery-img{transform:scale(1.03)}.ink-gallery-broken{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);text-align:center;background:var(--ink-bg-subtle)}.ink-gallery-source-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#1011168f;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500}.ink-gallery-star-btn{position:absolute;top:7px;right:7px;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#10111685;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#f2eee8d9;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-star-btn:hover{background:#101116c7;color:#e6b86a;transform:scale(1.06)}.ink-gallery-star-btn--active{background:#d4a3593d;border-color:#d4a35999;color:#e6b86a}.ink-gallery-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-top:1px solid var(--ink-border-subtle)}.ink-gallery-title{font-size:11.5px;font-weight:500;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-gallery-time{font-family:var(--ink-font-mono);font-size:10.5px;color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-app-ann-bar-dock{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) - 50);display:flex;align-items:flex-end;justify-content:center;padding:0 14px calc(14px + var(--ink-safe-bottom));pointer-events:none;box-sizing:border-box}.ink-app-ann-bar-dock>*{pointer-events:auto;width:min(640px,100%)}@media(max-width:768px){.ink-app-settings-modal .ink-modal{height:90vh;height:90dvh;max-height:90dvh}.ink-app-settings-modal .ink-modal-header{padding:12px 16px}.ink-settings-shell{flex-direction:column}.ink-settings-nav{position:sticky;top:0;z-index:10;width:100%;padding:4px 10px 0;border-right:none;border-bottom:1px solid var(--ink-border);overflow-x:auto;overflow-y:hidden}.ink-settings-nav .ink-tabs{flex-direction:row;align-items:center;border-bottom:none}.ink-settings-nav .ink-tab{min-height:var(--ink-touch-min);padding:10px 13px}.ink-settings-nav-summary{display:none}.ink-settings-content{padding:16px 16px calc(24px + var(--ink-safe-bottom))}.ink-editor{padding:14px}.ink-editor-grid--2,.ink-editor-grid--3{grid-template-columns:1fr}.ink-list-row{flex-direction:column;align-items:stretch}.ink-list-actions{justify-content:flex-end}.ink-segmented-btn,.ink-filter-pill,.ink-collapse-trigger,.ink-log-summary{min-height:var(--ink-touch-min)}.ink-style-grid{grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:10px}.ink-gallery-search{max-width:none;width:100%}.ink-gallery-filters{grid-template-columns:1fr}.ink-gallery-grid{grid-template-columns:repeat(auto-fill,minmax(144px,1fr));gap:10px}}", gv = [
  { id: "connections", label: "API 连接", icon: "link" },
  { id: "profiles", label: "模型方案", icon: "layers" },
  { id: "presets", label: "预设库", icon: "palette" },
  { id: "characters", label: "角色卡", icon: "user" },
  { id: "gallery", label: "历史画廊", icon: "image" },
  { id: "debug", label: "调试日志", icon: "terminal" },
  { id: "settings", label: "通用设置", icon: "settings" }
], Mt = /* @__PURE__ */ st({
  open: !1,
  activeTab: "connections"
});
function Pc(e) {
  Mt.open = !0;
}
function Io() {
  Mt.open = !1;
}
function al(e) {
  if (Mt.open) {
    Io();
    return;
  }
  Pc();
}
function Pe(e) {
  var t, n;
  try {
    _a(N);
  } catch (i) {
    return (t = e == null ? void 0 : e.error) == null || t.call(e, i instanceof Error ? i.message : String(i)), !1;
  }
  try {
    return jd(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") ? !0 : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
async function ba(e) {
  var t, n;
  try {
    return await sm(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") || a.includes("当前没有可保存的聊天元数据") ? ((t = e == null ? void 0 : e.warning) == null || t.call(e, "当前未连接到聊天会话，本聊天覆盖仅暂存于内存"), !1) : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
function wt(e) {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? `${e}-${crypto.randomUUID().slice(0, 8)}` : `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
async function qn(e) {
  var t;
  try {
    if (typeof navigator < "u" && ((t = navigator.clipboard) != null && t.writeText))
      return await navigator.clipboard.writeText(e), !0;
    if (typeof document < "u") {
      const n = document.createElement("textarea");
      n.value = e, n.style.position = "fixed", n.style.opacity = "0", document.body.appendChild(n), n.select();
      const i = document.execCommand("copy");
      return n.remove(), i;
    }
    return !1;
  } catch {
    return !1;
  }
}
function kr(e, t) {
  if (typeof document > "u" || typeof Blob > "u" || typeof URL > "u")
    return !1;
  try {
    const n = new Blob([t], { type: "application/json;charset=utf-8" }), i = URL.createObjectURL(n), a = document.createElement("a");
    return a.href = i, a.download = e, a.rel = "noopener", document.body.appendChild(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e3), !0;
  } catch {
    return !1;
  }
}
function kv(e) {
  const t = e.type.toLowerCase();
  if (t === "image/png") return "png";
  if (t === "image/jpeg" || t === "image/jpg") return "jpg";
  if (t === "image/webp") return "webp";
  const n = e.name.toLowerCase();
  return n.endsWith(".png") ? "png" : n.endsWith(".jpg") || n.endsWith(".jpeg") ? "jpg" : n.endsWith(".webp") ? "webp" : null;
}
async function Tc(e) {
  const t = kv(e);
  if (!t)
    throw new Error("仅支持 PNG、JPG、WebP 图片");
  const n = await e.arrayBuffer(), i = new Uint8Array(n);
  if (i.length === 0)
    throw new Error("图片文件为空");
  return Br({ bytes: i, extension: t });
}
const hv = ["data-ink-lightbox-mode"], vv = { class: "ink-lightbox-topbar" }, bv = { class: "ink-lightbox-title-wrap" }, yv = {
  class: "ink-lightbox-counter",
  "data-ink-lightbox-counter": ""
}, xv = ["title"], wv = { class: "ink-lightbox-top-actions" }, _v = ["title", "aria-label"], Sv = ["aria-expanded"], Cv = { class: "ink-lightbox-main" }, Iv = ["src", "alt"], $v = {
  key: 2,
  class: "ink-lightbox-broken",
  "data-ink-lightbox-broken": ""
}, Pv = {
  key: 0,
  class: "ink-lightbox-drawer",
  "aria-label": "生成参数与提示词",
  "data-ink-lightbox-drawer": ""
}, Tv = { class: "ink-lightbox-drawer-head" }, Ev = { class: "ink-lightbox-drawer-body" }, Av = { class: "ink-lightbox-meta-grid" }, Mv = { class: "ink-lightbox-meta-cell" }, Nv = { class: "ink-lightbox-meta-value" }, zv = { class: "ink-lightbox-meta-cell" }, Ov = ["title"], Lv = { class: "ink-lightbox-meta-cell" }, Rv = ["title"], Dv = { class: "ink-lightbox-meta-cell" }, Vv = ["title"], Uv = { class: "ink-lightbox-meta-cell" }, jv = { class: "ink-lightbox-meta-value" }, Hv = { class: "ink-lightbox-meta-cell" }, Fv = { class: "ink-lightbox-seed-row" }, Bv = { class: "ink-lightbox-meta-value" }, Jv = {
  key: 0,
  class: "ink-lightbox-meta-cell"
}, Kv = { class: "ink-lightbox-meta-value" }, Wv = {
  key: 1,
  class: "ink-lightbox-meta-cell"
}, qv = { class: "ink-lightbox-meta-value" }, Gv = {
  key: 0,
  class: "ink-lightbox-params-section",
  "data-ink-nai-params-snapshot": ""
}, Yv = { class: "ink-lightbox-param-chips" }, Zv = { class: "ink-param-chip" }, Xv = { class: "ink-param-chip-v" }, Qv = { class: "ink-param-chip" }, eb = { class: "ink-param-chip-v" }, tb = { class: "ink-param-chip" }, nb = { class: "ink-param-chip-v" }, ib = { class: "ink-param-chip" }, ab = { class: "ink-param-chip-v" }, ob = { class: "ink-param-chip" }, rb = { class: "ink-param-chip-v" }, sb = { class: "ink-param-chip" }, lb = { class: "ink-param-chip-v" }, db = { class: "ink-param-chip" }, cb = { class: "ink-param-chip-v" }, ub = {
  key: 1,
  class: "ink-card-preview-box ink-lightbox-workflow-box",
  "data-ink-workflow-section": ""
}, fb = { class: "ink-lightbox-workflow-head" }, pb = ["aria-expanded"], mb = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-workflow-body": ""
}, gb = { class: "ink-card-preview-code ink-lightbox-workflow-code" }, kb = { class: "ink-lightbox-bind-section" }, hb = { class: "ink-lightbox-bind-bar" }, vb = {
  key: 0,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "style"
}, bb = { class: "ink-lightbox-bind-panel-actions" }, yb = {
  key: 1,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "char"
}, xb = { class: "ink-lightbox-bind-panel-actions" }, wb = {
  key: 2,
  class: "ink-lightbox-quote-block"
}, _b = { class: "ink-lightbox-quote-body" }, Sb = { class: "ink-card-preview-section" }, Cb = { class: "ink-card-preview-code" }, Ib = {
  key: 3,
  class: "ink-card-preview-section"
}, $b = { class: "ink-card-preview-code" }, Pb = { class: "ink-card-preview-section" }, Tb = { class: "ink-card-preview-code" }, Eb = {
  key: 4,
  class: "ink-card-preview-section"
}, Ab = { class: "ink-card-preview-label" }, Mb = { class: "ink-lightbox-drawer-foot" }, Nb = /* @__PURE__ */ Ve({
  __name: "Lightbox",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = /* @__PURE__ */ pe(!1), a = /* @__PURE__ */ pe(!1), o = /* @__PURE__ */ pe(!1), r = /* @__PURE__ */ pe(null), s = /* @__PURE__ */ pe(null), c = /* @__PURE__ */ pe(""), f = /* @__PURE__ */ pe(""), d = le(() => de.mode === "history"), m = le(
      () => d.value ? lc() : []
    ), y = le(
      () => {
        var g;
        return d.value ? m.value.length : ((g = de.annotation) == null ? void 0 : g.candidates.length) ?? 0;
      }
    ), _ = le(() => {
      var h;
      if (y.value === 0) return -1;
      if (d.value) {
        const K = m.value.findIndex(
          (Z) => Z.id === de.historyEntryId
        );
        return K >= 0 ? K : 0;
      }
      const u = (((h = de.annotation) == null ? void 0 : h.candidates) ?? []).findIndex((K) => K.id === de.candidateId);
      return u >= 0 ? u : 0;
    }), T = le(() => !d.value || _.value < 0 ? null : m.value[_.value] ?? null), x = le(() => {
      var A, S, I, oe;
      if (_.value < 0) return null;
      if (d.value) {
        const W = T.value;
        if (!W) return null;
        const G = W.paramsSnapshot, ce = (G == null ? void 0 : G.profileName) || W.profileName || ((A = N.profiles.find((_e) => _e.id === W.profileId)) == null ? void 0 : A.name) || "未记录", he = (G == null ? void 0 : G.stylePresetId) ?? W.stylePresetId, ve = (G == null ? void 0 : G.stylePresetName) || W.stylePresetName || (he ? (S = N.stylePresets.find((_e) => _e.id === he)) == null ? void 0 : S.name : "") || "未记录";
        return {
          id: W.id,
          path: W.path,
          createdAt: W.createdAt,
          quote: W.quote ?? "",
          backendType: (G == null ? void 0 : G.backendType) ?? W.backendType,
          profileId: (G == null ? void 0 : G.profileId) ?? W.profileId,
          profileName: ce,
          stylePresetId: he,
          stylePresetName: ve,
          modelOrWorkflow: (G == null ? void 0 : G.modelOrWorkflow) ?? W.modelOrWorkflow,
          seed: (G == null ? void 0 : G.seed) ?? W.seed,
          width: (G == null ? void 0 : G.width) ?? W.width,
          height: (G == null ? void 0 : G.height) ?? W.height,
          durationMs: (G == null ? void 0 : G.durationMs) ?? W.durationMs,
          finalPromptSnapshot: W.finalPromptSnapshot,
          paramsSnapshot: G,
          historyEntry: W
        };
      }
      const g = de.annotation, u = g == null ? void 0 : g.candidates[_.value];
      if (!g || !u) return null;
      const h = u.paramsSnapshot, K = (h == null ? void 0 : h.profileId) ?? u.profileId, Z = (h == null ? void 0 : h.profileName) || ((I = N.profiles.find((W) => W.id === K)) == null ? void 0 : I.name) || K || "未记录", ne = h == null ? void 0 : h.stylePresetId, ie = (h == null ? void 0 : h.stylePresetName) || (ne ? (oe = N.stylePresets.find((W) => W.id === ne)) == null ? void 0 : oe.name : "") || "未记录";
      return {
        id: u.id,
        path: u.path,
        createdAt: u.createdAt,
        quote: g.anchor.exact,
        backendType: (h == null ? void 0 : h.backendType) ?? u.backendType,
        profileId: K,
        profileName: Z,
        stylePresetId: ne,
        stylePresetName: ie,
        modelOrWorkflow: (h == null ? void 0 : h.modelOrWorkflow) ?? u.modelOrWorkflow,
        seed: (h == null ? void 0 : h.seed) ?? u.seed,
        width: (h == null ? void 0 : h.width) ?? u.width,
        height: (h == null ? void 0 : h.height) ?? u.height,
        durationMs: h == null ? void 0 : h.durationMs,
        finalPromptSnapshot: u.finalPromptSnapshot,
        paramsSnapshot: h
      };
    }), P = le(() => y.value > 1), z = le(() => {
      const g = x.value;
      if (!g || g.backendType !== "comfyui") return null;
      const u = (g.modelOrWorkflow || "").trim();
      if (!u) return null;
      try {
        const h = JSON.parse(u);
        if (h && typeof h == "object" && !Array.isArray(h)) {
          const K = Object.keys(h).length;
          return {
            raw: u,
            formatted: JSON.stringify(h, null, 2),
            summary: K > 0 ? `ComfyUI 工作流（${K} 节点）` : "ComfyUI 工作流"
          };
        }
        return {
          raw: u,
          formatted: JSON.stringify(h, null, 2),
          summary: "ComfyUI 工作流"
        };
      } catch {
        return {
          raw: u,
          formatted: u,
          summary: u.length > 64 ? "ComfyUI 工作流" : u
        };
      }
    }), D = le(() => {
      var u;
      const g = x.value;
      return g ? g.backendType === "comfyui" ? ((u = z.value) == null ? void 0 : u.summary) ?? "ComfyUI 工作流" : (g.modelOrWorkflow || "").trim() || "未记录" : "未记录";
    }), H = le(() => {
      const g = x.value;
      return !g || !g.width || !g.height ? "未记录" : `${g.width} × ${g.height}`;
    }), X = le(() => {
      var u;
      const g = (u = x.value) == null ? void 0 : u.seed;
      return g !== void 0 ? String(g) : "未记录";
    }), J = le(() => {
      var u;
      const g = (u = x.value) == null ? void 0 : u.durationMs;
      return g === void 0 || !Number.isFinite(g) ? "" : g >= 1e3 ? `${(g / 1e3).toFixed(1)}s` : `${Math.round(g)}ms`;
    }), V = le(() => {
      var K;
      const g = (K = x.value) == null ? void 0 : K.createdAt;
      if (!g) return "";
      const u = new Date(g);
      if (Number.isNaN(u.getTime())) return "";
      const h = (Z) => String(Z).padStart(2, "0");
      return `${u.getFullYear()}-${h(u.getMonth() + 1)}-${h(u.getDate())} ${h(u.getHours())}:${h(u.getMinutes())}`;
    }), F = le(() => {
      var g, u;
      return ((u = (g = x.value) == null ? void 0 : g.paramsSnapshot) == null ? void 0 : u.naiParams) ?? null;
    }), re = le(() => {
      if (vi.value) return vi.value;
      const g = at();
      return g ? gt(g) : "";
    }), Y = le(() => {
      const g = T.value;
      if (!g || g.messageId === void 0 || !g.chatId) return !1;
      const u = re.value;
      return !!(u && u === g.chatId);
    }), te = le(
      () => N.stylePresets.map((g) => ({
        value: g.id,
        label: g.name,
        thumbnail: g.coverImage
      }))
    ), B = le(() => [
      ...N.globalCharacters.map((g) => ({
        value: `global:${g.id}`,
        label: `@${g.name}`,
        thumbnail: g.avatarImage,
        group: "全局角色"
      })),
      ...Me.characters.map((g) => ({
        value: `chat:${g.id}`,
        label: `@${g.name}`,
        thumbnail: g.avatarImage,
        group: "当前聊天"
      }))
    ]);
    function j() {
      return typeof window > "u" || typeof window.matchMedia != "function" ? !0 : !window.matchMedia("(max-width: 767px)").matches;
    }
    function U(g) {
      const u = [];
      if (g.positive && u.push(`[Positive]
${g.positive}`), g.nl && u.push(`[NL]
${g.nl}`), g.negative && u.push(`[Negative]
${g.negative}`), g.charCaptions && g.charCaptions.length > 0) {
        const h = g.charCaptions.map((K, Z) => {
          const ne = K.negative ? `
  - ${K.negative}` : "";
          return `#${Z + 1} + ${K.positive}${ne}`;
        });
        u.push(`[CharCaptions]
${h.join(`
`)}`);
      }
      return u.join(`

`);
    }
    async function C() {
      const g = x.value;
      if (!g) return;
      const u = U(g.finalPromptSnapshot);
      if (!u) {
        t.warning("没有可复制的提示词");
        return;
      }
      await qn(u) ? t.success("已复制提示词") : t.error("复制失败");
    }
    async function k() {
      var h;
      const g = (h = x.value) == null ? void 0 : h.seed;
      if (g === void 0) return;
      await qn(String(g)) ? t.success(`已复制 Seed：${g}`) : t.error("复制失败");
    }
    async function b() {
      const g = z.value;
      if (!g) return;
      await qn(g.formatted) ? t.success("已复制工作流") : t.error("复制失败");
    }
    function E() {
      const g = x.value;
      if (!g || typeof document > "u") return;
      const u = document.createElement("a");
      u.href = g.path, u.download = g.path.split("/").pop() || `inkframe-${g.id}.png`, u.rel = "noopener", document.body.appendChild(u), u.click(), u.remove();
    }
    function se() {
      var u;
      if (s.value === "style") {
        s.value = null;
        return;
      }
      if (N.stylePresets.length === 0) {
        t.warning("请先创建画风预设");
        return;
      }
      const g = (u = x.value) == null ? void 0 : u.stylePresetId;
      c.value = (g && N.stylePresets.some((h) => h.id === g) ? g : null) ?? N.stylePresets[0].id, s.value = "style";
    }
    function me() {
      const g = x.value;
      if (!g) return;
      if (!ht(g.path)) {
        t.error("当前图片路径无效，无法设为封面");
        return;
      }
      const u = N.stylePresets.find((K) => K.id === c.value);
      if (!u) {
        t.warning("请选择目标画风预设");
        return;
      }
      const h = u.coverImage;
      if (u.coverImage = g.path, !Pe(t)) {
        u.coverImage = h;
        return;
      }
      s.value = null, t.success(`已设为「${u.name}」封面`);
    }
    function L() {
      if (s.value === "char") {
        s.value = null;
        return;
      }
      B.value.length !== 0 && (f.value = B.value[0].value, s.value = "char");
    }
    async function M() {
      const g = x.value;
      if (!g) return;
      if (!ht(g.path)) {
        t.error("当前图片路径无效，无法设为头像");
        return;
      }
      const u = f.value.indexOf(":"), h = u >= 0 ? f.value.slice(0, u) : "global", K = u >= 0 ? f.value.slice(u + 1) : f.value, ne = (h === "chat" ? Me.characters : N.globalCharacters).find((A) => A.id === K);
      if (!ne) {
        t.warning("请选择目标角色卡");
        return;
      }
      const ie = ne.avatarImage;
      if (ne.avatarImage = g.path, h === "chat") {
        if (!await ba(t)) {
          ne.avatarImage = ie;
          return;
        }
      } else if (!Pe(t)) {
        ne.avatarImage = ie;
        return;
      }
      s.value = null, t.success(`已设为「@${ne.name}」头像`);
    }
    async function R() {
      const g = T.value;
      if (g)
        try {
          const u = await oc(g.id), h = de.historyEntries.find((K) => K.id === g.id);
          h && (h.starred = u);
        } catch (u) {
          t.error(u instanceof Error ? u.message : "操作失败");
        }
    }
    function ue() {
      var ne;
      const g = T.value;
      if (!g || g.messageId === void 0 || typeof document > "u") return;
      const u = at(), h = u ? gt(u) : "";
      if (!g.chatId || !h || h !== g.chatId) {
        t.info("当前聊天已切换，无法定位原楼层");
        return;
      }
      Ht(), Io();
      let K = null;
      if (g.annotationId) {
        const ie = document.querySelectorAll("[data-inkframe-card-id]");
        for (const A of ie)
          if (A.getAttribute("data-inkframe-card-id") === g.annotationId) {
            K = A;
            break;
          }
      }
      if (K || (K = document.querySelector(`#chat .mes[mesid="${g.messageId}"]`)), !K) {
        t.info("当前页面未找到对应楼层");
        return;
      }
      typeof K.scrollIntoView == "function" && K.scrollIntoView({ behavior: "smooth", block: "center" });
      const Z = (ne = K.shadowRoot) == null ? void 0 : ne.querySelector(".ink-card");
      Z && (Z.classList.remove("ink-card--flash"), Z.classList.add("ink-card--flash"), setTimeout(() => Z.classList.remove("ink-card--flash"), 1200));
    }
    async function ge() {
      const g = T.value;
      if (!(!g || !await n({
        title: "删除历史记录",
        message: "仅移除这条画廊记录，不会删除原图文件。",
        confirmText: "确认删除",
        danger: !0
      })))
        try {
          await xh(g.id), Ch(g.id), t.success("已删除记录");
        } catch (h) {
          t.error(h instanceof Error ? h.message : "删除失败");
        }
    }
    function xe(g) {
      g.target === g.currentTarget && Ht();
    }
    function Ie(g) {
      const u = g.touches[0];
      u && (r.value = { x: u.clientX, y: u.clientY });
    }
    function je(g) {
      if (!r.value || !P.value) {
        r.value = null;
        return;
      }
      const u = g.changedTouches[0];
      if (!u) {
        r.value = null;
        return;
      }
      const h = u.clientX - r.value.x, K = u.clientY - r.value.y;
      r.value = null, Math.abs(h) >= 48 && Math.abs(h) > Math.abs(K) * 1.2 && Ki(h < 0 ? 1 : -1);
    }
    function Re(g) {
      ft.value || de.open && (Sa(g) || (g.key === "Escape" ? (g.preventDefault(), g.stopPropagation(), Ht()) : g.key === "ArrowLeft" ? (g.preventDefault(), g.stopPropagation(), Ki(-1)) : g.key === "ArrowRight" && (g.preventDefault(), g.stopPropagation(), Ki(1))));
    }
    function Xe() {
      typeof window < "u" && window.addEventListener("keydown", Re, !0);
    }
    function Tt() {
      typeof window < "u" && window.removeEventListener("keydown", Re, !0);
    }
    return dn(
      [() => de.open, () => de.mode],
      ([g, u]) => {
        s.value = null, a.value = !1, o.value = !1, g ? (i.value = u === "history" ? j() : !1, Xe()) : (i.value = !1, Tt());
      },
      { immediate: !0 }
    ), dn(
      () => {
        var g;
        return (g = x.value) == null ? void 0 : g.id;
      },
      () => {
        o.value = !1, a.value = !1, s.value = null;
      }
    ), Qn(() => {
      Tt();
    }), (g, u) => p(de).open && x.value ? (w(), $("div", {
      key: 0,
      class: "ink-lightbox-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "插图全屏灯箱",
      "data-ink-lightbox": "",
      "data-ink-lightbox-mode": p(de).mode
    }, [
      l("header", vv, [
        l("div", bv, [
          l("span", yv, O(_.value + 1) + " / " + O(y.value), 1),
          x.value.quote ? (w(), $("span", {
            key: 0,
            class: "ink-lightbox-quote",
            title: x.value.quote
          }, O(x.value.quote), 9, xv)) : q("", !0)
        ]),
        l("div", wv, [
          d.value && T.value ? (w(), $("button", {
            key: 0,
            type: "button",
            class: fe(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--starred": T.value.starred }]),
            "data-ink-action": "toggle-star",
            title: T.value.starred ? "取消收藏" : "收藏",
            "aria-label": T.value.starred ? "取消收藏" : "收藏",
            onClick: R
          }, [
            v(p(ee), {
              name: T.value.starred ? "star-filled" : "star",
              size: 15
            }, null, 8, ["name"])
          ], 10, _v)) : q("", !0),
          d.value && Y.value ? (w(), $("button", {
            key: 1,
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "locate-floor",
            title: "定位原楼层",
            onClick: ue
          }, [
            v(p(ee), {
              name: "external-link",
              size: 14
            }),
            u[11] || (u[11] = l("span", null, "定位楼层", -1))
          ])) : q("", !0),
          l("button", {
            type: "button",
            class: fe(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--active": i.value }]),
            "data-ink-action": "toggle-drawer",
            "aria-expanded": i.value ? "true" : "false",
            title: "参数与提示词",
            onClick: u[0] || (u[0] = (h) => i.value = !i.value)
          }, [
            v(p(ee), {
              name: "info",
              size: 15
            }),
            u[12] || (u[12] = l("span", null, "参数", -1))
          ], 10, Sv),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "download",
            title: "下载原图",
            "aria-label": "下载原图",
            onClick: E
          }, [
            v(p(ee), {
              name: "download",
              size: 15
            })
          ]),
          d.value ? (w(), $("button", {
            key: 2,
            type: "button",
            class: "ink-lightbox-icon-btn ink-lightbox-icon-btn--danger",
            "data-ink-action": "delete-history",
            title: "删除记录",
            "aria-label": "删除记录",
            onClick: ge
          }, [
            v(p(ee), {
              name: "trash",
              size: 15
            })
          ])) : q("", !0),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "close",
            title: "关闭 (Esc)",
            "aria-label": "关闭灯箱",
            onClick: u[1] || (u[1] = //@ts-ignore
            (...h) => p(Ht) && p(Ht)(...h))
          }, [
            v(p(ee), {
              name: "close",
              size: 16
            })
          ])
        ])
      ]),
      l("div", Cv, [
        l("div", {
          class: "ink-lightbox-stage",
          "data-ink-lightbox-stage": "",
          onClick: xe,
          onTouchstartPassive: Ie,
          onTouchendPassive: je
        }, [
          P.value ? (w(), $("button", {
            key: 0,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--prev",
            "data-ink-action": "prev",
            title: "上一张 (←)",
            "aria-label": "上一张",
            onClick: u[2] || (u[2] = qe((h) => p(Ki)(-1), ["stop"]))
          }, [
            v(p(ee), {
              name: "chevron-left",
              size: 20
            })
          ])) : q("", !0),
          o.value ? (w(), $("div", $v, [
            v(p(ee), {
              name: "image",
              size: 32
            }),
            u[13] || (u[13] = l("span", null, "原图已移除或无法加载", -1))
          ])) : (w(), $("img", {
            key: 1,
            class: "ink-lightbox-img",
            src: x.value.path,
            alt: x.value.quote || "插图预览",
            onError: u[3] || (u[3] = (h) => o.value = !0)
          }, null, 40, Iv)),
          P.value ? (w(), $("button", {
            key: 3,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--next",
            "data-ink-action": "next",
            title: "下一张 (→)",
            "aria-label": "下一张",
            onClick: u[4] || (u[4] = qe((h) => p(Ki)(1), ["stop"]))
          }, [
            v(p(ee), {
              name: "chevron-right",
              size: 20
            })
          ])) : q("", !0)
        ], 32),
        i.value ? (w(), $("aside", Pv, [
          l("div", Tv, [
            u[14] || (u[14] = l("h3", { class: "ink-lightbox-drawer-title" }, "生成参数与提示词", -1)),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "收起参数栏",
              onClick: u[5] || (u[5] = (h) => i.value = !1)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", Ev, [
            l("div", Av, [
              l("div", Mv, [
                u[15] || (u[15] = l("span", { class: "ink-lightbox-meta-label" }, "后端", -1)),
                l("span", Nv, O(x.value.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
              ]),
              l("div", zv, [
                u[16] || (u[16] = l("span", { class: "ink-lightbox-meta-label" }, "模型方案", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: x.value.profileName
                }, O(x.value.profileName), 9, Ov)
              ]),
              l("div", Lv, [
                u[17] || (u[17] = l("span", { class: "ink-lightbox-meta-label" }, "模型 / 工作流", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: D.value
                }, O(D.value), 9, Rv)
              ]),
              l("div", Dv, [
                u[18] || (u[18] = l("span", { class: "ink-lightbox-meta-label" }, "画风预设", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: x.value.stylePresetName
                }, O(x.value.stylePresetName), 9, Vv)
              ]),
              l("div", Uv, [
                u[19] || (u[19] = l("span", { class: "ink-lightbox-meta-label" }, "尺寸", -1)),
                l("span", jv, O(H.value), 1)
              ]),
              l("div", Hv, [
                u[20] || (u[20] = l("span", { class: "ink-lightbox-meta-label" }, "Seed", -1)),
                l("div", Fv, [
                  l("span", Bv, O(X.value), 1),
                  x.value.seed !== void 0 ? (w(), $("button", {
                    key: 0,
                    type: "button",
                    class: "ink-lightbox-mini-btn",
                    "data-ink-action": "copy-seed",
                    title: "复制 Seed",
                    "aria-label": "复制 Seed",
                    onClick: k
                  }, [
                    v(p(ee), {
                      name: "copy",
                      size: 12
                    })
                  ])) : q("", !0)
                ])
              ]),
              J.value ? (w(), $("div", Jv, [
                u[21] || (u[21] = l("span", { class: "ink-lightbox-meta-label" }, "耗时", -1)),
                l("span", Kv, O(J.value), 1)
              ])) : q("", !0),
              V.value ? (w(), $("div", Wv, [
                u[22] || (u[22] = l("span", { class: "ink-lightbox-meta-label" }, "生成时间", -1)),
                l("span", qv, O(V.value), 1)
              ])) : q("", !0)
            ]),
            F.value ? (w(), $("div", Gv, [
              u[30] || (u[30] = l("span", { class: "ink-card-preview-label" }, "采样参数", -1)),
              l("div", Yv, [
                l("span", Zv, [
                  u[23] || (u[23] = l("span", { class: "ink-param-chip-k" }, "Steps", -1)),
                  l("span", Xv, O(F.value.steps), 1)
                ]),
                l("span", Qv, [
                  u[24] || (u[24] = l("span", { class: "ink-param-chip-k" }, "CFG", -1)),
                  l("span", eb, O(F.value.scale), 1)
                ]),
                l("span", tb, [
                  u[25] || (u[25] = l("span", { class: "ink-param-chip-k" }, "Rescale", -1)),
                  l("span", nb, O(F.value.cfgRescale), 1)
                ]),
                l("span", ib, [
                  u[26] || (u[26] = l("span", { class: "ink-param-chip-k" }, "Sampler", -1)),
                  l("span", ab, O(F.value.sampler), 1)
                ]),
                l("span", ob, [
                  u[27] || (u[27] = l("span", { class: "ink-param-chip-k" }, "Schedule", -1)),
                  l("span", rb, O(F.value.noiseSchedule), 1)
                ]),
                l("span", sb, [
                  u[28] || (u[28] = l("span", { class: "ink-param-chip-k" }, "角色分栏", -1)),
                  l("span", lb, O(F.value.useCharCaptions ? "开启" : "关闭"), 1)
                ]),
                l("span", db, [
                  u[29] || (u[29] = l("span", { class: "ink-param-chip-k" }, "Variety+", -1)),
                  l("span", cb, O(F.value.varietyBoost ? "开启" : "关闭"), 1)
                ])
              ])
            ])) : q("", !0),
            z.value ? (w(), $("div", ub, [
              l("div", fb, [
                l("button", {
                  type: "button",
                  class: "ink-card-preview-toggle",
                  "aria-expanded": a.value ? "true" : "false",
                  "data-ink-action": "toggle-workflow",
                  onClick: u[6] || (u[6] = (h) => a.value = !a.value)
                }, [
                  u[31] || (u[31] = l("span", { class: "ink-card-preview-toggle-left" }, [
                    l("span", null, "工作流 JSON")
                  ], -1)),
                  v(p(ee), {
                    name: "chevron-down",
                    size: 14,
                    class: fe(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": a.value }])
                  }, null, 8, ["class"])
                ], 8, pb),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  class: "ink-lightbox-workflow-copy",
                  "data-ink-action": "copy-workflow",
                  onClick: b
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "copy",
                      size: 12
                    }),
                    u[32] || (u[32] = l("span", null, "复制工作流", -1))
                  ]),
                  _: 1
                })
              ]),
              a.value ? (w(), $("div", mb, [
                l("pre", gb, O(z.value.formatted), 1)
              ])) : q("", !0)
            ])) : q("", !0),
            l("div", kb, [
              l("div", hb, [
                p(N).stylePresets.length > 0 ? (w(), we(p(ae), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-style",
                  onClick: se
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "palette",
                      size: 13
                    }),
                    u[33] || (u[33] = l("span", null, "设为画风封面", -1))
                  ]),
                  _: 1
                })) : q("", !0),
                B.value.length > 0 ? (w(), we(p(ae), {
                  key: 1,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-char",
                  onClick: L
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "user",
                      size: 13
                    }),
                    u[34] || (u[34] = l("span", null, "设为角色头像", -1))
                  ]),
                  _: 1
                })) : q("", !0)
              ]),
              s.value === "style" ? (w(), $("div", vb, [
                v(p(Ge), {
                  modelValue: c.value,
                  "onUpdate:modelValue": u[7] || (u[7] = (h) => c.value = h),
                  size: "sm",
                  options: te.value,
                  placeholder: "选择画风预设"
                }, null, 8, ["modelValue", "options"]),
                l("div", bb, [
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    onClick: u[8] || (u[8] = (h) => s.value = null)
                  }, {
                    default: Q(() => [...u[35] || (u[35] = [
                      ye("取消", -1)
                    ])]),
                    _: 1
                  }),
                  v(p(ae), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-style",
                    onClick: me
                  }, {
                    default: Q(() => [...u[36] || (u[36] = [
                      ye(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : s.value === "char" ? (w(), $("div", yb, [
                v(p(Ge), {
                  modelValue: f.value,
                  "onUpdate:modelValue": u[9] || (u[9] = (h) => f.value = h),
                  size: "sm",
                  options: B.value,
                  placeholder: "选择角色卡"
                }, null, 8, ["modelValue", "options"]),
                l("div", xb, [
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    onClick: u[10] || (u[10] = (h) => s.value = null)
                  }, {
                    default: Q(() => [...u[37] || (u[37] = [
                      ye("取消", -1)
                    ])]),
                    _: 1
                  }),
                  v(p(ae), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-char",
                    onClick: M
                  }, {
                    default: Q(() => [...u[38] || (u[38] = [
                      ye(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : q("", !0)
            ]),
            x.value.quote ? (w(), $("div", wb, [
              u[39] || (u[39] = l("span", { class: "ink-card-preview-label" }, "触发原句", -1)),
              l("blockquote", _b, O(x.value.quote), 1)
            ])) : q("", !0),
            l("div", Sb, [
              u[40] || (u[40] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
              l("pre", Cb, O(x.value.finalPromptSnapshot.positive || "（空）"), 1)
            ]),
            x.value.finalPromptSnapshot.nl !== void 0 && x.value.finalPromptSnapshot.nl !== "" ? (w(), $("div", Ib, [
              u[41] || (u[41] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
              l("pre", $b, O(x.value.finalPromptSnapshot.nl), 1)
            ])) : q("", !0),
            l("div", Pb, [
              u[42] || (u[42] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
              l("pre", Tb, O(x.value.finalPromptSnapshot.negative || "（空）"), 1)
            ]),
            x.value.finalPromptSnapshot.charCaptions && x.value.finalPromptSnapshot.charCaptions.length > 0 ? (w(), $("div", Eb, [
              l("span", Ab, " 角色分栏 (" + O(x.value.finalPromptSnapshot.charCaptions.length) + ") ", 1),
              (w(!0), $(ke, null, Ee(x.value.finalPromptSnapshot.charCaptions, (h, K) => (w(), $("pre", {
                key: K,
                class: "ink-card-preview-code"
              }, "#" + O(K + 1) + " + " + O(h.positive || "（空）") + O(h.negative ? `
    - ${h.negative}` : ""), 1))), 128))
            ])) : q("", !0)
          ]),
          l("div", Mb, [
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "copy-prompt",
              onClick: C
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "copy",
                  size: 13
                }),
                u[43] || (u[43] = l("span", null, "复制提示词", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "drawer-download",
              onClick: E
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "download",
                  size: 13
                }),
                u[44] || (u[44] = l("span", null, "下载原图", -1))
              ]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ])
    ], 8, hv)) : q("", !0);
  }
}), zb = {
  class: "ink-page",
  "data-ink-page": "characters"
}, Ob = { class: "ink-page-header" }, Lb = { class: "ink-page-actions" }, Rb = { class: "ink-section-head" }, Db = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "角色作用域"
}, Vb = ["aria-selected"], Ub = { class: "ink-filter-count" }, jb = ["aria-selected"], Hb = { class: "ink-filter-count" }, Fb = {
  key: 1,
  class: "ink-list"
}, Bb = ["data-ink-char-id"], Jb = {
  class: "ink-char-avatar",
  "data-ink-char-avatar": ""
}, Kb = ["src", "alt", "onError"], Wb = { class: "ink-list-main" }, qb = { class: "ink-list-title-line" }, Gb = { class: "ink-list-title" }, Yb = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, Zb = { class: "ink-list-meta" }, Xb = { key: 0 }, Qb = { class: "ink-list-mono" }, e1 = { class: "ink-list-actions" }, t1 = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "character"
}, n1 = { class: "ink-editor-head" }, i1 = { class: "ink-editor-title" }, a1 = {
  class: "ink-media-field",
  "data-ink-char-avatar-editor": ""
}, o1 = { class: "ink-media-editor-row" }, r1 = { class: "ink-media-thumb ink-media-thumb--avatar" }, s1 = ["src", "alt"], l1 = {
  key: 1,
  class: "ink-media-thumb-empty"
}, d1 = { class: "ink-media-actions" }, c1 = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "char-avatar"
}, u1 = {
  key: 0,
  class: "ink-history-picker-empty"
}, f1 = {
  key: 1,
  class: "ink-history-picker-empty"
}, p1 = {
  key: 2,
  class: "ink-history-picker-grid"
}, m1 = ["data-ink-picker-entry-id", "onClick"], g1 = ["src", "alt"], k1 = { class: "ink-editor-grid ink-editor-grid--2" }, h1 = { class: "ink-editor-subblock" }, v1 = { class: "ink-editor-grid ink-editor-grid--2" }, b1 = { class: "ink-editor-subblock" }, y1 = { class: "ink-editor-grid ink-editor-grid--2" }, x1 = { class: "ink-editor-foot" }, w1 = /* @__PURE__ */ Ve({
  __name: "CharactersPage",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = /* @__PURE__ */ pe("global"), a = le(
      () => i.value === "global" ? N.globalCharacters : Me.characters
    ), o = /* @__PURE__ */ pe(null), r = /* @__PURE__ */ pe(null), s = /* @__PURE__ */ pe(!1), c = /* @__PURE__ */ pe(!1), f = /* @__PURE__ */ st({});
    let d = 0, m = 0;
    function y() {
      return d += 1, d;
    }
    function _(U) {
      return !!(U && !f[U]);
    }
    function T(U) {
      U && (f[U] = !0);
    }
    function x(U) {
      o.value && (U && delete f[U], o.value.avatarImage = U);
    }
    function P() {
      y(), x(void 0);
    }
    function z(U) {
      i.value = U, o.value && o.value.scope !== U && J();
    }
    function D(U) {
      const C = /* @__PURE__ */ new Set(), k = [];
      for (const b of U.split(/[,，]/)) {
        const E = b.trim();
        E && !C.has(E) && (C.add(E), k.push(E));
      }
      return k;
    }
    function H(U) {
      var C, k, b, E;
      return !!((k = (C = U.defaultDynamic) == null ? void 0 : C.tags) != null && k.trim() || (E = (b = U.defaultDynamic) == null ? void 0 : b.natural) != null && E.trim());
    }
    function X() {
      const U = at();
      return U ? gt(U) : "";
    }
    function J() {
      y(), m = 0, s.value = !1, o.value = null, c.value = !1;
    }
    function V() {
      var U;
      y(), m = 0, s.value = !1, c.value = !1, o.value = {
        id: wt("char"),
        isNew: !0,
        scope: i.value,
        chatId: i.value === "chat" ? X() : void 0,
        metadataRef: i.value === "chat" ? (U = at()) == null ? void 0 : U.chatMetadata : void 0,
        name: "",
        aliasesText: "",
        briefNote: "",
        staticTags: "",
        staticNatural: "",
        dynamicTags: "",
        dynamicNatural: ""
      };
    }
    function F(U) {
      var C, k, b;
      y(), m = 0, s.value = !1, c.value = !1, o.value = {
        id: U.id,
        isNew: !1,
        scope: i.value,
        chatId: i.value === "chat" ? X() : void 0,
        metadataRef: i.value === "chat" ? (C = at()) == null ? void 0 : C.chatMetadata : void 0,
        name: U.name,
        avatarImage: U.avatarImage,
        aliasesText: U.aliases.join(", "),
        briefNote: U.briefNote ?? "",
        staticTags: U.staticTraits.tags,
        staticNatural: U.staticTraits.natural,
        dynamicTags: ((k = U.defaultDynamic) == null ? void 0 : k.tags) ?? "",
        dynamicNatural: ((b = U.defaultDynamic) == null ? void 0 : b.natural) ?? ""
      };
    }
    async function re(U) {
      var se, me, L;
      const C = U.target, k = (se = C.files) == null ? void 0 : se[0];
      if (C.value = "", !k || !o.value) return;
      const b = o.value.id, E = y();
      m = E, s.value = !0;
      try {
        const M = await Tc(k);
        ((me = o.value) == null ? void 0 : me.id) === b && E === d && (x(M), t.success("头像已上传"));
      } catch (M) {
        ((L = o.value) == null ? void 0 : L.id) === b && E === d && t.error(`上传失败：${M instanceof Error ? M.message : String(M)}`);
      } finally {
        m === E && (s.value = !1);
      }
    }
    function Y() {
      c.value = !c.value, c.value && !cn.value && !Tn.value && Vi().catch(() => {
      });
    }
    function te(U) {
      if (!ht(U)) {
        t.error("图片路径无效");
        return;
      }
      y(), x(U), c.value = !1;
    }
    async function B() {
      var ge;
      const U = o.value;
      if (!U) return;
      if (U.scope === "chat" && (U.chatId !== void 0 && X() !== U.chatId || U.metadataRef !== void 0 && ((ge = at()) == null ? void 0 : ge.chatMetadata) !== /* @__PURE__ */ Se(U.metadataRef))) {
        J(), t.warning("当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑");
        return;
      }
      const C = U.name.trim().replace(/^@+/, "");
      if (!C) {
        t.warning("请填写角色名称");
        return;
      }
      const k = U.dynamicTags.trim(), b = U.dynamicNatural.trim(), E = !!(k || b), se = U.briefNote.trim(), me = U.avatarImage && ht(U.avatarImage) ? U.avatarImage : void 0, L = {
        id: U.id,
        name: C,
        ...me ? { avatarImage: me } : {},
        aliases: D(U.aliasesText),
        ...se ? { briefNote: se } : {},
        staticTraits: {
          tags: U.staticTags.trim(),
          natural: U.staticNatural.trim()
        },
        ...E ? {
          defaultDynamic: {
            ...k ? { tags: k } : {},
            ...b ? { natural: b } : {}
          }
        } : {}
      }, M = U.scope === "global" ? N.globalCharacters : Me.characters, R = M.findIndex((xe) => xe.id === L.id), ue = R >= 0 ? JSON.parse(JSON.stringify(M[R])) : null;
      if (R >= 0 ? M.splice(R, 1, L) : M.push(L), U.scope === "global") {
        if (!Pe(t)) {
          if (ue && R >= 0) M.splice(R, 1, ue);
          else if (R === -1) {
            const xe = M.findIndex((Ie) => Ie.id === L.id);
            xe >= 0 && M.splice(xe, 1);
          }
          return;
        }
        t.success(`已保存「@${L.name}」`);
      } else
        await ba(t) && t.success(`已保存「@${L.name}」`);
      J();
    }
    async function j(U) {
      var E;
      if (!await n({
        title: "删除角色卡",
        message: `确定删除「@${U.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const k = i.value === "global" ? N.globalCharacters : Me.characters, b = k.findIndex((se) => se.id === U.id);
      b >= 0 && k.splice(b, 1), ((E = o.value) == null ? void 0 : E.id) === U.id && J(), i.value === "global" ? Pe(t) && t.success(`已删除「@${U.name}」`) : await ba(t) && t.success(`已删除「@${U.name}」`);
    }
    return Qn(() => {
      y(), m = 0, s.value = !1;
    }), (U, C) => (w(), $("div", zb, [
      l("header", Ob, [
        C[12] || (C[12] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "角色卡")
        ], -1)),
        l("div", Lb, [
          v(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-character",
            onClick: V
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              C[11] || (C[11] = l("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ])
      ]),
      l("div", Rb, [
        l("div", Db, [
          l("button", {
            type: "button",
            role: "tab",
            class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "global" }]),
            "aria-selected": i.value === "global" ? "true" : "false",
            "data-ink-char-scope": "global",
            onClick: C[0] || (C[0] = (k) => z("global"))
          }, [
            C[13] || (C[13] = l("span", null, "全局", -1)),
            l("span", Ub, "(" + O(p(N).globalCharacters.length) + ")", 1)
          ], 10, Vb),
          l("button", {
            type: "button",
            role: "tab",
            class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
            "aria-selected": i.value === "chat" ? "true" : "false",
            "data-ink-char-scope": "chat",
            onClick: C[1] || (C[1] = (k) => z("chat"))
          }, [
            C[14] || (C[14] = l("span", null, "当前聊天", -1)),
            l("span", Hb, "(" + O(p(Me).characters.length) + ")", 1)
          ], 10, jb)
        ])
      ]),
      a.value.length === 0 && !o.value ? (w(), we(p(Cn), {
        key: 0,
        icon: "user",
        title: i.value === "global" ? "暂无全局角色" : "当前聊天暂无角色覆盖",
        description: i.value === "global" ? "添加常驻角色的外貌特征，生图时用 @角色名 自动展开。" : "为当前聊天覆写角色造型或添加专属角色。"
      }, {
        default: Q(() => [
          v(p(ae), {
            variant: "primary",
            size: "sm",
            onClick: V
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              C[15] || (C[15] = l("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["title", "description"])) : a.value.length > 0 ? (w(), $("div", Fb, [
        (w(!0), $(ke, null, Ee(a.value, (k) => {
          var b;
          return w(), $("div", {
            key: k.id,
            class: fe(["ink-list-row", { "ink-list-row--editing": ((b = o.value) == null ? void 0 : b.id) === k.id }]),
            "data-ink-char-id": k.id
          }, [
            l("div", Jb, [
              _(k.avatarImage) ? (w(), $("img", {
                key: 0,
                src: k.avatarImage,
                alt: k.name,
                loading: "lazy",
                onError: (E) => T(k.avatarImage)
              }, null, 40, Kb)) : (w(), we(p(ee), {
                key: 1,
                name: "user",
                size: 18
              }))
            ]),
            l("div", Wb, [
              l("div", qb, [
                l("span", Gb, "@" + O(k.name), 1),
                (w(!0), $(ke, null, Ee(k.aliases, (E) => (w(), $("span", {
                  key: E,
                  class: "ink-badge ink-badge--muted"
                }, O(E), 1))), 128)),
                H(k) ? (w(), $("span", Yb, " 含默认常服 ")) : q("", !0)
              ]),
              l("div", Zb, [
                k.briefNote ? (w(), $("span", Xb, O(k.briefNote), 1)) : q("", !0),
                l("span", Qb, O(k.staticTraits.tags || k.staticTraits.natural || "未填外貌词"), 1)
              ])
            ]),
            l("div", e1, [
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-character",
                onClick: (E) => F(k)
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "edit",
                    size: 13
                  }),
                  C[16] || (C[16] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-character",
                onClick: (E) => j(k)
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "trash",
                    size: 13
                  }),
                  C[17] || (C[17] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, Bb);
        }), 128))
      ])) : q("", !0),
      o.value ? (w(), $("div", t1, [
        l("div", n1, [
          l("h4", i1, O(o.value.isNew ? "新建" : "编辑") + O(o.value.scope === "global" ? "角色" : "当前聊天角色"), 1),
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: J
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", a1, [
          C[21] || (C[21] = l("span", { class: "ink-field-label" }, "头像", -1)),
          l("div", o1, [
            l("div", r1, [
              _(o.value.avatarImage) ? (w(), $("img", {
                key: 0,
                src: o.value.avatarImage,
                alt: o.value.name || "角色头像",
                onError: C[2] || (C[2] = (k) => T(o.value.avatarImage))
              }, null, 40, s1)) : (w(), $("div", l1, [
                v(p(ee), {
                  name: "user",
                  size: 20
                })
              ]))
            ]),
            l("div", d1, [
              v(p(ae), {
                variant: "secondary",
                size: "sm",
                loading: s.value,
                "data-ink-action": "upload-char-avatar",
                onClick: C[3] || (C[3] = (k) => {
                  var b;
                  return (b = r.value) == null ? void 0 : b.click();
                })
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "upload",
                    size: 13
                  }),
                  C[18] || (C[18] = l("span", null, "上传头像", -1))
                ]),
                _: 1
              }, 8, ["loading"]),
              l("input", {
                ref_key: "avatarUploadInput",
                ref: r,
                type: "file",
                accept: "image/png,image/jpeg,image/webp",
                class: "ink-sr-file-input",
                "data-ink-input": "char-avatar-file",
                onChange: re
              }, null, 544),
              v(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "pick-char-avatar",
                onClick: Y
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "image",
                    size: 13
                  }),
                  C[19] || (C[19] = l("span", null, "从画廊选择", -1))
                ]),
                _: 1
              }),
              o.value.avatarImage ? (w(), we(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "remove-char-avatar",
                onClick: P
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "trash",
                    size: 13
                  }),
                  C[20] || (C[20] = l("span", null, "移除头像", -1))
                ]),
                _: 1
              })) : q("", !0)
            ])
          ]),
          c.value ? (w(), $("div", c1, [
            p(Tn) ? (w(), $("div", u1, "加载画廊中…")) : p($e).length === 0 ? (w(), $("div", f1, " 画廊暂无可用图片 ")) : (w(), $("div", p1, [
              (w(!0), $(ke, null, Ee(p($e), (k) => (w(), $("button", {
                key: k.id,
                type: "button",
                class: fe(["ink-history-picker-item", {
                  "ink-history-picker-item--selected": o.value.avatarImage === k.path
                }]),
                "data-ink-picker-entry-id": k.id,
                onClick: (b) => te(k.path)
              }, [
                l("img", {
                  src: k.path,
                  alt: k.stylePresetName || "历史图",
                  loading: "lazy"
                }, null, 8, g1)
              ], 10, m1))), 128))
            ]))
          ])) : q("", !0)
        ]),
        l("div", k1, [
          v(p(Ce), {
            modelValue: o.value.name,
            "onUpdate:modelValue": C[4] || (C[4] = (k) => o.value.name = k),
            label: "角色名",
            placeholder: "例如：白露",
            "data-ink-input": "char-name"
          }, null, 8, ["modelValue"]),
          v(p(Ce), {
            modelValue: o.value.aliasesText,
            "onUpdate:modelValue": C[5] || (C[5] = (k) => o.value.aliasesText = k),
            label: "别名（逗号分隔）",
            placeholder: "例如：小白, 露露",
            "data-ink-input": "char-aliases"
          }, null, 8, ["modelValue"])
        ]),
        v(p(Ce), {
          modelValue: o.value.briefNote,
          "onUpdate:modelValue": C[6] || (C[6] = (k) => o.value.briefNote = k),
          label: "身份备注（可选）",
          placeholder: "例如：书店店主，仅给写词 LLM 参考",
          "data-ink-input": "char-brief"
        }, null, 8, ["modelValue"]),
        l("div", h1, [
          C[22] || (C[22] = l("h5", { class: "ink-editor-subtitle" }, "固定外貌", -1)),
          l("div", v1, [
            v(p(tt), {
              modelValue: o.value.staticTags,
              "onUpdate:modelValue": C[7] || (C[7] = (k) => o.value.staticTags = k),
              label: "标签（NAI / Anima）",
              rows: 3,
              monospace: "",
              placeholder: "1girl, silver long hair, amber eyes",
              "data-ink-input": "char-static-tags"
            }, null, 8, ["modelValue"]),
            v(p(tt), {
              modelValue: o.value.staticNatural,
              "onUpdate:modelValue": C[8] || (C[8] = (k) => o.value.staticNatural = k),
              label: "自然语言（留空回退标签）",
              rows: 3,
              placeholder: "A young woman with long silver hair and amber eyes",
              "data-ink-input": "char-static-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", b1, [
          C[23] || (C[23] = l("h5", { class: "ink-editor-subtitle" }, "默认常服（可选，剧情有换装时自动覆盖）", -1)),
          l("div", y1, [
            v(p(tt), {
              modelValue: o.value.dynamicTags,
              "onUpdate:modelValue": C[9] || (C[9] = (k) => o.value.dynamicTags = k),
              label: "标签",
              rows: 2,
              monospace: "",
              placeholder: "white knit sweater, pleated skirt",
              "data-ink-input": "char-dynamic-tags"
            }, null, 8, ["modelValue"]),
            v(p(tt), {
              modelValue: o.value.dynamicNatural,
              "onUpdate:modelValue": C[10] || (C[10] = (k) => o.value.dynamicNatural = k),
              label: "自然语言",
              rows: 2,
              placeholder: "wearing a white knit sweater and pleated skirt",
              "data-ink-input": "char-dynamic-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", x1, [
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            onClick: J
          }, {
            default: Q(() => [...C[24] || (C[24] = [
              ye("取消", -1)
            ])]),
            _: 1
          }),
          v(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "save-character",
            onClick: B
          }, {
            default: Q(() => [...C[25] || (C[25] = [
              ye(" 保存 ", -1)
            ])]),
            _: 1
          })
        ])
      ])) : q("", !0)
    ]));
  }
}), _1 = {
  class: "ink-page",
  "data-ink-page": "connections"
}, S1 = {
  class: "ink-section ink-section--flush",
  "data-ink-section": "llm"
}, C1 = { class: "ink-section-head" }, I1 = { class: "ink-section-title" }, $1 = {
  key: 1,
  class: "ink-list"
}, P1 = ["data-ink-llm-id"], T1 = { class: "ink-list-main" }, E1 = { class: "ink-list-title-line" }, A1 = { class: "ink-list-title" }, M1 = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, N1 = { class: "ink-badge ink-badge--muted" }, z1 = { class: "ink-list-meta" }, O1 = {
  key: 0,
  class: "ink-list-mono"
}, L1 = { key: 1 }, R1 = { class: "ink-list-actions" }, D1 = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "llm"
}, V1 = { class: "ink-editor-head" }, U1 = { class: "ink-editor-title" }, j1 = { class: "ink-editor-grid ink-editor-grid--2" }, H1 = { class: "ink-field" }, F1 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "LLM 接入模式"
}, B1 = {
  key: 0,
  class: "ink-callout ink-callout--info"
}, J1 = {
  key: 1,
  class: "ink-editor-grid ink-editor-grid--2"
}, K1 = { class: "ink-inline-row" }, W1 = { class: "ink-inline-grow" }, q1 = { class: "ink-callout-body" }, G1 = { class: "ink-editor-grid ink-editor-grid--3" }, Y1 = { class: "ink-editor-foot" }, Z1 = {
  class: "ink-section",
  "data-ink-section": "nai"
}, X1 = { class: "ink-section-head" }, Q1 = { class: "ink-section-title" }, ey = {
  key: 1,
  class: "ink-list"
}, ty = ["data-ink-nai-id"], ny = { class: "ink-list-main" }, iy = { class: "ink-list-title-line" }, ay = { class: "ink-list-title" }, oy = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, ry = { class: "ink-list-meta" }, sy = { class: "ink-list-mono" }, ly = { class: "ink-list-actions" }, dy = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "nai"
}, cy = { class: "ink-editor-head" }, uy = { class: "ink-editor-title" }, fy = { class: "ink-editor-grid ink-editor-grid--2" }, py = {
  class: "ink-endpoint-preview",
  "data-ink-nai-resolved": ""
}, my = { class: "ink-editor-grid ink-editor-grid--2" }, gy = { class: "ink-callout ink-callout--warning" }, ky = { class: "ink-editor-foot" }, hy = {
  class: "ink-section",
  "data-ink-section": "comfyui"
}, vy = { class: "ink-section-head" }, by = { class: "ink-section-title" }, yy = {
  key: 1,
  class: "ink-list"
}, xy = ["data-ink-comfy-id"], wy = { class: "ink-list-main" }, _y = { class: "ink-list-title-line" }, Sy = { class: "ink-list-title" }, Cy = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, Iy = { class: "ink-badge ink-badge--info" }, $y = { class: "ink-list-meta" }, Py = { class: "ink-list-mono" }, Ty = { class: "ink-list-actions" }, Ey = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "comfyui"
}, Ay = { class: "ink-editor-head" }, My = { class: "ink-editor-title" }, Ny = { class: "ink-editor-grid ink-editor-grid--2" }, zy = { class: "ink-field" }, Oy = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "ComfyUI 连接通道"
}, Ly = { class: "ink-callout-body" }, Ry = { key: 0 }, Dy = { key: 1 }, Vy = { class: "ink-editor-grid ink-editor-grid--2" }, Uy = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, jy = { class: "ink-editor-foot" }, Hy = /* @__PURE__ */ Ve({
  __name: "ConnectionsPage",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = /* @__PURE__ */ pe(0), a = le(() => N.llmConnections), o = le(
      () => N.imageConnections.filter((L) => L.type === "nai")
    ), r = le(
      () => N.imageConnections.filter((L) => L.type === "comfyui")
    );
    function s(L) {
      i.value;
      try {
        return ga(L).length > 0;
      } catch {
        return !1;
      }
    }
    function c(L) {
      try {
        return ga(L);
      } catch {
        return "";
      }
    }
    function f(L) {
      var ue;
      const M = N.profiles.find((ge) => ge.id === N.activeProfileId);
      if (M && M.backendType === L && M.connectionId)
        return M.connectionId;
      const R = N.profiles.find((ge) => ge.backendType === L && ge.connectionId);
      return R ? R.connectionId : ((ue = N.imageConnections.find((ge) => ge.type === L)) == null ? void 0 : ue.id) ?? "";
    }
    const d = /* @__PURE__ */ pe(null), m = /* @__PURE__ */ pe([]), y = /* @__PURE__ */ pe(!1), _ = /* @__PURE__ */ pe(!1), T = /* @__PURE__ */ pe(null), x = le(
      () => m.value.map((L) => ({ value: L, label: L }))
    );
    function P() {
      m.value = [], T.value = null, d.value = {
        id: wt("llm"),
        isNew: !0,
        name: `提示词渠道 ${N.llmConnections.length + 1}`,
        mode: "custom",
        baseUrl: "",
        model: "",
        secret: "",
        stream: !0,
        temperature: "0.7",
        maxTokens: "2048",
        timeoutSec: "120"
      };
    }
    function z(L) {
      m.value = [], T.value = null, d.value = {
        id: L.id,
        isNew: !1,
        name: L.name,
        mode: L.mode,
        baseUrl: L.baseUrl,
        model: L.model,
        secret: c(li(L.id)),
        stream: L.stream,
        temperature: String(L.temperature),
        maxTokens: String(L.maxTokens),
        timeoutSec: String(Math.max(1, Math.round(L.timeoutMs / 1e3)))
      };
    }
    function D() {
      d.value = null, m.value = [], T.value = null;
    }
    function H(L) {
      const M = Math.max(0, Math.min(2, Number(L.temperature) || 0)), R = Math.max(1, Math.min(1e6, Math.round(Number(L.maxTokens) || 2048))), ue = Math.max(1, Math.min(3600, Math.round(Number(L.timeoutSec) || 120)));
      return {
        id: L.id,
        name: L.name.trim() || "未命名 LLM 渠道",
        mode: L.mode,
        baseUrl: L.baseUrl.trim(),
        model: L.model.trim(),
        stream: L.stream,
        temperature: M,
        maxTokens: R,
        timeoutMs: ue * 1e3
      };
    }
    function X() {
      const L = d.value;
      if (!L) return;
      const M = H(L), R = N.llmConnections.findIndex((ge) => ge.id === M.id), ue = R >= 0 ? { ...N.llmConnections[R] } : null;
      if (R >= 0 ? N.llmConnections.splice(R, 1, M) : N.llmConnections.push(M), N.activeLlmConnectionId || (N.activeLlmConnectionId = M.id), !Pe(t)) {
        if (ue && R >= 0)
          N.llmConnections.splice(R, 1, ue);
        else if (R === -1) {
          const ge = N.llmConnections.findIndex((xe) => xe.id === M.id);
          ge >= 0 && N.llmConnections.splice(ge, 1);
        }
        return;
      }
      Bo(li(M.id), L.secret), i.value += 1, t.success(`已保存提示词渠道「${M.name}」`), D();
    }
    function J(L) {
      N.activeLlmConnectionId = L.id, Pe(t) && t.success(`已将「${L.name}」设为默认提示词 LLM`);
    }
    async function V(L) {
      var ue, ge;
      if (!await n({
        title: "删除提示词 LLM 渠道",
        message: `确定删除「${L.name}」吗？同时会清理本机保存的对应 API 密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const R = N.llmConnections.findIndex((xe) => xe.id === L.id);
      R >= 0 && N.llmConnections.splice(R, 1), Fs(li(L.id)), i.value += 1, N.activeLlmConnectionId === L.id && (N.activeLlmConnectionId = ((ue = N.llmConnections[0]) == null ? void 0 : ue.id) ?? ""), ((ge = d.value) == null ? void 0 : ge.id) === L.id && D(), Pe(t) && t.success(`已删除提示词渠道「${L.name}」并清理本机密钥`);
    }
    async function F() {
      const L = d.value;
      if (L) {
        y.value = !0, T.value = null;
        try {
          const M = await bc({
            connection: H(L),
            secret: L.secret.trim()
          });
          m.value = M, M.length > 0 && !L.model.trim() && (L.model = M[0]), t.success(`已拉取 ${M.length} 个可用模型`);
        } catch (M) {
          const R = M instanceof Error ? M.message : String(M);
          t.error(`拉取模型失败：${R}`);
        } finally {
          y.value = !1;
        }
      }
    }
    async function re() {
      const L = d.value;
      if (L) {
        _.value = !0, T.value = null;
        try {
          const M = await Dh({
            connection: H(L),
            secret: L.secret.trim()
          });
          m.value = M.models;
          const R = `连通正常（发现 ${M.models.length} 个模型）`;
          T.value = { ok: !0, message: R }, t.success(R);
        } catch (M) {
          const R = M instanceof Error ? M.message : String(M);
          T.value = { ok: !1, message: R }, t.error(`连通性测试失败：${R}`);
        } finally {
          _.value = !1;
        }
      }
    }
    const Y = /* @__PURE__ */ pe(null), te = le(() => {
      const L = Y.value;
      if (!L) return { ok: !0, text: "" };
      if (!L.endpoint.trim())
        return { ok: !1, text: "请输入 HTTP(S) 站点地址" };
      try {
        return { ok: !0, text: Ad({
          id: L.id,
          type: "nai",
          name: L.name,
          endpoint: L.endpoint.trim(),
          autoAppendPath: L.autoAppendPath,
          timeoutMs: 12e4
        }) };
      } catch (M) {
        return { ok: !1, text: M instanceof Error ? M.message : "地址格式无效" };
      }
    });
    function B() {
      Y.value = {
        id: wt("nai"),
        isNew: !0,
        name: `NovelAI 站点 ${o.value.length + 1}`,
        endpoint: "https://image.novelai.net",
        autoAppendPath: !0,
        secret: "",
        timeoutSec: "120"
      };
    }
    function j(L) {
      Y.value = {
        id: L.id,
        isNew: !1,
        name: L.name,
        endpoint: L.endpoint,
        autoAppendPath: L.autoAppendPath,
        secret: c(Hn(L.id)),
        timeoutSec: String(Math.max(1, Math.round(L.timeoutMs / 1e3)))
      };
    }
    function U() {
      const L = Y.value;
      if (!L) return;
      const M = Math.max(1, Math.min(3600, Math.round(Number(L.timeoutSec) || 120))), R = {
        id: L.id,
        type: "nai",
        name: L.name.trim() || "未命名 NovelAI 站点",
        endpoint: L.endpoint.trim(),
        autoAppendPath: L.autoAppendPath,
        timeoutMs: M * 1e3
      }, ue = N.imageConnections.findIndex((xe) => xe.id === R.id), ge = ue >= 0 ? { ...N.imageConnections[ue] } : null;
      if (ue >= 0 ? N.imageConnections.splice(ue, 1, R) : N.imageConnections.push(R), !Pe(t)) {
        if (ge && ue >= 0)
          N.imageConnections.splice(ue, 1, ge);
        else if (ue === -1) {
          const xe = N.imageConnections.findIndex((Ie) => Ie.id === R.id);
          xe >= 0 && N.imageConnections.splice(xe, 1);
        }
        return;
      }
      Bo(Hn(R.id), L.secret), i.value += 1, t.success(`已保存 NovelAI 站点「${R.name}」`), Y.value = null;
    }
    const C = /* @__PURE__ */ pe(null);
    function k() {
      C.value = {
        id: wt("comfy"),
        isNew: !0,
        name: `ComfyUI 服务器 ${r.value.length + 1}`,
        channel: "st_proxy",
        endpoint: "http://127.0.0.1:8188",
        authHeaderName: "",
        secret: "",
        timeoutSec: "120"
      };
    }
    function b(L) {
      C.value = {
        id: L.id,
        isNew: !1,
        name: L.name,
        channel: L.channel,
        endpoint: L.endpoint,
        authHeaderName: L.authHeaderName ?? "",
        secret: c(Fn(L.id)),
        timeoutSec: String(Math.max(1, Math.round(L.timeoutMs / 1e3)))
      };
    }
    function E() {
      const L = C.value;
      if (!L) return;
      const M = Math.max(1, Math.min(3600, Math.round(Number(L.timeoutSec) || 120))), R = L.channel === "direct" ? L.authHeaderName.trim() : "", ue = {
        id: L.id,
        type: "comfyui",
        name: L.name.trim() || "未命名 ComfyUI 服务器",
        channel: L.channel,
        endpoint: L.endpoint.trim(),
        ...R ? { authHeaderName: R } : {},
        timeoutMs: M * 1e3
      }, ge = N.imageConnections.findIndex((Ie) => Ie.id === ue.id), xe = ge >= 0 ? { ...N.imageConnections[ge] } : null;
      if (ge >= 0 ? N.imageConnections.splice(ge, 1, ue) : N.imageConnections.push(ue), !Pe(t)) {
        if (xe && ge >= 0)
          N.imageConnections.splice(ge, 1, xe);
        else if (ge === -1) {
          const Ie = N.imageConnections.findIndex((je) => je.id === ue.id);
          Ie >= 0 && N.imageConnections.splice(Ie, 1);
        }
        return;
      }
      Bo(Fn(ue.id), L.channel === "direct" ? L.secret : ""), i.value += 1, t.success(`已保存 ComfyUI 连接「${ue.name}」`), C.value = null;
    }
    function se(L) {
      const M = N.profiles.find((ue) => ue.id === N.activeProfileId), R = M && M.backendType === L.type ? M : N.profiles.find((ue) => ue.backendType === L.type);
      if (R)
        R.connectionId = L.id;
      else {
        const ue = N.imageConnections.findIndex((ge) => ge.id === L.id);
        if (ue > 0) {
          const [ge] = N.imageConnections.splice(ue, 1);
          ge && N.imageConnections.unshift(ge);
        }
      }
      Pe(t) && t.success(
        R ? `已将「${L.name}」设为默认，并绑定至方案「${R.name}」` : `已将「${L.name}」设为默认连接`
      );
    }
    async function me(L) {
      var xe, Ie, je;
      const M = L.type === "nai" ? "NovelAI 站点" : "ComfyUI 服务器";
      if (!await n({
        title: `删除${M}`,
        message: `确定删除「${L.name}」吗？同时会清理本机保存的对应密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const ue = N.imageConnections.findIndex((Re) => Re.id === L.id);
      ue >= 0 && N.imageConnections.splice(ue, 1), Fs(L.type === "nai" ? Hn(L.id) : Fn(L.id)), i.value += 1;
      const ge = ((xe = N.imageConnections.find((Re) => Re.type === L.type)) == null ? void 0 : xe.id) ?? "";
      for (const Re of N.profiles)
        Re.backendType === L.type && Re.connectionId === L.id && (Re.connectionId = ge);
      L.type === "nai" && ((Ie = Y.value) == null ? void 0 : Ie.id) === L.id && (Y.value = null), L.type === "comfyui" && ((je = C.value) == null ? void 0 : je.id) === L.id && (C.value = null), Pe(t) && t.success(`已删除「${L.name}」并清理本机密钥`);
    }
    return (L, M) => (w(), $("div", _1, [
      M[58] || (M[58] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "API 连接")
        ])
      ], -1)),
      l("section", S1, [
        l("div", C1, [
          l("h3", I1, [
            v(p(ee), {
              name: "sparkles",
              size: 15
            }),
            M[27] || (M[27] = l("span", null, "提示词 LLM", -1))
          ]),
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-llm",
            onClick: P
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              M[28] || (M[28] = l("span", null, "新建渠道", -1))
            ]),
            _: 1
          })
        ]),
        a.value.length === 0 && !d.value ? (w(), we(p(Cn), {
          key: 0,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词 LLM 渠道"
        }, {
          default: Q(() => [
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: P
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                M[29] || (M[29] = l("span", null, "新建渠道", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : a.value.length > 0 ? (w(), $("div", $1, [
          (w(!0), $(ke, null, Ee(a.value, (R) => {
            var ue;
            return w(), $("div", {
              key: R.id,
              class: fe(["ink-list-row", { "ink-list-row--editing": ((ue = d.value) == null ? void 0 : ue.id) === R.id }]),
              "data-ink-llm-id": R.id
            }, [
              l("div", T1, [
                l("div", E1, [
                  l("span", A1, O(R.name), 1),
                  p(N).activeLlmConnectionId === R.id ? (w(), $("span", M1, " 当前默认 ")) : q("", !0),
                  l("span", N1, O(R.mode === "st_main" ? "跟随酒馆主 API" : "自定义反代"), 1),
                  R.mode === "custom" ? (w(), $("span", {
                    key: 1,
                    class: fe([
                      "ink-badge",
                      s(p(li)(R.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, O(s(p(li)(R.id)) ? "已存本机密钥" : "未填密钥"), 3)) : q("", !0)
                ]),
                l("div", z1, [
                  R.mode === "custom" ? (w(), $("span", O1, O(R.baseUrl || "未填 Base URL"), 1)) : q("", !0),
                  R.model ? (w(), $("span", L1, "模型：" + O(R.model), 1)) : q("", !0),
                  l("span", null, O(R.stream ? "流式收齐" : "非流式"), 1),
                  l("span", null, "超时 " + O(Math.round(R.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", R1, [
                p(N).activeLlmConnectionId !== R.id ? (w(), we(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-llm",
                  onClick: (ge) => J(R)
                }, {
                  default: Q(() => [...M[30] || (M[30] = [
                    ye(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : q("", !0),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm",
                  onClick: (ge) => z(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "edit",
                      size: 13
                    }),
                    M[31] || (M[31] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm",
                  onClick: (ge) => V(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "trash",
                      size: 13
                    }),
                    M[32] || (M[32] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, P1);
          }), 128))
        ])) : q("", !0),
        d.value ? (w(), $("div", D1, [
          l("div", V1, [
            l("h4", U1, O(d.value.isNew ? "新建提示词 LLM 渠道" : "编辑提示词 LLM 渠道"), 1),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: D
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", j1, [
            v(p(Ce), {
              modelValue: d.value.name,
              "onUpdate:modelValue": M[0] || (M[0] = (R) => d.value.name = R),
              label: "渠道名称",
              placeholder: "例如：DeepSeek / Claude 反代"
            }, null, 8, ["modelValue"]),
            l("div", H1, [
              M[33] || (M[33] = l("span", { class: "ink-field-label" }, "接入模式", -1)),
              l("div", F1, [
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.mode === "custom" }]),
                  "data-ink-llm-mode": "custom",
                  onClick: M[1] || (M[1] = (R) => d.value.mode = "custom")
                }, " 自定义 OpenAI 兼容反代 ", 2),
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.mode === "st_main" }]),
                  "data-ink-llm-mode": "st_main",
                  onClick: M[2] || (M[2] = (R) => d.value.mode = "st_main")
                }, " 跟随酒馆主 API ", 2)
              ])
            ])
          ]),
          d.value.mode === "st_main" ? (w(), $("div", B1, [
            v(p(ee), {
              name: "info",
              size: 15,
              class: "ink-callout-icon"
            }),
            M[34] || (M[34] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "仅复用酒馆主 API 连接与鉴权，不携带主聊天记录。")
            ], -1))
          ])) : (w(), $("div", J1, [
            v(p(Ce), {
              modelValue: d.value.baseUrl,
              "onUpdate:modelValue": M[3] || (M[3] = (R) => d.value.baseUrl = R),
              type: "url",
              label: "Base URL（OpenAI 兼容地址）",
              placeholder: "https://api.example.com/v1",
              "data-ink-input": "llm-base-url"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: d.value.secret,
              "onUpdate:modelValue": M[4] || (M[4] = (R) => d.value.secret = R),
              type: "password",
              label: "API Key（本机保存）",
              placeholder: "sk-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "llm-secret"
            }, null, 8, ["modelValue"])
          ])),
          l("div", K1, [
            l("div", W1, [
              v(p(Ce), {
                modelValue: d.value.model,
                "onUpdate:modelValue": M[5] || (M[5] = (R) => d.value.model = R),
                label: "模型名称",
                placeholder: "例如：gpt-4o-mini / claude-sonnet-4-5",
                "data-ink-input": "llm-model"
              }, null, 8, ["modelValue"])
            ]),
            v(p(ae), {
              variant: "secondary",
              size: "md",
              loading: y.value,
              "data-ink-action": "fetch-llm-models",
              onClick: F
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "refresh",
                  size: 14
                }),
                M[35] || (M[35] = l("span", null, "拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"]),
            v(p(ae), {
              variant: "secondary",
              size: "md",
              loading: _.value,
              "data-ink-action": "test-llm",
              onClick: re
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "check",
                  size: 14
                }),
                M[36] || (M[36] = l("span", null, "连通性测试", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          x.value.length > 0 ? (w(), we(p(Ge), {
            key: 2,
            "model-value": d.value.model,
            options: x.value,
            label: "从已拉取列表快速选择模型",
            placeholder: "选择一个模型...",
            "onUpdate:modelValue": M[6] || (M[6] = (R) => {
              d.value && (d.value.model = String(R));
            })
          }, null, 8, ["model-value", "options"])) : q("", !0),
          T.value ? (w(), $("div", {
            key: 3,
            class: fe(["ink-callout", T.value.ok ? "ink-callout--accent" : "ink-callout--danger"]),
            "data-ink-llm-test-result": ""
          }, [
            v(p(ee), {
              name: T.value.ok ? "check" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", q1, [
              l("span", null, O(T.value.message), 1)
            ])
          ], 2)) : q("", !0),
          v(p(Ei), {
            modelValue: d.value.stream,
            "onUpdate:modelValue": M[7] || (M[7] = (R) => d.value.stream = R),
            label: "流式接收响应",
            description: "推荐开启，减少网关超时"
          }, null, 8, ["modelValue"]),
          l("div", G1, [
            v(p(Ce), {
              modelValue: d.value.temperature,
              "onUpdate:modelValue": M[8] || (M[8] = (R) => d.value.temperature = R),
              type: "number",
              label: "温度 (Temperature)",
              min: 0,
              max: 2,
              step: "0.1"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: d.value.maxTokens,
              "onUpdate:modelValue": M[9] || (M[9] = (R) => d.value.maxTokens = R),
              type: "number",
              label: "最大输出 Token",
              min: 1,
              max: 1e6,
              step: "128"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: d.value.timeoutSec,
              "onUpdate:modelValue": M[10] || (M[10] = (R) => d.value.timeoutSec = R),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", Y1, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: D
            }, {
              default: Q(() => [...M[37] || (M[37] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm",
              onClick: X
            }, {
              default: Q(() => [...M[38] || (M[38] = [
                ye(" 保存渠道 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ]),
      l("section", Z1, [
        l("div", X1, [
          l("h3", Q1, [
            v(p(ee), {
              name: "image",
              size: 15
            }),
            M[39] || (M[39] = l("span", null, "NovelAI", -1))
          ]),
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-nai",
            onClick: B
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              M[40] || (M[40] = l("span", null, "新建站点", -1))
            ]),
            _: 1
          })
        ]),
        o.value.length === 0 && !Y.value ? (w(), we(p(Cn), {
          key: 0,
          compact: "",
          icon: "image",
          title: "暂无 NovelAI 站点"
        }, {
          default: Q(() => [
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: B
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                M[41] || (M[41] = l("span", null, "新建站点", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : o.value.length > 0 ? (w(), $("div", ey, [
          (w(!0), $(ke, null, Ee(o.value, (R) => {
            var ue;
            return w(), $("div", {
              key: R.id,
              class: fe(["ink-list-row", { "ink-list-row--editing": ((ue = Y.value) == null ? void 0 : ue.id) === R.id }]),
              "data-ink-nai-id": R.id
            }, [
              l("div", ny, [
                l("div", iy, [
                  l("span", ay, O(R.name), 1),
                  f("nai") === R.id ? (w(), $("span", oy, " 默认 ")) : q("", !0),
                  l("span", {
                    class: fe([
                      "ink-badge",
                      s(p(Hn)(R.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, O(s(p(Hn)(R.id)) ? "已存本机密钥" : "未填密钥"), 3)
                ]),
                l("div", ry, [
                  l("span", sy, O(R.endpoint), 1),
                  l("span", null, O(R.autoAppendPath ? "自动补全路径" : "使用完整路径"), 1),
                  l("span", null, "超时 " + O(Math.round(R.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", ly, [
                f("nai") !== R.id ? (w(), we(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-nai",
                  onClick: (ge) => se(R)
                }, {
                  default: Q(() => [...M[42] || (M[42] = [
                    ye(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : q("", !0),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-nai",
                  onClick: (ge) => j(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "edit",
                      size: 13
                    }),
                    M[43] || (M[43] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-nai",
                  onClick: (ge) => me(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "trash",
                      size: 13
                    }),
                    M[44] || (M[44] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, ty);
          }), 128))
        ])) : q("", !0),
        Y.value ? (w(), $("div", dy, [
          l("div", cy, [
            l("h4", uy, O(Y.value.isNew ? "新建 NovelAI 站点" : "编辑 NovelAI 站点"), 1),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: M[11] || (M[11] = (R) => Y.value = null)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", fy, [
            v(p(Ce), {
              modelValue: Y.value.name,
              "onUpdate:modelValue": M[12] || (M[12] = (R) => Y.value.name = R),
              label: "站点名称",
              placeholder: "例如：NovelAI 官方 / 第三方反代站"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: Y.value.endpoint,
              "onUpdate:modelValue": M[13] || (M[13] = (R) => Y.value.endpoint = R),
              type: "url",
              label: "站点地址",
              placeholder: "https://image.novelai.net",
              "data-ink-input": "nai-endpoint"
            }, null, 8, ["modelValue"])
          ]),
          v(p(Ei), {
            modelValue: Y.value.autoAppendPath,
            "onUpdate:modelValue": M[14] || (M[14] = (R) => Y.value.autoAppendPath = R),
            label: "自动补全 /ai/generate-image"
          }, null, 8, ["modelValue"]),
          l("div", py, [
            M[45] || (M[45] = l("span", { class: "ink-endpoint-preview-label" }, "实际请求地址预览", -1)),
            l("span", {
              class: fe(
                te.value.ok ? "ink-endpoint-preview-url" : "ink-endpoint-preview-err"
              )
            }, O(te.value.text), 3)
          ]),
          l("div", my, [
            v(p(Ce), {
              modelValue: Y.value.secret,
              "onUpdate:modelValue": M[15] || (M[15] = (R) => Y.value.secret = R),
              type: "password",
              label: "NovelAI API Key / Persistent Token",
              placeholder: "pst-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "nai-secret"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: Y.value.timeoutSec,
              "onUpdate:modelValue": M[16] || (M[16] = (R) => Y.value.timeoutSec = R),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", gy, [
            v(p(ee), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            M[46] || (M[46] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "第三方兼容站由浏览器直连，需目标站点开启 CORS 跨域或同源反代。")
            ], -1))
          ]),
          l("div", ky, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: M[17] || (M[17] = (R) => Y.value = null)
            }, {
              default: Q(() => [...M[47] || (M[47] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-nai",
              onClick: U
            }, {
              default: Q(() => [...M[48] || (M[48] = [
                ye(" 保存站点 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ]),
      l("section", hy, [
        l("div", vy, [
          l("h3", by, [
            v(p(ee), {
              name: "sliders",
              size: 15
            }),
            M[49] || (M[49] = l("span", null, "ComfyUI", -1))
          ]),
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-comfy",
            onClick: k
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              M[50] || (M[50] = l("span", null, "新建连接", -1))
            ]),
            _: 1
          })
        ]),
        r.value.length === 0 && !C.value ? (w(), we(p(Cn), {
          key: 0,
          compact: "",
          icon: "sliders",
          title: "暂无 ComfyUI 连接"
        }, {
          default: Q(() => [
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: k
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                M[51] || (M[51] = l("span", null, "新建连接", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : r.value.length > 0 ? (w(), $("div", yy, [
          (w(!0), $(ke, null, Ee(r.value, (R) => {
            var ue;
            return w(), $("div", {
              key: R.id,
              class: fe(["ink-list-row", { "ink-list-row--editing": ((ue = C.value) == null ? void 0 : ue.id) === R.id }]),
              "data-ink-comfy-id": R.id
            }, [
              l("div", wy, [
                l("div", _y, [
                  l("span", Sy, O(R.name), 1),
                  f("comfyui") === R.id ? (w(), $("span", Cy, " 默认 ")) : q("", !0),
                  l("span", Iy, O(R.channel === "st_proxy" ? "酒馆代理（免 CORS）" : "浏览器直连"), 1),
                  R.channel === "direct" && R.authHeaderName ? (w(), $("span", {
                    key: 1,
                    class: fe([
                      "ink-badge",
                      s(p(Fn)(R.id)) ? "ink-badge--success" : "ink-badge--muted"
                    ])
                  }, O(s(p(Fn)(R.id)) ? `鉴权头 ${R.authHeaderName}` : "未填鉴权值"), 3)) : q("", !0)
                ]),
                l("div", $y, [
                  l("span", Py, O(R.endpoint), 1),
                  l("span", null, "超时 " + O(Math.round(R.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", Ty, [
                f("comfyui") !== R.id ? (w(), we(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-comfy",
                  onClick: (ge) => se(R)
                }, {
                  default: Q(() => [...M[52] || (M[52] = [
                    ye(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : q("", !0),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-comfy",
                  onClick: (ge) => b(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "edit",
                      size: 13
                    }),
                    M[53] || (M[53] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-comfy",
                  onClick: (ge) => me(R)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "trash",
                      size: 13
                    }),
                    M[54] || (M[54] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, xy);
          }), 128))
        ])) : q("", !0),
        C.value ? (w(), $("div", Ey, [
          l("div", Ay, [
            l("h4", My, O(C.value.isNew ? "新建 ComfyUI 服务器" : "编辑 ComfyUI 服务器"), 1),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: M[18] || (M[18] = (R) => C.value = null)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", Ny, [
            v(p(Ce), {
              modelValue: C.value.name,
              "onUpdate:modelValue": M[19] || (M[19] = (R) => C.value.name = R),
              label: "连接名称",
              placeholder: "例如：本机 ComfyUI / 远端租卡机"
            }, null, 8, ["modelValue"]),
            l("div", zy, [
              M[55] || (M[55] = l("span", { class: "ink-field-label" }, "连接通道", -1)),
              l("div", Oy, [
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": C.value.channel === "st_proxy" }]),
                  "data-ink-comfy-channel": "st_proxy",
                  onClick: M[20] || (M[20] = (R) => C.value.channel = "st_proxy")
                }, " 酒馆代理（默认推荐） ", 2),
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": C.value.channel === "direct" }]),
                  "data-ink-comfy-channel": "direct",
                  onClick: M[21] || (M[21] = (R) => C.value.channel = "direct")
                }, " 浏览器直连 ", 2)
              ])
            ])
          ]),
          l("div", {
            class: fe(["ink-callout", C.value.channel === "st_proxy" ? "ink-callout--info" : "ink-callout--warning"])
          }, [
            v(p(ee), {
              name: C.value.channel === "st_proxy" ? "info" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", Ly, [
              C.value.channel === "st_proxy" ? (w(), $("span", Ry, " 经酒馆服务端代理转发，无需在 ComfyUI 开启跨域。 ")) : (w(), $("span", Dy, " 需 ComfyUI 开启 --enable-cors-header；取消时按 prompt_id 精准撤回，不误删他人任务。 "))
            ])
          ], 2),
          l("div", Vy, [
            v(p(Ce), {
              modelValue: C.value.endpoint,
              "onUpdate:modelValue": M[22] || (M[22] = (R) => C.value.endpoint = R),
              type: "url",
              label: "ComfyUI 服务器地址",
              placeholder: "http://127.0.0.1:8188",
              "data-ink-input": "comfy-endpoint"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: C.value.timeoutSec,
              "onUpdate:modelValue": M[23] || (M[23] = (R) => C.value.timeoutSec = R),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          C.value.channel === "direct" ? (w(), $("div", Uy, [
            v(p(Ce), {
              modelValue: C.value.authHeaderName,
              "onUpdate:modelValue": M[24] || (M[24] = (R) => C.value.authHeaderName = R),
              label: "自定义鉴权请求头名称（可选）",
              placeholder: "例如：Authorization 或 X-API-Key",
              "data-ink-input": "comfy-auth-header"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: C.value.secret,
              "onUpdate:modelValue": M[25] || (M[25] = (R) => C.value.secret = R),
              type: "password",
              label: "本机鉴权值（可选）",
              placeholder: "Bearer xxx 或密钥值",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "comfy-secret"
            }, null, 8, ["modelValue"])
          ])) : q("", !0),
          l("div", jy, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: M[26] || (M[26] = (R) => C.value = null)
            }, {
              default: Q(() => [...M[56] || (M[56] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-comfy",
              onClick: E
            }, {
              default: Q(() => [...M[57] || (M[57] = [
                ye(" 保存连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ])
    ]));
  }
}), Fy = {
  class: "ink-page",
  "data-ink-page": "debug"
}, By = { class: "ink-filter-bar" }, Jy = {
  class: "ink-filter-pills",
  role: "tablist",
  "aria-label": "日志类型筛选"
}, Ky = ["aria-selected", "data-ink-log-filter", "onClick"], Wy = { class: "ink-filter-count" }, qy = {
  key: 1,
  class: "ink-log-list",
  "data-ink-log-list": ""
}, Gy = ["data-ink-log-id", "data-ink-log-kind", "data-ink-log-status"], Yy = ["aria-expanded", "onClick", "onKeydown"], Zy = { class: "ink-log-summary-main" }, Xy = { class: "ink-log-summary-top" }, Qy = { class: "ink-log-time" }, ex = {
  key: 0,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, tx = {
  key: 1,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, nx = {
  key: 0,
  class: "ink-log-error-line"
}, ix = {
  key: 0,
  class: "ink-log-detail",
  "data-ink-log-detail": ""
}, ax = { class: "ink-kv-grid" }, ox = { class: "ink-kv-item" }, rx = { class: "ink-kv-value" }, sx = { class: "ink-kv-item" }, lx = { class: "ink-kv-value" }, dx = { class: "ink-kv-item" }, cx = { class: "ink-kv-value" }, ux = {
  key: 0,
  class: "ink-think-block",
  "data-ink-think-block": ""
}, fx = { class: "ink-think-label" }, px = { class: "ink-think-text" }, mx = { class: "ink-detail-block" }, gx = { class: "ink-code-block" }, kx = {
  key: 1,
  class: "ink-detail-block"
}, hx = { class: "ink-code-block" }, vx = {
  key: 2,
  class: "ink-detail-block"
}, bx = { class: "ink-code-block" }, yx = {
  key: 3,
  class: "ink-detail-block"
}, xx = { class: "ink-code-block" }, wx = { class: "ink-kv-grid" }, _x = { class: "ink-kv-item" }, Sx = { class: "ink-kv-value" }, Cx = { class: "ink-kv-item" }, Ix = { class: "ink-kv-value" }, $x = { class: "ink-kv-item" }, Px = { class: "ink-kv-value" }, Tx = {
  key: 0,
  class: "ink-kv-item"
}, Ex = { class: "ink-kv-value" }, Ax = {
  key: 1,
  class: "ink-kv-item"
}, Mx = { class: "ink-kv-value" }, Nx = {
  key: 0,
  class: "ink-detail-block"
}, zx = { class: "ink-code-block" }, Ox = {
  key: 1,
  class: "ink-detail-block"
}, Lx = { class: "ink-code-block" }, Rx = /* @__PURE__ */ Ve({
  __name: "DebugLogPage",
  setup(e) {
    const t = En(), n = /* @__PURE__ */ pe("all"), i = /* @__PURE__ */ st({}), a = le(() => {
      let T = 0, x = 0, P = 0;
      for (const z of ut)
        z.kind === "llm" && (T += 1), z.kind === "image" && (x += 1), z.status === "error" && (P += 1);
      return { all: ut.length, llm: T, image: x, error: P };
    }), o = le(() => [
      { id: "all", label: "全部", count: a.value.all },
      { id: "llm", label: "LLM 写词", count: a.value.llm },
      { id: "image", label: "生图", count: a.value.image },
      { id: "error", label: "仅报错", count: a.value.error }
    ]), r = le(() => {
      const T = [...ut].reverse();
      return n.value === "all" ? T : n.value === "llm" ? T.filter((x) => x.kind === "llm") : n.value === "image" ? T.filter((x) => x.kind === "image") : T.filter((x) => x.status === "error");
    });
    function s(T) {
      i[T] = !i[T];
    }
    function c() {
      Vh();
      for (const T of Object.keys(i))
        delete i[T];
      t.info("已清空调试日志");
    }
    async function f(T) {
      try {
        const x = Uh(T.id);
        await qn(x) ? t.success("已复制脱敏诊断 JSON") : t.error("剪贴板不可用，复制失败");
      } catch (x) {
        t.error(x instanceof Error ? x.message : "导出诊断日志失败");
      }
    }
    function d(T) {
      const x = new Date(T), P = (z, D = 2) => String(z).padStart(D, "0");
      return `${P(x.getHours())}:${P(x.getMinutes())}:${P(x.getSeconds())}.${P(x.getMilliseconds(), 3)}`;
    }
    function m(T) {
      if (T === void 0) return "";
      if (typeof T == "string") return T;
      try {
        return JSON.stringify(T, null, 2);
      } catch {
        return String(T);
      }
    }
    const y = {
      running: "进行中",
      success: "成功",
      cancelled: "已取消",
      error: "失败"
    }, _ = {
      running: "ink-badge--info",
      success: "ink-badge--success",
      cancelled: "ink-badge--muted",
      error: "ink-badge--danger"
    };
    return (T, x) => (w(), $("div", Fy, [
      x[18] || (x[18] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "调试日志")
        ])
      ], -1)),
      l("div", By, [
        l("div", Jy, [
          (w(!0), $(ke, null, Ee(o.value, (P) => (w(), $("button", {
            key: P.id,
            type: "button",
            role: "tab",
            class: fe(["ink-filter-pill", { "ink-filter-pill--active": n.value === P.id }]),
            "aria-selected": n.value === P.id ? "true" : "false",
            "data-ink-log-filter": P.id,
            onClick: (z) => n.value = P.id
          }, [
            l("span", null, O(P.label), 1),
            l("span", Wy, O(P.count), 1)
          ], 10, Ky))), 128))
        ]),
        v(p(ae), {
          variant: "ghost",
          size: "sm",
          disabled: p(ut).length === 0,
          "data-ink-action": "clear-logs",
          onClick: c
        }, {
          default: Q(() => [
            v(p(ee), {
              name: "trash",
              size: 13
            }),
            x[1] || (x[1] = l("span", null, "清空日志", -1))
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      r.value.length === 0 ? (w(), we(p(Cn), {
        key: 0,
        icon: "terminal",
        title: p(ut).length === 0 ? "暂无调用日志" : "当前筛选无日志"
      }, null, 8, ["title"])) : (w(), $("div", qy, [
        (w(!0), $(ke, null, Ee(r.value, (P) => (w(), $("div", {
          key: P.id,
          class: "ink-log-item",
          "data-ink-log-id": P.id,
          "data-ink-log-kind": P.kind,
          "data-ink-log-status": P.status
        }, [
          l("div", {
            class: "ink-log-summary",
            role: "button",
            tabindex: "0",
            "aria-expanded": i[P.id] ? "true" : "false",
            "data-ink-action": "toggle-log",
            onClick: (z) => s(P.id),
            onKeydown: [
              Jn(qe((z) => s(P.id), ["prevent"]), ["enter"]),
              Jn(qe((z) => s(P.id), ["prevent"]), ["space"])
            ]
          }, [
            l("div", Zy, [
              l("div", Xy, [
                l("span", Qy, O(d(P.timestamp)), 1),
                l("span", {
                  class: fe(["ink-badge", P.kind === "llm" ? "ink-badge--accent" : "ink-badge--info"])
                }, O(P.kind === "llm" ? "LLM 写词" : "生图"), 3),
                l("span", {
                  class: fe(["ink-badge", _[P.status]])
                }, O(y[P.status]), 3),
                P.messageId !== void 0 ? (w(), $("span", ex, " #" + O(P.messageId) + O(P.swipeId !== void 0 ? ` · swipe ${P.swipeId}` : ""), 1)) : q("", !0),
                P.durationMs !== void 0 ? (w(), $("span", tx, O(P.durationMs) + "ms ", 1)) : q("", !0),
                P.httpStatus !== void 0 ? (w(), $("span", {
                  key: 2,
                  class: fe(["ink-badge ink-badge--mono", P.httpStatus >= 400 ? "ink-badge--danger" : "ink-badge--muted"])
                }, " HTTP " + O(P.httpStatus), 3)) : q("", !0)
              ]),
              P.errorSummary ? (w(), $("div", nx, O(P.errorSummary), 1)) : q("", !0)
            ]),
            l("div", {
              class: "ink-log-summary-right",
              onClick: x[0] || (x[0] = qe(() => {
              }, ["stop"]))
            }, [
              v(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "copy-log-json",
                onClick: (z) => f(P)
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "copy",
                    size: 13
                  }),
                  x[2] || (x[2] = l("span", null, "复制脱敏诊断 JSON", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              v(p(ee), {
                name: "chevron-down",
                size: 15,
                class: fe(["ink-collapse-chevron", { "ink-collapse-chevron--open": i[P.id] }])
              }, null, 8, ["class"])
            ])
          ], 40, Yy),
          i[P.id] ? (w(), $("div", ix, [
            P.kind === "llm" && P.llmDetail ? (w(), $(ke, { key: 0 }, [
              l("div", ax, [
                l("div", ox, [
                  x[3] || (x[3] = l("span", { class: "ink-kv-label" }, "请求 URL", -1)),
                  l("span", rx, O(P.llmDetail.url), 1)
                ]),
                l("div", sx, [
                  x[4] || (x[4] = l("span", { class: "ink-kv-label" }, "模型", -1)),
                  l("span", lx, O(P.llmDetail.model || "未记录"), 1)
                ]),
                l("div", dx, [
                  x[5] || (x[5] = l("span", { class: "ink-kv-label" }, "传输模式", -1)),
                  l("span", cx, O(P.llmDetail.stream ? "流式 (SSE)" : "非流式"), 1)
                ])
              ]),
              P.llmDetail.thinkContent ? (w(), $("div", ux, [
                l("span", fx, [
                  v(p(ee), {
                    name: "sparkles",
                    size: 13
                  }),
                  x[6] || (x[6] = l("span", null, "思考模型 <think> 原文（已自动剥离，不影响草稿解析）", -1))
                ]),
                l("pre", px, O(P.llmDetail.thinkContent), 1)
              ])) : q("", !0),
              l("div", mx, [
                x[7] || (x[7] = l("span", { class: "ink-detail-label" }, "发送消息 (messages)", -1)),
                l("pre", gx, O(m(P.llmDetail.messages)), 1)
              ]),
              P.llmDetail.rawResponse !== void 0 ? (w(), $("div", kx, [
                x[8] || (x[8] = l("span", { class: "ink-detail-label" }, "模型原始回复 (rawResponse)", -1)),
                l("pre", hx, O(P.llmDetail.rawResponse), 1)
              ])) : q("", !0),
              P.llmDetail.parsedDraft !== void 0 ? (w(), $("div", vx, [
                x[9] || (x[9] = l("span", { class: "ink-detail-label" }, "解析后的结构化草稿 (parsedDraft)", -1)),
                l("pre", bx, O(m(P.llmDetail.parsedDraft)), 1)
              ])) : q("", !0),
              P.llmDetail.errorRaw ? (w(), $("div", yx, [
                x[10] || (x[10] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", xx, O(P.llmDetail.errorRaw), 1)
              ])) : q("", !0)
            ], 64)) : P.kind === "image" && P.imageDetail ? (w(), $(ke, { key: 1 }, [
              l("div", wx, [
                l("div", _x, [
                  x[11] || (x[11] = l("span", { class: "ink-kv-label" }, "后端", -1)),
                  l("span", Sx, O(P.imageDetail.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
                ]),
                l("div", Cx, [
                  x[12] || (x[12] = l("span", { class: "ink-kv-label" }, "地址与通道", -1)),
                  l("span", Ix, [
                    ye(O(P.imageDetail.endpoint) + " ", 1),
                    P.imageDetail.channel ? (w(), $(ke, { key: 0 }, [
                      ye(" (" + O(P.imageDetail.channel === "st_proxy" ? "酒馆代理" : "浏览器直连") + ") ", 1)
                    ], 64)) : q("", !0)
                  ])
                ]),
                l("div", $x, [
                  x[13] || (x[13] = l("span", { class: "ink-kv-label" }, "模型 / 工作流", -1)),
                  l("span", Px, O(P.imageDetail.modelOrWorkflow || "未记录"), 1)
                ]),
                P.imageDetail.responseFormat ? (w(), $("div", Tx, [
                  x[14] || (x[14] = l("span", { class: "ink-kv-label" }, "响应格式", -1)),
                  l("span", Ex, O(P.imageDetail.responseFormat), 1)
                ])) : q("", !0),
                P.imageDetail.savedPath ? (w(), $("div", Ax, [
                  x[15] || (x[15] = l("span", { class: "ink-kv-label" }, "落盘路径", -1)),
                  l("span", Mx, O(P.imageDetail.savedPath), 1)
                ])) : q("", !0)
              ]),
              P.imageDetail.payload !== void 0 ? (w(), $("div", Nx, [
                x[16] || (x[16] = l("span", { class: "ink-detail-label" }, "实际发送 Payload（已脱敏）", -1)),
                l("pre", zx, O(m(P.imageDetail.payload)), 1)
              ])) : q("", !0),
              P.imageDetail.errorRaw ? (w(), $("div", Ox, [
                x[17] || (x[17] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", Lx, O(P.imageDetail.errorRaw), 1)
              ])) : q("", !0)
            ], 64)) : q("", !0)
          ])) : q("", !0)
        ], 8, Gy))), 128))
      ]))
    ]));
  }
}), Dx = {
  class: "ink-page",
  "data-ink-page": "gallery"
}, Vx = { class: "ink-page-header" }, Ux = { class: "ink-page-actions" }, jx = {
  key: 0,
  class: "ink-filter-count"
}, Hx = { class: "ink-gallery-toolbar" }, Fx = { class: "ink-gallery-toolbar-top" }, Bx = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "画廊范围"
}, Jx = ["aria-selected"], Kx = { class: "ink-filter-count" }, Wx = ["aria-selected"], qx = { class: "ink-filter-count" }, Gx = ["aria-selected"], Yx = { class: "ink-filter-count" }, Zx = { class: "ink-gallery-search" }, Xx = { class: "ink-gallery-filters" }, Qx = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert"
}, e0 = { class: "ink-callout-body" }, t0 = {
  key: 1,
  class: "ink-gallery-loading",
  role: "status"
}, n0 = {
  key: 3,
  class: "ink-gallery-grid",
  "data-ink-gallery-grid": ""
}, i0 = ["data-ink-history-id"], a0 = ["onClick", "onKeydown"], o0 = ["src", "alt", "onError"], r0 = {
  key: 1,
  class: "ink-gallery-broken",
  "data-ink-history-broken": ""
}, s0 = {
  key: 2,
  class: "ink-gallery-source-badge"
}, l0 = ["aria-label", "title", "onClick"], d0 = { class: "ink-gallery-foot" }, c0 = ["title"], u0 = { class: "ink-gallery-time" }, f0 = /* @__PURE__ */ Ve({
  __name: "GalleryPage",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = /* @__PURE__ */ pe("all"), a = /* @__PURE__ */ pe("__all__"), o = /* @__PURE__ */ pe("__all__"), r = /* @__PURE__ */ pe("__all__"), s = /* @__PURE__ */ pe(""), c = /* @__PURE__ */ st({});
    Er(() => {
      !cn.value && !Tn.value && Vi().catch(() => {
      });
    });
    const f = le(() => {
      if (vi.value) return vi.value;
      const C = at();
      return C ? gt(C) : "";
    }), d = le(() => {
      var k, b;
      const C = /* @__PURE__ */ new Map();
      for (const E of N.stylePresets)
        C.set(E.id, { label: E.name, thumbnail: E.coverImage });
      for (const E of $e) {
        const se = E.stylePresetId ?? ((k = E.paramsSnapshot) == null ? void 0 : k.stylePresetId);
        !se || C.has(se) || C.set(se, {
          label: E.stylePresetName ?? ((b = E.paramsSnapshot) == null ? void 0 : b.stylePresetName) ?? se
        });
      }
      return [
        { value: "__all__", label: "全部画风" },
        ...Array.from(C.entries()).map(([E, se]) => ({
          value: E,
          label: se.label,
          thumbnail: se.thumbnail
        }))
      ];
    }), m = le(() => {
      const C = /* @__PURE__ */ new Map();
      for (const k of N.profiles)
        C.set(k.id, k.name);
      for (const k of $e)
        !k.profileId || C.has(k.profileId) || C.set(k.profileId, k.profileName || k.profileId);
      return [
        { value: "__all__", label: "全部方案" },
        ...Array.from(C.entries()).map(([k, b]) => ({ value: k, label: b }))
      ];
    }), y = [
      { value: "__all__", label: "全部后端" },
      { value: "nai", label: "NovelAI" },
      { value: "comfyui", label: "ComfyUI" }
    ], _ = le(
      () => $e.reduce((C, k) => C + (k.starred ? 1 : 0), 0)
    ), T = le(() => $e.length - _.value), x = le(() => {
      const C = f.value;
      return C ? $e.reduce((k, b) => k + (b.chatId === C ? 1 : 0), 0) : 0;
    }), P = le(() => {
      const C = new Set($e.map((k) => k.id));
      return Object.keys(c).filter((k) => c[k] && C.has(k));
    }), z = le(() => {
      const C = s.value.trim().toLowerCase(), k = f.value;
      return $e.filter((b) => {
        var E, se;
        return !(i.value === "starred" && !b.starred || i.value === "chat" && (!k || b.chatId !== k) || a.value !== "__all__" && (b.stylePresetId ?? ((E = b.paramsSnapshot) == null ? void 0 : E.stylePresetId) ?? "") !== a.value || o.value !== "__all__" && b.profileId !== o.value || r.value !== "__all__" && b.backendType !== r.value || C && ![
          b.finalPromptSnapshot.positive,
          b.finalPromptSnapshot.nl ?? "",
          b.finalPromptSnapshot.negative,
          b.quote ?? "",
          b.stylePresetName ?? ((se = b.paramsSnapshot) == null ? void 0 : se.stylePresetName) ?? "",
          b.profileName,
          b.seed !== void 0 ? String(b.seed) : ""
        ].join(`
`).toLowerCase().includes(C));
      });
    }), D = le(
      () => i.value !== "all" || a.value !== "__all__" || o.value !== "__all__" || r.value !== "__all__" || s.value.trim().length > 0
    );
    function H() {
      i.value = "all", a.value = "__all__", o.value = "__all__", r.value = "__all__", s.value = "";
    }
    function X(C) {
      c[C] = !0;
    }
    function J(C) {
      Sh(z.value, C.id);
    }
    function V(C, k) {
      C.target === C.currentTarget && (C.preventDefault(), J(k));
    }
    async function F(C) {
      try {
        await oc(C);
      } catch (k) {
        t.error(k instanceof Error ? k.message : "操作失败");
      }
    }
    async function re() {
      const C = P.value;
      if (!(C.length === 0 || !await n({
        title: "清理失效记录",
        message: `确定清理 ${C.length} 条加载失败的记录吗？仅清理画廊记录，不删除原图文件。`,
        confirmText: "确认清理",
        danger: !0
      })))
        try {
          const b = await rc(C);
          for (const E of C) delete c[E];
          t.success(`已清理 ${b} 条失效记录`);
        } catch (b) {
          t.error(b instanceof Error ? b.message : "清理失败");
        }
    }
    async function Y() {
      if (!(T.value === 0 || !await n({
        title: "清空未收藏记录",
        message: `将清理 ${T.value} 条未收藏记录，保留已收藏项。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const k = await Gs({ keepStarred: !0 });
          for (const b of Object.keys(c)) delete c[b];
          t.success(`已清理 ${k} 条未收藏记录`);
        } catch (k) {
          t.error(k instanceof Error ? k.message : "清空失败");
        }
    }
    async function te() {
      if (!($e.length === 0 || !await n({
        title: "清空全部记录",
        message: `将清理全部 ${$e.length} 条画廊记录（含已收藏）。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const k = await Gs({ keepStarred: !1 });
          for (const b of Object.keys(c)) delete c[b];
          t.success(`已清空 ${k} 条记录`);
        } catch (k) {
          t.error(k instanceof Error ? k.message : "清空失败");
        }
    }
    function B() {
      Vi({ force: !0 }).catch(() => {
      });
    }
    function j(C) {
      var k;
      return C.stylePresetName || ((k = C.paramsSnapshot) == null ? void 0 : k.stylePresetName) || C.profileName || (C.backendType === "nai" ? "NovelAI" : "ComfyUI");
    }
    function U(C) {
      const k = Date.now() - C;
      if (k >= 0 && k < 6e4) return "刚刚";
      if (k >= 0 && k < 36e5) return `${Math.floor(k / 6e4)} 分钟前`;
      const b = new Date(C);
      if (Number.isNaN(b.getTime())) return "";
      const E = (me) => String(me).padStart(2, "0"), se = /* @__PURE__ */ new Date();
      return b.getFullYear() === se.getFullYear() && b.getMonth() === se.getMonth() && b.getDate() === se.getDate() ? `${E(b.getHours())}:${E(b.getMinutes())}` : `${E(b.getMonth() + 1)}-${E(b.getDate())} ${E(b.getHours())}:${E(b.getMinutes())}`;
    }
    return (C, k) => (w(), $("div", Dx, [
      l("header", Vx, [
        k[12] || (k[12] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "历史画廊")
        ], -1)),
        l("div", Ux, [
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: P.value.length === 0,
            "data-ink-action": "clean-broken",
            onClick: re
          }, {
            default: Q(() => [
              k[9] || (k[9] = l("span", null, "清理失效", -1)),
              P.value.length > 0 ? (w(), $("span", jx, " (" + O(P.value.length) + ") ", 1)) : q("", !0)
            ]),
            _: 1
          }, 8, ["disabled"]),
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: T.value === 0,
            "data-ink-action": "clear-unstarred",
            onClick: Y
          }, {
            default: Q(() => [...k[10] || (k[10] = [
              l("span", null, "清空未收藏", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: p($e).length === 0,
            "data-ink-action": "clear-all",
            onClick: te
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "trash",
                size: 13
              }),
              k[11] || (k[11] = l("span", null, "清空全部", -1))
            ]),
            _: 1
          }, 8, ["disabled"])
        ])
      ]),
      l("div", Hx, [
        l("div", Fx, [
          l("div", Bx, [
            l("button", {
              type: "button",
              role: "tab",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "all" }]),
              "aria-selected": i.value === "all" ? "true" : "false",
              "data-ink-gallery-scope": "all",
              onClick: k[0] || (k[0] = (b) => i.value = "all")
            }, [
              k[13] || (k[13] = l("span", null, "全部", -1)),
              l("span", Kx, "(" + O(p($e).length) + ")", 1)
            ], 10, Jx),
            l("button", {
              type: "button",
              role: "tab",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
              "aria-selected": i.value === "chat" ? "true" : "false",
              "data-ink-gallery-scope": "chat",
              onClick: k[1] || (k[1] = (b) => i.value = "chat")
            }, [
              k[14] || (k[14] = l("span", null, "当前聊天", -1)),
              l("span", qx, "(" + O(x.value) + ")", 1)
            ], 10, Wx),
            l("button", {
              type: "button",
              role: "tab",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "starred" }]),
              "aria-selected": i.value === "starred" ? "true" : "false",
              "data-ink-gallery-scope": "starred",
              onClick: k[2] || (k[2] = (b) => i.value = "starred")
            }, [
              k[15] || (k[15] = l("span", null, "已收藏", -1)),
              l("span", Yx, "(" + O(_.value) + ")", 1)
            ], 10, Gx)
          ]),
          l("div", Zx, [
            v(p(Ce), {
              modelValue: s.value,
              "onUpdate:modelValue": k[3] || (k[3] = (b) => s.value = b),
              size: "sm",
              placeholder: "搜索提示词、原句、画风、Seed...",
              "data-ink-input": "gallery-search"
            }, {
              prefix: Q(() => [
                v(p(ee), {
                  name: "search",
                  size: 13
                })
              ]),
              _: 1
            }, 8, ["modelValue"])
          ])
        ]),
        l("div", Xx, [
          v(p(Ge), {
            modelValue: a.value,
            "onUpdate:modelValue": k[4] || (k[4] = (b) => a.value = b),
            size: "sm",
            options: d.value,
            "data-ink-filter": "gallery-style"
          }, null, 8, ["modelValue", "options"]),
          v(p(Ge), {
            modelValue: o.value,
            "onUpdate:modelValue": k[5] || (k[5] = (b) => o.value = b),
            size: "sm",
            options: m.value,
            "data-ink-filter": "gallery-profile"
          }, null, 8, ["modelValue", "options"]),
          v(p(Ge), {
            modelValue: r.value,
            "onUpdate:modelValue": k[6] || (k[6] = (b) => r.value = b),
            size: "sm",
            options: y,
            "data-ink-filter": "gallery-backend"
          }, null, 8, ["modelValue"])
        ])
      ]),
      p(Di) ? (w(), $("div", Qx, [
        v(p(ee), {
          name: "alert",
          size: 15,
          class: "ink-callout-icon"
        }),
        l("div", e0, [
          l("span", null, O(p(Di)), 1)
        ]),
        v(p(ae), {
          variant: "secondary",
          size: "sm",
          "data-ink-action": "retry-load-history",
          onClick: B
        }, {
          default: Q(() => [...k[16] || (k[16] = [
            ye(" 重试 ", -1)
          ])]),
          _: 1
        })
      ])) : q("", !0),
      p(Tn) && p($e).length === 0 ? (w(), $("div", t0, [...k[17] || (k[17] = [
        l("span", {
          class: "ink-spinner",
          "aria-hidden": "true"
        }, null, -1),
        l("span", null, "加载中…", -1)
      ])])) : z.value.length === 0 ? (w(), we(p(Cn), {
        key: 2,
        icon: "image",
        title: p($e).length === 0 ? "还没有生成记录" : "没有匹配的图片",
        description: p($e).length === 0 ? "生成插图或试画预览后会自动归档到这里。" : "调整筛选条件或关键词试试。"
      }, {
        default: Q(() => [
          D.value ? (w(), we(p(ae), {
            key: 0,
            variant: "secondary",
            size: "sm",
            onClick: H
          }, {
            default: Q(() => [...k[18] || (k[18] = [
              ye(" 重置筛选 ", -1)
            ])]),
            _: 1
          })) : q("", !0)
        ]),
        _: 1
      }, 8, ["title", "description"])) : (w(), $("div", n0, [
        (w(!0), $(ke, null, Ee(z.value, (b) => (w(), $("article", {
          key: b.id,
          class: "ink-gallery-card",
          "data-ink-history-id": b.id
        }, [
          l("div", {
            class: "ink-gallery-media",
            role: "button",
            tabindex: "0",
            "data-ink-action": "open-history-item",
            onClick: (E) => J(b),
            onKeydown: [
              Jn((E) => V(E, b), ["enter"]),
              Jn((E) => V(E, b), ["space"])
            ]
          }, [
            c[b.id] ? (w(), $("div", r0, [
              v(p(ee), {
                name: "image",
                size: 22
              }),
              k[19] || (k[19] = l("span", null, "原图已移除", -1))
            ])) : (w(), $("img", {
              key: 0,
              class: "ink-gallery-img",
              src: b.path,
              alt: b.quote || j(b),
              loading: "lazy",
              onError: (E) => X(b.id)
            }, null, 40, o0)),
            b.source === "style-preview" ? (w(), $("span", s0, " 试画 ")) : q("", !0),
            l("button", {
              type: "button",
              class: fe(["ink-gallery-star-btn", { "ink-gallery-star-btn--active": b.starred }]),
              "data-ink-action": "toggle-star",
              "aria-label": b.starred ? "取消收藏" : "收藏",
              title: b.starred ? "取消收藏" : "收藏",
              onClick: qe((E) => F(b.id), ["stop"]),
              onKeydown: [
                k[7] || (k[7] = Jn(qe(() => {
                }, ["stop"]), ["enter"])),
                k[8] || (k[8] = Jn(qe(() => {
                }, ["stop"]), ["space"]))
              ]
            }, [
              v(p(ee), {
                name: b.starred ? "star-filled" : "star",
                size: 14
              }, null, 8, ["name"])
            ], 42, l0)
          ], 40, a0),
          l("div", d0, [
            l("span", {
              class: "ink-gallery-title",
              title: j(b)
            }, O(j(b)), 9, c0),
            l("span", u0, O(U(b.createdAt)), 1)
          ])
        ], 8, i0))), 128))
      ]))
    ]));
  }
}), p0 = {
  class: "ink-page",
  "data-ink-page": "presets"
}, m0 = {
  key: 0,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "llm"
}, g0 = { class: "ink-section-head" }, k0 = { class: "ink-page-actions" }, h0 = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "llm"
}, v0 = { class: "ink-editor-head" }, b0 = { class: "ink-editor-foot" }, y0 = {
  key: 2,
  class: "ink-list"
}, x0 = ["data-ink-llm-preset-id"], w0 = { class: "ink-list-main" }, _0 = { class: "ink-list-title-line" }, S0 = { class: "ink-list-title" }, C0 = { class: "ink-badge ink-badge--info" }, I0 = {
  key: 0,
  class: "ink-badge ink-badge--muted"
}, $0 = {
  key: 0,
  class: "ink-list-meta"
}, P0 = { class: "ink-list-actions" }, T0 = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "llm-preset"
}, E0 = { class: "ink-editor-head" }, A0 = { class: "ink-editor-title" }, M0 = { class: "ink-editor-grid ink-editor-grid--2" }, N0 = { class: "ink-editor-foot" }, z0 = {
  class: "ink-collapse",
  "data-ink-protocol-section": ""
}, O0 = ["aria-expanded"], L0 = {
  key: 0,
  class: "ink-collapse-body"
}, R0 = { class: "ink-section-head" }, D0 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "协议模式"
}, V0 = {
  class: "ink-code-block",
  "data-ink-protocol-preview": ""
}, U0 = {
  key: 1,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "style"
}, j0 = { class: "ink-section-head" }, H0 = { class: "ink-page-actions" }, F0 = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "style"
}, B0 = { class: "ink-editor-head" }, J0 = { class: "ink-editor-foot" }, K0 = {
  key: 2,
  class: "ink-style-grid",
  "data-ink-style-grid": ""
}, W0 = ["data-ink-style-preset-id"], q0 = ["aria-label", "onClick", "onKeydown"], G0 = ["src", "alt", "onError"], Y0 = {
  key: 1,
  class: "ink-style-cover-placeholder",
  "data-ink-style-placeholder": ""
}, Z0 = {
  key: 2,
  class: "ink-style-builtin-badge"
}, X0 = { class: "ink-style-card-foot" }, Q0 = ["title"], ew = { class: "ink-style-card-actions" }, tw = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "style-preset"
}, nw = { class: "ink-editor-head" }, iw = { class: "ink-editor-title" }, aw = {
  class: "ink-media-field",
  "data-ink-style-cover-editor": ""
}, ow = { class: "ink-media-editor-row" }, rw = { class: "ink-media-thumb ink-media-thumb--cover" }, sw = ["src", "alt"], lw = {
  key: 1,
  class: "ink-media-thumb-empty"
}, dw = { class: "ink-media-actions" }, cw = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "style-cover"
}, uw = {
  key: 0,
  class: "ink-history-picker-empty"
}, fw = {
  key: 1,
  class: "ink-history-picker-empty"
}, pw = {
  key: 2,
  class: "ink-history-picker-grid"
}, mw = ["data-ink-picker-entry-id", "onClick"], gw = ["src", "alt"], kw = { class: "ink-editor-foot" }, hw = /* @__PURE__ */ Ve({
  __name: "PresetsPage",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = /* @__PURE__ */ pe("llm"), a = le(() => [
      { id: "llm", label: "提示词预设", icon: "sparkles", badge: N.llmPresets.length },
      { id: "style", label: "画风预设", icon: "palette", badge: N.stylePresets.length }
    ]), o = [
      { value: "nai", label: "NovelAI (V4.5 / V5)" },
      { value: "anima", label: "ComfyUI Anima（混合）" },
      { value: "moss", label: "ComfyUI Moss（自然语言）" },
      { value: "custom", label: "自定义 / 通用" }
    ], r = /* @__PURE__ */ pe(null), s = /* @__PURE__ */ pe(!1), c = /* @__PURE__ */ pe("manual"), f = /* @__PURE__ */ pe(!1), d = /* @__PURE__ */ pe(""), m = /* @__PURE__ */ pe(null), y = le(
      () => uc(c.value)
    );
    function _() {
      r.value = {
        id: wt("llm-preset"),
        isNew: !0,
        name: `提示词预设 ${N.llmPresets.length + 1}`,
        note: "",
        targetHint: "custom",
        systemRules: "",
        extraRules: "",
        contextTemplate: "阅读本楼正文与前文，只为选定原句生成画面；角色用 @角色名 引用，不要复述静态外貌。"
      };
    }
    function T(A) {
      r.value = {
        id: A.id,
        isNew: !1,
        builtin: A.builtin,
        name: A.name,
        note: A.note ?? "",
        targetHint: A.targetHint,
        systemRules: A.systemRules,
        extraRules: A.extraRules,
        contextTemplate: A.contextTemplate
      };
    }
    function x(A) {
      var I;
      const S = {
        id: wt("llm-preset"),
        name: `${A.name}（副本）`,
        ...(I = A.note) != null && I.trim() ? { note: A.note.trim() } : {},
        targetHint: A.targetHint,
        systemRules: A.systemRules,
        extraRules: A.extraRules,
        contextTemplate: A.contextTemplate
      };
      N.llmPresets.push(S), Pe(t) && t.success(`已复制「${S.name}」`);
    }
    function P() {
      const A = r.value;
      if (!A) return;
      const S = A.note.trim(), I = {
        id: A.id,
        name: A.name.trim() || "未命名预设",
        ...S ? { note: S } : {},
        ...A.builtin ? { builtin: !0 } : {},
        targetHint: A.targetHint,
        systemRules: A.systemRules,
        extraRules: A.extraRules,
        contextTemplate: A.contextTemplate
      }, oe = N.llmPresets.findIndex((G) => G.id === I.id), W = oe >= 0 ? { ...N.llmPresets[oe] } : null;
      if (oe >= 0 ? N.llmPresets.splice(oe, 1, I) : N.llmPresets.push(I), !Pe(t)) {
        if (W && oe >= 0)
          N.llmPresets.splice(oe, 1, W);
        else if (oe === -1) {
          const G = N.llmPresets.findIndex((ce) => ce.id === I.id);
          G >= 0 && N.llmPresets.splice(G, 1);
        }
        return;
      }
      t.success(`已保存「${I.name}」`), r.value = null;
    }
    async function z(A) {
      var W, G;
      if (!await n({
        title: "删除提示词预设",
        message: `确定删除「${A.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const I = N.llmPresets.findIndex((ce) => ce.id === A.id);
      I >= 0 && N.llmPresets.splice(I, 1);
      const oe = ((W = N.llmPresets[0]) == null ? void 0 : W.id) ?? "";
      for (const ce of N.profiles)
        ce.llmPresetId === A.id && (ce.llmPresetId = oe);
      ((G = r.value) == null ? void 0 : G.id) === A.id && (r.value = null), Pe(t) && t.success(`已删除「${A.name}」`);
    }
    async function D(A) {
      const S = A || N.llmPresets, I = JSON.stringify(S, null, 2), oe = A ? `inkframe-llm-preset-${A.id}.json` : "inkframe-llm-presets.json";
      kr(oe, I) ? t.success(A ? `已导出「${A.name}」` : "已导出全部提示词预设") : await qn(I) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function H(A) {
      if (hi(A))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const S = JSON.parse(A), I = Array.isArray(S) ? S : [S];
      if (I.length === 0) throw new Error("导入内容为空");
      const oe = new Set(N.llmPresets.map((W) => W.id));
      return I.map((W) => {
        if (!W || typeof W != "object" || Array.isArray(W))
          throw new Error("预设格式无效");
        const G = W;
        if (typeof G.name != "string" || typeof G.systemRules != "string" || typeof G.contextTemplate != "string")
          throw new Error("缺少必要字段");
        const ce = G.targetHint, he = ce === "nai" || ce === "anima" || ce === "moss" || ce === "custom" ? ce : "custom";
        let ve = typeof G.id == "string" && G.id.trim() ? G.id.trim() : wt("llm-preset");
        oe.has(ve) && (ve = wt("llm-preset")), oe.add(ve);
        const _e = typeof G.note == "string" ? G.note.trim() : "";
        return {
          id: ve,
          name: G.name.trim() || "导入预设",
          ..._e ? { note: _e } : {},
          targetHint: he,
          systemRules: G.systemRules,
          extraRules: typeof G.extraRules == "string" ? G.extraRules : "",
          contextTemplate: G.contextTemplate
        };
      });
    }
    function X(A) {
      const S = (A ?? d.value).trim();
      if (!S) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const I = H(S);
        N.llmPresets.push(...I), Pe(t) && (t.success(`已导入 ${I.length} 套提示词预设`), d.value = "", f.value = !1);
      } catch (I) {
        t.error(`导入失败：${I instanceof Error ? I.message : String(I)}`);
      }
    }
    async function J(A) {
      var oe;
      const S = A.target, I = (oe = S.files) == null ? void 0 : oe[0];
      if (S.value = "", !!I)
        try {
          X(await I.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    const V = /* @__PURE__ */ pe(null), F = /* @__PURE__ */ pe(!1), re = /* @__PURE__ */ pe(""), Y = /* @__PURE__ */ pe(null), te = /* @__PURE__ */ pe(null), B = /* @__PURE__ */ pe(!1), j = /* @__PURE__ */ pe(!1), U = /* @__PURE__ */ pe(!1), C = /* @__PURE__ */ st({});
    let k = null, b = 0, E = 0;
    function se() {
      return b += 1, b;
    }
    function me(A) {
      return !!(A && !C[A]);
    }
    function L(A) {
      A && (C[A] = !0);
    }
    function M(A) {
      V.value && (A && delete C[A], V.value.coverImage = A);
    }
    function R() {
      se(), M(void 0);
    }
    function ue() {
      k && (k.abort(), k = null), U.value = !1;
    }
    function ge() {
      se(), E = 0, B.value = !1, ue(), j.value = !1, V.value = null;
    }
    function xe() {
      se(), E = 0, B.value = !1, ue(), j.value = !1, V.value = {
        id: wt("style"),
        isNew: !0,
        name: `画风 ${N.stylePresets.length + 1}`,
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      };
    }
    function Ie(A) {
      se(), E = 0, B.value = !1, ue(), j.value = !1, V.value = {
        id: A.id,
        isNew: !1,
        builtin: A.builtin,
        name: A.name,
        coverImage: A.coverImage,
        positivePrefix: A.positivePrefix,
        positiveSuffix: A.positiveSuffix,
        negativePrompt: A.negativePrompt
      };
    }
    function je(A) {
      const S = {
        id: wt("style"),
        name: `${A.name}（副本）`,
        ...A.coverImage && ht(A.coverImage) ? { coverImage: A.coverImage } : {},
        positivePrefix: A.positivePrefix,
        positiveSuffix: A.positiveSuffix,
        negativePrompt: A.negativePrompt
      };
      N.stylePresets.push(S), Pe(t) && t.success(`已复制「${S.name}」`);
    }
    function Re() {
      const A = V.value;
      if (!A) return;
      const S = A.coverImage && ht(A.coverImage) ? A.coverImage : void 0, I = {
        id: A.id,
        name: A.name.trim() || "未命名画风",
        ...S ? { coverImage: S } : {},
        ...A.builtin ? { builtin: !0 } : {},
        positivePrefix: A.positivePrefix,
        positiveSuffix: A.positiveSuffix,
        negativePrompt: A.negativePrompt
      }, oe = N.stylePresets.findIndex((G) => G.id === I.id), W = oe >= 0 ? { ...N.stylePresets[oe] } : null;
      if (oe >= 0 ? N.stylePresets.splice(oe, 1, I) : N.stylePresets.push(I), !Pe(t)) {
        if (W && oe >= 0)
          N.stylePresets.splice(oe, 1, W);
        else if (oe === -1) {
          const G = N.stylePresets.findIndex((ce) => ce.id === I.id);
          G >= 0 && N.stylePresets.splice(G, 1);
        }
        return;
      }
      t.success(`已保存「${I.name}」`), ge();
    }
    async function Xe(A) {
      var W, G;
      if (!await n({
        title: "删除画风预设",
        message: `确定删除「${A.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const I = N.stylePresets.findIndex((ce) => ce.id === A.id);
      I >= 0 && N.stylePresets.splice(I, 1);
      const oe = ((W = N.stylePresets[0]) == null ? void 0 : W.id) ?? "";
      for (const ce of N.profiles)
        ce.defaultStylePresetId === A.id && (ce.defaultStylePresetId = oe);
      ((G = V.value) == null ? void 0 : G.id) === A.id && ge(), Pe(t) && t.success(`已删除「${A.name}」`);
    }
    async function Tt(A) {
      var G, ce, he;
      const S = A.target, I = (G = S.files) == null ? void 0 : G[0];
      if (S.value = "", !I || !V.value) return;
      const oe = V.value.id, W = se();
      E = W, B.value = !0;
      try {
        const ve = await Tc(I);
        ((ce = V.value) == null ? void 0 : ce.id) === oe && W === b && (M(ve), t.success("封面已上传"));
      } catch (ve) {
        ((he = V.value) == null ? void 0 : he.id) === oe && W === b && t.error(`上传失败：${ve instanceof Error ? ve.message : String(ve)}`);
      } finally {
        E === W && (B.value = !1);
      }
    }
    function g() {
      j.value = !j.value, j.value && !cn.value && !Tn.value && Vi().catch(() => {
      });
    }
    function u(A) {
      if (!ht(A)) {
        t.error("图片路径无效");
        return;
      }
      se(), M(A), j.value = !1;
    }
    async function h() {
      var G, ce, he;
      const A = V.value;
      if (!A || U.value) return;
      const S = A.id, I = se(), oe = {
        id: A.id,
        name: A.name.trim() || "画风试画",
        positivePrefix: A.positivePrefix,
        positiveSuffix: A.positiveSuffix,
        negativePrompt: A.negativePrompt
      }, W = new AbortController();
      k = W, U.value = !0;
      try {
        const ve = await Bh(oe, {
          signal: W.signal
        });
        ((G = V.value) == null ? void 0 : G.id) === S && I === b && !W.signal.aborted && (M(ve.path), t.success("试画完成，已设为封面"));
      } catch (ve) {
        W.signal.aborted ? ((ce = V.value) == null ? void 0 : ce.id) === S && t.info("已取消试画") : ((he = V.value) == null ? void 0 : he.id) === S && I === b && t.error(`试画失败：${ve instanceof Error ? ve.message : String(ve)}`);
      } finally {
        k === W && (k = null, U.value = !1);
      }
    }
    async function K(A) {
      const S = A || N.stylePresets, I = JSON.stringify(S, null, 2), oe = A ? `inkframe-style-preset-${A.id}.json` : "inkframe-style-presets.json";
      kr(oe, I) ? t.success(A ? `已导出「${A.name}」` : "已导出全部画风预设") : await qn(I) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function Z(A) {
      if (hi(A))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const S = JSON.parse(A), I = Array.isArray(S) ? S : [S];
      if (I.length === 0) throw new Error("导入内容为空");
      const oe = new Set(N.stylePresets.map((W) => W.id));
      return I.map((W) => {
        if (!W || typeof W != "object" || Array.isArray(W))
          throw new Error("画风格式无效");
        const G = W;
        if (typeof G.name != "string" || typeof G.positivePrefix != "string" || typeof G.negativePrompt != "string")
          throw new Error("缺少必要字段");
        let ce = typeof G.id == "string" && G.id.trim() ? G.id.trim() : wt("style");
        oe.has(ce) && (ce = wt("style")), oe.add(ce);
        const he = typeof G.coverImage == "string" && ht(G.coverImage) ? G.coverImage : void 0;
        return {
          id: ce,
          name: G.name.trim() || "导入画风",
          ...he ? { coverImage: he } : {},
          positivePrefix: G.positivePrefix,
          positiveSuffix: typeof G.positiveSuffix == "string" ? G.positiveSuffix : "",
          negativePrompt: G.negativePrompt
        };
      });
    }
    function ne(A) {
      const S = (A ?? re.value).trim();
      if (!S) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const I = Z(S);
        N.stylePresets.push(...I), Pe(t) && (t.success(`已导入 ${I.length} 套画风预设`), re.value = "", F.value = !1);
      } catch (I) {
        t.error(`导入失败：${I instanceof Error ? I.message : String(I)}`);
      }
    }
    async function ie(A) {
      var oe;
      const S = A.target, I = (oe = S.files) == null ? void 0 : oe[0];
      if (S.value = "", !!I)
        try {
          ne(await I.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return Qn(() => {
      se(), E = 0, B.value = !1, ue();
    }), (A, S) => (w(), $("div", p0, [
      S[65] || (S[65] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "预设库")
        ])
      ], -1)),
      v(p(Yd), {
        "model-value": i.value,
        tabs: a.value,
        orientation: "horizontal",
        "onUpdate:modelValue": S[0] || (S[0] = (I) => {
          i.value = I;
        })
      }, null, 8, ["model-value", "tabs"]),
      i.value === "llm" ? (w(), $("section", m0, [
        l("div", g0, [
          S[33] || (S[33] = l("h3", { class: "ink-section-title" }, "提示词预设", -1)),
          l("div", k0, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-llm-import",
              onClick: S[1] || (S[1] = (I) => f.value = !f.value)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 13
                }),
                S[30] || (S[30] = l("span", null, "导入", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-llm-presets",
              onClick: S[2] || (S[2] = (I) => D())
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "download",
                  size: 13
                }),
                S[31] || (S[31] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-llm-preset",
              onClick: _
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                S[32] || (S[32] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ])
        ]),
        f.value ? (w(), $("div", h0, [
          l("div", v0, [
            S[35] || (S[35] = l("h4", { class: "ink-editor-title" }, "导入提示词预设", -1)),
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: S[3] || (S[3] = (I) => {
                var oe;
                return (oe = m.value) == null ? void 0 : oe.click();
              })
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 13
                }),
                S[34] || (S[34] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "llmImportFileInput",
              ref: m,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: J
            }, null, 544)
          ]),
          v(p(tt), {
            modelValue: d.value,
            "onUpdate:modelValue": S[4] || (S[4] = (I) => d.value = I),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "我的预设", "targetHint": "nai", "systemRules": "...", "contextTemplate": "..."}'
          }, null, 8, ["modelValue"]),
          l("div", b0, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: S[5] || (S[5] = (I) => f.value = !1)
            }, {
              default: Q(() => [...S[36] || (S[36] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: S[6] || (S[6] = (I) => X())
            }, {
              default: Q(() => [...S[37] || (S[37] = [
                ye("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0),
        p(N).llmPresets.length === 0 && !r.value ? (w(), we(p(Cn), {
          key: 1,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词预设"
        }, {
          default: Q(() => [
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: _
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                S[38] || (S[38] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(N).llmPresets.length > 0 ? (w(), $("div", y0, [
          (w(!0), $(ke, null, Ee(p(N).llmPresets, (I) => {
            var oe;
            return w(), $("div", {
              key: I.id,
              class: fe(["ink-list-row", { "ink-list-row--editing": ((oe = r.value) == null ? void 0 : oe.id) === I.id }]),
              "data-ink-llm-preset-id": I.id
            }, [
              l("div", w0, [
                l("div", _0, [
                  l("span", S0, O(I.name), 1),
                  l("span", C0, O(I.targetHint), 1),
                  I.builtin ? (w(), $("span", I0, "内置")) : q("", !0)
                ]),
                I.note ? (w(), $("div", $0, [
                  l("span", null, O(I.note), 1)
                ])) : q("", !0)
              ]),
              l("div", P0, [
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "copy-llm-preset",
                  onClick: (W) => x(I)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "copy",
                      size: 13
                    }),
                    S[39] || (S[39] = l("span", null, "复制", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  onClick: (W) => D(I)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "download",
                      size: 13
                    }),
                    S[40] || (S[40] = l("span", null, "导出", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm-preset",
                  onClick: (W) => T(I)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "edit",
                      size: 13
                    }),
                    S[41] || (S[41] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                v(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm-preset",
                  onClick: (W) => z(I)
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "trash",
                      size: 13
                    }),
                    S[42] || (S[42] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, x0);
          }), 128))
        ])) : q("", !0),
        r.value ? (w(), $("div", T0, [
          l("div", E0, [
            l("h4", A0, O(r.value.isNew ? "新建提示词预设" : "编辑提示词预设"), 1),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: S[7] || (S[7] = (I) => r.value = null)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", M0, [
            v(p(Ce), {
              modelValue: r.value.name,
              "onUpdate:modelValue": S[8] || (S[8] = (I) => r.value.name = I),
              label: "预设名称",
              placeholder: "例如：NAI V5 精修"
            }, null, 8, ["modelValue"]),
            v(p(Ge), {
              "model-value": r.value.targetHint,
              options: o,
              label: "目标模型",
              "onUpdate:modelValue": S[9] || (S[9] = (I) => {
                r.value && (r.value.targetHint = I);
              })
            }, null, 8, ["model-value"])
          ]),
          v(p(Ce), {
            modelValue: r.value.note,
            "onUpdate:modelValue": S[10] || (S[10] = (I) => r.value.note = I),
            label: "备注（可选）",
            placeholder: "一句话说明适用场景",
            "data-ink-input": "llm-preset-note"
          }, null, 8, ["modelValue"]),
          v(p(tt), {
            modelValue: r.value.systemRules,
            "onUpdate:modelValue": S[11] || (S[11] = (I) => r.value.systemRules = I),
            label: "系统规则",
            rows: 4,
            placeholder: "描述画面语法、构图与光线要求..."
          }, null, 8, ["modelValue"]),
          v(p(tt), {
            modelValue: r.value.extraRules,
            "onUpdate:modelValue": S[12] || (S[12] = (I) => r.value.extraRules = I),
            label: "补充规则（可选）",
            rows: 3,
            placeholder: "额外约束或风格偏好，留空忽略..."
          }, null, 8, ["modelValue"]),
          v(p(tt), {
            modelValue: r.value.contextTemplate,
            "onUpdate:modelValue": S[13] || (S[13] = (I) => r.value.contextTemplate = I),
            label: "上下文模板",
            rows: 3,
            placeholder: "说明如何结合正文、前文与 @角色名 引用..."
          }, null, 8, ["modelValue"]),
          l("div", N0, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: S[14] || (S[14] = (I) => r.value = null)
            }, {
              default: Q(() => [...S[43] || (S[43] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm-preset",
              onClick: P
            }, {
              default: Q(() => [...S[44] || (S[44] = [
                ye(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0),
        l("div", z0, [
          l("button", {
            type: "button",
            class: "ink-collapse-trigger",
            "aria-expanded": s.value ? "true" : "false",
            "data-ink-action": "toggle-protocol-preview",
            onClick: S[15] || (S[15] = (I) => s.value = !s.value)
          }, [
            S[45] || (S[45] = l("span", null, "输出协议预览（自动附加，只读）", -1)),
            v(p(ee), {
              name: "chevron-down",
              size: 15,
              class: fe(["ink-collapse-chevron", { "ink-collapse-chevron--open": s.value }])
            }, null, 8, ["class"])
          ], 8, O0),
          s.value ? (w(), $("div", L0, [
            l("div", R0, [
              l("div", D0, [
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "manual" }]),
                  "data-ink-protocol-mode": "manual",
                  onClick: S[16] || (S[16] = (I) => c.value = "manual")
                }, " 手动标注 ", 2),
                l("button", {
                  type: "button",
                  class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "auto" }]),
                  "data-ink-protocol-mode": "auto",
                  onClick: S[17] || (S[17] = (I) => c.value = "auto")
                }, " 自动选句 ", 2)
              ])
            ]),
            l("pre", V0, O(y.value), 1)
          ])) : q("", !0)
        ])
      ])) : (w(), $("section", U0, [
        l("div", j0, [
          S[49] || (S[49] = l("h3", { class: "ink-section-title" }, "画风预设", -1)),
          l("div", H0, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-style-import",
              onClick: S[18] || (S[18] = (I) => F.value = !F.value)
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 13
                }),
                S[46] || (S[46] = l("span", null, "导入", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-style-presets",
              onClick: S[19] || (S[19] = (I) => K())
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "download",
                  size: 13
                }),
                S[47] || (S[47] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-style-preset",
              onClick: xe
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                S[48] || (S[48] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ])
        ]),
        F.value ? (w(), $("div", F0, [
          l("div", B0, [
            S[51] || (S[51] = l("h4", { class: "ink-editor-title" }, "导入画风预设", -1)),
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: S[20] || (S[20] = (I) => {
                var oe;
                return (oe = Y.value) == null ? void 0 : oe.click();
              })
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 13
                }),
                S[50] || (S[50] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "styleImportFileInput",
              ref: Y,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: ie
            }, null, 544)
          ]),
          v(p(tt), {
            modelValue: re.value,
            "onUpdate:modelValue": S[21] || (S[21] = (I) => re.value = I),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "水彩插画", "positivePrefix": "...", "positiveSuffix": "", "negativePrompt": "..."}'
          }, null, 8, ["modelValue"]),
          l("div", J0, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: S[22] || (S[22] = (I) => F.value = !1)
            }, {
              default: Q(() => [...S[52] || (S[52] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: S[23] || (S[23] = (I) => ne())
            }, {
              default: Q(() => [...S[53] || (S[53] = [
                ye("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0),
        p(N).stylePresets.length === 0 && !V.value ? (w(), we(p(Cn), {
          key: 1,
          compact: "",
          icon: "palette",
          title: "暂无画风预设"
        }, {
          default: Q(() => [
            v(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: xe
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "plus",
                  size: 14
                }),
                S[54] || (S[54] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(N).stylePresets.length > 0 ? (w(), $("div", K0, [
          (w(!0), $(ke, null, Ee(p(N).stylePresets, (I) => {
            var oe;
            return w(), $("article", {
              key: I.id,
              class: fe(["ink-style-card", { "ink-style-card--editing": ((oe = V.value) == null ? void 0 : oe.id) === I.id }]),
              "data-ink-style-preset-id": I.id
            }, [
              l("div", {
                class: "ink-style-cover",
                role: "button",
                tabindex: "0",
                "aria-label": `编辑画风 ${I.name}`,
                onClick: (W) => Ie(I),
                onKeydown: [
                  Jn(qe((W) => Ie(I), ["prevent"]), ["enter"]),
                  Jn(qe((W) => Ie(I), ["prevent"]), ["space"])
                ]
              }, [
                me(I.coverImage) ? (w(), $("img", {
                  key: 0,
                  class: "ink-style-cover-img",
                  src: I.coverImage,
                  alt: I.name,
                  loading: "lazy",
                  onError: (W) => L(I.coverImage)
                }, null, 40, G0)) : (w(), $("div", Y0, [
                  v(p(ee), {
                    name: "palette",
                    size: 24
                  }),
                  S[55] || (S[55] = l("span", null, "暂无预览", -1))
                ])),
                I.builtin ? (w(), $("span", Z0, "内置")) : q("", !0)
              ], 40, q0),
              l("div", X0, [
                l("span", {
                  class: "ink-style-card-name",
                  title: I.name
                }, O(I.name), 9, Q0),
                l("div", ew, [
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "编辑",
                    "aria-label": "编辑画风",
                    "data-ink-action": "edit-style-preset",
                    onClick: (W) => Ie(I)
                  }, {
                    default: Q(() => [
                      v(p(ee), {
                        name: "edit",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "复制",
                    "aria-label": "复制画风",
                    "data-ink-action": "copy-style-preset",
                    onClick: (W) => je(I)
                  }, {
                    default: Q(() => [
                      v(p(ee), {
                        name: "copy",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "导出",
                    "aria-label": "导出画风",
                    "data-ink-action": "export-style-preset",
                    onClick: (W) => K(I)
                  }, {
                    default: Q(() => [
                      v(p(ee), {
                        name: "download",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  v(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "删除",
                    "aria-label": "删除画风",
                    "data-ink-action": "delete-style-preset",
                    onClick: (W) => Xe(I)
                  }, {
                    default: Q(() => [
                      v(p(ee), {
                        name: "trash",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"])
                ])
              ])
            ], 10, W0);
          }), 128))
        ])) : q("", !0),
        V.value ? (w(), $("div", tw, [
          l("div", nw, [
            l("h4", iw, O(V.value.isNew ? "新建画风预设" : "编辑画风预设"), 1),
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: ge
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          v(p(Ce), {
            modelValue: V.value.name,
            "onUpdate:modelValue": S[24] || (S[24] = (I) => V.value.name = I),
            label: "画风名称",
            placeholder: "例如：轻小说厚涂 / 暖调水彩"
          }, null, 8, ["modelValue"]),
          l("div", aw, [
            S[62] || (S[62] = l("span", { class: "ink-field-label" }, "封面预览", -1)),
            l("div", ow, [
              l("div", rw, [
                me(V.value.coverImage) ? (w(), $("img", {
                  key: 0,
                  src: V.value.coverImage,
                  alt: V.value.name,
                  onError: S[25] || (S[25] = (I) => L(V.value.coverImage))
                }, null, 40, sw)) : (w(), $("div", lw, [
                  v(p(ee), {
                    name: "palette",
                    size: 20
                  }),
                  S[56] || (S[56] = l("span", null, "暂无预览", -1))
                ]))
              ]),
              l("div", dw, [
                v(p(ae), {
                  variant: "secondary",
                  size: "sm",
                  loading: B.value,
                  "data-ink-action": "upload-style-cover",
                  onClick: S[26] || (S[26] = (I) => {
                    var oe;
                    return (oe = te.value) == null ? void 0 : oe.click();
                  })
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "upload",
                      size: 13
                    }),
                    S[57] || (S[57] = l("span", null, "上传图片", -1))
                  ]),
                  _: 1
                }, 8, ["loading"]),
                l("input", {
                  ref_key: "coverUploadInput",
                  ref: te,
                  type: "file",
                  accept: "image/png,image/jpeg,image/webp",
                  class: "ink-sr-file-input",
                  "data-ink-input": "style-cover-file",
                  onChange: Tt
                }, null, 544),
                v(p(ae), {
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "pick-style-cover",
                  onClick: g
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "image",
                      size: 13
                    }),
                    S[58] || (S[58] = l("span", null, "从画廊选择", -1))
                  ]),
                  _: 1
                }),
                U.value ? (w(), we(p(ae), {
                  key: 1,
                  variant: "danger",
                  size: "sm",
                  "data-ink-action": "cancel-style-preview",
                  onClick: ue
                }, {
                  default: Q(() => [...S[60] || (S[60] = [
                    l("span", {
                      class: "ink-spinner",
                      "aria-hidden": "true"
                    }, null, -1),
                    l("span", null, "取消试画", -1)
                  ])]),
                  _: 1
                })) : (w(), we(p(ae), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "preview-style-cover",
                  onClick: h
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "sparkles",
                      size: 13
                    }),
                    S[59] || (S[59] = l("span", null, "试画预览", -1))
                  ]),
                  _: 1
                })),
                V.value.coverImage ? (w(), we(p(ae), {
                  key: 2,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "remove-style-cover",
                  onClick: R
                }, {
                  default: Q(() => [
                    v(p(ee), {
                      name: "trash",
                      size: 13
                    }),
                    S[61] || (S[61] = l("span", null, "移除封面", -1))
                  ]),
                  _: 1
                })) : q("", !0)
              ])
            ]),
            j.value ? (w(), $("div", cw, [
              p(Tn) ? (w(), $("div", uw, "加载画廊中…")) : p($e).length === 0 ? (w(), $("div", fw, " 画廊暂无可用图片 ")) : (w(), $("div", pw, [
                (w(!0), $(ke, null, Ee(p($e), (I) => (w(), $("button", {
                  key: I.id,
                  type: "button",
                  class: fe(["ink-history-picker-item", {
                    "ink-history-picker-item--selected": V.value.coverImage === I.path
                  }]),
                  "data-ink-picker-entry-id": I.id,
                  onClick: (oe) => u(I.path)
                }, [
                  l("img", {
                    src: I.path,
                    alt: I.stylePresetName || "历史图",
                    loading: "lazy"
                  }, null, 8, gw)
                ], 10, mw))), 128))
              ]))
            ])) : q("", !0)
          ]),
          v(p(tt), {
            modelValue: V.value.positivePrefix,
            "onUpdate:modelValue": S[27] || (S[27] = (I) => V.value.positivePrefix = I),
            label: "正面前置词",
            rows: 3,
            monospace: "",
            placeholder: "画师串、画质词..."
          }, null, 8, ["modelValue"]),
          v(p(tt), {
            modelValue: V.value.positiveSuffix,
            "onUpdate:modelValue": S[28] || (S[28] = (I) => V.value.positiveSuffix = I),
            label: "正面后置词（可选）",
            rows: 2,
            monospace: "",
            placeholder: "补充光影、质感词..."
          }, null, 8, ["modelValue"]),
          v(p(tt), {
            modelValue: V.value.negativePrompt,
            "onUpdate:modelValue": S[29] || (S[29] = (I) => V.value.negativePrompt = I),
            label: "负面词",
            rows: 4,
            monospace: "",
            placeholder: "需要排除的画面元素..."
          }, null, 8, ["modelValue"]),
          l("div", kw, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: ge
            }, {
              default: Q(() => [...S[63] || (S[63] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-style-preset",
              onClick: Re
            }, {
              default: Q(() => [...S[64] || (S[64] = [
                ye(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ]))
    ]));
  }
}), vw = {
  class: "ink-page",
  "data-ink-page": "profiles"
}, bw = { class: "ink-page-header" }, yw = { class: "ink-page-actions" }, xw = {
  key: 1,
  class: "ink-list"
}, ww = ["data-ink-profile-id"], _w = { class: "ink-list-main" }, Sw = { class: "ink-list-title-line" }, Cw = { class: "ink-list-title" }, Iw = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, $w = { class: "ink-badge ink-badge--info" }, Pw = {
  key: 1,
  class: "ink-badge ink-badge--warning"
}, Tw = { class: "ink-list-meta" }, Ew = {
  key: 0,
  class: "ink-list-mono"
}, Aw = { class: "ink-list-actions" }, Mw = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "profile"
}, Nw = { class: "ink-editor-head" }, zw = { class: "ink-editor-title" }, Ow = { class: "ink-editor-grid ink-editor-grid--2" }, Lw = { class: "ink-field" }, Rw = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "生图后端"
}, Dw = { class: "ink-editor-grid ink-editor-grid--2" }, Vw = { class: "ink-editor-grid ink-editor-grid--2" }, Uw = { class: "ink-editor-subblock" }, jw = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "默认画幅"
}, Hw = ["data-ink-size-btn", "onClick"], Fw = { class: "ink-list-mono" }, Bw = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, Jw = {
  key: 0,
  class: "ink-editor-subblock",
  "data-ink-nai-panel": ""
}, Kw = { class: "ink-editor-subtitle" }, Ww = {
  key: 0,
  class: "ink-badge ink-badge--warning",
  "data-ink-medium-badge": ""
}, qw = {
  key: 0,
  class: "ink-callout ink-callout--warning",
  "data-ink-medium-lock-notice": ""
}, Gw = { class: "ink-editor-grid ink-editor-grid--3" }, Yw = { class: "ink-editor-grid ink-editor-grid--2" }, Zw = {
  key: 1,
  class: "ink-editor-subblock",
  "data-ink-comfy-panel": ""
}, Xw = { class: "ink-section-head" }, Qw = {
  class: "ink-placeholder-strip",
  "data-ink-placeholder-strip": ""
}, e2 = ["data-ink-placeholder", "data-found"], t2 = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-secret-warning": ""
}, n2 = { class: "ink-editor-foot" }, i2 = /* @__PURE__ */ Ve({
  __name: "ProfilesPage",
  setup(e) {
    const t = En(), { confirm: n } = xi(), i = {
      "nai-diffusion-5-full": {
        label: "NAI V5 Full",
        subtitle: "nai-diffusion-5-full · V5 完整版（karras）"
      },
      "nai-diffusion-5-full-medium": {
        label: "NAI V5 Full · 性能版 (Medium)",
        subtitle: "nai-diffusion-5-full-medium · 锁定 14 步与重度 UC"
      },
      "nai-diffusion-5-curated": {
        label: "NAI V5 Curated",
        subtitle: "nai-diffusion-5-curated · V5 精选版（karras）"
      },
      "nai-diffusion-4-5-full": {
        label: "NAI V4.5 Full",
        subtitle: "nai-diffusion-4-5-full · V4.5 完整版"
      },
      "nai-diffusion-4-5-curated": {
        label: "NAI V4.5 Curated",
        subtitle: "nai-diffusion-4-5-curated · V4.5 精选版"
      }
    }, a = Vr.map((k) => ({
      value: k,
      label: i[k].label,
      subtitle: i[k].subtitle
    })), o = [
      { value: "k_euler_ancestral", label: "Euler Ancestral (k_euler_ancestral)" },
      { value: "k_euler", label: "Euler (k_euler)" },
      { value: "k_dpmpp_2s_ancestral", label: "DPM++ 2S Ancestral" },
      { value: "k_dpmpp_2m", label: "DPM++ 2M" },
      { value: "k_dpmpp_2m_sde", label: "DPM++ 2M SDE" },
      { value: "k_dpmpp_sde", label: "DPM++ SDE" },
      { value: "ddim", label: "DDIM" }
    ], r = [
      { value: "karras", label: "Karras (V5 固定)" },
      { value: "exponential", label: "Exponential (仅 V4.5)" },
      { value: "polyexponential", label: "Polyexponential (仅 V4.5)" }
    ], s = [
      { value: "tags", label: "Tag 标签型", subtitle: "适合 NAI V4.5/V5、Danbooru 标签体系" },
      { value: "hybrid", label: "混合型（Tag + 自然语言）", subtitle: "适合 Anima 前置标签 + 独立 NL 节点" },
      { value: "natural", label: "自然语言型", subtitle: "适合 Moss 等自然语言生图模型" }
    ], c = [
      {
        value: "portrait",
        label: "竖图",
        dimText: `${On.portrait.width}×${On.portrait.height}`
      },
      {
        value: "landscape",
        label: "横图",
        dimText: `${On.landscape.width}×${On.landscape.height}`
      },
      {
        value: "square",
        label: "方图",
        dimText: `${On.square.width}×${On.square.height}`
      },
      { value: "custom", label: "自定义", dimText: "手填宽高" }
    ], f = [
      { token: "%prompt%", desc: "主词" },
      { token: "%nl%", desc: "自然语言段" },
      { token: "%negative_prompt%", desc: "负面词" },
      { token: "%width%", desc: "宽度" },
      { token: "%height%", desc: "高度" },
      { token: "%seed%", desc: "随机种子" }
    ], d = /* @__PURE__ */ pe(null), m = /* @__PURE__ */ pe(null), y = le(
      () => {
        var k;
        return !!((k = d.value) != null && k.naiModel.startsWith("nai-diffusion-5-"));
      }
    ), _ = le(
      () => {
        var k;
        return ((k = d.value) == null ? void 0 : k.naiModel) === "nai-diffusion-5-full-medium";
      }
    ), T = le(() => {
      var b;
      const k = (b = d.value) == null ? void 0 : b.backendType;
      return k ? N.imageConnections.filter((E) => E.type === k).map((E) => ({
        value: E.id,
        label: E.name,
        subtitle: E.endpoint
      })) : [];
    }), x = le(
      () => N.llmPresets.map((k) => ({
        value: k.id,
        label: k.name,
        subtitle: `目标：${k.targetHint}`
      }))
    ), P = le(
      () => N.stylePresets.map((k) => ({
        value: k.id,
        label: k.name,
        thumbnail: k.coverImage
      }))
    ), z = le(() => {
      var b;
      const k = ((b = d.value) == null ? void 0 : b.workflowJson) ?? "";
      return k.trim().length > 0 && hi(k);
    }), D = le(() => {
      var E;
      const k = ((E = d.value) == null ? void 0 : E.workflowJson) ?? "", b = k.includes("%prompt%") || k.includes("%nl%");
      return f.map((se) => ({
        ...se,
        found: k.includes(se.token),
        requiredMissing: k.trim().length > 0 && !b && (se.token === "%prompt%" || se.token === "%nl%")
      }));
    }), H = le(() => {
      var b;
      const k = ((b = d.value) == null ? void 0 : b.workflowJson) ?? "";
      if (!k.trim())
        return {
          status: "empty",
          message: "请粘贴或导入从 ComfyUI 导出的 API 格式 JSON（需含 %prompt% 或 %nl%）"
        };
      try {
        const E = mc(
          k,
          { positive: "preview", nl: "preview", negative: "" },
          { width: 1024, height: 1024 },
          1
        );
        return {
          status: "ok",
          message: `已识别 ${Object.keys(E).length} 个有效工作流节点`
        };
      } catch (E) {
        return {
          status: "error",
          message: E instanceof Error ? E.message : "工作流 JSON 校验失败"
        };
      }
    });
    function X(k) {
      var b;
      return ((b = N.imageConnections.find((E) => E.id === k)) == null ? void 0 : b.name) ?? "未绑定连接";
    }
    function J(k) {
      if (k.defaultSize === "custom")
        return `自定义 ${k.defaultCustomWidth ?? 1024}×${k.defaultCustomHeight ?? 1024}`;
      const b = On[k.defaultSize];
      return `${k.defaultSize === "portrait" ? "竖图" : k.defaultSize === "landscape" ? "横图" : "方图"} ${b.width}×${b.height}`;
    }
    function V(k, b) {
      k.naiModel = b, b.startsWith("nai-diffusion-5-") && (k.naiNoiseSchedule = "karras"), b === "nai-diffusion-5-full-medium" && (k.naiSteps = "14", k.naiSampler = "k_euler_ancestral", k.naiCfgRescale = "0", k.naiNoiseSchedule = "karras");
    }
    function F(k) {
      const b = d.value;
      if (!b || b.backendType === k) return;
      b.backendType = k;
      const E = N.imageConnections.find((se) => se.type === k);
      b.connectionId = (E == null ? void 0 : E.id) ?? "", k === "nai" && (b.promptMode = "tags", V(b, b.naiModel));
    }
    function re() {
      var b, E;
      const k = N.imageConnections.find((se) => se.type === "nai");
      d.value = {
        id: wt("profile"),
        isNew: !0,
        name: `模型方案 ${N.profiles.length + 1}`,
        backendType: "nai",
        connectionId: (k == null ? void 0 : k.id) ?? "",
        promptMode: "tags",
        llmPresetId: ((b = N.llmPresets[0]) == null ? void 0 : b.id) ?? "",
        defaultStylePresetId: ((E = N.stylePresets[0]) == null ? void 0 : E.id) ?? "",
        defaultSize: "portrait",
        defaultCustomWidth: "832",
        defaultCustomHeight: "1216",
        naiModel: "nai-diffusion-5-full",
        naiSteps: "23",
        naiScale: "5",
        naiCfgRescale: "0",
        naiSampler: "k_euler_ancestral",
        naiNoiseSchedule: "karras",
        naiUseCharCaptions: !0,
        workflowJson: ""
      };
    }
    function Y(k) {
      var se;
      const b = k.naiParams, E = {
        id: k.id,
        isNew: !1,
        name: k.name,
        backendType: k.backendType,
        connectionId: k.connectionId,
        promptMode: k.promptMode,
        llmPresetId: k.llmPresetId,
        defaultStylePresetId: k.defaultStylePresetId,
        defaultSize: k.defaultSize,
        defaultCustomWidth: String(k.defaultCustomWidth ?? 1024),
        defaultCustomHeight: String(k.defaultCustomHeight ?? 1024),
        naiModel: (b == null ? void 0 : b.model) ?? "nai-diffusion-5-full",
        naiSteps: String((b == null ? void 0 : b.steps) ?? 23),
        naiScale: String((b == null ? void 0 : b.scale) ?? 5),
        naiCfgRescale: String((b == null ? void 0 : b.cfgRescale) ?? 0),
        naiSampler: (b == null ? void 0 : b.sampler) ?? "k_euler_ancestral",
        naiNoiseSchedule: (b == null ? void 0 : b.noiseSchedule) ?? "karras",
        naiUseCharCaptions: (b == null ? void 0 : b.useCharCaptions) ?? !0,
        naiSeed: b == null ? void 0 : b.seed,
        naiVarietyBoost: b == null ? void 0 : b.varietyBoost,
        workflowJson: ((se = k.comfyParams) == null ? void 0 : se.workflowJson) ?? ""
      };
      V(E, E.naiModel), d.value = E;
    }
    function te() {
      const k = d.value;
      if (!k) return;
      if (k.backendType === "comfyui" && z.value) {
        t.error("工作流包含疑似密钥或敏感请求头，请移除后再保存");
        return;
      }
      if (k.backendType === "comfyui" && H.value.status === "error") {
        t.error(H.value.message || "工作流格式有误，请修正后再保存");
        return;
      }
      const b = (ue) => Math.max(64, Math.min(2048, Math.round(Number(ue) || 1024))), E = (ue, ge, xe, Ie, je = !1) => {
        const Re = ue.trim();
        if (!Re) return ge;
        const Xe = Number(Re);
        if (!Number.isFinite(Xe)) return ge;
        const Tt = Math.max(xe, Math.min(Ie, Xe));
        return je ? Math.round(Tt) : Tt;
      }, se = k.naiModel === "nai-diffusion-5-full-medium", me = k.naiModel.startsWith("nai-diffusion-5-"), L = {
        id: k.id,
        name: k.name.trim() || "未命名方案",
        backendType: k.backendType,
        connectionId: k.connectionId,
        promptMode: k.promptMode,
        llmPresetId: k.llmPresetId,
        defaultStylePresetId: k.defaultStylePresetId,
        defaultSize: k.defaultSize,
        ...k.defaultSize === "custom" ? {
          defaultCustomWidth: b(k.defaultCustomWidth),
          defaultCustomHeight: b(k.defaultCustomHeight)
        } : {},
        ...k.backendType === "nai" ? {
          naiParams: {
            model: k.naiModel,
            steps: se ? 14 : E(k.naiSteps, 23, 1, 50, !0),
            scale: E(k.naiScale, 5, 0, 100),
            cfgRescale: se ? 0 : E(k.naiCfgRescale, 0, 0, 1),
            sampler: se ? "k_euler_ancestral" : k.naiSampler,
            noiseSchedule: me ? "karras" : k.naiNoiseSchedule,
            useCharCaptions: k.naiUseCharCaptions,
            ...k.naiVarietyBoost !== void 0 ? { varietyBoost: k.naiVarietyBoost } : {},
            ...k.naiSeed !== void 0 ? { seed: k.naiSeed } : {}
          }
        } : {
          comfyParams: {
            workflowJson: k.workflowJson
          }
        }
      }, M = N.profiles.findIndex((ue) => ue.id === L.id), R = M >= 0 ? JSON.parse(JSON.stringify(N.profiles[M])) : null;
      if (M >= 0 ? N.profiles.splice(M, 1, L) : N.profiles.push(L), N.activeProfileId || (N.activeProfileId = L.id), !Pe(t)) {
        if (R && M >= 0)
          N.profiles.splice(M, 1, R);
        else if (M === -1) {
          const ue = N.profiles.findIndex((ge) => ge.id === L.id);
          ue >= 0 && N.profiles.splice(ue, 1);
        }
        return;
      }
      t.success(`已保存模型方案「${L.name}」`), d.value = null;
    }
    function B(k) {
      N.activeProfileId = k.id, Pe(t) && t.success(`已将「${k.name}」设为当前默认方案`);
    }
    async function j(k) {
      var se, me;
      if (!await n({
        title: "删除模型方案",
        message: `确定删除方案「${k.name}」吗？已有插图记录不会受影响。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const E = N.profiles.findIndex((L) => L.id === k.id);
      E >= 0 && N.profiles.splice(E, 1), N.activeProfileId === k.id && (N.activeProfileId = ((se = N.profiles[0]) == null ? void 0 : se.id) ?? ""), ((me = d.value) == null ? void 0 : me.id) === k.id && (d.value = null), Pe(t) && t.success(`已删除模型方案「${k.name}」`);
    }
    function U() {
      var k;
      (k = m.value) == null || k.click();
    }
    async function C(k) {
      var se;
      const b = k.target, E = (se = b.files) == null ? void 0 : se[0];
      if (b.value = "", !(!E || !d.value))
        try {
          const me = await E.text();
          d.value.workflowJson = me, hi(me) ? t.warning("已导入工作流，但检测到疑似密钥字段，请清理后再保存") : t.success(`已导入工作流文件「${E.name}」`);
        } catch {
          t.error("读取工作流文件失败");
        }
    }
    return (k, b) => (w(), $("div", vw, [
      l("header", bw, [
        b[20] || (b[20] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "模型方案")
        ], -1)),
        l("div", yw, [
          v(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-profile",
            onClick: re
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              b[19] || (b[19] = l("span", null, "新建方案", -1))
            ]),
            _: 1
          })
        ])
      ]),
      p(N).profiles.length === 0 && !d.value ? (w(), we(p(Cn), {
        key: 0,
        icon: "layers",
        title: "暂无模型方案"
      }, {
        default: Q(() => [
          v(p(ae), {
            variant: "primary",
            size: "sm",
            onClick: re
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "plus",
                size: 14
              }),
              b[21] || (b[21] = l("span", null, "新建第一个方案", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      })) : p(N).profiles.length > 0 ? (w(), $("div", xw, [
        (w(!0), $(ke, null, Ee(p(N).profiles, (E) => {
          var se, me;
          return w(), $("div", {
            key: E.id,
            class: fe(["ink-list-row", { "ink-list-row--editing": ((se = d.value) == null ? void 0 : se.id) === E.id }]),
            "data-ink-profile-id": E.id
          }, [
            l("div", _w, [
              l("div", Sw, [
                l("span", Cw, O(E.name), 1),
                p(N).activeProfileId === E.id ? (w(), $("span", Iw, " 当前默认 ")) : q("", !0),
                l("span", $w, O(E.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1),
                E.backendType === "nai" && ((me = E.naiParams) == null ? void 0 : me.model) === "nai-diffusion-5-full-medium" ? (w(), $("span", Pw, " 性能版锁定参数 ")) : q("", !0)
              ]),
              l("div", Tw, [
                l("span", null, "连接：" + O(X(E.connectionId)), 1),
                E.backendType === "nai" && E.naiParams ? (w(), $("span", Ew, O(E.naiParams.model), 1)) : q("", !0),
                l("span", null, "格式：" + O(E.promptMode), 1),
                l("span", null, "画幅：" + O(J(E)), 1)
              ])
            ]),
            l("div", Aw, [
              p(N).activeProfileId !== E.id ? (w(), we(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "set-default-profile",
                onClick: (L) => B(E)
              }, {
                default: Q(() => [...b[22] || (b[22] = [
                  ye(" 设为默认 ", -1)
                ])]),
                _: 1
              }, 8, ["onClick"])) : q("", !0),
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-profile",
                onClick: (L) => Y(E)
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "edit",
                    size: 13
                  }),
                  b[23] || (b[23] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              v(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-profile",
                onClick: (L) => j(E)
              }, {
                default: Q(() => [
                  v(p(ee), {
                    name: "trash",
                    size: 13
                  }),
                  b[24] || (b[24] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, ww);
        }), 128))
      ])) : q("", !0),
      d.value ? (w(), $("div", Mw, [
        l("div", Nw, [
          l("h4", zw, O(d.value.isNew ? "新建模型方案" : "编辑模型方案"), 1),
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: b[0] || (b[0] = (E) => d.value = null)
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", Ow, [
          v(p(Ce), {
            modelValue: d.value.name,
            "onUpdate:modelValue": b[1] || (b[1] = (E) => d.value.name = E),
            label: "方案名称",
            placeholder: "例如：NAI V5 / ComfyUI Anima",
            "data-ink-input": "profile-name"
          }, null, 8, ["modelValue"]),
          l("div", Lw, [
            b[25] || (b[25] = l("span", { class: "ink-field-label" }, "生图后端", -1)),
            l("div", Rw, [
              l("button", {
                type: "button",
                class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.backendType === "nai" }]),
                "data-ink-backend-btn": "nai",
                onClick: b[2] || (b[2] = (E) => F("nai"))
              }, " NovelAI (V4.5/V5) ", 2),
              l("button", {
                type: "button",
                class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.backendType === "comfyui" }]),
                "data-ink-backend-btn": "comfyui",
                onClick: b[3] || (b[3] = (E) => F("comfyui"))
              }, " ComfyUI 工作流 ", 2)
            ])
          ])
        ]),
        l("div", Dw, [
          v(p(Ge), {
            "model-value": d.value.connectionId,
            options: T.value,
            label: "绑定生图连接",
            placeholder: "选择连接...",
            "empty-text": "请先在 API 连接库中添加对应后端连接",
            "onUpdate:modelValue": b[4] || (b[4] = (E) => {
              d.value && (d.value.connectionId = String(E));
            })
          }, null, 8, ["model-value", "options"]),
          v(p(Ge), {
            "model-value": d.value.promptMode,
            options: s,
            label: "提示词与角色展开格式",
            "onUpdate:modelValue": b[5] || (b[5] = (E) => {
              d.value && (d.value.promptMode = E);
            })
          }, null, 8, ["model-value"])
        ]),
        l("div", Vw, [
          v(p(Ge), {
            "model-value": d.value.llmPresetId,
            options: x.value,
            label: "配套提示词 LLM 预设",
            placeholder: "选择 LLM 预设...",
            "onUpdate:modelValue": b[6] || (b[6] = (E) => {
              d.value && (d.value.llmPresetId = String(E));
            })
          }, null, 8, ["model-value", "options"]),
          v(p(Ge), {
            "model-value": d.value.defaultStylePresetId,
            options: P.value,
            label: "默认画风 / 正负面预设",
            placeholder: "选择画风预设...",
            "onUpdate:modelValue": b[7] || (b[7] = (E) => {
              d.value && (d.value.defaultStylePresetId = String(E));
            })
          }, null, 8, ["model-value", "options"])
        ]),
        l("div", Uw, [
          b[26] || (b[26] = l("h5", { class: "ink-editor-subtitle" }, "默认画幅", -1)),
          l("div", jw, [
            (w(), $(ke, null, Ee(c, (E) => l("button", {
              key: E.value,
              type: "button",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.defaultSize === E.value }]),
              "data-ink-size-btn": E.value,
              onClick: (se) => d.value.defaultSize = E.value
            }, [
              l("span", null, O(E.label), 1),
              l("span", Fw, O(E.dimText), 1)
            ], 10, Hw)), 64))
          ]),
          d.value.defaultSize === "custom" ? (w(), $("div", Bw, [
            v(p(Ce), {
              modelValue: d.value.defaultCustomWidth,
              "onUpdate:modelValue": b[8] || (b[8] = (E) => d.value.defaultCustomWidth = E),
              type: "number",
              label: "自定义宽度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: d.value.defaultCustomHeight,
              "onUpdate:modelValue": b[9] || (b[9] = (E) => d.value.defaultCustomHeight = E),
              type: "number",
              label: "自定义高度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"])
          ])) : q("", !0)
        ]),
        d.value.backendType === "nai" ? (w(), $("div", Jw, [
          l("h5", Kw, [
            b[27] || (b[27] = l("span", null, "NovelAI 参数", -1)),
            _.value ? (w(), $("span", Ww, " 性能版锁定参数 ")) : q("", !0)
          ]),
          v(p(Ge), {
            "model-value": d.value.naiModel,
            options: p(a),
            label: "模型",
            "data-ink-select": "nai-model",
            "onUpdate:modelValue": b[10] || (b[10] = (E) => {
              d.value && V(d.value, E);
            })
          }, null, 8, ["model-value", "options"]),
          _.value ? (w(), $("div", qw, [
            v(p(ee), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            b[28] || (b[28] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "性能版已锁定 14 步、Euler Ancestral、Karras 与官方 Heavy UC。")
            ], -1))
          ])) : q("", !0),
          l("div", Gw, [
            v(p(Ce), {
              modelValue: d.value.naiSteps,
              "onUpdate:modelValue": b[11] || (b[11] = (E) => d.value.naiSteps = E),
              type: "number",
              label: "采样步数 (Steps)",
              min: 1,
              max: 50,
              disabled: _.value,
              hint: _.value ? "性能版锁定 14 步" : "建议 23 ~ 28",
              "data-ink-input": "nai-steps"
            }, null, 8, ["modelValue", "disabled", "hint"]),
            v(p(Ce), {
              modelValue: d.value.naiScale,
              "onUpdate:modelValue": b[12] || (b[12] = (E) => d.value.naiScale = E),
              type: "number",
              label: "提示词引导 (Scale)",
              min: 0,
              max: 100,
              step: "0.5",
              hint: "推荐 4.5 ~ 6",
              "data-ink-input": "nai-scale"
            }, null, 8, ["modelValue"]),
            v(p(Ce), {
              modelValue: d.value.naiCfgRescale,
              "onUpdate:modelValue": b[13] || (b[13] = (E) => d.value.naiCfgRescale = E),
              type: "number",
              label: "CFG Rescale",
              min: 0,
              max: 1,
              step: "0.05",
              disabled: _.value,
              hint: _.value ? "性能版锁定 0" : "0 ~ 1",
              "data-ink-input": "nai-cfg-rescale"
            }, null, 8, ["modelValue", "disabled", "hint"])
          ]),
          l("div", Yw, [
            v(p(Ge), {
              "model-value": d.value.naiSampler,
              options: o,
              label: "采样器 (Sampler)",
              disabled: _.value,
              hint: _.value ? "性能版锁定 k_euler_ancestral" : void 0,
              "data-ink-select": "nai-sampler",
              "onUpdate:modelValue": b[14] || (b[14] = (E) => {
                d.value && (d.value.naiSampler = E);
              })
            }, null, 8, ["model-value", "disabled", "hint"]),
            v(p(Ge), {
              "model-value": d.value.naiNoiseSchedule,
              options: r,
              label: "噪声调度 (Noise Schedule)",
              disabled: y.value,
              hint: y.value ? "V5 模型固定使用 karras 防止 400 报错" : "V4.5 可选",
              "data-ink-select": "nai-schedule",
              "onUpdate:modelValue": b[15] || (b[15] = (E) => {
                d.value && (d.value.naiNoiseSchedule = E);
              })
            }, null, 8, ["model-value", "disabled", "hint"])
          ]),
          v(p(Ei), {
            modelValue: d.value.naiUseCharCaptions,
            "onUpdate:modelValue": b[16] || (b[16] = (E) => d.value.naiUseCharCaptions = E),
            label: "多角色分栏",
            description: "按角色独立定位构图"
          }, null, 8, ["modelValue"])
        ])) : (w(), $("div", Zw, [
          l("div", Xw, [
            b[30] || (b[30] = l("h5", { class: "ink-editor-subtitle" }, "ComfyUI API 工作流", -1)),
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "import-workflow-json",
              onClick: U
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 14
                }),
                b[29] || (b[29] = l("span", null, "导入 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "workflowFileInput",
              ref: m,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: C
            }, null, 544)
          ]),
          l("div", Qw, [
            (w(!0), $(ke, null, Ee(D.value, (E) => (w(), $("span", {
              key: E.token,
              class: fe(["ink-placeholder-chip", {
                "ink-placeholder-chip--found": E.found,
                "ink-placeholder-chip--required-missing": E.requiredMissing
              }]),
              "data-ink-placeholder": E.token,
              "data-found": E.found ? "true" : "false"
            }, [
              v(p(ee), {
                name: E.found ? "check" : "info",
                size: 11
              }, null, 8, ["name"]),
              l("span", null, O(E.token), 1),
              l("span", null, "· " + O(E.desc), 1)
            ], 10, e2))), 128))
          ]),
          z.value ? (w(), $("div", t2, [
            v(p(ee), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            b[31] || (b[31] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。")
            ], -1))
          ])) : q("", !0),
          v(p(tt), {
            modelValue: d.value.workflowJson,
            "onUpdate:modelValue": b[17] || (b[17] = (E) => d.value.workflowJson = E),
            label: "API 格式工作流内容",
            placeholder: '{"3": {"class_type": "KSampler", "inputs": {"seed": "%seed%"}}}',
            monospace: "",
            rows: 10,
            error: H.value.status === "error" ? H.value.message : void 0,
            hint: H.value.status !== "error" ? H.value.message : void 0,
            "data-ink-input": "comfy-workflow"
          }, null, 8, ["modelValue", "error", "hint"])
        ])),
        l("div", n2, [
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            onClick: b[18] || (b[18] = (E) => d.value = null)
          }, {
            default: Q(() => [...b[32] || (b[32] = [
              ye("取消", -1)
            ])]),
            _: 1
          }),
          v(p(ae), {
            variant: "primary",
            size: "sm",
            disabled: d.value.backendType === "comfyui" && (z.value || H.value.status === "error"),
            "data-ink-action": "save-profile",
            onClick: te
          }, {
            default: Q(() => [...b[33] || (b[33] = [
              ye(" 保存方案 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"])
        ])
      ])) : q("", !0)
    ]));
  }
}), a2 = {
  class: "ink-page",
  "data-ink-page": "settings"
}, o2 = { class: "ink-section ink-section--flush" }, r2 = { class: "ink-editor-grid ink-editor-grid--2" }, s2 = { class: "ink-section" }, l2 = { class: "ink-setting-row" }, d2 = { class: "ink-setting-row" }, c2 = { class: "ink-range-wrap" }, u2 = ["value"], f2 = { class: "ink-range-value" }, p2 = { class: "ink-setting-row" }, m2 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动选句"
}, g2 = ["data-ink-auto-select-override", "onClick"], k2 = { class: "ink-setting-row" }, h2 = { class: "ink-setting-row" }, v2 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动生图"
}, b2 = ["data-ink-auto-generate-override", "onClick"], y2 = { class: "ink-section" }, x2 = { class: "ink-setting-row" }, w2 = { class: "ink-range-wrap" }, _2 = ["value"], S2 = { class: "ink-range-value" }, C2 = { class: "ink-setting-row" }, I2 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "画廊缓存上限"
}, $2 = ["data-ink-history-limit", "onClick"], P2 = { class: "ink-section" }, T2 = { class: "ink-setting-row" }, E2 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "界面主题"
}, A2 = ["data-ink-theme-btn", "onClick"], M2 = { class: "ink-setting-row" }, N2 = { class: "ink-section" }, z2 = { class: "ink-page-actions" }, O2 = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-settings-panel": ""
}, L2 = { class: "ink-editor-head" }, R2 = { class: "ink-editor-foot" }, D2 = /* @__PURE__ */ Ve({
  __name: "SettingsPage",
  setup(e) {
    const t = En(), n = /* @__PURE__ */ pe(!1), i = /* @__PURE__ */ pe(""), a = /* @__PURE__ */ pe(null), o = le(
      () => N.llmConnections.map((te) => ({
        value: te.id,
        label: te.name,
        subtitle: te.mode === "st_main" ? "跟随酒馆主 API" : te.model || te.baseUrl
      }))
    ), r = le(
      () => N.profiles.map((te) => ({
        value: te.id,
        label: te.name,
        subtitle: te.backendType === "nai" ? "NovelAI" : "ComfyUI"
      }))
    ), s = [
      { value: "inherit", label: "跟随全局" },
      { value: "on", label: "强制开启" },
      { value: "off", label: "强制关闭" }
    ], c = [
      { value: "auto", label: "跟随酒馆" },
      { value: "dark", label: "暗墨" },
      { value: "light", label: "暖纸" }
    ], f = [200, 500, 1e3, 2e3];
    function d(te) {
      return te === !0 ? "on" : te === !1 ? "off" : "inherit";
    }
    function m(te) {
      N.activeLlmConnectionId = String(te), Pe(t);
    }
    function y(te) {
      N.activeProfileId = String(te), Pe(t);
    }
    function _(te) {
      N.autoSelectOnAssistantMessage = te, Pe(t);
    }
    function T(te) {
      const B = Math.max(1, Math.min(5, Number(te.target.value) || 2));
      N.autoSelectMaxSentences = B, Pe(t);
    }
    async function x(te) {
      te === "inherit" ? delete Me.autoSelectOverride : Me.autoSelectOverride = te === "on", await ba(t);
    }
    function P(te) {
      N.autoGenerateAfterPrompt = te, Pe(t);
    }
    async function z(te) {
      te === "inherit" ? delete Me.autoGenerateOverride : Me.autoGenerateOverride = te === "on", await ba(t);
    }
    function D(te) {
      const B = Math.max(0, Math.min(5, Number(te.target.value) || 0));
      N.contextPreviousMessages = B, Pe(t);
    }
    async function H(te) {
      const B = N.imageHistoryLimit;
      if (N.imageHistoryLimit = te, !Pe(t)) {
        N.imageHistoryLimit = B;
        return;
      }
      try {
        await wh(N.imageHistoryLimit);
      } catch (j) {
        t.error(j instanceof Error ? j.message : "更新画廊缓存失败");
      }
    }
    function X(te) {
      N.theme = te, Xa(te), Pe(t);
    }
    function J(te) {
      N.showFloatingBall = te, Pe(t);
    }
    async function V() {
      try {
        const te = js();
        kr("inkframe-settings.json", te) ? t.success("已导出配置（不含密钥）") : await qn(te) ? t.success("已复制配置 JSON（不含密钥）") : t.error("导出失败");
      } catch (te) {
        t.error(`导出失败：${te instanceof Error ? te.message : String(te)}`);
      }
    }
    async function F() {
      try {
        const te = js();
        await qn(te) ? t.success("已复制配置 JSON（不含密钥）") : t.error("复制失败");
      } catch (te) {
        t.error(`导出失败：${te instanceof Error ? te.message : String(te)}`);
      }
    }
    function re(te) {
      const B = te.trim();
      if (!B) {
        t.warning("请先粘贴或选择配置 JSON");
        return;
      }
      try {
        const U = at() ?? { extensionSettings: {} };
        cm(B, U), Xa(N.theme), t.success("已导入配置"), i.value = "", n.value = !1;
      } catch (j) {
        t.error(`导入配置失败：${j instanceof Error ? j.message : String(j)}`);
      }
    }
    async function Y(te) {
      var U;
      const B = te.target, j = (U = B.files) == null ? void 0 : U[0];
      if (B.value = "", !!j)
        try {
          re(await j.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return (te, B) => (w(), $("div", a2, [
      B[22] || (B[22] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "通用设置")
        ])
      ], -1)),
      l("section", o2, [
        B[5] || (B[5] = l("h3", { class: "ink-section-title" }, "默认配置", -1)),
        l("div", r2, [
          v(p(Ge), {
            "model-value": p(N).activeLlmConnectionId,
            options: o.value,
            label: "提示词 LLM",
            placeholder: "选择渠道...",
            "data-ink-select": "default-llm",
            "onUpdate:modelValue": m
          }, null, 8, ["model-value", "options"]),
          v(p(Ge), {
            "model-value": p(N).activeProfileId,
            options: r.value,
            label: "模型方案",
            placeholder: "选择方案...",
            "data-ink-select": "default-profile",
            "onUpdate:modelValue": y
          }, null, 8, ["model-value", "options"])
        ])
      ]),
      l("section", s2, [
        B[9] || (B[9] = l("h3", { class: "ink-section-title" }, "自动化", -1)),
        l("div", l2, [
          v(p(Ei), {
            "model-value": p(N).autoSelectOnAssistantMessage,
            label: "回复后自动选句写词",
            "data-ink-switch": "auto-select-global",
            "onUpdate:modelValue": _
          }, null, 8, ["model-value"])
        ]),
        l("div", d2, [
          B[6] || (B[6] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "单楼选句上限")
          ], -1)),
          l("div", c2, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "1",
              max: "5",
              step: "1",
              value: p(N).autoSelectMaxSentences,
              "aria-label": "单楼选句上限",
              "data-ink-range": "auto-select-max",
              onInput: T
            }, null, 40, u2),
            l("span", f2, O(p(N).autoSelectMaxSentences) + " 句", 1)
          ])
        ]),
        l("div", p2, [
          B[7] || (B[7] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "当前聊天 · 自动选句")
          ], -1)),
          l("div", m2, [
            (w(), $(ke, null, Ee(s, (j) => l("button", {
              key: j.value,
              type: "button",
              class: fe(["ink-segmented-btn", {
                "ink-segmented-btn--active": d(p(Me).autoSelectOverride) === j.value
              }]),
              "data-ink-auto-select-override": j.value,
              onClick: (U) => x(j.value)
            }, O(j.label), 11, g2)), 64))
          ])
        ]),
        l("div", k2, [
          v(p(Ei), {
            "model-value": p(N).autoGenerateAfterPrompt,
            label: "写词后自动生图",
            description: "关闭时停留在草稿态",
            "data-ink-switch": "auto-generate-global",
            "onUpdate:modelValue": P
          }, null, 8, ["model-value"])
        ]),
        l("div", h2, [
          B[8] || (B[8] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "当前聊天 · 自动生图")
          ], -1)),
          l("div", v2, [
            (w(), $(ke, null, Ee(s, (j) => l("button", {
              key: j.value,
              type: "button",
              class: fe(["ink-segmented-btn", {
                "ink-segmented-btn--active": d(p(Me).autoGenerateOverride) === j.value
              }]),
              "data-ink-auto-generate-override": j.value,
              onClick: (U) => z(j.value)
            }, O(j.label), 11, b2)), 64))
          ])
        ])
      ]),
      l("section", y2, [
        l("div", x2, [
          B[10] || (B[10] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "前文上下文楼数"),
            l("span", { class: "ink-setting-desc" }, "0 为仅看本楼")
          ], -1)),
          l("div", w2, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "0",
              max: "5",
              step: "1",
              value: p(N).contextPreviousMessages,
              "aria-label": "前文上下文楼数",
              "data-ink-range": "context-messages",
              onInput: D
            }, null, 40, _2),
            l("span", S2, O(p(N).contextPreviousMessages) + " 楼", 1)
          ])
        ]),
        l("div", C2, [
          B[11] || (B[11] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "画廊缓存上限"),
            l("span", { class: "ink-setting-desc" }, "超出时优先淘汰未收藏")
          ], -1)),
          l("div", I2, [
            (w(), $(ke, null, Ee(f, (j) => l("button", {
              key: j,
              type: "button",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": p(N).imageHistoryLimit === j }]),
              "data-ink-history-limit": j,
              onClick: (U) => H(j)
            }, O(j) + " 张 ", 11, $2)), 64))
          ])
        ])
      ]),
      l("section", P2, [
        B[13] || (B[13] = l("h3", { class: "ink-section-title" }, "外观", -1)),
        l("div", T2, [
          B[12] || (B[12] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "界面主题")
          ], -1)),
          l("div", E2, [
            (w(), $(ke, null, Ee(c, (j) => l("button", {
              key: j.value,
              type: "button",
              class: fe(["ink-segmented-btn", { "ink-segmented-btn--active": p(N).theme === j.value }]),
              "data-ink-theme-btn": j.value,
              onClick: (U) => X(j.value)
            }, O(j.label), 11, A2)), 64))
          ])
        ]),
        l("div", M2, [
          v(p(Ei), {
            "model-value": p(N).showFloatingBall,
            label: "显示悬浮球",
            "data-ink-switch": "floating-ball",
            "onUpdate:modelValue": J
          }, null, 8, ["model-value"])
        ])
      ]),
      l("section", N2, [
        B[21] || (B[21] = l("div", { class: "ink-section-head" }, [
          l("h3", { class: "ink-section-title" }, "配置备份"),
          l("span", { class: "ink-field-hint" }, "不含本机密钥")
        ], -1)),
        l("div", z2, [
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "export-settings",
            onClick: V
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "download",
                size: 14
              }),
              B[14] || (B[14] = l("span", null, "导出 JSON", -1))
            ]),
            _: 1
          }),
          v(p(ae), {
            variant: "ghost",
            size: "sm",
            "data-ink-action": "copy-settings-json",
            onClick: F
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "copy",
                size: 14
              }),
              B[15] || (B[15] = l("span", null, "复制 JSON", -1))
            ]),
            _: 1
          }),
          v(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "toggle-import-settings",
            onClick: B[0] || (B[0] = (j) => n.value = !n.value)
          }, {
            default: Q(() => [
              v(p(ee), {
                name: "upload",
                size: 14
              }),
              B[16] || (B[16] = l("span", null, "导入 JSON", -1))
            ]),
            _: 1
          })
        ]),
        n.value ? (w(), $("div", O2, [
          l("div", L2, [
            B[18] || (B[18] = l("h4", { class: "ink-editor-title" }, "导入配置", -1)),
            v(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: B[1] || (B[1] = (j) => {
                var U;
                return (U = a.value) == null ? void 0 : U.click();
              })
            }, {
              default: Q(() => [
                v(p(ee), {
                  name: "upload",
                  size: 13
                }),
                B[17] || (B[17] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "importFileInput",
              ref: a,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: Y
            }, null, 544)
          ]),
          v(p(tt), {
            modelValue: i.value,
            "onUpdate:modelValue": B[2] || (B[2] = (j) => i.value = j),
            label: "粘贴配置 JSON",
            monospace: "",
            rows: 6,
            placeholder: '{"version": 1, ...}',
            "data-ink-input": "import-settings-json"
          }, null, 8, ["modelValue"]),
          l("div", R2, [
            v(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: B[3] || (B[3] = (j) => n.value = !1)
            }, {
              default: Q(() => [...B[19] || (B[19] = [
                ye("取消", -1)
              ])]),
              _: 1
            }),
            v(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "confirm-import-settings",
              onClick: B[4] || (B[4] = (j) => re(i.value))
            }, {
              default: Q(() => [...B[20] || (B[20] = [
                ye(" 确认导入 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : q("", !0)
      ])
    ]));
  }
}), V2 = {
  class: "ink-app-root",
  "data-ink-app-root": ""
}, U2 = { class: "ink-app-settings-modal" }, j2 = { class: "ink-settings-brand" }, H2 = {
  class: "ink-settings-brand-mark",
  "aria-hidden": "true"
}, F2 = { class: "ink-settings-shell" }, B2 = {
  class: "ink-settings-nav",
  "aria-label": "设置中心导航"
}, J2 = { class: "ink-settings-nav-summary" }, K2 = { class: "ink-settings-nav-meta" }, W2 = ["title"], q2 = { class: "ink-settings-nav-meta" }, G2 = ["title"], Y2 = {
  class: "ink-settings-content",
  "data-ink-settings-content": ""
}, Z2 = {
  key: 0,
  class: "ink-app-ann-bar-dock",
  "data-ink-app-annotation-dock": ""
}, X2 = /* @__PURE__ */ Ve({
  __name: "App",
  props: {
    annotationSession: {}
  },
  emits: ["annotationRemove", "annotationClear", "annotationConfirm", "annotationCancel", "annotationClearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = t, i = /* @__PURE__ */ pe(!1);
    let a = null;
    function o() {
      typeof window > "u" || typeof window.matchMedia != "function" || (i.value = window.matchMedia("(max-width: 768px)").matches);
    }
    Er(() => {
      var P;
      typeof window < "u" && typeof window.matchMedia == "function" && (a = window.matchMedia("(max-width: 768px)"), i.value = a.matches, (P = a.addEventListener) == null || P.call(a, "change", o));
    }), Qn(() => {
      var P;
      (P = a == null ? void 0 : a.removeEventListener) == null || P.call(a, "change", o);
    });
    const r = le(
      () => gv.map((P) => ({
        id: P.id,
        label: P.label,
        icon: P.icon,
        badge: P.id === "debug" && ut.length > 0 ? ut.length : void 0
      }))
    ), s = le(
      () => {
        var P;
        return ((P = N.profiles.find((z) => z.id === N.activeProfileId)) == null ? void 0 : P.name) ?? "未选择";
      }
    ), c = le(
      () => {
        var P;
        return ((P = N.llmConnections.find((z) => z.id === N.activeLlmConnectionId)) == null ? void 0 : P.name) ?? "未配置";
      }
    );
    function f(P) {
      P || Io();
    }
    function d(P) {
      Mt.activeTab = P;
    }
    function m(P) {
      n("annotationRemove", P);
    }
    function y() {
      n("annotationClear");
    }
    function _() {
      n("annotationConfirm");
    }
    function T() {
      n("annotationCancel");
    }
    function x() {
      n("annotationClearRangeAnchor");
    }
    return (P, z) => (w(), $("div", V2, [
      l("div", U2, [
        v(p(zg), {
          open: p(Mt).open,
          title: "Inkframe 设置中心",
          width: "xl",
          "onUpdate:open": f
        }, {
          header: Q(() => [
            l("div", j2, [
              l("span", H2, [
                v(p(ee), {
                  name: "highlighter",
                  size: 17
                })
              ]),
              z[0] || (z[0] = l("div", { class: "ink-settings-brand-text" }, [
                l("h2", { class: "ink-settings-brand-title" }, "Inkframe")
              ], -1))
            ])
          ]),
          default: Q(() => [
            l("div", F2, [
              l("nav", B2, [
                v(p(Yd), {
                  "model-value": p(Mt).activeTab,
                  tabs: r.value,
                  orientation: i.value ? "horizontal" : "vertical",
                  "onUpdate:modelValue": d
                }, null, 8, ["model-value", "tabs", "orientation"]),
                l("div", J2, [
                  l("div", K2, [
                    z[1] || (z[1] = l("span", { class: "ink-settings-nav-meta-label" }, "当前方案", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: s.value
                    }, O(s.value), 9, W2)
                  ]),
                  l("div", q2, [
                    z[2] || (z[2] = l("span", { class: "ink-settings-nav-meta-label" }, "提示词 LLM", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: c.value
                    }, O(c.value), 9, G2)
                  ])
                ])
              ]),
              l("main", Y2, [
                p(Mt).activeTab === "connections" ? (w(), we(Hy, { key: 0 })) : p(Mt).activeTab === "profiles" ? (w(), we(i2, { key: 1 })) : p(Mt).activeTab === "presets" ? (w(), we(hw, { key: 2 })) : p(Mt).activeTab === "characters" ? (w(), we(w1, { key: 3 })) : p(Mt).activeTab === "gallery" ? (w(), we(f0, { key: 4 })) : p(Mt).activeTab === "debug" ? (w(), we(Rx, { key: 5 })) : (w(), we(D2, { key: 6 }))
              ])
            ])
          ]),
          _: 1
        }, 8, ["open"])
      ]),
      e.annotationSession && e.annotationSession.active ? (w(), $("div", Z2, [
        v(pv, {
          session: e.annotationSession,
          onRemove: m,
          onClear: y,
          onConfirm: _,
          onCancel: T,
          onClearRangeAnchor: x
        }, null, 8, ["session"])
      ])) : q("", !0),
      v(Nb),
      v(p(Ug)),
      v(p(Gg))
    ]));
  }
});
let Ii, mt;
const za = En(), qo = (e) => e instanceof Error ? e.message : String(e);
function Go(e) {
  const t = e && typeof e == "object" ? e.messageId : e;
  return typeof t == "number" && Number.isSafeInteger(t) && t >= 0 ? t : void 0;
}
function Yo(e, t, n) {
  const i = document.createElement("button");
  return i.id = e, i.type = "button", i.className = "ink-floor-btn", i.title = t, i.setAttribute("aria-label", t), i.setAttribute("aria-haspopup", "dialog"), i.style.cssText = "flex-shrink:0;touch-action:manipulation;align-self:center", i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>', i.onclick = n, i;
}
function Q2(e = {}) {
  if (Ii) return;
  mt == null || mt();
  let t = e.context ?? Ot();
  const n = [];
  Ii = n;
  try {
    let i = function(D) {
      var X, J, V;
      const H = /* @__PURE__ */ new Map();
      for (const F of document.querySelectorAll("#chat .mes[mesid]")) {
        const re = F.getAttribute("mesid");
        if (!/^\d+$/.test(re)) continue;
        const Y = Number(re);
        (X = t.chat) != null && X[Y] ? H.set(Y, F) : (J = F.querySelector(".ink-floor-actions")) == null || J.remove();
      }
      for (const [F, re] of c)
        H.get(F) !== re && (s.disposeMessage(F), (V = re.querySelector(".ink-floor-actions")) == null || V.remove(), c.delete(F));
      for (const [F, re] of H)
        D !== void 0 && D !== F || (s.hydrateMessage(re, gt(t), F, t.chat[F]), c.set(F, re));
    }, a = function(D) {
      const H = Go(D);
      (H === void 0 || Ue.messageId === H) && bn(), i(H);
    }, o = function(D) {
      const H = gt(t);
      for (const X of [...Ze.values()])
        X.target.chatId === H && (D === void 0 || X.target.messageId === D) && bi(X.target);
    }, r = function(D) {
      const H = Go(D);
      o(H), a(D);
    };
    if (rm(t), Vi().catch(() => {
    }), qr(), n.push(() => vm()), Xa(N.theme), n.push(Sm(), dn(() => N.theme, (D) => Xa(D))), e.autoMount !== !1) {
      const D = Kd({ id: "inkframe-app-host", extraCss: [mv] });
      document.body.append(D.host);
      const H = vd(X2, {
        annotationSession: Ue,
        onAnnotationRemove: jp,
        onAnnotationClear: Hp,
        onAnnotationConfirm: () => void Bp().catch((F) => za.error(qo(F))),
        onAnnotationCancel: bn,
        onAnnotationClearRangeAnchor: () => {
          Ue.rangeAnchorToken = null;
        }
      });
      n.push(() => {
        H.unmount(), D.dispose(), D.host.remove();
      }), H.mount(D.mountTarget);
      const X = document.querySelector("#top-settings-holder") ?? document.querySelector("#top-bar");
      if (X && !document.getElementById("inkframe-nav-btn")) {
        const F = Yo("inkframe-nav-btn", "Inkframe 设置", () => al());
        X.append(F), n.push(() => {
          F.onclick = null, F.remove();
        });
      }
      const J = document.querySelector("#extensionsMenu");
      if (J && !document.getElementById("inkframe-ext-menu-item")) {
        const F = Yo("inkframe-ext-menu-item", "Inkframe", () => Pc());
        F.append(document.createTextNode("Inkframe")), F.style.cssText += ";width:100%;justify-content:flex-start;gap:8px;padding:0 12px", J.append(F), n.push(() => {
          F.onclick = null, F.remove();
        });
      }
      let V;
      n.push(dn(() => N.showFloatingBall, (F) => {
        if (!F) {
          V == null || V.remove(), V = void 0;
          return;
        }
        V || (V = Yo("inkframe-floating-ball", "Inkframe 设置", () => al()), V.style.cssText += ";position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;border-radius:50%;background:var(--SmartThemeBlurTintColor,#1e2028);color:var(--SmartThemeBodyColor,#ece8e1)", document.body.append(V));
      }, { immediate: !0 })), n.push(() => {
        V && (V.onclick = null, V.remove());
      });
    }
    const s = Eh(Gh({
      onOpenLightbox: _h,
      onSelectExisting: (D, H) => {
        s.scrollToAnnotation(H);
      },
      onNotice: (D) => {
        za.info(D);
      }
    })), c = /* @__PURE__ */ new Map();
    n.push(() => {
      var D;
      s.disposeAll();
      for (const H of c.values()) (D = H.querySelector(".ink-floor-actions")) == null || D.remove();
      c.clear();
    }), n.push(jh(i)), n.push(Yh(() => i()));
    const f = ev();
    let d = !1, m = !1, y, _;
    const T = (D) => `${rn(D)}:${Ra(D.mes)}`, x = () => {
      f.reset(), d = !1, m = !1, _ = void 0, y = void 0;
    }, P = () => {
      var H, X;
      const D = (at() ?? t).streamingProcessor;
      return !!(D && (D.isStopped || (X = (H = D.abortController) == null ? void 0 : H.signal) != null && X.aborted));
    }, z = () => {
      var V, F;
      if (!d || !m || !_) return;
      if (P()) {
        x();
        return;
      }
      const D = _, H = (V = t.chat) == null ? void 0 : V[D.id];
      if (!H || H !== D.message || gt(t) !== D.chatId || rn(H) !== D.swipeId || H.mes !== D.text) return;
      d = !1, _ = void 0;
      const X = JSON.stringify([D.chatId, D.id, D.swipeId, Ra(D.text)]);
      f.complete(X, {
        isUser: H.is_user,
        isSystem: H.is_system,
        alreadyPlanned: ((F = sn(H)) == null ? void 0 : F.autoPlannedHash) === Ra(H.mes)
      }) && (Me.autoSelectOverride ?? N.autoSelectOnAssistantMessage) && Cc(D.id, { source: "auto" }).catch((re) => za.error(qo(re)));
    };
    n.push(Qh({
      CHAT_CHANGED: () => {
        bn(), lr(), t = at() ?? t, Hd(t), x(), s.disposeAll(), i();
      },
      MESSAGE_SWIPED: r,
      MESSAGE_UPDATED: r,
      MESSAGE_EDITED: r,
      MESSAGE_RENDERED: a,
      CHARACTER_MESSAGE_RENDERED: a,
      USER_MESSAGE_RENDERED: a,
      MESSAGE_DELETED: () => {
        bn(), lr(gt(t)), i();
      },
      MESSAGE_SWIPE_DELETED: (D) => {
        const H = Xh(D);
        H && (Ue.messageId === H.messageId && bn(), qh(H).catch((X) => za.error(qo(X))));
      },
      GENERATION_STARTED: (D, H, X) => {
        var Y;
        const J = typeof D == "string" ? D : void 0, V = J === "quiet" || !!(H != null && H.quiet);
        if (!!X || V || J === "dry-run" || J === "impersonate") {
          d || f.start({ type: J, dryRun: !!X, quiet: V });
          return;
        }
        f.start({ type: J, dryRun: !1, quiet: !1 }), d = !0, m = !1, _ = void 0;
        const re = (Y = t.chat) == null ? void 0 : Y.at(-1);
        y = re ? { message: re, version: T(re) } : void 0;
      },
      GENERATION_STOPPED: () => {
        f.stop(), d = !1, _ = void 0;
      },
      MESSAGE_RECEIVED: (D, H) => {
        var V, F;
        if (P()) {
          x();
          return;
        }
        const X = Go(D), J = X === void 0 || (V = t.chat) == null ? void 0 : V[X];
        !d || X === void 0 || X !== (((F = t.chat) == null ? void 0 : F.length) ?? 0) - 1 || !J || J.is_user || J.is_system || !J.mes.trim() || H === "first_message" || (y == null ? void 0 : y.message) === J && y.version === T(J) || (_ = { id: X, message: J, chatId: gt(t), swipeId: rn(J), text: J.mes }, m && queueMicrotask(z));
      },
      // stopGeneration() hides the Stop button (ENDED) before emitting STOPPED.
      // Let that synchronous cancellation win before dispatching a paid request.
      GENERATION_ENDED: () => {
        d && (m = !0, _ && queueMicrotask(z));
      }
    }, t)), n.push(x), i();
  } catch (i) {
    throw e_(), i;
  }
}
function e_() {
  mt == null || mt(), Ht(), vi.value = "", bn(), lr(), sc({ closeDb: !0 });
  for (const e of (Ii == null ? void 0 : Ii.splice(0).reverse()) ?? []) e();
  Ii = void 0, Io(), Ig(), Gd();
}
function t_() {
  if (!at() && !document.querySelector("#chat")) return;
  let t, n, i = 0;
  mt = () => {
    clearTimeout(t), n == null || n(), document.removeEventListener("DOMContentLoaded", a), mt = void 0;
  };
  function a() {
    const o = at();
    if (o != null && o.eventSource && document.querySelector("#chat") && document.body) {
      mt == null || mt(), Q2({ context: o });
      return;
    }
    !n && (o != null && o.eventSource) && (n = $c("APP_READY", a, o)), clearTimeout(t), ++i < 120 ? t = setTimeout(a, 250) : mt == null || mt();
  }
  document.addEventListener("DOMContentLoaded", a, { once: !0 }), a();
}
typeof window < "u" && typeof document < "u" && t_();
export {
  e_ as disposeInkframe,
  Q2 as initInkframe
};
