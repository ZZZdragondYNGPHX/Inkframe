var Ju = Object.defineProperty;
var Wu = (e, t, n) => t in e ? Ju(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var $n = (e, t, n) => Wu(e, typeof t != "symbol" ? t + "" : t, n);
/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function ts(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Ke = {}, hi = [], vi = () => {
}, dd = () => !1, To = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Mo = (e) => e.startsWith("onUpdate:"), rt = Object.assign, cd = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Ku = Object.prototype.hasOwnProperty, Ue = (e, t) => Ku.call(e, t), Ee = Array.isArray, ei = (e) => qi(e) === "[object Map]", uo = (e) => qi(e) === "[object Set]", Gs = (e) => qi(e) === "[object Date]", He = (e) => typeof e == "function", Xe = (e) => typeof e == "string", rn = (e) => typeof e == "symbol", Be = (e) => e !== null && typeof e == "object", ud = (e) => (Be(e) || He(e)) && He(e.then) && He(e.catch), fd = Object.prototype.toString, qi = (e) => fd.call(e), Gu = (e) => qi(e).slice(8, -1), pd = (e) => qi(e) === "[object Object]", ns = (e) => Xe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, sa = /* @__PURE__ */ ts(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), qu = 1e4, No = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const a = t[i];
    return a !== void 0 ? a : (++n > qu && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, Yu = /-\w/g, en = /* @__PURE__ */ No((e) => e.replace(Yu, (t) => t.slice(1).toUpperCase())), Xu = /\B([A-Z])/g, li = /* @__PURE__ */ No(
  (e) => e.replace(Xu, "-$1").toLowerCase()
), md = /* @__PURE__ */ No((e) => e.charAt(0).toUpperCase() + e.slice(1)), Zo = /* @__PURE__ */ No((e) => e ? `on${md(e)}` : ""), gn = (e, t) => !Object.is(e, t), er = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, gd = (e, t, n, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, Qu = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, Zu = (e) => {
  const t = Xe(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let qs;
const Oo = () => qs || (qs = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function zo(e) {
  if (Ee(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], a = Xe(i) ? af(i) : zo(i);
      if (a)
        for (const o in a)
          t[o] = a[o];
    }
    return t;
  } else if (Xe(e) || Be(e))
    return e;
}
const ef = /;(?![^(]*\))/g, tf = /:([^]+)/, nf = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function af(e) {
  const t = {};
  return e.replace(nf, (n) => n.startsWith("/*") ? "" : n).split(ef).forEach((n) => {
    if (n) {
      const i = n.split(tf);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function pe(e) {
  let t = "";
  if (Xe(e))
    t = e;
  else if (Ee(e))
    for (let n = 0; n < e.length; n++) {
      const i = pe(e[n]);
      i && (t += i + " ");
    }
  else if (Be(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const of = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", rf = /* @__PURE__ */ ts(of);
function hd(e) {
  return !!e || e === "";
}
function sf(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let a = 0; i && a < e.length; a++)
    i = Ro(e[a], t[a], n);
  return i;
}
function Ys(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), a = new Uint8Array(i.length);
  for (const o of e) {
    let r = -1;
    for (let s = 0; s < i.length; s++)
      if (!a[s] && Ro(o, i[s], n)) {
        r = s;
        break;
      }
    if (r < 0) return !1;
    a[r] = 1;
  }
  return !0;
}
function lf(e, t, n) {
  let i = ei(e), a = ei(t);
  if (i || a || (i = uo(e), a = uo(t), i || a))
    return i && a ? Ys(e, t, n) : !1;
  const o = Object.keys(e).length, r = Object.keys(t).length;
  if (o !== r)
    return !1;
  for (const s in e) {
    const d = Ue(e, s), f = Ue(t, s);
    if (d && !f || !d && f || !Ro(e[s], t[s], n))
      return !1;
  }
  return Qs(e) === Qs(t);
}
function Xs(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [a, o] = n;
  if (a.has(e) || o.has(t))
    return a.get(e) === t && o.get(t) === e;
  a.set(e, t), o.set(t, e);
  const r = i(e, t, n);
  return a.delete(e), o.delete(t), r;
}
function Ro(e, t, n) {
  if (e === t) return !0;
  let i = Gs(e), a = Gs(t);
  return i || a ? i && a ? e.getTime() === t.getTime() : !1 : (i = rn(e), a = rn(t), i || a ? e === t : (i = Ee(e), a = Ee(t), i || a ? i && a ? Xs(e, t, n, sf) : !1 : (i = Be(e), a = Be(t), i || a ? !i || !a ? !1 : Xs(e, t, n, lf) : String(e) === String(t))));
}
function Qs(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? qi(e) : String(e);
}
const kd = (e) => !!(e && e.__v_isRef === !0), H = (e) => Xe(e) ? e : e == null ? "" : Ee(e) || Be(e) && (e.toString === fd || !He(e.toString)) ? kd(e) ? H(e.value) : JSON.stringify(e, vd, 2) : String(e), vd = (e, t) => kd(t) ? vd(e, t.value) : ei(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, a], o) => (n[tr(i, o) + " =>"] = a, n),
    {}
  )
} : uo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => tr(n))
} : rn(t) ? tr(t) : Be(t) && !Ee(t) && !pd(t) ? String(t) : t, tr = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    rn(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ze;
class bd {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Ze && (Ze.active ? (this.parent = Ze, this.index = (Ze.scopes || (Ze.scopes = [])).push(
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
      const n = Ze;
      try {
        return Ze = this, t();
      } finally {
        Ze = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Ze, Ze = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Ze === this)
        Ze = this.prevScope;
      else {
        let t = Ze;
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
function yd() {
  return Ze;
}
function df(e, t = !1) {
  Ze && (Ze.active ? Ze.cleanups.push(e) : e());
}
let Fe;
const nr = /* @__PURE__ */ new WeakSet();
class xd {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ze && (Ze.active ? Ze.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, nr.has(this) && (nr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || _d(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Zs(this), Sd(this);
    const t = Fe, n = tn;
    Fe = this, tn = !0;
    try {
      return this.fn();
    } finally {
      Cd(this), Fe = t, tn = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        os(t);
      this.deps = this.depsTail = void 0, Zs(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? nr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Cr(this) && this.run();
  }
  get dirty() {
    return Cr(this);
  }
}
let wd = 0, la, da;
function _d(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = da, da = e;
    return;
  }
  e.next = la, la = e;
}
function is() {
  wd++;
}
function as() {
  if (--wd > 0)
    return;
  if (da) {
    let t = da;
    for (da = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; la; ) {
    let t = la;
    for (la = void 0; t; ) {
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
function Sd(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Cd(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const a = i.prevDep;
    i.version === -1 ? (i === n && (n = a), os(i), cf(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = a;
  }
  e.deps = t, e.depsTail = n;
}
function Cr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Id(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Id(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === ya) || (e.globalVersion = ya, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Cr(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Fe, i = tn;
  Fe = e, tn = !0;
  try {
    Sd(e);
    const a = e.fn(e._value);
    (t.version === 0 || gn(a, e._value)) && (e.flags |= 128, e._value = a, t.version++);
  } catch (a) {
    throw t.version++, a;
  } finally {
    Fe = n, tn = i, Cd(e), e.flags &= -3;
  }
}
function os(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: a } = e;
  if (i && (i.nextSub = a, e.prevSub = void 0), a && (a.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      os(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function cf(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let tn = !0;
const $d = [];
function jn() {
  $d.push(tn), tn = !1;
}
function Hn() {
  const e = $d.pop();
  tn = e === void 0 ? !0 : e;
}
function Zs(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Fe;
    Fe = void 0;
    try {
      t();
    } finally {
      Fe = n;
    }
  }
}
let ya = 0;
class uf {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class rs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Fe || !tn || Fe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Fe)
      n = this.activeLink = new uf(Fe, this), Fe.deps ? (n.prevDep = Fe.depsTail, Fe.depsTail.nextDep = n, Fe.depsTail = n) : Fe.deps = Fe.depsTail = n, Pd(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = Fe.depsTail, n.nextDep = void 0, Fe.depsTail.nextDep = n, Fe.depsTail = n, Fe.deps === n && (Fe.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, ya++, this.notify(t);
  }
  notify(t) {
    is();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      as();
    }
  }
}
function Pd(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        Pd(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Ir = /* @__PURE__ */ new WeakMap(), bi = /* @__PURE__ */ Symbol(
  ""
), $r = /* @__PURE__ */ Symbol(
  ""
), ji = /* @__PURE__ */ Symbol(
  ""
);
function dt(e, t, n) {
  if (tn && Fe) {
    let i = Ir.get(e);
    i || Ir.set(e, i = /* @__PURE__ */ new Map());
    let a = i.get(n);
    a || (i.set(n, a = new rs()), a.map = i, a.key = n), a.track();
  }
}
function Nn(e, t, n, i, a, o) {
  const r = Ir.get(e);
  if (!r) {
    ya++;
    return;
  }
  const s = (d) => {
    d && d.trigger();
  };
  if (is(), t === "clear")
    r.forEach(s);
  else {
    const d = Ee(e), f = d && ns(n);
    if (d && n === "length") {
      const c = Number(i);
      r.forEach((u, m) => {
        (m === "length" || m === ji || !rn(m) && m >= c) && s(u);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && s(r.get(n)), f && s(r.get(ji)), t) {
        case "add":
          d ? f && s(r.get("length")) : (s(r.get(bi)), ei(e) && s(r.get($r)));
          break;
        case "delete":
          d || (s(r.get(bi)), ei(e) && s(r.get($r)));
          break;
        case "set":
          ei(e) && s(r.get(bi));
          break;
      }
  }
  as();
}
function Ei(e) {
  const t = /* @__PURE__ */ Re(e);
  return t === e || (dt(t, "iterate", ji), /* @__PURE__ */ Ut(e)) ? t : /* @__PURE__ */ sn(e) ? /* @__PURE__ */ Rn(e) ? t.map((n) => ai(Vt(n))) : t.map(ai) : t.map(Vt);
}
function Lo(e) {
  return dt(e = /* @__PURE__ */ Re(e), "iterate", ji), e;
}
const ff = (e) => ai(Vt(e));
function En(e) {
  return /* @__PURE__ */ sn(e) ? /* @__PURE__ */ Rn(e) ? ff : ai : Vt;
}
const pf = {
  __proto__: null,
  [Symbol.iterator]() {
    return ir(this, Symbol.iterator, En(this));
  },
  concat(...e) {
    return Ei(this).concat(
      ...e.map((t) => Ee(t) ? Ei(t) : t)
    );
  },
  entries() {
    const e = En(this);
    return ir(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return Pn(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Pn(
      this,
      "filter",
      e,
      t,
      (n) => n.map(En(this)),
      arguments
    );
  },
  find(e, t) {
    return Pn(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => En(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return Pn(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Pn(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => En(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Pn(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Pn(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return ar(this, "includes", e);
  },
  indexOf(...e) {
    return ar(this, "indexOf", e);
  },
  join(e) {
    return Ei(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return ar(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Pn(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Qi(this, "pop");
  },
  push(...e) {
    return Qi(this, "push", e);
  },
  reduce(e, ...t) {
    return tl(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return tl(this, "reduceRight", e, t);
  },
  shift() {
    return Qi(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Pn(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Qi(this, "splice", e);
  },
  toReversed() {
    return Ei(this).toReversed();
  },
  toSorted(e) {
    return Ei(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ei(this).toSpliced(...e);
  },
  unshift(...e) {
    return Qi(this, "unshift", e);
  },
  values() {
    return ir(this, "values", En(this));
  }
};
function ir(e, t, n) {
  const i = Lo(e), a = i[t], o = a.call(i);
  if (i !== e && !/* @__PURE__ */ Ut(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const r = Object.create(Object.getPrototypeOf(o));
      return r.next = () => el(o.next(), n), a !== Ad[t] && Object.defineProperties(r, {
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
    o._next = o.next, o.next = () => el(o._next(), n);
  }
  return o;
}
function el(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Ad = Array.prototype;
function Pn(e, t, n, i, a, o) {
  const r = Lo(e), s = r !== e && !/* @__PURE__ */ Ut(e), d = r[t];
  if (d !== Ad[t]) {
    const u = d.apply(e, o);
    return s ? Vt(u) : u;
  }
  let f = n;
  if (r !== e)
    if (s) {
      const u = En(e);
      f = function(m, k) {
        return n.call(this, u(m), k, e);
      };
    } else n.length > 2 && (f = function(u, m) {
      return n.call(this, u, m, e);
    });
  const c = d.call(r, f, i);
  return s && a ? a(c) : c;
}
function tl(e, t, n, i) {
  const a = Lo(e), o = a !== e && !/* @__PURE__ */ Ut(e);
  let r = n, s = !1;
  if (a !== e)
    if (o) {
      const f = En(e);
      s = i.length === 0, r = function(c, u, m) {
        return s && (s = !1, c = f(c)), n.call(this, c, f(u), m, e);
      };
    } else n.length > 3 && (r = function(f, c, u) {
      return n.call(this, f, c, u, e);
    });
  const d = a[t](r, ...i);
  return s ? En(e)(d) : d;
}
function ar(e, t, n) {
  const i = /* @__PURE__ */ Re(e);
  dt(i, "iterate", ji);
  const a = i[t](...n);
  return (a === -1 || a === !1) && /* @__PURE__ */ ds(n[0]) ? (n[0] = /* @__PURE__ */ Re(n[0]), i[t](...n)) : a;
}
function Qi(e, t, n = []) {
  jn(), is();
  const i = (/* @__PURE__ */ Re(e))[t].apply(e, n);
  return as(), Hn(), i;
}
const mf = /* @__PURE__ */ ts("__proto__,__v_isRef,__isVue"), Ed = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(rn)
);
function gf(e) {
  rn(e) || (e = String(e));
  const t = /* @__PURE__ */ Re(this);
  return dt(t, "has", e), t.hasOwnProperty(e);
}
class Td {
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
      return i === (a ? o ? Cf : zd : o ? Od : Nd).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const r = Ee(t);
    if (!a) {
      let d;
      if (r && (d = pf[n]))
        return d;
      if (n === "hasOwnProperty")
        return gf;
    }
    const s = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ pt(t) ? t : i
    );
    if ((rn(n) ? Ed.has(n) : mf(n)) || (a || dt(t, "get", n), o))
      return s;
    if (/* @__PURE__ */ pt(s)) {
      const d = r && ns(n) ? s : s.value;
      return a && Be(d) ? /* @__PURE__ */ xa(d) : d;
    }
    return Be(s) ? a ? /* @__PURE__ */ xa(s) : /* @__PURE__ */ mt(s) : s;
  }
}
class Md extends Td {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, a) {
    let o = t[n];
    const r = Ee(t) && ns(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ sn(o);
      if (!/* @__PURE__ */ Ut(i) && !/* @__PURE__ */ sn(i) && (o = /* @__PURE__ */ Re(o), i = /* @__PURE__ */ Re(i)), !r && /* @__PURE__ */ pt(o) && !/* @__PURE__ */ pt(i))
        return f || (o.value = i), !0;
    }
    const s = r ? Number(n) < t.length : Ue(t, n), d = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ pt(t) ? t : a
    );
    return t === /* @__PURE__ */ Re(a) && d && (s ? gn(i, o) && Nn(t, "set", n, i) : Nn(t, "add", n, i)), d;
  }
  deleteProperty(t, n) {
    const i = Ue(t, n);
    t[n];
    const a = Reflect.deleteProperty(t, n);
    return a && i && Nn(t, "delete", n, void 0), a;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!rn(n) || !Ed.has(n)) && dt(t, "has", n), i;
  }
  ownKeys(t) {
    return dt(
      t,
      "iterate",
      Ee(t) ? "length" : bi
    ), Reflect.ownKeys(t);
  }
}
class hf extends Td {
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
const kf = /* @__PURE__ */ new Md(), vf = /* @__PURE__ */ new hf(), bf = /* @__PURE__ */ new Md(!0);
const Pr = (e) => e, Fa = (e) => Reflect.getPrototypeOf(e);
function yf(e, t, n) {
  return function(...i) {
    const a = this.__v_raw, o = /* @__PURE__ */ Re(a), r = ei(o), s = e === "entries" || e === Symbol.iterator && r, d = e === "keys" && r, f = a[e](...i), c = n ? Pr : t ? ai : Vt;
    return !t && dt(
      o,
      "iterate",
      d ? $r : bi
    ), rt(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: u, done: m } = f.next();
          return m ? { value: u, done: m } : {
            value: s ? [c(u[0]), c(u[1])] : c(u),
            done: m
          };
        }
      }
    );
  };
}
function Ba(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function xf(e, t) {
  const n = {
    get(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ Re(o), s = /* @__PURE__ */ Re(a);
      e || (gn(a, s) && dt(r, "get", a), dt(r, "get", s));
      const { has: d } = Fa(r), f = t ? Pr : e ? ai : Vt;
      if (d.call(r, a))
        return f(o.get(a));
      if (d.call(r, s))
        return f(o.get(s));
      o !== r && o.get(a);
    },
    get size() {
      const a = this.__v_raw;
      return !e && dt(/* @__PURE__ */ Re(a), "iterate", bi), a.size;
    },
    has(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ Re(o), s = /* @__PURE__ */ Re(a);
      return e || (gn(a, s) && dt(r, "has", a), dt(r, "has", s)), a === s ? o.has(a) : o.has(a) || o.has(s);
    },
    forEach(a, o) {
      const r = this, s = r.__v_raw, d = /* @__PURE__ */ Re(s), f = t ? Pr : e ? ai : Vt;
      return !e && dt(d, "iterate", bi), s.forEach((c, u) => a.call(o, f(c), f(u), r));
    }
  };
  return rt(
    n,
    e ? {
      add: Ba("add"),
      set: Ba("set"),
      delete: Ba("delete"),
      clear: Ba("clear")
    } : {
      add(a) {
        const o = /* @__PURE__ */ Re(this), r = Fa(o), s = /* @__PURE__ */ Re(a), d = !t && !/* @__PURE__ */ Ut(a) && !/* @__PURE__ */ sn(a) ? s : a;
        return r.has.call(o, d) || gn(a, d) && r.has.call(o, a) || gn(s, d) && r.has.call(o, s) || (o.add(d), Nn(o, "add", d, d)), this;
      },
      set(a, o) {
        !t && !/* @__PURE__ */ Ut(o) && !/* @__PURE__ */ sn(o) && (o = /* @__PURE__ */ Re(o));
        const r = /* @__PURE__ */ Re(this), { has: s, get: d } = Fa(r);
        let f = s.call(r, a);
        f || (a = /* @__PURE__ */ Re(a), f = s.call(r, a));
        const c = d.call(r, a);
        return r.set(a, o), f ? gn(o, c) && Nn(r, "set", a, o) : Nn(r, "add", a, o), this;
      },
      delete(a) {
        const o = /* @__PURE__ */ Re(this), { has: r, get: s } = Fa(o);
        let d = r.call(o, a);
        d || (a = /* @__PURE__ */ Re(a), d = r.call(o, a)), s && s.call(o, a);
        const f = o.delete(a);
        return d && Nn(o, "delete", a, void 0), f;
      },
      clear() {
        const a = /* @__PURE__ */ Re(this), o = a.size !== 0, r = a.clear();
        return o && Nn(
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
    n[a] = yf(a, e, t);
  }), n;
}
function ss(e, t) {
  const n = xf(e, t);
  return (i, a, o) => a === "__v_isReactive" ? !e : a === "__v_isReadonly" ? e : a === "__v_isShallow" ? t : a === "__v_raw" ? i : Reflect.get(
    Ue(n, a) && a in i ? n : i,
    a,
    o
  );
}
const wf = {
  get: /* @__PURE__ */ ss(!1, !1)
}, _f = {
  get: /* @__PURE__ */ ss(!1, !0)
}, Sf = {
  get: /* @__PURE__ */ ss(!0, !1)
};
const Nd = /* @__PURE__ */ new WeakMap(), Od = /* @__PURE__ */ new WeakMap(), zd = /* @__PURE__ */ new WeakMap(), Cf = /* @__PURE__ */ new WeakMap();
function If(e) {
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
function mt(e) {
  return /* @__PURE__ */ sn(e) ? e : ls(
    e,
    !1,
    kf,
    wf,
    Nd
  );
}
// @__NO_SIDE_EFFECTS__
function $f(e) {
  return ls(
    e,
    !1,
    bf,
    _f,
    Od
  );
}
// @__NO_SIDE_EFFECTS__
function xa(e) {
  return ls(
    e,
    !0,
    vf,
    Sf,
    zd
  );
}
function ls(e, t, n, i, a) {
  if (!Be(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = a.get(e);
  if (o)
    return o;
  const r = If(Gu(e));
  if (r === 0)
    return e;
  const s = new Proxy(
    e,
    r === 2 ? i : n
  );
  return a.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Rn(e) {
  return /* @__PURE__ */ sn(e) ? /* @__PURE__ */ Rn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function sn(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function ds(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Re(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Re(t) : e;
}
function Pf(e) {
  return !Ue(e, "__v_skip") && Object.isExtensible(e) && gd(e, "__v_skip", !0), e;
}
const Vt = (e) => Be(e) ? /* @__PURE__ */ mt(e) : e, ai = (e) => Be(e) ? /* @__PURE__ */ xa(e) : e;
// @__NO_SIDE_EFFECTS__
function pt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function me(e) {
  return Af(e, !1);
}
function Af(e, t) {
  return /* @__PURE__ */ pt(e) ? e : new Ef(e, t);
}
class Ef {
  constructor(t, n) {
    this.dep = new rs(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Re(t), this._value = n ? t : Vt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ Ut(t) || /* @__PURE__ */ sn(t);
    t = i ? t : /* @__PURE__ */ Re(t), gn(t, n) && (this._rawValue = t, this._value = i ? t : Vt(t), this.dep.trigger());
  }
}
function p(e) {
  return /* @__PURE__ */ pt(e) ? e.value : e;
}
const Tf = {
  get: (e, t, n) => t === "__v_raw" ? e : p(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const a = e[t];
    return /* @__PURE__ */ pt(a) && !/* @__PURE__ */ pt(n) ? (a.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function Rd(e) {
  return /* @__PURE__ */ Rn(e) ? e : new Proxy(e, Tf);
}
class Mf {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new rs(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = ya - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Fe !== this)
      return _d(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Id(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Nf(e, t, n = !1) {
  let i, a;
  return He(e) ? i = e : (i = e.get, a = e.set), new Mf(i, a, n);
}
const Ja = {}, fo = /* @__PURE__ */ new WeakMap();
let pi;
function Of(e, t = !1, n = pi) {
  if (n) {
    let i = fo.get(n);
    i || fo.set(n, i = []), i.push(e);
  }
}
function zf(e, t, n = Ke) {
  const { immediate: i, deep: a, once: o, scheduler: r, augmentJob: s, call: d, onStop: f } = n, c = (L) => a ? L : /* @__PURE__ */ Ut(L) || a === !1 || a === 0 ? Tn(L, 1) : Tn(L);
  let u, m, k, T, S = !1, C = !1;
  if (/* @__PURE__ */ pt(e) ? (m = () => e.value, S = /* @__PURE__ */ Ut(e)) : /* @__PURE__ */ Rn(e) ? (m = () => c(e), S = !0) : Ee(e) ? (C = !0, S = e.some((L) => /* @__PURE__ */ Rn(L) || /* @__PURE__ */ Ut(L)), m = () => e.map((L) => {
    if (/* @__PURE__ */ pt(L))
      return L.value;
    if (/* @__PURE__ */ Rn(L))
      return c(L);
    if (He(L))
      return d ? d(L, 2) : L();
  })) : He(e) ? t ? m = d ? () => d(e, 2) : e : m = () => {
    if (k) {
      jn();
      try {
        k();
      } finally {
        Hn();
      }
    }
    const L = pi;
    pi = u;
    try {
      return d ? d(e, 3, [T]) : e(T);
    } finally {
      pi = L;
    }
  } : m = vi, t && a) {
    const L = m, F = a === !0 ? 1 / 0 : a;
    m = () => Tn(L(), C ? F + 1 : F);
  }
  const R = yd(), $ = () => {
    u.stop(), R && R.active && cd(R.effects, u);
  };
  let U = !1;
  if (o && t) {
    const L = t;
    t = (...F) => {
      U = !0;
      try {
        return L(...F);
      } finally {
        $();
      }
    };
  }
  let J = C ? new Array(e.length).fill(Ja) : Ja;
  const B = (L) => {
    if (!(U || !(u.flags & 1) || !u.dirty && !L))
      if (t) {
        const F = u.run();
        if (L || a || S || (C ? F.some((q, ee) => gn(q, J[ee])) : gn(F, J))) {
          const q = pi;
          jn();
          try {
            k && k(), pi = u;
            const ee = [
              F,
              // pass undefined as the old value when it's changed for the first time
              J === Ja ? void 0 : C && J[0] === Ja ? [] : J,
              T
            ];
            J = F, d ? d(t, 3, ee) : (
              // @ts-expect-error
              t(...ee)
            );
          } finally {
            pi = q, Hn();
          }
        }
      } else
        u.run();
  };
  return s && s(B), u = new xd(m), u.scheduler = r ? () => r(B, !1) : B, T = (L) => Of(L, !1, u), k = u.onStop = () => {
    const L = fo.get(u);
    if (L) {
      if (d)
        d(L, 4);
      else
        for (const F of L) F();
      fo.delete(u);
    }
  }, f && (u.onStop = () => {
    k(), f();
  }), t ? i ? B(!0) : J = u.run() : r ? r(B.bind(null, !0), !0) : u.run(), $.pause = u.pause.bind(u), $.resume = u.resume.bind(u), $.stop = $, $;
}
function Tn(e, t = 1 / 0, n) {
  if (t <= 0 || !Be(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ pt(e))
    Tn(e.value, t, n);
  else if (Ee(e))
    if (/* @__PURE__ */ Rn(e) && !/* @__PURE__ */ sn(e) && !/* @__PURE__ */ Ut(e)) {
      const i = /* @__PURE__ */ Re(e);
      dt(i, "iterate", ji);
      for (let a = 0; a < i.length; a++) {
        const o = i[a];
        Tn(/* @__PURE__ */ pt(o) ? o : Vt(o), t, n);
      }
    } else
      for (let i = 0; i < e.length; i++)
        Tn(e[i], t, n);
  else if (uo(e) || ei(e))
    e.forEach((i) => {
      Tn(i, t, n);
    });
  else if (pd(e)) {
    for (const a in e)
      Tn(e[a], t, n);
    const i = /* @__PURE__ */ Re(e);
    for (const a of Object.getOwnPropertySymbols(i))
      Object.prototype.propertyIsEnumerable.call(i, a) && Tn(e[a], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Oa(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (a) {
    Do(a, t, n);
  }
}
function ln(e, t, n, i) {
  if (He(e)) {
    const a = Oa(e, t, n, i);
    return a && ud(a) && a.catch((o) => {
      Do(o, t, n, void 0, !0);
    }), a;
  }
  if (Ee(e)) {
    const a = [];
    for (let o = 0; o < e.length; o++)
      a.push(ln(e[o], t, n, i));
    return a;
  }
}
function Do(e, t, n, i = !0, a = !1) {
  const o = t ? t.vnode : null, { errorHandler: r, throwUnhandledErrorInProduction: s } = t && t.appContext.config || Ke;
  if (t) {
    let d = t.parent;
    const f = t.proxy, c = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; d; ) {
      const u = d.ec;
      if (u && !d.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!a || d.scope.active)) {
        for (let m = 0; m < u.length; m++)
          if (u[m](e, f, c) === !1)
            return;
      }
      d = d.parent;
    }
    if (r) {
      jn(), Oa(r, null, 10, [
        e,
        f,
        c
      ]), Hn();
      return;
    }
  }
  Rf(e, n, o, i, s);
}
function Rf(e, t, n, i = !0, a = !1) {
  if (a)
    throw e;
  console.error(e);
}
const bt = [];
let Gt = -1;
const pn = [];
let qn = null, Mi = 0;
const Ld = /* @__PURE__ */ Promise.resolve();
let po = null;
function Uo(e) {
  const t = po || Ld;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Lf(e) {
  let t = Gt + 1, n = bt.length;
  for (; t < n; ) {
    const i = t + n >>> 1, a = bt[i], o = wa(a);
    o < e || o === e && a.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function Vo(e) {
  if (!(e.flags & 1)) {
    const t = wa(e), n = bt[bt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= wa(n) ? bt.push(e) : bt.splice(Lf(t), 0, e), e.flags |= 1, Dd();
  }
}
function Dd() {
  po || (po = Ld.then(jd));
}
function Df(e) {
  if (!Ee(e))
    qn && e.id === -1 ? qn.splice(Mi + 1, 0, e) : e.flags & 1 || (pn.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      pn.push(e[t]);
  Dd();
}
function Ud(e, t, n, i = Gt + 1) {
  for (; i < bt.length; i++) {
    const a = bt[i];
    if (a && a.flags & 2) {
      if (e && a.id !== e.uid || t !== void 0 && !(a.id >= t))
        continue;
      bt.splice(i, 1), i = e ? i - 1 : Gt, a.flags & 4 && (a.flags &= -2), a(), a.flags & 4 || (a.flags &= -2);
    }
  }
}
function Vd(e, t, n = 0) {
  if (pn.length) {
    let i = pn, a = 0;
    if (t) {
      i = [];
      for (let r = 0; r < pn.length; r++) {
        const s = pn[r];
        (s.i !== void 0 ? !s.i || s.i.uid < n : t.has(s)) ? pn[a++] = s : i.push(s);
      }
    }
    const o = [...new Set(i)].sort((r, s) => wa(r) - wa(s));
    if (pn.length = a, qn) {
      for (let r = 0; r < o.length; r++)
        qn.push(o[r]);
      return;
    }
    for (qn = o, Mi = 0; Mi < qn.length; Mi++) {
      const r = qn[Mi];
      r.flags & 4 && (r.flags &= -2), r.flags & 8 || r(), r.flags &= -2;
    }
    qn = null, Mi = 0;
  }
}
let or = !1;
function Uf(e, t) {
  if (or) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(pn);
  e(), or = !0;
  try {
    Ud(void 0, t), Vd(void 0, n, t);
  } finally {
    or = !1;
  }
}
const wa = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function jd(e) {
  try {
    for (Gt = 0; Gt < bt.length; Gt++) {
      const t = bt[Gt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Oa(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Gt < bt.length; Gt++) {
      const t = bt[Gt];
      t && (t.flags &= -2);
    }
    Gt = -1, bt.length = 0, Vd(), po = null, (bt.length || pn.length) && jd();
  }
}
let It = null, Hd = null;
function mo(e) {
  const t = It;
  return It = e, Hd = e && e.type.__scopeId || null, t;
}
function Q(e, t = It, n) {
  if (!t || e._n)
    return e;
  const i = (...a) => {
    i._d && ko(-1);
    const o = mo(t), r = Un.length;
    let s;
    try {
      s = e(...a);
    } finally {
      for (let d = Un.length; d > r; d--) ks();
      mo(o), i._d && ko(1);
    }
    return s;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function di(e, t, n, i) {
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
    let d = o[s];
    r ? d.oldValue = r[s].value : i === "mounted" && d.oldValue !== void 0 && (d = rt({}, d, { oldValue: void 0 }));
    let f = d.dir[i];
    f && (jn(), ln(f, n, 8, [
      e.el,
      d,
      a,
      t
    ]), Hn());
  }
}
function Vf(e, t) {
  if (Ot) {
    let n = Ot.provides;
    const i = Ot.parent && Ot.parent.provides;
    i === n && (n = Ot.provides = Object.create(i)), n[e] = t;
  }
}
function cs(e, t, n = !1) {
  const i = vs();
  if (i || Li) {
    let a = Li ? Li._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (a && e in a)
      return a[e];
    if (arguments.length > 1)
      return n && He(t) ? t.call(i && i.proxy) : t;
  }
}
const jf = /* @__PURE__ */ Symbol.for("v-scx"), Hf = () => cs(jf);
function yn(e, t, n) {
  return Ff(e, t, n);
}
function Ff(e, t, n = Ke) {
  const { immediate: i, deep: a, flush: o, once: r } = n, s = rt({}, n), d = t && i || !t && o !== "post";
  let f;
  if ($a) {
    if (o === "sync") {
      const T = Hf();
      f = T.__watcherHandles || (T.__watcherHandles = []);
    } else if (!d) {
      const T = () => {
      };
      return T.stop = vi, T.resume = vi, T.pause = vi, T;
    }
  }
  let c = Ot, u;
  if (c && yd() !== c.scope)
    if (c.scope.active) {
      const T = c.scope.run(() => new bd());
      T.run(
        () => df(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              c = null, u && (u.i = null);
            })
          )
        )
      ), s.onStop = () => T.stop();
    } else
      c = null;
  s.call = (T, S, C) => ln(T, c, S, C);
  let m = !1;
  o === "post" ? s.scheduler = (T) => {
    T.i = c, gt(T, c && c.suspense);
  } : o !== "sync" && (m = !0, s.scheduler = (T, S) => {
    S ? T() : Vo(T);
  }), s.augmentJob = (T) => {
    u = T, t && (T.flags |= 4), m && (T.flags |= 2, c && (T.id = c.uid, T.i = c));
  };
  const k = zf(e, t, s);
  return $a && (f ? f.push(k) : d && k()), k;
}
const Bf = /* @__PURE__ */ Symbol("_vte"), jo = (e) => e.__isTeleport, Mt = /* @__PURE__ */ Symbol("_leaveCb"), Zi = /* @__PURE__ */ Symbol("_enterCb");
function Fd() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return ms(() => {
    e.isMounted = !0;
  }), wn(() => {
    e.isUnmounting = !0;
  }), e;
}
const jt = [Function, Array], Bd = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: jt,
  onEnter: jt,
  onAfterEnter: jt,
  onEnterCancelled: jt,
  // leave
  onBeforeLeave: jt,
  onLeave: jt,
  onAfterLeave: jt,
  onLeaveCancelled: jt,
  // appear
  onBeforeAppear: jt,
  onAppear: jt,
  onAfterAppear: jt,
  onAppearCancelled: jt
}, Jf = {
  name: "BaseTransition",
  props: Bd,
  setup(e, { slots: t }) {
    const n = vs(), i = Fd();
    return () => {
      const a = t.default && us(t.default(), !0), o = a && a.length ? Jd(a) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? Y() : void 0
      );
      if (!o)
        return;
      const r = /* @__PURE__ */ Re(e), { mode: s } = r;
      if (i.isLeaving)
        return rr(o);
      const d = go(o);
      if (!d)
        return rr(o);
      const f = _a(
        d,
        r,
        i,
        n
      );
      d.type !== ct && Ln(d, f);
      let c = n.subTree && go(n.subTree);
      if (c && c.type !== ct && !mi(c, d) && Sa(n.subTree)) {
        let u = _a(
          c,
          r,
          i,
          n
        );
        if (Ln(c, u), s === "out-in" && d.type !== ct)
          return i.isLeaving = !0, u.afterLeave = () => {
            if (i.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const m = () => {
                  n.job.flags & 8 || n.update();
                };
                m.i = n, Vo(m);
              } else
                n.update();
            delete u.afterLeave, c = void 0;
          }, rr(o);
        s === "in-out" && d.type !== ct ? u.delayLeave = (m, k, T) => {
          const S = Wd(
            i,
            c
          );
          S[String(c.key)] = c, m[Mt] = () => {
            k(), m[Mt] = void 0, delete f.delayedLeave, delete u.delayLeave, c = void 0;
          }, f.delayedLeave = () => {
            T(), delete f.delayedLeave, delete u.delayLeave, c = void 0;
          };
        } : c = void 0;
      } else c && (c = void 0);
      return o;
    };
  }
};
function Jd(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== ct) {
        t = n;
        break;
      }
  }
  return t;
}
const Wf = Jf;
function Wd(e, t) {
  const { leavingVNodes: n } = e;
  let i = n.get(t.type);
  return i || (i = /* @__PURE__ */ Object.create(null), n.set(t.type, i)), i;
}
function _a(e, t, n, i) {
  const {
    appear: a,
    mode: o,
    persisted: r = !1,
    onBeforeEnter: s,
    onEnter: d,
    onAfterEnter: f,
    onEnterCancelled: c,
    onBeforeLeave: u,
    onLeave: m,
    onAfterLeave: k,
    onLeaveCancelled: T,
    onBeforeAppear: S,
    onAppear: C,
    onAfterAppear: R,
    onAppearCancelled: $
  } = t, U = String(e.key), J = Wd(n, e), B = (q, ee) => {
    q && ln(
      q,
      i,
      9,
      ee
    );
  }, L = (q, ee) => {
    const K = ee[1];
    B(q, ee), Ee(q) ? q.every((G) => G.length <= 1) && K() : q.length <= 1 && K();
  }, F = {
    mode: o,
    persisted: r,
    beforeEnter(q) {
      let ee = s;
      if (!n.isMounted)
        if (a)
          ee = S || s;
        else
          return;
      q[Mt] && q[Mt](
        !0
        /* cancelled */
      );
      const K = J[U];
      if (K && mi(e, K)) {
        let G = K.el[Mt];
        if (!G) {
          const W = Sa(K);
          G = W && W.el[Mt];
        }
        G && G();
      }
      B(ee, [q]);
    },
    enter(q) {
      if (q[Mt]) {
        F.delayedLeave && F.delayedLeave();
        return;
      }
      let ee = d, K = f, G = c;
      if (!n.isMounted)
        if (a)
          ee = C || d, K = R || f, G = $ || c;
        else
          return;
      let W = !1;
      q[Zi] = (M) => {
        W || (W = !0, M ? B(G, [q]) : B(K, [q]), F.delayedLeave && F.delayedLeave(), q[Zi] = void 0);
      };
      const ne = q[Zi].bind(null, !1);
      ee ? L(ee, [q, ne]) : ne();
    },
    leave(q, ee) {
      const K = String(e.key);
      if (q[Zi] && q[Zi](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return ee();
      B(u, [q]);
      let G = !1;
      q[Mt] = (ne) => {
        G || (G = !0, ee(), ne ? B(T, [q]) : B(k, [q]), q[Mt] = void 0, J[K] === e && delete J[K]);
      };
      const W = q[Mt].bind(null, !1);
      J[K] = e, m ? L(m, [q, W]) : W();
    },
    clone(q) {
      const ee = _a(q, t, n, i);
      return ee.afterLeave = () => {
        F.afterLeave && F.afterLeave();
      }, ee.delayLeave = (K, G, W) => {
        F.delayLeave ? F.delayLeave(K, G, W) : W();
      }, ee.delayedLeave = () => {
        F.delayedLeave && F.delayedLeave();
      }, ee;
    }
  };
  return F;
}
function rr(e) {
  if (fs(e))
    return e = oi(e), e.children = null, e;
}
function go(e) {
  if (!fs(e))
    return jo(e.type) && e.children ? Jd(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && He(n.default))
      return n.default();
  }
}
function Ln(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Ln(
      jo(n.type) && go(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && Ln(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === we && Ee(e.children)) {
    const n = qd(e.children, !1);
    n && Ln(n, t);
  }
}
function us(e, t = !1, n) {
  let i = [], a = 0;
  for (let o = 0; o < e.length; o++) {
    let r = e[o];
    const s = n == null ? r.key : String(n) + String(r.key != null ? r.key : o);
    r.type === we ? (r.patchFlag & 128 && a++, i = i.concat(
      us(r.children, t, s)
    )) : (t || r.type !== ct) && i.push(s != null ? oi(r, { key: s }) : r);
  }
  if (a > 1)
    for (let o = 0; o < i.length; o++)
      i[o].patchFlag = -2;
  return i;
}
function Sa(e) {
  if (e.component)
    return Sa(e.component.subTree);
  if (e.type === we) {
    const t = Ee(e.children) && qd(e.children, !1);
    return t ? Sa(t) : void 0;
  }
  if (e.type !== ct)
    return e;
}
// @__NO_SIDE_EFFECTS__
function We(e, t) {
  return He(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    rt({ name: e.name }, t, { setup: e })
  ) : e;
}
function Kf(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function nl(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const ho = /* @__PURE__ */ new WeakMap();
function ca(e, t, n, i, a = !1) {
  if (Ee(e)) {
    e.forEach(
      (S, C) => ca(
        S,
        t && (Ee(t) ? t[C] : t),
        n,
        i,
        a
      )
    );
    return;
  }
  if (Ri(i) && !a) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && ca(e, t, n, i.component.subTree);
    return;
  }
  const o = i.shapeFlag & 4 ? ys(i.component) : i.el, r = a ? null : o, { i: s, r: d } = e, f = t && t.r, c = s.refs === Ke ? s.refs = {} : s.refs, u = s.setupState, m = /* @__PURE__ */ Re(u), k = u === Ke ? dd : (S) => nl(c, S) ? !1 : Ue(m, S), T = (S, C) => !(C && nl(c, C));
  if (f != null && f !== d) {
    if (il(t), Xe(f))
      c[f] = null, k(f) && (u[f] = null);
    else if (/* @__PURE__ */ pt(f)) {
      const S = t;
      T(f, S.k) && (f.value = null), S.k && (c[S.k] = null);
    }
  }
  if (He(d))
    Oa(d, s, 12, [r, c]);
  else {
    const S = Xe(d), C = /* @__PURE__ */ pt(d);
    if (S || C) {
      const R = () => {
        if (e.f) {
          const $ = S ? k(d) ? u[d] : c[d] : T() || !e.k ? d.value : c[e.k];
          if (a)
            Ee($) && cd($, o);
          else if (Ee($))
            $.includes(o) || $.push(o);
          else if (S)
            c[d] = [o], k(d) && (u[d] = c[d]);
          else {
            const U = [o];
            T(d, e.k) && (d.value = U), e.k && (c[e.k] = U);
          }
        } else S ? (c[d] = r, k(d) && (u[d] = r)) : C && (T(d, e.k) && (d.value = r), e.k && (c[e.k] = r));
      };
      if (r) {
        const $ = () => {
          R(), ho.delete(e);
        };
        $.id = -1, ho.set(e, $), gt($, n);
      } else
        il(e), R();
    }
  }
}
function il(e) {
  const t = ho.get(e);
  t && (t.flags |= 8, ho.delete(e));
}
Oo().requestIdleCallback;
Oo().cancelIdleCallback;
const Ri = (e) => !!e.type.__asyncLoader, fs = (e) => e.type.__isKeepAlive;
function Gf(e, t, n = Ot, i = !1) {
  if (n) {
    const a = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      jn();
      const s = bs(n), d = ln(t, n, e, r);
      return s(), Hn(), d;
    });
    return i ? a.unshift(o) : a.push(o), o;
  }
}
const ps = (e) => (t, n = Ot) => {
  (!$a || e === "sp") && Gf(e, (...i) => t(...i), n);
}, ms = ps("m"), qf = ps("u"), wn = ps(
  "bum"
), Yf = /* @__PURE__ */ Symbol.for("v-ndc");
function ze(e, t, n, i) {
  let a;
  const o = n, r = Ee(e);
  if (r || Xe(e)) {
    const s = r && /* @__PURE__ */ Rn(e);
    let d = !1, f = !1;
    s && (d = !/* @__PURE__ */ Ut(e), f = /* @__PURE__ */ sn(e), e = Lo(e)), a = new Array(e.length);
    for (let c = 0, u = e.length; c < u; c++)
      a[c] = t(
        d ? f ? ai(Vt(e[c])) : Vt(e[c]) : e[c],
        c,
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
  else if (Be(e))
    if (e[Symbol.iterator])
      a = Array.from(
        e,
        (s, d) => t(s, d, void 0, o)
      );
    else {
      const s = Object.keys(e);
      a = new Array(s.length);
      for (let d = 0, f = s.length; d < f; d++) {
        const c = s[d];
        a[d] = t(e[c], c, d, o);
      }
    }
  else
    a = [];
  return a;
}
function Dn(e, t, n, i, a, o) {
  if (n == null && (n = {}), It.ce || It.parent && Ri(It.parent) && It.parent.ce) {
    const f = o != null && n.key == null ? rt({}, n, { key: o }) : n, c = Object.keys(f).length > 0;
    return t !== "default" && (f.name = t), w(), Ie(
      we,
      null,
      [b("slot", f, i && i())],
      c ? -2 : 64
    );
  }
  let r = e[t];
  r && r._c && (r._d = !1);
  const s = Un.length;
  w();
  let d;
  try {
    const f = r && Kd(r(n)), c = n.key || o || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    f && f.key;
    d = Ie(
      we,
      {
        key: (c && !rn(c) ? c : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!f && i ? "_fb" : "")
      },
      f || (i ? i() : []),
      f && e._ === 1 ? 64 : -2
    );
  } catch (f) {
    for (let c = Un.length; c > s; c--) ks();
    throw f;
  } finally {
    r && r._c && (r._d = !0);
  }
  return d.scopeId && (d.slotScopeIds = [d.scopeId + "-s"]), d;
}
function Kd(e) {
  return e.some((t) => Hi(t) ? !(t.type === ct || t.type === we && !Kd(t.children)) : !0) ? e : null;
}
const Ar = (e) => e ? cc(e) ? ys(e) : Ar(e.parent) : null, ua = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ rt(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Ar(e.parent),
    $root: (e) => Ar(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => e.type,
    $forceUpdate: (e) => e.f || (e.f = () => {
      Vo(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Uo.bind(e.proxy)),
    $watch: (e) => vi
  })
), sr = (e, t) => e !== Ke && !e.__isScriptSetup && Ue(e, t), Xf = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: a, props: o, accessCache: r, type: s, appContext: d } = e;
    if (t[0] !== "$") {
      const m = r[t];
      if (m !== void 0)
        switch (m) {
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
        if (sr(i, t))
          return r[t] = 1, i[t];
        if (Ue(o, t))
          return r[t] = 3, o[t];
        if (n !== Ke && Ue(n, t))
          return r[t] = 4, n[t];
        r[t] = 0;
      }
    }
    const f = ua[t];
    let c, u;
    if (f)
      return t === "$attrs" && dt(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (c = s.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== Ke && Ue(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      u = d.config.globalProperties, Ue(u, t)
    )
      return u[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: a, ctx: o } = e;
    return sr(a, t) ? (a[t] = n, !0) : Ue(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: a, props: o, type: r }
  }, s) {
    let d;
    return !!(n[s] || sr(t, s) || Ue(o, s) || Ue(i, s) || Ue(ua, s) || Ue(a.config.globalProperties, s) || (d = r.__cssModules) && d[s]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Ue(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Gd() {
  return {
    app: null,
    config: {
      isNativeTag: dd,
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
let Qf = 0;
function Zf(e, t) {
  return function(i, a = null) {
    He(i) || (i = rt({}, i)), a != null && !Be(a) && (a = null);
    const o = Gd(), r = /* @__PURE__ */ new WeakSet(), s = [];
    let d = !1;
    const f = o.app = {
      _uid: Qf++,
      _component: i,
      _props: a,
      _container: null,
      _context: o,
      _instance: null,
      version: Ep,
      get config() {
        return o.config;
      },
      set config(c) {
      },
      use(c, ...u) {
        return r.has(c) || (c && He(c.install) ? (r.add(c), c.install(f, ...u)) : He(c) && (r.add(c), c(f, ...u))), f;
      },
      mixin(c) {
        return f;
      },
      component(c, u) {
        return u ? (o.components[c] = u, f) : o.components[c];
      },
      directive(c, u) {
        return u ? (o.directives[c] = u, f) : o.directives[c];
      },
      mount(c, u, m) {
        if (!d) {
          const k = f._ceVNode || b(i, a);
          return k.appContext = o, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(k, c, m), d = !0, f._container = c, c.__vue_app__ = f, ys(k.component);
        }
      },
      onUnmount(c) {
        s.push(c);
      },
      unmount() {
        d && (ln(
          s,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(c, u) {
        return o.provides[c] = u, f;
      },
      runWithContext(c) {
        const u = Li;
        Li = f;
        try {
          return c();
        } finally {
          Li = u;
        }
      }
    };
    return f;
  };
}
let Li = null;
const ep = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${en(t)}Modifiers`] || e[`${li(t)}Modifiers`];
function tp(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || Ke;
  let a = n;
  const o = t.startsWith("update:"), r = o && ep(i, t.slice(7));
  r && (r.trim && (a = n.map((c) => Xe(c) ? c.trim() : c)), r.number && (a = a.map(Qu)));
  let s, d = i[s = Zo(t)] || // also try camelCase event handler (#2249)
  i[s = Zo(en(t))];
  !d && o && (d = i[s = Zo(li(t))]), d && ln(
    d,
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
    e.emitted[s] = !0, ln(
      f,
      e,
      6,
      a
    );
  }
}
function np(e, t, n = !1) {
  const i = t.emitsCache, a = i.get(e);
  if (a !== void 0)
    return a;
  const o = e.emits;
  let r = {};
  return o ? (Ee(o) ? o.forEach((s) => r[s] = null) : rt(r, o), Be(e) && i.set(e, r), r) : (Be(e) && i.set(e, null), null);
}
function Ho(e, t) {
  return !e || !To(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Ue(e, t[0].toLowerCase() + t.slice(1)) || Ue(e, li(t)) || Ue(e, t));
}
function al(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: a,
    propsOptions: [o],
    slots: r,
    attrs: s,
    emit: d,
    render: f,
    renderCache: c,
    props: u,
    data: m,
    setupState: k,
    ctx: T,
    inheritAttrs: S
  } = e, C = mo(e);
  let R, $;
  try {
    if (n.shapeFlag & 4) {
      const J = a || i, B = J;
      R = mn(
        f.call(
          B,
          J,
          c,
          u,
          k,
          m,
          T
        )
      ), $ = s;
    } else {
      const J = t;
      R = mn(
        J.length > 1 ? J(
          u,
          { attrs: s, slots: r, emit: d }
        ) : J(
          u,
          null
        )
      ), $ = t.props ? s : ip(s);
    }
  } catch (J) {
    Un.length = 0, Do(J, e, 1), R = b(ct);
  }
  let U = R;
  if ($ && S !== !1) {
    const J = Object.keys($), { shapeFlag: B } = U;
    J.length && B & 7 && (o && J.some(Mo) && ($ = ap(
      $,
      o
    )), U = oi(U, $, !1, !0));
  }
  if (n.dirs && (U = oi(U, null, !1, !0), U.dirs = U.dirs ? U.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const J = jo(U.type) && go(U) || U;
    Ln(J, n.transition);
  }
  return R = U, mo(C), R;
}
function qd(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const a = e[i];
    if (Hi(a)) {
      if (a.type !== ct || a.children === "v-if") {
        if (n)
          return;
        n = a;
      }
    } else
      return;
  }
  return n;
}
const ip = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || To(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, ap = (e, t) => {
  const n = {};
  for (const i in e)
    (!Mo(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function op(e, t, n) {
  const { props: i, children: a, component: o } = e, { props: r, children: s, patchFlag: d } = t, f = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && d >= 0) {
    if (d & 1024)
      return !0;
    if (d & 16)
      return i ? ol(i, r, f) : !!r;
    if (d & 8) {
      const c = t.dynamicProps;
      for (let u = 0; u < c.length; u++) {
        const m = c[u];
        if (Yd(r, i, m) && !Ho(f, m))
          return !0;
      }
    }
  } else
    return (a || s) && (!s || !s.$stable) ? !0 : i === r ? !1 : i ? r ? ol(i, r, f) : !0 : !!r;
  return !1;
}
function ol(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let a = 0; a < i.length; a++) {
    const o = i[a];
    if (!Ue(e, o) || Yd(t, e, o) && !Ho(n, o))
      return !0;
  }
  return !1;
}
function Yd(e, t, n) {
  const i = e[n], a = t[n];
  return n === "style" && Be(i) && Be(a) ? !Ro(i, a) : i !== a;
}
function rp({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const a = t.subTree;
    if (a.suspense && a.suspense.activeBranch === e && (a.suspense.vnode.el = a.el = i, e = a), a === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Xd = {}, Qd = () => Object.create(Xd), Zd = (e) => Object.getPrototypeOf(e) === Xd;
function sp(e, t, n, i = !1) {
  const a = {}, o = Qd();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), ec(e, t, a, o);
  for (const r in e.propsOptions[0])
    r in a || (a[r] = void 0);
  n ? e.props = i ? a : /* @__PURE__ */ $f(a) : e.type.props ? e.props = a : e.props = o, e.attrs = o;
}
function lp(e, t, n, i) {
  const {
    props: a,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, s = /* @__PURE__ */ Re(a), [d] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const c = e.vnode.dynamicProps;
      for (let u = 0; u < c.length; u++) {
        let m = c[u];
        if (Ho(e.emitsOptions, m))
          continue;
        const k = t[m];
        if (d)
          if (Ue(o, m))
            k !== o[m] && (o[m] = k, f = !0);
          else {
            const T = en(m);
            a[T] = Er(
              d,
              s,
              T,
              k,
              e,
              !1
            );
          }
        else
          k !== o[m] && (o[m] = k, f = !0);
      }
    }
  } else {
    ec(e, t, a, o) && (f = !0);
    let c;
    for (const u in s)
      (!t || // for camelCase
      !Ue(t, u) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = li(u)) === u || !Ue(t, c))) && (d ? n && // for camelCase
      (n[u] !== void 0 || // for kebab-case
      n[c] !== void 0) && (a[u] = Er(
        d,
        s,
        u,
        void 0,
        e,
        !0
      )) : delete a[u]);
    if (o !== s)
      for (const u in o)
        (!t || !Ue(t, u)) && (delete o[u], f = !0);
  }
  f && Nn(e.attrs, "set", "");
}
function ec(e, t, n, i) {
  const [a, o] = e.propsOptions;
  let r = !1, s;
  if (t)
    for (let d in t) {
      if (sa(d))
        continue;
      const f = t[d];
      let c;
      a && Ue(a, c = en(d)) ? !o || !o.includes(c) ? n[c] = f : (s || (s = {}))[c] = f : Ho(e.emitsOptions, d) || (!(d in i) || f !== i[d]) && (i[d] = f, r = !0);
    }
  if (o) {
    const d = /* @__PURE__ */ Re(n), f = s || Ke;
    for (let c = 0; c < o.length; c++) {
      const u = o[c];
      n[u] = Er(
        a,
        d,
        u,
        f[u],
        e,
        !Ue(f, u)
      );
    }
  }
  return r;
}
function Er(e, t, n, i, a, o) {
  const r = e[n];
  if (r != null) {
    const s = Ue(r, "default");
    if (s && i === void 0) {
      const d = r.default;
      if (r.type !== Function && !r.skipFactory && He(d)) {
        const { propsDefaults: f } = a;
        if (n in f)
          i = f[n];
        else {
          const c = bs(a);
          i = f[n] = d.call(
            null,
            t
          ), c();
        }
      } else
        i = d;
      a.ce && a.ce._setProp(n, i);
    }
    r[
      0
      /* shouldCast */
    ] && (o && !s ? i = !1 : r[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === li(n)) && (i = !0));
  }
  return i;
}
function dp(e, t, n = !1) {
  const i = t.propsCache, a = i.get(e);
  if (a)
    return a;
  const o = e.props, r = {}, s = [];
  if (!o)
    return Be(e) && i.set(e, hi), hi;
  if (Ee(o))
    for (let f = 0; f < o.length; f++) {
      const c = en(o[f]);
      rl(c) && (r[c] = Ke);
    }
  else if (o)
    for (const f in o) {
      const c = en(f);
      if (rl(c)) {
        const u = o[f], m = r[c] = Ee(u) || He(u) ? { type: u } : rt({}, u), k = m.type;
        let T = !1, S = !0;
        if (Ee(k))
          for (let C = 0; C < k.length; ++C) {
            const R = k[C], $ = He(R) && R.name;
            if ($ === "Boolean") {
              T = !0;
              break;
            } else $ === "String" && (S = !1);
          }
        else
          T = He(k) && k.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = T, m[
          1
          /* shouldCastTrue */
        ] = S, (T || Ue(m, "default")) && s.push(c);
      }
    }
  const d = [r, s];
  return Be(e) && i.set(e, d), d;
}
function rl(e) {
  return e[0] !== "$" && !sa(e);
}
const gs = (e) => e === "_" || e === "_ctx" || e === "$stable", hs = (e) => Ee(e) ? e.map(mn) : [mn(e)], cp = (e, t, n) => {
  if (t._n)
    return t;
  const i = Q((...a) => hs(t(...a)), n);
  return i._c = !1, i;
}, tc = (e, t, n) => {
  const i = e._ctx;
  for (const a in e) {
    if (gs(a)) continue;
    const o = e[a];
    if (He(o))
      t[a] = cp(a, o, i);
    else if (o != null) {
      const r = hs(o);
      t[a] = () => r;
    }
  }
}, nc = (e, t) => {
  const n = hs(t);
  e.slots.default = () => n;
}, ic = (e, t, n) => {
  for (const i in t)
    (n || !gs(i)) && (e[i] = t[i]);
}, up = (e, t, n) => {
  const i = e.slots = Qd();
  if (e.vnode.shapeFlag & 32) {
    const a = t._;
    a ? (ic(i, t, n), n && gd(i, "_", a, !0)) : tc(t, i);
  } else t && nc(e, t);
}, fp = (e, t, n) => {
  const { vnode: i, slots: a } = e;
  let o = !0, r = Ke;
  if (i.shapeFlag & 32) {
    const s = t._;
    s ? n && s === 1 ? o = !1 : ic(a, t, n) : (o = !t.$stable, tc(t, a)), r = t;
  } else t && (nc(e, t), r = { default: 1 });
  if (o)
    for (const s in a)
      !gs(s) && r[s] == null && delete a[s];
}, gt = vp;
function pp(e) {
  return mp(e);
}
function mp(e, t) {
  const n = Oo();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: a,
    patchProp: o,
    createElement: r,
    createText: s,
    createComment: d,
    setText: f,
    setElementText: c,
    parentNode: u,
    nextSibling: m,
    setScopeId: k = vi,
    insertStaticContent: T
  } = e, S = (h, v, I, y = null, g = null, j = null, oe = void 0, D = null, x = !!v.dynamicChildren) => {
    if (h === v)
      return;
    h && !mi(h, v) && (y = ie(h), Ae(h, g, j, !0), h = null), v.patchFlag === -2 && (x = !1, v.dynamicChildren = null), v.dynamicChildren && h && h.dynamicChildren && h.dynamicChildren.hasOnce && (v.dynamicChildren === hi && (v.dynamicChildren = []), v.dynamicChildren.hasOnce = !0);
    const { type: A, ref: re, shapeFlag: P } = v;
    switch (A) {
      case Fo:
        C(h, v, I, y);
        break;
      case ct:
        R(h, v, I, y);
        break;
      case dr:
        h == null && $(v, I, y, oe);
        break;
      case we:
        W(
          h,
          v,
          I,
          y,
          g,
          j,
          oe,
          D,
          x
        );
        break;
      default:
        P & 1 ? B(
          h,
          v,
          I,
          y,
          g,
          j,
          oe,
          D,
          x
        ) : P & 6 ? ne(
          h,
          v,
          I,
          y,
          g,
          j,
          oe,
          D,
          x
        ) : (P & 64 || P & 128) && A.process(
          h,
          v,
          I,
          y,
          g,
          j,
          oe,
          D,
          x,
          be
        );
    }
    re != null && g ? ca(re, h && h.ref, j, v || h, !v) : re == null && h && h.ref != null && ca(h.ref, null, j, h, !0);
  }, C = (h, v, I, y) => {
    if (h == null)
      i(
        v.el = s(v.children),
        I,
        y
      );
    else {
      const g = v.el = h.el;
      v.children !== h.children && f(g, v.children);
    }
  }, R = (h, v, I, y) => {
    h == null ? i(
      v.el = d(v.children || ""),
      I,
      y
    ) : v.el = h.el;
  }, $ = (h, v, I, y) => {
    [h.el, h.anchor] = T(
      h.children,
      v,
      I,
      y,
      h.el,
      h.anchor
    );
  }, U = ({ el: h, anchor: v }, I, y) => {
    let g;
    for (; h && h !== v; )
      g = m(h), i(h, I, y), h = g;
    i(v, I, y);
  }, J = ({ el: h, anchor: v }) => {
    let I;
    for (; h && h !== v; )
      I = m(h), a(h), h = I;
    a(v);
  }, B = (h, v, I, y, g, j, oe, D, x) => {
    if (v.type === "svg" ? oe = "svg" : v.type === "math" && (oe = "mathml"), h == null)
      L(
        v,
        I,
        y,
        g,
        j,
        oe,
        D,
        x
      );
    else {
      const A = h.el && h.el._isVueCE ? h.el : null;
      try {
        A && A._beginPatch(), ee(
          h,
          v,
          g,
          j,
          oe,
          D,
          x
        );
      } finally {
        A && A._endPatch();
      }
    }
  }, L = (h, v, I, y, g, j, oe, D) => {
    let x, A;
    const { props: re, shapeFlag: P, transition: _, dirs: O } = h;
    if (x = h.el = r(
      h.type,
      j,
      re && re.is,
      re
    ), P & 8 ? c(x, h.children) : P & 16 && q(
      h.children,
      x,
      null,
      y,
      g,
      lr(h, j),
      oe,
      D
    ), O && di(h, null, y, "created"), F(x, h, h.scopeId, oe, y), re) {
      for (const se in re)
        se !== "value" && !sa(se) && o(x, se, null, re[se], j, y);
      "value" in re && o(x, "value", null, re.value, j), (A = re.onVnodeBeforeMount) && cn(A, y, h);
    }
    O && di(h, null, y, "beforeMount");
    const le = gp(g, _);
    le ? _.beforeEnter(x) : _ && !_.persisted && (x[kp] = !0), i(x, v, I), ((A = re && re.onVnodeMounted) || le || O) && gt(() => {
      try {
        A && cn(A, y, h), le && _.enter(x), O && di(h, null, y, "mounted");
      } finally {
      }
    }, g);
  }, F = (h, v, I, y, g) => {
    if (I && k(h, I), y)
      for (let j = 0; j < y.length; j++)
        k(h, y[j]);
    if (g) {
      let j = g.subTree;
      if (v === j || rc(j.type) && (j.ssContent === v || j.ssFallback === v)) {
        const oe = g.vnode;
        F(
          h,
          oe,
          oe.scopeId,
          oe.slotScopeIds,
          g.parent
        );
      }
    }
  }, q = (h, v, I, y, g, j, oe, D, x = 0) => {
    for (let A = x; A < h.length; A++) {
      const re = h[A] = D ? Mn(h[A]) : mn(h[A]);
      S(
        null,
        re,
        v,
        I,
        y,
        g,
        j,
        oe,
        D
      );
    }
  }, ee = (h, v, I, y, g, j, oe) => {
    const D = v.el = h.el;
    let { patchFlag: x, dynamicChildren: A, dirs: re } = v;
    x |= h.patchFlag & 16;
    const P = h.props || Ke, _ = v.props || Ke;
    let O;
    if (I && ci(I, !1), (O = _.onVnodeBeforeUpdate) && cn(O, I, v, h), re && di(v, h, I, "beforeUpdate"), I && ci(I, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    A && (!h.dynamicChildren || h.dynamicChildren.length !== A.length) && (x = 0, oe = !1, A = null), (P.innerHTML && _.innerHTML == null || P.textContent && _.textContent == null) && c(D, ""), A ? K(
      h.dynamicChildren,
      A,
      D,
      I,
      y,
      lr(v, g),
      j
    ) : oe || de(
      h,
      v,
      D,
      null,
      I,
      y,
      lr(v, g),
      j,
      !1
    ), x > 0) {
      if (x & 16)
        G(D, P, _, I, g);
      else if (x & 2 && P.class !== _.class && o(D, "class", null, _.class, g), x & 4 && o(D, "style", P.style, _.style, g), x & 8) {
        const le = v.dynamicProps;
        for (let se = 0; se < le.length; se++) {
          const xe = le[se], _e = P[xe], Ne = _[xe];
          (Ne !== _e || xe === "value") && o(D, xe, _e, Ne, g, I);
        }
      }
      x & 1 && h.children !== v.children && c(D, v.children);
    } else !oe && A == null && G(D, P, _, I, g);
    ((O = _.onVnodeUpdated) || re) && gt(() => {
      O && cn(O, I, v, h), re && di(v, h, I, "updated");
    }, y);
  }, K = (h, v, I, y, g, j, oe) => {
    for (let D = 0; D < v.length; D++) {
      const x = h[D], A = v[D], re = x.el || fa(x), P = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        re && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (x.type === we || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !mi(x, A) || // - In the case of a component, it could contain anything.
        x.shapeFlag & 198) ? u(re) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          I
        )
      );
      S(
        x,
        A,
        P,
        null,
        y,
        g,
        j,
        oe,
        !0
      );
    }
  }, G = (h, v, I, y, g) => {
    if (v !== I) {
      if (v !== Ke)
        for (const j in v)
          !sa(j) && !(j in I) && o(
            h,
            j,
            v[j],
            null,
            g,
            y
          );
      for (const j in I) {
        if (sa(j)) continue;
        const oe = I[j], D = v[j];
        oe !== D && j !== "value" && o(h, j, D, oe, g, y);
      }
      "value" in I && o(h, "value", v.value, I.value, g);
    }
  }, W = (h, v, I, y, g, j, oe, D, x) => {
    const A = v.el = h ? h.el : s(""), re = v.anchor = h ? h.anchor : s("");
    let { patchFlag: P, dynamicChildren: _, slotScopeIds: O } = v;
    O && (D = D ? D.concat(O) : O), h == null ? (i(A, I, y), i(re, I, y), q(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      v.children || [],
      I,
      re,
      g,
      j,
      oe,
      D,
      x
    )) : P > 0 && P & 64 && _ && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    h.dynamicChildren && h.dynamicChildren.length === _.length ? (K(
      h.dynamicChildren,
      _,
      I,
      g,
      j,
      oe,
      D
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (v.key != null || g && v === g.subTree) && ac(
      h,
      v,
      !0
      /* shallow */
    )) : de(
      h,
      v,
      I,
      re,
      g,
      j,
      oe,
      D,
      x
    );
  }, ne = (h, v, I, y, g, j, oe, D, x) => {
    v.slotScopeIds = D, h == null ? v.shapeFlag & 512 ? g.ctx.activate(
      v,
      I,
      y,
      oe,
      x
    ) : M(
      v,
      I,
      y,
      g,
      j,
      oe,
      x
    ) : N(h, v, x);
  }, M = (h, v, I, y, g, j, oe) => {
    const D = h.component = Sp(
      h,
      y,
      g
    );
    if (fs(h) && (D.ctx.renderer = be), Cp(D, !1, oe), D.asyncDep) {
      if (g && g.registerDep(
        D,
        V,
        oe,
        j
      ), !h.el) {
        const x = D.subTree = b(ct);
        R(null, x, v, I), h.placeholder = x.el;
      }
    } else
      V(
        D,
        h,
        v,
        I,
        g,
        j,
        oe
      );
  }, N = (h, v, I) => {
    const y = v.component = h.component;
    if (op(h, v, I))
      if (y.asyncDep && !y.asyncResolved) {
        v.el = h.el, v.placeholder = h.placeholder, te(y, v, I);
        return;
      } else
        y.next = v, y.update();
    else
      v.el = h.el, v.placeholder = h.placeholder, y.vnode = v;
  }, V = (h, v, I, y, g, j, oe) => {
    const D = () => {
      if (h.isMounted) {
        let { next: P, bu: _, u: O, parent: le, vnode: se } = h;
        {
          const at = oc(h);
          if (at) {
            P && (P.el = se.el, te(h, P, oe)), at.asyncDep.then(() => {
              const In = () => {
                h.job.flags & 8 || (g && g.pendingBranch ? gt(In, g) : A());
              };
              In.flags = 48, gt(In, g);
            });
            return;
          }
        }
        let xe = P, _e;
        ci(h, !1), P ? (P.el = se.el, te(h, P, oe)) : P = se, _ && er(_), (_e = P.props && P.props.onVnodeBeforeUpdate) && cn(_e, le, P, se), ci(h, !0);
        const Ne = al(h), it = h.subTree;
        h.subTree = Ne, S(
          it,
          Ne,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          u(
            it.el || fa(it)
          ),
          // anchor may have changed if it's in a fragment
          ie(it),
          h,
          g,
          j
        ), P.el = Ne.el, xe === null && rp(h, Ne.el), O && gt(O, g), (_e = P.props && P.props.onVnodeUpdated) && gt(
          () => cn(_e, le, P, se),
          g
        );
      } else {
        let P;
        const { el: _, props: O } = v, { bm: le, m: se, parent: xe, root: _e, type: Ne } = h, it = Ri(v);
        ci(h, !1), le && er(le), !it && (P = O && O.onVnodeBeforeMount) && cn(P, xe, v), ci(h, !0);
        {
          _e.ce && _e.ce._hasShadowRoot() && _e.ce._injectChildStyle(
            Ne,
            h.parent ? h.parent.type : void 0
          );
          const at = h.subTree = al(h);
          S(
            null,
            at,
            I,
            y,
            h,
            g,
            j
          ), v.el = at.el;
        }
        if (se && gt(se, g), !it && (P = O && O.onVnodeMounted)) {
          const at = v;
          gt(
            () => cn(P, xe, at),
            g
          );
        }
        (v.shapeFlag & 256 || xe && Ri(xe.vnode) && xe.vnode.shapeFlag & 256) && h.a && gt(h.a, g), h.isMounted = !0, v = I = y = null;
      }
    };
    h.scope.on();
    const x = h.effect = new xd(D);
    h.scope.off();
    const A = h.update = x.run.bind(x), re = h.job = x.runIfDirty.bind(x);
    re.i = h, re.id = h.uid, x.scheduler = () => Vo(re), ci(h, !0), A();
  }, te = (h, v, I) => {
    v.component = h;
    const y = h.vnode.props;
    h.vnode = v, h.next = null, lp(h, v.props, y, I), fp(h, v.children, I), jn(), Ud(h), Hn();
  }, de = (h, v, I, y, g, j, oe, D, x = !1) => {
    const A = h && h.children, re = h ? h.shapeFlag : 0, P = v.children, { patchFlag: _, shapeFlag: O } = v;
    if (_ > 0) {
      if (_ & 128) {
        ye(
          A,
          P,
          I,
          y,
          g,
          j,
          oe,
          D,
          x
        );
        return;
      } else if (_ & 256) {
        ke(
          A,
          P,
          I,
          y,
          g,
          j,
          oe,
          D,
          x
        );
        return;
      }
    }
    O & 8 ? (re & 16 && X(A, g, j), P !== A && c(I, P)) : re & 16 ? O & 16 ? ye(
      A,
      P,
      I,
      y,
      g,
      j,
      oe,
      D,
      x
    ) : X(A, g, j, !0) : (re & 8 && c(I, ""), O & 16 && q(
      P,
      I,
      y,
      g,
      j,
      oe,
      D,
      x
    ));
  }, ke = (h, v, I, y, g, j, oe, D, x) => {
    h = h || hi, v = v || hi;
    const A = h.length, re = v.length, P = Math.min(A, re);
    let _;
    for (_ = 0; _ < P; _++) {
      const O = v[_] = x ? Mn(v[_]) : mn(v[_]);
      S(
        h[_],
        O,
        I,
        null,
        g,
        j,
        oe,
        D,
        x
      );
    }
    A > re ? X(
      h,
      g,
      j,
      !0,
      !1,
      P
    ) : q(
      v,
      I,
      y,
      g,
      j,
      oe,
      D,
      x,
      P
    );
  }, ye = (h, v, I, y, g, j, oe, D, x) => {
    let A = 0;
    const re = v.length;
    let P = h.length - 1, _ = re - 1;
    for (; A <= P && A <= _; ) {
      const O = h[A], le = v[A] = x ? Mn(v[A]) : mn(v[A]);
      if (mi(O, le))
        S(
          O,
          le,
          I,
          null,
          g,
          j,
          oe,
          D,
          x
        );
      else
        break;
      A++;
    }
    for (; A <= P && A <= _; ) {
      const O = h[P], le = v[_] = x ? Mn(v[_]) : mn(v[_]);
      if (mi(O, le))
        S(
          O,
          le,
          I,
          null,
          g,
          j,
          oe,
          D,
          x
        );
      else
        break;
      P--, _--;
    }
    if (A > P) {
      if (A <= _) {
        const O = _ + 1, le = O < re ? v[O].el : y;
        for (; A <= _; )
          S(
            null,
            v[A] = x ? Mn(v[A]) : mn(v[A]),
            I,
            le,
            g,
            j,
            oe,
            D,
            x
          ), A++;
      }
    } else if (A > _)
      for (; A <= P; )
        Ae(h[A], g, j, !0), A++;
    else {
      const O = A, le = A, se = /* @__PURE__ */ new Map();
      for (A = le; A <= _; A++) {
        const At = v[A] = x ? Mn(v[A]) : mn(v[A]);
        At.key != null && se.set(At.key, A);
      }
      let xe, _e = 0;
      const Ne = _ - le + 1;
      let it = !1, at = 0;
      const In = new Array(Ne);
      for (A = 0; A < Ne; A++) In[A] = 0;
      for (A = O; A <= P; A++) {
        const At = h[A];
        if (_e >= Ne) {
          Ae(At, g, j, !0);
          continue;
        }
        let dn;
        if (At.key != null)
          dn = se.get(At.key);
        else
          for (xe = le; xe <= _; xe++)
            if (In[xe - le] === 0 && mi(At, v[xe])) {
              dn = xe;
              break;
            }
        dn === void 0 ? Ae(At, g, j, !0) : (In[dn - le] = A + 1, dn >= at ? at = dn : it = !0, S(
          At,
          v[dn],
          I,
          null,
          g,
          j,
          oe,
          D,
          x
        ), _e++);
      }
      const Js = it ? hp(In) : hi;
      for (xe = Js.length - 1, A = Ne - 1; A >= 0; A--) {
        const At = le + A, dn = v[At], Ws = v[At + 1], Ks = At + 1 < re ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ws.el || fa(Ws)
        ) : y;
        In[A] === 0 ? S(
          null,
          dn,
          I,
          Ks,
          g,
          j,
          oe,
          D,
          x
        ) : it && (xe < 0 || A !== Js[xe] ? Se(dn, I, Ks, 2) : xe--);
      }
    }
  }, Se = (h, v, I, y, g = null) => {
    const { el: j, type: oe, transition: D, children: x, shapeFlag: A } = h;
    if (A & 6) {
      Se(h.component.subTree, v, I, y);
      return;
    }
    if (A & 128) {
      h.suspense.move(v, I, y);
      return;
    }
    if (A & 64) {
      oe.move(h, v, I, be);
      return;
    }
    if (oe === we) {
      i(j, v, I);
      for (let P = 0; P < x.length; P++)
        Se(x[P], v, I, y);
      i(h.anchor, v, I);
      return;
    }
    if (oe === dr) {
      U(h, v, I);
      return;
    }
    if (y !== 2 && A & 1 && D)
      if (y === 0)
        D.persisted && !j[Mt] ? i(j, v, I) : (D.beforeEnter(j), i(j, v, I), gt(() => D.enter(j), g));
      else {
        const { leave: P, delayLeave: _, afterLeave: O } = D, le = () => {
          h.ctx.isUnmounted ? a(j) : i(j, v, I);
        }, se = () => {
          const xe = j._isLeaving || !!j[Mt];
          j._isLeaving && j[Mt](
            !0
            /* cancelled */
          ), D.persisted && !xe ? le() : P(j, () => {
            le(), O && O();
          });
        };
        _ ? _(j, le, se) : se();
      }
    else
      i(j, v, I);
  }, Ae = (h, v, I, y = !1, g = !1) => {
    const {
      type: j,
      props: oe,
      ref: D,
      children: x,
      dynamicChildren: A,
      shapeFlag: re,
      patchFlag: P,
      dirs: _,
      cacheIndex: O,
      memo: le
    } = h;
    if ((P === -2 || A && A.hasOnce) && (g = !1), D != null && (jn(), ca(D, null, I, h, !0), Hn()), O != null && (!h.ctx || h.ctx === v) && (v.renderCache[O] = void 0), re & 256 && v.ctx.deactivate(h))
      return;
    const se = re & 1 && _, xe = !Ri(h);
    let _e;
    if (xe && (_e = oe && oe.onVnodeBeforeUnmount) && cn(_e, v, h), re & 6)
      ce(h.component, I, y);
    else {
      if (re & 128) {
        h.suspense.unmount(I, y);
        return;
      }
      se && di(h, null, v, "beforeUnmount"), re & 64 ? h.type.remove(
        h,
        v,
        I,
        be,
        y
      ) : A && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !A.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (j !== we || P > 0 && P & 64) ? X(
        A,
        v,
        I,
        !1,
        !0
      ) : (j === we && P & 384 || !g && re & 16) && X(x, v, I), y && ue(h);
    }
    const Ne = le != null && O == null;
    (xe && (_e = oe && oe.onVnodeUnmounted) || se || Ne) && gt(() => {
      _e && cn(_e, v, h), se && di(h, null, v, "unmounted"), Ne && (h.el = null);
    }, I);
  }, ue = (h) => {
    const { type: v, el: I, anchor: y, transition: g } = h, j = v === we;
    if (j && !g) {
      ve(I, y);
      return;
    }
    if (v === dr) {
      J(h), g && !g.persisted && g.afterLeave && g.afterLeave();
      return;
    }
    const oe = j ? Sa(h) : h, D = () => {
      j ? u(I) && ve(I, y) : a(I), g && !g.persisted && g.afterLeave && g.afterLeave();
    };
    if (oe && oe.shapeFlag & 1 && g && !g.persisted) {
      const { leave: x, delayLeave: A } = g, re = oe.el, P = () => x(re, D);
      A ? A(re, D, P) : P();
    } else
      D();
  }, ve = (h, v) => {
    let I;
    for (; h !== v; )
      I = m(h), a(h), h = I;
    a(v);
  }, ce = (h, v, I) => {
    const { bum: y, scope: g, job: j, subTree: oe, um: D, m: x, a: A } = h;
    sl(x), sl(A), y && er(y), g.stop(), j ? (j.flags |= 8, Ae(oe, h, v, I)) : oe && (oe.transition = h.vnode.transition, Ae(oe, h, v, I)), D && gt(D, v);
    const re = () => {
      h.isUnmounted = !0;
    };
    re.flags = 16, gt(re, v);
  }, X = (h, v, I, y = !1, g = !1, j = 0) => {
    for (let oe = j; oe < h.length; oe++)
      Ae(h[oe], v, I, y, g);
  }, ie = (h) => {
    if (h.shapeFlag & 6)
      return ie(h.component.subTree);
    if (h.shapeFlag & 128)
      return h.suspense.next();
    const v = m(h.anchor || h.el), I = v && v[Bf];
    return I ? m(I) : v;
  }, he = (h, v, I) => {
    const y = h && v._vnode ? void 0 : h && h.component ? h.component.uid : _p();
    Uf(() => {
      h == null ? v._vnode && Ae(v._vnode, null, null, !0) : S(
        v._vnode || null,
        h,
        v,
        null,
        null,
        null,
        I
      ), v._vnode = h;
    }, y);
  }, be = {
    p: S,
    um: Ae,
    m: Se,
    r: ue,
    mt: M,
    mc: q,
    pc: de,
    pbc: K,
    n: ie,
    o: e
  };
  return {
    render: he,
    hydrate: void 0,
    createApp: Zf(he)
  };
}
function lr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ci({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function gp(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function ac(e, t, n = !1) {
  const i = e.children, a = t.children;
  if (Ee(i) && Ee(a))
    for (let o = 0; o < i.length; o++) {
      const r = i[o];
      let s = a[o];
      s.shapeFlag & 1 && !s.dynamicChildren && ((s.patchFlag <= 0 || s.patchFlag === 32) && (s = a[o] = Mn(a[o]), s.el = r.el), !n && s.patchFlag !== -2 && ac(r, s)), s.type === Fo && (s.patchFlag === -1 && (s = a[o] = Mn(s)), s.el = r.el), s.type === ct && !s.el && (s.el = r.el);
    }
}
function hp(e) {
  const t = e.slice(), n = [0];
  let i, a, o, r, s;
  const d = e.length;
  for (i = 0; i < d; i++) {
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
function oc(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : oc(t);
}
function sl(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function fa(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return fa(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? fa(n.activeBranch) : null;
}
const rc = (e) => e.__isSuspense, kp = /* @__PURE__ */ Symbol("_deferredEnter");
function vp(e, t) {
  t && t.pendingBranch ? Ee(e) ? t.effects.push(...e) : t.effects.push(e) : Df(e);
}
const we = /* @__PURE__ */ Symbol.for("v-fgt"), Fo = /* @__PURE__ */ Symbol.for("v-txt"), ct = /* @__PURE__ */ Symbol.for("v-cmt"), dr = /* @__PURE__ */ Symbol.for("v-stc"), Un = [];
let Dt = null;
function w(e = !1) {
  Un.push(Dt = e ? null : []);
}
function ks() {
  Un.pop(), Dt = Un[Un.length - 1] || null;
}
let Ca = 1;
function ko(e, t = !1) {
  Ca += e, e < 0 && Dt && t && (Dt.hasOnce = !0);
}
function sc(e) {
  return e.dynamicChildren = Ca > 0 ? Dt || hi : null, ks(), Ca > 0 && Dt && Dt.push(e), e;
}
function E(e, t, n, i, a, o) {
  return sc(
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
function Ie(e, t, n, i, a) {
  return sc(
    b(
      e,
      t,
      n,
      i,
      a,
      !0
    )
  );
}
function Hi(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function mi(e, t) {
  return e.type === t.type && e.key === t.key;
}
const lc = ({ key: e }) => e ?? null, io = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Xe(e) || /* @__PURE__ */ pt(e) || He(e) ? { i: It, r: e, k: t, f: !!n } : e : null);
function l(e, t = null, n = null, i = 0, a = null, o = e === we ? 0 : 1, r = !1, s = !1) {
  const d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && lc(t),
    ref: t && io(t),
    scopeId: Hd,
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
    ctx: It
  };
  return s ? (vo(d, n), o & 128 && e.normalize(d)) : n && (d.shapeFlag |= Xe(n) ? 8 : 16), Ca > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  Dt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (d.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  d.patchFlag !== 32 && Dt.push(d), d;
}
const b = bp;
function bp(e, t = null, n = null, i = 0, a = null, o = !1) {
  if ((!e || e === Yf) && (e = ct), Hi(e)) {
    const s = oi(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && vo(s, n), Ca > 0 && !o && Dt && (s.shapeFlag & 6 ? Dt[Dt.indexOf(e)] = s : Dt.push(s)), s.patchFlag = -2, s;
  }
  if (Ap(e) && (e = e.__vccOpts), t) {
    t = yp(t);
    let { class: s, style: d } = t;
    s && !Xe(s) && (t.class = pe(s)), Be(d) && (/* @__PURE__ */ ds(d) && !Ee(d) && (d = rt({}, d)), t.style = zo(d));
  }
  const r = Xe(e) ? 1 : rc(e) ? 128 : jo(e) ? 64 : Be(e) ? 4 : He(e) ? 2 : 0;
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
function yp(e) {
  return e ? /* @__PURE__ */ ds(e) ? rt({}, e) : Zd(e) ? rt({}, e[fc] || e) : e : null;
}
function oi(e, t, n = !1, i = !1) {
  const { props: a, ref: o, patchFlag: r, children: s, transition: d } = e, f = t ? xp(a || {}, t) : a, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && lc(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? Ee(o) ? o.concat(io(t)) : [o, io(t)] : io(t)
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
    patchFlag: t && e.type !== we ? r === -1 ? 16 : r | 16 : r,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: d,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && oi(e.ssContent),
    ssFallback: e.ssFallback && oi(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return d && i && Ln(
    c,
    d.clone(c)
  ), c;
}
function Ce(e = " ", t = 0) {
  return b(Fo, null, e, t);
}
function Y(e = "", t = !1) {
  return t ? (w(), Ie(ct, null, e)) : b(ct, null, e);
}
function mn(e) {
  return e == null || typeof e == "boolean" ? b(ct) : Ee(e) ? b(
    we,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Hi(e) ? Mn(e) : b(Fo, null, String(e));
}
function Mn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : oi(e);
}
function vo(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (Ee(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const a = t.default;
      a && (a._c && (a._d = !1), vo(e, a()), a._c && (a._d = !0));
      return;
    } else {
      n = 32;
      const a = t._;
      !a && !Zd(t) ? t._ctx = It : a === 3 && It && (It.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (He(t)) {
    if (i & 65) {
      vo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: It }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [Ce(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function xp(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const a in i)
      if (a === "class")
        t.class !== i.class && (t.class = pe([t.class, i.class]));
      else if (a === "style")
        t.style = zo([t.style, i.style]);
      else if (To(a)) {
        const o = t[a], r = i[a];
        r && o !== r && !(Ee(o) && o.includes(r)) ? t[a] = o ? [].concat(o, r) : r : r == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Mo(a) && (t[a] = r);
      } else a !== "" && (t[a] = i[a]);
  }
  return t;
}
function cn(e, t, n, i = null) {
  ln(e, t, 7, [
    n,
    i
  ]);
}
const wp = /* @__PURE__ */ Gd();
let dc = 0;
function _p() {
  return dc;
}
function Sp(e, t, n) {
  const i = e.type, a = (t ? t.appContext : e.appContext) || wp, o = {
    uid: dc++,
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
    scope: new bd(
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
    propsOptions: dp(i, a),
    emitsOptions: np(i, a),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Ke,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: Ke,
    data: Ke,
    props: Ke,
    attrs: Ke,
    slots: Ke,
    refs: Ke,
    setupState: Ke,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = tp.bind(null, o), e.ce && e.ce(o), o;
}
let Ot = null;
const vs = () => Ot || It;
let bo, Ia;
{
  const e = Oo(), t = (n, i) => {
    let a;
    return (a = e[n]) || (a = e[n] = []), a.push(i), (o) => {
      a.length > 1 ? a.forEach((r) => r(o)) : a[0](o);
    };
  };
  bo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ot = n
  ), Ia = t(
    "__VUE_SSR_SETTERS__",
    (n) => $a = n
  );
}
const bs = (e) => {
  const t = Ot;
  return bo(e), e.scope.on(), () => {
    e.scope.off(), bo(t);
  };
}, ll = () => {
  Ot && Ot.scope.off(), bo(null);
};
function cc(e) {
  return e.vnode.shapeFlag & 4;
}
let $a = !1;
function Cp(e, t = !1, n = !1) {
  t && Ia(t);
  const { props: i, children: a } = e.vnode, o = cc(e);
  sp(e, i, o, t), up(e, a, n || t);
  const r = o ? Ip(e, t) : void 0;
  return t && Ia(!1), r;
}
function Ip(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Xf);
  const { setup: i } = n;
  if (i) {
    jn();
    const a = e.setupContext = i.length > 1 ? Pp(e) : null, o = bs(e), r = Oa(
      i,
      e,
      0,
      [
        e.props,
        a
      ]
    ), s = ud(r);
    if (Hn(), o(), (s || e.sp) && !Ri(e) && Kf(e), s) {
      if (r.then(ll, ll), t)
        return r.then((d) => {
          Ia(!0);
          try {
            dl(e, d, t);
          } finally {
            Ia(!1);
          }
        }).catch((d) => {
          Do(d, e, 0, void 0, !0), e.ssrRender = (f, c) => c("<!---->");
        });
      e.asyncDep = r;
    } else
      dl(e, r);
  } else
    uc(e);
}
function dl(e, t, n) {
  He(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Be(t) && (e.setupState = Rd(t)), uc(e);
}
function uc(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || vi);
}
const fc = /* @__PURE__ */ Symbol(), $p = {
  get(e, t) {
    return dt(e, "get", ""), t === fc ? e : e[t];
  }
};
function Pp(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, $p),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function ys(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Rd(Pf(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in ua)
        return ua[n](e);
    },
    has(t, n) {
      return n in t || n in ua;
    }
  })) : e.proxy;
}
function Ap(e) {
  return He(e) && "__vccOpts" in e;
}
const fe = (e, t) => /* @__PURE__ */ Nf(e, t, $a);
function pc(e, t, n) {
  try {
    ko(-1);
    const i = arguments.length;
    return i === 2 ? Be(t) && !Ee(t) ? Hi(t) ? b(e, null, [t]) : b(e, t) : b(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && Hi(n) && (n = [n]), b(e, t, n));
  } finally {
    ko(1);
  }
}
const Ep = "3.5.47";
/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Tr;
const cl = typeof window < "u" && window.trustedTypes;
if (cl)
  try {
    Tr = /* @__PURE__ */ cl.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const mc = Tr ? (e) => Tr.createHTML(e) : (e) => e, Tp = "http://www.w3.org/2000/svg", Mp = "http://www.w3.org/1998/Math/MathML", An = typeof document < "u" ? document : null, ul = An && /* @__PURE__ */ An.createElement("template"), Np = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const a = t === "svg" ? An.createElementNS(Tp, e) : t === "mathml" ? An.createElementNS(Mp, e) : n ? An.createElement(e, { is: n }) : An.createElement(e);
    return e === "select" && i && i.multiple != null && a.setAttribute("multiple", i.multiple), a;
  },
  createText: (e) => An.createTextNode(e),
  createComment: (e) => An.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => An.querySelector(e),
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
      ul.innerHTML = mc(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const s = ul.content;
      if (i === "svg" || i === "mathml") {
        const d = s.firstChild;
        for (; d.firstChild; )
          s.appendChild(d.firstChild);
        s.removeChild(d);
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
}, Bn = "transition", ea = "animation", Fi = /* @__PURE__ */ Symbol("_vtc"), gc = {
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
}, hc = /* @__PURE__ */ rt(
  {},
  Bd,
  gc
), Op = (e) => (e.displayName = "Transition", e.props = hc, e), xs = /* @__PURE__ */ Op(
  (e, { slots: t }) => pc(Wf, kc(e), t)
), ui = (e, t = []) => {
  Ee(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, fl = (e) => e ? Ee(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function kc(e) {
  const t = {};
  for (const W in e)
    W in gc || (t[W] = e[W]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: i,
    duration: a,
    enterFromClass: o = `${n}-enter-from`,
    enterActiveClass: r = `${n}-enter-active`,
    enterToClass: s = `${n}-enter-to`,
    appearFromClass: d = o,
    appearActiveClass: f = r,
    appearToClass: c = s,
    leaveFromClass: u = `${n}-leave-from`,
    leaveActiveClass: m = `${n}-leave-active`,
    leaveToClass: k = `${n}-leave-to`
  } = e, T = zp(a), S = T && T[0], C = T && T[1], {
    onBeforeEnter: R,
    onEnter: $,
    onEnterCancelled: U,
    onLeave: J,
    onLeaveCancelled: B,
    onBeforeAppear: L = R,
    onAppear: F = $,
    onAppearCancelled: q = U
  } = t, ee = (W, ne, M, N) => {
    W._enterResolve = void 0, W._enterCancelled = N, Kn(W, ne ? c : s), Kn(W, ne ? f : r), M && M();
  }, K = (W, ne) => {
    W._leaveResolve = void 0, W._isLeaving = !1, Kn(W, u), Kn(W, k), Kn(W, m), ne && ne();
  }, G = (W) => (ne, M) => {
    const N = W ? F : $, V = () => {
      ne._enterResolve === V && ee(ne, W, M);
    };
    ne._enterResolve = V, ui(N, [ne, V]), pl(() => {
      Kn(ne, W ? d : o), ne._enterResolve === V && (un(ne, W ? c : s), fl(N) || ml(ne, i, S, V));
    });
  };
  return rt(t, {
    onBeforeEnter(W) {
      ui(R, [W]), un(W, o), un(W, r);
    },
    onBeforeAppear(W) {
      ui(L, [W]), un(W, d), un(W, f);
    },
    onEnter: G(!1),
    onAppear: G(!0),
    onLeave(W, ne) {
      W._isLeaving = !0;
      const M = () => {
        W._leaveResolve === M && K(W, ne);
      };
      W._leaveResolve = M, un(W, u), W._enterCancelled ? (un(W, m), Mr(W)) : (Mr(W), un(W, m)), pl(() => {
        W._leaveResolve === M && (Kn(W, u), un(W, k), fl(J) || ml(W, i, C, M));
      }), ui(J, [W, M]);
    },
    onEnterCancelled(W) {
      ee(W, !1, void 0, !0), ui(U, [W]);
    },
    onAppearCancelled(W) {
      ee(W, !0, void 0, !0), ui(q, [W]);
    },
    onLeaveCancelled(W) {
      K(W), ui(B, [W]);
    }
  });
}
function zp(e) {
  if (e == null)
    return null;
  if (Be(e))
    return [cr(e.enter), cr(e.leave)];
  {
    const t = cr(e);
    return [t, t];
  }
}
function cr(e) {
  return Zu(e);
}
function un(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[Fi] || (e[Fi] = /* @__PURE__ */ new Set())).add(t);
}
function Kn(e, t) {
  t.split(/\s+/).forEach((i) => i && e.classList.remove(i));
  const n = e[Fi];
  n && (n.delete(t), n.size || (e[Fi] = void 0));
}
function pl(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let Rp = 0;
function ml(e, t, n, i) {
  const a = e._endId = ++Rp, o = () => {
    a === e._endId && i();
  };
  if (n != null)
    return setTimeout(o, n);
  const { type: r, timeout: s, propCount: d } = vc(e, t);
  if (!r)
    return i();
  const f = r + "end";
  let c = 0;
  const u = () => {
    e.removeEventListener(f, m), o();
  }, m = (k) => {
    k.target === e && ++c >= d && u();
  };
  setTimeout(() => {
    c < d && u();
  }, s + 1), e.addEventListener(f, m);
}
function vc(e, t) {
  const n = window.getComputedStyle(e), i = (T) => (n[T] || "").split(", "), a = i(`${Bn}Delay`), o = i(`${Bn}Duration`), r = gl(a, o), s = i(`${ea}Delay`), d = i(`${ea}Duration`), f = gl(s, d);
  let c = null, u = 0, m = 0;
  t === Bn ? r > 0 && (c = Bn, u = r, m = o.length) : t === ea ? f > 0 && (c = ea, u = f, m = d.length) : (u = Math.max(r, f), c = u > 0 ? r > f ? Bn : ea : null, m = c ? c === Bn ? o.length : d.length : 0);
  const k = c === Bn && /\b(?:transform|all)(?:,|$)/.test(
    i(`${Bn}Property`).toString()
  );
  return {
    type: c,
    timeout: u,
    propCount: m,
    hasTransform: k
  };
}
function gl(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, i) => hl(n) + hl(e[i])));
}
function hl(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function Mr(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Lp(e, t, n) {
  const i = e[Fi];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const kl = /* @__PURE__ */ Symbol("_vod"), bc = /* @__PURE__ */ Symbol("_vsh"), Dp = /* @__PURE__ */ Symbol(""), Up = /(?:^|;)\s*display\s*:/;
function Vp(e, t, n) {
  const i = e.style, a = Xe(n);
  let o = !1;
  if (n && !a) {
    if (t)
      if (Xe(t))
        for (const r of t.split(";")) {
          const s = r.slice(0, r.indexOf(":")).trim();
          n[s] == null && oa(i, s, "");
        }
      else
        for (const r in t)
          n[r] == null && oa(i, r, "");
    for (const r in n) {
      r === "display" && (o = !0);
      const s = n[r];
      s != null ? Hp(
        e,
        r,
        !Xe(t) && t ? t[r] : void 0,
        s
      ) || oa(i, r, s) : oa(i, r, "");
    }
  } else if (a) {
    if (t !== n) {
      const r = i[Dp];
      r && (n += ";" + r), i.cssText = n, o = Up.test(n);
    }
  } else t && e.removeAttribute("style");
  kl in e && ((!a || t !== n) && (e[kl] = o ? i.display : ""), e[bc] && (i.display = "none"));
}
const Wa = /\s*!important$/;
function oa(e, t, n) {
  if (Ee(n))
    n.forEach((i) => oa(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    Wa.test(n) ? e.setProperty(t, n.replace(Wa, ""), "important") : e.setProperty(t, n);
  else {
    const i = jp(e, t);
    Wa.test(n) ? e.setProperty(
      li(i),
      n.replace(Wa, ""),
      "important"
    ) : e[i] = n;
  }
}
const vl = ["Webkit", "Moz", "ms"], ur = {};
function jp(e, t) {
  const n = ur[t];
  if (n)
    return n;
  let i = en(t);
  if (i !== "filter" && i in e)
    return ur[t] = i;
  i = md(i);
  for (let a = 0; a < vl.length; a++) {
    const o = vl[a] + i;
    if (o in e)
      return ur[t] = o;
  }
  return t;
}
function Hp(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Xe(i) && n === i;
}
const bl = "http://www.w3.org/1999/xlink";
function yl(e, t, n, i, a, o = rf(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(bl, t.slice(6, t.length)) : e.setAttributeNS(bl, t, n) : n == null || o && !hd(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : rn(n) ? String(n) : n
  );
}
function xl(e, t, n, i, a) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? mc(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const s = o === "OPTION" ? e.getAttribute("value") || "" : e.value, d = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (s !== d || !("_value" in e)) && (e.value = d), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let r = !1;
  if (n === "" || n == null) {
    const s = typeof e[t];
    s === "boolean" ? n = hd(n) : n == null && s === "string" ? (n = "", r = !0) : s === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(a || t);
}
function Fp(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function Bp(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const wl = /* @__PURE__ */ Symbol("_vei");
function Jp(e, t, n, i, a = null) {
  const o = e[wl] || (e[wl] = {}), r = o[t];
  if (i && r)
    r.value = i;
  else {
    const [s, d] = Gp(t);
    if (i) {
      const f = o[t] = Xp(
        i,
        a
      );
      Fp(e, s, f, d);
    } else r && (Bp(e, s, r, d), o[t] = void 0);
  }
}
const Wp = /(Once|Passive|Capture)$/, Kp = /^on:?(?:Once|Passive|Capture)$/;
function Gp(e) {
  let t, n;
  for (; (n = e.match(Wp)) && !Kp.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : li(e.slice(2)), t];
}
let fr = 0;
const qp = /* @__PURE__ */ Promise.resolve(), Yp = () => fr || (qp.then(() => fr = 0), fr = Date.now());
function Xp(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const a = n.value;
    if (Ee(a)) {
      const o = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        o.call(i), i._stopped = !0;
      };
      const r = a.slice(), s = [i];
      for (let d = 0; d < r.length && !i._stopped; d++) {
        const f = r[d];
        f && ln(
          f,
          t,
          5,
          s
        );
      }
    } else
      ln(
        a,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = Yp(), n;
}
const _l = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Qp = (e, t, n, i, a, o) => {
  const r = a === "svg";
  t === "class" ? Lp(e, i, r) : t === "style" ? Vp(e, n, i) : To(t) ? Mo(t) || Jp(e, t, n, i, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Zp(e, t, i, r)) ? (xl(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && yl(e, t, i, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (em(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Xe(i))) ? xl(e, en(t), i, o, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), yl(e, t, i, r));
};
function Zp(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && _l(t) && He(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const a = e.tagName;
    if (a === "IMG" || a === "VIDEO" || a === "CANVAS" || a === "SOURCE")
      return !1;
  }
  return _l(t) && Xe(n) ? !1 : t in e;
}
function em(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = en(t);
  return Array.isArray(n) ? n.some((a) => en(a) === i) : Object.keys(n).some((a) => en(a) === i);
}
const yc = /* @__PURE__ */ new WeakMap(), xc = /* @__PURE__ */ new WeakMap(), yo = /* @__PURE__ */ Symbol("_moveCb"), Sl = /* @__PURE__ */ Symbol("_enterCb"), Nr = /* @__PURE__ */ new WeakMap(), tm = (e) => (delete e.props.mode, e), nm = /* @__PURE__ */ tm({
  name: "TransitionGroup",
  props: /* @__PURE__ */ rt({}, hc, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = vs(), i = Fd();
    let a, o, r, s;
    const d = () => (s === void 0 && (s = a.length > 0 && cm(
      a[0].el,
      n.vnode.el,
      Cl(e)
    )), s);
    return qf(() => {
      if (Nr.delete(n), !d()) {
        a = [], r = void 0;
        return;
      }
      const f = Cl(e);
      a.forEach(am);
      const c = r && dm(r, n.vnode.el);
      r = void 0, a.forEach((m) => om(m, c));
      const u = a.filter(rm);
      Mr(n.vnode.el), u.forEach((m) => {
        const k = m.el, T = k.style;
        un(k, f), T.transform = T.webkitTransform = T.transitionDuration = "";
        const S = k[yo] = (C) => {
          C && C.target !== k || (!C || C.propertyName.endsWith("transform")) && (k.removeEventListener("transitionend", S), k[yo] = null, Kn(k, f));
        };
        k.addEventListener("transitionend", S);
      }), a = [];
    }), () => {
      const f = /* @__PURE__ */ Re(e), c = kc(f);
      let u = f.tag || we;
      if (a = [], s = void 0, o)
        for (let m = 0; m < o.length; m++) {
          const k = o[m];
          k.el && k.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !k.el[bc] && (a.push(k), Ln(
            k,
            _a(
              k,
              c,
              i,
              n
            )
          ), yc.set(k, Bo(k.el)));
        }
      o = t.default ? us(t.default()) : [];
      for (let m = 0; m < o.length; m++) {
        const k = o[m];
        k.key != null && Ln(
          k,
          _a(k, c, i, n)
        );
      }
      return a.length && (r = sm(n), Nr.set(n, d)), b(u, null, o);
    };
  }
}), im = nm;
function am(e) {
  const t = e.el;
  t[yo] && t[yo](), t[Sl] && t[Sl]();
}
function Cl(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function om(e, t) {
  xc.set(e, Bo(e.el, t));
}
function rm(e) {
  const t = yc.get(e), n = xc.get(e), i = t.left - n.left, a = t.top - n.top;
  if (i || a) {
    const o = e.el, r = o.style, s = o.getBoundingClientRect();
    let d = 1, f = 1;
    return o.offsetWidth && (d = s.width / o.offsetWidth), o.offsetHeight && (f = s.height / o.offsetHeight), (!Number.isFinite(d) || d === 0) && (d = 1), (!Number.isFinite(f) || f === 0) && (f = 1), Math.abs(d - 1) < 0.01 && (d = 1), Math.abs(f - 1) < 0.01 && (f = 1), r.transform = r.webkitTransform = `translate(${i / d}px,${a / f}px)`, r.transitionDuration = "0s", e;
  }
}
function Bo(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function sm(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const i = Nr.get(n);
    if (i) {
      const a = lm(n.vnode.el, e.vnode.el);
      a && (t || (t = [])).push(
        rt(Bo(a), { item: a, willMove: i })
      );
    }
  }
  return t;
}
function lm(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function dm(e, t) {
  const n = e.find((i) => i.willMove() && i.item.contains(t));
  return n && Bo(n.item, n);
}
function cm(e, t, n) {
  const i = e.cloneNode(), a = e[Fi];
  a && a.forEach((s) => {
    s.split(/\s+/).forEach((d) => d && i.classList.remove(d));
  }), n.split(/\s+/).forEach((s) => s && i.classList.add(s)), i.style.display = "none";
  const o = t.nodeType === 1 ? t : t.parentNode;
  o.appendChild(i);
  const { hasTransform: r } = vc(i);
  return o.removeChild(i), r;
}
const um = ["ctrl", "shift", "alt", "meta"], fm = {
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
  exact: (e, t) => um.some((n) => e[`${n}Key`] && !t.includes(n))
}, tt = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), i = t.join(".");
  return n[i] || (n[i] = ((a, ...o) => {
    for (let r = 0; r < t.length; r++) {
      const s = fm[t[r]];
      if (s && s(a, t)) return;
    }
    return e(a, ...o);
  }));
}, pm = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Zn = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), i = t.join("."), a = n[i];
  if (a) return a;
  const o = t.some((r) => r === "left" || r === "right");
  return n[i] = ((r) => {
    if (!("key" in r))
      return o ? e(r) : void 0;
    const s = li(r.key);
    if (t.some(
      (d) => d === s || pm[d] === s
    ))
      return e(r);
  });
}, mm = /* @__PURE__ */ rt({ patchProp: Qp }, Np);
let Il;
function gm() {
  return Il || (Il = pp(mm));
}
const wc = ((...e) => {
  const t = gm().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const a = km(i);
    if (!a) return;
    const o = t._component;
    !He(o) && !o.render && !o.template && (o.template = a.innerHTML), a.nodeType === 1 && (a.textContent = "");
    const r = n(a, !1, hm(a));
    return a instanceof Element && (a.removeAttribute("v-cloak"), a.setAttribute("data-v-app", "")), r;
  }, t;
});
function hm(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function km(e) {
  return Xe(e) ? document.querySelector(e) : e;
}
function pa(e, t) {
  if (!t) return [];
  const n = [];
  for (let i = e.indexOf(t); i >= 0; i = e.indexOf(t, i + 1)) n.push(i);
  return n;
}
function ao(e, t) {
  return (e.slice(0, t).match(/\n[\t ]*\n/g) ?? []).length;
}
function za(e, t, n) {
  if (!Number.isInteger(t) || !Number.isInteger(n) || t < 0 || n <= t || n > e.length) throw new Error("选句范围无效");
  const i = e.slice(t, n);
  return {
    exact: i,
    prefix: e.slice(Math.max(0, t - 32), t),
    suffix: e.slice(n, n + 32),
    occurrenceIndex: pa(e, i).indexOf(t),
    paragraphIndex: ao(e, t)
  };
}
const ft = (e) => e.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function ws(e, t) {
  const n = new Uint32Array(t.length + 1);
  for (const i of e) {
    let a = 0;
    for (let o = 1; o <= t.length; o++) {
      const r = n[o];
      n[o] = i === t[o - 1] ? a + 1 : Math.max(n[o], n[o - 1]), a = r;
    }
  }
  return n[t.length];
}
function _c(e, t) {
  if (e === t) return e ? 1 : 0;
  if (e.length < 2 || t.length < 2) return 0;
  const n = /* @__PURE__ */ new Map();
  for (let a = 1; a < e.length; a++) {
    const o = e.slice(a - 1, a + 1);
    n.set(o, (n.get(o) ?? 0) + 1);
  }
  let i = 0;
  for (let a = 1; a < t.length; a++) {
    const o = t.slice(a - 1, a + 1), r = n.get(o) ?? 0;
    r > 0 && (i++, n.set(o, r - 1));
  }
  return 2 * i / (e.length + t.length - 2);
}
function xo(e, t) {
  return e = ft(e), t = ft(t), !e || !t ? 0 : (_c(e, t) + 2 * ws(e, t) / (e.length + t.length)) / 2;
}
function $l(e, t) {
  if (e = ft(e), t = ft(t), !e || !t) return 0;
  const n = _c(e, t), i = ws(e, t), a = (n + 2 * i / (e.length + t.length)) / 2;
  return e.length >= 3 && t.length <= e.length * 2.5 && i / e.length >= 0.9 ? Math.max(a, 0.75 + n * 0.15) : a;
}
const vm = /不得不|不禁|不由|不断|不停|不止|不觉|不仅|不但|不料|不愧|不凡|不错|不甘|不舍/g;
function Pa(e) {
  return /没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|\b(?:not|no|never|neither|without|hardly|barely)\b|n['’]t\b/i.test(e.replace(vm, (t) => " ".repeat(t.length)));
}
function pr(e, t) {
  const n = e.slice(0, t).split(/[。！？!?；;，,\n.]/u).at(-1) ?? "", i = n.match(/\S+/g) ?? [];
  return Pa(/[a-z]/i.test(n) ? i.slice(-3).join(" ") : n.slice(-8));
}
function wo(e, t) {
  const n = e.toLowerCase(), i = t.toLowerCase();
  return pa(n, i).filter((a) => !/^[a-z0-9]/i.test(i) || !/[\p{L}\p{N}_]/u.test(n[a - 1] ?? "") && !/[\p{L}\p{N}_]/u.test(n[a + i.length] ?? ""));
}
function bm(e, t) {
  const n = [e.text, ...e.aliases ?? []].map((i) => i.trim()).filter(Boolean);
  if (e.role === "subject")
    for (const i of t.characters ?? []) {
      const a = [i.name, ...i.aliases].filter(Boolean);
      a.some((o) => n.some((r) => ft(r) === ft(o))) && n.push(...a);
    }
  return e.negated && n.push(...n.map((i) => i.replace(/^(?:没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|(?:not|no|never|without)\s+)/i, "").trim()).filter(Boolean)), [...new Set(n)];
}
function ym(e, t, n, i) {
  var c;
  let a = !1;
  for (const u of t)
    for (const m of wo(n, u)) {
      if (pr(i, m) === !!e.negated) return { unit: e, score: 1 };
      a = !0;
    }
  if (a) return { unit: e, score: 0, reason: "negated" };
  if (e.role === "subject") return { unit: e, score: 0, reason: "missing" };
  for (const u of t) {
    const m = u.replace(/微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然|十分|非常|有些|稍微/g, "");
    if (m === u || ft(m).length < 2) continue;
    const k = wo(n, m);
    if (k.some((T) => pr(i, T) === !!e.negated)) return { unit: e, score: 0.85 };
    if (k.length) return { unit: e, score: 0, reason: "negated" };
  }
  let o = 0, r = !1;
  const s = Array.from({ length: n.length }, (u, m) => ft(n[m])), d = /* @__PURE__ */ new Map(), f = s.join("");
  for (const u of f) d.set(u, (d.get(u) ?? 0) + 1);
  for (const u of t) {
    const m = ft(u);
    if (m.length < 3) continue;
    const k = u.replace(/^(?:微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然)+/g, ""), T = e.role === "action" ? ((c = k.match(/^[a-z]+/i)) == null ? void 0 : c[0].toLowerCase()) ?? ft(k).slice(0, 2) : "";
    if (T && !f.includes(T)) continue;
    const S = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
    for (const $ of m) S.set($, (S.get($) ?? 0) + 1);
    let R = 0;
    for (const [$, U] of S) R += Math.min(U, d.get($) ?? 0);
    if (!(R / m.length < 0.7)) {
      for (let $ = 1; $ < m.length; $++) {
        const U = m.slice($ - 1, $ + 1);
        C.set(U, (C.get(U) ?? 0) + 1);
      }
      for (let $ = 0; $ < n.length; $++) {
        const U = new Uint32Array(m.length + 1), J = /* @__PURE__ */ new Map();
        let B = 0, L = "";
        for (let F = 1; F <= Math.min(m.length * 2 + 2, n.length - $); F++) {
          const q = n[$ + F - 1];
          if (/[。！？!?；;\n]/u.test(q)) break;
          const ee = s[$ + F - 1];
          for (const M of ee) {
            if (L.length) {
              const V = L.at(-1) + M, te = J.get(V) ?? 0;
              te < (C.get(V) ?? 0) && B++, J.set(V, te + 1);
            }
            L += M;
            let N = 0;
            for (let V = 1; V <= m.length; V++) {
              const te = U[V];
              U[V] = M === m[V - 1] ? N + 1 : Math.max(U[V], U[V - 1]), N = te;
            }
          }
          if (L.length < Math.max(2, m.length - 2) || T && !L.includes(T)) continue;
          const K = U[m.length] / m.length, G = (K + 2 * B / (m.length + L.length - 2)) / 2;
          if (K < 0.7 || G < 0.66) continue;
          const W = Math.min(0.9, G), ne = (pr(i, $) || Pa(i.slice($, $ + F))) !== !!e.negated;
          (W > o || W === o && r && !ne) && (o = W, r = ne);
        }
      }
    }
  }
  return r ? { unit: e, score: 0, reason: "negated" } : { unit: e, score: o, reason: o ? "changed" : "missing" };
}
function xm(e, t, n) {
  const i = (e.semanticUnits ?? []).filter((s) => s.weight > 0 && Number.isFinite(s.weight) && s.text.trim()).map((s) => ({ unit: s, terms: bm(s, n) })), a = i.filter(({ unit: s }) => ["subject", "object"].includes(s.role) && !s.negated).flatMap(({ terms: s }) => s);
  a.push(...(n.characters ?? []).flatMap((s) => [s.name, ...s.aliases]));
  let o = t;
  const r = new Set(a.filter((s) => s.length > 1 && Pa(s)));
  if (r.size) {
    const s = new Int32Array(t.length + 1), d = t.split("");
    for (const c of r) for (const u of wo(t, c))
      s[u] = s[u] + 1, s[u + c.length] = s[u + c.length] - 1;
    let f = 0;
    for (let c = 0; c < d.length; c++)
      f += s[c], f && (d[c] = " ");
    o = d.join("");
  }
  return { units: i, polarityText: o };
}
function Pl(e, t, n, i) {
  const a = t.slice(n, i), o = e.polarityText.slice(n, i);
  return e.units.map(({ unit: r, terms: s }) => ym(r, s, a, o));
}
function wm(e, t, n) {
  const i = e.semanticDismissedQuote === t;
  if (t === e.exact) return { semanticStatus: "intact", retentionScore: 1, driftedUnits: [], driftDismissed: i };
  const a = n();
  if (!a.length) {
    const u = ft(e.exact), m = ft(t), k = u ? ws(u, m) / u.length : 0, T = Pa(e.exact) !== Pa(t), S = k === 1 ? Math.max(0.7, xo(u, m)) : xo(u, m) * k ** 2, C = T ? 0 : S, R = T || C < 0.55;
    return {
      semanticStatus: R ? "drifted" : "preserved",
      retentionScore: C,
      driftDismissed: i,
      driftedUnits: R ? [{ role: "state", text: e.exact, weight: 1, score: C, reason: T ? "negated" : "changed" }] : []
    };
  }
  const o = a.reduce((u, m) => u + m.unit.weight, 0), r = Math.min(1, a.reduce((u, m) => u + m.score * m.unit.weight / o, 0)), s = a.filter((u) => u.unit.role === "subject").sort((u, m) => m.unit.weight - u.unit.weight)[0], d = a.some((u) => u.score < 0.5 && (u.unit.weight / o >= 0.2 || u === s)), f = a.some((u) => u.reason === "negated" && (u.unit.weight / o >= 0.2 || ["subject", "action", "state"].includes(u.unit.role)));
  return {
    semanticStatus: r < 0.65 || d || f ? "drifted" : "preserved",
    retentionScore: r,
    driftDismissed: i,
    driftedUnits: a.filter((u) => u.score < 0.65).map((u) => ({ ...u.unit, score: u.score, reason: u.reason ?? "missing" }))
  };
}
function Al(e, t) {
  if (!t) return [];
  let n = new Uint32Array(e.length + 1), i = Uint32Array.from({ length: e.length + 1 }, (o, r) => r);
  for (let o = 1; o <= t.length; o++) {
    const r = new Uint32Array(e.length + 1), s = new Uint32Array(e.length + 1);
    r[0] = o;
    for (let d = 1; d <= e.length; d++) {
      const f = n[d - 1] + (t[o - 1] === e[d - 1] ? 0 : 1), c = n[d] + 1, u = r[d - 1] + 1;
      r[d] = Math.min(f, c, u), s[d] = r[d] === f ? i[d - 1] : r[d] === c ? i[d] : s[d - 1];
    }
    n = r, i = s;
  }
  const a = [];
  for (let o = 1; o <= e.length; o++) {
    const r = 1 - n[o] / t.length;
    r >= 0.8 && o > i[o] && a.push({ start: i[o], end: o, score: r });
  }
  return a;
}
function oo(e) {
  return (e.match(/\n[\t ]*\n/g) ?? []).length;
}
function mr(e, t, n, i) {
  const a = [];
  return t.prefix && a.push(xo(t.prefix, e.slice(Math.max(0, n - t.prefix.length), n))), t.suffix && a.push(xo(t.suffix, e.slice(i, i + t.suffix.length))), a.length ? a.reduce((o, r) => o + r, 0) / a.length : 0;
}
function _m(e, t, n, i) {
  const a = t.exact.at(-1);
  if (!a || !/[。！？!?；;，,.]/.test(a) || e[i - 1] === a) return i;
  const o = e.lastIndexOf(a, i - 1);
  return o >= n && i - o <= 3 && /^[\s。！？!?；;，,.]*$/u.test(e.slice(o + 1, i)) ? o + 1 : i;
}
function El(e, t) {
  e.sort((i, a) => a.score - i.score || i.start - a.start);
  const n = e[0];
  if (!(!n || e.some((i) => (i.end <= n.start || i.start >= n.end) && n.score - i.score < t)))
    return n;
}
function Sm(e, t, n) {
  const i = ft(t.exact), a = new Set(i), o = /* @__PURE__ */ new Set();
  for (let J = 1; J < i.length; J++) o.add(i.slice(J - 1, J + 1));
  const r = [...e.matchAll(/[^。！？!?；;，,.\n]+[。！？!?；;，,.]?/g)], s = [0], d = [0], f = [0], c = [], u = [...e.matchAll(/\n[\t ]*\n/g)].map((J) => J.index);
  let m = 0;
  for (const J of r) {
    for (; m < u.length && u[m] < J.index; ) m++;
    c.push(m);
    const B = ft(J[0]);
    let L = 0, F = 0;
    for (let q = 0; q < B.length; q++)
      a.has(B[q]) && L++, q && o.has(B.slice(q - 1, q + 1)) && F++;
    s.push(s.at(-1) + B.length), d.push(d.at(-1) + L), f.push(f.at(-1) + F);
  }
  const k = n.units.map(({ terms: J }) => {
    const B = new Uint32Array(e.length + 1);
    for (const ee of J) for (const K of wo(e, ee)) B[K] = B[K] + 1;
    const L = [0];
    let F = 0, q = 0;
    for (const ee of r) {
      for (; F < ee.index + ee[0].length; ) q += B[F++];
      L.push(q);
    }
    return L;
  }), T = n.units.reduce((J, { unit: B }) => J + B.weight, 0), S = oo(t.exact), C = Math.max(64, t.exact.length * 2 + 24), R = [0, 0.5, 0.75, 1, 1.25, 1.6, 2], $ = R.map(() => 0), U = [];
  for (let J = 0; J < r.length; J++) {
    const B = r[J].index, L = /* @__PURE__ */ new Set();
    for (let F = 0; F < R.length; F++) {
      let q = Math.max(J, $[F]);
      for (; q + 1 < r.length && s[q + 1] - s[J] < i.length * R[F] && c[q + 1] - c[J] <= S && r[q + 1].index + r[q + 1][0].length - B <= C; ) q++;
      if ($[F] = q, L.has(q)) continue;
      L.add(q);
      const ee = r[q].index + r[q][0].length;
      if (ee - B > C || c[q] - c[J] > S) continue;
      const K = s[q + 1] - s[J], G = f[q + 1] - f[J];
      let W = 0;
      for (let te = 0; te < k.length; te++) k[te][q + 1] > k[te][J] && (W += n.units[te].unit.weight);
      if (!G && !W) continue;
      const ne = Math.min(1, 2 * G / Math.max(1, i.length + K - 2)), M = (d[q + 1] - d[J]) / Math.max(1, i.length + K), N = T ? W / T / (1 + Math.abs(K - i.length) / Math.max(1, i.length) * 0.25) : 0, V = Math.max(ne + M * 0.15, N);
      U.length === 24 && V < U.at(-1).score || (U.push({ start: B, end: ee, score: V }), U.sort((te, de) => de.score - te.score || te.start - de.start), U.length > 24 && U.pop());
    }
  }
  return U;
}
function ti(e, t, n = {}) {
  const i = { status: "orphaned" }, a = oo(t.exact);
  let o;
  const r = () => o ?? (o = xm(t, e, n)), s = (U, J, B, L, F) => {
    const q = e.slice(J, B);
    return {
      status: U,
      start: J,
      end: B,
      paragraphIndex: ao(e, J),
      matchedText: q,
      confidence: L,
      ...wm(t, q, () => F ?? Pl(r(), e, J, B))
    };
  }, d = pa(e, t.exact), f = t.prefix.length + t.suffix.length;
  let c;
  if (d.length) {
    const U = d.map((F) => ({ start: F, score: (t.prefix && e.slice(0, F).endsWith(t.prefix) ? t.prefix.length : 0) + (t.suffix && e.slice(F + t.exact.length).startsWith(t.suffix) ? t.suffix.length : 0) })), J = Math.max(...U.map((F) => F.score)), B = U.filter((F) => F.score === J), L = B.length === 1 ? B[0] : B.find((F) => F.start === d[t.occurrenceIndex]);
    if (L && J === f) return s("exact", L.start, L.start + t.exact.length, 1);
    L && J > 0 && (c = L);
  }
  if (t.prefix && t.suffix && e.includes(t.prefix + t.suffix) || !t.prefix && t.suffix && e.startsWith(t.suffix) || t.prefix && !t.suffix && e.endsWith(t.prefix)) return i;
  if (t.prefix && t.suffix) {
    const U = [], J = pa(e, t.suffix);
    for (const B of pa(e, t.prefix)) {
      const L = B + t.prefix.length;
      for (const F of J)
        if (F > L && U.push([L, F]), U.length > 1) return i;
    }
    if (U.length === 1) {
      const [B, L] = U[0];
      return oo(e.slice(B, L)) <= a ? s("context", B, L, 0.98) : i;
    }
  }
  const u = Al(e, t.prefix), m = Al(e, t.suffix), k = [], T = t.prefix ? u : [{ start: 0, end: 0, score: 1 }], S = t.suffix ? m : [{ start: e.length, end: e.length, score: 1 }];
  for (const U of T) for (const J of S) {
    const B = U.end, L = _m(e, t, B, J.start), F = L - B;
    if (F <= 0 || F > Math.max(256, t.exact.length * 3 + 32) || oo(e.slice(B, L)) > a || /[。！？!?；;]/u.test(t.exact.at(-1) ?? "") && !/[。！？!?；;]/u.test(e[L - 1] ?? "") || ft(e.slice(B, L)).length < Math.max(1, Math.floor(ft(t.exact).length / 4))) continue;
    const q = $l(t.exact, e.slice(B, L));
    (!t.prefix || !t.suffix) && q < 0.5 || k.push({ start: B, end: L, score: (U.score + J.score) / 2 * 0.95 + q * 0.05 });
  }
  if (k.length) {
    const U = El(k, 0.04);
    return U ? s("context", U.start, U.end, U.score) : i;
  }
  const C = c && d.length === 1 && ao(e, c.start) === t.paragraphIndex;
  if (c && (C || mr(e, t, c.start, c.start + t.exact.length) >= 0.8))
    return s("exact", c.start, c.start + t.exact.length, 0.92);
  const R = [];
  for (const U of Sm(e, t, r())) {
    const J = e.slice(U.start, U.end), B = $l(t.exact, J), L = Pl(r(), e, U.start, U.end), F = L.reduce((M, N) => M + N.unit.weight, 0), q = F ? L.reduce((M, N) => M + N.score * N.unit.weight / F, 0) : 0, ee = L.filter((M) => M.score >= 0.8), K = ee.length >= 2 && new Set(ee.map((M) => M.unit.role)).size >= 2 && q >= 0.8 && !L.some((M) => M.unit.role === "subject" && M.score === 0);
    if (B < 0.64 && !K) continue;
    const G = mr(e, t, U.start, U.end);
    if (f && d.some((M) => M >= U.start && M + t.exact.length <= U.end && mr(e, t, M, M + t.exact.length) < 0.8)) continue;
    const ne = Math.max(B, K ? q * 0.8 + B * 0.2 : 0) * 0.94 + G * 0.05 + 0.01 / (1 + Math.abs(ao(e, U.start) - t.paragraphIndex));
    ne >= 0.68 && R.push({ ...U, score: ne, matches: L });
  }
  const $ = El(R, 0.06);
  return $ ? s("fuzzy", $.start, $.end, $.score, $.matches) : i;
}
function _o(...e) {
  return e.map((t) => (t == null ? void 0 : t.trim().replace(/^[,，\s]+|[,，\s]+$/g, "").replace(/(?:[,，]\s*){2,}/g, ", ")) ?? "").filter(Boolean).join(", ");
}
function Ci(e, t = []) {
  const n = [...e];
  for (const i of t) {
    const a = i.name.trim().toLocaleLowerCase(), o = n.filter((r) => r.id !== i.id && r.name.trim().toLocaleLowerCase() !== a);
    n.splice(0, n.length, ...o, i);
  }
  return n;
}
function wi(e, t, n) {
  const i = t.replace(/^@/, "").trim().toLocaleLowerCase();
  return (n ? e.find((a) => a.id === n) : void 0) ?? e.find((a) => [a.name, ...a.aliases].some((o) => o.toLocaleLowerCase() === i));
}
function Tl(e, t) {
  var n, i, a, o;
  return t === "natural" ? ((n = e == null ? void 0 : e.natural) == null ? void 0 : n.trim()) || ((i = e == null ? void 0 : e.tags) == null ? void 0 : i.trim()) || "" : ((a = e == null ? void 0 : e.tags) == null ? void 0 : a.trim()) || ((o = e == null ? void 0 : e.natural) == null ? void 0 : o.trim()) || "";
}
function Sc(e, t, n = "tags") {
  const i = t == null ? void 0 : t.trim();
  return _o(Tl(e.staticTraits, n), i || Tl(e.defaultDynamic, n));
}
function Ml(e, t, n) {
  var a;
  const i = wi(t, e.name, e.cardId);
  return i ? Sc(i, e.dynamicOverride, n) : ((a = e.dynamicOverride) == null ? void 0 : a.trim()) || e.name;
}
function Nl(e, t, n, i = [], a = /* @__PURE__ */ new Set()) {
  const o = t.flatMap((s) => [s.name, ...s.aliases]).filter(Boolean).sort((s, d) => d.length - s.length);
  if (!o.length) return e;
  const r = new RegExp("@(" + o.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/[A-Za-z0-9_]$/.test(s) ? "(?![A-Za-z0-9_])" : "")).join("|") + ")", "gi");
  return e.replace(r, (s, d) => {
    const f = wi(t, d);
    if (a.has(f.id)) return n === "natural" ? f.name : "";
    a.add(f.id);
    const c = i.find((u) => {
      var m;
      return ((m = wi(t, u.name, u.cardId)) == null ? void 0 : m.id) === f.id;
    });
    return Sc(f, c == null ? void 0 : c.dynamicOverride, n);
  });
}
const Cc = /* @__PURE__ */ new Set([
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
]), Cm = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
function Ic(e) {
  return !!(Cm.has(e.tagName) || e.hasAttribute("data-inkframe-ignore") || e.classList.contains("ink-floor-card-host") || e.classList.contains("ink-orphaned-zone"));
}
function Im(e) {
  if (/\S/.test(e.data)) return !1;
  const t = e.parentElement;
  if (!t) return !1;
  for (const n of Array.from(t.children))
    if (!Ic(n) && Cc.has(n.tagName))
      return !0;
  return !1;
}
function ro(e) {
  let t = "";
  const n = [];
  let i = 0, a = !1;
  const o = () => {
    a && (a = !1, t.length && (t.endsWith(`

`) || (t += t.endsWith(`
`) ? `
` : `

`, i += 1)));
  }, r = (s, d) => {
    if (s.nodeType === 3) {
      const u = s;
      if (!u.data.length || Im(u)) return;
      o();
      const m = t.length;
      t += u.data, n.push({
        node: u,
        start: m,
        end: t.length,
        paragraphIndex: i
      });
      return;
    }
    if (s.nodeType !== 1) return;
    const f = s;
    if (!d && Ic(f)) return;
    if (!d && f.tagName === "BR") {
      o(), t += `
`;
      return;
    }
    const c = !d && Cc.has(f.tagName);
    c && t.length > 0 && (a = !0);
    for (const u of Array.from(f.childNodes))
      r(u, !1);
    c && t.length > 0 && (a = !0);
  };
  return r(e, !0), { text: t, segments: n };
}
function Ye() {
  var e, t;
  return (t = (e = window.SillyTavern) == null ? void 0 : e.getContext) == null ? void 0 : t.call(e);
}
function Wt() {
  const e = Ye();
  if (!e) throw new Error("SillyTavern 尚未就绪");
  return e;
}
function Ct(e = Wt()) {
  var n, i, a;
  const t = ((n = e.getCurrentChatId) == null ? void 0 : n.call(e)) ?? e.chatId ?? "";
  if (e.groupId) return `group:${e.groupId}:${t}`;
  if (e.characterId !== void 0 && e.characterId !== null && e.characterId !== "") {
    const o = Number(e.characterId);
    return `char:${(Number.isInteger(o) ? (a = (i = e.characters) == null ? void 0 : i[o]) == null ? void 0 : a.avatar : void 0) || String(e.characterId)}:${t}`;
  }
  return t;
}
function _s(e = Wt()) {
  var t;
  return { ...(t = e.getRequestHeaders) == null ? void 0 : t.call(e), "Content-Type": "application/json" };
}
function $m(e = Wt()) {
  var o;
  const t = e, n = t.chatCompletionSettings;
  if (t.mainApi && t.mainApi !== "openai") throw new Error("跟随酒馆主 API 需要选择聊天补全 API");
  if (!n || typeof n.chat_completion_source != "string") throw new Error("无法读取酒馆主 API 连接，请切换到独立提示词渠道");
  const i = (r) => typeof n[r] == "string" ? n[r] : "", a = ((o = t.getChatCompletionModel) == null ? void 0 : o.call(t)) || i("openai_model");
  if (!a) throw new Error("酒馆主 API 尚未选择模型");
  return { source: n.chat_completion_source, model: a, reverseProxy: i("reverse_proxy"), proxyPassword: i("proxy_password"), customUrl: i("custom_url"), customIncludeHeaders: i("custom_include_headers"), customIncludeBody: i("custom_include_body"), customExcludeBody: i("custom_exclude_body") };
}
class je extends Error {
  constructor(n) {
    super(n.message ?? n.userMessage, { cause: n.cause });
    $n(this, "code");
    $n(this, "userMessage");
    $n(this, "httpStatus");
    $n(this, "retryAfterSec");
    $n(this, "rawDetail");
    this.name = "BackendError", this.code = n.code, this.userMessage = n.userMessage, this.httpStatus = n.httpStatus, this.retryAfterSec = n.retryAfterSec, this.rawDetail = n.rawDetail;
  }
}
const Gn = {
  portrait: { width: 832, height: 1216 },
  landscape: { width: 1216, height: 832 },
  square: { width: 1024, height: 1024 }
}, Ss = [
  "nai-diffusion-5-full",
  "nai-diffusion-5-full-medium",
  "nai-diffusion-5-curated",
  "nai-diffusion-4-5-full",
  "nai-diffusion-4-5-curated"
], Cs = "lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page";
function Is(e, t, n) {
  if (e !== "custom") return { ...Gn[e] };
  const i = (a) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(a) ? a : 1024) / 64) * 64));
  return { width: i(t), height: i(n) };
}
function $s(e, t, n, i = [], a = []) {
  var T, S;
  const o = Ci(i, a), r = t.backendType === "nai" && ((T = t.naiParams) == null ? void 0 : T.useCharCaptions), s = t.backendType === "nai" && ((S = t.naiParams) == null ? void 0 : S.model) === "nai-diffusion-5-full-medium", d = /* @__PURE__ */ new Set(), f = e.characters.filter((C) => {
    var $;
    const R = (($ = wi(o, C.name, C.cardId)) == null ? void 0 : $.id) ?? C.name.toLocaleLowerCase();
    return d.has(R) ? !1 : (d.add(R), !0);
  });
  r || d.clear();
  const c = Nl(e.basePrompt, o, t.promptMode, f, d), u = f.map((C) => {
    var R;
    return { positive: Ml(C, o, t.promptMode), negative: s ? "" : ((R = C.negative) == null ? void 0 : R.trim()) ?? "" };
  }), m = r ? [] : f.filter((C) => {
    var $;
    const R = (($ = wi(o, C.name, C.cardId)) == null ? void 0 : $.id) ?? C.name.toLocaleLowerCase();
    return d.has(R) ? !1 : (d.add(R), !0);
  }).map((C) => Ml(C, o, t.promptMode)), k = e.nlPrompt === void 0 ? void 0 : Nl(e.nlPrompt, o, "natural", f);
  return {
    positive: _o(n.positivePrefix, _o(c, ...m), n.positiveSuffix),
    nl: k,
    negative: s ? Cs : e.negativeOverride !== void 0 ? e.negativeOverride : n.negativePrompt,
    charCaptions: r ? u.slice(0, t.naiParams.model.startsWith("nai-diffusion-5-") ? 22 : 6) : void 0
  };
}
var zt = Uint8Array, Oi = Uint16Array, Pm = Int32Array, $c = new zt([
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
]), Pc = new zt([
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
]), Am = new zt([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Ac = function(e, t) {
  for (var n = new Oi(31), i = 0; i < 31; ++i)
    n[i] = t += 1 << e[i - 1];
  for (var a = new Pm(n[30]), i = 1; i < 30; ++i)
    for (var o = n[i]; o < n[i + 1]; ++o)
      a[o] = o - n[i] << 5 | i;
  return { b: n, r: a };
}, Ec = Ac($c, 2), Tc = Ec.b, Em = Ec.r;
Tc[28] = 258, Em[258] = 28;
var Tm = Ac(Pc, 0), Mm = Tm.b, Or = new Oi(32768);
for (var Je = 0; Je < 32768; ++Je) {
  var Jn = (Je & 43690) >> 1 | (Je & 21845) << 1;
  Jn = (Jn & 52428) >> 2 | (Jn & 13107) << 2, Jn = (Jn & 61680) >> 4 | (Jn & 3855) << 4, Or[Je] = ((Jn & 65280) >> 8 | (Jn & 255) << 8) >> 1;
}
var ma = (function(e, t, n) {
  for (var i = e.length, a = 0, o = new Oi(t); a < i; ++a)
    e[a] && ++o[e[a] - 1];
  var r = new Oi(t);
  for (a = 1; a < t; ++a)
    r[a] = r[a - 1] + o[a - 1] << 1;
  var s;
  if (n) {
    s = new Oi(1 << t);
    var d = 15 - t;
    for (a = 0; a < i; ++a)
      if (e[a])
        for (var f = a << 4 | e[a], c = t - e[a], u = r[e[a] - 1]++ << c, m = u | (1 << c) - 1; u <= m; ++u)
          s[Or[u] >> d] = f;
  } else
    for (s = new Oi(i), a = 0; a < i; ++a)
      e[a] && (s[a] = Or[r[e[a] - 1]++] >> 15 - e[a]);
  return s;
}), Ra = new zt(288);
for (var Je = 0; Je < 144; ++Je)
  Ra[Je] = 8;
for (var Je = 144; Je < 256; ++Je)
  Ra[Je] = 9;
for (var Je = 256; Je < 280; ++Je)
  Ra[Je] = 7;
for (var Je = 280; Je < 288; ++Je)
  Ra[Je] = 8;
var Mc = new zt(32);
for (var Je = 0; Je < 32; ++Je)
  Mc[Je] = 5;
var Nm = /* @__PURE__ */ ma(Ra, 9, 1), Om = /* @__PURE__ */ ma(Mc, 5, 1), gr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Kt = function(e, t, n) {
  var i = t / 8 | 0;
  return (e[i] | e[i + 1] << 8) >> (t & 7) & n;
}, hr = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, zm = function(e) {
  return (e + 7) / 8 | 0;
}, Ps = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new zt(e.subarray(t, n));
}, Rm = [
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
], Nt = function(e, t, n) {
  var i = new Error(t || Rm[e]);
  if (i.code = e, Error.captureStackTrace && Error.captureStackTrace(i, Nt), !n)
    throw i;
  return i;
}, Lm = function(e, t, n, i) {
  var a = e.length, o = i ? i.length : 0, r = a * 8, s = !n, d = t.i, f = s || d != 2, c = t.f || 0, u = t.p || 0, m = t.b || 0, k = t.l, T = t.d, S = t.m, C = t.n;
  if (!a || c && !k)
    return s ? new zt(0) : n.subarray(0, t.b || 0);
  s && (n = new zt(a * 3));
  var R = function(h) {
    var v = n.length;
    if (h > v) {
      var I = new zt(Math.max(v * 2, h));
      I.set(n), n = I;
    }
  };
  do {
    if (!k) {
      c = Kt(e, u, 1);
      var $ = Kt(e, u + 1, 3);
      if (u += 3, $)
        if ($ == 1)
          k = Nm, T = Om, S = 9, C = 5;
        else if ($ == 2) {
          var L = Kt(e, u, 31) + 257, F = Kt(e, u + 10, 15) + 4, q = L + Kt(e, u + 5, 31) + 1;
          u += 14;
          for (var ee = new zt(q), K = new zt(19), G = 0; G < F; ++G)
            K[Am[G]] = Kt(e, u + G * 3, 7);
          u += F * 3;
          for (var W = gr(K), ne = (1 << W) - 1, M = ma(K, W, 1), G = 0; G < q; ) {
            var N = M[Kt(e, u, ne)];
            u += N & 15;
            var U = N >> 4;
            if (U < 16)
              ee[G++] = U;
            else {
              var V = 0, te = 0;
              for (U == 16 ? (te = 3 + Kt(e, u, 3), u += 2, V = ee[G - 1]) : U == 17 ? (te = 3 + Kt(e, u, 7), u += 3) : U == 18 && (te = 11 + Kt(e, u, 127), u += 7); te--; )
                ee[G++] = V;
            }
          }
          var de = ee.subarray(0, L), ke = ee.subarray(L);
          S = gr(de), C = gr(ke), k = ma(de, S, 1), T = ma(ke, C, 1);
        } else
          Nt(1);
      else {
        var U = zm(u) + 4, J = e[U - 4] | e[U - 3] << 8, B = U + J;
        if (B > a) {
          Nt(0);
          break;
        }
        f && R(m + J), n.set(e.subarray(U, Math.min(B, U + n.length - m)), m), t.b = m += J, t.p = u = B * 8, t.f = c;
        continue;
      }
      if (u > r) {
        Nt(0);
        break;
      }
    }
    f && R(m + 131072);
    for (var ye = (1 << S) - 1, Se = (1 << C) - 1, Ae = u; ; Ae = u) {
      var V = k[hr(e, u) & ye], ue = V >> 4;
      if (u += V & 15, u > r) {
        Nt(0);
        break;
      }
      if (V || Nt(2), ue < 256)
        n[m++] = ue;
      else if (ue == 256) {
        Ae = u, k = null;
        break;
      } else {
        var ve = ue - 254;
        if (ue > 264) {
          var G = ue - 257, ce = $c[G];
          ve = Kt(e, u, (1 << ce) - 1) + Tc[G], u += ce;
        }
        var X = T[hr(e, u) & Se], ie = X >> 4;
        X || Nt(3), u += X & 15;
        var ke = Mm[ie];
        if (ie > 3) {
          var ce = Pc[ie];
          ke += hr(e, u) & (1 << ce) - 1, u += ce;
        }
        if (u > r) {
          Nt(0);
          break;
        }
        f && R(m + 131072);
        var he = m + ve;
        if (m < ke) {
          var be = o - ke, Pe = Math.min(ke, he);
          for (be + m < 0 && Nt(3); m < Pe; ++m)
            n[m] = i[be + m];
        }
        for (; m < he; ++m)
          n[m] = n[m - ke];
      }
    }
    t.l = k, t.p = Ae, t.b = m, t.f = c, k && (c = 1, t.m = S, t.d = T, t.n = C);
  } while (!c && (f || m < n.length));
  return m != n.length && s ? Ps(n, 0, m) : n.subarray(0, m);
}, Dm = /* @__PURE__ */ new zt(0), hn = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, Ft = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, ga = function(e, t) {
  return Ft(e, t) + Ft(e, t + 4) * 4294967296;
};
function Um(e, t) {
  return Lm(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var zr = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Vm = 0;
try {
  zr.decode(Dm, { stream: !0 }), Vm = 1;
} catch {
}
var jm = function(e) {
  for (var t = "", n = 0; ; ) {
    var i = e[n++], a = (i > 127) + (i > 223) + (i > 239);
    if (n + a > e.length)
      return { s: t, r: Ps(e, n - 1) };
    a ? a == 3 ? (i = ((i & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023)) : a & 1 ? t += String.fromCharCode((i & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((i & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(i);
  }
};
function Ol(e, t) {
  if (t) {
    for (var n = "", i = 0; i < e.length; i += 16384)
      n += String.fromCharCode.apply(null, e.subarray(i, i + 16384));
    return n;
  } else {
    if (zr)
      return zr.decode(e);
    var a = jm(e), o = a.s, n = a.r;
    return n.length && Nt(8), o;
  }
}
var Hm = function(e, t) {
  return t + 30 + hn(e, t + 26) + hn(e, t + 28);
}, Fm = function(e, t, n) {
  return t ? Ol(e) : n ? n(e) : Ol(e, !0);
}, Bm = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, Jm = function(e, t, n) {
  var i = hn(e, t + 28), a = hn(e, t + 30), o = Fm(e.subarray(t + 46, t + 46 + i), hn(e, t + 8) & 2048, n), r = t + 46 + i, s = Wm(e, r, a, Ft(e, t + 20), Ft(e, t + 24), Ft(e, t + 42)), d = s[0], f = s[1], c = s[2];
  return [hn(e, t + 10), Bm(Ft(e, t + 12)), d, f, o, r + a + hn(e, t + 32), Ft(e, t + 38), c];
}, Wm = function(e, t, n, i, a, o) {
  var r = i == 4294967295, s = a == 4294967295, d = o == 4294967295, f = t + n, c = r + s + d;
  if (c) {
    for (; t + 4 < f; t += 4 + hn(e, t + 2))
      if (hn(e, t) == 1)
        return [
          r ? ga(e, t + 4 + 8 * s) : i,
          s ? ga(e, t + 4) : a,
          d ? ga(e, t + 4 + 8 * (s + r)) : o,
          1
        ];
  }
  return [i, a, o, 0];
};
function Km(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), i = e.length, a = i - 22; Ft(e, a) != 101010256; --a)
    (a < 0 || i - a > 65558) && Nt(13);
  var o = hn(e, a + 8), r = Ft(e, a + 16);
  if (Ft(e, a - 20) == 117853008) {
    var s = ga(e, a - 12);
    Ft(e, s) == 101075792 && (o = Ft(e, s + 32), r = ga(e, s + 48));
  }
  if (!o)
    return n;
  for (var d = t, f = 0; f < o; ++f) {
    var c = Jm(e, r, d), u = c[0];
    c[1];
    var m = c[2], k = c[3], T = c[4], S = c[5];
    c[6];
    var C = c[7], R = Hm(e, C);
    r = S, (r > i || R + m > i || u == 8 && k > m * 1032) && Nt(13), u ? u == 8 ? n[T] = Um(e.subarray(R, R + m), { out: new zt(k) }) : Nt(14, "unknown compression type " + u) : n[T] = Ps(e, R, R + m);
  }
  return n;
}
const Gm = new TextDecoder();
function Ve(e) {
  throw new je({ code: "INVALID_RESPONSE", userMessage: "生图服务未返回有效图片，请查看错误原文", rawDetail: e });
}
const Yn = (e, t, n) => String.fromCharCode(...e.subarray(t, t + n));
function qm(e) {
  let t = 4294967295;
  for (const n of e) {
    t ^= n;
    for (let i = 0; i < 8; i++) t = t >>> 1 ^ (t & 1 ? 3988292384 : 0);
  }
  return (t ^ 4294967295) >>> 0;
}
function zl(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (e[0] === 137 && Yn(e, 1, 7) === `PNG\r

`) {
    let n = 8, i = !1, a = !1;
    for (; n + 12 <= e.length; ) {
      const o = t.getUint32(n), r = Yn(e, n + 4, 4);
      if ((n + o + 12 > e.length || qm(e.subarray(n + 4, n + 8 + o)) !== t.getUint32(n + 8 + o)) && Ve("PNG 数据损坏（区块长度或 CRC 错误）"), n === 8 && (r !== "IHDR" || o !== 13 || !t.getUint32(n + 8) || !t.getUint32(n + 12)) && Ve("PNG 缺少有效 IHDR"), i || (i = r === "IDAT"), n += o + 12, r === "IEND") {
        a = o === 0 && n === e.length;
        break;
      }
    }
    return (!i || !a) && Ve("PNG 数据不完整"), { bytes: e, mimeType: "image/png", extension: "png", format: "PNG" };
  }
  if (e[0] === 255 && e[1] === 216 && e[2] === 255) {
    let n = 2, i = !1, a = !1, o = !1;
    for (; n < e.length; ) {
      for (e[n++] !== 255 && Ve("JPEG 区块标记损坏"); e[n] === 255; ) n++;
      const r = e[n++];
      if (r === 217) {
        o = n === e.length;
        break;
      }
      if (r === 1 || r !== void 0 && r >= 208 && r <= 215) continue;
      (r === void 0 || n + 2 > e.length) && Ve("JPEG 数据不完整");
      const s = t.getUint16(n);
      if ((s < 2 || n + s > e.length) && Ve("JPEG 区块长度错误"), r >= 192 && r <= 207 && ![196, 200, 204].includes(r) && ((s < 8 || !t.getUint16(n + 3) || !t.getUint16(n + 5)) && Ve("JPEG 帧尺寸无效"), i = !0), n += s, r === 218)
        for ((!i || s < 6) && Ve("JPEG 扫描区块无效"), a = !0; n < e.length; ) {
          if (e[n] !== 255) {
            n++;
            continue;
          }
          const d = e[n + 1];
          if (d === 0 || d !== void 0 && d >= 208 && d <= 215) {
            n += 2;
            continue;
          }
          break;
        }
    }
    return (!i || !a || !o) && Ve("JPEG 数据不完整"), { bytes: e, mimeType: "image/jpeg", extension: "jpg", format: "JPEG" };
  }
  if (Yn(e, 0, 4) === "RIFF" && Yn(e, 8, 4) === "WEBP") {
    (e.length < 20 || t.getUint32(4, !0) + 8 !== e.length) && Ve("WebP 数据损坏");
    let n = 12, i = !1;
    for (; n + 8 <= e.length; ) {
      const a = Yn(e, n, 4), o = t.getUint32(n + 4, !0);
      (a === "ANIM" || a === "ANMF" || a === "VP8X" && e[n + 8] & 2) && Ve("不支持动态 WebP"), (o === 0 || n + 8 + o > e.length) && Ve("WebP 区块损坏"), a === "VP8 " && (o < 10 || Yn(e, n + 11, 3) !== "*") && Ve("WebP VP8 帧损坏"), a === "VP8L" && (o < 5 || e[n + 8] !== 47) && Ve("WebP VP8L 帧损坏"), i || (i = a === "VP8 " || a === "VP8L"), n += 8 + o + o % 2;
    }
    return (!i || n !== e.length) && Ve("WebP 缺少有效图像区块"), { bytes: e, mimeType: "image/webp", extension: "webp", format: "WebP" };
  }
}
async function On(e, t = {}, n = 0) {
  var i;
  if ((i = t.signal) == null || i.throwIfAborted(), n > 6 && Ve("图片响应嵌套层数过多"), e instanceof ArrayBuffer && (e = new Uint8Array(e)), e instanceof Uint8Array) {
    const a = zl(e);
    if (a) return a;
    if (e[0] === 80 && e[1] === 75 && [3, 5, 6].includes(e[2] ?? -1)) {
      let o;
      try {
        o = Km(e);
      } catch (r) {
        Ve(`ZIP / ZIP64 解包失败：${String(r)}`);
      }
      for (const r of Object.values(o)) {
        const s = zl(r);
        if (s) return { ...s, format: `ZIP/${s.format}` };
      }
      Ve("ZIP 中没有有效图片");
    }
    e = Gm.decode(e);
  }
  if (typeof e == "string") {
    const a = e.trim();
    if ((/^<(!doctype|html|head|body)\b/i.test(a) || /^</.test(a)) && Ve(a), /^[\[{]/.test(a) || a.startsWith('"')) {
      let s;
      try {
        s = JSON.parse(a);
      } catch {
        Ve(a);
      }
      const d = await On(s, t, n + 1);
      return { ...d, format: `JSON/${d.format}` };
    }
    if (/^https?:\/\//i.test(a)) {
      const s = await (t.fetcher ?? fetch)(a, { signal: t.signal });
      s.ok || Ve(`图片 URL HTTP ${s.status}: ${await s.text()}`);
      const d = await On(await s.arrayBuffer(), t, n + 1);
      return { ...d, format: `URL/${d.format}` };
    }
    const o = /^data:image\/(?:png|jpe?g|webp);base64,([\s\S]+)$/i.exec(a), r = ((o == null ? void 0 : o[1]) ?? a).replace(/\s/g, "");
    if (r.length >= 8 && r.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(r)) {
      let s;
      try {
        s = Uint8Array.from(atob(r), (f) => f.charCodeAt(0));
      } catch {
        Ve(a);
      }
      s[0] === 137 || s[0] === 255 || Yn(s, 0, 4) === "RIFF" || Yn(s, 0, 2) === "PK" || Ve(a);
      const d = await On(s, t, n + 1);
      return { ...d, format: `${o ? "DataURL" : "Base64"}/${d.format}` };
    }
    Ve(a || "响应为空");
  }
  if (typeof e == "object" && e !== null) {
    if (Array.isArray(e))
      return e.length || Ve("图片数组为空"), On(e[0], t, n + 1);
    const a = e;
    (a.error || a.errors || a.message && !a.image && !a.data && !a.images && !a.base64 && !a.b64_json && !a.url) && Ve(JSON.stringify(a));
    for (const o of ["b64_json", "base64", "image", "url", "data", "images"])
      if (a[o] !== void 0) return On(a[o], t, n + 1);
    Ve(JSON.stringify(a));
  }
  Ve("无法识别生图响应");
}
function Nc(e) {
  const t = new URL(e.endpoint);
  if (!["https:", "http:"].includes(t.protocol)) throw new je({ code: "CONFIG_ERROR", userMessage: "NAI 地址必须为 HTTP(S) URL" });
  const n = t.pathname.replace(/\/+$/, "");
  return e.autoAppendPath && !n.endsWith("/ai/generate-image") && (t.pathname = n + "/ai/generate-image"), t.toString();
}
function Ym(e) {
  return Number.isFinite(e) ? Math.trunc(Math.abs(e)) >>> 0 : 0;
}
function Oc() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0];
}
function Xm(e) {
  const t = e.profile.naiParams;
  if (e.connection.type !== "nai" || !t || !Ss.includes(t.model)) throw new je({ code: "CONFIG_ERROR", userMessage: "仅支持清单中的 NAI V4.5 / V5 模型" });
  const n = t.model.startsWith("nai-diffusion-5-"), i = t.model === "nai-diffusion-5-full-medium", a = (t.useCharCaptions ? e.prompt.charCaptions ?? [] : []).slice(0, n ? 22 : 6), o = i ? Cs : e.prompt.negative, r = Ym(e.seed), s = [{ x: 0.5, y: 0.5 }];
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
    v4_prompt: { caption: { base_caption: e.prompt.positive, char_captions: a.map((d) => ({ char_caption: d.positive, centers: s })) }, use_coords: !1, use_order: !0 },
    v4_negative_prompt: { caption: { base_caption: o, char_captions: a.map((d) => ({ char_caption: i ? "" : d.negative, centers: s })) }, legacy_uc: !1 }
  } };
}
function Yi(e, t = 12e4) {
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
function Qm(e) {
  const t = e.trim();
  if (!t || !t.startsWith("{")) return "";
  try {
    const n = JSON.parse(t), i = n.detail && typeof n.detail == "object" ? n.detail : void 0, a = n.error && typeof n.error == "object" ? n.error : void 0, o = (i == null ? void 0 : i.message) ?? n.message ?? (a == null ? void 0 : a.message) ?? (typeof n.detail == "string" ? n.detail : void 0);
    return typeof o == "string" && o.trim() ? o.trim().slice(0, 180) : "";
  } catch {
    return "";
  }
}
async function Rt(e, t) {
  var i, a, o;
  (i = t.signal) == null || i.throwIfAborted();
  let n;
  try {
    n = await fetch(e, t);
  } catch (r) {
    throw (a = t.signal) != null && a.aborted ? r : new je({ code: "CORS", userMessage: "连接失败：请检查地址、网络与 CORS；直连服务需启用 CORS 或使用反向代理 / ST 代理", rawDetail: String(r), cause: r });
  }
  if ((o = t.signal) == null || o.throwIfAborted(), !n.ok) {
    const r = await n.text(), s = n.headers.get("Retry-After"), d = s === null ? void 0 : /^\d+(?:\.\d+)?$/.test(s) ? Number(s) : Math.max(0, Math.ceil((Date.parse(s) - Date.now()) / 1e3)), f = Qm(r);
    throw new je({
      code: n.status === 429 ? "RATE_LIMIT" : [401, 403].includes(n.status) ? "AUTH" : "HTTP_ERROR",
      httpStatus: n.status,
      retryAfterSec: Number.isFinite(d) ? d : void 0,
      userMessage: n.status === 429 ? `请求过于频繁${d !== void 0 ? `，请等待 ${d} 秒后手动重试` : "，请稍后手动重试"}` : [401, 403].includes(n.status) ? "鉴权失败，请检查 API Key 与访问权限" : `服务返回 HTTP ${n.status}${f ? `：${f}` : ""}`,
      rawDetail: r
    });
  }
  return n;
}
function Xi(e, t) {
  return t.signal.aborted ? new je({ code: t.isTimedOut() ? "TIMEOUT" : "CANCELLED", userMessage: t.isTimedOut() ? "请求超时，未自动重试" : "任务已取消", cause: e }) : e instanceof je ? e : new je({ code: "INVALID_RESPONSE", userMessage: "服务响应处理失败", rawDetail: String(e), cause: e });
}
async function Zm(e) {
  var a;
  const t = Xm(e), n = Nc(e.connection), i = Yi(e.signal, e.connection.timeoutMs);
  try {
    (a = e.onPayloadReady) == null || a.call(e, t, n);
    const o = await Rt(n, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.secret}` }, body: JSON.stringify(t), signal: i.signal }), r = await On(await o.arrayBuffer(), { signal: i.signal, fetcher: Rt });
    return i.signal.throwIfAborted(), { ...r, responseFormat: r.format, seed: t.parameters.seed, ...e.dimensions, payloadSent: t, endpoint: n };
  } catch (o) {
    throw Xi(o, i);
  } finally {
    i.dispose();
  }
}
function $t(e) {
  if (typeof e != "string" || !e || e !== e.trim() || e.startsWith("//") || /[\\?#\x00-\x1f]/.test(e) || /^(?:data:|blob:|https?:)/i.test(e)) return !1;
  let t;
  try {
    t = decodeURIComponent(e);
  } catch {
    return !1;
  }
  return t.split("/").some((n) => n === ".." || n === ".") || /[\\?#\x00-\x1f]/.test(t) ? !1 : /^\/?(?:user\/)?images\/.+\.(?:png|jpe?g|webp)$/i.test(t);
}
function eg(e) {
  const t = [];
  for (let n = 0; n < e.length; n += 32768) t.push(String.fromCharCode(...e.subarray(n, n + 32768)));
  return btoa(t.join(""));
}
async function As(e, t = {}) {
  var o, r;
  if ((o = t.signal) == null || o.throwIfAborted(), !e.bytes.length) throw new Error("不能上传空图片");
  const i = await (await Rt("/api/images/upload", {
    method: "POST",
    headers: { ...t.headers ?? _s(), "Content-Type": "application/json" },
    signal: t.signal,
    body: JSON.stringify({ image: eg(e.bytes), format: e.extension, filename: t.filename ?? `inkframe-${crypto.randomUUID()}.${e.extension}`, ch_name: t.characterName ?? "Inkframe" })
  })).json();
  (r = t.signal) == null || r.throwIfAborted();
  const a = i && typeof i == "object" && "path" in i ? i.path : void 0;
  if (typeof a != "string" || !$t(a)) throw new je({ code: "INVALID_RESPONSE", userMessage: "图片上传成功响应中缺少有效服务端路径", rawDetail: JSON.stringify(i) });
  return a;
}
function kn(e) {
  return String(e.swipe_id ?? 0);
}
function zc(e, t = !1) {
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
function vn(e, t = kn(e), n = !1) {
  const i = zc(e, n);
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
function Rl(e, t) {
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
function tg(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return !1;
  const t = e;
  return t.version === 1 && !!t.bySwipe && typeof t.bySwipe == "object" && !Array.isArray(t.bySwipe);
}
function ng(e, t) {
  var o;
  if (!Number.isSafeInteger(t) || t < 0) return !1;
  const n = /* @__PURE__ */ new Set();
  let i = !1;
  const a = zc(e);
  if (a && (n.add(a), i = Rl(a, t) || i), Array.isArray(e.swipe_info))
    for (const r of e.swipe_info) {
      const s = (o = r == null ? void 0 : r.extra) == null ? void 0 : o.inkframe;
      tg(s) && !n.has(s) && (n.add(s), i = Rl(s, t) || i);
    }
  return i;
}
function Rc(e, t, n = kn(e)) {
  const i = vn(e, n, !0);
  if (i.annotations.some((a) => a.id === t.id)) throw new Error("标注 id 已存在");
  for (const a of t.candidates) if (!$t(a.path)) throw new Error("候选图片必须使用酒馆服务端相对路径");
  i.annotations.push(t);
}
function ig(e, t, n = kn(e)) {
  const i = vn(e, n);
  if (!i) return !1;
  const a = i.annotations.findIndex((o) => o.id === t);
  return a < 0 ? !1 : (i.annotations.splice(a, 1), !0);
}
function ag(e, t) {
  if (!$t(t.path)) throw new Error("候选图片必须先保存到酒馆服务端，禁止 Base64");
  e.candidates.some((n) => n.id === t.id) || (e.candidates.push(t), !e.selectedCandidateId && !e.manuallyHidden && (e.selectedCandidateId = t.id));
}
function og(e, t) {
  if (t !== null && !e.candidates.some((n) => n.id === t)) throw new Error("候选图片不存在");
  e.selectedCandidateId = t, e.manuallyHidden = t === null;
}
async function rg(e = Wt()) {
  if (e.saveChatConditional) await e.saveChatConditional();
  else if (e.saveChat) await e.saveChat();
  else throw new Error("酒馆未提供聊天保存接口");
}
const Lc = "inkframe_secrets_v1", Ii = "(?:(?:[a-z0-9]+[_-])*(?:(?:api|subscription|private|secret|access|auth)[_-]?key|auth[_-]?token|access[_-]?token|refresh[_-]?token|auth[_-]?value|proxy[_-]?password|password|secrets?)|authorization|token|cookie|set[_-]?cookie)", sg = new RegExp(`^${Ii}$`, "i"), lg = new RegExp(`(?:^|[^A-Za-z0-9_-])${Ii}["']?\\s*:`, "i"), dg = new RegExp(`(["'])(${Ii})\\1(\\s*:\\s*)(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|[^,\\s}\\]]+)`, "gi"), cg = new RegExp(`(\\\\"${Ii}\\\\"\\s*:\\s*\\\\")[\\s\\S]*?(?=\\\\")`, "gi"), ug = new RegExp(`((?:^|[^A-Za-z0-9_-])${Ii}\\s*:[ \\t]*)([^\\r\\n<>]+)`, "gi"), fg = new RegExp(`([?&](?:${Ii}|key)=)[^&#\\s"'<>]*`, "gi"), pg = new RegExp(`https?:\\/\\/[^/@\\s]+@|[?&](?:${Ii}|key)=`, "i"), mg = /\bBearer\s+[^\s"'<>;,}]+|\b(?:sk|pst)-[A-Za-z0-9_.-]+/i;
function La() {
  const e = localStorage.getItem(Lc);
  if (e === null) return {};
  const t = JSON.parse(e);
  if (!t || typeof t != "object" || Array.isArray(t) || Object.values(t).some((n) => typeof n != "string")) throw new Error("本地密钥库格式无效");
  return t;
}
function Bi(e) {
  return La()[e] ?? "";
}
function Dc(e, t) {
  const n = La();
  t.trim() ? Object.defineProperty(n, e, { value: t.trim(), enumerable: !0, configurable: !0, writable: !0 }) : delete n[e], localStorage.setItem(Lc, JSON.stringify(n));
}
function Uc(e) {
  Dc(e, "");
}
function Vc(e) {
  return sg.test(e);
}
function ut(e) {
  const t = e.replace(/\\u([a-f0-9]{4})/gi, (n, i) => String.fromCharCode(parseInt(i, 16))).replace(/\\(["'])/g, "$1");
  return lg.test(t) || pg.test(t) || mg.test(t);
}
function Es(e) {
  const t = Object.values(La()).filter(Boolean).sort((o, r) => r.length - o.length), n = /* @__PURE__ */ new WeakSet(), i = (o) => {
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
    return o.replace(cg, "$1***").replace(dg, (r, s, d, f) => `${s}${d}${s}${f}"***"`).replace(ug, "$1***").replace(/\bBearer\s+[^\s"'<>;,}]+/gi, "Bearer ***").replace(/\b(?:sk|pst)-[A-Za-z0-9_.-]+/g, "***").replace(/(https?:\/\/)[^/@\s]+@/gi, "$1***@").replace(fg, "$1***");
  }, a = (o) => {
    if (typeof o == "string") return i(o);
    if (!o || typeof o != "object") return o;
    if (n.has(o)) return "[Circular]";
    n.add(o);
    const r = Array.isArray(o) ? o.map(a) : Object.fromEntries(Object.entries(o).map(([s, d]) => [s, Vc(s) ? "***" : a(d)]));
    return n.delete(o), r;
  };
  return a(e);
}
function nn(e) {
  if (typeof e == "string" && ut(e)) throw new Error("配置含密钥字段或敏感请求头；请在本机密钥栏单独填写");
  if (!(!e || typeof e != "object"))
    for (const [t, n] of Object.entries(e)) {
      if (Vc(t)) throw new Error("导入配置含密钥字段；请在本机密钥栏单独填写");
      nn(n);
    }
}
const yt = (e) => e !== null && typeof e == "object" && !Array.isArray(e);
function Ht(e) {
  throw new je({ code: "INVALID_RESPONSE", userMessage: "生图服务未返回有效图片，请查看错误原文", rawDetail: e });
}
function jc(e) {
  let t;
  try {
    t = new URL(e.endpoint);
  } catch {
    throw new je({ code: "CONFIG_ERROR", userMessage: "OpenAI 生图地址必须为 HTTP(S) URL" });
  }
  if (!["http:", "https:"].includes(t.protocol)) throw new je({ code: "CONFIG_ERROR", userMessage: "OpenAI 生图地址必须为 HTTP(S) URL" });
  return t;
}
function Rr(e, t) {
  const n = jc(e);
  if (!e.autoAppendPath) return e.endpoint;
  const i = n.pathname.replace(/\/+$/, "");
  return n.pathname = i, /\/(?:images\/generations|chat\/completions)$/.test(i) || (n.pathname = `${i || "/v1"}${t === "chat" ? "/chat/completions" : "/images/generations"}`), n.toString();
}
function gg(e) {
  const t = jc(e), n = t.pathname.replace(/\/+$/, "").replace(/\/(?:images\/generations|chat\/completions|models)$/, "");
  return t.pathname = `${n || "/v1"}/models`, t.toString();
}
function hg(e) {
  const t = e.width / e.height;
  if (!(t > 0) || !Number.isFinite(t)) throw new je({ code: "CONFIG_ERROR", userMessage: "图片尺寸无效" });
  return ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"].reduce((i, a) => {
    const o = (r) => {
      const [s, d] = r.split(":").map(Number);
      return Math.abs(Math.log(t / (s / d)));
    };
    return o(a) < o(i) ? a : i;
  });
}
function Ts(e) {
  if (!(e != null && e.trim())) return {};
  let t;
  try {
    t = JSON.parse(e);
  } catch {
    throw new je({ code: "CONFIG_ERROR", userMessage: "extraBodyJson 必须为合法 JSON 对象" });
  }
  if (!yt(t)) throw new je({ code: "CONFIG_ERROR", userMessage: "extraBodyJson 必须为合法 JSON 对象" });
  return nn(t), t;
}
function kg(e) {
  const t = e.profile.openaiParams;
  if (e.connection.type !== "openai" || !(t != null && t.model.trim()) || !["images", "chat"].includes(t.apiMode) || !["size", "aspect_ratio", "none"].includes(t.sizeParam))
    throw new je({ code: "CONFIG_ERROR", userMessage: "请配置有效的 OpenAI 生图模型和调用模式" });
  const n = Ts(t.extraBodyJson), i = `${e.dimensions.width}x${e.dimensions.height}`, a = [e.prompt.positive, e.prompt.nl].filter(Boolean).join(`

`).trim();
  if (!a) throw new je({ code: "CONFIG_ERROR", userMessage: "提示词不能为空" });
  const o = t.apiMode === "chat" ? { model: t.model, messages: [{ role: "user", content: a }], stream: !!t.stream } : { model: t.model, prompt: a, n: 1 };
  if (t.sizeParam === "size" && (o.size = i), t.sizeParam === "aspect_ratio") {
    const r = hg(e.dimensions);
    t.apiMode === "chat" ? o.image_config = { aspect_ratio: r } : o.aspect_ratio = r;
  }
  return t.apiMode === "images" && t.responseFormat && t.responseFormat !== "auto" && (o.response_format = t.responseFormat), t.quality && (yt(o.image_config) ? o.image_config.image_size = t.quality : o.quality = t.quality), { ...o, ...n, ...yt(o.image_config) && yt(n.image_config) ? { image_config: { ...o.image_config, ...n.image_config } } : {} };
}
function vg(e) {
  const t = e.bytes, n = new DataView(t.buffer, t.byteOffset, t.byteLength), i = (a, o) => a > 0 && o > 0 ? { width: a, height: o } : void 0;
  if (e.mimeType === "image/png" && t.length >= 24) return i(n.getUint32(16), n.getUint32(20));
  if (e.mimeType === "image/jpeg") {
    let a = 2;
    for (; a + 4 <= t.length && t[a++] === 255; ) {
      for (; t[a] === 255; ) a++;
      const o = t[a++];
      if (o === void 0 || o === 217 || o === 218) break;
      if (o === 1 || o >= 208 && o <= 215) continue;
      if (a + 2 > t.length) break;
      const r = n.getUint16(a);
      if (r < 2 || a + r > t.length) break;
      if (o >= 192 && o <= 207 && ![196, 200, 204].includes(o) && r >= 8) return i(n.getUint16(a + 5), n.getUint16(a + 3));
      a += r;
    }
  }
  if (e.mimeType === "image/webp") {
    const a = (o) => String.fromCharCode(...t.subarray(o, o + 4));
    for (let o = 12; o + 8 <= t.length; ) {
      const r = n.getUint32(o + 4, !0), s = o + 8;
      if (s + r > t.length) break;
      if (a(o) === "VP8X" && r >= 10) {
        const d = (f) => t[f] | t[f + 1] << 8 | t[f + 2] << 16;
        return i(1 + d(s + 4), 1 + d(s + 7));
      }
      if (a(o) === "VP8 " && r >= 10) return i(n.getUint16(s + 6, !0) & 16383, n.getUint16(s + 8, !0) & 16383);
      if (a(o) === "VP8L" && r >= 5) {
        const d = n.getUint32(s + 1, !0);
        return i((d & 16383) + 1, (d >>> 14 & 16383) + 1);
      }
      o = s + r + r % 2;
    }
  }
}
function bg(e) {
  const t = /!\[[^\]]*\]\(\s*(<?(?:data:image\/[^\s)]+|https?:\/\/[^\s)]+)>?)(?:\s+["'][^"']*["'])?\s*\)/i.exec(e);
  if (t) return t[1].replace(/^<|>$/g, "");
  const n = /data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/\s]+={0,2}/i.exec(e);
  if (n) return n[0].trim();
  const i = e.trim();
  return /^(?:data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/=\s]+|https?:\/\/[^\s<>]+)$/i.test(i) ? i : void 0;
}
function so(e, t = 0) {
  if (t > 16 && Ht("聊天图片响应嵌套层数过多"), typeof e == "string") return bg(e);
  if (Array.isArray(e))
    for (const n of e) {
      const i = so(n, t + 1);
      if (i) return i;
    }
  else if (yt(e)) {
    e.error && Ht(JSON.stringify(e.error));
    for (const n of ["images", "image_url", "inline_data", "inlineData", "source"]) {
      const i = e[n];
      if (yt(i) && typeof i.data == "string") return i.data;
      const a = so(i, t + 1);
      if (a) return a;
    }
    if (typeof e.b64_json == "string") return e.b64_json;
    for (const n of ["url", "content", "text", "message", "choices", "candidates", "parts"]) {
      const i = so(e[n], t + 1);
      if (i) return i;
    }
  }
}
function Lr(e, t, n = "") {
  if (typeof t == "string") return ["type", "role", "mime_type", "mimeType"].includes(n) ? t : (typeof e == "string" ? e : "") + t;
  if (Array.isArray(t)) {
    const i = Array.isArray(e) ? [...e] : [];
    return t.forEach((a, o) => {
      let r = yt(a) && typeof a.index == "number" ? a.index : o;
      (!Number.isSafeInteger(r) || r < 0 || r > 1e4) && Ht("SSE 图片索引无效");
      const s = i[r];
      yt(a) && yt(s) && a.type && s.type && a.type !== s.type && (r = i.length), i[r] = Lr(i[r], a);
    }), i;
  }
  if (yt(t)) {
    const i = yt(e) ? { ...e } : {};
    for (const [a, o] of Object.entries(t)) i[a] = Lr(i[a], o, a);
    return i;
  }
  return t ?? e;
}
async function yg(e, t) {
  e.body || Ht("SSE 响应为空");
  const n = e.body.getReader(), i = new TextDecoder();
  let a = "", o = {}, r = !1, s = !1;
  const d = () => {
    n.cancel();
  };
  t.addEventListener("abort", d, { once: !0 });
  const f = (c) => {
    const u = c.split(/\r?\n/).filter((k) => k.startsWith("data:")).map((k) => k.slice(5).trimStart()).join(`
`).trim();
    if (!u) return;
    if (u === "[DONE]") {
      r = !0;
      return;
    }
    let m;
    try {
      m = JSON.parse(u);
    } catch {
      Ht(`SSE JSON 无效：${u}`);
    }
    yt(m) || Ht(u), m.error && Ht(u), Array.isArray(m.choices) || Ht(u);
    for (const k of m.choices)
      !yt(k) || k.index !== void 0 && k.index !== 0 || (k.message !== void 0 && (o = k.message), k.delta !== void 0 && (o = Lr(o, k.delta)), s || (s = !!k.finish_reason));
  };
  try {
    for (t.throwIfAborted(); !r; ) {
      const c = await n.read();
      t.throwIfAborted(), a += i.decode(c.value, { stream: !c.done });
      let u;
      for (; (u = /\r?\n\r?\n/.exec(a)) && (f(a.slice(0, u.index)), a = a.slice(u.index + u[0].length), !r); )
        ;
      if (c.done) {
        a.trim() && !r && f(a);
        break;
      }
    }
    return !r && !s && Ht("SSE 图片响应意外中断"), o;
  } finally {
    t.removeEventListener("abort", d), await n.cancel(), n.releaseLock();
  }
}
const Hc = (e) => e.trim() ? { Authorization: `Bearer ${e}` } : {};
async function xg(e) {
  var o, r;
  const t = kg(e), n = e.profile.openaiParams, i = Rr(e.connection, n.apiMode), a = Yi(e.signal, e.connection.timeoutMs);
  try {
    (o = e.onPayloadReady) == null || o.call(e, t, i);
    const s = await Rt(i, { method: "POST", headers: { "Content-Type": "application/json", ...Hc(e.secret) }, body: JSON.stringify(t), signal: a.signal });
    let d;
    if (n.apiMode === "chat") {
      const c = ((r = s.headers.get("content-type")) == null ? void 0 : r.toLowerCase()) ?? "", u = c.includes("text/event-stream") || n.stream && !c.includes("application/json") ? await yg(s, a.signal) : await s.json();
      d = so(u), d || Ht(JSON.stringify(u));
    } else d = await s.arrayBuffer();
    const f = await On(d, { signal: a.signal, fetcher: Rt });
    return a.signal.throwIfAborted(), { ...f, ...vg(f) ?? e.dimensions, responseFormat: f.format, ...typeof t.seed == "number" && Number.isFinite(t.seed) ? { seed: t.seed } : {}, payloadSent: t, endpoint: i };
  } catch (s) {
    throw Xi(s, a);
  } finally {
    a.dispose();
  }
}
async function Fc(e, t, n) {
  const i = Yi(n, e.timeoutMs);
  try {
    const o = await (await Rt(gg(e), { headers: Hc(t), signal: i.signal })).json(), r = Array.isArray(o) ? o : yt(o) && !o.error ? o.data ?? o.models : void 0;
    Array.isArray(r) || Ht(JSON.stringify(o));
    const s = r.map((d) => typeof d == "string" ? d : yt(d) && typeof d.id == "string" ? d.id : void 0);
    return s.some((d) => !(d != null && d.trim())) && Ht(JSON.stringify(o)), i.signal.throwIfAborted(), [...new Set(s)];
  } catch (a) {
    throw Xi(a, i);
  } finally {
    i.dispose();
  }
}
function Ms(e) {
  return e.length > 0 && /^[^\s<>/"'=]+$/.test(e);
}
const ha = [
  ...["think", "thinking", "thought", "UpdateVariable", "update_variable", "status", "lk_status"].map((e, t) => ({
    id: `builtin-drop-${e}`,
    name: `移除 <${e}>`,
    enabled: !0,
    builtin: !0,
    mode: "tag_name",
    tagName: e,
    action: "drop_block",
    order: (t + 1) * 10
  })),
  { id: "builtin-unwrap-content", name: "保留 <content> 正文", enabled: !0, builtin: !0, mode: "tag_name", tagName: "content", action: "unwrap_keep", order: 80 },
  { id: "builtin-drop-status-placeholder", name: "移除状态占位符", enabled: !0, builtin: !0, mode: "custom_regex", pattern: "<StatusPlaceHolderImpl\\s*/?>", flags: "gi", action: "drop_block", order: 90 }
], Ka = (e, t = "drop_block") => ({
  id: `builtin-${t === "unwrap_keep" ? "unwrap" : "drop"}-${e}`,
  name: `${t === "unwrap_keep" ? "保留" : "移除"} <${e}>`,
  enabled: !0,
  builtin: !0,
  mode: "tag_name",
  tagName: e,
  action: t,
  order: 0
}), Ga = (e, t, n) => ({
  id: e,
  name: t,
  builtin: !0,
  stripInvisibleChars: !0,
  rules: n.map((i, a) => ({ ...i, order: (a + 1) * 10 }))
}), wg = [
  Ga("preset-standard", "默认标准（酒馆通用）", ha),
  Ga("preset-deep-cot", "深度思维链与旁白净化", [...ha, ...["reasoning", "cot", "analysis", "ooc", "summary", "details"].map((e) => Ka(e))]),
  Ga("preset-structured-prose", "结构化前端卡（纯正文提取）", [
    ...ha,
    ...["story", "text"].map((e) => Ka(e, "unwrap_keep")),
    ...["statusbar", "state", "memory", "options", "choices"].map((e) => Ka(e))
  ]),
  Ga("preset-minimal", "极简模式（仅去思维链）", ["think", "thinking", "thought"].map((e) => Ka(e)))
];
function _g(e) {
  return { stripInvisibleChars: e.stripInvisibleChars, rules: e.rules.map((t, n) => ({ ...t, order: (n + 1) * 10 })) };
}
function Sg() {
  return { enabled: !0, stripInvisibleChars: !0, rules: ha.map((e) => ({ ...e })), presets: [] };
}
function Bc(e) {
  var r, s;
  if (!e || e.length > 1024 || /\\[1-9]|\\k</.test(e)) return !1;
  const t = e.replace(/\\./g, "x").replace(/\[(?:\\.|[^\]\\])*\]/g, "x"), n = [{ quantified: !1, alternative: !1 }];
  let i, a = !1;
  const o = t.match(/\(\?(?:[:=!]|<[=!])|\(\?<[^>]+>|[()]|[+*?]\??|\{\d+(?:,\d*)?\}\??|./g) ?? [];
  for (const d of o)
    if (d.startsWith("("))
      n.push({ quantified: !1, alternative: !1 }), i = void 0, a = !1;
    else if (d === ")")
      i = n.length > 1 ? n.pop() : void 0, i && ((r = n.at(-1)).quantified || (r.quantified = i.quantified), (s = n.at(-1)).alternative || (s.alternative = i.alternative)), a = !1;
    else if (/^[+*?{]/.test(d)) {
      if (a || i != null && i.quantified || i != null && i.alternative || d.startsWith("{") && Math.max(...(d.match(/\d+/g) ?? []).map(Number)) > 1e3) return !1;
      n.at(-1).quantified = !0, a = !0, i = void 0;
    } else
      d === "|" && (n.at(-1).alternative = !0), i = void 0, a = !1;
  return !/([a-zA-Z0-9])[+*]\??\1[+*]/.test(t);
}
function Cg(e, t, n) {
  return e.replace(/\$([$&`']|\d{1,2}|<[^>]+>)/g, (i, a) => {
    if (a === "$") return "$";
    if (a === "&") return t[0];
    if (a === "`") return n.slice(0, t.index);
    if (a === "'") return n.slice(t.index + t[0].length);
    if (a.startsWith("<")) return t.groups ? t.groups[a.slice(1, -1)] ?? "" : i;
    const o = Number(a);
    if (o > 0 && o < t.length) return t[o] ?? "";
    const r = Number(a[0]);
    return a.length === 2 && r > 0 && r < t.length ? (t[r] ?? "") + a[1] : i;
  });
}
const qa = (e) => ({ text: e.map((t) => t.text).join(""), offsets: e.flatMap((t) => t.offsets) }), Ti = (e, t, n = e.text.length) => ({ text: e.text.slice(t, n), offsets: e.offsets.slice(t, n) }), Ig = (e) => ({ text: e, offsets: Array(e.length).fill(-1) });
function Jc(e, t = {}) {
  let n = { text: e, offsets: Array.from({ length: e.length }, (s, d) => d) };
  const i = { raw: e, cleanedText: e, sourceOffsets: n.offsets, removedSegments: [], appliedRuleIds: [], warnings: [] }, a = [];
  if (t.enabled === !1) return { result: i, droppedRanges: a };
  if (t.stripInvisibleChars !== !1) {
    const s = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\u2800]/;
    n = { text: e.replace(new RegExp(s, "g"), ""), offsets: n.offsets.filter((d) => !s.test(e[d])) };
  }
  for (const s of [...t.rules ?? ha].filter((d) => d.enabled).sort((d, f) => d.order - f.order)) {
    let d = !1;
    const f = (c, u, m) => {
      if (d = !0, i.removedSegments.push({ ruleId: s.id, ruleName: s.name, action: s.action, raw: c, content: u.text }), s.action === "drop_block" && m) {
        const k = m.filter((T) => T >= 0);
        k.length && a.push({ start: k[0], end: k.at(-1) + 1 });
      }
      return s.action === "unwrap_keep" ? u : { text: "", offsets: [] };
    };
    if (s.mode === "custom_regex") {
      const c = s.pattern ?? "";
      if (n.text.length > 262144 || !Bc(c)) {
        i.warnings.push(`${s.name}: 正则超出安全执行范围`);
        continue;
      }
      let u;
      try {
        u = new RegExp(c, (s.flags ?? "gis").includes("d") ? s.flags : (s.flags ?? "gis") + "d");
      } catch (R) {
        i.warnings.push(`${s.name}: ${String(R)}`);
        continue;
      }
      const m = n, k = [];
      let T = 0, S = 0, C;
      for (; C = u.exec(m.text); ) {
        if (++S > 1e4) {
          i.warnings.push(`${s.name}: 已达到 10000 次匹配上限`);
          break;
        }
        const [R, $] = C.indices[1] ?? C.indices[0], U = f(C[0], Ti(m, R, $), m.offsets.slice(C.index, C.index + C[0].length));
        if (k.push(Ti(m, T, C.index), s.replaceWith === void 0 ? U : Ig(Cg(s.replaceWith, C, m.text))), T = C.index + C[0].length, !u.global && !u.sticky) break;
        C[0].length || (u.lastIndex += u.unicode && (m.text.codePointAt(u.lastIndex) ?? 0) > 65535 ? 2 : 1);
      }
      k.push(Ti(m, T)), n = qa(k);
    } else if (s.tagName) {
      const c = s.tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), u = new RegExp(`<\\s*(/?)\\s*${c}(?=[\\s/>]|$)(?:"[^"]*"|'[^']*'|[^'">])*(?:>|$)`, "gi"), m = n, k = [], T = [], S = () => {
        var R;
        return ((R = T.at(-1)) == null ? void 0 : R.parts) ?? k;
      };
      let C = 0;
      for (const R of m.text.matchAll(u))
        if (S().push(Ti(m, C, R.index)), C = R.index + R[0].length, R[1]) {
          const $ = T.pop();
          $ ? S().push(f(m.text.slice($.start, C), qa($.parts), m.offsets.slice($.start, C))) : f(R[0], { text: "", offsets: [] }, m.offsets.slice(R.index, C));
        } else /\/\s*>$/.test(R[0]) ? S().push(f(R[0], { text: "", offsets: [] }, m.offsets.slice(R.index, C))) : T.push({ start: R.index, parts: [] });
      for (S().push(Ti(m, C)); T.length; ) {
        const R = T.pop();
        S().push(f(m.text.slice(R.start), qa(R.parts), m.offsets.slice(R.start)));
      }
      n = qa(k);
    }
    d && i.appliedRuleIds.push(s.id);
  }
  const o = n.text.length - n.text.trimStart().length, r = n.text.trimEnd().length;
  return n = Ti(n, o, Math.max(o, r)), i.cleanedText = n.text, i.sourceOffsets = n.offsets, { result: i, droppedRanges: a };
}
function Wc(e, t = {}) {
  return Jc(e, t).result;
}
function $g(e, t, n, i = []) {
  if (!n) return;
  const { result: { cleanedText: a, sourceOffsets: o }, droppedRanges: r } = Jc(e, t);
  for (let s = a.indexOf(n); s >= 0; s = a.indexOf(n, s + 1)) {
    const d = o.slice(s, s + n.length);
    if (!d.length || d.includes(-1)) continue;
    const f = { start: d[0], end: d.at(-1) + 1 };
    if (!r.some((c) => c.start >= f.start && c.end <= f.end) && !i.some((c) => f.start < c.end && f.end > c.start))
      return f;
  }
}
const Ya = "阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。同次输出顺带拆解原句的加权 semanticUnits（含同义 aliases 与否定 negated），供本地语义锚定使用。", Pg = [
  { id: "nai-columns", name: "NAI V4.5/V5 分栏预设", builtin: !0, targetHint: "nai", systemRules: "为 NovelAI V4.5/V5 编写英文 Danbooru 标签。basePrompt 只写公共场景、构图与光线。每个角色单独放入 characters，使用 characterRef 引用名录角色；dynamicOverride 写本次服装、表情和动作，非空时会完全替换默认动态。不得猜测画幅。V4.5 最多 6 个角色，V5 最多 22 个角色。", extraRules: "", contextTemplate: Ya },
  { id: "anima-hybrid", name: "ComfyUI Anima 混合预设", builtin: !0, targetHint: "anima", systemRules: "为 Anima 生成英文标签 basePrompt 与补充镜头关系的英文自然语言 nlPrompt。角色放入 characters，使用 characterRef；dynamicOverride 描述本次动态并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: Ya },
  { id: "moss-natural", name: "ComfyUI Moss 自然语言预设", builtin: !0, targetHint: "moss", systemRules: "为 Moss 编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: Ya },
  { id: "openai-natural", name: "OpenAI 自然语言预设", builtin: !0, targetHint: "openai", systemRules: "编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，不重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: Ya }
], Ag = [
  { id: "default-style", name: "默认画风", builtin: !0, positivePrefix: "very aesthetic, masterpiece", positiveSuffix: "no text", negativePrompt: Cs }
], Eg = [
  { id: "llm-default", name: "独立提示词 API", mode: "custom", baseUrl: "", model: "", stream: !0, temperature: 0.7, maxTokens: 2048, timeoutMs: 12e4 }
], Tg = [
  { id: "nai-official", type: "nai", name: "NovelAI 官方", endpoint: "https://image.novelai.net", autoAppendPath: !0, timeoutMs: 12e4 },
  { id: "comfy-default", type: "comfyui", name: "ComfyUI", channel: "st_proxy", endpoint: "http://127.0.0.1:8188", timeoutMs: 12e4 },
  { id: "openai-default", type: "openai", name: "OpenAI 兼容生图", endpoint: "https://api.openai.com/v1", autoAppendPath: !0, timeoutMs: 12e4 }
], Kc = [
  { id: "nai-5", name: "NAI V5", backendType: "nai", connectionId: "nai-official", promptMode: "tags", llmPresetId: "nai-columns", defaultStylePresetId: "default-style", defaultSize: "portrait", naiParams: { model: "nai-diffusion-5-full", steps: 23, scale: 5, cfgRescale: 0, sampler: "k_euler_ancestral", noiseSchedule: "karras", useCharCaptions: !0 } },
  { id: "comfy-anima", name: "ComfyUI Anima", backendType: "comfyui", connectionId: "comfy-default", promptMode: "hybrid", llmPresetId: "anima-hybrid", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } },
  { id: "comfy-moss", name: "ComfyUI Moss", backendType: "comfyui", connectionId: "comfy-default", promptMode: "natural", llmPresetId: "moss-natural", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } }
];
Kc.push({ id: "openai-image", name: "OpenAI 兼容生图", backendType: "openai", connectionId: "openai-default", promptMode: "natural", llmPresetId: "openai-natural", defaultStylePresetId: "default-style", defaultSize: "square", openaiParams: { model: "gpt-image-1.5", apiMode: "images", sizeParam: "size", responseFormat: "auto" } });
function So() {
  return JSON.parse(JSON.stringify({ version: 1, textCleaning: Sg(), theme: "auto", showFloatingBall: !1, activeLlmConnectionId: "llm-default", activeProfileId: "nai-5", contextPreviousMessages: 1, autoSelectOnAssistantMessage: !1, autoSelectMaxSentences: 2, autoGenerateAfterPrompt: !1, imageHistoryLimit: 500, llmConnections: Eg, imageConnections: Tg, profiles: Kc, llmPresets: Pg, stylePresets: Ag, globalCharacters: [] }));
}
const Gc = {
  llm: "llm:",
  nai: "nai:",
  comfyui: "comfy:",
  openai: "openai:"
};
function gi(e) {
  return `${Gc.llm}${e}`;
}
function Xa(e) {
  return $i("nai", e);
}
function Qa(e) {
  return $i("comfyui", e);
}
function ra(e) {
  return $i("openai", e);
}
function $i(e, t) {
  return `${Gc[e]}${t}`;
}
function Ns(e) {
  var t, n, i;
  switch (e.backendType) {
    case "nai":
      return ((t = e.naiParams) == null ? void 0 : t.model) ?? "";
    case "comfyui":
      return ((n = e.comfyParams) == null ? void 0 : n.workflowJson) ?? "";
    case "openai":
      return ((i = e.openaiParams) == null ? void 0 : i.model) ?? "";
  }
}
function Jo(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error(`${t} 必须为对象`);
  return e;
}
function kt(e, t, n) {
  const i = Jo(e, n);
  return Object.fromEntries(t.filter((a) => i[a] !== void 0).map((a) => [a, i[a]]));
}
function Ge(e, t) {
  if (typeof e != "string") throw new Error(`${t} 必须为字符串`);
}
function ht(e, t) {
  if (typeof e != "boolean") throw new Error(`${t} 必须为布尔值`);
}
function ot(e, t, n) {
  if (!t.includes(e)) throw new Error(`${n} 取值无效`);
}
function Et(e, t, n, i, a = !1) {
  if (typeof e != "number" || !Number.isFinite(e) || e < t || e > n || a && !Number.isInteger(e)) throw new Error(`${i} 超出范围`);
}
function fn(e, t, n) {
  if (!Array.isArray(e)) throw new Error(`${t} 必须为数组`);
  const i = /* @__PURE__ */ new Set();
  return e.map((a) => {
    const o = n(a);
    if (Ge(o.id, `${t}.id`), Ge(o.name, `${t}.name`), !o.id || i.has(o.id)) throw new Error(`${t} 存在空或重复 id`);
    return i.add(o.id), o;
  });
}
function qc(e, t) {
  const n = e[t];
  if (n === void 0 || typeof n == "string" && !n.trim()) {
    delete e[t];
    return;
  }
  if (typeof n != "string" || !$t(n)) throw new Error(`${t} 必须为有效的服务端图片路径`);
}
function Os(e) {
  const t = kt(e, ["id", "name", "avatarImage", "aliases", "briefNote", "staticTraits", "defaultDynamic"], "角色卡");
  if (qc(t, "avatarImage"), nn(t.avatarImage), !Array.isArray(t.aliases) || t.aliases.some((n) => typeof n != "string")) throw new Error("角色 aliases 必须为字符串数组");
  if (t.briefNote !== void 0 && Ge(t.briefNote, "briefNote"), t.staticTraits = kt(t.staticTraits, ["tags", "natural"], "staticTraits"), Ge(t.staticTraits.tags, "staticTraits.tags"), Ge(t.staticTraits.natural, "staticTraits.natural"), t.defaultDynamic !== void 0) {
    t.defaultDynamic = kt(t.defaultDynamic, ["tags", "natural"], "defaultDynamic");
    for (const [n, i] of Object.entries(t.defaultDynamic)) Ge(i, `defaultDynamic.${n}`);
  }
  return t;
}
function Ll(e) {
  return fn(e, "正文清洗规则", (t) => {
    const n = kt(t, ["id", "name", "enabled", "builtin", "mode", "tagName", "pattern", "flags", "action", "replaceWith", "order"], "清洗规则");
    ht(n.enabled, "enabled"), n.builtin !== void 0 && ht(n.builtin, "builtin"), ot(n.mode, ["tag_name", "custom_regex"], "mode"), ot(n.action, ["drop_block", "unwrap_keep"], "action"), Et(n.order, -1e6, 1e6, "order");
    for (const i of ["tagName", "pattern", "flags", "replaceWith"]) n[i] !== void 0 && Ge(n[i], i);
    if (n.mode === "tag_name" && (typeof n.tagName != "string" || !Ms(n.tagName))) throw new Error("tagName 必须为有效标签名");
    if (n.mode === "custom_regex") {
      if (typeof n.pattern != "string" || !n.pattern) throw new Error("pattern 不得为空");
      try {
        new RegExp(n.pattern, n.flags);
      } catch {
        throw new Error("清洗正则或 flags 无效");
      }
    }
    return n;
  });
}
function Da(e) {
  const t = { ...So(), ...Jo(e, "配置") };
  ot(t.version, [1], "version"), ot(t.theme, ["auto", "dark", "light"], "theme");
  for (const i of ["showFloatingBall", "autoSelectOnAssistantMessage", "autoGenerateAfterPrompt"]) ht(t[i], i);
  for (const i of ["activeLlmConnectionId", "activeProfileId"]) Ge(t[i], i);
  Et(t.contextPreviousMessages, 0, 5, "前文楼数", !0), Et(t.autoSelectMaxSentences, 1, 5, "自动选句数量", !0), Et(t.imageHistoryLimit, 50, 5e3, "imageHistoryLimit", !0);
  const n = kt(t.textCleaning, ["enabled", "stripInvisibleChars", "rules", "presets"], "textCleaning");
  return n.enabled === void 0 && (n.enabled = !0), n.stripInvisibleChars === void 0 && (n.stripInvisibleChars = !0), ht(n.enabled, "textCleaning.enabled"), ht(n.stripInvisibleChars, "stripInvisibleChars"), n.rules = Ll(n.rules), n.presets = fn(n.presets === void 0 ? [] : n.presets, "正文清洗预设", (i) => {
    const a = kt(i, ["id", "name", "description", "builtin", "stripInvisibleChars", "rules"], "清洗预设");
    if (Ge(a.name, "预设名称"), !a.name.trim()) throw new Error("预设名称不得为空");
    return a.description !== void 0 && Ge(a.description, "description"), a.builtin !== void 0 && ht(a.builtin, "builtin"), ht(a.stripInvisibleChars, "stripInvisibleChars"), a.rules = Ll(a.rules), a;
  }), t.textCleaning = n, t.llmConnections = fn(t.llmConnections, "LLM 连接", (i) => {
    const a = kt(i, ["id", "name", "mode", "baseUrl", "model", "stream", "temperature", "maxTokens", "timeoutMs"], "LLM 连接");
    if (ot(a.mode, ["custom", "st_main"], "LLM mode"), Ge(a.baseUrl, "baseUrl"), Ge(a.model, "model"), ht(a.stream, "stream"), ut(a.baseUrl)) throw new Error("LLM 连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return Et(a.temperature, 0, 2, "temperature"), Et(a.maxTokens, 1, 1e6, "maxTokens", !0), Et(a.timeoutMs, 1, 36e5, "timeoutMs", !0), a;
  }), t.imageConnections = fn(t.imageConnections, "生图连接", (i) => {
    const a = kt(i, ["id", "name", "type", "endpoint", "autoAppendPath", "channel", "authHeaderName", "timeoutMs"], "生图连接");
    if (ot(a.type, ["nai", "comfyui", "openai"], "backend"), Ge(a.endpoint, "endpoint"), Et(a.timeoutMs, 1, 36e5, "timeoutMs", !0), ut(a.endpoint)) throw new Error("生图连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return a.type !== "comfyui" ? (ht(a.autoAppendPath, "autoAppendPath"), delete a.channel, delete a.authHeaderName) : (ot(a.channel, ["st_proxy", "direct"], "ComfyUI channel"), a.authHeaderName !== void 0 && Ge(a.authHeaderName, "authHeaderName"), delete a.autoAppendPath), a;
  }), t.profiles = fn(t.profiles, "模型方案", (i) => {
    const a = kt(i, ["id", "name", "backendType", "connectionId", "promptMode", "llmPresetId", "defaultStylePresetId", "defaultSize", "defaultCustomWidth", "defaultCustomHeight", "naiParams", "comfyParams", "openaiParams"], "方案");
    ot(a.backendType, ["nai", "comfyui", "openai"], "backendType"), ot(a.promptMode, ["tags", "hybrid", "natural"], "promptMode"), ot(a.defaultSize, ["portrait", "landscape", "square", "custom"], "defaultSize");
    for (const o of ["connectionId", "llmPresetId", "defaultStylePresetId"]) Ge(a[o], o);
    for (const o of ["defaultCustomWidth", "defaultCustomHeight"]) a[o] !== void 0 && Et(a[o], 64, 2048, o, !0);
    if (a.backendType === "nai") {
      const o = kt(a.naiParams, ["model", "steps", "scale", "cfgRescale", "sampler", "noiseSchedule", "useCharCaptions", "varietyBoost", "seed"], "NAI 参数");
      ot(o.model, Ss, "NAI 模型"), ot(o.sampler, ["k_euler", "k_euler_ancestral", "k_dpmpp_2s_ancestral", "k_dpmpp_2m", "k_dpmpp_2m_sde", "k_dpmpp_sde", "ddim"], "sampler"), ot(o.noiseSchedule, ["karras", "exponential", "polyexponential"], "noiseSchedule"), Et(o.steps, 1, 50, "steps", !0), Et(o.scale, 0, 100, "scale"), Et(o.cfgRescale, 0, 1, "cfgRescale"), ht(o.useCharCaptions, "useCharCaptions"), o.seed !== void 0 && Et(o.seed, 0, Number.MAX_SAFE_INTEGER - 1, "seed", !0), o.varietyBoost !== void 0 && ht(o.varietyBoost, "varietyBoost"), a.naiParams = o, delete a.comfyParams, delete a.openaiParams;
    } else if (a.backendType === "openai") {
      const o = kt(a.openaiParams, ["model", "apiMode", "sizeParam", "responseFormat", "quality", "stream", "extraBodyJson"], "OpenAI 生图参数");
      if (Ge(o.model, "OpenAI model"), !o.model.trim()) throw new Error("OpenAI model 不得为空");
      ot(o.apiMode, ["images", "chat"], "apiMode"), ot(o.sizeParam, ["size", "aspect_ratio", "none"], "sizeParam"), o.responseFormat !== void 0 && ot(o.responseFormat, ["auto", "b64_json", "url"], "responseFormat"), o.quality !== void 0 && Ge(o.quality, "quality"), o.stream !== void 0 && ht(o.stream, "stream"), o.extraBodyJson !== void 0 && (Ge(o.extraBodyJson, "extraBodyJson"), Ts(o.extraBodyJson)), a.openaiParams = o, delete a.naiParams, delete a.comfyParams;
    } else {
      a.comfyParams = kt(a.comfyParams, ["workflowJson"], "ComfyUI 参数");
      const o = a.comfyParams.workflowJson;
      Ge(o, "workflowJson"), nn(o), delete a.naiParams, delete a.openaiParams;
    }
    return a;
  }), t.llmPresets = fn(t.llmPresets, "LLM 预设", (i) => {
    const a = kt(i, ["id", "name", "note", "builtin", "targetHint", "systemRules", "extraRules", "contextTemplate"], "LLM 预设");
    a.note !== void 0 && (Ge(a.note, "note"), nn(a.note)), ot(a.targetHint, ["nai", "anima", "moss", "openai", "custom"], "targetHint");
    for (const o of ["systemRules", "extraRules", "contextTemplate"]) Ge(a[o], o);
    return a.builtin !== void 0 && ht(a.builtin, "builtin"), a;
  }), t.stylePresets = fn(t.stylePresets, "画风预设", (i) => {
    const a = kt(i, ["id", "name", "coverImage", "builtin", "positivePrefix", "positiveSuffix", "negativePrompt"], "画风预设");
    qc(a, "coverImage"), nn(a.coverImage);
    for (const o of ["positivePrefix", "positiveSuffix", "negativePrompt"]) Ge(a[o], o);
    return a.builtin !== void 0 && ht(a.builtin, "builtin"), a;
  }), t.globalCharacters = fn(t.globalCharacters, "角色卡", Os), kt(t, Object.keys(So()), "配置");
}
const z = /* @__PURE__ */ mt(So()), _i = /* @__PURE__ */ me(""), De = /* @__PURE__ */ mt({ version: 1, characters: [] });
function Mg(e = Ye()) {
  const t = Da((e == null ? void 0 : e.extensionSettings.inkframe) ?? So()), n = JSON.parse(JSON.stringify(z));
  return Xc(n, t), Object.assign(z, t), Yc(e), z;
}
function zs(e = Wt()) {
  var n;
  const t = Da(z);
  e.extensionSettings.inkframe = t, Wo(t), (n = e.saveSettingsDebounced) == null || n.call(e);
}
function Yc(e = Ye()) {
  var i;
  try {
    _i.value = e ? Ct(e) : "";
  } catch {
    _i.value = "";
  }
  const t = Jo(((i = e == null ? void 0 : e.chatMetadata) == null ? void 0 : i.inkframe) ?? { version: 1, characters: [] }, "聊天配置");
  ot(t.version, [1], "聊天 version");
  const n = { version: 1, characters: fn(t.characters, "聊天角色", Os) };
  for (const a of ["autoSelectOverride", "autoGenerateOverride"]) t[a] !== void 0 && (ht(t[a], a), n[a] = t[a]);
  return delete De.autoSelectOverride, delete De.autoGenerateOverride, Object.assign(De, n), De;
}
async function Ng(e = Wt()) {
  var t;
  if (!e.chatMetadata) throw new Error("当前没有可保存的聊天元数据");
  e.chatMetadata.inkframe = { version: 1, characters: fn(De.characters, "聊天角色", Os), ...De.autoSelectOverride !== void 0 ? { autoSelectOverride: De.autoSelectOverride } : {}, ...De.autoGenerateOverride !== void 0 ? { autoGenerateOverride: De.autoGenerateOverride } : {} }, await ((t = e.saveMetadata) == null ? void 0 : t.call(e));
}
function Dl(e = z) {
  return JSON.stringify(Da(e), null, 2);
}
const Og = [
  "version",
  "llmConnections",
  "imageConnections",
  "profiles",
  "llmPresets",
  "stylePresets",
  "globalCharacters"
];
function Ul(e) {
  const t = e.trim().replace(/\/+$/, "");
  try {
    const n = new URL(t);
    return `${n.origin.toLowerCase()}${n.pathname.replace(/\/+$/, "")}`;
  } catch {
    return t.toLowerCase();
  }
}
const ki = "inkframe_endpoints_v1";
function Dr(e) {
  const t = {};
  for (const n of e.llmConnections)
    t[gi(n.id)] = `llm|${n.mode}|${Ul(n.baseUrl)}`;
  for (const n of e.imageConnections) {
    const i = $i(n.type, n.id), a = n.type === "comfyui" ? `|${n.channel}|${n.authHeaderName ?? ""}` : "";
    t[i] = `${n.type}${a}|${Ul(n.endpoint)}`;
  }
  return t;
}
function zg() {
  try {
    const e = localStorage.getItem(ki);
    if (!e) return {};
    const t = JSON.parse(e);
    return !t || typeof t != "object" || Array.isArray(t) ? {} : t;
  } catch {
    return {};
  }
}
function Wo(e) {
  const t = La(), n = Object.keys(t);
  if (!n.length) {
    localStorage.getItem(ki) !== null && localStorage.removeItem(ki);
    return;
  }
  const i = Dr(e), a = {};
  for (const o of n)
    i[o] && (a[o] = i[o]);
  Object.keys(a).length ? localStorage.setItem(ki, JSON.stringify(a)) : localStorage.removeItem(ki);
}
function Xc(e, t) {
  const n = La(), i = Object.keys(n);
  if (!i.length) {
    localStorage.getItem(ki) !== null && localStorage.removeItem(ki);
    return;
  }
  const a = zg(), o = Dr(e), r = Dr(t);
  for (const s of i) {
    const d = a[s] ?? o[s];
    d && (!r[s] || r[s] !== d) && Uc(s);
  }
  Wo(t);
}
function Za(e, t) {
  Dc(e, t), Wo(z);
}
function Vl(e) {
  Uc(e), Wo(z);
}
function Rg(e, t = Wt()) {
  const n = JSON.parse(e), i = Jo(n, "导入配置");
  for (const r of Og)
    if (!Object.hasOwn(i, r))
      throw new Error("不是完整的 Inkframe 全局配置文件；单条预设请前往「预设库」导入");
  nn(n);
  const a = Da(n), o = JSON.parse(JSON.stringify(z));
  return Xc(o, a), Object.assign(z, a), zs(t), z;
}
const ta = 20, Lg = 18, Dg = 24, Ug = [
  "ink-floor-card-host",
  "ink-card-host",
  "ink-orphaned-zone",
  "ink-sel-overlay",
  "ink-sel-handle"
];
function Qc(e) {
  if (e.hasAttribute("data-inkframe-ignore")) return !0;
  for (const t of Ug)
    if (e.classList.contains(t)) return !0;
  return !1;
}
function Ur(e) {
  if (e.parentNode) return e.parentNode;
  if ("host" in e) {
    const t = e.host;
    if (t instanceof Node) return t;
  }
  return null;
}
function jl(e, t) {
  if (t.contains(e)) return !0;
  let n = e;
  for (; n; ) {
    if (n === t) return !0;
    n = Ur(n);
  }
  return !1;
}
function Vr(e, t) {
  if (!(e instanceof Node)) return !1;
  let n = e.nodeType === 3 ? e.parentElement ?? Ur(e) : e;
  for (; n && n !== t; ) {
    if (n instanceof Element && Qc(n)) return !0;
    n = Ur(n);
  }
  return !1;
}
function Vg(e, t) {
  if (typeof e.composedPath == "function")
    for (const n of e.composedPath()) {
      if (n === t) break;
      if (n instanceof Element && Qc(n)) return !0;
    }
  return Vr(e.target, t);
}
function Hl(e, t, n) {
  if (!e.length) return null;
  if (t.nodeType === 3) {
    for (const i of e)
      if (i.node === t) {
        const a = Math.max(0, Math.min(i.node.data.length, n));
        return i.start + a;
      }
    return null;
  }
  if (t.nodeType === 1) {
    const i = t, a = i.childNodes.length;
    if (n < a)
      for (let o = n; o < a; o++) {
        const r = i.childNodes[o];
        for (const s of e)
          if (s.node === r || r.nodeType === 1 && r.contains(s.node))
            return s.start;
      }
    for (let o = e.length - 1; o >= 0; o--) {
      const r = e[o];
      if (i.contains(r.node)) return r.end;
    }
  }
  return null;
}
function Fl(e, t, n) {
  const i = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, a = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return i * i + a * a * 16;
}
function jr(e) {
  const t = [];
  if (typeof e.getClientRects == "function")
    for (const n of Array.from(e.getClientRects()))
      n.width > 0 && n.height > 0 && t.push(n);
  if (!t.length && typeof e.getBoundingClientRect == "function") {
    const n = e.getBoundingClientRect();
    n && n.width > 0 && n.height > 0 && t.push(n);
  }
  return t;
}
function jg(e, t, n, i) {
  let a = null, o = 1 / 0;
  const r = e.createRange();
  for (const c of t) {
    if (!c.node.data.length) continue;
    r.setStart(c.node, 0), r.setEnd(c.node, c.node.data.length);
    const u = jr(r);
    for (const m of u) {
      const k = Fl(m, n, i);
      k < o && (o = k, a = c);
    }
  }
  if (!a) return null;
  const s = a.node.data.length;
  let d = a.start, f = 1 / 0;
  for (let c = 0; c < s; c++) {
    r.setStart(a.node, c), r.setEnd(a.node, c + 1);
    const u = jr(r);
    for (const m of u) {
      const k = Fl(m, n, i);
      if (k < f) {
        f = k;
        const T = m.left + m.width / 2;
        d = a.start + (n >= T ? c + 1 : c);
      }
    }
  }
  return f < 1 / 0 ? d : null;
}
function Zc(e, t, n, i, a = {}) {
  if (!t.length) return null;
  const o = t[0].start, r = t[t.length - 1].end, s = e.ownerDocument, d = s, f = a.allowFallbackOnIgnored === !0;
  let c = !1;
  if (typeof d.caretPositionFromPoint == "function") {
    const m = d.caretPositionFromPoint(n, i);
    if (m != null && m.offsetNode && jl(m.offsetNode, e))
      if (Vr(m.offsetNode, e))
        c = !0;
      else {
        const k = Hl(t, m.offsetNode, m.offset);
        if (k !== null) return Math.max(o, Math.min(r, k));
      }
  }
  if (typeof d.caretRangeFromPoint == "function") {
    const m = d.caretRangeFromPoint(n, i);
    if (m != null && m.startContainer && jl(m.startContainer, e))
      if (Vr(m.startContainer, e))
        c = !0;
      else {
        const k = Hl(t, m.startContainer, m.startOffset);
        if (k !== null) return Math.max(o, Math.min(r, k));
      }
  }
  if (c && !f) return null;
  const u = jg(s, t, n, i);
  return u === null ? null : Math.max(o, Math.min(r, u));
}
function eu(e, t, n) {
  if (n > t) {
    let i = n, a = !1;
    for (const o of e)
      o.start < n && o.end > t && (i = Math.min(i, Math.max(t, o.start)), a = !0);
    return { offset: i, blocked: a };
  }
  if (n < t) {
    let i = n, a = !1;
    for (const o of e)
      o.start < t && o.end > n && (i = Math.max(i, Math.min(t, o.end)), a = !0);
    return { offset: i, blocked: a };
  }
  return { offset: n, blocked: !1 };
}
function Hg(e, t, n, i) {
  if (i <= n || !t.length) return [];
  const a = [], o = e.createRange();
  for (const r of t) {
    if (r.end <= n) continue;
    if (r.start >= i) break;
    const s = Math.max(0, n - r.start), d = Math.min(r.node.data.length, i - r.start);
    d <= s || (o.setStart(r.node, s), o.setEnd(r.node, d), a.push(...jr(o)));
  }
  return a;
}
function Bl(e, t) {
  const n = e.createElement("div");
  n.className = `ink-sel-handle ink-sel-handle--${t}`, n.dataset.inkHandle = t, n.setAttribute("data-inkframe-ignore", "true"), n.setAttribute("role", "slider"), n.setAttribute("aria-label", t === "start" ? "调整选区起点" : "调整选区终点"), n.hidden = !0;
  const i = e.createElement("span");
  i.className = "ink-sel-handle-pin";
  const a = e.createElement("span");
  return a.className = "ink-sel-handle-drop", n.append(i, a), n;
}
function Fg(e) {
  const { root: t, fullText: n, segments: i, saved: a } = e, o = t.ownerDocument, r = o.defaultView ?? window, s = o.createElement("div");
  s.className = "ink-sel-overlay", s.setAttribute("data-inkframe-ignore", "true"), s.setAttribute("aria-hidden", "true");
  const d = o.createElement("div");
  d.className = "ink-hl-layer ink-hl-layer--saved";
  const f = o.createElement("div");
  f.className = "ink-hl-layer ink-hl-layer--pending";
  const c = o.createElement("div");
  c.className = "ink-sel-handles";
  const u = Bl(o, "start"), m = Bl(o, "end");
  c.append(u, m), s.append(d, f, c), t.append(s);
  let k = { saved: a, pending: [], activeSelectionId: null, preview: null }, T = ta, S, C = !1;
  const R = (ue, ve, ce) => e.pointToOffset ? e.pointToOffset(ue, ve, ce) : Zc(t, i, ue, ve, ce);
  function $(ue, ve, ce) {
    const X = Hg(o, i, ue, ve);
    return X.length ? X : i.some((he) => he.start < ve && he.end > ue) && ce.width === 0 && ce.height === 0 ? [{
      left: ce.left,
      top: ce.top,
      right: ce.left,
      bottom: ce.top + ta,
      width: 0,
      height: ta
    }] : [];
  }
  function U(ue, ve, ce, X, ie) {
    for (const he of ve) {
      const be = o.createElement("div");
      be.className = X, be.style.left = `${he.left - ce.left}px`, be.style.top = `${he.top - ce.top}px`, be.style.width = `${he.width}px`, be.style.height = `${he.height}px`;
      for (const [Pe, h] of Object.entries(ie))
        be.setAttribute(Pe, h);
      ue.append(be);
    }
  }
  function J(ue, ve) {
    if (!ue.length) {
      u.hidden = !0, m.hidden = !0;
      return;
    }
    const ce = ue[0], X = ue[ue.length - 1], ie = ce.height > 0 ? ce.height : ta, he = X.height > 0 ? X.height : ta;
    T = Math.round((ie + he) / 2), u.hidden = !1, u.style.left = `${ce.left - ve.left}px`, u.style.top = `${ce.bottom - ve.top}px`, u.style.setProperty("--ink-handle-line-h", `${ie}px`), m.hidden = !1, m.style.left = `${X.right - ve.left}px`, m.style.top = `${X.bottom - ve.top}px`, m.style.setProperty("--ink-handle-line-h", `${he}px`);
  }
  function B(ue) {
    if (C) return;
    const ve = t.getBoundingClientRect();
    d.replaceChildren();
    for (const X of ue.saved) {
      const ie = $(X.start, X.end, ve);
      U(d, ie, ve, "ink-hl-rect ink-hl-rect--saved", {
        "data-ink-ann-id": X.id,
        "data-ink-start": String(X.start),
        "data-ink-end": String(X.end)
      });
    }
    f.replaceChildren();
    let ce = [];
    for (const X of ue.pending) {
      const ie = ue.activeSelectionId === X.id, he = $(X.start, X.end, ve);
      ie && (ce = he), U(
        f,
        he,
        ve,
        ie ? "ink-hl-rect ink-hl-rect--pending ink-hl-rect--active" : "ink-hl-rect ink-hl-rect--pending",
        {
          "data-ink-sel-id": X.id,
          "data-ink-start": String(X.start),
          "data-ink-end": String(X.end)
        }
      );
    }
    if (ue.preview && ue.preview.end > ue.preview.start) {
      const X = $(ue.preview.start, ue.preview.end, ve);
      U(f, X, ve, "ink-hl-rect ink-hl-rect--pending ink-hl-rect--active", {
        "data-ink-preview": "true",
        "data-ink-start": String(ue.preview.start),
        "data-ink-end": String(ue.preview.end)
      }), J([], ve);
      return;
    }
    J(ce, ve);
  }
  function L() {
    C || S !== void 0 || (S = r.requestAnimationFrame(() => {
      S = void 0, B(k);
    }));
  }
  let F = null;
  function q(ue, ve) {
    if (!F) return;
    const ce = F.isTouch ? e.touchHandleYOffset ?? Math.max(Lg, Math.min(Dg, Math.round(T))) : 0, X = R(ue, ve - ce, { allowFallbackOnIgnored: !0 });
    if (X === null) return;
    const { offset: ie, blocked: he } = eu(k.saved, F.fixedOffset, X);
    if (he ? F.notifiedBlocked || (F.notifiedBlocked = !0, e.onBlockedBySaved()) : F.notifiedBlocked = !1, ie === F.fixedOffset) return;
    let be, Pe;
    ie < F.fixedOffset ? (be = ie, Pe = F.fixedOffset, F.side = "start") : (be = F.fixedOffset, Pe = ie, F.side = "end"), n.slice(be, Pe).trim() && e.onHandleChange(F.selectionId, be, Pe);
  }
  function ee(ue, ve) {
    u.classList.toggle("ink-sel-handle--dragging", ue && ve === "start"), m.classList.toggle("ink-sel-handle--dragging", ue && ve === "end");
  }
  function K() {
    if (!F) return;
    const ue = F.selectionId;
    F = null, ee(!1), e.onHandleCommit(ue);
  }
  function G(ue, ve, ce) {
    const X = e.getActiveRange();
    X && (F = {
      selectionId: X.id,
      side: ue,
      fixedOffset: ue === "start" ? X.end : X.start,
      touchId: ce,
      isTouch: ve,
      notifiedBlocked: !1
    }, ee(!0, ue));
  }
  const W = (ue) => (ve) => {
    if (ve.touches.length !== 1) return;
    ve.preventDefault(), ve.stopPropagation();
    const ce = ve.touches[0];
    G(ue, !0, ce.identifier);
  }, ne = (ue) => (ve) => {
    ve.button === 0 && (ve.preventDefault(), ve.stopPropagation(), G(ue, !1, null));
  }, M = (ue) => {
    if (!F || !F.isTouch) return;
    const ve = Array.from(ue.touches).find((ce) => ce.identifier === F.touchId);
    ve && (ue.preventDefault(), q(ve.clientX, ve.clientY), F && ee(!0, F.side));
  }, N = (ue) => {
    !F || !F.isTouch || Array.from(ue.changedTouches).some((ve) => ve.identifier === F.touchId) && (ue.preventDefault(), K());
  }, V = (ue) => {
    !F || F.isTouch || (ue.preventDefault(), q(ue.clientX, ue.clientY), F && ee(!0, F.side));
  }, te = () => {
    !F || F.isTouch || K();
  }, de = W("start"), ke = W("end"), ye = ne("start"), Se = ne("end");
  u.addEventListener("touchstart", de, { passive: !1 }), m.addEventListener("touchstart", ke, { passive: !1 }), u.addEventListener("mousedown", ye), m.addEventListener("mousedown", Se), o.addEventListener("touchmove", M, { passive: !1 }), o.addEventListener("touchend", N, { passive: !1 }), o.addEventListener("touchcancel", N, { passive: !1 }), o.addEventListener("mousemove", V), o.addEventListener("mouseup", te), r.addEventListener("resize", L), o.addEventListener("scroll", L, !0);
  let Ae;
  return typeof ResizeObserver == "function" && (Ae = new ResizeObserver(() => L()), Ae.observe(t)), {
    element: s,
    startHandle: u,
    endHandle: m,
    render(ue) {
      k = ue, B(ue);
    },
    sync() {
      B(k);
    },
    isHandleTarget(ue) {
      return ue instanceof Node && (u.contains(ue) || m.contains(ue));
    },
    dispose() {
      C = !0, F = null, S !== void 0 && (r.cancelAnimationFrame(S), S = void 0), Ae == null || Ae.disconnect(), r.removeEventListener("resize", L), o.removeEventListener("scroll", L, !0), u.removeEventListener("touchstart", de), m.removeEventListener("touchstart", ke), u.removeEventListener("mousedown", ye), m.removeEventListener("mousedown", Se), o.removeEventListener("touchmove", M), o.removeEventListener("touchend", N), o.removeEventListener("touchcancel", N), o.removeEventListener("mousemove", V), o.removeEventListener("mouseup", te), s.remove();
    }
  };
}
function Bg(e) {
  let t = null, n = null, i = null, a = !1;
  const o = e.root.ownerDocument, r = (c) => {
    if (c.button !== 0 || e.isIgnoredTarget(c)) return;
    const u = e.pointToOffset(c.clientX, c.clientY);
    if (u === null) return;
    c.preventDefault();
    const m = e.findSavedAt(u);
    if (m) {
      i = m, t = n = null;
      return;
    }
    i = null, t = n = u, e.preview(null);
  }, s = (c) => {
    if (t === null) return;
    const u = e.pointToOffset(c.clientX, c.clientY, { allowFallbackOnIgnored: !0 });
    if (u === null) return;
    n = u;
    const m = Math.min(t, n), k = Math.max(t, n);
    k > m ? e.preview(m, k) : e.preview(null);
  }, d = () => {
    if (t === null || n === null) return;
    const c = Math.min(t, n), u = Math.max(t, n);
    if (t = n = null, e.preview(null), u > c)
      e.addRange(c, u, { mergeAdjacent: !1, activate: !0 }), a = !0;
    else {
      const m = e.findPendingAt(c);
      m && (e.activateSelection(m.id), a = !0);
    }
  }, f = (c) => {
    if (e.isIgnoredTarget(c)) return;
    if (a) {
      a = !1;
      return;
    }
    if (i) {
      const T = i;
      i = null, e.selectExisting(T);
      return;
    }
    const u = e.pointToOffset(c.clientX, c.clientY);
    if (u === null) return;
    const m = e.findSavedAt(u);
    if (m) {
      e.selectExisting(m);
      return;
    }
    const k = e.findPendingAt(u);
    k && e.activateSelection(k.id);
  };
  return e.root.addEventListener("mousedown", r), e.root.addEventListener("click", f), o.addEventListener("mousemove", s), o.addEventListener("mouseup", d), () => {
    t = n = null, i = null, e.root.removeEventListener("mousedown", r), e.root.removeEventListener("click", f), o.removeEventListener("mousemove", s), o.removeEventListener("mouseup", d);
  };
}
const Jg = 300, Wg = 10;
function Kg(e, t = {}) {
  const n = t.longPressMs ?? Jg;
  let i, a;
  const o = () => {
    a !== void 0 && (clearTimeout(a), a = void 0);
  }, r = (u) => {
    e.isIgnoredTarget(u) || u.preventDefault();
  }, s = (u) => {
    if (e.isIgnoredTarget(u) || (o(), i = void 0, u.touches.length !== 1)) return;
    const m = u.touches[0], k = e.pointToOffset(m.clientX, m.clientY);
    k !== null && (i = {
      id: m.identifier,
      startX: m.clientX,
      startY: m.clientY,
      startOffset: k,
      moved: !1,
      long: !1,
      selectionId: null,
      anchorStart: k,
      anchorEnd: k,
      notifiedBlocked: !1
    }, a = setTimeout(() => {
      var R;
      if (a = void 0, !i || i.moved) return;
      i.long = !0;
      const T = e.findSavedAt(i.startOffset);
      if (T) {
        e.selectExisting(T);
        return;
      }
      const S = e.findWordRange(i.startOffset);
      if (!S) return;
      const C = e.addRange(S.start, S.end, { mergeAdjacent: !1, activate: !0 });
      C && ((R = navigator.vibrate) == null || R.call(navigator, 15), i.selectionId = C.id, i.anchorStart = C.start, i.anchorEnd = C.end);
    }, n));
  }, d = (u) => {
    if (!i) return;
    const m = Array.from(u.touches).find((J) => J.identifier === i.id);
    if (!i.long) {
      (!m || u.touches.length !== 1 || Math.hypot(m.clientX - i.startX, m.clientY - i.startY) > Wg) && (i.moved = !0, o());
      return;
    }
    if (!m || u.touches.length !== 1 || (u.preventDefault(), !i.selectionId)) return;
    const k = e.pointToOffset(m.clientX, m.clientY, { allowFallbackOnIgnored: !0 });
    if (k === null) return;
    const T = k >= i.anchorStart ? i.anchorStart : i.anchorEnd, S = k >= i.anchorStart ? Math.max(i.anchorEnd, k) : k, { offset: C, blocked: R } = e.clampAgainstSaved(T, S);
    R ? i.notifiedBlocked || (i.notifiedBlocked = !0, e.notify("不能越过已有标注。")) : i.notifiedBlocked = !1;
    const $ = Math.min(T, C), U = Math.max(T, C);
    U > $ && e.updateRange(i.selectionId, $, U, { commit: !1 });
  }, f = (u) => {
    o();
    const m = i;
    if (i = void 0, !m || !Array.from(u.changedTouches).some((C) => C.identifier === m.id)) return;
    if (m.long) {
      u.preventDefault(), m.selectionId && e.commitSelection(m.selectionId);
      return;
    }
    if (m.moved) return;
    u.preventDefault();
    const k = e.findSavedAt(m.startOffset);
    if (k) {
      e.selectExisting(k);
      return;
    }
    const T = e.findPendingAt(m.startOffset);
    if (T) {
      e.activateSelection(T.id);
      return;
    }
    const S = e.findSentenceRange(m.startOffset);
    S && e.addRange(S.start, S.end, { mergeAdjacent: !0, activate: !0 });
  }, c = () => {
    o();
    const u = i;
    i = void 0, u != null && u.long && u.selectionId && e.commitSelection(u.selectionId);
  };
  return e.root.addEventListener("contextmenu", r), e.root.addEventListener("selectstart", r), e.root.addEventListener("touchstart", s, { passive: !0 }), e.root.addEventListener("touchmove", d, { passive: !1 }), e.root.addEventListener("touchend", f, { passive: !1 }), e.root.addEventListener("touchcancel", c), () => {
    o(), i = void 0, e.root.removeEventListener("contextmenu", r), e.root.removeEventListener("selectstart", r), e.root.removeEventListener("touchstart", s), e.root.removeEventListener("touchmove", d), e.root.removeEventListener("touchend", f), e.root.removeEventListener("touchcancel", c);
  };
}
const Me = /* @__PURE__ */ mt({
  active: !1,
  chatId: "",
  messageId: null,
  swipeId: "",
  inputMode: "desktop",
  selections: [],
  activeSelectionId: null,
  rangeAnchorToken: null
});
let Te;
const Aa = (e, t) => e.start < t.end && t.start < e.end, Jl = /[.!?。！？]/u, Gg = /[”’"'」』）)\]】]/u, kr = /[\p{Script=Latin}\p{N}_]/u, Wl = /[\p{Script=Latin}\p{N}_'’-]/u, vr = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
function Ko(e, t) {
  return !e.length || t <= 0 ? 0 : t >= e.length ? e.length - 1 : e[t] === `
` && t > 0 && e[t - 1] !== `
` ? t - 1 : t;
}
function qg(e, t) {
  if (!e.length) return null;
  const n = Ko(e, t);
  let i = n;
  for (; i > 0 && e[i - 1] !== `
`; ) i--;
  let a = n;
  for (; a < e.length && e[a] !== `
`; ) a++;
  if (!e.slice(i, a).trim()) return null;
  const o = [];
  let r = i, s = i;
  const d = (u, m) => {
    let k = u, T = m;
    for (; k < T && /\s/.test(e[k]); ) k++;
    for (; T > k && /\s/.test(e[T - 1]); ) T--;
    T > k && o.push({ start: k, end: T });
  };
  for (; s < a; )
    if (Jl.test(e[s])) {
      for (; s < a && Jl.test(e[s]); ) s++;
      for (; s < a && Gg.test(e[s]); ) s++;
      d(r, s), r = s;
    } else
      s++;
  if (r < a && d(r, a), !o.length) return null;
  for (const u of o)
    if (n >= u.start && n < u.end) return u;
  let f = o[0], c = 1 / 0;
  for (const u of o) {
    const m = n < u.start ? u.start - n : n - (u.end - 1);
    m < c && (c = m, f = u);
  }
  return f;
}
function Yg(e, t, n = []) {
  if (!e.length) return null;
  let i = Ko(e, t), a = i;
  for (; a > 0 && e[a - 1] !== `
`; ) a--;
  let o = i;
  for (; o < e.length && e[o] !== `
`; ) o++;
  if (/\s/.test(e[i]))
    if (i > a && !/\s/.test(e[i - 1]))
      i = i - 1;
    else {
      let f = i;
      for (; f < o && /\s/.test(e[f]); ) f++;
      if (f < o)
        i = f;
      else {
        let c = i;
        for (; c > a && /\s/.test(e[c - 1]); ) c--;
        if (c > a) i = c - 1;
        else return null;
      }
    }
  let r = a, s = o;
  for (const f of n) {
    if (i >= f.start && i < f.end) return null;
    f.end <= i && f.end > r && (r = f.end), f.start > i && f.start < s && (s = f.start);
  }
  if (r >= s) return null;
  const d = e[i];
  if (kr.test(d)) {
    let f = i, c = i + 1;
    for (; f > r && Wl.test(e[f - 1]); ) f--;
    for (; c < s && Wl.test(e[c]); ) c++;
    for (; f < i && !kr.test(e[f]); ) f++;
    for (; c > i + 1 && !kr.test(e[c - 1]); ) c--;
    return { start: f, end: c };
  }
  if (vr.test(d)) {
    let f = i, c = i + 1;
    for (; f > r && vr.test(e[f - 1]); ) f--;
    for (; c < s && vr.test(e[c]); ) c++;
    if (typeof Intl < "u" && typeof Intl.Segmenter == "function") {
      const T = new Intl.Segmenter("zh", { granularity: "word" }), S = e.slice(f, c), C = i - f;
      for (const R of T.segment(S)) {
        const $ = R.index, U = R.index + R.segment.length;
        if (C >= $ && C < U) {
          const J = U - $;
          if (J >= 2 && J <= 4)
            return { start: f + $, end: f + U };
          if (J > 4) {
            const B = Math.max($, Math.min(C - 1, U - 3)), L = Math.min(U, B + 3);
            return { start: f + B, end: f + L };
          }
          break;
        }
      }
    }
    if (c - f <= 3) return { start: f, end: c };
    const m = i === c - 1 ? c - 2 : i, k = Math.min(c, m + 2);
    return { start: m, end: k };
  }
  return { start: i, end: Math.min(s, i + 1) };
}
function bn() {
  Te && Te.overlay.render({
    saved: Te.saved,
    pending: Me.selections,
    activeSelectionId: Me.activeSelectionId ?? null,
    preview: Te.previewRange
  });
}
function Xg(e, t) {
  var i;
  const n = Ko(e.fullText, t);
  return (i = e.saved.find((a) => n >= a.start && n < a.end)) == null ? void 0 : i.id;
}
function Qg(e, t) {
  const n = Ko(e.fullText, t);
  return Me.selections.find((i) => n >= i.start && n < i.end);
}
function Zg(e, t, n = {}) {
  var f, c, u;
  if (!Te || !Number.isInteger(e) || !Number.isInteger(t)) return;
  let i = Math.min(e, t), a = Math.max(e, t);
  if (i < 0 || a > Te.fullText.length || a <= i || !Te.fullText.slice(i, a).trim()) return;
  const o = n.mergeAdjacent === !0, r = /* @__PURE__ */ new Set();
  let s = !0;
  for (; s; ) {
    s = !1;
    for (const m of Me.selections) {
      if (r.has(m)) continue;
      const k = o && (m.end <= i && !Te.fullText.slice(m.end, i).trim() || a <= m.start && !Te.fullText.slice(a, m.start).trim());
      (Aa({ start: i, end: a }, m) || k) && (i = Math.min(i, m.start), a = Math.max(a, m.end), r.add(m), s = !0);
    }
  }
  if (Te.saved.some((m) => Aa({ start: i, end: a }, m))) {
    (c = (f = Te.callbacks).onNotice) == null || c.call(f, "这段文字已有标注，请选择其他片段。");
    return;
  }
  const d = {
    id: ((u = [...r][0]) == null ? void 0 : u.id) ?? crypto.randomUUID(),
    start: i,
    end: a,
    anchor: za(Te.fullText, i, a),
    preview: Te.fullText.slice(i, a)
  };
  return Me.selections = [
    ...Me.selections.filter((m) => !r.has(m)),
    d
  ].sort((m, k) => m.start - k.start), n.activate !== !1 && (Me.activeSelectionId = d.id), bn(), d;
}
function Kl(e, t, n, i = {}) {
  if (!Te || !Number.isInteger(t) || !Number.isInteger(n)) return;
  const a = Me.selections.find((s) => s.id === e);
  if (!a) return;
  const o = Math.max(0, Math.min(t, n)), r = Math.min(Te.fullText.length, Math.max(t, n));
  if (!(r <= o || !Te.fullText.slice(o, r).trim()) && !Te.saved.some((s) => Aa({ start: o, end: r }, s)))
    return a.start = o, a.end = r, a.preview = Te.fullText.slice(o, r), a.anchor = za(Te.fullText, o, r), Me.activeSelectionId = a.id, i.commit ? Hr(a.id) : (bn(), a);
}
function Hr(e) {
  if (!Te) return;
  const t = Me.selections.find((r) => r.id === e);
  if (!t) {
    bn();
    return;
  }
  let n = t.start, i = t.end;
  const a = /* @__PURE__ */ new Set([t]);
  let o = !0;
  for (; o; ) {
    o = !1;
    for (const r of Me.selections)
      a.has(r) || Aa({ start: n, end: i }, r) && (n = Math.min(n, r.start), i = Math.max(i, r.end), a.add(r), o = !0);
  }
  if (a.size > 1 && !Te.saved.some((r) => Aa({ start: n, end: i }, r))) {
    const r = {
      id: t.id,
      start: n,
      end: i,
      anchor: za(Te.fullText, n, i),
      preview: Te.fullText.slice(n, i)
    };
    return Me.selections = [
      ...Me.selections.filter((s) => !a.has(s)),
      r
    ].sort((s, d) => s.start - d.start), Me.activeSelectionId = r.id, bn(), r;
  }
  return Me.selections = [...Me.selections].sort((r, s) => r.start - s.start), Me.activeSelectionId = t.id, bn(), t;
}
function tu(e) {
  e === null ? Me.activeSelectionId = null : Me.selections.some((t) => t.id === e) && (Me.activeSelectionId = e), bn();
}
function eh(e) {
  Me.selections = Me.selections.filter((t) => t.id !== e), Me.activeSelectionId === e && (Me.activeSelectionId = null), bn();
}
function th() {
  Me.selections = [], Me.activeSelectionId = null, Me.rangeAnchorToken = null, Te && (Te.previewRange = null), bn();
}
function nh(e, t, n, i = {}) {
  var L, F, q;
  zn();
  const a = Wt(), o = (L = a.chat) == null ? void 0 : L[e];
  if (!o) throw new Error("消息不存在");
  const r = t.matches(".mes_text") ? t : t.querySelector(".mes_text");
  if (!r) throw new Error("消息正文容器不存在");
  const s = Ct(a), d = kn(o);
  if (i.chatId !== void 0 && i.chatId !== s || i.swipeId !== void 0 && i.swipeId !== d)
    return;
  const { text: f, segments: c } = ro(r), u = o.mes, m = Ci(z.globalCharacters, De.characters), k = [];
  for (const ee of ((F = vn(o, d)) == null ? void 0 : F.annotations) ?? []) {
    const K = ti(f, ee.anchor, { characters: m }), G = K.status === "orphaned" ? ti(u, ee.anchor, { characters: m }) : K;
    if (G.status === "orphaned") continue;
    const W = Math.max(0, Math.min(f.length, G.start)), ne = Math.max(W, Math.min(f.length, G.end));
    ne > W && k.push({ start: W, end: ne, id: ee.id });
  }
  const T = r.getAttribute("style"), S = r.classList.contains("ink-annotating");
  r.classList.add("ink-annotating"), r.style.setProperty("user-select", "none"), r.style.setProperty("-webkit-user-select", "none"), r.style.setProperty("-webkit-touch-callout", "none");
  const C = (ee, K, G) => i.pointToOffset ? i.pointToOffset(ee, K, G) : Zc(r, c, ee, K, G), R = Fg({
    root: r,
    fullText: f,
    segments: c,
    saved: k,
    pointToOffset: C,
    touchHandleYOffset: i.touchHandleYOffset,
    getActiveRange: () => {
      const ee = Me.activeSelectionId;
      return ee ? Me.selections.find((K) => K.id === ee) ?? null : null;
    },
    onHandleChange: (ee, K, G) => {
      Kl(ee, K, G, { commit: !1 });
    },
    onHandleCommit: (ee) => {
      Hr(ee);
    },
    onBlockedBySaved: () => {
      var ee;
      (ee = n.onNotice) == null || ee.call(n, "不能越过已有标注。");
    }
  }), $ = i.inputMode ?? ((q = window.matchMedia) != null && q.call(window, "(pointer: coarse)").matches ? "mobile" : "desktop");
  Te = {
    root: r,
    fullText: f,
    expectedMessageText: u,
    segments: c,
    saved: k,
    callbacks: n,
    overlay: R,
    previewRange: null,
    cleanup: () => {
    },
    style: T,
    hadClass: S
  }, Object.assign(Me, {
    active: !0,
    chatId: s,
    messageId: e,
    swipeId: d,
    inputMode: $,
    selections: [],
    activeSelectionId: null,
    rangeAnchorToken: null
  }), bn();
  const U = {
    root: r,
    fullText: f,
    segments: c,
    pointToOffset: C,
    isIgnoredTarget: (ee) => R.isHandleTarget(ee.target) || Vg(ee, r),
    findSavedAt: (ee) => Te ? Xg(Te, ee) : void 0,
    findPendingAt: (ee) => Te ? Qg(Te, ee) : void 0,
    findSentenceRange: (ee) => qg(f, ee),
    findWordRange: (ee) => Yg(f, ee, k),
    clampAgainstSaved: (ee, K) => eu(k, ee, K),
    preview: (ee, K) => {
      Te && (ee === null || K === null || K === void 0 || K <= ee ? Te.previewRange = null : Te.previewRange = { start: ee, end: K }, bn());
    },
    addRange: (ee, K, G) => Zg(ee, K, G),
    updateRange: (ee, K, G, W) => Kl(ee, K, G, W),
    commitSelection: (ee) => {
      Hr(ee);
    },
    selectExisting: (ee) => {
      var K;
      (K = n.onSelectExisting) == null || K.call(n, ee);
    },
    activateSelection: (ee) => {
      tu(ee);
    },
    notify: (ee) => {
      var K;
      (K = n.onNotice) == null || K.call(n, ee);
    }
  }, J = $ === "mobile" ? Kg(U, { longPressMs: i.longPressMs }) : Bg(U), B = (ee) => {
    ee.key === "Escape" && !ee.isComposing && (ee.preventDefault(), zn());
  };
  r.ownerDocument.addEventListener("keydown", B), Te.cleanup = () => {
    J(), r.ownerDocument.removeEventListener("keydown", B);
  };
}
function zn() {
  const e = Te;
  e && (e.cleanup(), e.overlay.dispose(), e.hadClass || e.root.classList.remove("ink-annotating"), e.root.className || e.root.removeAttribute("class"), e.style === null ? e.root.removeAttribute("style") : e.root.setAttribute("style", e.style)), Te = void 0, Object.assign(Me, {
    active: !1,
    chatId: "",
    messageId: null,
    swipeId: "",
    inputMode: "desktop",
    selections: [],
    activeSelectionId: null,
    rangeAnchorToken: null
  });
}
async function ih() {
  if (!Te || Me.messageId === null) return;
  const e = Te.callbacks.onConfirm, t = {
    chatId: Me.chatId,
    messageId: Me.messageId,
    swipeId: Me.swipeId,
    expectedMessageText: Te.expectedMessageText,
    domText: Te.fullText,
    selections: Me.selections.map((n) => ({
      ...n,
      anchor: { ...n.anchor }
    }))
  };
  zn(), t.selections.length && await e(t);
}
const Qe = /* @__PURE__ */ mt(/* @__PURE__ */ new Map());
function Pt(e) {
  return JSON.stringify([e.chatId, e.messageId, e.swipeId, e.annotationId]);
}
function Co(e, t, n, i = {}) {
  const a = Pt(e), o = Qe.get(a);
  if (o && o.phase !== "error") return;
  const r = {
    key: a,
    target: { ...e },
    phase: t,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: n,
    ...i.reusePending ? { pendingCandidate: o == null ? void 0 : o.pendingCandidate, pendingDraft: o == null ? void 0 : o.pendingDraft, pendingAnchorSync: o == null ? void 0 : o.pendingAnchorSync } : {}
  };
  return Qe.set(a, r), r;
}
function Ji(e, t) {
  var n;
  return ((n = Qe.get(Pt(e))) == null ? void 0 : n.runToken) === t;
}
function ah(e, t, n, i) {
  const a = Pt(e), o = Qe.get(a);
  if (!o || o.runToken !== t) return;
  const r = {
    key: a,
    target: { ...e },
    phase: n,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: i,
    pendingCandidate: o.pendingCandidate,
    pendingDraft: o.pendingDraft,
    pendingAnchorSync: o.pendingAnchorSync
  };
  return Qe.set(a, r), r;
}
function Qt(e, t, n) {
  const i = Qe.get(Pt(e));
  return !i || i.runToken !== t ? !1 : (Object.assign(i, n), !0);
}
function oh(e) {
  const t = Pt(e), n = Qe.get(t);
  n && (n.pendingCandidate = void 0, n.pendingDraft = void 0, n.pendingAnchorSync = void 0, n.phase === "error" && n.failedPhase === "saving" && Qe.delete(t));
}
function Bt(e, t) {
  return Ji(e, t) ? Qe.delete(Pt(e)) : !1;
}
function Pi(e) {
  var n;
  const t = Qe.get(Pt(e));
  t && (Qe.delete(t.key), (n = t.cancel) == null || n.call(t));
}
function Fr(e) {
  for (const t of [...Qe.values()]) (e === void 0 || t.target.chatId === e) && Pi(t.target);
}
const rh = ':host,:host([data-theme="dark"]),[data-theme=dark]{--ink-color-scheme: dark;--ink-bg-base: #16171c;--ink-bg-elevated: #1e2028;--ink-bg-subtle: #252832;--ink-bg-hover: #2c303d;--ink-bg-active: #343949;--ink-bg-glass: rgba(24, 26, 34, .86);--ink-bg-scrim: rgba(11, 12, 16, .72);--ink-text-primary: #ece8e1;--ink-text-secondary: #9b9892;--ink-text-muted: #6e6c67;--ink-text-inverse: #171614;--ink-accent: #d4a359;--ink-accent-hover: #e0b26c;--ink-accent-active: #be8e46;--ink-accent-soft: rgba(212, 163, 89, .14);--ink-accent-soft-hover: rgba(212, 163, 89, .22);--ink-accent-border: rgba(212, 163, 89, .36);--ink-success: #79b48a;--ink-success-soft: rgba(121, 180, 138, .14);--ink-success-border: rgba(121, 180, 138, .34);--ink-warning: #d8a256;--ink-warning-soft: rgba(216, 162, 86, .14);--ink-warning-border: rgba(216, 162, 86, .34);--ink-danger: #d4726a;--ink-danger-hover: #e0837b;--ink-danger-active: #bf615a;--ink-danger-soft: rgba(212, 114, 106, .14);--ink-danger-border: rgba(212, 114, 106, .36);--ink-info: #7ea3c4;--ink-info-soft: rgba(126, 163, 196, .14);--ink-info-border: rgba(126, 163, 196, .34);--ink-border: rgba(255, 255, 255, .08);--ink-border-strong: rgba(255, 255, 255, .16);--ink-border-subtle: rgba(255, 255, 255, .045);--ink-focus-ring: 0 0 0 2px rgba(212, 163, 89, .38);--ink-shadow-sm: 0 2px 8px rgba(0, 0, 0, .24), 0 1px 2px rgba(0, 0, 0, .18);--ink-shadow-md: 0 10px 28px rgba(0, 0, 0, .36), 0 2px 6px rgba(0, 0, 0, .22);--ink-shadow-lg: 0 22px 58px rgba(0, 0, 0, .5), 0 4px 16px rgba(0, 0, 0, .28);--ink-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;--ink-font-serif: Georgia, "Songti SC", "Noto Serif SC", STSong, serif;--ink-font-mono: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;--ink-text-xs: 12px;--ink-text-sm: 13px;--ink-text-base: 14px;--ink-text-md: 15px;--ink-text-lg: 17px;--ink-text-xl: 20px;--ink-space-1: 4px;--ink-space-2: 8px;--ink-space-3: 12px;--ink-space-4: 16px;--ink-space-5: 20px;--ink-space-6: 24px;--ink-radius-xs: 4px;--ink-radius-sm: 7px;--ink-radius-md: 10px;--ink-radius-lg: 14px;--ink-radius-xl: 18px;--ink-radius-pill: 9999px;--ink-ease: cubic-bezier(.22, 1, .36, 1);--ink-duration-fast: .15s;--ink-duration-normal: .19s;--ink-duration-slow: .22s;--ink-touch-min: 44px;--ink-safe-bottom: env(safe-area-inset-bottom, 0px);--ink-z-dropdown: 100;--ink-z-modal: 25000;--ink-z-confirm: 26000;--ink-z-toast: 27000}:host([data-theme="light"]),[data-theme=light]{--ink-color-scheme: light;--ink-bg-base: #faf8f4;--ink-bg-elevated: #f2ede4;--ink-bg-subtle: #ebe4d8;--ink-bg-hover: #e3dacb;--ink-bg-active: #d9cebc;--ink-bg-glass: rgba(250, 248, 244, .88);--ink-bg-scrim: rgba(34, 29, 25, .42);--ink-text-primary: #2b2623;--ink-text-secondary: #686058;--ink-text-muted: #938a80;--ink-text-inverse: #faf8f4;--ink-accent: #9c6e2c;--ink-accent-hover: #875d22;--ink-accent-active: #724d1a;--ink-accent-soft: rgba(156, 110, 44, .11);--ink-accent-soft-hover: rgba(156, 110, 44, .18);--ink-accent-border: rgba(156, 110, 44, .34);--ink-success: #3e7a52;--ink-success-soft: rgba(62, 122, 82, .11);--ink-success-border: rgba(62, 122, 82, .28);--ink-warning: #a66c1f;--ink-warning-soft: rgba(166, 108, 31, .11);--ink-warning-border: rgba(166, 108, 31, .28);--ink-danger: #b54842;--ink-danger-hover: #9f3c37;--ink-danger-active: #8b332e;--ink-danger-soft: rgba(181, 72, 66, .1);--ink-danger-border: rgba(181, 72, 66, .28);--ink-info: #3d5a6c;--ink-info-soft: rgba(61, 90, 108, .11);--ink-info-border: rgba(61, 90, 108, .28);--ink-border: rgba(43, 38, 35, .1);--ink-border-strong: rgba(43, 38, 35, .19);--ink-border-subtle: rgba(43, 38, 35, .06);--ink-focus-ring: 0 0 0 2px rgba(156, 110, 44, .3);--ink-shadow-sm: 0 2px 8px rgba(43, 38, 35, .06), 0 1px 2px rgba(43, 38, 35, .04);--ink-shadow-md: 0 10px 28px rgba(43, 38, 35, .1), 0 2px 6px rgba(43, 38, 35, .06);--ink-shadow-lg: 0 24px 60px rgba(43, 38, 35, .16), 0 6px 16px rgba(43, 38, 35, .08)}:host{all:initial;display:block;color-scheme:var(--ink-color-scheme);font-family:var(--ink-font-sans);font-size:var(--ink-text-base);line-height:1.5;color:var(--ink-text-primary);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}*,*:before,*:after{box-sizing:border-box}button,input,textarea{font-family:inherit;font-size:inherit;color:inherit}@media(prefers-reduced-motion:reduce){:host,:host([data-theme="dark"]),:host([data-theme="light"]),[data-theme=dark],[data-theme=light]{--ink-duration-fast: .01ms;--ink-duration-normal: .01ms;--ink-duration-slow: .01ms}*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}', sh = '::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--ink-border-strong);border-radius:var(--ink-radius-pill)}::-webkit-scrollbar-thumb:hover{background:var(--ink-text-muted)}.ink-icon{display:inline-block;flex-shrink:0;vertical-align:middle;pointer-events:none}@keyframes ink-spin{to{transform:rotate(360deg)}}.ink-spinner{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.75px solid currentColor;border-right-color:transparent;animation:ink-spin .68s linear infinite;flex-shrink:0}.ink-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;border-radius:var(--ink-radius-sm);font-weight:500;letter-spacing:.01em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;text-decoration:none;background:transparent;color:var(--ink-text-primary);transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-btn:active:not(:disabled){transform:translateY(.5px)}.ink-btn:disabled{opacity:.46;cursor:not-allowed}.ink-btn--sm{height:30px;padding:0 11px;font-size:var(--ink-text-xs);border-radius:var(--ink-radius-sm)}.ink-btn--md{height:36px;padding:0 15px;font-size:var(--ink-text-sm);border-radius:var(--ink-radius-sm)}.ink-btn--icon.ink-btn--sm{width:30px;padding:0}.ink-btn--icon.ink-btn--md{width:36px;padding:0}.ink-btn--primary{background:var(--ink-accent);color:var(--ink-text-inverse);border-color:transparent;box-shadow:0 1px 2px #00000029}.ink-btn--primary:hover:not(:disabled){background:var(--ink-accent-hover)}.ink-btn--primary:active:not(:disabled){background:var(--ink-accent-active)}.ink-btn--secondary{background:var(--ink-bg-subtle);color:var(--ink-text-primary);border-color:var(--ink-border)}.ink-btn--secondary:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-btn--secondary:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--ghost{background:transparent;color:var(--ink-text-secondary);border-color:transparent}.ink-btn--ghost:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-btn--ghost:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--danger{background:var(--ink-danger-soft);color:var(--ink-danger);border-color:var(--ink-danger-border)}.ink-btn--danger:hover:not(:disabled){background:var(--ink-danger);color:#fff;border-color:var(--ink-danger)}.ink-btn--danger:active:not(:disabled){background:var(--ink-danger-active)}.ink-btn--capsule{border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border-color:var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-sm)}.ink-btn--capsule:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-accent-border)}.ink-btn--loading{cursor:progress}.ink-field{display:flex;flex-direction:column;gap:6px;width:100%}.ink-field-label{display:inline-flex;align-items:center;gap:6px;font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);letter-spacing:.02em}.ink-field-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;min-height:16px}.ink-field-hint{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.45}.ink-field-error{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.45}.ink-field-count{margin-left:auto;flex-shrink:0;font-size:11px;font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-input-wrap{display:flex;align-items:center;gap:8px;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-input-wrap--sm{min-height:32px}.ink-input-wrap--md{min-height:38px}.ink-input-wrap:hover:not(.ink-input-wrap--disabled){border-color:var(--ink-border-strong)}.ink-input-wrap:focus-within:not(.ink-input-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-input-wrap--error,.ink-input-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-input-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-input{flex:1;min-width:0;width:100%;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.45;padding:6px 0}.ink-input::placeholder{color:var(--ink-text-muted)}.ink-input:disabled{cursor:not-allowed}.ink-input-affix{display:inline-flex;align-items:center;color:var(--ink-text-muted);flex-shrink:0}.ink-input-toggle{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:-4px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-input-toggle:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-input-toggle:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap{display:flex;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-textarea-wrap:hover:not(.ink-textarea-wrap--disabled){border-color:var(--ink-border-strong)}.ink-textarea-wrap:focus-within:not(.ink-textarea-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap--error,.ink-textarea-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-textarea-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-textarea{width:100%;min-width:0;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.55;padding:9px 11px}.ink-textarea::placeholder{color:var(--ink-text-muted)}.ink-textarea--mono{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);line-height:1.6}.ink-textarea--resize-none{resize:none}.ink-textarea--resize-vertical{resize:vertical}.ink-select{position:relative;width:100%}.ink-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;background:var(--ink-bg-subtle);color:var(--ink-text-primary);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-select-trigger--sm{min-height:32px;font-size:var(--ink-text-xs)}.ink-select-trigger--md{min-height:38px;font-size:var(--ink-text-sm)}.ink-select-trigger:hover:not(:disabled){border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-select-trigger:focus-visible,.ink-select-trigger--open{outline:none;border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-select-trigger--error{border-color:var(--ink-danger-border)}.ink-select-trigger:disabled{opacity:.5;cursor:not-allowed}.ink-select-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-thumb{width:24px;height:24px;border-radius:5px;object-fit:cover;object-position:center 20%;flex-shrink:0;border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-select-trigger--sm .ink-select-thumb{width:20px;height:20px;border-radius:4px}.ink-select-placeholder{color:var(--ink-text-muted)}.ink-select-chevron{color:var(--ink-text-muted);transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-select-trigger--open .ink-select-chevron{transform:rotate(180deg);color:var(--ink-accent)}.ink-select-menu{position:absolute;top:calc(100% + 5px);left:0;right:0;z-index:var(--ink-z-dropdown);max-height:272px;overflow-y:auto;padding:5px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-md);box-shadow:var(--ink-shadow-md)}.ink-select-group-label{padding:7px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-text-muted);-webkit-user-select:none;user-select:none}.ink-select-group-label:not(:first-child){margin-top:4px;padding-top:9px;border-top:1px solid var(--ink-border-subtle)}.ink-select-option{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 9px;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-primary);text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-select-option--active:not(.ink-select-option--disabled),.ink-select-option:hover:not(.ink-select-option--disabled){background:var(--ink-bg-hover)}.ink-select-option--selected{background:var(--ink-accent-soft)}.ink-select-option--selected:hover:not(.ink-select-option--disabled),.ink-select-option--selected.ink-select-option--active:not(.ink-select-option--disabled){background:var(--ink-accent-soft-hover)}.ink-select-option--disabled{opacity:.42;cursor:not-allowed}.ink-select-option-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-select-option-label{font-size:var(--ink-text-sm);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option--selected .ink-select-option-label{color:var(--ink-accent);font-weight:500}.ink-select-option-subtitle{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option-check{color:var(--ink-accent);flex-shrink:0}.ink-select-empty{padding:14px 10px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-dropdown-enter-active,.ink-dropdown-leave-active{transition:opacity var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease);transform-origin:top center}.ink-dropdown-enter-from,.ink-dropdown-leave-to{opacity:0;transform:translateY(-4px) scale(.985)}.ink-switch{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;width:100%;cursor:pointer;-webkit-user-select:none;user-select:none}.ink-switch--compact{width:auto;flex-shrink:0;gap:0}.ink-switch--disabled{opacity:.48;cursor:not-allowed}.ink-switch-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-switch-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);line-height:1.4}.ink-switch-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-switch-control{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;cursor:inherit;flex-shrink:0;margin-top:1px}.ink-switch-control:focus-visible .ink-switch-track{box-shadow:var(--ink-focus-ring)}.ink-switch-track{position:relative;display:inline-flex;align-items:center;width:40px;height:22px;padding:2px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-strong);transition:background-color var(--ink-duration-normal) var(--ink-ease),border-color var(--ink-duration-normal) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-switch-track--checked{background:var(--ink-accent);border-color:var(--ink-accent)}.ink-switch-thumb{width:16px;height:16px;border-radius:50%;background:var(--ink-text-secondary);box-shadow:0 1px 3px #00000047;transform:translate(0);transition:transform var(--ink-duration-normal) var(--ink-ease),background-color var(--ink-duration-normal) var(--ink-ease)}.ink-switch-track--checked .ink-switch-thumb{transform:translate(18px);background:var(--ink-text-inverse)}.ink-modal-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-modal);display:flex;align-items:center;justify-content:center;padding:24px;background:var(--ink-bg-scrim);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.ink-modal{position:relative;display:flex;flex-direction:column;width:100%;max-height:min(86vh,820px);background:var(--ink-bg-base);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl);box-shadow:var(--ink-shadow-lg);overflow:hidden;outline:none}.ink-modal--sm{max-width:440px}.ink-modal--md{max-width:620px}.ink-modal--lg{max-width:860px}.ink-modal--xl{max-width:1040px}.ink-modal-handle{display:none}.ink-modal-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px 16px;border-bottom:1px solid var(--ink-border);flex-shrink:0}.ink-modal-heading{display:flex;flex-direction:column;gap:4px;min-width:0}.ink-modal-title{margin:0;font-size:var(--ink-text-lg);font-weight:600;letter-spacing:-.01em;color:var(--ink-text-primary);line-height:1.3}.ink-modal-subtitle{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-modal-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;margin:-4px -6px 0 0;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-modal-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-modal-close:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-modal-body{flex:1;min-height:0;overflow-y:auto;padding:20px 24px}.ink-modal-footer{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 24px 18px;border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated);flex-shrink:0}.ink-modal-enter-active,.ink-modal-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-active .ink-modal,.ink-modal-leave-active .ink-modal,.ink-modal-enter-active .ink-confirm,.ink-modal-leave-active .ink-confirm{transition:transform var(--ink-duration-slow) var(--ink-ease),opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-from,.ink-modal-leave-to{opacity:0}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal,.ink-modal-enter-from .ink-confirm,.ink-modal-leave-to .ink-confirm{opacity:0;transform:translateY(10px) scale(.985)}.ink-confirm-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-confirm);display:flex;align-items:center;justify-content:center;padding:20px;background:var(--ink-bg-scrim);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}.ink-confirm{width:100%;max-width:400px;padding:22px 24px 20px;background:var(--ink-bg-elevated);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-lg);box-shadow:var(--ink-shadow-lg);outline:none}.ink-confirm-header{display:flex;align-items:center;gap:12px;margin-bottom:10px}.ink-confirm-badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);color:var(--ink-accent);flex-shrink:0}.ink-confirm-badge--danger{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-confirm-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-confirm-message{margin:0 0 20px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.6;white-space:pre-wrap}.ink-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px}.ink-toast-region{position:fixed;z-index:var(--ink-z-toast);display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 28px))}.ink-toast-region--top-right{top:18px;right:18px;align-items:flex-end}.ink-toast-region--bottom-center{bottom:calc(20px + var(--ink-safe-bottom));left:50%;transform:translate(-50%);align-items:center}.ink-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;min-width:220px;max-width:100%;padding:10px 12px 10px 14px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--ink-shadow-md)}.ink-toast--info{border-color:var(--ink-info-border)}.ink-toast--success{border-color:var(--ink-success-border)}.ink-toast--warning{border-color:var(--ink-warning-border)}.ink-toast--error{border-color:var(--ink-danger-border)}.ink-toast-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.ink-toast--info .ink-toast-icon{color:var(--ink-info)}.ink-toast--success .ink-toast-icon{color:var(--ink-success)}.ink-toast--warning .ink-toast-icon{color:var(--ink-warning)}.ink-toast--error .ink-toast-icon{color:var(--ink-danger)}.ink-toast-message{flex:1;min-width:0;font-size:var(--ink-text-sm);line-height:1.4;word-break:break-word}.ink-toast-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-toast-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-toast-enter-active,.ink-toast-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-toast-enter-from,.ink-toast-leave-to{opacity:0;transform:translateY(-6px) scale(.96)}.ink-tabs{position:relative;display:flex}.ink-tabs--horizontal{flex-direction:row;align-items:center;gap:4px;border-bottom:1px solid var(--ink-border);overflow-x:auto;scrollbar-width:none}.ink-tabs--horizontal::-webkit-scrollbar{display:none}.ink-tabs--vertical{flex-direction:column;align-items:stretch;gap:3px}.ink-tab{position:relative;display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-sm);font-weight:500;white-space:nowrap;cursor:pointer;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab{padding:10px 14px;border-radius:var(--ink-radius-sm) var(--ink-radius-sm) 0 0}.ink-tabs--vertical .ink-tab{justify-content:flex-start;padding:9px 13px;border-radius:var(--ink-radius-sm);text-align:left}.ink-tab:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-tab--active{color:var(--ink-text-primary)}.ink-tabs--vertical .ink-tab--active{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-tab--disabled{opacity:.42;cursor:not-allowed}.ink-tab:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-tabs--horizontal .ink-tab:after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:var(--ink-accent);transform:scaleX(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab--active:after{transform:scaleX(1);opacity:1}.ink-tabs--vertical .ink-tab:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:2.5px;border-radius:0 2px 2px 0;background:var(--ink-accent);transform:scaleY(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--vertical .ink-tab--active:before{transform:scaleY(1);opacity:1}.ink-tab-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.ink-tab-badge{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:11px;font-family:var(--ink-font-mono);line-height:1}.ink-tab--active .ink-tab-badge{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 24px;border:1px dashed var(--ink-border-strong);border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated)}.ink-empty--compact{padding:26px 18px}.ink-empty-medallion{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;margin-bottom:14px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-empty--compact .ink-empty-medallion{width:40px;height:40px;margin-bottom:10px}.ink-empty-title{margin:0 0 6px;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-empty-desc{margin:0;max-width:360px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.55}.ink-empty-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:18px}@media(max-width:768px){.ink-modal-backdrop{align-items:flex-end;padding:0}.ink-modal{max-width:100%;width:100%;height:auto;max-height:90vh;max-height:90dvh;border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0;border-bottom:none}.ink-modal-handle{display:block;width:38px;height:4px;margin:10px auto 2px;border-radius:var(--ink-radius-pill);background:var(--ink-border-strong);flex-shrink:0}.ink-modal-header{padding:12px 18px 14px}.ink-modal-body{padding:16px 18px}.ink-modal-footer{padding:12px 18px calc(14px + var(--ink-safe-bottom))}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal{opacity:1;transform:translateY(100%)}.ink-toast-region--top-right{top:calc(12px + env(safe-area-inset-top,0px));right:auto;bottom:auto;left:50%;transform:translate(-50%);align-items:center}.ink-btn--md,.ink-select-trigger--md,.ink-input-wrap--md,.ink-modal-close{min-height:var(--ink-touch-min)}.ink-btn--icon.ink-btn--md,.ink-modal-close{min-width:var(--ink-touch-min)}.ink-select-option{min-height:var(--ink-touch-min)}}@media(pointer:coarse){.ink-btn,.ink-select-trigger,.ink-select-option,.ink-modal-close,.ink-input-toggle,.ink-toast-close,.ink-tab{min-height:var(--ink-touch-min)}.ink-btn--icon,.ink-modal-close,.ink-input-toggle,.ink-toast-close{min-width:var(--ink-touch-min)}}', lh = "@keyframes ink-shimmer{0%{background-position:-180% 0}to{background-position:180% 0}}@keyframes ink-card-flash{0%{box-shadow:0 0 #d4a3598c}50%{box-shadow:0 0 0 4px #d4a35947}to{box-shadow:0 0 #d4a35900}}@keyframes ink-cta-pulse{0%,to{box-shadow:0 1px 3px #0000002e,0 0 #d4a35947}50%{box-shadow:0 2px 10px #d4a35942,0 0 0 3px #d4a3591f}}.ink-ann-bar{position:relative;display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(12px + var(--ink-safe-bottom));border-radius:var(--ink-radius-xl);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary)}.ink-ann-bar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-ann-bar-status{display:inline-flex;align-items:center;gap:8px;min-width:0}.ink-ann-bar-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);font-size:var(--ink-text-xs);font-weight:600;letter-spacing:.01em}.ink-ann-bar-hint{font-size:var(--ink-text-xs);color:var(--ink-text-secondary)}.ink-ann-bar-anchor-tip{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:var(--ink-text-xs);line-height:1.35}.ink-ann-bar-anchor-clear{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border:none;border-radius:var(--ink-radius-pill);background:transparent;color:inherit;font-size:11px;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:2px;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-ann-bar-anchor-clear:hover{opacity:.8}.ink-ann-bar-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow-y:auto;padding:2px 0}.ink-ann-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 6px 4px 9px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);color:var(--ink-text-primary);cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip:hover{border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-ann-chip--active{border-color:var(--ink-accent-border);background:var(--ink-accent-soft)}.ink-ann-chip-idx{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:50%;background:var(--ink-accent-soft);color:var(--ink-accent);font-size:10px;font-family:var(--ink-font-mono);font-weight:600;flex-shrink:0}.ink-ann-chip-text{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--ink-font-serif);color:var(--ink-text-primary)}.ink-ann-chip-remove{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip-remove:hover{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-ann-chip-remove:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-ann-bar-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-ann-bar-secondary{display:inline-flex;align-items:center;gap:6px}.ink-ann-bar-cta{border-radius:var(--ink-radius-pill);padding-left:16px;padding-right:16px}.ink-ann-bar-cta--ready{animation:ink-cta-pulse 2.4s var(--ink-ease) infinite}.ink-ann-bar-cta--ready:hover:not(:disabled){transform:translateY(-1px)}.ink-card{position:relative;width:100%;max-width:680px;margin:0 auto;border-radius:12px;color:var(--ink-text-primary);transition:box-shadow var(--ink-duration-normal) var(--ink-ease)}.ink-card--flash{animation:ink-card-flash 1.1s var(--ink-ease) 1}.ink-card-orphan-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);color:var(--ink-text-secondary);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-card-quote{display:flex;align-items:baseline;gap:8px;min-width:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-card-quote-mark{width:2px;align-self:stretch;min-height:13px;border-radius:2px;background:var(--ink-accent);opacity:.72;flex-shrink:0}.ink-card-quote-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-card-error{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 14px;margin-bottom:8px;border-radius:11px;background:var(--ink-danger-soft);border:1px solid var(--ink-danger-border);color:var(--ink-text-primary)}.ink-card-error-body{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1}.ink-card-error-icon{color:var(--ink-danger);margin-top:2px;flex-shrink:0}.ink-card-error-content{display:flex;flex-direction:column;gap:3px;min-width:0}.ink-card-error-title{font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-danger)}.ink-card-error-message{font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.5;word-break:break-word}.ink-card-error-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-drift-banner{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 12px;padding:10px 13px;margin-bottom:8px;border-radius:11px;background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-text-primary)}.ink-card-drift-body{display:flex;align-items:flex-start;gap:8px;min-width:0;flex:1}.ink-card-drift-icon{color:var(--ink-warning);margin-top:2px;flex-shrink:0}.ink-card-drift-content{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}.ink-card-drift-title{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-primary);line-height:1.45}.ink-card-drift-tags{display:flex;flex-wrap:wrap;gap:5px;min-width:0}.ink-card-drift-tag{display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);font-size:11px;line-height:1.4;color:var(--ink-text-secondary)}.ink-card-drift-tag--negated{border-color:var(--ink-danger-border)}.ink-card-drift-tag-role{font-weight:600;color:var(--ink-warning);flex-shrink:0}.ink-card-drift-tag-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px;color:var(--ink-text-primary)}.ink-card-drift-tag-flag{padding:0 5px;border-radius:var(--ink-radius-pill);background:var(--ink-danger-soft);color:var(--ink-danger);font-size:10px;font-weight:600;flex-shrink:0}.ink-card-drift-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-skeleton{position:relative;display:flex;flex-direction:column;justify-content:space-between;width:100%;max-height:460px;min-height:180px;padding:14px 16px;border-radius:12px;border:1px solid var(--ink-border);background:linear-gradient(110deg,var(--ink-bg-elevated) 24%,var(--ink-bg-subtle) 45%,var(--ink-bg-elevated) 66%);background-size:260% 100%;animation:ink-shimmer 2.1s linear infinite;overflow:hidden;box-shadow:var(--ink-shadow-sm)}.ink-card-skeleton-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.ink-card-skeleton-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;margin:auto 0;padding:16px 0;text-align:center}.ink-card-skeleton-orb{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-card-skeleton-status{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);letter-spacing:.01em}.ink-card-skeleton-meta{font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-card-skeleton-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px}.ink-card-draft{display:flex;flex-direction:column;gap:10px;padding:13px 15px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border);box-shadow:var(--ink-shadow-sm)}.ink-card-draft-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.ink-card-draft-meta{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-draft-summary{margin:0;font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-secondary);line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.ink-card-draft-summary--empty{font-family:var(--ink-font-sans);font-style:italic;color:var(--ink-text-muted)}.ink-card-draft-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}.ink-card-gallery{position:relative;display:flex;justify-content:center;width:100%;border-radius:12px;overflow:hidden;background:var(--ink-bg-elevated);box-shadow:var(--ink-shadow-md)}.ink-card-gallery-figure{position:relative;margin:0;width:100%;display:flex;justify-content:center;align-items:center;background:var(--ink-bg-base)}.ink-card-gallery-img{display:block;width:100%;height:auto;max-height:74vh;object-fit:contain;border-radius:12px;cursor:pointer;user-select:none;-webkit-user-select:none}.ink-card-quote-overlay{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:2}.ink-card-quote-pill{display:inline-flex;align-items:center;gap:6px;max-width:min(82%,440px);padding:4px 10px;border-radius:var(--ink-radius-pill);background:#1011167a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);color:#f2eee8e6;font-family:var(--ink-font-serif);font-size:11px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-card-counter-pill{position:absolute;right:10px;bottom:10px;z-index:2;padding:3px 9px;border-radius:var(--ink-radius-pill);background:#1011168a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:#f2eee8eb;font-family:var(--ink-font-mono);font-size:11px;line-height:1.35;pointer-events:none;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-card-busy-pill{position:absolute;top:42px;left:50%;transform:translate(-50%);z-index:4;display:inline-flex;align-items:center;gap:8px;padding:6px 10px 6px 12px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-accent-border);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary);font-size:var(--ink-text-xs);white-space:nowrap}.ink-card-toolbar{position:absolute;left:50%;bottom:12px;transform:translate(-50%,6px);z-index:3;display:inline-flex;align-items:center;gap:2px;max-width:calc(100% - 20px);padding:4px 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);opacity:0;pointer-events:none;transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-gallery:hover .ink-card-toolbar,.ink-card-gallery:focus-within .ink-card-toolbar,.ink-card-gallery--controls-visible .ink-card-toolbar{opacity:1;pointer-events:auto;transform:translate(-50%)}.ink-card-gallery:hover .ink-card-counter-pill,.ink-card-gallery--controls-visible .ink-card-counter-pill{opacity:.35}.ink-card-tool-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-primary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-tool-btn:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-card-tool-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-card-tool-btn:disabled{opacity:.38;cursor:not-allowed}.ink-card-tool-sep{width:1px;height:16px;margin:0 3px;background:var(--ink-border-strong);flex-shrink:0}.ink-card-tool-count{padding:0 5px;font-family:var(--ink-font-mono);font-size:11px;color:var(--ink-text-secondary);white-space:nowrap;-webkit-user-select:none;user-select:none}.ink-card-hidden{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 13px;border-radius:10px;background:var(--ink-bg-elevated);border:1px dashed var(--ink-border-strong);flex-wrap:wrap}.ink-card-hidden-info{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.ink-card-hidden-meta{font-size:var(--ink-text-xs);color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-card-hidden-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-editor{margin-top:8px;padding:15px 16px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);box-shadow:var(--ink-shadow-sm);display:flex;flex-direction:column;gap:14px}.ink-card-editor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ink-card-size-group{display:flex;flex-direction:column;gap:6px}.ink-card-size-pills{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);width:fit-content;max-width:100%;flex-wrap:wrap}.ink-card-size-pill{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;border:none;border-radius:5px;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-size-pill:hover{color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-card-size-pill--active{background:var(--ink-accent);color:var(--ink-text-inverse)}.ink-card-size-pill--active:hover{background:var(--ink-accent-hover);color:var(--ink-text-inverse)}.ink-card-custom-dims{display:grid;grid-template-columns:repeat(2,minmax(0,140px));gap:10px;margin-top:4px}.ink-card-chars{display:flex;flex-direction:column;gap:8px}.ink-card-char-row{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border)}.ink-card-char-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-card-char-name{display:inline-flex;align-items:center;gap:5px;font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-card-char-note{font-size:11px;color:var(--ink-text-muted)}.ink-card-preview-box{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base);overflow:hidden}.ink-card-preview-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 12px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;text-align:left;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-preview-toggle:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-card-preview-toggle-left{display:inline-flex;align-items:center;gap:7px}.ink-card-preview-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-preview-chevron--open{transform:rotate(180deg)}.ink-card-preview-body{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-card-preview-section{display:flex;flex-direction:column;gap:4px}.ink-card-preview-label{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-text-muted)}.ink-card-preview-code{margin:0;padding:8px 10px;border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-subtle);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word}.ink-card-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--ink-border-subtle)}.ink-card-editor-footer-group{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-lightbox-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) + 40);display:flex;flex-direction:column;background:#0c0d12eb;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#ece8e1;outline:none}.ink-lightbox-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.08);background:#121319b8;flex-shrink:0}.ink-lightbox-title-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.ink-lightbox-counter{padding:3px 9px;border-radius:var(--ink-radius-pill);background:#d4a35929;border:1px solid rgba(212,163,89,.36);color:#e0b26c;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);flex-shrink:0}.ink-lightbox-quote{font-family:var(--ink-font-serif);font-size:var(--ink-text-sm);color:#ece8e1d6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-lightbox-top-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-lightbox-icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;min-width:36px;padding:0 11px;border:1px solid rgba(255,255,255,.14);border-radius:var(--ink-radius-pill);background:#ffffff0f;color:#ece8e1;font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-icon-btn:hover:not(:disabled){background:#ffffff24;border-color:#d4a35973;color:#fff}.ink-lightbox-icon-btn--active{background:#d4a35938;border-color:#d4a35985;color:#e0b26c}.ink-lightbox-icon-btn--starred{background:#d4a3593d;border-color:#d4a35994;color:#e6b86a}.ink-lightbox-icon-btn--danger:hover:not(:disabled){background:#d4726a3d;border-color:#d4726a8a;color:#f0958e}.ink-lightbox-icon-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-main{position:relative;flex:1;min-height:0;display:flex;overflow:hidden}.ink-lightbox-stage{position:relative;flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;padding:20px 56px calc(20px + var(--ink-safe-bottom));touch-action:pan-y}.ink-lightbox-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 24px 64px #0000009e;user-select:none;-webkit-user-select:none}.ink-lightbox-broken{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:32px 40px;border-radius:var(--ink-radius-lg);border:1px dashed rgba(255,255,255,.18);background:#ffffff0a;color:#ece8e1ad;font-size:var(--ink-text-sm)}.ink-lightbox-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#16171cb8;color:#ece8e1;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-nav:hover{background:#d4a3593d;border-color:#d4a3598f;color:#fff}.ink-lightbox-nav:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-nav--prev{left:14px}.ink-lightbox-nav--next{right:14px}.ink-lightbox-drawer{width:380px;max-width:100%;height:100%;display:flex;flex-direction:column;background:var(--ink-bg-base);color:var(--ink-text-primary);border-left:1px solid var(--ink-border-strong);flex-shrink:0}.ink-lightbox-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--ink-border)}.ink-lightbox-drawer-title{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary)}.ink-lightbox-drawer-body{flex:1;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px}.ink-lightbox-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ink-lightbox-meta-cell{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border)}.ink-lightbox-meta-label{font-size:10.5px;color:var(--ink-text-muted);letter-spacing:.03em}.ink-lightbox-meta-value{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-lightbox-seed-row{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}.ink-lightbox-mini-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-mini-btn:hover{background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-lightbox-params-section{display:flex;flex-direction:column;gap:6px}.ink-lightbox-param-chips{display:flex;flex-wrap:wrap;gap:5px}.ink-param-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-elevated);border:1px solid var(--ink-border);font-size:11px;line-height:1.4}.ink-param-chip-k{color:var(--ink-text-muted)}.ink-param-chip-v{font-family:var(--ink-font-mono);color:var(--ink-text-primary)}.ink-lightbox-workflow-head{display:flex;align-items:center;gap:4px;padding-right:6px}.ink-lightbox-workflow-head .ink-card-preview-toggle{flex:1;min-width:0}.ink-lightbox-workflow-copy{flex-shrink:0}.ink-lightbox-workflow-code{max-height:240px;overflow:auto}.ink-lightbox-bind-section{display:flex;flex-direction:column;gap:8px}.ink-lightbox-bind-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-lightbox-bind-panel{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-lightbox-bind-panel-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px}.ink-lightbox-quote-block{display:flex;flex-direction:column;gap:4px}.ink-lightbox-quote-body{margin:0;padding:7px 10px;border-left:2.5px solid var(--ink-accent);border-radius:0 var(--ink-radius-xs) var(--ink-radius-xs) 0;background:var(--ink-bg-elevated);font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.55}.ink-lightbox-drawer-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px calc(12px + var(--ink-safe-bottom));border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated)}@media(max-width:768px){.ink-card-drift-banner{flex-direction:column;align-items:stretch}.ink-card-drift-actions{justify-content:flex-end}.ink-card-editor-grid{grid-template-columns:1fr}.ink-card-custom-dims{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-lightbox-main{flex-direction:column}.ink-lightbox-stage{padding:14px 12px}.ink-lightbox-nav--prev{left:8px}.ink-lightbox-nav--next{right:8px}.ink-lightbox-drawer{width:100%;height:56vh;max-height:60dvh;border-left:none;border-top:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0}}@media(pointer:coarse),(max-width:768px){.ink-ann-chip-remove{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min);margin:-10px -6px -10px -2px}.ink-ann-bar-anchor-clear{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-tool-btn{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min)}.ink-card-size-pill{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-preview-toggle{min-height:var(--ink-touch-min)}.ink-lightbox-icon-btn{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}}@media(prefers-reduced-motion:reduce){.ink-card-skeleton,.ink-card--flash,.ink-ann-bar-cta--ready{animation:none!important}}", dh = ".ink-annotating{position:relative;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.ink-sel-overlay{position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:20}.ink-hl-layer,.ink-sel-handles{position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none}.ink-sel-handles{z-index:2}.ink-hl-rect{position:absolute;pointer-events:none;border-radius:3px;box-sizing:border-box}.ink-hl-rect--saved{background-color:#9b98922e;border-bottom:1.5px dashed rgba(155,152,146,.62)}.ink-hl-rect--pending{background-color:#d4a3593d;border-bottom:1.5px solid rgba(212,163,89,.68)}.ink-hl-rect--active{background-color:#d4a3595c;border-bottom:2px solid #d4a359}.ink-sel-handle{position:absolute;width:44px;height:44px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:ew-resize;box-sizing:border-box;z-index:3}.ink-sel-handle[hidden]{display:none!important}.ink-sel-handle--start{margin-left:-34px}.ink-sel-handle--end{margin-left:-10px}.ink-sel-handle-pin{position:absolute;bottom:44px;width:2px;height:var(--ink-handle-line-h, 20px);background-color:#d4a359;border-radius:1px;pointer-events:none}.ink-sel-handle--start .ink-sel-handle-pin{right:9px}.ink-sel-handle--end .ink-sel-handle-pin{left:9px}.ink-sel-handle-drop{position:absolute;top:2px;width:18px;height:18px;background-color:#d4a359;border:2px solid #fffdf9;box-shadow:0 2px 6px #00000057;box-sizing:border-box;pointer-events:none;transition:transform .12s cubic-bezier(.22,1,.36,1),box-shadow .12s cubic-bezier(.22,1,.36,1)}.ink-sel-handle--start .ink-sel-handle-drop{right:9px;border-radius:50% 0 50% 50%}.ink-sel-handle--end .ink-sel-handle-drop{left:9px;border-radius:0 50% 50%}.ink-sel-handle--dragging .ink-sel-handle-drop{transform:scale(1.16);box-shadow:0 0 0 4px #d4a35952,0 3px 10px #0006}.ink-floor-actions{display:inline-flex;align-items:center;gap:2px}.ink-floor-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:6px;background:transparent;color:inherit;opacity:.72;cursor:pointer;transition:opacity .15s cubic-bezier(.22,1,.36,1),background-color .15s cubic-bezier(.22,1,.36,1),color .15s cubic-bezier(.22,1,.36,1)}.ink-floor-btn:hover{opacity:1;background-color:#d4a35924;color:#d4a359}.ink-floor-btn.ink-floor-btn--active{opacity:1;background-color:#d4a35933;color:#d4a359}.ink-floor-btn svg{width:15px;height:15px;display:block;pointer-events:none}.ink-card-host,.ink-bar-host{display:block;margin:10px 0}@media(pointer:coarse),(max-width:768px){.ink-floor-btn{min-width:44px;min-height:44px}}@media(prefers-reduced-motion:reduce){.ink-sel-handle-drop,.ink-floor-btn{transition:none!important}}", Br = "inkframe-host-styles", Jr = [
  { id: "tokens", css: rh },
  { id: "components", css: `${sh}
${lh}` }
];
let eo = null;
const Gl = /* @__PURE__ */ new Map();
function nu() {
  var e;
  return typeof CSSStyleSheet < "u" && typeof ((e = CSSStyleSheet.prototype) == null ? void 0 : e.replaceSync) == "function";
}
function iu(e) {
  const t = new CSSStyleSheet();
  return t.replaceSync(e), t;
}
function ch() {
  if (!nu()) return null;
  if (!eo)
    try {
      eo = Jr.map((e) => iu(e.css));
    } catch {
      return eo = null, null;
    }
  return eo;
}
function uh(e) {
  if (!nu()) return null;
  const t = Gl.get(e);
  if (t) return t;
  try {
    const n = iu(e);
    return Gl.set(e, n), n;
  } catch {
    return null;
  }
}
function ql(e, t, n) {
  if (e.querySelector(`style[data-inkframe-style="${t}"]`)) return;
  const a = (e.ownerDocument ?? document).createElement("style");
  a.setAttribute("data-inkframe-style", t), a.textContent = n, e.prepend(a);
}
function fh(e, t) {
  const n = t ? (Array.isArray(t) ? t : [t]).filter((o) => o.length > 0) : [], i = ch();
  if (i !== null && "adoptedStyleSheets" in e && Array.isArray(e.adoptedStyleSheets))
    try {
      const o = [...i];
      for (const d of n) {
        const f = uh(d);
        f && o.push(f);
      }
      const r = Array.from(e.adoptedStyleSheets);
      let s = !1;
      for (const d of o)
        r.includes(d) || (r.push(d), s = !0);
      return s && (e.adoptedStyleSheets = r), "adopted";
    } catch {
    }
  for (let o = Jr.length - 1; o >= 0; o -= 1) {
    const r = Jr[o];
    r && ql(e, r.id, r.css);
  }
  return n.forEach((o, r) => {
    ql(e, `extra-${r}`, o);
  }), "fallback";
}
function Rs(e = document) {
  const t = e.getElementById(Br);
  if (t && t.tagName === "STYLE")
    return t;
  const n = e.createElement("style");
  return n.id = Br, n.textContent = dh, (e.head ?? e.documentElement).appendChild(n), n;
}
function ph(e = document) {
  var t;
  (t = e.getElementById(Br)) == null || t.remove();
}
function mh(e) {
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
function gh({ r: e, g: t, b: n }) {
  return (0.299 * e + 0.587 * t + 0.114 * n) / 255;
}
function hh(e, t) {
  const n = [
    e.querySelector("#chat"),
    e.body,
    e.documentElement
  ];
  for (const i of n)
    if (i)
      try {
        const a = t.getComputedStyle(i).backgroundColor, o = mh(a);
        if (o)
          return gh(o) >= 0.55 ? "light" : "dark";
      } catch {
      }
  return null;
}
function Go(e, t) {
  if (e === "dark" || e === "light") return e;
  const n = (t == null ? void 0 : t.doc) ?? (typeof document < "u" ? document : void 0), i = (t == null ? void 0 : t.win) ?? (typeof window < "u" ? window : void 0);
  if (n && i) {
    const a = hh(n, i);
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
const qo = /* @__PURE__ */ me("auto"), Ls = /* @__PURE__ */ me("dark"), Io = /* @__PURE__ */ new Set();
function Yo(e, t) {
  e.setAttribute("data-theme", t);
}
function $o(e, t) {
  qo.value = e;
  const n = Go(e, t);
  Ls.value = n;
  for (const i of Io)
    Yo(i, n);
  return n;
}
function kh(e) {
  const t = Go(qo.value, e);
  Ls.value = t;
  for (const n of Io)
    Yo(n, t);
  return t;
}
function vh(e, t) {
  const n = Go(qo.value, t);
  return Ls.value = n, Yo(e, n), Io.add(e), () => {
    Io.delete(e);
  };
}
function bh(e) {
  const t = typeof document < "u" ? document : void 0, n = typeof window < "u" ? window : void 0, i = [], a = () => {
    qo.value === "auto" && kh({ doc: t, win: n });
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
const yh = 229;
function Ua(e) {
  return !!(e.isComposing || e.key === "Process" || e.keyCode === yh);
}
function xh(e) {
  if (!e || typeof e != "object") return !1;
  const t = e, n = typeof t.tagName == "string" ? t.tagName.toUpperCase() : "";
  if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || t.isContentEditable) return !0;
  if (typeof t.getAttribute == "function") {
    const i = t.getAttribute("contenteditable");
    if (i !== null && i !== "false") return !0;
  }
  return !1;
}
function Ea(e, t) {
  var n, i;
  return (t == null ? void 0 : t.stopPropagation) !== !1 && e.stopPropagation(), Ua(e) ? !1 : (e.key === "Enter" ? (n = t == null ? void 0 : t.onEnter) == null || n.call(t, e) : e.key === "Escape" && ((i = t == null ? void 0 : t.onEscape) == null || i.call(t, e)), !0);
}
function wh(e) {
  const t = (n) => {
    const i = n, o = (typeof i.composedPath == "function" ? i.composedPath() : [])[0] ?? i.target;
    xh(o) && i.stopPropagation();
  };
  return e.addEventListener("keydown", t), e.addEventListener("keyup", t), e.addEventListener("keypress", t), () => {
    e.removeEventListener("keydown", t), e.removeEventListener("keyup", t), e.removeEventListener("keypress", t);
  };
}
function au(e = {}) {
  var s;
  const t = ((s = e.env) == null ? void 0 : s.doc) ?? document, n = e.host ?? t.createElement(e.tagName ?? "div");
  e.id && (n.id = e.id), e.className && (n.className = e.className);
  const i = n.shadowRoot ?? n.attachShadow({ mode: "open" });
  fh(i, e.extraCss);
  let a = i.querySelector("[data-inkframe-mount]");
  a || (a = t.createElement("div"), a.setAttribute("data-inkframe-mount", "true"), i.appendChild(a));
  let o = null;
  e.theme && e.theme !== "auto" ? Yo(n, Go(e.theme, e.env)) : o = vh(n, e.env);
  const r = e.guardInputs === !1 ? null : wh(i);
  return {
    host: n,
    shadowRoot: i,
    mountTarget: a,
    dispose() {
      o == null || o(), r == null || r();
    }
  };
}
const Yl = "http://www.w3.org/2000/svg", Wr = /* @__PURE__ */ new WeakMap();
function _h(e, t) {
  const n = e.createElementNS(Yl, "svg");
  n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "1.65"), n.setAttribute("stroke-linecap", "round"), n.setAttribute("stroke-linejoin", "round"), n.setAttribute("aria-hidden", "true");
  for (const i of t) {
    const a = e.createElementNS(Yl, "path");
    a.setAttribute("d", i), n.appendChild(a);
  }
  return n;
}
const Sh = [
  "m9 11-6 6v3h9l3-3",
  "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"
], Ch = [
  "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  "M20 3v4",
  "M22 5h-4",
  "M4 17v2",
  "M5 18H3"
];
function Ih(e) {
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
function Xl(e, t, n, i, a) {
  const o = e.createElement("button");
  return o.type = "button", o.className = "ink-floor-btn", o.title = n, o.setAttribute("aria-label", n), o.setAttribute("data-inkframe-action", t), o.setAttribute("data-inkframe-ignore", "true"), o.appendChild(_h(e, i)), o.addEventListener("click", (r) => {
    r.stopPropagation();
    const s = Wr.get(a);
    s && (t === "annotate" ? s.handlers.onAnnotate(s.messageId, s.mesEl) : s.handlers.onAutoSelect(s.messageId, s.mesEl));
  }), o;
}
function $h(e, t, n) {
  const i = e.ownerDocument ?? document;
  Rs(i);
  const { container: a, prepend: o } = Ih(e), r = e.querySelector(
    '.ink-floor-actions[data-inkframe-ignore="true"]'
  );
  if (r)
    return Wr.set(r, { messageId: t, mesEl: e, handlers: n }), r.parentElement !== a && (o ? a.prepend(r) : a.appendChild(r)), r;
  const s = i.createElement("span");
  s.className = "ink-floor-actions", s.setAttribute("data-inkframe-ignore", "true"), Wr.set(s, { messageId: t, mesEl: e, handlers: n });
  const d = Xl(
    i,
    "annotate",
    "标注选句配图",
    Sh,
    s
  ), f = Xl(
    i,
    "auto-select",
    "AI 选句配图",
    Ch,
    s
  );
  return s.append(d, f), o ? a.prepend(s) : a.appendChild(s), s;
}
const Ph = ["width", "height", "stroke-width", "role", "aria-label", "aria-hidden"], Ah = ["d", "fill"], Eh = ["cx", "cy", "r", "fill"], Th = ["x", "y", "width", "height", "rx", "ry", "fill"], Mh = ["x1", "y1", "x2", "y2"], Nh = ["points"], Oh = ["points", "fill"], zh = {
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
}, Z = /* @__PURE__ */ We({
  __name: "SvgIcon",
  props: {
    name: {},
    size: { default: 16 },
    strokeWidth: { default: 1.65 },
    ariaLabel: {}
  },
  setup(e) {
    const t = e, n = fe(() => zh[t.name] ?? []), i = fe(
      () => typeof t.size == "number" ? `${t.size}px` : t.size
    );
    return (a, o) => (w(), E("svg", {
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
      (w(!0), E(we, null, ze(n.value, (r, s) => (w(), E(we, { key: s }, [
        r.tag === "path" ? (w(), E("path", {
          key: 0,
          d: r.d,
          fill: r.fill
        }, null, 8, Ah)) : r.tag === "circle" ? (w(), E("circle", {
          key: 1,
          cx: r.cx,
          cy: r.cy,
          r: r.r,
          fill: r.fill
        }, null, 8, Eh)) : r.tag === "rect" ? (w(), E("rect", {
          key: 2,
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
          rx: r.rx,
          ry: r.ry,
          fill: r.fill
        }, null, 8, Th)) : r.tag === "line" ? (w(), E("line", {
          key: 3,
          x1: r.x1,
          y1: r.y1,
          x2: r.x2,
          y2: r.y2
        }, null, 8, Mh)) : r.tag === "polyline" ? (w(), E("polyline", {
          key: 4,
          points: r.points
        }, null, 8, Nh)) : r.tag === "polygon" ? (w(), E("polygon", {
          key: 5,
          points: r.points,
          fill: r.fill
        }, null, 8, Oh)) : Y("", !0)
      ], 64))), 128))
    ], 8, Ph));
  }
}), Rh = ["type", "disabled", "aria-busy", "aria-label", "title"], Lh = {
  key: 0,
  class: "ink-spinner",
  "aria-hidden": "true"
}, ae = /* @__PURE__ */ We({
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
    return (o, r) => (w(), E("button", {
      type: e.type,
      class: pe(["ink-btn", [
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
      e.loading ? (w(), E("span", Lh)) : Y("", !0),
      !e.loading || !e.iconOnly ? Dn(o.$slots, "default", {}, void 0, void 0, 1) : Y("", !0)
    ], 10, Rh));
  }
}), Dh = { class: "ink-field" }, Uh = ["for"], Vh = ["id", "disabled", "aria-expanded", "aria-invalid", "aria-activedescendant"], jh = ["src"], Hh = {
  key: 0,
  class: "ink-select-empty"
}, Fh = {
  key: 0,
  class: "ink-select-group-label",
  role: "presentation"
}, Bh = ["id", "data-option-index", "disabled", "aria-selected", "aria-disabled", "onMouseenter", "onClick"], Jh = ["src", "onError"], Wh = { class: "ink-select-option-main" }, Kh = { class: "ink-select-option-label" }, Gh = {
  key: 0,
  class: "ink-select-option-subtitle"
}, qh = {
  key: 1,
  class: "ink-field-footer"
}, Yh = {
  key: 0,
  class: "ink-field-error"
}, Xh = {
  key: 1,
  class: "ink-field-hint"
};
let Qh = 1;
const qe = /* @__PURE__ */ We({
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
    const n = e, i = t, a = `ink-select-${Qh++}`, o = fe(() => n.id ?? `${a}-trigger`), r = `${a}-listbox`, s = /* @__PURE__ */ me(null), d = /* @__PURE__ */ me(null), f = /* @__PURE__ */ me(null), c = /* @__PURE__ */ me(!1), u = /* @__PURE__ */ me(-1), m = /* @__PURE__ */ mt({});
    function k(M) {
      return !!(M && !m[M]);
    }
    function T(M) {
      M && (m[M] = !0);
    }
    const S = fe(() => {
      const M = [], N = /* @__PURE__ */ new Map(), V = [];
      for (const te of n.options) {
        const de = te.group ?? null;
        let ke = N.get(de);
        ke || (ke = [], N.set(de, ke), V.push(de)), ke.push(te);
      }
      for (const te of V) {
        const de = N.get(te);
        de && M.push(...de);
      }
      return M;
    }), C = fe(() => {
      const M = [];
      let N;
      return S.value.forEach((V, te) => {
        const de = V.group ?? null;
        (de !== N || M.length === 0) && (N = de, M.push({ group: de, items: [] }));
        const ke = M[M.length - 1];
        ke == null || ke.items.push({ option: V, flatIndex: te });
      }), M;
    }), R = fe(
      () => S.value.find((M) => M.value === n.modelValue) ?? null
    );
    function $() {
      return S.value.findIndex((M) => !M.disabled);
    }
    function U() {
      var M;
      for (let N = S.value.length - 1; N >= 0; N -= 1)
        if (!((M = S.value[N]) != null && M.disabled)) return N;
      return -1;
    }
    function J(M, N) {
      var de;
      const V = S.value.length;
      if (V === 0) return -1;
      let te = M;
      for (let ke = 0; ke < V; ke += 1)
        if (te = (te + N + V) % V, !((de = S.value[te]) != null && de.disabled)) return te;
      return -1;
    }
    function B() {
      Uo(() => {
        const M = f.value;
        if (!M || u.value < 0) return;
        const N = M.querySelector(
          `[data-option-index="${u.value}"]`
        );
        N && typeof N.scrollIntoView == "function" && N.scrollIntoView({ block: "nearest" });
      });
    }
    function L(M) {
      if (n.disabled) return;
      c.value = !0;
      const N = S.value.findIndex(
        (V) => V.value === n.modelValue && !V.disabled
      );
      N >= 0 ? u.value = N : M === -1 ? u.value = U() : u.value = $(), B();
    }
    function F(M = !1) {
      var N;
      c.value && (c.value = !1, u.value = -1, M && ((N = d.value) == null || N.focus()));
    }
    function q() {
      c.value ? F() : L();
    }
    function ee(M) {
      M.disabled || (i("update:modelValue", M.value), i("change", M.value), F(!0));
    }
    function K(M) {
      if (!n.disabled) {
        if (Ua(M)) {
          M.stopPropagation();
          return;
        }
        switch (M.key) {
          case "ArrowDown":
            M.preventDefault(), M.stopPropagation(), c.value ? (u.value = J(u.value, 1), B()) : L(1);
            break;
          case "ArrowUp":
            M.preventDefault(), M.stopPropagation(), c.value ? (u.value = J(
              u.value < 0 ? 0 : u.value,
              -1
            ), B()) : L(-1);
            break;
          case "Home":
            c.value && (M.preventDefault(), M.stopPropagation(), u.value = $(), B());
            break;
          case "End":
            c.value && (M.preventDefault(), M.stopPropagation(), u.value = U(), B());
            break;
          case "Enter":
          case " ":
            if (M.preventDefault(), M.stopPropagation(), !c.value)
              L();
            else if (u.value >= 0) {
              const N = S.value[u.value];
              N && !N.disabled && ee(N);
            }
            break;
          case "Escape":
            c.value && (M.preventDefault(), M.stopPropagation(), F(!0));
            break;
          case "Tab":
            c.value && F(!1);
            break;
          default:
            Ea(M);
            break;
        }
      }
    }
    let G = null;
    function W(M) {
      const N = s.value;
      if (!N) return;
      const V = typeof M.composedPath == "function" ? M.composedPath() : [];
      if (V.length > 0) {
        if (V.includes(N)) return;
      } else if (M.target instanceof Node && N.contains(M.target))
        return;
      F(!1);
    }
    function ne() {
      G == null || G();
      const M = s.value, N = M == null ? void 0 : M.getRootNode(), V = /* @__PURE__ */ new Set();
      N && (N instanceof ShadowRoot || N instanceof Document) && V.add(N), typeof document < "u" && V.add(document);
      for (const te of V)
        te.addEventListener("pointerdown", W, !0), te.addEventListener("mousedown", W, !0);
      G = () => {
        for (const te of V)
          te.removeEventListener("pointerdown", W, !0), te.removeEventListener("mousedown", W, !0);
        G = null;
      };
    }
    return yn(c, (M) => {
      M ? ne() : G == null || G();
    }), wn(() => {
      G == null || G();
    }), (M, N) => {
      var V, te;
      return w(), E("div", Dh, [
        e.label ? (w(), E("label", {
          key: 0,
          for: o.value,
          class: "ink-field-label"
        }, H(e.label), 9, Uh)) : Y("", !0),
        l("div", {
          ref_key: "containerRef",
          ref: s,
          class: "ink-select",
          onKeydown: K
        }, [
          l("button", {
            id: o.value,
            ref_key: "triggerRef",
            ref: d,
            type: "button",
            role: "combobox",
            class: pe(["ink-select-trigger", [
              `ink-select-trigger--${e.size}`,
              {
                "ink-select-trigger--open": c.value,
                "ink-select-trigger--error": !!e.error
              }
            ]]),
            disabled: e.disabled,
            "aria-expanded": c.value ? "true" : "false",
            "aria-haspopup": "listbox",
            "aria-controls": r,
            "aria-invalid": e.error ? "true" : void 0,
            "aria-activedescendant": c.value && u.value >= 0 ? `${a}-opt-${u.value}` : void 0,
            onClick: q
          }, [
            k((V = R.value) == null ? void 0 : V.thumbnail) ? (w(), E("img", {
              key: 0,
              class: "ink-select-thumb",
              src: (te = R.value) == null ? void 0 : te.thumbnail,
              alt: "",
              onError: N[0] || (N[0] = (de) => {
                var ke;
                return T((ke = R.value) == null ? void 0 : ke.thumbnail);
              })
            }, null, 40, jh)) : Y("", !0),
            l("span", {
              class: pe(["ink-select-value", { "ink-select-placeholder": !R.value }])
            }, H(R.value ? R.value.label : e.placeholder), 3),
            b(Z, {
              name: "chevron-down",
              size: 15,
              class: "ink-select-chevron"
            })
          ], 10, Vh),
          b(xs, { name: "ink-dropdown" }, {
            default: Q(() => [
              c.value ? (w(), E("div", {
                key: 0,
                id: r,
                ref_key: "menuRef",
                ref: f,
                role: "listbox",
                class: "ink-select-menu"
              }, [
                S.value.length === 0 ? (w(), E("div", Hh, H(e.emptyText), 1)) : (w(!0), E(we, { key: 1 }, ze(C.value, (de, ke) => (w(), E(we, {
                  key: de.group ?? `ungrouped-${ke}`
                }, [
                  de.group ? (w(), E("div", Fh, H(de.group), 1)) : Y("", !0),
                  (w(!0), E(we, null, ze(de.items, (ye) => (w(), E("button", {
                    id: `${a}-opt-${ye.flatIndex}`,
                    key: String(ye.option.value),
                    type: "button",
                    role: "option",
                    class: pe(["ink-select-option", {
                      "ink-select-option--selected": ye.option.value === e.modelValue,
                      "ink-select-option--active": ye.flatIndex === u.value,
                      "ink-select-option--disabled": !!ye.option.disabled
                    }]),
                    "data-option-index": ye.flatIndex,
                    disabled: ye.option.disabled,
                    "aria-selected": ye.option.value === e.modelValue ? "true" : "false",
                    "aria-disabled": ye.option.disabled ? "true" : void 0,
                    onMouseenter: (Se) => !ye.option.disabled && (u.value = ye.flatIndex),
                    onClick: (Se) => ee(ye.option)
                  }, [
                    k(ye.option.thumbnail) ? (w(), E("img", {
                      key: 0,
                      class: "ink-select-thumb",
                      src: ye.option.thumbnail,
                      alt: "",
                      loading: "lazy",
                      onError: (Se) => T(ye.option.thumbnail)
                    }, null, 40, Jh)) : Y("", !0),
                    l("span", Wh, [
                      l("span", Kh, H(ye.option.label), 1),
                      ye.option.subtitle ? (w(), E("span", Gh, H(ye.option.subtitle), 1)) : Y("", !0)
                    ]),
                    ye.option.value === e.modelValue ? (w(), Ie(Z, {
                      key: 1,
                      name: "check",
                      size: 14,
                      class: "ink-select-option-check"
                    })) : Y("", !0)
                  ], 42, Bh))), 128))
                ], 64))), 128))
              ], 512)) : Y("", !0)
            ]),
            _: 1
          })
        ], 544),
        e.error || e.hint ? (w(), E("div", qh, [
          e.error ? (w(), E("span", Yh, H(e.error), 1)) : e.hint ? (w(), E("span", Xh, H(e.hint), 1)) : Y("", !0)
        ])) : Y("", !0)
      ]);
    };
  }
}), Zh = {
  key: 0,
  class: "ink-switch-text"
}, ek = {
  key: 0,
  class: "ink-switch-label"
}, tk = {
  key: 1,
  class: "ink-switch-desc"
}, nk = ["id", "disabled", "aria-checked", "aria-label"], an = /* @__PURE__ */ We({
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
    return (r, s) => (w(), E("div", {
      class: pe(["ink-switch", {
        "ink-switch--disabled": e.disabled,
        "ink-switch--compact": !e.label && !e.description
      }]),
      onClick: a
    }, [
      e.label || e.description ? (w(), E("div", Zh, [
        e.label ? (w(), E("span", ek, H(e.label), 1)) : Y("", !0),
        e.description ? (w(), E("span", tk, H(e.description), 1)) : Y("", !0)
      ])) : Y("", !0),
      l("button", {
        id: e.id,
        type: "button",
        role: "switch",
        class: "ink-switch-control",
        disabled: e.disabled,
        "aria-checked": e.modelValue ? "true" : "false",
        "aria-label": e.label ? void 0 : "切换开关",
        onClick: tt(a, ["stop"]),
        onKeydown: o
      }, [
        l("span", {
          class: pe(["ink-switch-track", { "ink-switch-track--checked": e.modelValue }])
        }, [...s[0] || (s[0] = [
          l("span", { class: "ink-switch-thumb" }, null, -1)
        ])], 2)
      ], 40, nk)
    ], 2));
  }
}), ik = { class: "ink-field" }, ak = ["for"], ok = {
  key: 0,
  class: "ink-input-affix"
}, rk = ["id", "type", "value", "placeholder", "disabled", "readonly", "maxlength", "min", "max", "step", "autocomplete", "aria-invalid"], sk = ["disabled", "aria-label", "title"], lk = {
  key: 2,
  class: "ink-input-affix"
}, dk = {
  key: 1,
  class: "ink-field-footer"
}, ck = {
  key: 0,
  class: "ink-field-error"
}, uk = {
  key: 1,
  class: "ink-field-hint"
}, fk = {
  key: 2,
  class: "ink-field-count"
}, $e = /* @__PURE__ */ We({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = cs(n, null), r = /* @__PURE__ */ me(!1), s = fe(() => i.type === "password" ? r.value ? "text" : "password" : i.type), d = fe(() => String(i.modelValue ?? "")), f = fe(() => !i.showCount && i.maxlength === void 0 ? "" : i.maxlength !== void 0 ? `${d.value.length}/${i.maxlength}` : String(d.value.length));
    function c(T) {
      const S = T.target;
      a("update:modelValue", S.value);
    }
    function u(T) {
      Ea(T, {
        onEnter: (S) => a("enter", S),
        onEscape: (S) => {
          a("escape", S), o == null || o();
        }
      });
    }
    function m(T) {
      Ea(T);
    }
    function k() {
      i.disabled || (r.value = !r.value);
    }
    return (T, S) => (w(), E("div", ik, [
      e.label ? (w(), E("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, H(e.label), 9, ak)) : Y("", !0),
      l("div", {
        class: pe(["ink-input-wrap", [
          `ink-input-wrap--${e.size}`,
          {
            "ink-input-wrap--error": !!e.error,
            "ink-input-wrap--disabled": e.disabled
          }
        ]])
      }, [
        T.$slots.prefix ? (w(), E("span", ok, [
          Dn(T.$slots, "prefix")
        ])) : Y("", !0),
        l("input", {
          id: e.id,
          class: "ink-input",
          type: s.value,
          value: d.value,
          placeholder: e.placeholder,
          disabled: e.disabled,
          readonly: e.readonly,
          maxlength: e.maxlength,
          min: e.min,
          max: e.max,
          step: e.step,
          autocomplete: e.autocomplete,
          "aria-invalid": e.error ? "true" : void 0,
          onInput: c,
          onKeydown: u,
          onKeyup: m,
          onKeypress: m,
          onFocus: S[0] || (S[0] = (C) => a("focus", C)),
          onBlur: S[1] || (S[1] = (C) => a("blur", C))
        }, null, 40, rk),
        e.type === "password" ? (w(), E("button", {
          key: 1,
          type: "button",
          class: "ink-input-toggle",
          disabled: e.disabled,
          "aria-label": r.value ? "隐藏密钥" : "显示密钥",
          title: r.value ? "隐藏" : "显示",
          onClick: k
        }, [
          b(Z, {
            name: r.value ? "eye-off" : "eye",
            size: 15
          }, null, 8, ["name"])
        ], 8, sk)) : Y("", !0),
        T.$slots.suffix ? (w(), E("span", lk, [
          Dn(T.$slots, "suffix")
        ])) : Y("", !0)
      ], 2),
      e.error || e.hint || f.value ? (w(), E("div", dk, [
        e.error ? (w(), E("span", ck, H(e.error), 1)) : e.hint ? (w(), E("span", uk, H(e.hint), 1)) : Y("", !0),
        f.value ? (w(), E("span", fk, H(f.value), 1)) : Y("", !0)
      ])) : Y("", !0)
    ]));
  }
}), pk = { class: "ink-field" }, mk = ["for"], gk = ["id", "value", "placeholder", "disabled", "readonly", "rows", "maxlength", "aria-invalid"], hk = {
  key: 1,
  class: "ink-field-footer"
}, kk = {
  key: 0,
  class: "ink-field-error"
}, vk = {
  key: 1,
  class: "ink-field-hint"
}, bk = {
  key: 2,
  class: "ink-field-count"
}, nt = /* @__PURE__ */ We({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = cs(n, null), r = fe(() => {
      if (!i.showCount && i.maxlength === void 0) return "";
      const c = (i.modelValue ?? "").length;
      return i.maxlength !== void 0 ? `${c}/${i.maxlength}` : String(c);
    });
    function s(c) {
      const u = c.target;
      a("update:modelValue", u.value);
    }
    function d(c) {
      Ea(c, {
        onEscape: (u) => {
          a("escape", u), o == null || o();
        }
      });
    }
    function f(c) {
      Ea(c);
    }
    return (c, u) => (w(), E("div", pk, [
      e.label ? (w(), E("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, H(e.label), 9, mk)) : Y("", !0),
      l("div", {
        class: pe(["ink-textarea-wrap", {
          "ink-textarea-wrap--error": !!e.error,
          "ink-textarea-wrap--disabled": e.disabled
        }])
      }, [
        l("textarea", {
          id: e.id,
          class: pe(["ink-textarea", [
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
          onKeydown: d,
          onKeyup: f,
          onKeypress: f,
          onFocus: u[0] || (u[0] = (m) => a("focus", m)),
          onBlur: u[1] || (u[1] = (m) => a("blur", m))
        }, null, 42, gk)
      ], 2),
      e.error || e.hint || r.value ? (w(), E("div", hk, [
        e.error ? (w(), E("span", kk, H(e.error), 1)) : e.hint ? (w(), E("span", vk, H(e.hint), 1)) : Y("", !0),
        r.value ? (w(), E("span", bk, H(r.value), 1)) : Y("", !0)
      ])) : Y("", !0)
    ]));
  }
});
let yk = 1;
const Po = [], Xo = /* @__PURE__ */ me(null);
let yi = null;
function ou() {
  if (yi) return;
  const e = Po.shift() ?? null;
  yi = e, Xo.value = e ? {
    id: e.id,
    title: e.title,
    message: e.message,
    confirmText: e.confirmText,
    cancelText: e.cancelText,
    danger: e.danger
  } : null;
}
const wt = /* @__PURE__ */ xa(Xo);
function to(e) {
  const t = yi;
  t && (yi = null, Xo.value = null, t.resolve(e), ou());
}
function xk() {
  if (yi) {
    const e = yi;
    yi = null, Xo.value = null, e.resolve(!1);
  }
  for (; Po.length > 0; ) {
    const e = Po.shift();
    e == null || e.resolve(!1);
  }
}
function Ai() {
  function e(t) {
    const n = typeof t == "string" ? { title: "确认操作", message: t } : t;
    return new Promise((i) => {
      Po.push({
        id: yk++,
        title: n.title,
        message: n.message,
        confirmText: n.confirmText ?? (n.danger ? "确认删除" : "确认"),
        cancelText: n.cancelText ?? "取消",
        danger: !!n.danger,
        resolve: i
      }), ou();
    });
  }
  return { confirm: e };
}
const wk = ["aria-label"], _k = {
  key: 0,
  class: "ink-modal-header"
}, Sk = { class: "ink-modal-heading" }, Ck = {
  key: 0,
  class: "ink-modal-title"
}, Ik = {
  key: 1,
  class: "ink-modal-subtitle"
}, $k = { class: "ink-modal-body" }, Pk = {
  key: 1,
  class: "ink-modal-footer"
}, Ak = /* @__PURE__ */ We({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = /* @__PURE__ */ me(null);
    function r() {
      a("update:open", !1), a("close");
    }
    function s() {
      !i.open || !i.closeOnEsc || wt.value || r();
    }
    Vf(n, s);
    function d(m) {
      i.closeOnBackdrop && m.target === m.currentTarget && r();
    }
    function f(m) {
      !i.open || !i.closeOnEsc || m.key === "Escape" && (Ua(m) || wt.value || (m.preventDefault(), m.stopPropagation(), r()));
    }
    let c = null;
    function u() {
      var S;
      c == null || c();
      const m = (S = o.value) == null ? void 0 : S.getRootNode(), k = m instanceof ShadowRoot || m instanceof Document ? m : document, T = (C) => f(C);
      k.addEventListener("keydown", T), c = () => {
        k.removeEventListener("keydown", T), c = null;
      };
    }
    return yn(
      () => i.open,
      (m) => {
        m ? Uo(() => {
          var k;
          u(), (k = o.value) == null || k.focus({ preventScroll: !0 });
        }) : c == null || c();
      },
      { immediate: !0 }
    ), wn(() => {
      c == null || c();
    }), (m, k) => (w(), Ie(xs, { name: "ink-modal" }, {
      default: Q(() => [
        e.open ? (w(), E("div", {
          key: 0,
          class: "ink-modal-backdrop",
          onClick: d
        }, [
          l("div", {
            ref_key: "panelRef",
            ref: o,
            role: "dialog",
            "aria-modal": "true",
            "aria-label": e.title,
            tabindex: "-1",
            class: pe(["ink-modal", `ink-modal--${e.width}`]),
            onKeydown: f
          }, [
            k[0] || (k[0] = l("div", {
              class: "ink-modal-handle",
              "aria-hidden": "true"
            }, null, -1)),
            m.$slots.header || e.title || e.showClose ? (w(), E("div", _k, [
              Dn(m.$slots, "header", {}, () => [
                l("div", Sk, [
                  e.title ? (w(), E("h2", Ck, H(e.title), 1)) : Y("", !0),
                  e.subtitle ? (w(), E("p", Ik, H(e.subtitle), 1)) : Y("", !0)
                ])
              ]),
              e.showClose ? (w(), E("button", {
                key: 0,
                type: "button",
                class: "ink-modal-close",
                "aria-label": "关闭弹窗",
                onClick: r
              }, [
                b(Z, {
                  name: "close",
                  size: 17
                })
              ])) : Y("", !0)
            ])) : Y("", !0),
            l("div", $k, [
              Dn(m.$slots, "default")
            ]),
            m.$slots.footer ? (w(), E("div", Pk, [
              Dn(m.$slots, "footer")
            ])) : Y("", !0)
          ], 42, wk)
        ])) : Y("", !0)
      ]),
      _: 3
    }));
  }
}), Ek = ["aria-label"], Tk = { class: "ink-confirm-header" }, Mk = { class: "ink-confirm-title" }, Nk = { class: "ink-confirm-message" }, Ok = { class: "ink-confirm-actions" }, zk = /* @__PURE__ */ We({
  __name: "InkConfirm",
  setup(e) {
    const t = /* @__PURE__ */ me(null);
    function n(r) {
      r.target === r.currentTarget && to(!1);
    }
    function i(r) {
      wt.value && (Ua(r) || r.key === "Escape" && (r.preventDefault(), r.stopPropagation(), to(!1)));
    }
    let a = null;
    function o() {
      var f;
      a == null || a();
      const r = (f = t.value) == null ? void 0 : f.getRootNode(), s = r instanceof ShadowRoot || r instanceof Document ? r : document, d = (c) => i(c);
      s.addEventListener("keydown", d), a = () => {
        s.removeEventListener("keydown", d), a = null;
      };
    }
    return yn(
      wt,
      (r) => {
        r ? Uo(() => {
          var s;
          o(), (s = t.value) == null || s.focus({ preventScroll: !0 });
        }) : a == null || a();
      },
      { immediate: !0 }
    ), wn(() => {
      a == null || a();
    }), (r, s) => (w(), Ie(xs, { name: "ink-modal" }, {
      default: Q(() => [
        p(wt) ? (w(), E("div", {
          key: 0,
          class: "ink-confirm-backdrop",
          onClick: n
        }, [
          l("div", {
            ref_key: "dialogRef",
            ref: t,
            role: "alertdialog",
            "aria-modal": "true",
            "aria-label": p(wt).title,
            tabindex: "-1",
            class: "ink-confirm",
            onKeydown: i
          }, [
            l("div", Tk, [
              l("span", {
                class: pe(["ink-confirm-badge", { "ink-confirm-badge--danger": p(wt).danger }])
              }, [
                b(Z, {
                  name: p(wt).danger ? "alert" : "info",
                  size: 18
                }, null, 8, ["name"])
              ], 2),
              l("h3", Mk, H(p(wt).title), 1)
            ]),
            l("p", Nk, H(p(wt).message), 1),
            l("div", Ok, [
              b(ae, {
                variant: "ghost",
                onClick: s[0] || (s[0] = (d) => p(to)(!1))
              }, {
                default: Q(() => [
                  Ce(H(p(wt).cancelText), 1)
                ]),
                _: 1
              }),
              b(ae, {
                variant: p(wt).danger ? "danger" : "primary",
                onClick: s[1] || (s[1] = (d) => p(to)(!0))
              }, {
                default: Q(() => [
                  Ce(H(p(wt).confirmText), 1)
                ]),
                _: 1
              }, 8, ["variant"])
            ])
          ], 40, Ek)
        ])) : Y("", !0)
      ]),
      _: 1
    }));
  }
}), Rk = 5, Lk = 3200, Dk = 4500;
let Uk = 1;
const xi = /* @__PURE__ */ me([]), Ta = /* @__PURE__ */ new Map(), ru = /* @__PURE__ */ xa(xi);
function Ao(e) {
  const t = Ta.get(e);
  t !== void 0 && (clearTimeout(t), Ta.delete(e));
  const n = xi.value.findIndex((i) => i.id === e);
  n !== -1 && xi.value.splice(n, 1);
}
function su() {
  for (const e of Ta.values())
    clearTimeout(e);
  Ta.clear(), xi.value = [];
}
function na(e, t = "info") {
  const n = typeof e == "string" ? { message: e, type: t } : e, i = n.type ?? t, a = n.duration ?? (i === "error" ? Dk : Lk), o = Uk++, r = {
    id: o,
    message: n.message,
    type: i,
    duration: a
  };
  for (xi.value.push(r); xi.value.length > Rk; ) {
    const s = xi.value[0];
    if (!s) break;
    Ao(s.id);
  }
  if (a > 0) {
    const s = setTimeout(() => {
      Ao(o);
    }, a);
    Ta.set(o, s);
  }
  return o;
}
function _n() {
  return {
    toasts: ru,
    show: (e) => na(e, "info"),
    info: (e, t) => na({ message: e, type: "info", duration: t }),
    success: (e, t) => na({ message: e, type: "success", duration: t }),
    warning: (e, t) => na({ message: e, type: "warning", duration: t }),
    error: (e, t) => na({ message: e, type: "error", duration: t }),
    dismiss: Ao,
    clear: su
  };
}
const Vk = ["role"], jk = { class: "ink-toast-icon" }, Hk = { class: "ink-toast-message" }, Fk = ["onClick"], Bk = /* @__PURE__ */ We({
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
    return (n, i) => (w(), E("div", {
      class: pe(["ink-toast-region", `ink-toast-region--${e.position}`]),
      role: "region",
      "aria-label": "通知提示",
      "aria-live": "polite"
    }, [
      b(im, { name: "ink-toast" }, {
        default: Q(() => [
          (w(!0), E(we, null, ze(p(ru), (a) => (w(), E("div", {
            key: a.id,
            class: pe(["ink-toast", `ink-toast--${a.type}`]),
            role: a.type === "error" ? "alert" : "status"
          }, [
            l("span", jk, [
              b(Z, {
                name: t[a.type],
                size: 15
              }, null, 8, ["name"])
            ]),
            l("span", Hk, H(a.message), 1),
            l("button", {
              type: "button",
              class: "ink-toast-close",
              "aria-label": "关闭通知",
              onClick: (o) => p(Ao)(a.id)
            }, [
              b(Z, {
                name: "close",
                size: 13
              })
            ], 8, Fk)
          ], 10, Vk))), 128))
        ]),
        _: 1
      })
    ], 2));
  }
}), Jk = ["aria-orientation"], Wk = ["disabled", "aria-selected", "tabindex", "onClick", "onKeydown"], Kk = { class: "ink-tab-label" }, Gk = {
  key: 1,
  class: "ink-tab-badge"
}, lu = /* @__PURE__ */ We({
  __name: "InkTabs",
  props: {
    modelValue: {},
    tabs: {},
    orientation: { default: "horizontal" }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = /* @__PURE__ */ me([]), i = e, a = t;
    function o(s) {
      s.disabled || s.id === i.modelValue || (a("update:modelValue", s.id), a("change", s.id));
    }
    function r(s, d) {
      var k, T, S, C;
      const f = i.orientation === "vertical" ? "ArrowUp" : "ArrowLeft", c = i.orientation === "vertical" ? "ArrowDown" : "ArrowRight";
      let u = -1;
      const m = i.tabs.length;
      if (m !== 0) {
        if (s.key === c)
          for (let R = 1; R <= m; R += 1) {
            const $ = (d + R) % m;
            if (!((k = i.tabs[$]) != null && k.disabled)) {
              u = $;
              break;
            }
          }
        else if (s.key === f)
          for (let R = 1; R <= m; R += 1) {
            const $ = (d - R + m) % m;
            if (!((T = i.tabs[$]) != null && T.disabled)) {
              u = $;
              break;
            }
          }
        else if (s.key === "Home")
          u = i.tabs.findIndex((R) => !R.disabled);
        else if (s.key === "End") {
          for (let R = m - 1; R >= 0; R -= 1)
            if (!((S = i.tabs[R]) != null && S.disabled)) {
              u = R;
              break;
            }
        }
        if (u !== -1) {
          s.preventDefault(), s.stopPropagation();
          const R = i.tabs[u];
          R && (o(R), (C = n.value[u]) == null || C.focus());
        }
      }
    }
    return (s, d) => (w(), E("div", {
      role: "tablist",
      class: pe(["ink-tabs", `ink-tabs--${e.orientation}`]),
      "aria-orientation": e.orientation
    }, [
      (w(!0), E(we, null, ze(e.tabs, (f, c) => (w(), E("button", {
        key: f.id,
        ref_for: !0,
        ref: (u) => {
          n.value[c] = u;
        },
        type: "button",
        role: "tab",
        class: pe(["ink-tab", {
          "ink-tab--active": f.id === e.modelValue,
          "ink-tab--disabled": !!f.disabled
        }]),
        disabled: f.disabled,
        "aria-selected": f.id === e.modelValue ? "true" : "false",
        tabindex: f.id === e.modelValue ? 0 : -1,
        onClick: (u) => o(f),
        onKeydown: (u) => r(u, c)
      }, [
        f.icon ? (w(), Ie(Z, {
          key: 0,
          name: f.icon,
          size: 15
        }, null, 8, ["name"])) : Y("", !0),
        l("span", Kk, H(f.label), 1),
        f.badge !== void 0 && f.badge !== null && f.badge !== "" ? (w(), E("span", Gk, H(f.badge), 1)) : Y("", !0)
      ], 42, Wk))), 128))
    ], 10, Jk));
  }
}), qk = {
  class: "ink-empty-medallion",
  "aria-hidden": "true"
}, Yk = { class: "ink-empty-title" }, Xk = {
  key: 0,
  class: "ink-empty-desc"
}, Qk = {
  key: 1,
  class: "ink-empty-actions"
}, Zt = /* @__PURE__ */ We({
  __name: "InkEmptyState",
  props: {
    icon: { default: "sparkles" },
    title: {},
    description: {},
    compact: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (t, n) => (w(), E("div", {
      class: pe(["ink-empty", { "ink-empty--compact": e.compact }])
    }, [
      l("div", qk, [
        Dn(t.$slots, "icon", {}, () => [
          b(Z, {
            name: e.icon,
            size: e.compact ? 18 : 22
          }, null, 8, ["name", "size"])
        ])
      ]),
      l("h3", Yk, H(e.title), 1),
      e.description ? (w(), E("p", Xk, H(e.description), 1)) : Y("", !0),
      t.$slots.default || t.$slots.secondary ? (w(), E("div", Qk, [
        Dn(t.$slots, "default"),
        Dn(t.$slots, "secondary")
      ])) : Y("", !0)
    ], 2));
  }
}), Zk = ["data-ink-card-id"], ev = {
  key: 0,
  class: "ink-card-error",
  role: "alert"
}, tv = { class: "ink-card-error-body" }, nv = { class: "ink-card-error-content" }, iv = { class: "ink-card-error-message" }, av = { class: "ink-card-error-actions" }, ov = {
  key: 1,
  class: "ink-card-drift-banner",
  "data-ink-drift-banner": "",
  role: "status"
}, rv = { class: "ink-card-drift-body" }, sv = { class: "ink-card-drift-content" }, lv = {
  key: 0,
  class: "ink-card-drift-tags"
}, dv = { class: "ink-card-drift-tag-role" }, cv = ["title"], uv = {
  key: 0,
  class: "ink-card-drift-tag-flag"
}, fv = { class: "ink-card-drift-actions" }, pv = ["data-ink-phase"], mv = { class: "ink-card-skeleton-header" }, gv = { class: "ink-card-quote" }, hv = ["title"], kv = {
  key: 0,
  class: "ink-card-orphan-badge"
}, vv = { class: "ink-card-skeleton-center" }, bv = {
  class: "ink-card-skeleton-orb",
  "aria-hidden": "true"
}, yv = { class: "ink-card-skeleton-status" }, xv = { class: "ink-card-skeleton-meta" }, wv = { class: "ink-card-skeleton-footer" }, _v = { class: "ink-card-gallery-figure" }, Sv = ["src", "alt"], Cv = { class: "ink-card-quote-overlay" }, Iv = ["title"], $v = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Pv = {
  key: 0,
  class: "ink-card-busy-pill",
  role: "status",
  "aria-live": "polite"
}, Av = {
  class: "ink-card-counter-pill",
  "data-ink-counter": ""
}, Ev = {
  class: "ink-card-toolbar",
  role: "toolbar",
  "aria-label": "插图操作栏"
}, Tv = { class: "ink-card-tool-count" }, Mv = ["disabled"], Nv = ["title", "aria-label"], Ov = {
  key: 4,
  class: "ink-card-hidden",
  "data-ink-state": "hidden"
}, zv = { class: "ink-card-hidden-info" }, Rv = { class: "ink-card-quote" }, Lv = ["title"], Dv = { class: "ink-card-hidden-meta" }, Uv = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Vv = { class: "ink-card-hidden-actions" }, jv = {
  key: 5,
  class: "ink-card-draft",
  "data-ink-state": "draft"
}, Hv = { class: "ink-card-draft-head" }, Fv = { class: "ink-card-quote" }, Bv = ["title"], Jv = { class: "ink-card-draft-meta" }, Wv = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Kv = { class: "ink-card-badge ink-card-badge--accent" }, Gv = { class: "ink-card-badge" }, qv = { class: "ink-card-draft-actions" }, Yv = {
  key: 6,
  class: "ink-card-editor",
  "aria-label": "插图提示词微调面板",
  "data-ink-editor": ""
}, Xv = { class: "ink-card-editor-grid" }, Qv = { class: "ink-card-size-group" }, Zv = { class: "ink-field-label" }, eb = {
  class: "ink-card-size-pills",
  role: "group",
  "aria-label": "固定画幅"
}, tb = ["data-ink-size", "aria-pressed", "onClick"], nb = {
  key: 0,
  class: "ink-card-custom-dims"
}, ib = {
  key: 1,
  class: "ink-card-chars"
}, ab = { class: "ink-card-char-head" }, ob = { class: "ink-card-char-name" }, rb = { class: "ink-card-char-note" }, sb = { class: "ink-card-preview-box" }, lb = ["aria-expanded"], db = { class: "ink-card-preview-toggle-left" }, cb = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-preview": ""
}, ub = { class: "ink-card-preview-section" }, fb = { class: "ink-card-preview-code" }, pb = {
  key: 0,
  class: "ink-card-preview-section"
}, mb = { class: "ink-card-preview-code" }, gb = { class: "ink-card-preview-section" }, hb = { class: "ink-card-preview-code" }, kb = {
  key: 1,
  class: "ink-card-preview-section"
}, vb = { class: "ink-card-preview-label" }, bb = { class: "ink-card-editor-footer" }, yb = { class: "ink-card-editor-footer-group" }, xb = { class: "ink-card-editor-footer-group" }, wb = /* @__PURE__ */ We({
  __name: "IllustrationCard",
  props: {
    annotation: {},
    runtime: {},
    isOrphaned: { type: Boolean, default: !1 },
    driftInfo: { default: null },
    profiles: {},
    stylePresets: {},
    globalCharacters: {},
    chatCharacters: {}
  },
  emits: ["generate", "rerun-prompt", "sync-and-rerun", "dismiss-drift", "cancel", "update-draft", "delete", "select-candidate", "open-lightbox"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = {
      subject: "主体",
      action: "动作",
      object: "客体",
      state: "状态",
      setting: "环境"
    }, o = fe(() => !!(n.driftInfo && !n.isOrphaned)), r = [
      { value: "portrait", label: "竖" },
      { value: "landscape", label: "横" },
      { value: "square", label: "方" },
      { value: "custom", label: "自定义" }
    ], { confirm: s } = Ai(), d = /* @__PURE__ */ me(!1), f = /* @__PURE__ */ me(!1), c = /* @__PURE__ */ me(!1), u = fe(
      () => n.profiles.find((y) => y.id === n.annotation.draft.profileId) ?? n.profiles[0]
    ), m = fe(
      () => {
        var y, g;
        return n.annotation.draft.stylePresetId ?? ((y = u.value) == null ? void 0 : y.defaultStylePresetId) ?? ((g = n.stylePresets[0]) == null ? void 0 : g.id) ?? "";
      }
    ), k = fe(
      () => n.stylePresets.find((y) => y.id === m.value) ?? n.stylePresets[0] ?? {
        id: "__fallback__",
        name: "默认画风",
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      }
    ), T = fe(
      () => {
        var y, g;
        return ((y = u.value) == null ? void 0 : y.backendType) === "nai" && ((g = u.value.naiParams) == null ? void 0 : g.model) === "nai-diffusion-5-full-medium";
      }
    ), S = fe(
      () => {
        var y, g;
        return ((y = u.value) == null ? void 0 : y.promptMode) === "hybrid" || ((g = u.value) == null ? void 0 : g.backendType) === "comfyui" || n.annotation.draft.nlPrompt !== void 0;
      }
    ), C = fe(
      () => {
        var y, g;
        return ((y = u.value) == null ? void 0 : y.backendType) === "nai" && !!((g = u.value.naiParams) != null && g.useCharCaptions) && !T.value;
      }
    ), R = fe(
      () => {
        var y, g;
        return Is(
          n.annotation.draft.sizePreset,
          n.annotation.draft.customWidth ?? ((y = u.value) == null ? void 0 : y.defaultCustomWidth),
          n.annotation.draft.customHeight ?? ((g = u.value) == null ? void 0 : g.defaultCustomHeight)
        );
      }
    ), $ = fe(() => ({
      aspectRatio: `${R.value.width} / ${R.value.height}`
    })), U = fe(() => {
      const y = r.find((g) => g.value === n.annotation.draft.sizePreset);
      return (y == null ? void 0 : y.label) ?? "竖";
    }), J = fe(() => {
      const y = n.annotation.selectedCandidateId;
      return y ? n.annotation.candidates.find((g) => g.id === y) ?? null : null;
    }), B = fe(() => J.value ? n.annotation.candidates.findIndex((y) => y.id === J.value.id) : -1), L = fe(() => n.annotation.candidates.length > 0), F = fe(
      () => n.annotation.selectedCandidateId === null && L.value
    ), q = fe(() => {
      var g;
      const y = (g = n.runtime) == null ? void 0 : g.phase;
      return y === "prompting" || y === "queued" || y === "generating" ? y : null;
    }), ee = fe(() => q.value !== null), K = fe(() => {
      var y;
      return ((y = n.runtime) == null ? void 0 : y.phase) === "error";
    }), G = fe(() => {
      var y;
      if (q.value === "prompting") return "正在生成提示词…";
      if (q.value === "queued") {
        const g = (y = n.runtime) == null ? void 0 : y.queuePosition;
        return g !== void 0 && g > 0 ? `排队第 ${g} 位` : "排队中…";
      }
      return q.value === "generating" ? "绘图中…" : "";
    }), W = fe(
      () => n.profiles.map((y) => {
        var g, j;
        return {
          value: y.id,
          label: y.name,
          subtitle: y.backendType === "nai" ? ((g = y.naiParams) == null ? void 0 : g.model) ?? "NovelAI" : y.backendType === "openai" ? ((j = y.openaiParams) == null ? void 0 : j.model) || "OpenAI 兼容" : `ComfyUI · ${y.promptMode}`,
          group: y.backendType === "nai" ? "NovelAI" : y.backendType === "openai" ? "OpenAI 兼容" : "ComfyUI"
        };
      })
    ), ne = fe(
      () => n.stylePresets.map((y) => ({
        value: y.id,
        label: y.name,
        thumbnail: y.coverImage
      }))
    ), M = fe(
      () => Ci(n.globalCharacters, n.chatCharacters)
    ), N = fe(() => !d.value || !f.value || !u.value ? null : $s(
      n.annotation.draft,
      u.value,
      k.value,
      n.globalCharacters,
      n.chatCharacters
    ));
    function V(y) {
      return wi(M.value, y.name, y.cardId);
    }
    function te(y) {
      var j, oe;
      const g = V(y);
      return g != null && g.defaultDynamic ? !!((j = g.defaultDynamic.tags) != null && j.trim() || (oe = g.defaultDynamic.natural) != null && oe.trim()) : !1;
    }
    function de(y) {
      const g = n.annotation.candidates;
      if (g.length <= 1 || B.value < 0) return;
      const j = (B.value + y + g.length) % g.length, oe = g[j];
      oe && i("select-candidate", oe.id);
    }
    function ke() {
      const y = n.annotation.candidates[n.annotation.candidates.length - 1];
      y && i("select-candidate", y.id);
    }
    function ye() {
      c.value = !1, i("select-candidate", null);
    }
    function Se() {
      var g;
      const y = (g = n.runtime) == null ? void 0 : g.failedPhase;
      if (y === "prompting") {
        i("rerun-prompt", { retrySave: !0 });
        return;
      }
      if (y === "saving") {
        i("generate", { retrySave: !0 });
        return;
      }
      if (y === "generating") {
        i("generate");
        return;
      }
      !n.annotation.draft.basePrompt.trim() && !L.value ? i("rerun-prompt") : i("generate");
    }
    async function Ae() {
      await s({
        title: "删除标注",
        message: "仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。",
        confirmText: "确认删除",
        cancelText: "取消",
        danger: !0
      }) && i("delete");
    }
    function ue() {
      const y = J.value;
      if (!y || typeof document > "u") return;
      const g = document.createElement("a");
      g.href = y.path, g.download = y.path.split("/").pop() || `inkframe-${y.id}.png`, g.rel = "noopener", document.body.appendChild(g), g.click(), g.remove();
    }
    function ve(y) {
      i("update-draft", { profileId: String(y) });
    }
    function ce(y) {
      i("update-draft", { stylePresetId: String(y) });
    }
    function X(y) {
      if (y === "custom") {
        i("update-draft", {
          sizePreset: "custom",
          customWidth: n.annotation.draft.customWidth ?? R.value.width,
          customHeight: n.annotation.draft.customHeight ?? R.value.height
        });
        return;
      }
      i("update-draft", { sizePreset: y });
    }
    function ie(y) {
      const g = y.trim();
      if (!g) return;
      const j = Number(g);
      return Number.isFinite(j) && j > 0 ? Math.round(j) : void 0;
    }
    function he(y) {
      i("update-draft", { customWidth: ie(y) });
    }
    function be(y) {
      i("update-draft", { customHeight: ie(y) });
    }
    function Pe(y) {
      i("update-draft", { basePrompt: y });
    }
    function h(y) {
      i("update-draft", { nlPrompt: y });
    }
    function v(y) {
      i("update-draft", { negativeOverride: y === "" ? void 0 : y });
    }
    function I(y, g, j) {
      const oe = n.annotation.draft.characters.map(
        (D, x) => x === y ? {
          ...D,
          [g]: j
        } : { ...D }
      );
      i("update-draft", { characters: oe });
    }
    return (y, g) => {
      var j, oe, D;
      return w(), E("article", {
        class: pe(["ink-card", { "ink-card--orphaned": e.isOrphaned }]),
        "data-ink-card-id": e.annotation.id
      }, [
        K.value ? (w(), E("div", ev, [
          l("div", tv, [
            b(p(Z), {
              name: "alert",
              size: 16,
              class: "ink-card-error-icon"
            }),
            l("div", nv, [
              g[18] || (g[18] = l("span", { class: "ink-card-error-title" }, "生成遇到问题", -1)),
              l("span", iv, H(((j = e.runtime) == null ? void 0 : j.errorMessage) || "任务执行失败，请检查连接或稍后重试。"), 1)
            ])
          ]),
          l("div", av, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "retry",
              onClick: Se
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 13
                }),
                g[19] || (g[19] = l("span", null, "重试", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: g[0] || (g[0] = (x) => d.value = !d.value)
            }, {
              default: Q(() => [
                l("span", null, H(d.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            })
          ])
        ])) : Y("", !0),
        o.value ? (w(), E("div", ov, [
          l("div", rv, [
            b(p(Z), {
              name: "info",
              size: 15,
              class: "ink-card-drift-icon"
            }),
            l("div", sv, [
              g[20] || (g[20] = l("span", { class: "ink-card-drift-title" }, "正文核心语义已变动，原插画可能不再适用", -1)),
              e.driftInfo.driftedUnits.length > 0 ? (w(), E("div", lv, [
                (w(!0), E(we, null, ze(e.driftInfo.driftedUnits, (x, A) => (w(), E("span", {
                  key: `${x.role}-${x.text}-${A}`,
                  class: pe(["ink-card-drift-tag", { "ink-card-drift-tag--negated": x.reason === "negated" }])
                }, [
                  l("span", dv, H(a[x.role]), 1),
                  l("span", {
                    class: "ink-card-drift-tag-text",
                    title: x.text
                  }, H(x.text), 9, cv),
                  x.reason === "negated" ? (w(), E("span", uv, "极性反转")) : Y("", !0)
                ], 2))), 128))
              ])) : Y("", !0)
            ])
          ]),
          l("div", fv, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              disabled: ee.value,
              "data-ink-action": "sync-and-rerun",
              onClick: g[1] || (g[1] = (x) => i("sync-and-rerun"))
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 13
                }),
                g[21] || (g[21] = l("span", null, "按新正文重写词", -1))
              ]),
              _: 1
            }, 8, ["disabled"]),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "dismiss-drift",
              onClick: g[2] || (g[2] = (x) => i("dismiss-drift"))
            }, {
              default: Q(() => [...g[22] || (g[22] = [
                l("span", null, "保持原图", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0),
        ee.value && !J.value ? (w(), E("div", {
          key: 2,
          class: "ink-card-skeleton",
          style: zo($.value),
          role: "status",
          "aria-live": "polite",
          "data-ink-phase": q.value
        }, [
          l("div", mv, [
            l("div", gv, [
              g[23] || (g[23] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, H(e.annotation.anchor.exact), 9, hv)
            ]),
            e.isOrphaned ? (w(), E("span", kv, "原文已变动（失锚）")) : Y("", !0)
          ]),
          l("div", vv, [
            l("span", bv, [
              b(p(Z), {
                name: q.value === "prompting" ? "sparkles" : "image",
                size: 18
              }, null, 8, ["name"])
            ]),
            l("span", yv, H(G.value), 1),
            l("span", xv, H(((oe = u.value) == null ? void 0 : oe.name) || e.annotation.draft.profileId) + " · " + H(R.value.width) + "×" + H(R.value.height), 1)
          ]),
          l("div", wv, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "cancel",
              onClick: g[3] || (g[3] = (x) => i("cancel"))
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "x-circle",
                  size: 13
                }),
                g[24] || (g[24] = l("span", null, "取消", -1))
              ]),
              _: 1
            })
          ])
        ], 12, pv)) : J.value ? (w(), E("div", {
          key: 3,
          class: pe(["ink-card-gallery", { "ink-card-gallery--controls-visible": c.value }]),
          "data-ink-state": "ready"
        }, [
          l("figure", _v, [
            l("img", {
              class: "ink-card-gallery-img",
              src: J.value.path,
              alt: e.annotation.anchor.exact,
              loading: "lazy",
              onClick: g[4] || (g[4] = (x) => c.value = !c.value)
            }, null, 8, Sv),
            l("div", Cv, [
              l("span", {
                class: "ink-card-quote-pill",
                title: e.annotation.anchor.exact
              }, H(e.annotation.anchor.exact), 9, Iv),
              e.isOrphaned ? (w(), E("span", $v, "原文已变动（失锚）")) : Y("", !0)
            ]),
            ee.value ? (w(), E("div", Pv, [
              g[26] || (g[26] = l("span", {
                class: "ink-spinner",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", null, H(G.value), 1),
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "cancel",
                onClick: g[5] || (g[5] = tt((x) => i("cancel"), ["stop"]))
              }, {
                default: Q(() => [...g[25] || (g[25] = [
                  Ce(" 取消 ", -1)
                ])]),
                _: 1
              })
            ])) : Y("", !0),
            l("span", Av, H(B.value + 1) + "/" + H(e.annotation.candidates.length), 1),
            l("div", Ev, [
              e.annotation.candidates.length > 1 ? (w(), E(we, { key: 0 }, [
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "prev-candidate",
                  title: "上一张候选",
                  "aria-label": "上一张候选",
                  onClick: g[6] || (g[6] = tt((x) => de(-1), ["stop"]))
                }, [
                  b(p(Z), {
                    name: "chevron-left",
                    size: 15
                  })
                ]),
                l("span", Tv, H(B.value + 1) + "/" + H(e.annotation.candidates.length), 1),
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "next-candidate",
                  title: "下一张候选",
                  "aria-label": "下一张候选",
                  onClick: g[7] || (g[7] = tt((x) => de(1), ["stop"]))
                }, [
                  b(p(Z), {
                    name: "chevron-right",
                    size: 15
                  })
                ]),
                g[27] || (g[27] = l("span", {
                  class: "ink-card-tool-sep",
                  "aria-hidden": "true"
                }, null, -1))
              ], 64)) : Y("", !0),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "regenerate",
                title: "再画一张",
                "aria-label": "再画一张",
                disabled: ee.value,
                onClick: g[8] || (g[8] = tt((x) => i("generate"), ["stop"]))
              }, [
                b(p(Z), {
                  name: "refresh",
                  size: 15
                })
              ], 8, Mv),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "toggle-editor",
                title: d.value ? "收起微调" : "改词与换画风",
                "aria-label": d.value ? "收起微调" : "改词与换画风",
                onClick: g[9] || (g[9] = tt((x) => d.value = !d.value, ["stop"]))
              }, [
                b(p(Z), {
                  name: "sliders",
                  size: 15
                })
              ], 8, Nv),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "hide-image",
                title: "隐藏图片（保留候选）",
                "aria-label": "隐藏图片",
                onClick: tt(ye, ["stop"])
              }, [
                b(p(Z), {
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
                onClick: g[10] || (g[10] = tt((x) => i("open-lightbox", J.value.id), ["stop"]))
              }, [
                b(p(Z), {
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
                onClick: tt(ue, ["stop"])
              }, [
                b(p(Z), {
                  name: "download",
                  size: 15
                })
              ])
            ])
          ])
        ], 2)) : F.value ? (w(), E("div", Ov, [
          l("div", zv, [
            l("div", Rv, [
              g[28] || (g[28] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, H(e.annotation.anchor.exact), 9, Lv)
            ]),
            l("span", Dv, " 已隐藏 · " + H(e.annotation.candidates.length) + " 张候选 ", 1),
            e.isOrphaned ? (w(), E("span", Uv, "原文已变动（失锚）")) : Y("", !0)
          ]),
          l("div", Vv, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "show-image",
              onClick: ke
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "eye",
                  size: 13
                }),
                g[29] || (g[29] = l("span", null, "显示图片", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: g[11] || (g[11] = (x) => d.value = !d.value)
            }, {
              default: Q(() => [
                l("span", null, H(d.value ? "收起草稿" : "展开草稿"), 1)
              ]),
              _: 1
            })
          ])
        ])) : (w(), E("div", jv, [
          l("div", Hv, [
            l("div", Fv, [
              g[30] || (g[30] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, H(e.annotation.anchor.exact), 9, Bv)
            ]),
            l("div", Jv, [
              e.isOrphaned ? (w(), E("span", Wv, "原文已变动（失锚）")) : Y("", !0),
              l("span", Kv, H(((D = u.value) == null ? void 0 : D.name) || e.annotation.draft.profileId), 1),
              l("span", Gv, H(U.value) + " " + H(R.value.width) + "×" + H(R.value.height), 1)
            ])
          ]),
          l("p", {
            class: pe(["ink-card-draft-summary", { "ink-card-draft-summary--empty": !e.annotation.draft.basePrompt.trim() }])
          }, H(e.annotation.draft.basePrompt.trim() || "提示词草稿为空，可点击「展开微调」手写或重写提示词。"), 3),
          l("div", qv, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: g[12] || (g[12] = (x) => d.value = !d.value)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "sliders",
                  size: 13
                }),
                l("span", null, H(d.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "generate",
              onClick: g[13] || (g[13] = (x) => i("generate"))
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "sparkles",
                  size: 13
                }),
                g[31] || (g[31] = l("span", null, "生成插图", -1))
              ]),
              _: 1
            })
          ])
        ])),
        d.value ? (w(), E("section", Yv, [
          l("div", Xv, [
            b(p(qe), {
              label: "模型方案",
              size: "sm",
              "model-value": e.annotation.draft.profileId,
              options: W.value,
              "onUpdate:modelValue": ve
            }, null, 8, ["model-value", "options"]),
            b(p(qe), {
              label: "画风预设",
              size: "sm",
              "model-value": m.value,
              options: ne.value,
              "onUpdate:modelValue": ce
            }, null, 8, ["model-value", "options"])
          ]),
          l("div", Qv, [
            l("span", Zv, " 固定画幅（" + H(R.value.width) + " × " + H(R.value.height) + "） ", 1),
            l("div", eb, [
              (w(), E(we, null, ze(r, (x) => l("button", {
                key: x.value,
                type: "button",
                class: pe(["ink-card-size-pill", {
                  "ink-card-size-pill--active": e.annotation.draft.sizePreset === x.value
                }]),
                "data-ink-size": x.value,
                "aria-pressed": e.annotation.draft.sizePreset === x.value ? "true" : "false",
                onClick: (A) => X(x.value)
              }, H(x.label), 11, tb)), 64))
            ]),
            e.annotation.draft.sizePreset === "custom" ? (w(), E("div", nb, [
              b(p($e), {
                type: "number",
                size: "sm",
                label: "宽度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customWidth ?? R.value.width,
                "onUpdate:modelValue": he
              }, null, 8, ["model-value"]),
              b(p($e), {
                type: "number",
                size: "sm",
                label: "高度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customHeight ?? R.value.height,
                "onUpdate:modelValue": be
              }, null, 8, ["model-value"])
            ])) : Y("", !0)
          ]),
          b(p(nt), {
            label: "主提示词",
            rows: 3,
            monospace: "",
            placeholder: "场景、构图、光线与主体...",
            "model-value": e.annotation.draft.basePrompt,
            "onUpdate:modelValue": Pe
          }, null, 8, ["model-value"]),
          S.value ? (w(), Ie(p(nt), {
            key: 0,
            label: "自然语言描述",
            rows: 2,
            placeholder: "补充自然语言画面描述...",
            "model-value": e.annotation.draft.nlPrompt ?? "",
            "onUpdate:modelValue": h
          }, null, 8, ["model-value"])) : Y("", !0),
          b(p(nt), {
            label: "负面词覆盖",
            rows: 2,
            monospace: "",
            disabled: T.value,
            hint: T.value ? "性能版已锁定官方 Heavy UC" : "留空沿用画风负面词",
            placeholder: "留空则沿用画风预设负面词...",
            "model-value": e.annotation.draft.negativeOverride ?? "",
            "onUpdate:modelValue": v
          }, null, 8, ["disabled", "hint", "model-value"]),
          e.annotation.draft.characters.length > 0 ? (w(), E("div", ib, [
            g[32] || (g[32] = l("span", { class: "ink-field-label" }, "角色动态（固定外貌自动保留）", -1)),
            (w(!0), E(we, null, ze(e.annotation.draft.characters, (x, A) => (w(), E("div", {
              key: `${x.cardId ?? x.name}-${A}`,
              class: "ink-card-char-row"
            }, [
              l("div", ab, [
                l("span", ob, [
                  b(p(Z), {
                    name: "user",
                    size: 13
                  }),
                  l("span", null, "@" + H(x.name), 1)
                ]),
                l("span", rb, H(te(x) ? "留空回退默认常服" : "描述服装与动作"), 1)
              ]),
              b(p($e), {
                size: "sm",
                placeholder: "服装、表情、姿态...",
                "model-value": x.dynamicOverride ?? "",
                "onUpdate:modelValue": (re) => I(A, "dynamicOverride", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"]),
              C.value ? (w(), Ie(p($e), {
                key: 0,
                size: "sm",
                placeholder: "单角色负面词（可选）",
                "model-value": x.negative ?? "",
                "onUpdate:modelValue": (re) => I(A, "negative", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"])) : Y("", !0)
            ]))), 128))
          ])) : Y("", !0),
          l("div", sb, [
            l("button", {
              type: "button",
              class: "ink-card-preview-toggle",
              "data-ink-action": "toggle-preview",
              "aria-expanded": f.value ? "true" : "false",
              onClick: g[14] || (g[14] = (x) => f.value = !f.value)
            }, [
              l("span", db, [
                b(p(Z), {
                  name: "layers",
                  size: 14
                }),
                g[33] || (g[33] = l("span", null, "最终展开预览（实际发给生图模型）", -1))
              ]),
              b(p(Z), {
                name: "chevron-down",
                size: 14,
                class: pe(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": f.value }])
              }, null, 8, ["class"])
            ], 8, lb),
            f.value && N.value ? (w(), E("div", cb, [
              l("div", ub, [
                g[34] || (g[34] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
                l("pre", fb, H(N.value.positive || "（空）"), 1)
              ]),
              N.value.nl !== void 0 && N.value.nl !== "" ? (w(), E("div", pb, [
                g[35] || (g[35] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
                l("pre", mb, H(N.value.nl), 1)
              ])) : Y("", !0),
              l("div", gb, [
                g[36] || (g[36] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
                l("pre", hb, H(N.value.negative || "（空）"), 1)
              ]),
              N.value.charCaptions && N.value.charCaptions.length > 0 ? (w(), E("div", kb, [
                l("span", vb, " 角色分栏 (charCaptions · " + H(N.value.charCaptions.length) + ") ", 1),
                (w(!0), E(we, null, ze(N.value.charCaptions, (x, A) => (w(), E("pre", {
                  key: A,
                  class: "ink-card-preview-code"
                }, "#" + H(A + 1) + " + " + H(x.positive || "（空）") + H(x.negative ? `
    - ${x.negative}` : ""), 1))), 128))
              ])) : Y("", !0)
            ])) : Y("", !0)
          ]),
          l("div", bb, [
            l("div", yb, [
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                disabled: ee.value,
                "data-ink-action": "rerun-prompt",
                onClick: g[15] || (g[15] = (x) => i("rerun-prompt"))
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "refresh",
                    size: 13
                  }),
                  g[37] || (g[37] = l("span", null, "重写提示词", -1))
                ]),
                _: 1
              }, 8, ["disabled"]),
              b(p(ae), {
                variant: "danger",
                size: "sm",
                "data-ink-action": "delete",
                onClick: Ae
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  g[38] || (g[38] = l("span", null, "删除标注", -1))
                ]),
                _: 1
              })
            ]),
            l("div", xb, [
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                onClick: g[16] || (g[16] = (x) => d.value = !1)
              }, {
                default: Q(() => [...g[39] || (g[39] = [
                  Ce(" 收起 ", -1)
                ])]),
                _: 1
              }),
              b(p(ae), {
                variant: "primary",
                size: "sm",
                disabled: ee.value,
                "data-ink-action": "editor-generate",
                onClick: g[17] || (g[17] = (x) => i("generate"))
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "sparkles",
                    size: 13
                  }),
                  g[40] || (g[40] = l("span", null, "生成插图", -1))
                ]),
                _: 1
              }, 8, ["disabled"])
            ])
          ])
        ])) : Y("", !0)
      ], 10, Zk);
    };
  }
}), Le = /* @__PURE__ */ mt([]), xn = /* @__PURE__ */ me(!1), Fn = /* @__PURE__ */ me(!1), Wi = /* @__PURE__ */ me(null);
let ni = 0, _t, Di, Xn, Ni, Kr = Promise.resolve();
const ka = /* @__PURE__ */ new Set(), du = (e) => JSON.parse(JSON.stringify(e)), Ds = (e) => e.sort((t, n) => n.createdAt - t.createdAt || (t.id < n.id ? -1 : t.id > n.id ? 1 : 0)), cu = () => new DOMException("图片历史会话已重置", "AbortError");
function Vn(e) {
  if (e !== ni) throw cu();
}
function uu(e) {
  Wi.value = e instanceof Error ? e.message : String(e);
}
const Ql = "inkframe_history_scope_v1";
function Gr() {
  var t, n;
  const e = (t = Ye()) == null ? void 0 : t.accountStorage;
  if (e && typeof e.getItem == "function" && typeof e.setItem == "function") {
    let i = ((n = e.getItem(Ql)) == null ? void 0 : n.trim()) ?? "";
    return i || (i = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, e.setItem(Ql, i)), `inkframe-history:${encodeURIComponent(i)}`;
  }
  return "inkframe-history";
}
function fu() {
  typeof indexedDB < "u" && Di !== void 0 && Di !== Gr() && bu();
}
function pu(e) {
  Vn(e);
  const t = Gr();
  return Di !== t && (_t == null || _t.close(), _t = void 0, Xn = void 0, Di = t), _t ? Promise.resolve(_t) : Xn || (Xn = new Promise((n, i) => {
    let a = !1;
    const o = indexedDB.open(t, 1);
    o.onupgradeneeded = () => {
      o.result.createObjectStore("images", { keyPath: "id" }).createIndex("createdAt", "createdAt");
    }, o.onerror = () => i(o.error ?? new Error("无法打开图片历史数据库")), o.onblocked = () => {
      a = !0, i(new Error("图片历史数据库被其他连接占用"));
    }, o.onsuccess = () => {
      if (a || e !== ni || Di !== t || Gr() !== t) {
        o.result.close(), i(cu());
        return;
      }
      const r = o.result;
      _t = r, r.onversionchange = () => {
        r.close(), _t === r && (_t = void 0, Xn = void 0);
      }, n(_t);
    };
  }), Xn);
}
function mu(e, t, n) {
  return new Promise((i, a) => {
    const o = e.transaction("images", t);
    ka.add(o), o.oncomplete = () => {
      ka.delete(o), i(d());
    };
    let r;
    o.onabort = () => {
      ka.delete(o), a(r ?? o.error ?? new Error("图片历史事务已中止"));
    };
    const s = (f) => {
      r = f, o.abort();
    };
    let d;
    try {
      d = n(o.objectStore("images"), s);
    } catch (f) {
      s(f);
    }
  });
}
function Ki(e = {}) {
  if (fu(), Ni) return Ni;
  if (!e.force && xn.value) return Promise.resolve(Le);
  const t = ni;
  return Fn.value = !0, Wi.value = null, Ni = (async () => {
    try {
      let n = [...Le];
      if (typeof indexedDB < "u") {
        const i = await pu(t);
        Vn(t), n = await mu(i, "readonly", (a) => {
          const o = a.getAll();
          return () => o.result;
        });
      }
      return Vn(t), Le.splice(0, Le.length, ...Ds(n)), xn.value = !0, Le;
    } catch (n) {
      throw t === ni && (uu(n), Xn = void 0), n;
    }
  })().finally(() => {
    t === ni && (Fn.value = !1, Ni = void 0);
  }), Ni;
}
function Va(e) {
  fu();
  const t = ni, n = Kr.then(async () => {
    Vn(t), await Ki(), Vn(t);
    try {
      const i = await e(t);
      return Vn(t), Wi.value = null, i;
    } catch (i) {
      throw t === ni && uu(i), i;
    }
  });
  return Kr = n.then(() => {
  }, () => {
  }), n;
}
function _b(e) {
  if (!Number.isInteger(e) || e < 0) throw new Error("图片历史上限必须为非负整数");
}
function gu(e, t) {
  return _b(t), Ds([...e]).reverse().filter((n) => !n.starred).slice(0, Math.max(0, e.length - t)).map((n) => n.id);
}
async function ja(e, t) {
  Vn(e);
  const n = (a, o) => {
    const r = t(a), s = new Map(r.puts.map((c) => [c.id, du(c)])), d = new Set(r.deletes);
    for (const c of s.values()) o == null || o.put(c);
    for (const c of d) o == null || o.delete(c);
    const f = new Map(a.map((c) => [c.id, c]));
    for (const [c, u] of s) f.set(c, u);
    for (const c of d) f.delete(c);
    return { entries: [...f.values()], result: r.result };
  };
  let i;
  if (typeof indexedDB < "u") {
    const a = await pu(e);
    Vn(e), i = await mu(a, "readwrite", (o, r) => {
      const s = o.getAll();
      let d;
      return s.onsuccess = () => {
        try {
          d = n(s.result, o);
        } catch (f) {
          r(f);
        }
      }, () => d;
    });
  } else
    i = n([...Le]);
  return Vn(e), Le.splice(0, Le.length, ...Ds(i.entries)), i.result;
}
function hu(e, t) {
  if (!$t(e.path)) return Promise.reject(new Error("图片历史必须使用有效的服务端图片路径"));
  const n = du(e);
  return Va((i) => ja(i, (a) => {
    const o = a.find((d) => d.id === n.id), r = { ...n, starred: n.starred ?? (o == null ? void 0 : o.starred) ?? !1 }, s = [...a.filter((d) => d.id !== r.id), r];
    return { puts: [r], deletes: gu(s, t ?? z.imageHistoryLimit), result: r };
  }));
}
function ku(e) {
  return Va((t) => ja(t, (n) => {
    const i = n.find((o) => o.id === e), a = i && { ...i, starred: !i.starred };
    return { puts: a ? [a] : [], deletes: [], result: (a == null ? void 0 : a.starred) ?? !1 };
  }));
}
function vu(e) {
  const t = new Set(e);
  return Va((n) => ja(n, (i) => {
    const a = i.filter((o) => t.has(o.id)).map((o) => o.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
async function Sb(e) {
  return await vu([e]) > 0;
}
function Zl(e = {}) {
  const t = e.keepStarred;
  return Va((n) => ja(n, (i) => {
    const a = i.filter((o) => !t || !o.starred).map((o) => o.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
function Cb(e) {
  return Va((t) => ja(t, (n) => {
    const i = gu(n, e);
    return { puts: [], deletes: i, result: i.length };
  }));
}
function bu(e = {}) {
  ni++;
  for (const t of ka) t.abort();
  ka.clear(), e.closeDb !== !1 && (_t == null || _t.close(), _t = void 0, Di = void 0), Xn = void 0, Ni = void 0, Kr = Promise.resolve(), Le.splice(0), xn.value = !1, Fn.value = !1, Wi.value = null;
}
const ge = /* @__PURE__ */ mt({
  open: !1,
  mode: "annotation",
  target: null,
  annotation: null,
  candidateId: null,
  historyEntries: [],
  historyEntryId: null
});
function Ib(e, t, n) {
  const i = e.candidates;
  if (i.length === 0) return;
  const a = t ?? e.selectedCandidateId, o = (a && i.some((r) => r.id === a) ? a : null) ?? i[0].id;
  ge.mode = "annotation", ge.historyEntries = [], ge.historyEntryId = null, ge.target = n ? { ...n } : null, ge.annotation = e, ge.candidateId = o, ge.open = !0;
}
function yu() {
  if (!xn.value)
    return ge.historyEntries;
  const e = new Map(
    Le.map((n) => [n.id, n])
  ), t = [];
  for (const n of ge.historyEntries) {
    const i = e.get(n.id);
    i && t.push(i);
  }
  return t;
}
function xu() {
  if (!ge.open || ge.mode !== "history" || !xn.value) return;
  const e = new Map(
    Le.map((o) => [o.id, o])
  ), t = ge.historyEntries, n = ge.historyEntryId, i = n ? t.findIndex((o) => o.id === n) : -1, a = [];
  for (const o of t) {
    const r = e.get(o.id);
    r && a.push(r);
  }
  if (a.length === 0) {
    Xt();
    return;
  }
  if (ge.historyEntries = a, !n || !e.has(n)) {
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
    ge.historyEntryId = o ?? a[0].id;
  }
}
function $b(e, t) {
  let n;
  if (xn.value) {
    const a = new Map(
      Le.map((o) => [o.id, o])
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
  ge.mode = "history", ge.target = null, ge.annotation = null, ge.candidateId = null, ge.historyEntries = n, ge.historyEntryId = i, ge.open = !0;
}
function Xt() {
  ge.open = !1, ge.mode = "annotation", ge.target = null, ge.annotation = null, ge.candidateId = null, ge.historyEntries = [], ge.historyEntryId = null;
}
function Pb(e) {
  if (!ge.open || ge.mode !== "history") return;
  const t = ge.historyEntries.findIndex((i) => i.id === e);
  if (t < 0) return;
  const n = ge.historyEntryId === e;
  if (ge.historyEntries.splice(t, 1), ge.historyEntries.length === 0) {
    Xt();
    return;
  }
  if (n) {
    const i = Math.min(t, ge.historyEntries.length - 1);
    ge.historyEntryId = ge.historyEntries[i].id;
  }
}
function Ab(e, t) {
  if (!ge.open || ge.mode !== "annotation") return !1;
  const n = ge.target;
  if (!n || n.chatId !== e.chatId || n.messageId !== e.messageId || n.swipeId !== e.swipeId || n.annotationId !== e.annotationId)
    return !1;
  if (t.candidates.length === 0)
    return Xt(), !0;
  if (ge.annotation = t, !(ge.candidateId !== null && t.candidates.some((a) => a.id === ge.candidateId))) {
    const a = t.selectedCandidateId;
    ge.candidateId = (a && t.candidates.some((o) => o.id === a) ? a : null) ?? t.candidates[0].id;
  }
  return !0;
}
function fi(e) {
  var i;
  if (!ge.open || ge.mode !== "annotation") return !1;
  const t = e.chatId !== void 0 || e.messageId !== void 0 || e.swipeId !== void 0, n = ge.target;
  return n ? e.chatId !== void 0 && n.chatId !== e.chatId || e.messageId !== void 0 && n.messageId !== e.messageId || e.swipeId !== void 0 && n.swipeId !== e.swipeId || e.annotationId !== void 0 && n.annotationId !== e.annotationId ? !1 : (Xt(), !0) : t || e.annotationId !== void 0 && ((i = ge.annotation) == null ? void 0 : i.id) !== e.annotationId ? !1 : (Xt(), !0);
}
function ia(e) {
  var o;
  if (ge.mode === "history") {
    xu();
    const r = yu();
    if (r.length <= 1) return;
    const s = r.findIndex((c) => c.id === ge.historyEntryId), f = ((s >= 0 ? s : 0) + e + r.length) % r.length;
    ge.historyEntryId = r[f].id;
    return;
  }
  const t = (o = ge.annotation) == null ? void 0 : o.candidates;
  if (!t || t.length <= 1) return;
  const n = t.findIndex((r) => r.id === ge.candidateId), a = ((n >= 0 ? n : 0) + e + t.length) % t.length;
  ge.candidateId = t[a].id;
}
yn(
  () => [xn.value, ...Le],
  () => {
    xu();
  }
);
const Eb = /* @__PURE__ */ new Set([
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
function br(e) {
  return {
    ...e,
    anchor: {
      ...e.anchor,
      ...e.anchor.semanticUnits ? {
        semanticUnits: e.anchor.semanticUnits.map((t) => ({
          ...t,
          ...t.aliases ? { aliases: [...t.aliases] } : {}
        }))
      } : {}
    },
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
function Tb(e) {
  const t = [];
  for (const n of Array.from(e.children))
    n instanceof HTMLElement && (n.hasAttribute("data-inkframe-ignore") || Eb.has(n.tagName.toUpperCase()) && t.push(n));
  return t;
}
function ed(e, t, n) {
  n.parentNode === e && n.previousSibling === t || e.insertBefore(n, t.nextSibling);
}
function Mb(e, t, n) {
  n.parentNode === e && n.nextSibling === t || e.insertBefore(n, t);
}
function wu(e) {
  for (const t of Array.from(e.children))
    if (t instanceof HTMLElement && t.classList.contains("ink-orphaned-zone") && t.getAttribute("data-inkframe-ignore") === "true")
      return t;
  return null;
}
function td(e) {
  var t;
  e && ((t = wu(e)) == null || t.remove());
}
function nd(e, t) {
  const n = e.querySelectorAll("[data-inkframe-card-id]");
  for (const i of n)
    t.has(i) || i.remove();
}
function Nb(e) {
  const t = /* @__PURE__ */ new Map();
  let n = null;
  function i(c) {
    c.flashTimer !== null && (clearTimeout(c.flashTimer), c.flashTimer = null), c.app.unmount(), c.hostHandle.dispose(), c.hostHandle.host.remove();
  }
  function a(c) {
    for (const m of c.cards.values())
      i(m);
    c.cards.clear();
    const u = c.mesEl.querySelector(".mes_text") ?? c.mesEl;
    td(u), t.delete(c.messageId);
  }
  function o(c) {
    const u = t.get(c);
    if (!u) {
      n !== null && fi({ chatId: n, messageId: c });
      return;
    }
    fi({
      chatId: u.chatId,
      messageId: u.messageId,
      swipeId: u.swipeId
    }), a(u);
  }
  function r() {
    for (const c of [...t.keys()])
      o(c);
    fi({}), n = null;
  }
  function s(c, u, m, k, T, S, C) {
    const R = au({
      className: "ink-card-host",
      env: { doc: c, win: c.defaultView ?? void 0 }
    });
    R.host.setAttribute("data-inkframe-ignore", "true"), R.host.setAttribute("data-inkframe-card-id", T.id);
    const $ = /* @__PURE__ */ mt({
      annotation: br(T),
      isOrphaned: S,
      driftInfo: C,
      chatId: u,
      messageId: m,
      swipeId: k
    }), J = wc(/* @__PURE__ */ We({
      name: "InkframeFloorCardWrapper",
      setup() {
        return () => {
          const B = Pt({
            chatId: $.chatId,
            messageId: $.messageId,
            swipeId: $.swipeId,
            annotationId: $.annotation.id
          });
          return pc(wb, {
            annotation: $.annotation,
            runtime: Qe.get(B),
            isOrphaned: $.isOrphaned,
            driftInfo: $.driftInfo,
            profiles: z.profiles,
            stylePresets: z.stylePresets,
            globalCharacters: z.globalCharacters,
            chatCharacters: De.characters,
            onGenerate: (L) => {
              e.onGenerateImage(
                $.messageId,
                $.swipeId,
                $.annotation.id,
                L
              );
            },
            onRerunPrompt: (L) => {
              e.onRerunPrompt(
                $.messageId,
                $.swipeId,
                $.annotation.id,
                L
              );
            },
            onSyncAndRerun: () => {
              var q;
              const L = t.get($.messageId), F = L ? ro(
                L.mesEl.querySelector(".mes_text") ?? L.mesEl
              ).text : void 0;
              (q = e.onSyncAndRerunPrompt) == null || q.call(
                e,
                $.messageId,
                $.swipeId,
                $.annotation.id,
                F !== void 0 ? { domText: F } : void 0
              );
            },
            onDismissDrift: () => {
              var q;
              const L = t.get($.messageId), F = L ? ro(
                L.mesEl.querySelector(".mes_text") ?? L.mesEl
              ).text : void 0;
              (q = e.onDismissDrift) == null || q.call(
                e,
                $.messageId,
                $.swipeId,
                $.annotation.id,
                F !== void 0 ? { domText: F } : void 0
              );
            },
            onCancel: () => {
              e.onCancelTask(
                $.messageId,
                $.swipeId,
                $.annotation.id
              );
            },
            onUpdateDraft: (L) => {
              e.onUpdateDraft(
                $.messageId,
                $.swipeId,
                $.annotation.id,
                L
              );
            },
            onDelete: () => {
              fi({
                chatId: $.chatId,
                messageId: $.messageId,
                swipeId: $.swipeId,
                annotationId: $.annotation.id
              }), e.onDeleteAnnotation(
                $.messageId,
                $.swipeId,
                $.annotation.id
              );
            },
            onSelectCandidate: (L) => {
              e.onSelectCandidate(
                $.messageId,
                $.swipeId,
                $.annotation.id,
                L
              );
            },
            onOpenLightbox: (L) => {
              var K;
              const F = {
                chatId: $.chatId,
                messageId: $.messageId,
                swipeId: $.swipeId,
                annotationId: $.annotation.id
              }, q = ge.open, ee = ge.annotation;
              e.onOpenLightbox($.annotation, L, F), ge.open && ge.target === null && (!q || ge.annotation !== ee) && ((K = ge.annotation) == null ? void 0 : K.id) === F.annotationId && (ge.target = F);
            }
          });
        };
      }
    }));
    return J.mount(R.mountTarget), {
      annotationId: T.id,
      hostHandle: R,
      app: J,
      state: $,
      flashTimer: null
    };
  }
  function d(c, u, m, k) {
    const T = c.ownerDocument ?? document;
    Rs(T), $h(c, m, {
      onAnnotate: (V, te) => e.onEnterAnnotation(V, te),
      onAutoSelect: (V) => {
        e.onAutoSelectMessage(V);
      }
    }), n !== null && n !== u && r(), n = u;
    const S = kn(k), C = vn(k, S), R = c.querySelector(".mes_text") ?? c, $ = t.get(m);
    if ($ && ($.chatId !== u || $.swipeId !== S ? o(m) : $.mesEl !== c && a($)), !C || C.annotations.length === 0) {
      o(m), fi({ chatId: u, messageId: m, swipeId: S }), td(R), nd(R, /* @__PURE__ */ new Set());
      return;
    }
    let U = t.get(m);
    U || (U = {
      chatId: u,
      messageId: m,
      swipeId: S,
      mesEl: c,
      cards: /* @__PURE__ */ new Map()
    }, t.set(m, U));
    const J = new Set(C.annotations.map((V) => V.id));
    for (const [V, te] of [...U.cards.entries()])
      J.has(V) || (i(te), U.cards.delete(V), fi({
        chatId: U.chatId,
        messageId: U.messageId,
        swipeId: U.swipeId,
        annotationId: V
      }));
    ge.open && ge.target && ge.target.chatId === u && ge.target.messageId === m && ge.target.swipeId === S && !J.has(ge.target.annotationId) && fi(ge.target);
    const B = Tb(R), L = ro(R).text, F = k.mes ?? "", q = Ci(z.globalCharacters, De.characters), ee = /* @__PURE__ */ new Map(), K = [], G = [];
    for (const V of C.annotations) {
      let te = ti(L, V.anchor, { characters: q });
      if (te.status === "orphaned" && F !== L && (te = ti(F, V.anchor, { characters: q })), te.status === "orphaned")
        G.push(V);
      else {
        const de = te.semanticStatus === "drifted" && !te.driftDismissed ? {
          matchedText: te.matchedText,
          retentionScore: te.retentionScore,
          driftedUnits: te.driftedUnits.map((ke) => ({
            ...ke,
            ...ke.aliases ? { aliases: [...ke.aliases] } : {}
          }))
        } : null;
        if (B.length > 0) {
          const ke = Math.max(0, Math.min(te.paragraphIndex, B.length - 1));
          let ye = ee.get(ke);
          ye || (ye = [], ee.set(ke, ye)), ye.push({ annotation: V, start: te.start, driftInfo: de });
        } else
          K.push({ annotation: V, start: te.start, driftInfo: de });
      }
    }
    const W = (V, te) => V.start - te.start || V.annotation.createdAt - te.annotation.createdAt;
    for (const V of ee.values())
      V.sort(W);
    K.sort(W);
    const ne = (V, te, de) => {
      const ke = {
        chatId: u,
        messageId: m,
        swipeId: S,
        annotationId: V.id
      };
      Ab(ke, br(V));
      const ye = U.cards.get(V.id);
      if (ye)
        return ye.state.annotation = br(V), ye.state.isOrphaned = te, ye.state.driftInfo = de, ye;
      const Se = s(
        T,
        u,
        m,
        S,
        V,
        te,
        de
      );
      return U.cards.set(V.id, Se), Se;
    };
    for (let V = 0; V < B.length; V += 1) {
      const te = ee.get(V);
      if (!te || te.length === 0) continue;
      let de = B[V];
      for (const ke of te) {
        const ye = ne(ke.annotation, !1, ke.driftInfo);
        ed(R, de, ye.hostHandle.host), de = ye.hostHandle.host;
      }
    }
    let M = wu(R);
    if (G.length > 0 ? M ? R.lastElementChild !== M && R.appendChild(M) : (M = T.createElement("div"), M.className = "ink-orphaned-zone", M.setAttribute("data-inkframe-ignore", "true"), R.appendChild(M)) : M && (M.remove(), M = null), K.length > 0) {
      let V = M;
      for (let te = K.length - 1; te >= 0; te -= 1) {
        const de = K[te], ke = ne(de.annotation, !1, de.driftInfo);
        Mb(R, V, ke.hostHandle.host), V = ke.hostHandle.host;
      }
    }
    if (M && G.length > 0) {
      let V = null;
      for (const te of G) {
        const de = ne(te, !0, null);
        V === null ? (de.hostHandle.host.parentNode !== M || M.firstChild !== de.hostHandle.host) && M.insertBefore(de.hostHandle.host, M.firstChild) : ed(M, V, de.hostHandle.host), V = de.hostHandle.host;
      }
    }
    const N = new Set(
      Array.from(U.cards.values(), (V) => V.hostHandle.host)
    );
    nd(R, N);
  }
  function f(c) {
    for (const u of t.values()) {
      const m = u.cards.get(c);
      if (!m) continue;
      const k = m.hostHandle.host;
      typeof k.scrollIntoView == "function" && k.scrollIntoView({ behavior: "smooth", block: "center" });
      const T = m.hostHandle.shadowRoot.querySelector(".ink-card");
      return T && (T.classList.remove("ink-card--flash"), T.classList.add("ink-card--flash"), m.flashTimer !== null && clearTimeout(m.flashTimer), m.flashTimer = setTimeout(() => {
        T.classList.remove("ink-card--flash"), m.flashTimer = null;
      }, 1200)), !0;
    }
    return !1;
  }
  return {
    hydrateMessage: d,
    scrollToAnnotation: f,
    disposeMessage: o,
    disposeAll: r
  };
}
function _u(e = "manual") {
  const t = {
    ...e === "manual" ? { index: { type: "integer", minimum: 1, description: "对应 [1]..[N]，每个编号恰好一次" } } : { quote: { type: "string", minLength: 1, description: "必须逐字摘录本楼正文原句，不得改写" } },
    basePrompt: { type: "string", minLength: 1 },
    nlPrompt: { type: "string" },
    semanticUnits: { type: "array", description: "顺带拆解原句中 2~6 个影响插画的核心视觉语义单元，用原句语言表达；aliases 预展开等价同义、近义表达及指代以容忍改写润色，negated 表示原命题是否否定。", items: { type: "object", additionalProperties: !1, required: ["role", "text", "weight"], properties: {
      role: { enum: ["subject", "action", "object", "state", "setting"] },
      text: { type: "string", minLength: 1 },
      weight: { type: "number", minimum: 0.1, maximum: 1 },
      aliases: { type: "array", items: { type: "string" } },
      negated: { type: "boolean" }
    } } },
    characters: { type: "array", items: { type: "object", additionalProperties: !1, required: ["characterRef"], properties: { characterRef: { type: "string", description: "@角色名；不复述静态外貌" }, dynamicOverride: { type: "string", description: "非空时完全替换默认动态；必须包含所有本次需要保留的服装和动作" }, negative: { type: "string" } } } }
  };
  return `严格输出一个 JSON 数组，禁止解释、Markdown 或额外字段。不得生成宽高或画幅。手动模式按全部编号输出，自动模式输出不超过指定上限的原句。JSON Schema:
` + JSON.stringify({ type: "array", items: { type: "object", additionalProperties: !1, required: [e === "manual" ? "index" : "quote", "basePrompt", "characters"], properties: t } }, null, 2);
}
function Su(e) {
  const t = [], n = e.replace(/<think\b[^>]*>([\s\S]*?)<\/think\s*>/gi, (i, a) => (t.push(a), ""));
  if (/<\/?think\b/i.test(n)) throw new Error("思考块未闭合，无法解析提示词");
  return { text: n.trim(), thinkContent: t.join(`

`) };
}
const qr = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function Yr(e, t) {
  if (Object.keys(e).some((n) => !t.includes(n))) throw new Error("提示词 JSON 含未约定字段");
}
function yr(e, t) {
  if (e !== void 0 && typeof e != "string") throw new Error(`${t} 必须为字符串`);
  return e;
}
function Ob(e) {
  if (e === void 0) return;
  if (!Array.isArray(e)) throw new Error("semanticUnits 必须为数组");
  const t = ["subject", "action", "object", "state", "setting"];
  return e.map((n) => {
    if (!qr(n)) throw new Error("semanticUnits 单元必须为对象");
    if (Yr(n, ["role", "text", "weight", "aliases", "negated"]), !t.includes(n.role)) throw new Error("semanticUnits role 无效");
    if (typeof n.text != "string" || !n.text.trim()) throw new Error("semanticUnits text 不能为空");
    if (typeof n.weight != "number" || !Number.isFinite(n.weight)) throw new Error("semanticUnits weight 必须为有限数值");
    if (n.aliases !== void 0 && (!Array.isArray(n.aliases) || n.aliases.some((a) => typeof a != "string"))) throw new Error("semanticUnits aliases 必须为字符串数组");
    if (n.negated !== void 0 && typeof n.negated != "boolean") throw new Error("semanticUnits negated 必须为布尔值");
    const i = { role: n.role, text: n.text.trim(), weight: Math.max(0.1, Math.min(1, n.weight)) };
    return n.aliases !== void 0 && (i.aliases = [...new Set(n.aliases.map((a) => a.trim()).filter((a) => a && a !== i.text))]), n.negated !== void 0 && (i.negated = n.negated), i;
  });
}
function zb(e, t = { mode: "manual", selectionCount: 1 }) {
  const n = typeof t == "number" ? { mode: "manual", selectionCount: t } : t, i = Su(e), a = i.text.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, "$1").trim();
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
  const s = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = o.map((c) => {
    if (!qr(c)) throw new Error("提示词条目必须为对象");
    if (Yr(c, [n.mode === "manual" ? "index" : "quote", "basePrompt", "nlPrompt", "characters", "semanticUnits"]), typeof c.basePrompt != "string" || !c.basePrompt.trim()) throw new Error("basePrompt 不能为空");
    if (!Array.isArray(c.characters)) throw new Error("characters 必须为数组");
    const u = { basePrompt: c.basePrompt.trim(), nlPrompt: yr(c.nlPrompt, "nlPrompt"), characters: c.characters.map((m) => {
      if (!qr(m)) throw new Error("角色槽必须为对象");
      if (Yr(m, ["characterRef", "dynamicOverride", "negative"]), typeof m.characterRef != "string" || !/^@\S/.test(m.characterRef.trim())) throw new Error("角色必须使用 @角色名 引用");
      return { name: m.characterRef.trim().slice(1), dynamicOverride: yr(m.dynamicOverride, "dynamicOverride"), negative: yr(m.negative, "negative") };
    }) };
    if (c.semanticUnits !== void 0 && (u.semanticUnits = Ob(c.semanticUnits)), n.mode === "manual") {
      if (!Number.isInteger(c.index) || c.index < 1 || c.index > r || s.has(c.index)) throw new Error("选句编号缺失、重复或越界");
      u.index = c.index, s.add(u.index);
    } else {
      if (typeof c.quote != "string" || !c.quote.trim() || d.has(c.quote) || n.sourceText !== void 0 && !n.sourceText.includes(c.quote)) throw new Error("自动选句 quote 必须为本楼不重复的原文摘录");
      u.quote = c.quote, d.add(u.quote);
    }
    return u;
  });
  return n.mode === "manual" && f.sort((c, u) => c.index - u.index), { items: f, thinkContent: i.thinkContent, cleanedText: a };
}
function Ma(e, t) {
  return Wc(e, t).cleanedText;
}
function Rb(e) {
  var r;
  const t = e.mode ?? "manual", n = Math.max(0, Math.min(5, Math.floor(e.contextPreviousMessages ?? 1))), i = n ? (e.previousMessages ?? []).slice(-n).map((s) => {
    const d = Ma(typeof s == "string" ? s : s.mes, e.textCleaning);
    return d.trim() ? typeof s == "string" ? d : `${s.name ?? ""}: ${d}` : "";
  }).filter(Boolean).map((s, d) => `[前文 ${d + 1}] ${s}`).join(`
`) : "", a = (e.characters ?? []).map((s) => {
    var d, f, c, u;
    return { name: s.name, aliases: s.aliases, briefNote: s.briefNote ?? "", hasDefaultDynamic: !!((f = (d = s.defaultDynamic) == null ? void 0 : d.tags) != null && f.trim() || (u = (c = s.defaultDynamic) == null ? void 0 : c.natural) != null && u.trim()) };
  }), o = t === "auto" ? `从本楼正文选择 0..${Math.max(1, Math.min(5, e.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。` : (e.selections ?? []).map((s, d) => `[${d + 1}] ${s}`).join(`
`);
  if (t === "manual" && !((r = e.selections) != null && r.length)) throw new Error("手动模式至少需要一条选句");
  return [
    { role: "system", content: [e.preset.systemRules, e.preset.extraRules, e.preset.contextTemplate, _u(t)].map((s) => s.trim()).filter(Boolean).join(`

`) },
    { role: "user", content: [i && `前文（仅供理解，不可选句）：
${i}`, `角色名录：
${JSON.stringify(a)}`, `本楼正文：
${Ma(e.text, e.textCleaning)}`, `选句任务：
${o}`].filter(Boolean).join(`

`) }
  ];
}
function Cu() {
  const e = new Uint32Array(2);
  let t;
  do
    crypto.getRandomValues(e), t = (e[0] & 2097151) * 4294967296 + e[1];
  while (t >= Number.MAX_SAFE_INTEGER);
  return t;
}
function Yt(e) {
  throw new je({ code: "WORKFLOW_ERROR", userMessage: e });
}
const vt = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Iu(e, t, n, i) {
  (!Number.isSafeInteger(i) || i < 0 || i >= Number.MAX_SAFE_INTEGER) && Yt("seed 必须是有效的非负安全整数"), [n.width, n.height].every((c) => Number.isInteger(c) && c > 0) || Yt("画幅宽高必须为正整数");
  let a = !1, o = !1, r = "";
  for (let c = 0; c < e.length; c++) {
    const u = e[c];
    if (!a && u === "%") {
      const m = /^(%width%|%height%|%seed%)/.exec(e.slice(c));
      if (m) {
        r += JSON.stringify(m[0]), c += m[0].length - 1;
        continue;
      }
    }
    r += u, u === '"' && !o && (a = !a), o = u === "\\" && !o;
  }
  let s;
  try {
    s = JSON.parse(r);
  } catch {
    Yt("工作流不是有效 JSON，请导出 ComfyUI API 格式");
  }
  (!vt(s) || !Object.keys(s).length || Object.values(s).some((c) => !vt(c) || typeof c.class_type != "string" || !vt(c.inputs))) && Yt("工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）"), !e.includes("%prompt%") && !e.includes("%nl%") && Yt("工作流至少需要 %prompt% 或 %nl% 占位符");
  const d = {
    "%prompt%": e.includes("%nl%") ? t.positive : _o(t.positive, t.nl),
    "%nl%": t.nl ?? "",
    "%negative_prompt%": t.negative,
    "%width%": n.width,
    "%height%": n.height,
    "%seed%": i
  }, f = (c) => typeof c == "string" ? Object.hasOwn(d, c) ? d[c] : c.replace(/%[a-z_]+%/gi, (u) => (Object.hasOwn(d, u) || Yt(`未知工作流占位符：${u}`), String(d[u]))) : Array.isArray(c) ? c.map(f) : vt(c) ? Object.fromEntries(Object.entries(c).map(([u, m]) => [u, f(m)])) : c;
  return f(s);
}
function aa(e, t) {
  return e.endpoint.replace(/\/+$/, "") + t;
}
function Lb(e, t = 500) {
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
async function Db(e) {
  var T, S;
  if (e.connection.type !== "comfyui" || !e.profile.comfyParams) throw new je({ code: "CONFIG_ERROR", userMessage: "缺少 ComfyUI 连接或工作流" });
  const t = e.connection, n = Iu(e.profile.comfyParams.workflowJson, e.prompt, e.dimensions, e.seed), i = Yi(e.signal, t.timeoutMs), a = { ...(T = e.getStHeaders) == null ? void 0 : T.call(e), "Content-Type": "application/json" }, o = { "Content-Type": "application/json" };
  t.authHeaderName && e.secret && (o[t.authHeaderName] = e.secret);
  const r = t.channel === "st_proxy" ? "/api/sd/comfy/generate" : aa(t, "/prompt"), s = crypto.randomUUID(), d = t.channel === "st_proxy" ? { url: t.endpoint, prompt: JSON.stringify({ prompt: n }) } : { prompt: n, client_id: s };
  let f, c = !1, u;
  const m = async () => {
    let C;
    try {
      C = await (await Rt(aa(t, "/queue"), { headers: o })).json();
    } catch {
    }
    const R = (B) => {
      if (!Array.isArray(B)) return;
      const L = B.find((F) => Array.isArray(F) && typeof F[1] == "string" && (f ? F[1] === f : vt(F[3]) && F[3].client_id === s));
      return Array.isArray(L) ? L[1] : void 0;
    }, $ = vt(C) ? R(C.queue_running) : void 0, U = vt(C) ? R(C.queue_pending) : void 0, J = $ ?? U ?? f;
    J && await Rt(aa(t, $ ? "/interrupt" : "/queue"), {
      method: "POST",
      headers: o,
      body: JSON.stringify($ ? { prompt_id: J } : { delete: [J] })
    });
  }, k = () => {
    t.channel !== "direct" || !c || (u = m().catch((C) => console.warn("Inkframe ComfyUI 取消请求失败", C instanceof je ? C.code : "NETWORK")));
  };
  i.signal.addEventListener("abort", k, { once: !0 });
  try {
    (S = e.onPayloadReady) == null || S.call(e, d, r), c = !0;
    const C = await Rt(r, { method: "POST", headers: t.channel === "st_proxy" ? a : o, body: JSON.stringify(d), signal: i.signal });
    let R;
    if (t.channel === "st_proxy") {
      const $ = await C.json();
      R = await On(vt($) && typeof $.data == "string" ? $.data : $, { signal: i.signal });
    } else {
      const $ = await C.json();
      for ((!vt($) || typeof $.prompt_id != "string") && Yt(`ComfyUI 未返回 prompt_id：${JSON.stringify($)}`), f = $.prompt_id; ; ) {
        i.signal.throwIfAborted();
        const J = await (await Rt(aa(t, `/history/${encodeURIComponent(f)}`), { headers: o, signal: i.signal })).json();
        vt(J) || Yt("ComfyUI history 格式无效");
        const B = J[f];
        if (vt(B)) {
          vt(B.status) && B.status.status_str === "error" && Yt(`ComfyUI 执行失败：${JSON.stringify(B.status)}`), vt(B.outputs) || Yt("ComfyUI 输出缺失");
          const F = Object.values(B.outputs).flatMap((K) => vt(K) && Array.isArray(K.images) ? K.images : [])[0];
          (!vt(F) || typeof F.filename != "string") && Yt("ComfyUI 未返回有效图片文件");
          const q = new URLSearchParams({ filename: F.filename, subfolder: typeof F.subfolder == "string" ? F.subfolder : "", type: typeof F.type == "string" ? F.type : "output" }), ee = await Rt(aa(t, `/view?${q}`), { headers: o, signal: i.signal });
          R = await On(await ee.arrayBuffer(), { signal: i.signal });
          break;
        }
        await Lb(i.signal);
      }
    }
    return i.signal.throwIfAborted(), { ...R, responseFormat: R.format, seed: e.seed, ...e.dimensions, payloadSent: d, endpoint: r };
  } catch (C) {
    throw Xi(C, i);
  } finally {
    i.signal.removeEventListener("abort", k), i.dispose(), await u;
  }
}
const Ub = () => new je({ code: "CANCELLED", userMessage: "任务已取消" });
class xr {
  constructor(t, n = 1) {
    $n(this, "concurrency");
    $n(this, "pending", []);
    $n(this, "active", 0);
    this.concurrency = t === "nai" ? 1 : Math.max(1, Math.floor(n) || 1);
  }
  enqueue(t, n = {}) {
    var f, c;
    const i = new AbortController();
    let a, o;
    const r = new Promise((u, m) => {
      a = u, o = m;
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
        var u;
        return (u = n.signal) == null ? void 0 : u.removeEventListener("abort", d);
      },
      execute: async () => {
        try {
          i.signal.throwIfAborted();
          const u = await t(i.signal, s.runToken);
          s.cancelled || a(u);
        } catch (u) {
          s.cancelled || o(u);
        } finally {
          s.finished = !0, s.cleanup();
        }
      }
    }, d = () => {
      var u;
      s.cancelled || s.finished || (s.cancelled = !0, i.abort(), s.reject(Ub()), s.cleanup(), s.running || (this.pending = this.pending.filter((m) => m !== s)), s.position = -1, (u = s.notify) == null || u.call(s, -1), this.updatePositions());
    };
    return (f = n.signal) == null || f.addEventListener("abort", d, { once: !0 }), (c = n.signal) != null && c.aborted ? d() : (this.pending.push(s), this.updatePositions(), this.drain()), { promise: r, cancel: d, runToken: s.runToken, get queuePosition() {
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
const $u = { nai: new xr("nai"), comfyui: new xr("comfyui"), openai: new xr("openai") }, st = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function et(e) {
  throw new je({ code: "INVALID_RESPONSE", userMessage: "提示词 API 响应无效，请查看错误原文", rawDetail: e });
}
function Pu(e) {
  const t = e.connection;
  if (t.mode === "st_main") {
    const i = e.mainConfig ?? $m();
    return {
      chat_completion_source: i.source,
      model: i.model,
      reverse_proxy: i.reverseProxy ?? "",
      proxy_password: i.proxyPassword ?? "",
      ...i.source === "custom" ? { custom_url: i.customUrl ?? "", custom_include_headers: i.customIncludeHeaders ?? "", custom_include_body: i.customIncludeBody ?? "", custom_exclude_body: i.customExcludeBody ?? "" } : {}
    };
  }
  if (!t.baseUrl.trim()) throw new je({ code: "CONFIG_ERROR", userMessage: "请先填写提示词 API 地址" });
  const n = new URL(t.baseUrl);
  if (!["http:", "https:"].includes(n.protocol)) throw new je({ code: "CONFIG_ERROR", userMessage: "提示词 API 地址必须是 HTTP(S) URL" });
  return { chat_completion_source: "openai", model: t.model, reverse_proxy: t.baseUrl.replace(/\/+$/, ""), proxy_password: e.secret ?? "" };
}
function Wn(e, t) {
  return e == null ? "" : (typeof e != "string" && et(t), e);
}
function Au(e, t) {
  (!st(e) || e.error != null || e.type === "error") && et(t);
  const n = { text: "", reasoning: "", finished: !1 }, i = (a, o = !1) => {
    Array.isArray(a) || et(t);
    for (const r of a)
      if (st(r) || et(t), o) {
        const s = Wn(r.text, t);
        r.thought ? n.reasoning += s : n.text += s;
      } else r.type === "thinking" ? n.reasoning += Wn(r.thinking, t) : r.type === "text" && (n.text += Wn(r.text, t));
  };
  if (Array.isArray(e.content))
    i(e.content);
  else if (st(e.responseContent) && Array.isArray(e.responseContent.parts))
    i(e.responseContent.parts, !0);
  else if (Array.isArray(e.candidates) && e.candidates.length) {
    const a = e.candidates[0];
    st(a) || et(t), a.content !== void 0 && (st(a.content) || et(t), i(a.content.parts, !0)), n.finished = typeof a.finishReason == "string" && !!a.finishReason;
  } else if (Array.isArray(e.choices) && e.choices.length) {
    const a = e.choices[0];
    st(a) || et(t);
    const o = st(a.delta) ? a.delta : st(a.message) ? a.message : void 0;
    n.text = Wn((o == null ? void 0 : o.content) ?? a.text, t), n.reasoning = Wn((o == null ? void 0 : o.reasoning_content) ?? (o == null ? void 0 : o.reasoning), t), n.finished = a.finish_reason !== void 0 && a.finish_reason !== null;
  } else e.type === "content_block_delta" ? (st(e.delta) || et(t), n.text = Wn(e.delta.text, t), n.reasoning = Wn(e.delta.thinking, t), n.finished = e.delta.stop_reason != null) : e.type === "message_stop" || e.type === "message-end" || e.type === "stream-end" ? n.finished = !0 : e.type === "message_delta" ? (st(e.delta) || et(t), n.finished = e.delta.stop_reason != null) : st(e.delta) && st(e.delta.message) && st(e.delta.message.content) ? (n.text = Wn(e.delta.message.content.text, t), n.finished = e.delta.finish_reason != null) : st(e.message) && Array.isArray(e.message.content) ? i(e.message.content) : !["message_start", "content_block_start", "content_block_stop", "ping", "message-start", "content-start", "content-end"].includes(String(e.type)) && !e.usage && et(t);
  return n;
}
function Vb(e, t) {
  const { text: n, reasoning: i } = Au(e, t);
  return n.trim() || et(t), i ? `<think>${i}</think>
${n}` : n;
}
async function jb(e, t) {
  e.body || et("流式响应缺少 body");
  const n = e.body.getReader(), i = new TextDecoder();
  let a = "", o = "", r = "", s = "", d = !1, f = !1;
  const c = (m) => {
    const k = m.split(/\r?\n/).filter((C) => C.startsWith("data:")).map((C) => C.slice(5).replace(/^ /, "")).join(`
`);
    if (!k) return;
    if (k.trim() === "[DONE]") {
      d = !0;
      return;
    }
    let T;
    try {
      T = JSON.parse(k);
    } catch {
      et(k);
    }
    const S = Au(T, k);
    r += S.text, s += S.reasoning, f || (f = S.finished);
  }, u = () => {
    n.cancel().catch((m) => console.warn("Inkframe LLM 流取消失败", String(m)));
  };
  t == null || t.addEventListener("abort", u, { once: !0 });
  try {
    for (t == null || t.throwIfAborted(); !d; ) {
      const m = await n.read();
      t == null || t.throwIfAborted();
      const k = i.decode(m.value, { stream: !m.done });
      o += k, a += k;
      let T;
      for (; (T = /\r?\n\r?\n/.exec(a)) && (c(a.slice(0, T.index)), a = a.slice(T.index + T[0].length), !d); )
        ;
      if (m.done) {
        a.trim() && c(a);
        break;
      }
    }
    return !d && !f && et(`流式响应意外中断：${o}`), r.trim() || et(o || "提示词 API 返回空内容"), d && await n.cancel(), { text: s ? `<think>${s}</think>
${r}` : r, rawResponse: o };
  } finally {
    t == null || t.removeEventListener("abort", u), n.releaseLock();
  }
}
async function Hb(e) {
  var r, s, d;
  const t = "/api/backends/chat-completions/generate", n = e.connection, i = Pu(e);
  if (!i.model) throw new je({ code: "CONFIG_ERROR", userMessage: "请先选择提示词模型" });
  if (!e.messages.length) throw new je({ code: "CONFIG_ERROR", userMessage: "提示词请求不能为空" });
  const a = { ...i, messages: e.messages, stream: n.stream, temperature: n.temperature, max_tokens: n.maxTokens }, o = Yi(e.signal, n.timeoutMs || 12e4);
  try {
    (r = e.onPayloadReady) == null || r.call(e, a, t);
    const f = await Rt(t, { method: "POST", headers: { ...e.headers ?? _s(), "Content-Type": "application/json" }, body: JSON.stringify(a), signal: o.signal });
    let c;
    if ((s = f.headers.get("content-type")) != null && s.includes("text/event-stream") || n.stream && !((d = f.headers.get("content-type")) != null && d.includes("application/json")))
      c = await jb(f, o.signal);
    else {
      const u = await f.text();
      let m;
      try {
        m = JSON.parse(u);
      } catch {
        et(u);
      }
      c = { text: Vb(m, u), rawResponse: u };
    }
    return o.signal.throwIfAborted(), { ...c, payloadSent: a, httpStatus: f.status };
  } catch (f) {
    throw Xi(f, o);
  } finally {
    o.dispose();
  }
}
async function Eu(e) {
  const t = Yi(e.signal, e.connection.timeoutMs || 12e4);
  try {
    const i = await (await Rt("/api/backends/chat-completions/status", { method: "POST", headers: { ...e.headers ?? _s(), "Content-Type": "application/json" }, body: JSON.stringify(Pu(e)), signal: t.signal })).text();
    let a;
    try {
      a = JSON.parse(i);
    } catch {
      et(i);
    }
    st(a) && a.error && et(i);
    const o = Array.isArray(a) ? a : st(a) ? a.data ?? a.models : void 0;
    Array.isArray(o) || et(i);
    const r = o.map((s) => typeof s == "string" ? s : st(s) && typeof s.id == "string" ? s.id : void 0);
    return r.some((s) => s === void 0) && et(i), t.signal.throwIfAborted(), [...new Set(r)];
  } catch (n) {
    throw Xi(n, t);
  } finally {
    t.dispose();
  }
}
async function Fb(e) {
  return { ok: !0, models: await Eu(e) };
}
const xt = /* @__PURE__ */ mt([]);
function Us(e) {
  const t = Es({ ...e, id: e.id ?? crypto.randomUUID(), timestamp: e.timestamp ?? Date.now() });
  return xt.push(t), xt.length > 80 && xt.splice(0, xt.length - 80), t.id;
}
function Lt(e, t) {
  const n = xt.find((i) => i.id === e);
  n && Object.assign(n, Es(t));
}
function Bb() {
  xt.splice(0);
}
function Jb(e) {
  const t = e === void 0 ? xt : xt.find((n) => n.id === e);
  if (t === void 0) throw new Error("调试日志不存在");
  return JSON.stringify(Es(t), null, 2);
}
const Wb = { nai: Zm, comfyui: Db, openai: xg };
function Tu(e) {
  return Wb[e.profile.backendType](e);
}
const Xr = /* @__PURE__ */ new Set();
function Kb(e) {
  return Xr.add(e), () => {
    Xr.delete(e);
  };
}
function on(e) {
  for (const t of Xr) t(e);
}
function Sn(e, t = {}) {
  var r;
  const n = Wt(), i = (r = n.chat) == null ? void 0 : r[e];
  if (!i) return;
  const a = Ct(n), o = kn(i);
  if (!(t.chatId !== void 0 && t.chatId !== a || t.swipeId !== void 0 && t.swipeId !== o))
    return { context: n, message: i, messageId: e, chatId: a, swipeId: o, text: i.mes };
}
function ri(e) {
  var n;
  const t = Ye();
  return !!t && Ct(t) === e.chatId && ((n = t.chat) == null ? void 0 : n[e.messageId]) === e.message && kn(e.message) === e.swipeId && e.message.mes === e.text;
}
function Si(e, t) {
  return { chatId: e.chatId, messageId: e.messageId, swipeId: e.swipeId, annotationId: t };
}
function Jt(e, t) {
  var n;
  return (n = vn(e.message, e.swipeId)) == null ? void 0 : n.annotations.find((i) => i.id === t);
}
const lo = () => ({ characters: Ci(z.globalCharacters, De.characters) });
function Vs(e, t, n) {
  if (n !== void 0) {
    const o = ti(n, t, lo());
    if (o.status !== "orphaned" || n === e.text) return { range: o, sourceText: n };
  }
  const i = ti(e.text, t, lo());
  if (i.status !== "orphaned") return { range: i, sourceText: e.text };
  const a = Ma(e.text, z.textCleaning);
  return { range: ti(a, t, lo()), sourceText: a };
}
function Qn(e, t, n) {
  return ri(e) && Ji(t, n) ? Jt(e, t.annotationId) : void 0;
}
let id = Promise.resolve();
function Cn(e, t, n) {
  t(), on(e.messageId);
  const i = id.then(async () => {
    try {
      await rg(e.context);
    } catch (a) {
      throw n == null || n(), on(e.messageId), a;
    }
  });
  return id = i.then(() => {
  }, () => {
  }), i;
}
function Ha(e = z.activeProfileId) {
  const t = z.profiles.find((n) => n.id === e);
  if (!t) throw new Error("请先选择有效的模型方案");
  return t;
}
function Mu(e, t, n, i, a) {
  const o = {
    profileId: e.id,
    profileName: e.name,
    stylePresetId: t.id,
    stylePresetName: t.name,
    backendType: e.backendType,
    modelOrWorkflow: Ns(e),
    promptMode: e.promptMode,
    sizePreset: n.sizePreset,
    width: i.width,
    height: i.height,
    seed: i.seed,
    durationMs: a
  };
  if (e.backendType === "nai" && e.naiParams) {
    const { model: r, steps: s, scale: d, cfgRescale: f, sampler: c, noiseSchedule: u, useCharCaptions: m, varietyBoost: k } = e.naiParams, T = r === "nai-diffusion-5-full-medium";
    o.naiParams = {
      model: r,
      steps: T ? 14 : s,
      scale: d,
      cfgRescale: T ? 0 : f,
      sampler: T ? "k_euler_ancestral" : c,
      noiseSchedule: r.startsWith("nai-diffusion-5-") ? "karras" : u,
      useCharCaptions: m,
      varietyBoost: k
    };
  }
  if (e.backendType === "openai" && e.openaiParams) {
    const { model: r, apiMode: s, sizeParam: d, quality: f } = e.openaiParams;
    o.openaiParams = { model: r, apiMode: s, sizeParam: d, ...f ? { quality: f } : {} };
  }
  return o;
}
function Nu(e, t, n, i) {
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
function Ou(e, t) {
  var i;
  const n = Ci(z.globalCharacters, De.characters);
  Object.assign(e.draft, {
    basePrompt: t.basePrompt,
    nlPrompt: t.nlPrompt,
    characters: t.characters.map((a) => {
      var o;
      return { ...a, cardId: (o = wi(n, a.name)) == null ? void 0 : o.id };
    })
  }), (i = t.semanticUnits) != null && i.length && (e.anchor.semanticUnits = t.semanticUnits.map((a) => ({ ...a, ...a.aliases ? { aliases: [...a.aliases] } : {} })), delete e.anchor.semanticDismissedQuote);
}
const va = () => De.autoGenerateOverride ?? z.autoGenerateAfterPrompt, wr = () => De.autoSelectOverride ?? z.autoSelectOnAssistantMessage;
function Gi(e) {
  return {
    errorSummary: e instanceof Error ? e.message : String(e),
    ...e instanceof je && e.httpStatus !== void 0 ? { httpStatus: e.httpStatus } : {},
    errorRaw: e instanceof je ? e.rawDetail ?? e.message : String(e)
  };
}
async function zu(e, t, n, i, a) {
  var m, k;
  const o = z.llmConnections.find((T) => T.id === z.activeLlmConnectionId);
  if (!o) throw new Error("请先配置提示词连接");
  const r = z.llmPresets.find((T) => T.id === t.llmPresetId);
  if (!r) throw new Error("提示词预设不存在");
  const s = Ma(e.text, z.textCleaning), d = Rb({
    preset: r,
    text: e.text,
    textCleaning: z.textCleaning,
    ...i,
    previousMessages: (m = e.context.chat) == null ? void 0 : m.slice(0, e.messageId),
    contextPreviousMessages: z.contextPreviousMessages,
    characters: Ci(z.globalCharacters, De.characters)
  });
  let f = { url: o.baseUrl, model: o.model, stream: o.stream, messages: d };
  const c = Date.now(), u = Us({
    kind: "llm",
    status: "running",
    chatId: e.chatId,
    messageId: e.messageId,
    swipeId: e.swipeId,
    annotationIds: a,
    llmDetail: f
  });
  try {
    n.signal.throwIfAborted();
    const T = await Hb({
      connection: JSON.parse(JSON.stringify(o)),
      secret: Bi(gi(o.id)),
      signal: n.signal,
      messages: d,
      onPayloadReady: (C, R) => {
        const $ = C;
        f = { ...f, url: $.custom_url || $.reverse_proxy || R, model: $.model ?? o.model }, Lt(u, { llmDetail: f });
      }
    });
    f = { ...f, rawResponse: T.rawResponse }, Lt(u, { httpStatus: T.httpStatus, llmDetail: f }), f = { ...f, thinkContent: Su(T.text).thinkContent }, Lt(u, { llmDetail: f });
    const S = zb(T.text, { ...i, selectionCount: (k = i.selections) == null ? void 0 : k.length, sourceText: s });
    return f = { ...f, parsedDraft: S.items }, Lt(u, {
      status: n.signal.aborted || !ri(e) ? "cancelled" : "success",
      durationMs: Date.now() - c,
      llmDetail: f
    }), S.items;
  } catch (T) {
    const { errorRaw: S, ...C } = Gi(T);
    throw Lt(u, {
      status: n.signal.aborted || !ri(e) ? "cancelled" : "error",
      durationMs: Date.now() - c,
      ...C,
      llmDetail: { ...f, errorRaw: S }
    }), T;
  }
}
async function js(e, t, n, i = {}) {
  const a = new AbortController(), o = [], r = () => {
    o.every((d) => !Ji(d.target, d.runToken)) && a.abort(), on(e.messageId);
  };
  for (const d of t) {
    const f = Si(e, d.id), c = Co(f, "prompting", r, { reusePending: i.retrySave });
    c && o.push({ target: f, runToken: c.runToken, annotation: d, pendingDraft: i.retrySave ? c.pendingDraft : void 0 });
  }
  if (!o.length) return [];
  n || on(e.messageId);
  const s = [];
  try {
    if (await (n == null ? void 0 : n()), !ri(e) || a.signal.aborted) return [];
    const d = o.filter((k) => Qn(e, k.target, k.runToken));
    if (!d.length) return [];
    let f;
    i.retrySave && d.every((k) => k.pendingDraft) ? f = d.map((k) => k.pendingDraft) : f = await zu(
      e,
      Ha(d[0].annotation.draft.profileId),
      a,
      { mode: "manual", selections: d.map((k) => k.annotation.anchor.exact) },
      d.map((k) => k.annotation.id)
    );
    const c = d.filter((k) => Qn(e, k.target, k.runToken));
    if (!c.length) return [];
    const u = /* @__PURE__ */ new Map();
    await Cn(e, () => {
      var k;
      for (let T = 0; T < d.length; T++) {
        const S = d[T], C = Qn(e, S.target, S.runToken);
        if (C) {
          const R = {
            draft: JSON.parse(JSON.stringify(C.draft)),
            writtenBasePrompt: "",
            writtenNlPrompt: void 0,
            writtenCharacters: [],
            semanticUnits: C.anchor.semanticUnits,
            semanticDismissedQuote: C.anchor.semanticDismissedQuote,
            writtenUnits: void 0
          };
          Ou(C, f[T]), R.writtenBasePrompt = C.draft.basePrompt, R.writtenNlPrompt = C.draft.nlPrompt, R.writtenCharacters = C.draft.characters, (k = f[T].semanticUnits) != null && k.length && (R.writtenUnits = C.anchor.semanticUnits), u.set(C.id, R), Qt(S.target, S.runToken, { pendingDraft: f[T] });
        }
      }
    }, () => {
      for (let k = 0; k < d.length; k++) {
        const T = d[k], S = Jt(e, T.target.annotationId), C = u.get(T.target.annotationId);
        S && C && (S.draft.basePrompt === C.writtenBasePrompt && (S.draft.basePrompt = C.draft.basePrompt), S.draft.nlPrompt === C.writtenNlPrompt && (C.draft.nlPrompt === void 0 ? delete S.draft.nlPrompt : S.draft.nlPrompt = C.draft.nlPrompt), S.draft.characters === C.writtenCharacters && (S.draft.characters = C.draft.characters), C.writtenUnits && (S.anchor.semanticUnits === C.writtenUnits && (C.semanticUnits === void 0 ? delete S.anchor.semanticUnits : S.anchor.semanticUnits = C.semanticUnits), S.anchor.semanticDismissedQuote === void 0 && C.semanticDismissedQuote !== void 0 && (S.anchor.semanticDismissedQuote = C.semanticDismissedQuote)));
      }
    });
    const m = [];
    for (const k of c) {
      Qt(k.target, k.runToken, { pendingDraft: void 0 });
      const T = Qn(e, k.target, k.runToken);
      T && (s.push(T), va() ? m.push(Hs(
        e.messageId,
        e.swipeId,
        T.id,
        { trigger: "auto", expectedRunToken: k.runToken }
      )) : Bt(k.target, k.runToken));
    }
    await Promise.all(m);
  } catch (d) {
    for (const f of o) Qn(e, f.target, f.runToken) && (a.signal.aborted ? Bt(f.target, f.runToken) : Qt(f.target, f.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Gi(d).errorSummary }));
  } finally {
    for (const d of o) (!ri(e) || !Jt(e, d.target.annotationId)) && Bt(d.target, d.runToken);
    on(e.messageId);
  }
  return s;
}
async function Gb(e, t, n = {}) {
  var c;
  const i = Sn(e, n);
  if (!i) return [];
  if (n.expectedMessageText !== void 0 && i.message.mes !== n.expectedMessageText) throw new Error("消息正文已修改，请重新选择标注片段");
  if (!t.length) return [];
  const a = Ha(), o = (u) => Vs(i, u, n.domText).range, r = ((c = vn(i.message, i.swipeId)) == null ? void 0 : c.annotations) ?? [], s = new Set(r.map((u) => u.id)), d = [];
  for (const u of r) {
    const m = o(u.anchor);
    m.status !== "orphaned" && d.push(m);
  }
  const f = t.filter((u) => {
    if (s.has(u.id)) return !1;
    const m = o(u.anchor);
    return m.status === "orphaned" || d.some((k) => m.start < k.end && k.start < m.end) ? !1 : (s.add(u.id), d.push(m), !0);
  }).map((u) => Nu(u.id, u.anchor, "manual", a));
  return f.length ? js(i, f, () => Cn(i, () => {
    for (const u of f) Rc(i.message, u, i.swipeId);
  })) : [];
}
async function qb(e, t, n, i = {}) {
  var s;
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  if (!a || !o) return;
  const r = (s = Qe.get(Pt(Si(a, n)))) == null ? void 0 : s.pendingAnchorSync;
  r ? await Ru(e, t, n, r) : await js(a, [o], void 0, i);
}
async function Ru(e, t, n, i = {}) {
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  if (!a || !o) return;
  const r = Si(a, n), s = Qe.get(Pt(r));
  if (s && s.phase !== "error") return;
  const { range: d, sourceText: f } = Vs(a, o.anchor, i.domText);
  if (d.status === "orphaned") throw new Error("原句已失锚，请重新选择正文");
  const c = o.anchor;
  let u;
  await js(a, [o], async () => {
    const m = Qe.get(Pt(r)).runToken;
    Qt(r, m, { pendingAnchorSync: { ...i } }), await Cn(a, () => {
      o.anchor = za(f, d.start, d.end), u = o.anchor;
    }, () => {
      o.anchor === u && (o.anchor = c);
    }), Qt(r, m, { pendingAnchorSync: void 0 });
  });
}
async function Yb(e, t, n, i = {}) {
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  if (!a || !o) return;
  const { range: r } = Vs(a, o.anchor, i.domText);
  if (r.status === "orphaned") throw new Error("原句已失锚，请重新选择正文");
  const s = o.anchor, d = s.semanticDismissedQuote;
  await Cn(a, () => {
    s.semanticDismissedQuote = r.matchedText;
  }, () => {
    s.semanticDismissedQuote === r.matchedText && (d === void 0 ? delete s.semanticDismissedQuote : s.semanticDismissedQuote = d);
  });
}
function co(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
  return `${e.length}:${(t >>> 0).toString(16)}`;
}
async function Lu(e, t = {}) {
  var k, T, S;
  const n = Sn(e, t), i = t.source ?? "manual";
  if (!n || i === "auto" && !wr()) return [];
  if (!Ma(n.text, z.textCleaning).trim()) return [];
  const o = co(n.text);
  if (i === "auto" && ((k = vn(n.message, n.swipeId)) == null ? void 0 : k.autoPlannedHash) === o) return [];
  const r = new AbortController(), s = Si(n, "$auto-select"), d = Co(s, "prompting", () => r.abort());
  if (!d) return [];
  const f = () => ri(n) && Ji(s, d.runToken) && !r.signal.aborted && (i !== "auto" || wr()), c = i === "auto" ? yn(wr, (C) => {
    !C && Ji(s, d.runToken) && Pi(s);
  }, { flush: "sync" }) : void 0, u = [], m = [];
  on(e);
  try {
    const C = Ha(), R = await zu(
      n,
      C,
      r,
      { mode: "auto", maxSelections: Math.max(1, Math.min(5, t.maxSelections ?? z.autoSelectMaxSentences)) },
      []
    );
    if (!f()) return [];
    const $ = [];
    for (const J of ((T = vn(n.message, n.swipeId)) == null ? void 0 : T.annotations) ?? []) {
      const B = ti(n.text, J.anchor, lo());
      B.status !== "orphaned" && $.push(B);
    }
    for (const J of R) {
      const B = $g(n.text, z.textCleaning, J.quote, $);
      if (!B) continue;
      const L = za(n.text, B.start, B.end);
      $.push(B);
      const F = Nu(crypto.randomUUID(), L, i, C);
      Ou(F, J), u.push(F);
    }
    for (const J of u) {
      const B = Si(n, J.id), L = Co(B, "prompting");
      L && m.push({ target: B, runToken: L.runToken });
    }
    if (await Cn(n, () => {
      for (const J of u) Rc(n.message, J, n.swipeId);
      i === "auto" && (vn(n.message, n.swipeId, !0).autoPlannedHash = o);
    }), !f()) return [];
    Bt(s, d.runToken);
    const U = [];
    for (const J of m)
      Qn(n, J.target, J.runToken) && (va() ? U.push(Hs(
        e,
        n.swipeId,
        J.target.annotationId,
        { trigger: "auto", expectedRunToken: J.runToken }
      )) : Bt(J.target, J.runToken));
    await Promise.all(U);
  } catch (C) {
    f() && Qt(s, d.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Gi(C).errorSummary });
    for (const R of m) Qn(n, R.target, R.runToken) && Qt(R.target, R.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Gi(C).errorSummary });
    return [];
  } finally {
    c == null || c(), Bt(s, d.runToken);
    for (const C of m)
      (!ri(n) || ((S = Qe.get(Pt(C.target))) == null ? void 0 : S.phase) !== "error") && Bt(C.target, C.runToken);
    on(e);
  }
  return u;
}
async function Hs(e, t, n, i = {}) {
  var C, R;
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  if (!a || !o) return;
  const r = Si(a, n), s = new AbortController();
  if (i.trigger === "auto" && !va()) {
    i.expectedRunToken && Bt(r, i.expectedRunToken);
    return;
  }
  if (i.expectedRunToken && ((C = Qe.get(Pt(r))) == null ? void 0 : C.phase) !== "prompting") return;
  const d = i.expectedRunToken ? ah(r, i.expectedRunToken, "queued", () => s.abort()) : Co(r, "queued", () => s.abort(), { reusePending: i.retrySave });
  if (!d) return;
  const f = () => !s.signal.aborted && !!Qn(a, r, d.runToken) && (i.trigger !== "auto" || va()), c = i.trigger === "auto" ? yn(va, ($) => {
    !$ && Ji(r, d.runToken) && Pi(r);
  }, { flush: "sync" }) : void 0, u = Date.now();
  let m, k, T = "generating";
  const S = async ($) => {
    var L;
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    const U = Jt(a, n), J = U.selectedCandidateId;
    await Cn(a, () => {
      ag(U, $), T = "saving", Qt(r, d.runToken, { pendingCandidate: $ });
    }, () => {
      U.candidates = U.candidates.filter((F) => F.id !== $.id), U.selectedCandidateId === $.id && (U.selectedCandidateId = J);
    }), Qt(r, d.runToken, { pendingCandidate: void 0 });
    const B = $.paramsSnapshot;
    try {
      await hu({
        ...$,
        source: "floor",
        ...r,
        quote: o.anchor.exact,
        profileName: (B == null ? void 0 : B.profileName) ?? ((L = z.profiles.find((F) => F.id === $.profileId)) == null ? void 0 : L.name) ?? $.profileId,
        stylePresetId: B == null ? void 0 : B.stylePresetId,
        stylePresetName: B == null ? void 0 : B.stylePresetName,
        durationMs: B == null ? void 0 : B.durationMs
      });
    } catch {
    }
  };
  on(e);
  try {
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    if (i.retrySave && d.pendingCandidate) {
      await S(d.pendingCandidate), Bt(r, d.runToken);
      return;
    }
    const $ = JSON.parse(JSON.stringify(o.draft)), U = JSON.parse(JSON.stringify(Ha($.profileId))), J = z.imageConnections.find((V) => V.id === U.connectionId && V.type === U.backendType);
    if (!J) throw new Error("生图连接不存在或后端类型不匹配");
    const B = JSON.parse(JSON.stringify(J)), L = Bi($i(U.backendType, B.id)), F = z.stylePresets.find((V) => V.id === ($.stylePresetId ?? U.defaultStylePresetId));
    if (!F) throw new Error("画风预设不存在");
    const q = JSON.parse(JSON.stringify(F)), ee = $s($, U, q, z.globalCharacters, De.characters), K = Is($.sizePreset, $.customWidth, $.customHeight), G = U.backendType === "nai" ? ((R = U.naiParams) == null ? void 0 : R.seed) ?? Oc() : Cu(), W = Ns(U);
    if (k = {
      backendType: U.backendType,
      endpoint: B.endpoint,
      channel: B.type === "comfyui" ? B.channel : void 0,
      modelOrWorkflow: W,
      payload: null
    }, m = Us({
      kind: "image",
      status: "running",
      chatId: a.chatId,
      messageId: e,
      swipeId: t,
      annotationIds: [n],
      imageDetail: k
    }), !f()) throw new DOMException("任务已失效", "AbortError");
    const M = await $u[U.backendType].enqueue((V) => {
      if (!f()) throw new DOMException("任务已失效", "AbortError");
      return Tu({
        profile: U,
        connection: B,
        secret: L,
        prompt: ee,
        dimensions: K,
        seed: G,
        signal: V,
        onPayloadReady: (de, ke) => {
          k = { ...k, payload: de, endpoint: ke }, Lt(m, { imageDetail: k });
        }
      });
    }, { signal: s.signal, onPosition: (V) => {
      V >= 0 && Qt(r, d.runToken, { phase: V === 0 ? "generating" : "queued", queuePosition: V || void 0 }) && on(e);
    } }).promise;
    if (k = { ...k, endpoint: M.endpoint, payload: M.payloadSent, responseFormat: M.responseFormat }, Lt(m, { imageDetail: k }), !f()) throw new DOMException("任务已失效", "AbortError");
    const N = await As(M, { signal: s.signal });
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    await S({
      id: crypto.randomUUID(),
      path: N,
      createdAt: Date.now(),
      profileId: U.id,
      backendType: U.backendType,
      modelOrWorkflow: W,
      seed: M.seed,
      width: M.width,
      height: M.height,
      finalPromptSnapshot: ee,
      paramsSnapshot: Mu(U, q, $, M, Date.now() - u)
    }), Bt(r, d.runToken), Lt(m, { status: "success", durationMs: Date.now() - u, imageDetail: { ...k, savedPath: N } });
  } catch ($) {
    const U = !f(), { errorRaw: J, ...B } = Gi($);
    m && Lt(m, {
      status: U ? "cancelled" : "error",
      durationMs: Date.now() - u,
      ...B,
      imageDetail: { ...k, errorRaw: J }
    }), U ? Bt(r, d.runToken) : Qt(r, d.runToken, { phase: "error", failedPhase: T, errorMessage: B.errorSummary });
  } finally {
    c == null || c(), (!ri(a) || !Jt(a, n)) && Bt(r, d.runToken), on(e);
  }
}
async function Xb(e, t = {}) {
  var C, R, $, U, J, B;
  (C = t.signal) == null || C.throwIfAborted();
  const n = JSON.parse(JSON.stringify(Ha(t.profileId))), i = JSON.parse(JSON.stringify(e)), a = z.imageConnections.find((L) => L.id === n.connectionId && L.type === n.backendType);
  if (!a) throw new Error("生图连接不存在或后端类型不匹配");
  const o = JSON.parse(JSON.stringify(a)), r = Bi($i(n.backendType, o.id)), s = "A single anime girl portrait, upper body, looking at the viewer, clean simple background.", d = {
    profileId: n.id,
    stylePresetId: i.id,
    sizePreset: n.defaultSize,
    customWidth: n.defaultCustomWidth,
    customHeight: n.defaultCustomHeight,
    basePrompt: n.promptMode === "natural" ? s : "1girl, upper body, looking at viewer, simple background",
    ...n.promptMode === "hybrid" ? { nlPrompt: s } : {},
    characters: []
  }, f = $s(d, n, i), c = Is(d.sizePreset, d.customWidth, d.customHeight), u = n.backendType === "nai" ? ((R = n.naiParams) == null ? void 0 : R.seed) ?? Oc() : Cu(), m = Ns(n);
  let k = {
    backendType: n.backendType,
    endpoint: o.endpoint,
    channel: o.type === "comfyui" ? o.channel : void 0,
    modelOrWorkflow: m,
    payload: null
  };
  const T = Date.now(), S = Us({ kind: "image", status: "running", imageDetail: k });
  try {
    const L = await $u[n.backendType].enqueue((K) => Tu({
      profile: n,
      connection: o,
      secret: r,
      prompt: f,
      dimensions: c,
      seed: u,
      signal: K,
      onPayloadReady: (W, ne) => {
        k = { ...k, payload: W, endpoint: ne }, Lt(S, { imageDetail: k });
      }
    }), { signal: t.signal }).promise;
    k = { ...k, endpoint: L.endpoint, payload: L.payloadSent, responseFormat: L.responseFormat }, Lt(S, { imageDetail: k }), ($ = t.signal) == null || $.throwIfAborted();
    const F = await As(L, { signal: t.signal });
    if ((U = t.signal) == null || U.throwIfAborted(), !$t(F)) throw new Error("图片上传返回了无效的服务端图片路径");
    const q = Mu(n, i, d, L, Date.now() - T);
    let ee = {
      id: crypto.randomUUID(),
      path: F,
      createdAt: Date.now(),
      source: "style-preview",
      starred: !1,
      ...q,
      finalPromptSnapshot: f,
      paramsSnapshot: q
    };
    try {
      ee = await hu(ee);
    } catch {
    }
    return (J = t.signal) == null || J.throwIfAborted(), Lt(S, { status: "success", durationMs: Date.now() - T, imageDetail: { ...k, savedPath: F } }), { path: F, entry: ee };
  } catch (L) {
    const { errorRaw: F, ...q } = Gi(L);
    throw Lt(S, {
      status: (B = t.signal) != null && B.aborted ? "cancelled" : "error",
      durationMs: Date.now() - T,
      ...q,
      imageDetail: { ...k, errorRaw: F }
    }), L;
  }
}
async function Qb(e, t, n, i) {
  var r;
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  if (a && o) {
    const s = Si(a, n);
    ((r = Qe.get(Pt(s))) == null ? void 0 : r.phase) === "prompting" && Pi(s), oh(s), await Cn(a, () => {
      Object.assign(o.draft, i, i.characters === void 0 ? {} : { characters: i.characters.map((d) => ({ ...d })) });
      for (const d of ["negativeOverride", "stylePresetId", "nlPrompt", "customWidth", "customHeight"])
        Object.hasOwn(i, d) && i[d] === void 0 && delete o.draft[d];
    });
  }
}
function Du(e, t, n) {
  Pi({ chatId: Ct(), messageId: e, swipeId: t, annotationId: n }), on(e);
}
async function Zb(e, t, n) {
  Du(e, t, n);
  const i = Sn(e, { swipeId: t });
  i && Jt(i, n) && await Cn(i, () => {
    ig(i.message, n, t);
  });
}
async function e1(e, t, n, i) {
  const a = Sn(e, { swipeId: t }), o = a && Jt(a, n);
  a && o && await Cn(a, () => og(o, i));
}
async function t1(e) {
  const t = Sn(e.messageId);
  if (t) {
    for (const n of [...Qe.values()]) n.target.chatId === t.chatId && n.target.messageId === e.messageId && Pi(n.target);
    await Cn(t, () => {
      ng(t.message, e.swipeId);
    });
  }
}
function n1(e) {
  return {
    onEnterAnnotation: (t, n) => nh(t, n, {
      onConfirm: async (i) => {
        await Gb(i.messageId, i.selections, i);
      },
      onSelectExisting: (i) => {
        var a;
        return (a = e.onSelectExisting) == null ? void 0 : a.call(e, t, i);
      },
      onNotice: e.onNotice
    }),
    onAutoSelectMessage: async (t) => {
      await Lu(t, { source: "manual" });
    },
    onGenerateImage: Hs,
    onRerunPrompt: qb,
    onCancelTask: Du,
    onSyncAndRerunPrompt: Ru,
    onDismissDrift: Yb,
    onUpdateDraft: Qb,
    onDeleteAnnotation: Zb,
    onSelectCandidate: e1,
    onOpenLightbox: e.onOpenLightbox
  };
}
const Uu = "__ST_TAG_CLEAN_BRIDGE__", si = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Qr() {
  const e = globalThis[Uu];
  return si(e) ? e : void 0;
}
function Fs() {
  var t;
  const e = (t = Qr()) == null ? void 0 : t.chronoweave;
  return si(e) && typeof e.exportRules == "function" && typeof e.importRules == "function" ? e : void 0;
}
function Bs() {
  var t;
  const e = (t = Ye()) == null ? void 0 : t.extensionSettings;
  return si(e == null ? void 0 : e.chronoweave) ? e.chronoweave : si(e == null ? void 0 : e.memograph) ? e.memograph : void 0;
}
function Eo(e) {
  if (!Array.isArray(e)) throw new Error("标签清洗规则必须为数组");
  const t = [], n = /* @__PURE__ */ new Set();
  for (const i of e) {
    if (!si(i) || typeof i.id != "string" || !i.id.trim() || n.has(i.id) || typeof i.name != "string" || !i.name.trim() || typeof i.enabled != "boolean" || !["tag_name", "custom_regex"].includes(String(i.mode)) || !["drop_block", "unwrap_keep", "extract_channel"].includes(String(i.action)) || i.mode === "tag_name" && (typeof i.tagName != "string" || !Ms(i.tagName)) || ["tagName", "pattern", "flags", "replaceWith", "channelName"].some((r) => i[r] !== void 0 && typeof i[r] != "string")) continue;
    const a = i.builtin ?? i.builtIn;
    if (a !== void 0 && typeof a != "boolean" || i.order !== void 0 && (typeof i.order != "number" || !Number.isFinite(i.order))) continue;
    if (i.mode === "custom_regex") {
      if (typeof i.pattern != "string" || !i.pattern.trim()) continue;
      try {
        new RegExp(i.pattern, i.flags);
      } catch {
        continue;
      }
    }
    const o = {
      id: i.id,
      name: i.name,
      enabled: i.enabled,
      mode: i.mode,
      action: i.action,
      order: typeof i.order == "number" ? i.order : (t.length + 1) * 10,
      ...a !== void 0 ? { builtin: a } : {}
    };
    for (const r of ["tagName", "pattern", "flags", "replaceWith", "channelName"]) typeof i[r] == "string" && (o[r] = i[r]);
    t.push(o), n.add(o.id);
  }
  return t.sort((i, a) => i.order - a.order).map((i, a) => ({ ...i, order: (a + 1) * 10 }));
}
function i1(e) {
  return Eo(e);
}
function a1(e) {
  return Eo(e).map(({ channelName: t, ...n }) => ({ ...n, action: n.action === "extract_channel" ? "drop_block" : n.action }));
}
function Vu(e) {
  if (nn(e), !si(e) || e.version !== 1 || !["inkframe", "chronoweave"].includes(e.source) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt) || typeof e.stripInvisibleChars != "boolean" || !Array.isArray(e.rules)) throw new Error("标签清洗同步数据格式无效");
}
function ju() {
  const e = {
    version: 1,
    source: "inkframe",
    updatedAt: Date.now(),
    stripInvisibleChars: z.textCleaning.stripInvisibleChars,
    rules: i1(z.textCleaning.rules)
  };
  return nn(e), e;
}
function Zr(e) {
  Vu(e);
  const t = a1(e.rules);
  z.textCleaning.rules = t, z.textCleaning.stripInvisibleChars = e.stripInvisibleChars;
  const n = Ye();
  return n && zs(n), { count: t.length };
}
function o1() {
  const e = Qr() ?? {};
  globalThis[Uu] = e;
  const t = { id: "inkframe", displayName: "Inkframe", exportRules: ju, importRules: Zr };
  return e.inkframe = t, () => {
    const n = Qr();
    (n == null ? void 0 : n.inkframe) === t && delete n.inkframe;
  };
}
function ad() {
  const e = Fs() ? "bridge" : Bs() ? "settings" : "none";
  return { available: e !== "none", mode: e };
}
function r1() {
  const e = Fs();
  if (e) return { ...Zr(e.exportRules()), mode: "bridge" };
  const t = Bs();
  if (!t) throw new Error("未检测到 ChronoWeave，请先启用 ChronoWeave 插件");
  nn(t.tagRules);
  const n = si(t.compatibility) ? t.compatibility.stripInvisibleChars ?? !0 : !0;
  return { ...Zr({
    version: 1,
    source: "chronoweave",
    updatedAt: Date.now(),
    stripInvisibleChars: n,
    rules: t.tagRules
  }), mode: "settings" };
}
const s1 = /* @__PURE__ */ new Map([["updatevariable", "mvu"], ["update_variable", "mvu"], ["status", "status"], ["lk_status", "status"]]);
function od(e, t) {
  const n = t.filter((i) => i.action === "extract_channel");
  return e.map((i) => {
    var r;
    const a = n.find((s) => s.id === i.id) ?? n.find((s) => {
      var d, f;
      return i.mode === "tag_name" && s.mode === "tag_name" && ((d = s.tagName) == null ? void 0 : d.toLowerCase()) === ((f = i.tagName) == null ? void 0 : f.toLowerCase());
    }), o = (a == null ? void 0 : a.channelName) ?? (i.mode === "tag_name" ? s1.get(((r = i.tagName) == null ? void 0 : r.toLowerCase()) ?? "") : void 0);
    return i.action === "drop_block" && (a || o) ? { ...i, action: "extract_channel", ...o !== void 0 ? { channelName: o } : {} } : i;
  });
}
async function l1() {
  var a, o;
  const e = Fs(), t = ju();
  if (e) {
    const r = e.exportRules();
    return Vu(r), t.rules = od(t.rules, Eo(r.rules)), { ...await e.importRules(t), mode: "bridge" };
  }
  const n = Bs();
  if (!n) throw new Error("未检测到 ChronoWeave，请先启用 ChronoWeave 插件");
  nn(n.tagRules);
  const i = od(t.rules, Eo(n.tagRules ?? []));
  return n.tagRules = i.map(({ builtin: r, ...s }) => ({ ...s, ...r !== void 0 ? { builtIn: r } : {} })), n.compatibility = { ...si(n.compatibility) ? n.compatibility : {}, stripInvisibleChars: t.stripInvisibleChars }, (o = (a = Ye()) == null ? void 0 : a.saveSettingsDebounced) == null || o.call(a), { count: i.length, mode: "settings" };
}
const ba = /* @__PURE__ */ new Set();
let qt, Ui, Vi;
function rd() {
  Vi === void 0 && (Vi = requestAnimationFrame(() => {
    if (Vi = void 0, Ui) for (const e of ba) e(Ui);
  }));
}
const sd = "[data-inkframe-ignore], [data-inkframe-host], #inkframe-app-host";
function d1(e) {
  const t = e.target instanceof Element ? e.target : e.target.parentElement;
  if (t != null && t.closest(sd) || e.type === "attributes" && (t != null && t.classList.contains("ink-annotating")) && e.attributeName !== "mesid" && e.attributeName !== "swipeid")
    return !0;
  if (e.type === "childList") {
    const n = e.addedNodes ? Array.from(e.addedNodes) : [], i = e.removedNodes ? Array.from(e.removedNodes) : [], a = [...n, ...i];
    if (a.length > 0 && a.every((o) => o instanceof Element && o.matches(sd)))
      return !0;
  }
  return !1;
}
function c1(e) {
  const t = document.querySelector("#chat");
  if (!t) throw new Error("酒馆 #chat 尚未挂载");
  return Ui && Ui !== t && (qt == null || qt.disconnect(), qt = void 0), Ui = t, ba.add(e), qt || (qt = new MutationObserver((n) => {
    n.some((a) => !d1(a)) && rd();
  }), qt.observe(t, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ["mesid", "swipeid"] })), rd(), () => {
    ba.delete(e), ba.size || u1();
  };
}
function u1() {
  qt == null || qt.disconnect(), qt = void 0, Ui = void 0, Vi !== void 0 && cancelAnimationFrame(Vi), Vi = void 0, ba.clear();
}
function f1(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const { messageId: t, swipeId: n, newSwipeId: i } = e, a = (o) => typeof o == "number" && Number.isSafeInteger(o) && o >= 0;
  return a(t) && a(n) && a(i) ? { messageId: t, swipeId: n, newSwipeId: i } : void 0;
}
function Hu(e, t, n = Wt()) {
  var o, r;
  const i = n.eventSource;
  if (!i) throw new Error("酒馆事件总线尚未就绪");
  const a = ((o = n.event_types) == null ? void 0 : o[e]) ?? ((r = n.eventTypes) == null ? void 0 : r[e]) ?? e;
  if (!i.off && !i.removeListener) throw new Error("酒馆事件总线缺少取消订阅接口");
  return i.on(a, t), () => {
    i.off ? i.off(a, t) : i.removeListener(a, t);
  };
}
function p1(e, t = Wt()) {
  const n = [];
  try {
    for (const [i, a] of Object.entries(e)) n.push(Hu(i, a, t));
  } catch (i) {
    for (const a of n) a();
    throw i;
  }
  return () => {
    for (const i of n.splice(0)) i();
  };
}
function m1() {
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
const g1 = {
  key: 0,
  class: "ink-ann-bar",
  role: "region",
  "aria-label": "句子标注待确认栏"
}, h1 = { class: "ink-ann-bar-top" }, k1 = { class: "ink-ann-bar-status" }, v1 = { class: "ink-ann-bar-badge" }, b1 = {
  key: 0,
  class: "ink-ann-bar-hint"
}, y1 = {
  key: 0,
  class: "ink-ann-bar-anchor-tip",
  role: "status",
  "aria-live": "polite"
}, x1 = {
  key: 0,
  class: "ink-ann-bar-chips",
  role: "list"
}, w1 = ["data-ink-chip-id", "onClick"], _1 = { class: "ink-ann-chip-idx" }, S1 = ["title"], C1 = ["data-ink-remove-id", "aria-label", "onClick"], I1 = { class: "ink-ann-bar-actions" }, $1 = { class: "ink-ann-bar-secondary" }, P1 = /* @__PURE__ */ We({
  __name: "AnnotationBar",
  props: {
    session: {}
  },
  emits: ["select", "remove", "clear", "confirm", "cancel", "clearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = fe(() => n.session.selections.length), o = fe(() => a.value > 0), r = fe(() => n.session.rangeAnchorToken != null), s = fe(
      () => n.session.inputMode === "mobile" ? "轻点选句、长按划词，拖动水滴手柄可微调范围" : "按住左键拖选片段，拖动手柄可微调范围"
    );
    return (d, f) => e.session.active ? (w(), E("div", g1, [
      l("div", h1, [
        l("div", k1, [
          l("span", v1, [
            b(p(Z), {
              name: "highlighter",
              size: 13
            }),
            l("span", null, "已选 " + H(a.value) + " 处", 1)
          ]),
          !o.value && !r.value ? (w(), E("span", b1, H(s.value), 1)) : Y("", !0)
        ]),
        r.value ? (w(), E("div", y1, [
          f[4] || (f[4] = l("span", null, "已选起点，请轻点结束位置", -1)),
          l("button", {
            type: "button",
            class: "ink-ann-bar-anchor-clear",
            "data-ink-action": "clear-range-anchor",
            onClick: f[0] || (f[0] = (c) => i("clearRangeAnchor"))
          }, " 取消起点 ")
        ])) : Y("", !0)
      ]),
      o.value ? (w(), E("div", x1, [
        (w(!0), E(we, null, ze(e.session.selections, (c, u) => (w(), E("div", {
          key: c.id,
          class: pe(["ink-ann-chip", { "ink-ann-chip--active": e.session.activeSelectionId === c.id }]),
          "data-ink-chip-id": c.id,
          role: "listitem",
          onClick: (m) => i("select", c.id)
        }, [
          l("span", _1, H(u + 1), 1),
          l("span", {
            class: "ink-ann-chip-text",
            title: c.anchor.exact
          }, H(c.preview || c.anchor.exact), 9, S1),
          l("button", {
            type: "button",
            class: "ink-ann-chip-remove",
            "data-ink-remove-id": c.id,
            "aria-label": `移除第 ${u + 1} 处选句`,
            title: "移除此句",
            onClick: tt((m) => i("remove", c.id), ["stop"])
          }, [
            b(p(Z), {
              name: "close",
              size: 12
            })
          ], 8, C1)
        ], 10, w1))), 128))
      ])) : Y("", !0),
      l("div", I1, [
        l("div", $1, [
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: !o.value,
            "data-ink-action": "clear",
            onClick: f[1] || (f[1] = (c) => i("clear"))
          }, {
            default: Q(() => [...f[5] || (f[5] = [
              Ce(" 清空 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "cancel",
            onClick: f[2] || (f[2] = (c) => i("cancel"))
          }, {
            default: Q(() => [...f[6] || (f[6] = [
              Ce(" 取消 ", -1)
            ])]),
            _: 1
          })
        ]),
        b(p(ae), {
          variant: "primary",
          size: "sm",
          class: pe(["ink-ann-bar-cta", { "ink-ann-bar-cta--ready": o.value }]),
          disabled: !o.value,
          "data-ink-action": "confirm",
          onClick: f[3] || (f[3] = (c) => i("confirm"))
        }, {
          default: Q(() => [
            b(p(Z), {
              name: "sparkles",
              size: 14
            }),
            l("span", null, "生成提示词 (" + H(a.value) + ")", 1)
          ]),
          _: 1
        }, 8, ["class", "disabled"])
      ])
    ])) : Y("", !0);
  }
}), A1 = ".ink-app-settings-modal .ink-modal{height:min(84vh,780px)}.ink-app-settings-modal .ink-modal-header{padding:16px 24px 14px}.ink-app-settings-modal .ink-modal-body{padding:0;overflow:hidden;display:flex;flex-direction:column}.ink-settings-brand{display:flex;align-items:center;gap:12px;min-width:0}.ink-settings-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);flex-shrink:0}.ink-settings-brand-text{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-brand-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;letter-spacing:.01em;color:var(--ink-text-primary);line-height:1.25}.ink-settings-brand-sub{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.3}.ink-settings-shell{display:flex;flex:1;min-height:0;overflow:hidden}.ink-settings-nav{display:flex;flex-direction:column;justify-content:space-between;width:212px;flex-shrink:0;padding:16px 12px;border-right:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow-y:auto}.ink-settings-nav-summary{margin-top:20px;padding:12px 10px 4px;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:8px}.ink-settings-nav-meta{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-nav-meta-label{font-size:11px;letter-spacing:.04em;color:var(--ink-text-muted)}.ink-settings-nav-meta-value{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-settings-content{flex:1;min-width:0;min-height:0;overflow-x:hidden;overflow-y:auto;padding:24px 28px 32px;background:var(--ink-bg-base)}.ink-page{display:flex;flex-direction:column;gap:24px}.ink-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid var(--ink-border)}.ink-page-heading{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-page-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;color:var(--ink-text-primary);line-height:1.3}.ink-page-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-page-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-section{display:flex;flex-direction:column;gap:14px;padding-top:20px;border-top:1px solid var(--ink-border)}.ink-section:first-of-type,.ink-section--flush{padding-top:0;border-top:none}.ink-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-section-heading{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-section-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35;display:inline-flex;align-items:center;gap:8px}.ink-section-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-list-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 12px;min-width:0;border-bottom:1px solid var(--ink-border-subtle);transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-list-row:last-child{border-bottom:none}.ink-list-row:hover{background:var(--ink-bg-elevated)}.ink-list-row--editing{background:var(--ink-accent-soft)}.ink-list-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-list-title-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-list-title{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);line-height:1.35;word-break:break-word}.ink-list-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-list-mono{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted);word-break:break-all}.ink-list-actions{display:flex;align-items:center;gap:4px;flex-shrink:0;flex-wrap:wrap}.ink-editor{display:flex;flex-direction:column;gap:16px;padding:18px 20px;border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--ink-border)}.ink-editor-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary)}.ink-editor-grid{display:grid;gap:14px}.ink-editor-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-editor-grid--3{grid-template-columns:repeat(3,minmax(0,1fr))}.ink-editor-subblock{display:flex;flex-direction:column;gap:12px;padding-top:14px;border-top:1px solid var(--ink-border)}.ink-editor-subhead{display:flex;flex-direction:column;gap:3px}.ink-editor-subtitle{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);display:inline-flex;align-items:center;gap:8px}.ink-editor-subdesc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-editor-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--ink-border);flex-wrap:wrap}.ink-inline-row{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.ink-inline-grow{flex:1;min-width:180px}.ink-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);font-size:11px;font-weight:500;line-height:1.5;white-space:nowrap;border:1px solid transparent}.ink-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-badge--success{background:var(--ink-success-soft);border-color:var(--ink-success-border);color:var(--ink-success)}.ink-badge--warning{background:var(--ink-warning-soft);border-color:var(--ink-warning-border);color:var(--ink-warning)}.ink-badge--danger{background:var(--ink-danger-soft);border-color:var(--ink-danger-border);color:var(--ink-danger)}.ink-badge--info{background:var(--ink-info-soft);border-color:var(--ink-info-border);color:var(--ink-info)}.ink-badge--muted{background:var(--ink-bg-subtle);border-color:var(--ink-border);color:var(--ink-text-secondary)}.ink-badge--mono{font-family:var(--ink-font-mono)}.ink-segmented{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:var(--ink-radius-md);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);flex-wrap:wrap}.ink-segmented-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;padding:5px 12px;border:1px solid transparent;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-segmented-btn:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-segmented-btn--active{background:var(--ink-bg-base);color:var(--ink-accent);border-color:var(--ink-accent-border)}.ink-segmented-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-callout{display:flex;align-items:flex-start;gap:10px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:2.5px solid var(--ink-border-strong);background:var(--ink-bg-subtle);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-callout-icon{margin-top:2px;flex-shrink:0}.ink-callout-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-callout-title{font-weight:600;color:var(--ink-text-primary)}.ink-callout--info{border-left-color:var(--ink-info);background:var(--ink-info-soft)}.ink-callout--info .ink-callout-icon{color:var(--ink-info)}.ink-callout--accent{border-left-color:var(--ink-accent);background:var(--ink-accent-soft)}.ink-callout--accent .ink-callout-icon{color:var(--ink-accent)}.ink-callout--warning{border-left-color:var(--ink-warning);background:var(--ink-warning-soft)}.ink-callout--warning .ink-callout-icon{color:var(--ink-warning)}.ink-callout--danger{border-left-color:var(--ink-danger);background:var(--ink-danger-soft);color:var(--ink-text-primary)}.ink-callout--danger .ink-callout-icon,.ink-callout--danger .ink-callout-title{color:var(--ink-danger)}.ink-endpoint-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);flex-wrap:wrap}.ink-endpoint-preview-label{color:var(--ink-text-muted);flex-shrink:0}.ink-endpoint-preview-url{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-accent);word-break:break-all}.ink-endpoint-preview--stack{flex-direction:column;align-items:stretch;gap:6px}.ink-endpoint-preview-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-endpoint-preview-err{color:var(--ink-danger)}.ink-placeholder-strip{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.ink-placeholder-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:var(--ink-radius-pill);font-family:var(--ink-font-mono);font-size:11px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted)}.ink-placeholder-chip--found{border-color:var(--ink-success-border);background:var(--ink-success-soft);color:var(--ink-success)}.ink-placeholder-chip--required-missing{border-color:var(--ink-warning-border);background:var(--ink-warning-soft);color:var(--ink-warning)}.ink-collapse{border-top:1px solid var(--ink-border);padding-top:12px}.ink-collapse-trigger{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);color:var(--ink-text-primary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-collapse-trigger:hover{background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-collapse-trigger:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-collapse-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease);color:var(--ink-text-muted)}.ink-collapse-chevron--open{transform:rotate(180deg);color:var(--ink-accent)}.ink-collapse-body{margin-top:10px;display:flex;flex-direction:column;gap:10px}.ink-code-block{margin:0;padding:11px 13px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:280px;overflow-y:auto}.ink-think-block{display:flex;flex-direction:column;gap:6px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:3px solid var(--ink-accent);background:var(--ink-accent-soft)}.ink-think-label{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--ink-accent)}.ink-think-text{margin:0;font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:220px;overflow-y:auto}.ink-filter-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-filter-pill{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:5px 12px;border-radius:var(--ink-radius-pill);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-filter-pill:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-filter-pill--active{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-filter-count{font-family:var(--ink-font-mono);font-size:11px;opacity:.85}.ink-log-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-log-item{border-bottom:1px solid var(--ink-border-subtle)}.ink-log-item:last-child{border-bottom:none}.ink-log-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px 10px;border:none;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-log-summary:hover{background:var(--ink-bg-elevated)}.ink-log-summary-main{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}.ink-log-summary-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.ink-log-time{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted)}.ink-log-error-line{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.4;word-break:break-word}.ink-log-summary-right{display:flex;align-items:center;gap:6px;flex-shrink:0}.ink-log-detail{padding:14px 16px 18px;background:var(--ink-bg-elevated);border-top:1px solid var(--ink-border-subtle);display:flex;flex-direction:column;gap:12px}.ink-kv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ink-kv-item{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-kv-label{font-size:11px;color:var(--ink-text-muted)}.ink-kv-value{font-family:var(--ink-font-mono);font-size:12px;color:var(--ink-text-primary);word-break:break-all}.ink-detail-block{display:flex;flex-direction:column;gap:5px}.ink-detail-label{font-size:11.5px;font-weight:600;color:var(--ink-text-secondary)}.ink-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--ink-border-subtle);flex-wrap:wrap}.ink-setting-row:last-child{border-bottom:none}.ink-setting-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-setting-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary)}.ink-setting-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-range-wrap{display:flex;align-items:center;gap:12px;min-width:200px}.ink-range{flex:1;accent-color:var(--ink-accent);cursor:pointer}.ink-range-value{min-width:44px;text-align:right;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-sr-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}.ink-style-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(216px,1fr));gap:14px}.ink-style-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-style-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-style-card--editing{border-color:var(--ink-accent-border);box-shadow:0 0 0 1px var(--ink-accent-border)}.ink-style-cover{position:relative;width:100%;aspect-ratio:4 / 3;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-style-cover:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-style-cover-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-style-card:hover .ink-style-cover-img{transform:scale(1.025)}.ink-style-cover-placeholder{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);background:radial-gradient(circle at 26% 24%,var(--ink-accent-soft) 0%,transparent 62%),linear-gradient(145deg,var(--ink-bg-subtle) 0%,var(--ink-bg-elevated) 100%)}.ink-style-cover-placeholder .ink-icon{color:var(--ink-accent);opacity:.72}.ink-style-builtin-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#10111694;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500;line-height:1.4}.ink-style-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px 9px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-style-card-name{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-style-card-actions{display:inline-flex;align-items:center;gap:2px;flex-shrink:0}.ink-char-avatar{width:40px;height:40px;border-radius:10px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}.ink-char-avatar img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-field{display:flex;flex-direction:column;gap:8px}.ink-media-editor-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.ink-media-thumb{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);overflow:hidden;flex-shrink:0}.ink-media-thumb--cover{width:120px;height:90px}.ink-media-thumb--avatar{width:64px;height:64px;border-radius:var(--ink-radius-md)}.ink-media-thumb img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-thumb-empty{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--ink-text-muted);font-size:11px;background:radial-gradient(circle at 30% 30%,var(--ink-accent-soft) 0%,transparent 65%),var(--ink-bg-subtle)}.ink-media-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:180px}.ink-history-picker{padding:10px;border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-history-picker-empty{padding:14px 8px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-history-picker-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;max-height:196px;overflow-y:auto}.ink-history-picker-item{position:relative;aspect-ratio:1 / 1;padding:0;border:1.5px solid var(--ink-border);border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-history-picker-item:hover{border-color:var(--ink-accent);transform:scale(1.03)}.ink-history-picker-item--selected{border-color:var(--ink-accent);box-shadow:0 0 0 1px var(--ink-accent)}.ink-history-picker-item img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-gallery-toolbar{display:flex;flex-direction:column;gap:10px}.ink-gallery-toolbar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-gallery-search{flex:1;min-width:200px;max-width:320px}.ink-gallery-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ink-gallery-loading{display:flex;align-items:center;justify-content:center;gap:10px;padding:40px 16px;color:var(--ink-text-secondary);font-size:var(--ink-text-sm)}.ink-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}.ink-gallery-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-gallery-media{position:relative;width:100%;aspect-ratio:3 / 4;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-gallery-media:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-gallery-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-gallery-card:hover .ink-gallery-img{transform:scale(1.03)}.ink-gallery-broken{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);text-align:center;background:var(--ink-bg-subtle)}.ink-gallery-source-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#1011168f;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500}.ink-gallery-star-btn{position:absolute;top:7px;right:7px;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#10111685;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#f2eee8d9;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-star-btn:hover{background:#101116c7;color:#e6b86a;transform:scale(1.06)}.ink-gallery-star-btn--active{background:#d4a3593d;border-color:#d4a35999;color:#e6b86a}.ink-gallery-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-top:1px solid var(--ink-border-subtle)}.ink-gallery-title{font-size:11.5px;font-weight:500;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-gallery-time{font-family:var(--ink-font-mono);font-size:10.5px;color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-cleaning-preset-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ink-cleaning-preset-card{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);flex-wrap:wrap;transition:border-color var(--ink-duration-fast) var(--ink-ease)}.ink-cleaning-preset-card:hover{border-color:var(--ink-border-strong)}.ink-cleaning-preset-info{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-cleaning-save-preset{align-items:center}.ink-cleaning-rule-left{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1;width:100%}.ink-cleaning-rule-left>.ink-switch{width:auto;flex-shrink:0;margin-top:2px}.ink-cleaning-floor-picker{min-width:240px;max-width:340px;flex:1}.ink-cleaning-sandbox-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ink-cleaning-sandbox-pane{display:flex;flex-direction:column;gap:8px;min-width:0}.ink-cleaning-pane-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.ink-cleaning-empty-hits{padding:18px 12px;border-radius:var(--ink-radius-sm);border:1px dashed var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted);font-size:var(--ink-text-xs);text-align:center}.ink-cleaning-hit-list{display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:2px}.ink-cleaning-hit-item{display:flex;flex-direction:column;gap:5px;padding:9px 11px;border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-elevated)}.ink-cleaning-hit-rule{font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-text-primary)}.ink-cleaning-hit-excerpt{line-height:1.45;white-space:pre-wrap}.ink-app-ann-bar-dock{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) - 50);display:flex;align-items:flex-end;justify-content:center;padding:0 14px calc(14px + var(--ink-safe-bottom));pointer-events:none;box-sizing:border-box}.ink-app-ann-bar-dock>*{pointer-events:auto;width:min(640px,100%)}@media(max-width:768px){.ink-app-settings-modal .ink-modal{height:90vh;height:90dvh;max-height:90dvh}.ink-app-settings-modal .ink-modal-header{padding:12px 16px}.ink-settings-shell{flex-direction:column}.ink-settings-nav{position:sticky;top:0;z-index:10;width:100%;padding:4px 10px 0;border-right:none;border-bottom:1px solid var(--ink-border);overflow-x:auto;overflow-y:hidden}.ink-settings-nav .ink-tabs{flex-direction:row;align-items:center;border-bottom:none}.ink-settings-nav .ink-tab{min-height:var(--ink-touch-min);padding:10px 13px}.ink-settings-nav-summary{display:none}.ink-settings-content{padding:16px 16px calc(24px + var(--ink-safe-bottom))}.ink-editor{padding:14px}.ink-editor-grid--2,.ink-editor-grid--3{grid-template-columns:1fr}.ink-list-row{flex-direction:column;align-items:stretch}.ink-list-actions{justify-content:flex-end}.ink-segmented-btn,.ink-filter-pill,.ink-collapse-trigger,.ink-log-summary{min-height:var(--ink-touch-min)}.ink-style-grid{grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:10px}.ink-gallery-search{max-width:none;width:100%}.ink-gallery-filters{grid-template-columns:1fr}.ink-gallery-grid{grid-template-columns:repeat(auto-fill,minmax(144px,1fr));gap:10px}.ink-cleaning-preset-grid,.ink-cleaning-sandbox-grid{grid-template-columns:1fr}.ink-cleaning-floor-picker{min-width:0;max-width:none;width:100%}.ink-inline-grow{min-width:0;width:100%}.ink-segmented{max-width:100%}}", E1 = [
  { id: "connections", label: "API 连接", icon: "link" },
  { id: "profiles", label: "模型方案", icon: "layers" },
  { id: "presets", label: "预设库", icon: "palette" },
  { id: "characters", label: "角色卡", icon: "user" },
  { id: "cleaning", label: "标签清洗", icon: "sliders" },
  { id: "gallery", label: "历史画廊", icon: "image" },
  { id: "debug", label: "调试日志", icon: "terminal" },
  { id: "settings", label: "通用设置", icon: "settings" }
], Tt = /* @__PURE__ */ mt({
  open: !1,
  activeTab: "connections"
});
function Fu(e) {
  Tt.open = !0;
}
function Qo() {
  Tt.open = !1;
}
function T1(e) {
  if (Tt.open) {
    Qo();
    return;
  }
  Fu();
}
function Oe(e) {
  var t, n;
  try {
    Da(z);
  } catch (i) {
    return (t = e == null ? void 0 : e.error) == null || t.call(e, i instanceof Error ? i.message : String(i)), !1;
  }
  try {
    return zs(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") ? !0 : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
async function Na(e) {
  var t, n;
  try {
    return await Ng(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") || a.includes("当前没有可保存的聊天元数据") ? ((t = e == null ? void 0 : e.warning) == null || t.call(e, "当前未连接到聊天会话，本聊天覆盖仅暂存于内存"), !1) : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
function lt(e) {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? `${e}-${crypto.randomUUID().slice(0, 8)}` : `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
async function ii(e) {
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
function es(e, t) {
  if (typeof document > "u" || typeof Blob > "u" || typeof URL > "u")
    return !1;
  try {
    const n = new Blob([t], { type: "application/json;charset=utf-8" }), i = URL.createObjectURL(n), a = document.createElement("a");
    return a.href = i, a.download = e, a.rel = "noopener", document.body.appendChild(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e3), !0;
  } catch {
    return !1;
  }
}
function M1(e) {
  const t = e.type.toLowerCase();
  if (t === "image/png") return "png";
  if (t === "image/jpeg" || t === "image/jpg") return "jpg";
  if (t === "image/webp") return "webp";
  const n = e.name.toLowerCase();
  return n.endsWith(".png") ? "png" : n.endsWith(".jpg") || n.endsWith(".jpeg") ? "jpg" : n.endsWith(".webp") ? "webp" : null;
}
async function Bu(e) {
  const t = M1(e);
  if (!t)
    throw new Error("仅支持 PNG、JPG、WebP 图片");
  const n = await e.arrayBuffer(), i = new Uint8Array(n);
  if (i.length === 0)
    throw new Error("图片文件为空");
  return As({ bytes: i, extension: t });
}
const N1 = ["data-ink-lightbox-mode"], O1 = { class: "ink-lightbox-topbar" }, z1 = { class: "ink-lightbox-title-wrap" }, R1 = {
  class: "ink-lightbox-counter",
  "data-ink-lightbox-counter": ""
}, L1 = ["title"], D1 = { class: "ink-lightbox-top-actions" }, U1 = ["title", "aria-label"], V1 = ["aria-expanded"], j1 = { class: "ink-lightbox-main" }, H1 = ["src", "alt"], F1 = {
  key: 2,
  class: "ink-lightbox-broken",
  "data-ink-lightbox-broken": ""
}, B1 = {
  key: 0,
  class: "ink-lightbox-drawer",
  "aria-label": "生成参数与提示词",
  "data-ink-lightbox-drawer": ""
}, J1 = { class: "ink-lightbox-drawer-head" }, W1 = { class: "ink-lightbox-drawer-body" }, K1 = { class: "ink-lightbox-meta-grid" }, G1 = { class: "ink-lightbox-meta-cell" }, q1 = { class: "ink-lightbox-meta-value" }, Y1 = { class: "ink-lightbox-meta-cell" }, X1 = ["title"], Q1 = { class: "ink-lightbox-meta-cell" }, Z1 = ["title"], ey = { class: "ink-lightbox-meta-cell" }, ty = ["title"], ny = { class: "ink-lightbox-meta-cell" }, iy = { class: "ink-lightbox-meta-value" }, ay = { class: "ink-lightbox-meta-cell" }, oy = { class: "ink-lightbox-seed-row" }, ry = { class: "ink-lightbox-meta-value" }, sy = {
  key: 0,
  class: "ink-lightbox-meta-cell"
}, ly = { class: "ink-lightbox-meta-value" }, dy = {
  key: 1,
  class: "ink-lightbox-meta-cell"
}, cy = { class: "ink-lightbox-meta-value" }, uy = {
  key: 0,
  class: "ink-lightbox-params-section",
  "data-ink-nai-params-snapshot": ""
}, fy = { class: "ink-lightbox-param-chips" }, py = { class: "ink-param-chip" }, my = { class: "ink-param-chip-v" }, gy = { class: "ink-param-chip" }, hy = { class: "ink-param-chip-v" }, ky = { class: "ink-param-chip" }, vy = { class: "ink-param-chip-v" }, by = { class: "ink-param-chip" }, yy = { class: "ink-param-chip-v" }, xy = { class: "ink-param-chip" }, wy = { class: "ink-param-chip-v" }, _y = { class: "ink-param-chip" }, Sy = { class: "ink-param-chip-v" }, Cy = { class: "ink-param-chip" }, Iy = { class: "ink-param-chip-v" }, $y = {
  key: 1,
  class: "ink-lightbox-params-section",
  "data-ink-openai-params-snapshot": ""
}, Py = { class: "ink-lightbox-param-chips" }, Ay = { class: "ink-param-chip" }, Ey = { class: "ink-param-chip-v" }, Ty = { class: "ink-param-chip" }, My = { class: "ink-param-chip-v" }, Ny = {
  key: 0,
  class: "ink-param-chip"
}, Oy = { class: "ink-param-chip-v" }, zy = {
  key: 2,
  class: "ink-card-preview-box ink-lightbox-workflow-box",
  "data-ink-workflow-section": ""
}, Ry = { class: "ink-lightbox-workflow-head" }, Ly = ["aria-expanded"], Dy = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-workflow-body": ""
}, Uy = { class: "ink-card-preview-code ink-lightbox-workflow-code" }, Vy = { class: "ink-lightbox-bind-section" }, jy = { class: "ink-lightbox-bind-bar" }, Hy = {
  key: 0,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "style"
}, Fy = { class: "ink-lightbox-bind-panel-actions" }, By = {
  key: 1,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "char"
}, Jy = { class: "ink-lightbox-bind-panel-actions" }, Wy = {
  key: 3,
  class: "ink-lightbox-quote-block"
}, Ky = { class: "ink-lightbox-quote-body" }, Gy = { class: "ink-card-preview-section" }, qy = { class: "ink-card-preview-code" }, Yy = {
  key: 4,
  class: "ink-card-preview-section"
}, Xy = { class: "ink-card-preview-code" }, Qy = { class: "ink-card-preview-section" }, Zy = { class: "ink-card-preview-code" }, ex = {
  key: 5,
  class: "ink-card-preview-section"
}, tx = { class: "ink-card-preview-label" }, nx = { class: "ink-lightbox-drawer-foot" }, ix = /* @__PURE__ */ We({
  __name: "Lightbox",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = /* @__PURE__ */ me(!1), a = /* @__PURE__ */ me(!1), o = /* @__PURE__ */ me(!1), r = /* @__PURE__ */ me(null), s = /* @__PURE__ */ me(null), d = /* @__PURE__ */ me(""), f = /* @__PURE__ */ me(""), c = fe(() => ge.mode === "history"), u = fe(
      () => c.value ? yu() : []
    ), m = fe(
      () => {
        var y;
        return c.value ? u.value.length : ((y = ge.annotation) == null ? void 0 : y.candidates.length) ?? 0;
      }
    ), k = fe(() => {
      var j;
      if (m.value === 0) return -1;
      if (c.value) {
        const oe = u.value.findIndex(
          (D) => D.id === ge.historyEntryId
        );
        return oe >= 0 ? oe : 0;
      }
      const g = (((j = ge.annotation) == null ? void 0 : j.candidates) ?? []).findIndex((oe) => oe.id === ge.candidateId);
      return g >= 0 ? g : 0;
    }), T = fe(() => !c.value || k.value < 0 ? null : u.value[k.value] ?? null), S = fe(() => {
      var re, P, _, O;
      if (k.value < 0) return null;
      if (c.value) {
        const le = T.value;
        if (!le) return null;
        const se = le.paramsSnapshot, xe = (se == null ? void 0 : se.profileName) || le.profileName || ((re = z.profiles.find((it) => it.id === le.profileId)) == null ? void 0 : re.name) || "未记录", _e = (se == null ? void 0 : se.stylePresetId) ?? le.stylePresetId, Ne = (se == null ? void 0 : se.stylePresetName) || le.stylePresetName || (_e ? (P = z.stylePresets.find((it) => it.id === _e)) == null ? void 0 : P.name : "") || "未记录";
        return {
          id: le.id,
          path: le.path,
          createdAt: le.createdAt,
          quote: le.quote ?? "",
          backendType: (se == null ? void 0 : se.backendType) ?? le.backendType,
          profileId: (se == null ? void 0 : se.profileId) ?? le.profileId,
          profileName: xe,
          stylePresetId: _e,
          stylePresetName: Ne,
          modelOrWorkflow: (se == null ? void 0 : se.modelOrWorkflow) ?? le.modelOrWorkflow,
          seed: (se == null ? void 0 : se.seed) ?? le.seed,
          width: (se == null ? void 0 : se.width) ?? le.width,
          height: (se == null ? void 0 : se.height) ?? le.height,
          durationMs: (se == null ? void 0 : se.durationMs) ?? le.durationMs,
          finalPromptSnapshot: le.finalPromptSnapshot,
          paramsSnapshot: se,
          historyEntry: le
        };
      }
      const y = ge.annotation, g = y == null ? void 0 : y.candidates[k.value];
      if (!y || !g) return null;
      const j = g.paramsSnapshot, oe = (j == null ? void 0 : j.profileId) ?? g.profileId, D = (j == null ? void 0 : j.profileName) || ((_ = z.profiles.find((le) => le.id === oe)) == null ? void 0 : _.name) || oe || "未记录", x = j == null ? void 0 : j.stylePresetId, A = (j == null ? void 0 : j.stylePresetName) || (x ? (O = z.stylePresets.find((le) => le.id === x)) == null ? void 0 : O.name : "") || "未记录";
      return {
        id: g.id,
        path: g.path,
        createdAt: g.createdAt,
        quote: y.anchor.exact,
        backendType: (j == null ? void 0 : j.backendType) ?? g.backendType,
        profileId: oe,
        profileName: D,
        stylePresetId: x,
        stylePresetName: A,
        modelOrWorkflow: (j == null ? void 0 : j.modelOrWorkflow) ?? g.modelOrWorkflow,
        seed: (j == null ? void 0 : j.seed) ?? g.seed,
        width: (j == null ? void 0 : j.width) ?? g.width,
        height: (j == null ? void 0 : j.height) ?? g.height,
        durationMs: j == null ? void 0 : j.durationMs,
        finalPromptSnapshot: g.finalPromptSnapshot,
        paramsSnapshot: j
      };
    }), C = fe(() => m.value > 1), R = fe(() => {
      const y = S.value;
      if (!y || y.backendType !== "comfyui") return null;
      const g = (y.modelOrWorkflow || "").trim();
      if (!g) return null;
      try {
        const j = JSON.parse(g);
        if (j && typeof j == "object" && !Array.isArray(j)) {
          const oe = Object.keys(j).length;
          return {
            raw: g,
            formatted: JSON.stringify(j, null, 2),
            summary: oe > 0 ? `ComfyUI 工作流（${oe} 节点）` : "ComfyUI 工作流"
          };
        }
        return {
          raw: g,
          formatted: JSON.stringify(j, null, 2),
          summary: "ComfyUI 工作流"
        };
      } catch {
        return {
          raw: g,
          formatted: g,
          summary: g.length > 64 ? "ComfyUI 工作流" : g
        };
      }
    }), $ = fe(() => {
      var g;
      const y = S.value;
      return y ? y.backendType === "comfyui" ? ((g = R.value) == null ? void 0 : g.summary) ?? "ComfyUI 工作流" : (y.modelOrWorkflow || "").trim() || "未记录" : "未记录";
    }), U = fe(() => {
      const y = S.value;
      return !y || !y.width || !y.height ? "未记录" : `${y.width} × ${y.height}`;
    }), J = fe(() => {
      var g;
      const y = (g = S.value) == null ? void 0 : g.seed;
      return y !== void 0 ? String(y) : "未记录";
    }), B = fe(() => {
      var g;
      const y = (g = S.value) == null ? void 0 : g.durationMs;
      return y === void 0 || !Number.isFinite(y) ? "" : y >= 1e3 ? `${(y / 1e3).toFixed(1)}s` : `${Math.round(y)}ms`;
    }), L = fe(() => {
      var oe;
      const y = (oe = S.value) == null ? void 0 : oe.createdAt;
      if (!y) return "";
      const g = new Date(y);
      if (Number.isNaN(g.getTime())) return "";
      const j = (D) => String(D).padStart(2, "0");
      return `${g.getFullYear()}-${j(g.getMonth() + 1)}-${j(g.getDate())} ${j(g.getHours())}:${j(g.getMinutes())}`;
    }), F = fe(() => {
      var y, g;
      return ((g = (y = S.value) == null ? void 0 : y.paramsSnapshot) == null ? void 0 : g.naiParams) ?? null;
    }), q = fe(() => {
      var y, g;
      return ((g = (y = S.value) == null ? void 0 : y.paramsSnapshot) == null ? void 0 : g.openaiParams) ?? null;
    });
    function ee(y) {
      return y === "nai" ? "NovelAI" : y === "openai" ? "OpenAI 兼容" : "ComfyUI";
    }
    function K(y) {
      return y === "size" ? "像素尺寸 (size)" : y === "aspect_ratio" ? "纵横比 (aspect_ratio)" : "不发送 (none)";
    }
    const G = fe(() => {
      if (_i.value) return _i.value;
      const y = Ye();
      return y ? Ct(y) : "";
    }), W = fe(() => {
      const y = T.value;
      if (!y || y.messageId === void 0 || !y.chatId) return !1;
      const g = G.value;
      return !!(g && g === y.chatId);
    }), ne = fe(
      () => z.stylePresets.map((y) => ({
        value: y.id,
        label: y.name,
        thumbnail: y.coverImage
      }))
    ), M = fe(() => [
      ...z.globalCharacters.map((y) => ({
        value: `global:${y.id}`,
        label: `@${y.name}`,
        thumbnail: y.avatarImage,
        group: "全局角色"
      })),
      ...De.characters.map((y) => ({
        value: `chat:${y.id}`,
        label: `@${y.name}`,
        thumbnail: y.avatarImage,
        group: "当前聊天"
      }))
    ]);
    function N() {
      return typeof window > "u" || typeof window.matchMedia != "function" ? !0 : !window.matchMedia("(max-width: 767px)").matches;
    }
    function V(y) {
      const g = [];
      if (y.positive && g.push(`[Positive]
${y.positive}`), y.nl && g.push(`[NL]
${y.nl}`), y.negative && g.push(`[Negative]
${y.negative}`), y.charCaptions && y.charCaptions.length > 0) {
        const j = y.charCaptions.map((oe, D) => {
          const x = oe.negative ? `
  - ${oe.negative}` : "";
          return `#${D + 1} + ${oe.positive}${x}`;
        });
        g.push(`[CharCaptions]
${j.join(`
`)}`);
      }
      return g.join(`

`);
    }
    async function te() {
      const y = S.value;
      if (!y) return;
      const g = V(y.finalPromptSnapshot);
      if (!g) {
        t.warning("没有可复制的提示词");
        return;
      }
      await ii(g) ? t.success("已复制提示词") : t.error("复制失败");
    }
    async function de() {
      var j;
      const y = (j = S.value) == null ? void 0 : j.seed;
      if (y === void 0) return;
      await ii(String(y)) ? t.success(`已复制 Seed：${y}`) : t.error("复制失败");
    }
    async function ke() {
      const y = R.value;
      if (!y) return;
      await ii(y.formatted) ? t.success("已复制工作流") : t.error("复制失败");
    }
    function ye() {
      const y = S.value;
      if (!y || typeof document > "u") return;
      const g = document.createElement("a");
      g.href = y.path, g.download = y.path.split("/").pop() || `inkframe-${y.id}.png`, g.rel = "noopener", document.body.appendChild(g), g.click(), g.remove();
    }
    function Se() {
      var g;
      if (s.value === "style") {
        s.value = null;
        return;
      }
      if (z.stylePresets.length === 0) {
        t.warning("请先创建画风预设");
        return;
      }
      const y = (g = S.value) == null ? void 0 : g.stylePresetId;
      d.value = (y && z.stylePresets.some((j) => j.id === y) ? y : null) ?? z.stylePresets[0].id, s.value = "style";
    }
    function Ae() {
      const y = S.value;
      if (!y) return;
      if (!$t(y.path)) {
        t.error("当前图片路径无效，无法设为封面");
        return;
      }
      const g = z.stylePresets.find((oe) => oe.id === d.value);
      if (!g) {
        t.warning("请选择目标画风预设");
        return;
      }
      const j = g.coverImage;
      if (g.coverImage = y.path, !Oe(t)) {
        g.coverImage = j;
        return;
      }
      s.value = null, t.success(`已设为「${g.name}」封面`);
    }
    function ue() {
      if (s.value === "char") {
        s.value = null;
        return;
      }
      M.value.length !== 0 && (f.value = M.value[0].value, s.value = "char");
    }
    async function ve() {
      const y = S.value;
      if (!y) return;
      if (!$t(y.path)) {
        t.error("当前图片路径无效，无法设为头像");
        return;
      }
      const g = f.value.indexOf(":"), j = g >= 0 ? f.value.slice(0, g) : "global", oe = g >= 0 ? f.value.slice(g + 1) : f.value, x = (j === "chat" ? De.characters : z.globalCharacters).find((re) => re.id === oe);
      if (!x) {
        t.warning("请选择目标角色卡");
        return;
      }
      const A = x.avatarImage;
      if (x.avatarImage = y.path, j === "chat") {
        if (!await Na(t)) {
          x.avatarImage = A;
          return;
        }
      } else if (!Oe(t)) {
        x.avatarImage = A;
        return;
      }
      s.value = null, t.success(`已设为「@${x.name}」头像`);
    }
    async function ce() {
      const y = T.value;
      if (y)
        try {
          const g = await ku(y.id), j = ge.historyEntries.find((oe) => oe.id === y.id);
          j && (j.starred = g);
        } catch (g) {
          t.error(g instanceof Error ? g.message : "操作失败");
        }
    }
    function X() {
      var x;
      const y = T.value;
      if (!y || y.messageId === void 0 || typeof document > "u") return;
      const g = Ye(), j = g ? Ct(g) : "";
      if (!y.chatId || !j || j !== y.chatId) {
        t.info("当前聊天已切换，无法定位原楼层");
        return;
      }
      Xt(), Qo();
      let oe = null;
      if (y.annotationId) {
        const A = document.querySelectorAll("[data-inkframe-card-id]");
        for (const re of A)
          if (re.getAttribute("data-inkframe-card-id") === y.annotationId) {
            oe = re;
            break;
          }
      }
      if (oe || (oe = document.querySelector(`#chat .mes[mesid="${y.messageId}"]`)), !oe) {
        t.info("当前页面未找到对应楼层");
        return;
      }
      typeof oe.scrollIntoView == "function" && oe.scrollIntoView({ behavior: "smooth", block: "center" });
      const D = (x = oe.shadowRoot) == null ? void 0 : x.querySelector(".ink-card");
      D && (D.classList.remove("ink-card--flash"), D.classList.add("ink-card--flash"), setTimeout(() => D.classList.remove("ink-card--flash"), 1200));
    }
    async function ie() {
      const y = T.value;
      if (!(!y || !await n({
        title: "删除历史记录",
        message: "仅移除这条画廊记录，不会删除原图文件。",
        confirmText: "确认删除",
        danger: !0
      })))
        try {
          await Sb(y.id), Pb(y.id), t.success("已删除记录");
        } catch (j) {
          t.error(j instanceof Error ? j.message : "删除失败");
        }
    }
    function he(y) {
      y.target === y.currentTarget && Xt();
    }
    function be(y) {
      const g = y.touches[0];
      g && (r.value = { x: g.clientX, y: g.clientY });
    }
    function Pe(y) {
      if (!r.value || !C.value) {
        r.value = null;
        return;
      }
      const g = y.changedTouches[0];
      if (!g) {
        r.value = null;
        return;
      }
      const j = g.clientX - r.value.x, oe = g.clientY - r.value.y;
      r.value = null, Math.abs(j) >= 48 && Math.abs(j) > Math.abs(oe) * 1.2 && ia(j < 0 ? 1 : -1);
    }
    function h(y) {
      wt.value || ge.open && (Ua(y) || (y.key === "Escape" ? (y.preventDefault(), y.stopPropagation(), Xt()) : y.key === "ArrowLeft" ? (y.preventDefault(), y.stopPropagation(), ia(-1)) : y.key === "ArrowRight" && (y.preventDefault(), y.stopPropagation(), ia(1))));
    }
    function v() {
      typeof window < "u" && window.addEventListener("keydown", h, !0);
    }
    function I() {
      typeof window < "u" && window.removeEventListener("keydown", h, !0);
    }
    return yn(
      [() => ge.open, () => ge.mode],
      ([y, g]) => {
        s.value = null, a.value = !1, o.value = !1, y ? (i.value = g === "history" ? N() : !1, v()) : (i.value = !1, I());
      },
      { immediate: !0 }
    ), yn(
      () => {
        var y;
        return (y = S.value) == null ? void 0 : y.id;
      },
      () => {
        o.value = !1, a.value = !1, s.value = null;
      }
    ), wn(() => {
      I();
    }), (y, g) => p(ge).open && S.value ? (w(), E("div", {
      key: 0,
      class: "ink-lightbox-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "插图全屏灯箱",
      "data-ink-lightbox": "",
      "data-ink-lightbox-mode": p(ge).mode
    }, [
      l("header", O1, [
        l("div", z1, [
          l("span", R1, H(k.value + 1) + " / " + H(m.value), 1),
          S.value.quote ? (w(), E("span", {
            key: 0,
            class: "ink-lightbox-quote",
            title: S.value.quote
          }, H(S.value.quote), 9, L1)) : Y("", !0)
        ]),
        l("div", D1, [
          c.value && T.value ? (w(), E("button", {
            key: 0,
            type: "button",
            class: pe(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--starred": T.value.starred }]),
            "data-ink-action": "toggle-star",
            title: T.value.starred ? "取消收藏" : "收藏",
            "aria-label": T.value.starred ? "取消收藏" : "收藏",
            onClick: ce
          }, [
            b(p(Z), {
              name: T.value.starred ? "star-filled" : "star",
              size: 15
            }, null, 8, ["name"])
          ], 10, U1)) : Y("", !0),
          c.value && W.value ? (w(), E("button", {
            key: 1,
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "locate-floor",
            title: "定位原楼层",
            onClick: X
          }, [
            b(p(Z), {
              name: "external-link",
              size: 14
            }),
            g[11] || (g[11] = l("span", null, "定位楼层", -1))
          ])) : Y("", !0),
          l("button", {
            type: "button",
            class: pe(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--active": i.value }]),
            "data-ink-action": "toggle-drawer",
            "aria-expanded": i.value ? "true" : "false",
            title: "参数与提示词",
            onClick: g[0] || (g[0] = (j) => i.value = !i.value)
          }, [
            b(p(Z), {
              name: "info",
              size: 15
            }),
            g[12] || (g[12] = l("span", null, "参数", -1))
          ], 10, V1),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "download",
            title: "下载原图",
            "aria-label": "下载原图",
            onClick: ye
          }, [
            b(p(Z), {
              name: "download",
              size: 15
            })
          ]),
          c.value ? (w(), E("button", {
            key: 2,
            type: "button",
            class: "ink-lightbox-icon-btn ink-lightbox-icon-btn--danger",
            "data-ink-action": "delete-history",
            title: "删除记录",
            "aria-label": "删除记录",
            onClick: ie
          }, [
            b(p(Z), {
              name: "trash",
              size: 15
            })
          ])) : Y("", !0),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "close",
            title: "关闭 (Esc)",
            "aria-label": "关闭灯箱",
            onClick: g[1] || (g[1] = //@ts-ignore
            (...j) => p(Xt) && p(Xt)(...j))
          }, [
            b(p(Z), {
              name: "close",
              size: 16
            })
          ])
        ])
      ]),
      l("div", j1, [
        l("div", {
          class: "ink-lightbox-stage",
          "data-ink-lightbox-stage": "",
          onClick: he,
          onTouchstartPassive: be,
          onTouchendPassive: Pe
        }, [
          C.value ? (w(), E("button", {
            key: 0,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--prev",
            "data-ink-action": "prev",
            title: "上一张 (←)",
            "aria-label": "上一张",
            onClick: g[2] || (g[2] = tt((j) => p(ia)(-1), ["stop"]))
          }, [
            b(p(Z), {
              name: "chevron-left",
              size: 20
            })
          ])) : Y("", !0),
          o.value ? (w(), E("div", F1, [
            b(p(Z), {
              name: "image",
              size: 32
            }),
            g[13] || (g[13] = l("span", null, "原图已移除或无法加载", -1))
          ])) : (w(), E("img", {
            key: 1,
            class: "ink-lightbox-img",
            src: S.value.path,
            alt: S.value.quote || "插图预览",
            onError: g[3] || (g[3] = (j) => o.value = !0)
          }, null, 40, H1)),
          C.value ? (w(), E("button", {
            key: 3,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--next",
            "data-ink-action": "next",
            title: "下一张 (→)",
            "aria-label": "下一张",
            onClick: g[4] || (g[4] = tt((j) => p(ia)(1), ["stop"]))
          }, [
            b(p(Z), {
              name: "chevron-right",
              size: 20
            })
          ])) : Y("", !0)
        ], 32),
        i.value ? (w(), E("aside", B1, [
          l("div", J1, [
            g[14] || (g[14] = l("h3", { class: "ink-lightbox-drawer-title" }, "生成参数与提示词", -1)),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "收起参数栏",
              onClick: g[5] || (g[5] = (j) => i.value = !1)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", W1, [
            l("div", K1, [
              l("div", G1, [
                g[15] || (g[15] = l("span", { class: "ink-lightbox-meta-label" }, "后端", -1)),
                l("span", q1, H(ee(S.value.backendType)), 1)
              ]),
              l("div", Y1, [
                g[16] || (g[16] = l("span", { class: "ink-lightbox-meta-label" }, "模型方案", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: S.value.profileName
                }, H(S.value.profileName), 9, X1)
              ]),
              l("div", Q1, [
                g[17] || (g[17] = l("span", { class: "ink-lightbox-meta-label" }, "模型 / 工作流", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: $.value
                }, H($.value), 9, Z1)
              ]),
              l("div", ey, [
                g[18] || (g[18] = l("span", { class: "ink-lightbox-meta-label" }, "画风预设", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: S.value.stylePresetName
                }, H(S.value.stylePresetName), 9, ty)
              ]),
              l("div", ny, [
                g[19] || (g[19] = l("span", { class: "ink-lightbox-meta-label" }, "尺寸", -1)),
                l("span", iy, H(U.value), 1)
              ]),
              l("div", ay, [
                g[20] || (g[20] = l("span", { class: "ink-lightbox-meta-label" }, "Seed", -1)),
                l("div", oy, [
                  l("span", ry, H(J.value), 1),
                  S.value.seed !== void 0 ? (w(), E("button", {
                    key: 0,
                    type: "button",
                    class: "ink-lightbox-mini-btn",
                    "data-ink-action": "copy-seed",
                    title: "复制 Seed",
                    "aria-label": "复制 Seed",
                    onClick: de
                  }, [
                    b(p(Z), {
                      name: "copy",
                      size: 12
                    })
                  ])) : Y("", !0)
                ])
              ]),
              B.value ? (w(), E("div", sy, [
                g[21] || (g[21] = l("span", { class: "ink-lightbox-meta-label" }, "耗时", -1)),
                l("span", ly, H(B.value), 1)
              ])) : Y("", !0),
              L.value ? (w(), E("div", dy, [
                g[22] || (g[22] = l("span", { class: "ink-lightbox-meta-label" }, "生成时间", -1)),
                l("span", cy, H(L.value), 1)
              ])) : Y("", !0)
            ]),
            F.value ? (w(), E("div", uy, [
              g[30] || (g[30] = l("span", { class: "ink-card-preview-label" }, "采样参数", -1)),
              l("div", fy, [
                l("span", py, [
                  g[23] || (g[23] = l("span", { class: "ink-param-chip-k" }, "Steps", -1)),
                  l("span", my, H(F.value.steps), 1)
                ]),
                l("span", gy, [
                  g[24] || (g[24] = l("span", { class: "ink-param-chip-k" }, "CFG", -1)),
                  l("span", hy, H(F.value.scale), 1)
                ]),
                l("span", ky, [
                  g[25] || (g[25] = l("span", { class: "ink-param-chip-k" }, "Rescale", -1)),
                  l("span", vy, H(F.value.cfgRescale), 1)
                ]),
                l("span", by, [
                  g[26] || (g[26] = l("span", { class: "ink-param-chip-k" }, "Sampler", -1)),
                  l("span", yy, H(F.value.sampler), 1)
                ]),
                l("span", xy, [
                  g[27] || (g[27] = l("span", { class: "ink-param-chip-k" }, "Schedule", -1)),
                  l("span", wy, H(F.value.noiseSchedule), 1)
                ]),
                l("span", _y, [
                  g[28] || (g[28] = l("span", { class: "ink-param-chip-k" }, "角色分栏", -1)),
                  l("span", Sy, H(F.value.useCharCaptions ? "开启" : "关闭"), 1)
                ]),
                l("span", Cy, [
                  g[29] || (g[29] = l("span", { class: "ink-param-chip-k" }, "Variety+", -1)),
                  l("span", Iy, H(F.value.varietyBoost ? "开启" : "关闭"), 1)
                ])
              ])
            ])) : Y("", !0),
            q.value ? (w(), E("div", $y, [
              g[34] || (g[34] = l("span", { class: "ink-card-preview-label" }, "OpenAI 兼容参数", -1)),
              l("div", Py, [
                l("span", Ay, [
                  g[31] || (g[31] = l("span", { class: "ink-param-chip-k" }, "接口协议", -1)),
                  l("span", Ey, H(q.value.apiMode === "chat" ? "Chat 生图" : "Images API"), 1)
                ]),
                l("span", Ty, [
                  g[32] || (g[32] = l("span", { class: "ink-param-chip-k" }, "画幅方式", -1)),
                  l("span", My, H(K(q.value.sizeParam)), 1)
                ]),
                q.value.quality ? (w(), E("span", Ny, [
                  g[33] || (g[33] = l("span", { class: "ink-param-chip-k" }, "画质", -1)),
                  l("span", Oy, H(q.value.quality), 1)
                ])) : Y("", !0)
              ])
            ])) : Y("", !0),
            R.value ? (w(), E("div", zy, [
              l("div", Ry, [
                l("button", {
                  type: "button",
                  class: "ink-card-preview-toggle",
                  "aria-expanded": a.value ? "true" : "false",
                  "data-ink-action": "toggle-workflow",
                  onClick: g[6] || (g[6] = (j) => a.value = !a.value)
                }, [
                  g[35] || (g[35] = l("span", { class: "ink-card-preview-toggle-left" }, [
                    l("span", null, "工作流 JSON")
                  ], -1)),
                  b(p(Z), {
                    name: "chevron-down",
                    size: 14,
                    class: pe(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": a.value }])
                  }, null, 8, ["class"])
                ], 8, Ly),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  class: "ink-lightbox-workflow-copy",
                  "data-ink-action": "copy-workflow",
                  onClick: ke
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "copy",
                      size: 12
                    }),
                    g[36] || (g[36] = l("span", null, "复制工作流", -1))
                  ]),
                  _: 1
                })
              ]),
              a.value ? (w(), E("div", Dy, [
                l("pre", Uy, H(R.value.formatted), 1)
              ])) : Y("", !0)
            ])) : Y("", !0),
            l("div", Vy, [
              l("div", jy, [
                p(z).stylePresets.length > 0 ? (w(), Ie(p(ae), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-style",
                  onClick: Se
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "palette",
                      size: 13
                    }),
                    g[37] || (g[37] = l("span", null, "设为画风封面", -1))
                  ]),
                  _: 1
                })) : Y("", !0),
                M.value.length > 0 ? (w(), Ie(p(ae), {
                  key: 1,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-char",
                  onClick: ue
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "user",
                      size: 13
                    }),
                    g[38] || (g[38] = l("span", null, "设为角色头像", -1))
                  ]),
                  _: 1
                })) : Y("", !0)
              ]),
              s.value === "style" ? (w(), E("div", Hy, [
                b(p(qe), {
                  modelValue: d.value,
                  "onUpdate:modelValue": g[7] || (g[7] = (j) => d.value = j),
                  size: "sm",
                  options: ne.value,
                  placeholder: "选择画风预设"
                }, null, 8, ["modelValue", "options"]),
                l("div", Fy, [
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    onClick: g[8] || (g[8] = (j) => s.value = null)
                  }, {
                    default: Q(() => [...g[39] || (g[39] = [
                      Ce("取消", -1)
                    ])]),
                    _: 1
                  }),
                  b(p(ae), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-style",
                    onClick: Ae
                  }, {
                    default: Q(() => [...g[40] || (g[40] = [
                      Ce(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : s.value === "char" ? (w(), E("div", By, [
                b(p(qe), {
                  modelValue: f.value,
                  "onUpdate:modelValue": g[9] || (g[9] = (j) => f.value = j),
                  size: "sm",
                  options: M.value,
                  placeholder: "选择角色卡"
                }, null, 8, ["modelValue", "options"]),
                l("div", Jy, [
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    onClick: g[10] || (g[10] = (j) => s.value = null)
                  }, {
                    default: Q(() => [...g[41] || (g[41] = [
                      Ce("取消", -1)
                    ])]),
                    _: 1
                  }),
                  b(p(ae), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-char",
                    onClick: ve
                  }, {
                    default: Q(() => [...g[42] || (g[42] = [
                      Ce(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : Y("", !0)
            ]),
            S.value.quote ? (w(), E("div", Wy, [
              g[43] || (g[43] = l("span", { class: "ink-card-preview-label" }, "触发原句", -1)),
              l("blockquote", Ky, H(S.value.quote), 1)
            ])) : Y("", !0),
            l("div", Gy, [
              g[44] || (g[44] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
              l("pre", qy, H(S.value.finalPromptSnapshot.positive || "（空）"), 1)
            ]),
            S.value.finalPromptSnapshot.nl !== void 0 && S.value.finalPromptSnapshot.nl !== "" ? (w(), E("div", Yy, [
              g[45] || (g[45] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
              l("pre", Xy, H(S.value.finalPromptSnapshot.nl), 1)
            ])) : Y("", !0),
            l("div", Qy, [
              g[46] || (g[46] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
              l("pre", Zy, H(S.value.finalPromptSnapshot.negative || "（空）"), 1)
            ]),
            S.value.finalPromptSnapshot.charCaptions && S.value.finalPromptSnapshot.charCaptions.length > 0 ? (w(), E("div", ex, [
              l("span", tx, " 角色分栏 (" + H(S.value.finalPromptSnapshot.charCaptions.length) + ") ", 1),
              (w(!0), E(we, null, ze(S.value.finalPromptSnapshot.charCaptions, (j, oe) => (w(), E("pre", {
                key: oe,
                class: "ink-card-preview-code"
              }, "#" + H(oe + 1) + " + " + H(j.positive || "（空）") + H(j.negative ? `
    - ${j.negative}` : ""), 1))), 128))
            ])) : Y("", !0)
          ]),
          l("div", nx, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "copy-prompt",
              onClick: te
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "copy",
                  size: 13
                }),
                g[47] || (g[47] = l("span", null, "复制提示词", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "drawer-download",
              onClick: ye
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "download",
                  size: 13
                }),
                g[48] || (g[48] = l("span", null, "下载原图", -1))
              ]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ])
    ], 8, N1)) : Y("", !0);
  }
}), ax = {
  class: "ink-page",
  "data-ink-page": "characters"
}, ox = { class: "ink-page-header" }, rx = { class: "ink-page-actions" }, sx = { class: "ink-section-head" }, lx = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "角色作用域"
}, dx = ["aria-selected"], cx = { class: "ink-filter-count" }, ux = ["aria-selected"], fx = { class: "ink-filter-count" }, px = {
  key: 1,
  class: "ink-list"
}, mx = ["data-ink-char-id"], gx = {
  class: "ink-char-avatar",
  "data-ink-char-avatar": ""
}, hx = ["src", "alt", "onError"], kx = { class: "ink-list-main" }, vx = { class: "ink-list-title-line" }, bx = { class: "ink-list-title" }, yx = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, xx = { class: "ink-list-meta" }, wx = { key: 0 }, _x = { class: "ink-list-mono" }, Sx = { class: "ink-list-actions" }, Cx = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "character"
}, Ix = { class: "ink-editor-head" }, $x = { class: "ink-editor-title" }, Px = {
  class: "ink-media-field",
  "data-ink-char-avatar-editor": ""
}, Ax = { class: "ink-media-editor-row" }, Ex = { class: "ink-media-thumb ink-media-thumb--avatar" }, Tx = ["src", "alt"], Mx = {
  key: 1,
  class: "ink-media-thumb-empty"
}, Nx = { class: "ink-media-actions" }, Ox = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "char-avatar"
}, zx = {
  key: 0,
  class: "ink-history-picker-empty"
}, Rx = {
  key: 1,
  class: "ink-history-picker-empty"
}, Lx = {
  key: 2,
  class: "ink-history-picker-grid"
}, Dx = ["data-ink-picker-entry-id", "onClick"], Ux = ["src", "alt"], Vx = { class: "ink-editor-grid ink-editor-grid--2" }, jx = { class: "ink-editor-subblock" }, Hx = { class: "ink-editor-grid ink-editor-grid--2" }, Fx = { class: "ink-editor-subblock" }, Bx = { class: "ink-editor-grid ink-editor-grid--2" }, Jx = { class: "ink-editor-foot" }, Wx = /* @__PURE__ */ We({
  __name: "CharactersPage",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = /* @__PURE__ */ me("global"), a = fe(
      () => i.value === "global" ? z.globalCharacters : De.characters
    ), o = /* @__PURE__ */ me(null), r = /* @__PURE__ */ me(null), s = /* @__PURE__ */ me(!1), d = /* @__PURE__ */ me(!1), f = /* @__PURE__ */ mt({});
    let c = 0, u = 0;
    function m() {
      return c += 1, c;
    }
    function k(ne) {
      return !!(ne && !f[ne]);
    }
    function T(ne) {
      ne && (f[ne] = !0);
    }
    function S(ne) {
      o.value && (ne && delete f[ne], o.value.avatarImage = ne);
    }
    function C() {
      m(), S(void 0);
    }
    function R(ne) {
      i.value = ne, o.value && o.value.scope !== ne && B();
    }
    function $(ne) {
      const M = /* @__PURE__ */ new Set(), N = [];
      for (const V of ne.split(/[,，]/)) {
        const te = V.trim();
        te && !M.has(te) && (M.add(te), N.push(te));
      }
      return N;
    }
    function U(ne) {
      var M, N, V, te;
      return !!((N = (M = ne.defaultDynamic) == null ? void 0 : M.tags) != null && N.trim() || (te = (V = ne.defaultDynamic) == null ? void 0 : V.natural) != null && te.trim());
    }
    function J() {
      const ne = Ye();
      return ne ? Ct(ne) : "";
    }
    function B() {
      m(), u = 0, s.value = !1, o.value = null, d.value = !1;
    }
    function L() {
      var ne;
      m(), u = 0, s.value = !1, d.value = !1, o.value = {
        id: lt("char"),
        isNew: !0,
        scope: i.value,
        chatId: i.value === "chat" ? J() : void 0,
        metadataRef: i.value === "chat" ? (ne = Ye()) == null ? void 0 : ne.chatMetadata : void 0,
        name: "",
        aliasesText: "",
        briefNote: "",
        staticTags: "",
        staticNatural: "",
        dynamicTags: "",
        dynamicNatural: ""
      };
    }
    function F(ne) {
      var M, N, V;
      m(), u = 0, s.value = !1, d.value = !1, o.value = {
        id: ne.id,
        isNew: !1,
        scope: i.value,
        chatId: i.value === "chat" ? J() : void 0,
        metadataRef: i.value === "chat" ? (M = Ye()) == null ? void 0 : M.chatMetadata : void 0,
        name: ne.name,
        avatarImage: ne.avatarImage,
        aliasesText: ne.aliases.join(", "),
        briefNote: ne.briefNote ?? "",
        staticTags: ne.staticTraits.tags,
        staticNatural: ne.staticTraits.natural,
        dynamicTags: ((N = ne.defaultDynamic) == null ? void 0 : N.tags) ?? "",
        dynamicNatural: ((V = ne.defaultDynamic) == null ? void 0 : V.natural) ?? ""
      };
    }
    async function q(ne) {
      var de, ke, ye;
      const M = ne.target, N = (de = M.files) == null ? void 0 : de[0];
      if (M.value = "", !N || !o.value) return;
      const V = o.value.id, te = m();
      u = te, s.value = !0;
      try {
        const Se = await Bu(N);
        ((ke = o.value) == null ? void 0 : ke.id) === V && te === c && (S(Se), t.success("头像已上传"));
      } catch (Se) {
        ((ye = o.value) == null ? void 0 : ye.id) === V && te === c && t.error(`上传失败：${Se instanceof Error ? Se.message : String(Se)}`);
      } finally {
        u === te && (s.value = !1);
      }
    }
    function ee() {
      d.value = !d.value, d.value && !xn.value && !Fn.value && Ki().catch(() => {
      });
    }
    function K(ne) {
      if (!$t(ne)) {
        t.error("图片路径无效");
        return;
      }
      m(), S(ne), d.value = !1;
    }
    async function G() {
      var ve;
      const ne = o.value;
      if (!ne) return;
      if (ne.scope === "chat" && (ne.chatId !== void 0 && J() !== ne.chatId || ne.metadataRef !== void 0 && ((ve = Ye()) == null ? void 0 : ve.chatMetadata) !== /* @__PURE__ */ Re(ne.metadataRef))) {
        B(), t.warning("当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑");
        return;
      }
      const M = ne.name.trim().replace(/^@+/, "");
      if (!M) {
        t.warning("请填写角色名称");
        return;
      }
      const N = ne.dynamicTags.trim(), V = ne.dynamicNatural.trim(), te = !!(N || V), de = ne.briefNote.trim(), ke = ne.avatarImage && $t(ne.avatarImage) ? ne.avatarImage : void 0, ye = {
        id: ne.id,
        name: M,
        ...ke ? { avatarImage: ke } : {},
        aliases: $(ne.aliasesText),
        ...de ? { briefNote: de } : {},
        staticTraits: {
          tags: ne.staticTags.trim(),
          natural: ne.staticNatural.trim()
        },
        ...te ? {
          defaultDynamic: {
            ...N ? { tags: N } : {},
            ...V ? { natural: V } : {}
          }
        } : {}
      }, Se = ne.scope === "global" ? z.globalCharacters : De.characters, Ae = Se.findIndex((ce) => ce.id === ye.id), ue = Ae >= 0 ? JSON.parse(JSON.stringify(Se[Ae])) : null;
      if (Ae >= 0 ? Se.splice(Ae, 1, ye) : Se.push(ye), ne.scope === "global") {
        if (!Oe(t)) {
          if (ue && Ae >= 0) Se.splice(Ae, 1, ue);
          else if (Ae === -1) {
            const ce = Se.findIndex((X) => X.id === ye.id);
            ce >= 0 && Se.splice(ce, 1);
          }
          return;
        }
        t.success(`已保存「@${ye.name}」`);
      } else
        await Na(t) && t.success(`已保存「@${ye.name}」`);
      B();
    }
    async function W(ne) {
      var te;
      if (!await n({
        title: "删除角色卡",
        message: `确定删除「@${ne.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const N = i.value === "global" ? z.globalCharacters : De.characters, V = N.findIndex((de) => de.id === ne.id);
      V >= 0 && N.splice(V, 1), ((te = o.value) == null ? void 0 : te.id) === ne.id && B(), i.value === "global" ? Oe(t) && t.success(`已删除「@${ne.name}」`) : await Na(t) && t.success(`已删除「@${ne.name}」`);
    }
    return wn(() => {
      m(), u = 0, s.value = !1;
    }), (ne, M) => (w(), E("div", ax, [
      l("header", ox, [
        M[12] || (M[12] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "角色卡")
        ], -1)),
        l("div", rx, [
          b(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-character",
            onClick: L
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              M[11] || (M[11] = l("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ])
      ]),
      l("div", sx, [
        l("div", lx, [
          l("button", {
            type: "button",
            role: "tab",
            class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "global" }]),
            "aria-selected": i.value === "global" ? "true" : "false",
            "data-ink-char-scope": "global",
            onClick: M[0] || (M[0] = (N) => R("global"))
          }, [
            M[13] || (M[13] = l("span", null, "全局", -1)),
            l("span", cx, "(" + H(p(z).globalCharacters.length) + ")", 1)
          ], 10, dx),
          l("button", {
            type: "button",
            role: "tab",
            class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
            "aria-selected": i.value === "chat" ? "true" : "false",
            "data-ink-char-scope": "chat",
            onClick: M[1] || (M[1] = (N) => R("chat"))
          }, [
            M[14] || (M[14] = l("span", null, "当前聊天", -1)),
            l("span", fx, "(" + H(p(De).characters.length) + ")", 1)
          ], 10, ux)
        ])
      ]),
      a.value.length === 0 && !o.value ? (w(), Ie(p(Zt), {
        key: 0,
        icon: "user",
        title: i.value === "global" ? "暂无全局角色" : "当前聊天暂无角色覆盖",
        description: i.value === "global" ? "添加常驻角色的外貌特征，生图时用 @角色名 自动展开。" : "为当前聊天覆写角色造型或添加专属角色。"
      }, {
        default: Q(() => [
          b(p(ae), {
            variant: "primary",
            size: "sm",
            onClick: L
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              M[15] || (M[15] = l("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["title", "description"])) : a.value.length > 0 ? (w(), E("div", px, [
        (w(!0), E(we, null, ze(a.value, (N) => {
          var V;
          return w(), E("div", {
            key: N.id,
            class: pe(["ink-list-row", { "ink-list-row--editing": ((V = o.value) == null ? void 0 : V.id) === N.id }]),
            "data-ink-char-id": N.id
          }, [
            l("div", gx, [
              k(N.avatarImage) ? (w(), E("img", {
                key: 0,
                src: N.avatarImage,
                alt: N.name,
                loading: "lazy",
                onError: (te) => T(N.avatarImage)
              }, null, 40, hx)) : (w(), Ie(p(Z), {
                key: 1,
                name: "user",
                size: 18
              }))
            ]),
            l("div", kx, [
              l("div", vx, [
                l("span", bx, "@" + H(N.name), 1),
                (w(!0), E(we, null, ze(N.aliases, (te) => (w(), E("span", {
                  key: te,
                  class: "ink-badge ink-badge--muted"
                }, H(te), 1))), 128)),
                U(N) ? (w(), E("span", yx, " 含默认常服 ")) : Y("", !0)
              ]),
              l("div", xx, [
                N.briefNote ? (w(), E("span", wx, H(N.briefNote), 1)) : Y("", !0),
                l("span", _x, H(N.staticTraits.tags || N.staticTraits.natural || "未填外貌词"), 1)
              ])
            ]),
            l("div", Sx, [
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-character",
                onClick: (te) => F(N)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "edit",
                    size: 13
                  }),
                  M[16] || (M[16] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-character",
                onClick: (te) => W(N)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  M[17] || (M[17] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, mx);
        }), 128))
      ])) : Y("", !0),
      o.value ? (w(), E("div", Cx, [
        l("div", Ix, [
          l("h4", $x, H(o.value.isNew ? "新建" : "编辑") + H(o.value.scope === "global" ? "角色" : "当前聊天角色"), 1),
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: B
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", Px, [
          M[21] || (M[21] = l("span", { class: "ink-field-label" }, "头像", -1)),
          l("div", Ax, [
            l("div", Ex, [
              k(o.value.avatarImage) ? (w(), E("img", {
                key: 0,
                src: o.value.avatarImage,
                alt: o.value.name || "角色头像",
                onError: M[2] || (M[2] = (N) => T(o.value.avatarImage))
              }, null, 40, Tx)) : (w(), E("div", Mx, [
                b(p(Z), {
                  name: "user",
                  size: 20
                })
              ]))
            ]),
            l("div", Nx, [
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                loading: s.value,
                "data-ink-action": "upload-char-avatar",
                onClick: M[3] || (M[3] = (N) => {
                  var V;
                  return (V = r.value) == null ? void 0 : V.click();
                })
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "upload",
                    size: 13
                  }),
                  M[18] || (M[18] = l("span", null, "上传头像", -1))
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
                onChange: q
              }, null, 544),
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "pick-char-avatar",
                onClick: ee
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "image",
                    size: 13
                  }),
                  M[19] || (M[19] = l("span", null, "从画廊选择", -1))
                ]),
                _: 1
              }),
              o.value.avatarImage ? (w(), Ie(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "remove-char-avatar",
                onClick: C
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  M[20] || (M[20] = l("span", null, "移除头像", -1))
                ]),
                _: 1
              })) : Y("", !0)
            ])
          ]),
          d.value ? (w(), E("div", Ox, [
            p(Fn) ? (w(), E("div", zx, "加载画廊中…")) : p(Le).length === 0 ? (w(), E("div", Rx, " 画廊暂无可用图片 ")) : (w(), E("div", Lx, [
              (w(!0), E(we, null, ze(p(Le), (N) => (w(), E("button", {
                key: N.id,
                type: "button",
                class: pe(["ink-history-picker-item", {
                  "ink-history-picker-item--selected": o.value.avatarImage === N.path
                }]),
                "data-ink-picker-entry-id": N.id,
                onClick: (V) => K(N.path)
              }, [
                l("img", {
                  src: N.path,
                  alt: N.stylePresetName || "历史图",
                  loading: "lazy"
                }, null, 8, Ux)
              ], 10, Dx))), 128))
            ]))
          ])) : Y("", !0)
        ]),
        l("div", Vx, [
          b(p($e), {
            modelValue: o.value.name,
            "onUpdate:modelValue": M[4] || (M[4] = (N) => o.value.name = N),
            label: "角色名",
            placeholder: "例如：白露",
            "data-ink-input": "char-name"
          }, null, 8, ["modelValue"]),
          b(p($e), {
            modelValue: o.value.aliasesText,
            "onUpdate:modelValue": M[5] || (M[5] = (N) => o.value.aliasesText = N),
            label: "别名（逗号分隔）",
            placeholder: "例如：小白, 露露",
            "data-ink-input": "char-aliases"
          }, null, 8, ["modelValue"])
        ]),
        b(p($e), {
          modelValue: o.value.briefNote,
          "onUpdate:modelValue": M[6] || (M[6] = (N) => o.value.briefNote = N),
          label: "身份备注（可选）",
          placeholder: "例如：书店店主，仅给写词 LLM 参考",
          "data-ink-input": "char-brief"
        }, null, 8, ["modelValue"]),
        l("div", jx, [
          M[22] || (M[22] = l("h5", { class: "ink-editor-subtitle" }, "固定外貌", -1)),
          l("div", Hx, [
            b(p(nt), {
              modelValue: o.value.staticTags,
              "onUpdate:modelValue": M[7] || (M[7] = (N) => o.value.staticTags = N),
              label: "标签（NAI / Anima）",
              rows: 3,
              monospace: "",
              placeholder: "1girl, silver long hair, amber eyes",
              "data-ink-input": "char-static-tags"
            }, null, 8, ["modelValue"]),
            b(p(nt), {
              modelValue: o.value.staticNatural,
              "onUpdate:modelValue": M[8] || (M[8] = (N) => o.value.staticNatural = N),
              label: "自然语言（留空回退标签）",
              rows: 3,
              placeholder: "A young woman with long silver hair and amber eyes",
              "data-ink-input": "char-static-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", Fx, [
          M[23] || (M[23] = l("h5", { class: "ink-editor-subtitle" }, "默认常服（可选，剧情有换装时自动覆盖）", -1)),
          l("div", Bx, [
            b(p(nt), {
              modelValue: o.value.dynamicTags,
              "onUpdate:modelValue": M[9] || (M[9] = (N) => o.value.dynamicTags = N),
              label: "标签",
              rows: 2,
              monospace: "",
              placeholder: "white knit sweater, pleated skirt",
              "data-ink-input": "char-dynamic-tags"
            }, null, 8, ["modelValue"]),
            b(p(nt), {
              modelValue: o.value.dynamicNatural,
              "onUpdate:modelValue": M[10] || (M[10] = (N) => o.value.dynamicNatural = N),
              label: "自然语言",
              rows: 2,
              placeholder: "wearing a white knit sweater and pleated skirt",
              "data-ink-input": "char-dynamic-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", Jx, [
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            onClick: B
          }, {
            default: Q(() => [...M[24] || (M[24] = [
              Ce("取消", -1)
            ])]),
            _: 1
          }),
          b(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "save-character",
            onClick: G
          }, {
            default: Q(() => [...M[25] || (M[25] = [
              Ce(" 保存 ", -1)
            ])]),
            _: 1
          })
        ])
      ])) : Y("", !0)
    ]));
  }
}), Kx = {
  class: "ink-page",
  "data-ink-page": "connections"
}, Gx = {
  class: "ink-section ink-section--flush",
  "data-ink-section": "llm"
}, qx = { class: "ink-section-head" }, Yx = { class: "ink-section-title" }, Xx = {
  key: 1,
  class: "ink-list"
}, Qx = ["data-ink-llm-id"], Zx = { class: "ink-list-main" }, e0 = { class: "ink-list-title-line" }, t0 = { class: "ink-list-title" }, n0 = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, i0 = { class: "ink-badge ink-badge--muted" }, a0 = { class: "ink-list-meta" }, o0 = {
  key: 0,
  class: "ink-list-mono"
}, r0 = { key: 1 }, s0 = { class: "ink-list-actions" }, l0 = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "llm"
}, d0 = { class: "ink-editor-head" }, c0 = { class: "ink-editor-title" }, u0 = { class: "ink-editor-grid ink-editor-grid--2" }, f0 = { class: "ink-field" }, p0 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "LLM 接入模式"
}, m0 = {
  key: 0,
  class: "ink-callout ink-callout--info"
}, g0 = {
  key: 1,
  class: "ink-editor-grid ink-editor-grid--2"
}, h0 = { class: "ink-inline-row" }, k0 = { class: "ink-inline-grow" }, v0 = { class: "ink-callout-body" }, b0 = { class: "ink-editor-grid ink-editor-grid--3" }, y0 = { class: "ink-editor-foot" }, x0 = {
  class: "ink-section",
  "data-ink-section": "nai"
}, w0 = { class: "ink-section-head" }, _0 = { class: "ink-section-title" }, S0 = {
  key: 1,
  class: "ink-list"
}, C0 = ["data-ink-nai-id"], I0 = { class: "ink-list-main" }, $0 = { class: "ink-list-title-line" }, P0 = { class: "ink-list-title" }, A0 = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, E0 = { class: "ink-list-meta" }, T0 = { class: "ink-list-mono" }, M0 = { class: "ink-list-actions" }, N0 = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "nai"
}, O0 = { class: "ink-editor-head" }, z0 = { class: "ink-editor-title" }, R0 = { class: "ink-editor-grid ink-editor-grid--2" }, L0 = {
  class: "ink-endpoint-preview",
  "data-ink-nai-resolved": ""
}, D0 = { class: "ink-editor-grid ink-editor-grid--2" }, U0 = { class: "ink-callout ink-callout--warning" }, V0 = { class: "ink-editor-foot" }, j0 = {
  class: "ink-section",
  "data-ink-section": "comfyui"
}, H0 = { class: "ink-section-head" }, F0 = { class: "ink-section-title" }, B0 = {
  key: 1,
  class: "ink-list"
}, J0 = ["data-ink-comfy-id"], W0 = { class: "ink-list-main" }, K0 = { class: "ink-list-title-line" }, G0 = { class: "ink-list-title" }, q0 = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, Y0 = { class: "ink-badge ink-badge--info" }, X0 = { class: "ink-list-meta" }, Q0 = { class: "ink-list-mono" }, Z0 = { class: "ink-list-actions" }, ew = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "comfyui"
}, tw = { class: "ink-editor-head" }, nw = { class: "ink-editor-title" }, iw = { class: "ink-editor-grid ink-editor-grid--2" }, aw = { class: "ink-field" }, ow = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "ComfyUI 连接通道"
}, rw = { class: "ink-callout-body" }, sw = { key: 0 }, lw = { key: 1 }, dw = { class: "ink-editor-grid ink-editor-grid--2" }, cw = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, uw = { class: "ink-editor-foot" }, fw = {
  class: "ink-section",
  "data-ink-section": "openai"
}, pw = { class: "ink-section-head" }, mw = { class: "ink-section-title" }, gw = {
  key: 1,
  class: "ink-list"
}, hw = ["data-ink-openai-id"], kw = { class: "ink-list-main" }, vw = { class: "ink-list-title-line" }, bw = { class: "ink-list-title" }, yw = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, xw = { class: "ink-list-meta" }, ww = { class: "ink-list-mono" }, _w = { class: "ink-list-actions" }, Sw = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "openai"
}, Cw = { class: "ink-editor-head" }, Iw = { class: "ink-editor-title" }, $w = { class: "ink-editor-grid ink-editor-grid--2" }, Pw = {
  class: "ink-endpoint-preview ink-endpoint-preview--stack",
  "data-ink-openai-resolved": ""
}, Aw = { class: "ink-endpoint-preview-row" }, Ew = {
  class: "ink-endpoint-preview-url",
  "data-ink-openai-preview-images": ""
}, Tw = { class: "ink-endpoint-preview-row" }, Mw = {
  class: "ink-endpoint-preview-url",
  "data-ink-openai-preview-chat": ""
}, Nw = {
  key: 1,
  class: "ink-endpoint-preview-err"
}, Ow = { class: "ink-editor-grid ink-editor-grid--2" }, zw = { class: "ink-page-actions" }, Rw = { class: "ink-callout-body" }, Lw = { class: "ink-callout-title" }, Dw = {
  key: 0,
  class: "ink-list-mono"
}, Uw = { class: "ink-callout ink-callout--warning" }, Vw = { class: "ink-editor-foot" }, jw = /* @__PURE__ */ We({
  __name: "ConnectionsPage",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = /* @__PURE__ */ me(0), a = fe(() => z.llmConnections), o = fe(
      () => z.imageConnections.filter((P) => P.type === "nai")
    ), r = fe(
      () => z.imageConnections.filter((P) => P.type === "comfyui")
    ), s = fe(
      () => z.imageConnections.filter((P) => P.type === "openai")
    );
    function d(P) {
      i.value;
      try {
        return Bi(P).length > 0;
      } catch {
        return !1;
      }
    }
    function f(P) {
      try {
        return Bi(P);
      } catch {
        return "";
      }
    }
    function c(P) {
      var le;
      const _ = z.profiles.find((se) => se.id === z.activeProfileId);
      if (_ && _.backendType === P && _.connectionId)
        return _.connectionId;
      const O = z.profiles.find((se) => se.backendType === P && se.connectionId);
      return O ? O.connectionId : ((le = z.imageConnections.find((se) => se.type === P)) == null ? void 0 : le.id) ?? "";
    }
    const u = /* @__PURE__ */ me(null), m = /* @__PURE__ */ me([]), k = /* @__PURE__ */ me(!1), T = /* @__PURE__ */ me(!1), S = /* @__PURE__ */ me(null);
    let C = 0, R = null, $ = 0, U = null;
    function J() {
      C += 1, R == null || R.abort(), R = null, k.value = !1;
    }
    function B() {
      $ += 1, U == null || U.abort(), U = null, T.value = !1;
    }
    function L() {
      J(), B();
    }
    const F = fe(
      () => m.value.map((P) => ({ value: P, label: P }))
    );
    function q() {
      L(), m.value = [], S.value = null, u.value = {
        id: lt("llm"),
        isNew: !0,
        name: `提示词渠道 ${z.llmConnections.length + 1}`,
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
    function ee(P) {
      L(), m.value = [], S.value = null, u.value = {
        id: P.id,
        isNew: !1,
        name: P.name,
        mode: P.mode,
        baseUrl: P.baseUrl,
        model: P.model,
        secret: f(gi(P.id)),
        stream: P.stream,
        temperature: String(P.temperature),
        maxTokens: String(P.maxTokens),
        timeoutSec: String(Math.max(1, Math.round(P.timeoutMs / 1e3)))
      };
    }
    function K(P) {
      const _ = u.value;
      !_ || _.mode === P || (L(), _.mode = P, m.value = [], S.value = null);
    }
    function G() {
      L(), u.value = null, m.value = [], S.value = null;
    }
    function W(P) {
      const _ = Math.max(0, Math.min(2, Number(P.temperature) || 0)), O = Math.max(1, Math.min(1e6, Math.round(Number(P.maxTokens) || 2048))), le = Math.max(1, Math.min(3600, Math.round(Number(P.timeoutSec) || 120)));
      return {
        id: P.id,
        name: P.name.trim() || "未命名 LLM 渠道",
        mode: P.mode,
        baseUrl: P.baseUrl.trim(),
        model: P.model.trim(),
        stream: P.stream,
        temperature: _,
        maxTokens: O,
        timeoutMs: le * 1e3
      };
    }
    function ne() {
      const P = u.value;
      if (!P) return;
      const _ = W(P), O = z.llmConnections.findIndex((se) => se.id === _.id), le = O >= 0 ? { ...z.llmConnections[O] } : null;
      if (O >= 0 ? z.llmConnections.splice(O, 1, _) : z.llmConnections.push(_), z.activeLlmConnectionId || (z.activeLlmConnectionId = _.id), !Oe(t)) {
        if (le && O >= 0)
          z.llmConnections.splice(O, 1, le);
        else if (O === -1) {
          const se = z.llmConnections.findIndex((xe) => xe.id === _.id);
          se >= 0 && z.llmConnections.splice(se, 1);
        }
        return;
      }
      Za(gi(_.id), P.secret), i.value += 1, t.success(`已保存提示词渠道「${_.name}」`), G();
    }
    function M(P) {
      z.activeLlmConnectionId = P.id, Oe(t) && t.success(`已将「${P.name}」设为默认提示词 LLM`);
    }
    async function N(P) {
      var le, se;
      if (!await n({
        title: "删除提示词 LLM 渠道",
        message: `确定删除「${P.name}」吗？同时会清理本机保存的对应 API 密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const O = z.llmConnections.findIndex((xe) => xe.id === P.id);
      O >= 0 && z.llmConnections.splice(O, 1), Vl(gi(P.id)), i.value += 1, z.activeLlmConnectionId === P.id && (z.activeLlmConnectionId = ((le = z.llmConnections[0]) == null ? void 0 : le.id) ?? ""), ((se = u.value) == null ? void 0 : se.id) === P.id && G(), Oe(t) && t.success(`已删除提示词渠道「${P.name}」并清理本机密钥`);
    }
    async function V() {
      var se, xe;
      const P = u.value;
      if (!P) return;
      L();
      const _ = C, O = P.id, le = new AbortController();
      R = le, k.value = !0, S.value = null;
      try {
        const _e = await Eu({
          connection: W(P),
          secret: P.secret.trim(),
          signal: le.signal
        });
        if (_ !== C || ((se = u.value) == null ? void 0 : se.id) !== O) return;
        m.value = _e, _e.length > 0 && !u.value.model.trim() && (u.value.model = _e[0]), t.success(`已拉取 ${_e.length} 个可用模型`);
      } catch (_e) {
        if (_ !== C || ((xe = u.value) == null ? void 0 : xe.id) !== O) return;
        const Ne = _e instanceof Error ? _e.message : String(_e);
        t.error(`拉取模型失败：${Ne}`);
      } finally {
        _ === C && (R = null, k.value = !1);
      }
    }
    async function te() {
      var se, xe;
      const P = u.value;
      if (!P) return;
      L();
      const _ = $, O = P.id, le = new AbortController();
      U = le, T.value = !0, S.value = null;
      try {
        const _e = await Fb({
          connection: W(P),
          secret: P.secret.trim(),
          signal: le.signal
        });
        if (_ !== $ || ((se = u.value) == null ? void 0 : se.id) !== O) return;
        m.value = _e.models;
        const Ne = `连通正常（发现 ${_e.models.length} 个模型）`;
        S.value = { ok: !0, message: Ne }, t.success(Ne);
      } catch (_e) {
        if (_ !== $ || ((xe = u.value) == null ? void 0 : xe.id) !== O) return;
        const Ne = _e instanceof Error ? _e.message : String(_e);
        S.value = { ok: !1, message: Ne }, t.error(`连通性测试失败：${Ne}`);
      } finally {
        _ === $ && (U = null, T.value = !1);
      }
    }
    const de = /* @__PURE__ */ me(null), ke = fe(() => {
      const P = de.value;
      if (!P) return { ok: !0, text: "" };
      if (!P.endpoint.trim())
        return { ok: !1, text: "请输入 HTTP(S) 站点地址" };
      try {
        return { ok: !0, text: Nc({
          id: P.id,
          type: "nai",
          name: P.name,
          endpoint: P.endpoint.trim(),
          autoAppendPath: P.autoAppendPath,
          timeoutMs: 12e4
        }) };
      } catch (_) {
        return { ok: !1, text: _ instanceof Error ? _.message : "地址格式无效" };
      }
    });
    function ye() {
      de.value = {
        id: lt("nai"),
        isNew: !0,
        name: `NovelAI 站点 ${o.value.length + 1}`,
        endpoint: "https://image.novelai.net",
        autoAppendPath: !0,
        secret: "",
        timeoutSec: "120"
      };
    }
    function Se(P) {
      de.value = {
        id: P.id,
        isNew: !1,
        name: P.name,
        endpoint: P.endpoint,
        autoAppendPath: P.autoAppendPath,
        secret: f(Xa(P.id)),
        timeoutSec: String(Math.max(1, Math.round(P.timeoutMs / 1e3)))
      };
    }
    function Ae() {
      const P = de.value;
      if (!P) return;
      const _ = Math.max(1, Math.min(3600, Math.round(Number(P.timeoutSec) || 120))), O = {
        id: P.id,
        type: "nai",
        name: P.name.trim() || "未命名 NovelAI 站点",
        endpoint: P.endpoint.trim(),
        autoAppendPath: P.autoAppendPath,
        timeoutMs: _ * 1e3
      }, le = z.imageConnections.findIndex((xe) => xe.id === O.id), se = le >= 0 ? { ...z.imageConnections[le] } : null;
      if (le >= 0 ? z.imageConnections.splice(le, 1, O) : z.imageConnections.push(O), !Oe(t)) {
        if (se && le >= 0)
          z.imageConnections.splice(le, 1, se);
        else if (le === -1) {
          const xe = z.imageConnections.findIndex((_e) => _e.id === O.id);
          xe >= 0 && z.imageConnections.splice(xe, 1);
        }
        return;
      }
      Za(Xa(O.id), P.secret), i.value += 1, t.success(`已保存 NovelAI 站点「${O.name}」`), de.value = null;
    }
    const ue = /* @__PURE__ */ me(null);
    function ve() {
      ue.value = {
        id: lt("comfy"),
        isNew: !0,
        name: `ComfyUI 服务器 ${r.value.length + 1}`,
        channel: "st_proxy",
        endpoint: "http://127.0.0.1:8188",
        authHeaderName: "",
        secret: "",
        timeoutSec: "120"
      };
    }
    function ce(P) {
      ue.value = {
        id: P.id,
        isNew: !1,
        name: P.name,
        channel: P.channel,
        endpoint: P.endpoint,
        authHeaderName: P.authHeaderName ?? "",
        secret: f(Qa(P.id)),
        timeoutSec: String(Math.max(1, Math.round(P.timeoutMs / 1e3)))
      };
    }
    function X() {
      const P = ue.value;
      if (!P) return;
      const _ = Math.max(1, Math.min(3600, Math.round(Number(P.timeoutSec) || 120))), O = P.channel === "direct" ? P.authHeaderName.trim() : "", le = {
        id: P.id,
        type: "comfyui",
        name: P.name.trim() || "未命名 ComfyUI 服务器",
        channel: P.channel,
        endpoint: P.endpoint.trim(),
        ...O ? { authHeaderName: O } : {},
        timeoutMs: _ * 1e3
      }, se = z.imageConnections.findIndex((_e) => _e.id === le.id), xe = se >= 0 ? { ...z.imageConnections[se] } : null;
      if (se >= 0 ? z.imageConnections.splice(se, 1, le) : z.imageConnections.push(le), !Oe(t)) {
        if (xe && se >= 0)
          z.imageConnections.splice(se, 1, xe);
        else if (se === -1) {
          const _e = z.imageConnections.findIndex((Ne) => Ne.id === le.id);
          _e >= 0 && z.imageConnections.splice(_e, 1);
        }
        return;
      }
      Za(Qa(le.id), P.channel === "direct" ? P.secret : ""), i.value += 1, t.success(`已保存 ComfyUI 连接「${le.name}」`), ue.value = null;
    }
    const ie = /* @__PURE__ */ me(null), he = /* @__PURE__ */ me(!1), be = /* @__PURE__ */ me(null);
    let Pe = 0, h = null;
    function v() {
      Pe += 1, h == null || h.abort(), h = null, he.value = !1;
    }
    wn(() => {
      L(), v();
    });
    function I(P) {
      const _ = Math.max(1, Math.min(3600, Math.round(Number(P.timeoutSec) || 120)));
      return {
        id: P.id,
        type: "openai",
        name: P.name.trim() || "未命名 OpenAI 兼容生图",
        endpoint: P.endpoint.trim(),
        autoAppendPath: P.autoAppendPath,
        timeoutMs: _ * 1e3
      };
    }
    const y = fe(() => {
      const P = ie.value;
      if (!P) return { ok: !0, imagesUrl: "", chatUrl: "" };
      if (!P.endpoint.trim())
        return { ok: !1, error: "请输入 HTTP(S) Base URL" };
      const _ = I(P);
      try {
        return {
          ok: !0,
          imagesUrl: Rr(_, "images"),
          chatUrl: Rr(_, "chat")
        };
      } catch (O) {
        return {
          ok: !1,
          error: O instanceof Error ? O.message : "地址格式无效"
        };
      }
    });
    function g() {
      v(), be.value = null, ie.value = {
        id: lt("openai"),
        isNew: !0,
        name: `OpenAI 兼容生图 ${s.value.length + 1}`,
        endpoint: "https://api.openai.com/v1",
        autoAppendPath: !0,
        secret: "",
        timeoutSec: "120"
      };
    }
    function j(P) {
      v(), be.value = null, ie.value = {
        id: P.id,
        isNew: !1,
        name: P.name,
        endpoint: P.endpoint,
        autoAppendPath: P.autoAppendPath,
        secret: f(ra(P.id)),
        timeoutSec: String(Math.max(1, Math.round(P.timeoutMs / 1e3)))
      };
    }
    function oe() {
      v(), ie.value = null, be.value = null;
    }
    function D() {
      const P = ie.value;
      if (!P) return;
      const _ = I(P), O = z.imageConnections.findIndex((se) => se.id === _.id), le = O >= 0 ? { ...z.imageConnections[O] } : null;
      if (O >= 0 ? z.imageConnections.splice(O, 1, _) : z.imageConnections.push(_), !Oe(t)) {
        if (le && O >= 0)
          z.imageConnections.splice(O, 1, le);
        else if (O === -1) {
          const se = z.imageConnections.findIndex((xe) => xe.id === _.id);
          se >= 0 && z.imageConnections.splice(se, 1);
        }
        return;
      }
      Za(ra(_.id), P.secret), i.value += 1, t.success(`已保存 OpenAI 兼容连接「${_.name}」`), oe();
    }
    async function x() {
      var se, xe;
      const P = ie.value;
      if (!P) return;
      v();
      const _ = Pe, O = P.id, le = new AbortController();
      h = le, he.value = !0, be.value = null;
      try {
        const _e = await Fc(
          I(P),
          P.secret.trim(),
          le.signal
        );
        if (_ !== Pe || ((se = ie.value) == null ? void 0 : se.id) !== O) return;
        const Ne = `连通正常（发现 ${_e.length} 个模型）`;
        be.value = { ok: !0, message: Ne, models: _e }, t.success(Ne);
      } catch (_e) {
        if (_ !== Pe || ((xe = ie.value) == null ? void 0 : xe.id) !== O) return;
        const Ne = _e instanceof Error ? _e.message : String(_e);
        be.value = { ok: !1, message: Ne }, t.error(`测试拉取模型失败：${Ne}`);
      } finally {
        _ === Pe && (h = null, he.value = !1);
      }
    }
    function A(P) {
      const _ = z.profiles.find((le) => le.id === z.activeProfileId), O = _ && _.backendType === P.type ? _ : z.profiles.find((le) => le.backendType === P.type);
      if (O)
        O.connectionId = P.id;
      else {
        const le = z.imageConnections.findIndex((se) => se.id === P.id);
        if (le > 0) {
          const [se] = z.imageConnections.splice(le, 1);
          se && z.imageConnections.unshift(se);
        }
      }
      Oe(t) && t.success(
        O ? `已将「${P.name}」设为默认，并绑定至方案「${O.name}」` : `已将「${P.name}」设为默认连接`
      );
    }
    async function re(P) {
      var xe, _e, Ne, it;
      const _ = P.type === "nai" ? "NovelAI 站点" : P.type === "openai" ? "OpenAI 兼容生图连接" : "ComfyUI 服务器";
      if (!await n({
        title: `删除${_}`,
        message: `确定删除「${P.name}」吗？同时会清理本机保存的对应密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const le = z.imageConnections.findIndex((at) => at.id === P.id);
      le >= 0 && z.imageConnections.splice(le, 1), Vl($i(P.type, P.id)), i.value += 1;
      const se = ((xe = z.imageConnections.find((at) => at.type === P.type)) == null ? void 0 : xe.id) ?? "";
      for (const at of z.profiles)
        at.backendType === P.type && at.connectionId === P.id && (at.connectionId = se);
      P.type === "nai" && ((_e = de.value) == null ? void 0 : _e.id) === P.id && (de.value = null), P.type === "comfyui" && ((Ne = ue.value) == null ? void 0 : Ne.id) === P.id && (ue.value = null), P.type === "openai" && ((it = ie.value) == null ? void 0 : it.id) === P.id && oe(), Oe(t) && t.success(`已删除「${P.name}」并清理本机密钥`);
    }
    return (P, _) => (w(), E("div", Kx, [
      _[75] || (_[75] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "API 连接")
        ])
      ], -1)),
      l("section", Gx, [
        l("div", qx, [
          l("h3", Yx, [
            b(p(Z), {
              name: "sparkles",
              size: 15
            }),
            _[32] || (_[32] = l("span", null, "提示词 LLM", -1))
          ]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-llm",
            onClick: q
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              _[33] || (_[33] = l("span", null, "新建渠道", -1))
            ]),
            _: 1
          })
        ]),
        a.value.length === 0 && !u.value ? (w(), Ie(p(Zt), {
          key: 0,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词 LLM 渠道"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: q
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                _[34] || (_[34] = l("span", null, "新建渠道", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : a.value.length > 0 ? (w(), E("div", Xx, [
          (w(!0), E(we, null, ze(a.value, (O) => {
            var le;
            return w(), E("div", {
              key: O.id,
              class: pe(["ink-list-row", { "ink-list-row--editing": ((le = u.value) == null ? void 0 : le.id) === O.id }]),
              "data-ink-llm-id": O.id
            }, [
              l("div", Zx, [
                l("div", e0, [
                  l("span", t0, H(O.name), 1),
                  p(z).activeLlmConnectionId === O.id ? (w(), E("span", n0, " 当前默认 ")) : Y("", !0),
                  l("span", i0, H(O.mode === "st_main" ? "跟随酒馆主 API" : "自定义反代"), 1),
                  O.mode === "custom" ? (w(), E("span", {
                    key: 1,
                    class: pe([
                      "ink-badge",
                      d(p(gi)(O.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, H(d(p(gi)(O.id)) ? "已存本机密钥" : "未填密钥"), 3)) : Y("", !0)
                ]),
                l("div", a0, [
                  O.mode === "custom" ? (w(), E("span", o0, H(O.baseUrl || "未填 Base URL"), 1)) : Y("", !0),
                  O.model ? (w(), E("span", r0, "模型：" + H(O.model), 1)) : Y("", !0),
                  l("span", null, H(O.stream ? "流式收齐" : "非流式"), 1),
                  l("span", null, "超时 " + H(Math.round(O.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", s0, [
                p(z).activeLlmConnectionId !== O.id ? (w(), Ie(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-llm",
                  onClick: (se) => M(O)
                }, {
                  default: Q(() => [..._[35] || (_[35] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Y("", !0),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm",
                  onClick: (se) => ee(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "edit",
                      size: 13
                    }),
                    _[36] || (_[36] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm",
                  onClick: (se) => N(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    _[37] || (_[37] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, Qx);
          }), 128))
        ])) : Y("", !0),
        u.value ? (w(), E("div", l0, [
          l("div", d0, [
            l("h4", c0, H(u.value.isNew ? "新建提示词 LLM 渠道" : "编辑提示词 LLM 渠道"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: G
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", u0, [
            b(p($e), {
              modelValue: u.value.name,
              "onUpdate:modelValue": _[0] || (_[0] = (O) => u.value.name = O),
              label: "渠道名称",
              placeholder: "例如：DeepSeek / Claude 反代"
            }, null, 8, ["modelValue"]),
            l("div", f0, [
              _[38] || (_[38] = l("span", { class: "ink-field-label" }, "接入模式", -1)),
              l("div", p0, [
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": u.value.mode === "custom" }]),
                  "data-ink-llm-mode": "custom",
                  onClick: _[1] || (_[1] = (O) => K("custom"))
                }, " 自定义 OpenAI 兼容反代 ", 2),
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": u.value.mode === "st_main" }]),
                  "data-ink-llm-mode": "st_main",
                  onClick: _[2] || (_[2] = (O) => K("st_main"))
                }, " 跟随酒馆主 API ", 2)
              ])
            ])
          ]),
          u.value.mode === "st_main" ? (w(), E("div", m0, [
            b(p(Z), {
              name: "info",
              size: 15,
              class: "ink-callout-icon"
            }),
            _[39] || (_[39] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "仅复用酒馆主 API 连接与鉴权，不携带主聊天记录。")
            ], -1))
          ])) : (w(), E("div", g0, [
            b(p($e), {
              modelValue: u.value.baseUrl,
              "onUpdate:modelValue": _[3] || (_[3] = (O) => u.value.baseUrl = O),
              type: "url",
              label: "Base URL（OpenAI 兼容地址）",
              placeholder: "https://api.example.com/v1",
              "data-ink-input": "llm-base-url"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: u.value.secret,
              "onUpdate:modelValue": _[4] || (_[4] = (O) => u.value.secret = O),
              type: "password",
              label: "API Key（本机保存）",
              placeholder: "sk-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "llm-secret"
            }, null, 8, ["modelValue"])
          ])),
          l("div", h0, [
            l("div", k0, [
              b(p($e), {
                modelValue: u.value.model,
                "onUpdate:modelValue": _[5] || (_[5] = (O) => u.value.model = O),
                label: "模型名称",
                placeholder: "例如：gpt-4o-mini / claude-sonnet-4-5",
                "data-ink-input": "llm-model"
              }, null, 8, ["modelValue"])
            ]),
            b(p(ae), {
              variant: "secondary",
              size: "md",
              loading: k.value,
              "data-ink-action": "fetch-llm-models",
              onClick: V
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 14
                }),
                _[40] || (_[40] = l("span", null, "拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"]),
            b(p(ae), {
              variant: "secondary",
              size: "md",
              loading: T.value,
              "data-ink-action": "test-llm",
              onClick: te
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "check",
                  size: 14
                }),
                _[41] || (_[41] = l("span", null, "连通性测试", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          F.value.length > 0 ? (w(), Ie(p(qe), {
            key: 2,
            "model-value": u.value.model,
            options: F.value,
            label: "从已拉取列表快速选择模型",
            placeholder: "选择一个模型...",
            "onUpdate:modelValue": _[6] || (_[6] = (O) => {
              u.value && (u.value.model = String(O));
            })
          }, null, 8, ["model-value", "options"])) : Y("", !0),
          S.value ? (w(), E("div", {
            key: 3,
            class: pe(["ink-callout", S.value.ok ? "ink-callout--accent" : "ink-callout--danger"]),
            "data-ink-llm-test-result": ""
          }, [
            b(p(Z), {
              name: S.value.ok ? "check" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", v0, [
              l("span", null, H(S.value.message), 1)
            ])
          ], 2)) : Y("", !0),
          b(p(an), {
            modelValue: u.value.stream,
            "onUpdate:modelValue": _[7] || (_[7] = (O) => u.value.stream = O),
            label: "流式接收响应",
            description: "推荐开启，减少网关超时"
          }, null, 8, ["modelValue"]),
          l("div", b0, [
            b(p($e), {
              modelValue: u.value.temperature,
              "onUpdate:modelValue": _[8] || (_[8] = (O) => u.value.temperature = O),
              type: "number",
              label: "温度 (Temperature)",
              min: 0,
              max: 2,
              step: "0.1"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: u.value.maxTokens,
              "onUpdate:modelValue": _[9] || (_[9] = (O) => u.value.maxTokens = O),
              type: "number",
              label: "最大输出 Token",
              min: 1,
              max: 1e6,
              step: "128"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: u.value.timeoutSec,
              "onUpdate:modelValue": _[10] || (_[10] = (O) => u.value.timeoutSec = O),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", y0, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: G
            }, {
              default: Q(() => [..._[42] || (_[42] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm",
              onClick: ne
            }, {
              default: Q(() => [..._[43] || (_[43] = [
                Ce(" 保存渠道 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ]),
      l("section", x0, [
        l("div", w0, [
          l("h3", _0, [
            b(p(Z), {
              name: "image",
              size: 15
            }),
            _[44] || (_[44] = l("span", null, "NovelAI", -1))
          ]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-nai",
            onClick: ye
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              _[45] || (_[45] = l("span", null, "新建站点", -1))
            ]),
            _: 1
          })
        ]),
        o.value.length === 0 && !de.value ? (w(), Ie(p(Zt), {
          key: 0,
          compact: "",
          icon: "image",
          title: "暂无 NovelAI 站点"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: ye
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                _[46] || (_[46] = l("span", null, "新建站点", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : o.value.length > 0 ? (w(), E("div", S0, [
          (w(!0), E(we, null, ze(o.value, (O) => {
            var le;
            return w(), E("div", {
              key: O.id,
              class: pe(["ink-list-row", { "ink-list-row--editing": ((le = de.value) == null ? void 0 : le.id) === O.id }]),
              "data-ink-nai-id": O.id
            }, [
              l("div", I0, [
                l("div", $0, [
                  l("span", P0, H(O.name), 1),
                  c("nai") === O.id ? (w(), E("span", A0, " 默认 ")) : Y("", !0),
                  l("span", {
                    class: pe([
                      "ink-badge",
                      d(p(Xa)(O.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, H(d(p(Xa)(O.id)) ? "已存本机密钥" : "未填密钥"), 3)
                ]),
                l("div", E0, [
                  l("span", T0, H(O.endpoint), 1),
                  l("span", null, H(O.autoAppendPath ? "自动补全路径" : "使用完整路径"), 1),
                  l("span", null, "超时 " + H(Math.round(O.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", M0, [
                c("nai") !== O.id ? (w(), Ie(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-nai",
                  onClick: (se) => A(O)
                }, {
                  default: Q(() => [..._[47] || (_[47] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Y("", !0),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-nai",
                  onClick: (se) => Se(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "edit",
                      size: 13
                    }),
                    _[48] || (_[48] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-nai",
                  onClick: (se) => re(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    _[49] || (_[49] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, C0);
          }), 128))
        ])) : Y("", !0),
        de.value ? (w(), E("div", N0, [
          l("div", O0, [
            l("h4", z0, H(de.value.isNew ? "新建 NovelAI 站点" : "编辑 NovelAI 站点"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: _[11] || (_[11] = (O) => de.value = null)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", R0, [
            b(p($e), {
              modelValue: de.value.name,
              "onUpdate:modelValue": _[12] || (_[12] = (O) => de.value.name = O),
              label: "站点名称",
              placeholder: "例如：NovelAI 官方 / 第三方反代站"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: de.value.endpoint,
              "onUpdate:modelValue": _[13] || (_[13] = (O) => de.value.endpoint = O),
              type: "url",
              label: "站点地址",
              placeholder: "https://image.novelai.net",
              "data-ink-input": "nai-endpoint"
            }, null, 8, ["modelValue"])
          ]),
          b(p(an), {
            modelValue: de.value.autoAppendPath,
            "onUpdate:modelValue": _[14] || (_[14] = (O) => de.value.autoAppendPath = O),
            label: "自动补全 /ai/generate-image"
          }, null, 8, ["modelValue"]),
          l("div", L0, [
            _[50] || (_[50] = l("span", { class: "ink-endpoint-preview-label" }, "实际请求地址预览", -1)),
            l("span", {
              class: pe(
                ke.value.ok ? "ink-endpoint-preview-url" : "ink-endpoint-preview-err"
              )
            }, H(ke.value.text), 3)
          ]),
          l("div", D0, [
            b(p($e), {
              modelValue: de.value.secret,
              "onUpdate:modelValue": _[15] || (_[15] = (O) => de.value.secret = O),
              type: "password",
              label: "NovelAI API Key / Persistent Token",
              placeholder: "pst-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "nai-secret"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: de.value.timeoutSec,
              "onUpdate:modelValue": _[16] || (_[16] = (O) => de.value.timeoutSec = O),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", U0, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            _[51] || (_[51] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "第三方兼容站由浏览器直连，需目标站点开启 CORS 跨域或同源反代。")
            ], -1))
          ]),
          l("div", V0, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: _[17] || (_[17] = (O) => de.value = null)
            }, {
              default: Q(() => [..._[52] || (_[52] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-nai",
              onClick: Ae
            }, {
              default: Q(() => [..._[53] || (_[53] = [
                Ce(" 保存站点 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ]),
      l("section", j0, [
        l("div", H0, [
          l("h3", F0, [
            b(p(Z), {
              name: "sliders",
              size: 15
            }),
            _[54] || (_[54] = l("span", null, "ComfyUI", -1))
          ]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-comfy",
            onClick: ve
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              _[55] || (_[55] = l("span", null, "新建连接", -1))
            ]),
            _: 1
          })
        ]),
        r.value.length === 0 && !ue.value ? (w(), Ie(p(Zt), {
          key: 0,
          compact: "",
          icon: "sliders",
          title: "暂无 ComfyUI 连接"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: ve
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                _[56] || (_[56] = l("span", null, "新建连接", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : r.value.length > 0 ? (w(), E("div", B0, [
          (w(!0), E(we, null, ze(r.value, (O) => {
            var le;
            return w(), E("div", {
              key: O.id,
              class: pe(["ink-list-row", { "ink-list-row--editing": ((le = ue.value) == null ? void 0 : le.id) === O.id }]),
              "data-ink-comfy-id": O.id
            }, [
              l("div", W0, [
                l("div", K0, [
                  l("span", G0, H(O.name), 1),
                  c("comfyui") === O.id ? (w(), E("span", q0, " 默认 ")) : Y("", !0),
                  l("span", Y0, H(O.channel === "st_proxy" ? "酒馆代理（免 CORS）" : "浏览器直连"), 1),
                  O.channel === "direct" && O.authHeaderName ? (w(), E("span", {
                    key: 1,
                    class: pe([
                      "ink-badge",
                      d(p(Qa)(O.id)) ? "ink-badge--success" : "ink-badge--muted"
                    ])
                  }, H(d(p(Qa)(O.id)) ? `鉴权头 ${O.authHeaderName}` : "未填鉴权值"), 3)) : Y("", !0)
                ]),
                l("div", X0, [
                  l("span", Q0, H(O.endpoint), 1),
                  l("span", null, "超时 " + H(Math.round(O.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", Z0, [
                c("comfyui") !== O.id ? (w(), Ie(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-comfy",
                  onClick: (se) => A(O)
                }, {
                  default: Q(() => [..._[57] || (_[57] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Y("", !0),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-comfy",
                  onClick: (se) => ce(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "edit",
                      size: 13
                    }),
                    _[58] || (_[58] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-comfy",
                  onClick: (se) => re(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    _[59] || (_[59] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, J0);
          }), 128))
        ])) : Y("", !0),
        ue.value ? (w(), E("div", ew, [
          l("div", tw, [
            l("h4", nw, H(ue.value.isNew ? "新建 ComfyUI 服务器" : "编辑 ComfyUI 服务器"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: _[18] || (_[18] = (O) => ue.value = null)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", iw, [
            b(p($e), {
              modelValue: ue.value.name,
              "onUpdate:modelValue": _[19] || (_[19] = (O) => ue.value.name = O),
              label: "连接名称",
              placeholder: "例如：本机 ComfyUI / 远端租卡机"
            }, null, 8, ["modelValue"]),
            l("div", aw, [
              _[60] || (_[60] = l("span", { class: "ink-field-label" }, "连接通道", -1)),
              l("div", ow, [
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": ue.value.channel === "st_proxy" }]),
                  "data-ink-comfy-channel": "st_proxy",
                  onClick: _[20] || (_[20] = (O) => ue.value.channel = "st_proxy")
                }, " 酒馆代理（默认推荐） ", 2),
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": ue.value.channel === "direct" }]),
                  "data-ink-comfy-channel": "direct",
                  onClick: _[21] || (_[21] = (O) => ue.value.channel = "direct")
                }, " 浏览器直连 ", 2)
              ])
            ])
          ]),
          l("div", {
            class: pe(["ink-callout", ue.value.channel === "st_proxy" ? "ink-callout--info" : "ink-callout--warning"])
          }, [
            b(p(Z), {
              name: ue.value.channel === "st_proxy" ? "info" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", rw, [
              ue.value.channel === "st_proxy" ? (w(), E("span", sw, " 经酒馆服务端代理转发，无需在 ComfyUI 开启跨域。 ")) : (w(), E("span", lw, " 需 ComfyUI 开启 --enable-cors-header；取消时按 prompt_id 精准撤回，不误删他人任务。 "))
            ])
          ], 2),
          l("div", dw, [
            b(p($e), {
              modelValue: ue.value.endpoint,
              "onUpdate:modelValue": _[22] || (_[22] = (O) => ue.value.endpoint = O),
              type: "url",
              label: "ComfyUI 服务器地址",
              placeholder: "http://127.0.0.1:8188",
              "data-ink-input": "comfy-endpoint"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: ue.value.timeoutSec,
              "onUpdate:modelValue": _[23] || (_[23] = (O) => ue.value.timeoutSec = O),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          ue.value.channel === "direct" ? (w(), E("div", cw, [
            b(p($e), {
              modelValue: ue.value.authHeaderName,
              "onUpdate:modelValue": _[24] || (_[24] = (O) => ue.value.authHeaderName = O),
              label: "自定义鉴权请求头名称（可选）",
              placeholder: "例如：Authorization 或 X-API-Key",
              "data-ink-input": "comfy-auth-header"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: ue.value.secret,
              "onUpdate:modelValue": _[25] || (_[25] = (O) => ue.value.secret = O),
              type: "password",
              label: "本机鉴权值（可选）",
              placeholder: "Bearer xxx 或密钥值",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "comfy-secret"
            }, null, 8, ["modelValue"])
          ])) : Y("", !0),
          l("div", uw, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: _[26] || (_[26] = (O) => ue.value = null)
            }, {
              default: Q(() => [..._[61] || (_[61] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-comfy",
              onClick: X
            }, {
              default: Q(() => [..._[62] || (_[62] = [
                Ce(" 保存连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ]),
      l("section", fw, [
        l("div", pw, [
          l("h3", mw, [
            b(p(Z), {
              name: "link",
              size: 15
            }),
            _[63] || (_[63] = l("span", null, "OpenAI 兼容生图", -1))
          ]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-openai",
            onClick: g
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              _[64] || (_[64] = l("span", null, "新建连接", -1))
            ]),
            _: 1
          })
        ]),
        s.value.length === 0 && !ie.value ? (w(), Ie(p(Zt), {
          key: 0,
          compact: "",
          icon: "link",
          title: "暂无 OpenAI 兼容生图连接"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: g
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                _[65] || (_[65] = l("span", null, "新建连接", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : s.value.length > 0 ? (w(), E("div", gw, [
          (w(!0), E(we, null, ze(s.value, (O) => {
            var le;
            return w(), E("div", {
              key: O.id,
              class: pe(["ink-list-row", { "ink-list-row--editing": ((le = ie.value) == null ? void 0 : le.id) === O.id }]),
              "data-ink-openai-id": O.id
            }, [
              l("div", kw, [
                l("div", vw, [
                  l("span", bw, H(O.name), 1),
                  c("openai") === O.id ? (w(), E("span", yw, " 默认 ")) : Y("", !0),
                  l("span", {
                    class: pe([
                      "ink-badge",
                      d(p(ra)(O.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, H(d(p(ra)(O.id)) ? "已存本机密钥" : "未填密钥"), 3)
                ]),
                l("div", xw, [
                  l("span", ww, H(O.endpoint), 1),
                  l("span", null, H(O.autoAppendPath ? "自动补全路径" : "使用完整路径"), 1),
                  l("span", null, "超时 " + H(Math.round(O.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", _w, [
                c("openai") !== O.id ? (w(), Ie(p(ae), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-openai",
                  onClick: (se) => A(O)
                }, {
                  default: Q(() => [..._[66] || (_[66] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Y("", !0),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-openai",
                  onClick: (se) => j(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "edit",
                      size: 13
                    }),
                    _[67] || (_[67] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-openai",
                  onClick: (se) => re(O)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    _[68] || (_[68] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, hw);
          }), 128))
        ])) : Y("", !0),
        ie.value ? (w(), E("div", Sw, [
          l("div", Cw, [
            l("h4", Iw, H(ie.value.isNew ? "新建 OpenAI 兼容生图连接" : "编辑 OpenAI 兼容生图连接"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: oe
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", $w, [
            b(p($e), {
              modelValue: ie.value.name,
              "onUpdate:modelValue": _[27] || (_[27] = (O) => ie.value.name = O),
              label: "连接名称",
              placeholder: "例如：Nano Banana 中转 / Grok / OpenAI 官方",
              "data-ink-input": "openai-name"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: ie.value.endpoint,
              "onUpdate:modelValue": _[28] || (_[28] = (O) => ie.value.endpoint = O),
              type: "url",
              label: "Base URL",
              placeholder: "https://api.openai.com/v1 或 https://api.x.ai/v1 或中转站地址",
              "data-ink-input": "openai-endpoint"
            }, null, 8, ["modelValue"])
          ]),
          b(p(an), {
            modelValue: ie.value.autoAppendPath,
            "onUpdate:modelValue": _[29] || (_[29] = (O) => ie.value.autoAppendPath = O),
            label: "自动补全 /images/generations 或 /chat/completions",
            "data-ink-switch": "openai-auto-append"
          }, null, 8, ["modelValue"]),
          l("div", Pw, [
            y.value.ok ? (w(), E(we, { key: 0 }, [
              l("div", Aw, [
                _[69] || (_[69] = l("span", { class: "ink-endpoint-preview-label" }, "Images API 预览", -1)),
                l("span", Ew, H(y.value.imagesUrl), 1)
              ]),
              l("div", Tw, [
                _[70] || (_[70] = l("span", { class: "ink-endpoint-preview-label" }, "Chat 生图预览", -1)),
                l("span", Mw, H(y.value.chatUrl), 1)
              ])
            ], 64)) : (w(), E("span", Nw, H(y.value.error), 1))
          ]),
          l("div", Ow, [
            b(p($e), {
              modelValue: ie.value.secret,
              "onUpdate:modelValue": _[30] || (_[30] = (O) => ie.value.secret = O),
              type: "password",
              label: "API Key（本机保存）",
              placeholder: "sk-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "openai-secret"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: ie.value.timeoutSec,
              "onUpdate:modelValue": _[31] || (_[31] = (O) => ie.value.timeoutSec = O),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", zw, [
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              loading: he.value,
              "data-ink-action": "test-openai-models",
              onClick: x
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 13
                }),
                _[71] || (_[71] = l("span", null, "测试并拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          be.value ? (w(), E("div", {
            key: 0,
            class: pe(["ink-callout", be.value.ok ? "ink-callout--accent" : "ink-callout--danger"]),
            "data-ink-openai-test-result": ""
          }, [
            b(p(Z), {
              name: be.value.ok ? "check" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", Rw, [
              l("span", Lw, H(be.value.message), 1),
              be.value.models && be.value.models.length > 0 ? (w(), E("span", Dw, H(be.value.models.slice(0, 12).join(", ")) + H(be.value.models.length > 12 ? ` …（共 ${be.value.models.length} 个）` : ""), 1)) : Y("", !0)
            ])
          ], 2)) : Y("", !0),
          l("div", Uw, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            _[72] || (_[72] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "由浏览器直连目标接口，需目标站点开启 CORS 跨域或通过同源反代访问。")
            ], -1))
          ]),
          l("div", Vw, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: oe
            }, {
              default: Q(() => [..._[73] || (_[73] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-openai",
              onClick: D
            }, {
              default: Q(() => [..._[74] || (_[74] = [
                Ce(" 保存连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ])
    ]));
  }
}), Hw = {
  class: "ink-page",
  "data-ink-page": "debug"
}, Fw = { class: "ink-filter-bar" }, Bw = {
  class: "ink-filter-pills",
  role: "tablist",
  "aria-label": "日志类型筛选"
}, Jw = ["aria-selected", "data-ink-log-filter", "onClick"], Ww = { class: "ink-filter-count" }, Kw = {
  key: 1,
  class: "ink-log-list",
  "data-ink-log-list": ""
}, Gw = ["data-ink-log-id", "data-ink-log-kind", "data-ink-log-status"], qw = ["aria-expanded", "onClick", "onKeydown"], Yw = { class: "ink-log-summary-main" }, Xw = { class: "ink-log-summary-top" }, Qw = { class: "ink-log-time" }, Zw = {
  key: 0,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, e2 = {
  key: 1,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, t2 = {
  key: 0,
  class: "ink-log-error-line"
}, n2 = {
  key: 0,
  class: "ink-log-detail",
  "data-ink-log-detail": ""
}, i2 = { class: "ink-kv-grid" }, a2 = { class: "ink-kv-item" }, o2 = { class: "ink-kv-value" }, r2 = { class: "ink-kv-item" }, s2 = { class: "ink-kv-value" }, l2 = { class: "ink-kv-item" }, d2 = { class: "ink-kv-value" }, c2 = {
  key: 0,
  class: "ink-think-block",
  "data-ink-think-block": ""
}, u2 = { class: "ink-think-label" }, f2 = { class: "ink-think-text" }, p2 = { class: "ink-detail-block" }, m2 = { class: "ink-code-block" }, g2 = {
  key: 1,
  class: "ink-detail-block"
}, h2 = { class: "ink-code-block" }, k2 = {
  key: 2,
  class: "ink-detail-block"
}, v2 = { class: "ink-code-block" }, b2 = {
  key: 3,
  class: "ink-detail-block"
}, y2 = { class: "ink-code-block" }, x2 = { class: "ink-kv-grid" }, w2 = { class: "ink-kv-item" }, _2 = { class: "ink-kv-value" }, S2 = { class: "ink-kv-item" }, C2 = { class: "ink-kv-value" }, I2 = { class: "ink-kv-item" }, $2 = { class: "ink-kv-value" }, P2 = {
  key: 0,
  class: "ink-kv-item"
}, A2 = { class: "ink-kv-value" }, E2 = {
  key: 1,
  class: "ink-kv-item"
}, T2 = { class: "ink-kv-value" }, M2 = {
  key: 0,
  class: "ink-detail-block"
}, N2 = { class: "ink-code-block" }, O2 = {
  key: 1,
  class: "ink-detail-block"
}, z2 = { class: "ink-code-block" }, R2 = /* @__PURE__ */ We({
  __name: "DebugLogPage",
  setup(e) {
    const t = _n(), n = /* @__PURE__ */ me("all"), i = /* @__PURE__ */ mt({}), a = fe(() => {
      let T = 0, S = 0, C = 0;
      for (const R of xt)
        R.kind === "llm" && (T += 1), R.kind === "image" && (S += 1), R.status === "error" && (C += 1);
      return { all: xt.length, llm: T, image: S, error: C };
    }), o = fe(() => [
      { id: "all", label: "全部", count: a.value.all },
      { id: "llm", label: "LLM 写词", count: a.value.llm },
      { id: "image", label: "生图", count: a.value.image },
      { id: "error", label: "仅报错", count: a.value.error }
    ]), r = fe(() => {
      const T = [...xt].reverse();
      return n.value === "all" ? T : n.value === "llm" ? T.filter((S) => S.kind === "llm") : n.value === "image" ? T.filter((S) => S.kind === "image") : T.filter((S) => S.status === "error");
    });
    function s(T) {
      i[T] = !i[T];
    }
    function d() {
      Bb();
      for (const T of Object.keys(i))
        delete i[T];
      t.info("已清空调试日志");
    }
    async function f(T) {
      try {
        const S = Jb(T.id);
        await ii(S) ? t.success("已复制脱敏诊断 JSON") : t.error("剪贴板不可用，复制失败");
      } catch (S) {
        t.error(S instanceof Error ? S.message : "导出诊断日志失败");
      }
    }
    function c(T) {
      const S = new Date(T), C = (R, $ = 2) => String(R).padStart($, "0");
      return `${C(S.getHours())}:${C(S.getMinutes())}:${C(S.getSeconds())}.${C(S.getMilliseconds(), 3)}`;
    }
    function u(T) {
      if (T === void 0) return "";
      if (typeof T == "string") return T;
      try {
        return JSON.stringify(T, null, 2);
      } catch {
        return String(T);
      }
    }
    const m = {
      running: "进行中",
      success: "成功",
      cancelled: "已取消",
      error: "失败"
    }, k = {
      running: "ink-badge--info",
      success: "ink-badge--success",
      cancelled: "ink-badge--muted",
      error: "ink-badge--danger"
    };
    return (T, S) => (w(), E("div", Hw, [
      S[18] || (S[18] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "调试日志")
        ])
      ], -1)),
      l("div", Fw, [
        l("div", Bw, [
          (w(!0), E(we, null, ze(o.value, (C) => (w(), E("button", {
            key: C.id,
            type: "button",
            role: "tab",
            class: pe(["ink-filter-pill", { "ink-filter-pill--active": n.value === C.id }]),
            "aria-selected": n.value === C.id ? "true" : "false",
            "data-ink-log-filter": C.id,
            onClick: (R) => n.value = C.id
          }, [
            l("span", null, H(C.label), 1),
            l("span", Ww, H(C.count), 1)
          ], 10, Jw))), 128))
        ]),
        b(p(ae), {
          variant: "ghost",
          size: "sm",
          disabled: p(xt).length === 0,
          "data-ink-action": "clear-logs",
          onClick: d
        }, {
          default: Q(() => [
            b(p(Z), {
              name: "trash",
              size: 13
            }),
            S[1] || (S[1] = l("span", null, "清空日志", -1))
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      r.value.length === 0 ? (w(), Ie(p(Zt), {
        key: 0,
        icon: "terminal",
        title: p(xt).length === 0 ? "暂无调用日志" : "当前筛选无日志"
      }, null, 8, ["title"])) : (w(), E("div", Kw, [
        (w(!0), E(we, null, ze(r.value, (C) => (w(), E("div", {
          key: C.id,
          class: "ink-log-item",
          "data-ink-log-id": C.id,
          "data-ink-log-kind": C.kind,
          "data-ink-log-status": C.status
        }, [
          l("div", {
            class: "ink-log-summary",
            role: "button",
            tabindex: "0",
            "aria-expanded": i[C.id] ? "true" : "false",
            "data-ink-action": "toggle-log",
            onClick: (R) => s(C.id),
            onKeydown: [
              Zn(tt((R) => s(C.id), ["prevent"]), ["enter"]),
              Zn(tt((R) => s(C.id), ["prevent"]), ["space"])
            ]
          }, [
            l("div", Yw, [
              l("div", Xw, [
                l("span", Qw, H(c(C.timestamp)), 1),
                l("span", {
                  class: pe(["ink-badge", C.kind === "llm" ? "ink-badge--accent" : "ink-badge--info"])
                }, H(C.kind === "llm" ? "LLM 写词" : "生图"), 3),
                l("span", {
                  class: pe(["ink-badge", k[C.status]])
                }, H(m[C.status]), 3),
                C.messageId !== void 0 ? (w(), E("span", Zw, " #" + H(C.messageId) + H(C.swipeId !== void 0 ? ` · swipe ${C.swipeId}` : ""), 1)) : Y("", !0),
                C.durationMs !== void 0 ? (w(), E("span", e2, H(C.durationMs) + "ms ", 1)) : Y("", !0),
                C.httpStatus !== void 0 ? (w(), E("span", {
                  key: 2,
                  class: pe(["ink-badge ink-badge--mono", C.httpStatus >= 400 ? "ink-badge--danger" : "ink-badge--muted"])
                }, " HTTP " + H(C.httpStatus), 3)) : Y("", !0)
              ]),
              C.errorSummary ? (w(), E("div", t2, H(C.errorSummary), 1)) : Y("", !0)
            ]),
            l("div", {
              class: "ink-log-summary-right",
              onClick: S[0] || (S[0] = tt(() => {
              }, ["stop"]))
            }, [
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "copy-log-json",
                onClick: (R) => f(C)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "copy",
                    size: 13
                  }),
                  S[2] || (S[2] = l("span", null, "复制脱敏诊断 JSON", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(p(Z), {
                name: "chevron-down",
                size: 15,
                class: pe(["ink-collapse-chevron", { "ink-collapse-chevron--open": i[C.id] }])
              }, null, 8, ["class"])
            ])
          ], 40, qw),
          i[C.id] ? (w(), E("div", n2, [
            C.kind === "llm" && C.llmDetail ? (w(), E(we, { key: 0 }, [
              l("div", i2, [
                l("div", a2, [
                  S[3] || (S[3] = l("span", { class: "ink-kv-label" }, "请求 URL", -1)),
                  l("span", o2, H(C.llmDetail.url), 1)
                ]),
                l("div", r2, [
                  S[4] || (S[4] = l("span", { class: "ink-kv-label" }, "模型", -1)),
                  l("span", s2, H(C.llmDetail.model || "未记录"), 1)
                ]),
                l("div", l2, [
                  S[5] || (S[5] = l("span", { class: "ink-kv-label" }, "传输模式", -1)),
                  l("span", d2, H(C.llmDetail.stream ? "流式 (SSE)" : "非流式"), 1)
                ])
              ]),
              C.llmDetail.thinkContent ? (w(), E("div", c2, [
                l("span", u2, [
                  b(p(Z), {
                    name: "sparkles",
                    size: 13
                  }),
                  S[6] || (S[6] = l("span", null, "思考模型 <think> 原文（已自动剥离，不影响草稿解析）", -1))
                ]),
                l("pre", f2, H(C.llmDetail.thinkContent), 1)
              ])) : Y("", !0),
              l("div", p2, [
                S[7] || (S[7] = l("span", { class: "ink-detail-label" }, "发送消息 (messages)", -1)),
                l("pre", m2, H(u(C.llmDetail.messages)), 1)
              ]),
              C.llmDetail.rawResponse !== void 0 ? (w(), E("div", g2, [
                S[8] || (S[8] = l("span", { class: "ink-detail-label" }, "模型原始回复 (rawResponse)", -1)),
                l("pre", h2, H(C.llmDetail.rawResponse), 1)
              ])) : Y("", !0),
              C.llmDetail.parsedDraft !== void 0 ? (w(), E("div", k2, [
                S[9] || (S[9] = l("span", { class: "ink-detail-label" }, "解析后的结构化草稿 (parsedDraft)", -1)),
                l("pre", v2, H(u(C.llmDetail.parsedDraft)), 1)
              ])) : Y("", !0),
              C.llmDetail.errorRaw ? (w(), E("div", b2, [
                S[10] || (S[10] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", y2, H(C.llmDetail.errorRaw), 1)
              ])) : Y("", !0)
            ], 64)) : C.kind === "image" && C.imageDetail ? (w(), E(we, { key: 1 }, [
              l("div", x2, [
                l("div", w2, [
                  S[11] || (S[11] = l("span", { class: "ink-kv-label" }, "后端", -1)),
                  l("span", _2, H(C.imageDetail.backendType === "nai" ? "NovelAI" : C.imageDetail.backendType === "openai" ? "OpenAI 兼容" : "ComfyUI"), 1)
                ]),
                l("div", S2, [
                  S[12] || (S[12] = l("span", { class: "ink-kv-label" }, "地址与通道", -1)),
                  l("span", C2, [
                    Ce(H(C.imageDetail.endpoint) + " ", 1),
                    C.imageDetail.channel ? (w(), E(we, { key: 0 }, [
                      Ce(" (" + H(C.imageDetail.channel === "st_proxy" ? "酒馆代理" : "浏览器直连") + ") ", 1)
                    ], 64)) : Y("", !0)
                  ])
                ]),
                l("div", I2, [
                  S[13] || (S[13] = l("span", { class: "ink-kv-label" }, "模型 / 工作流", -1)),
                  l("span", $2, H(C.imageDetail.modelOrWorkflow || "未记录"), 1)
                ]),
                C.imageDetail.responseFormat ? (w(), E("div", P2, [
                  S[14] || (S[14] = l("span", { class: "ink-kv-label" }, "响应格式", -1)),
                  l("span", A2, H(C.imageDetail.responseFormat), 1)
                ])) : Y("", !0),
                C.imageDetail.savedPath ? (w(), E("div", E2, [
                  S[15] || (S[15] = l("span", { class: "ink-kv-label" }, "落盘路径", -1)),
                  l("span", T2, H(C.imageDetail.savedPath), 1)
                ])) : Y("", !0)
              ]),
              C.imageDetail.payload !== void 0 ? (w(), E("div", M2, [
                S[16] || (S[16] = l("span", { class: "ink-detail-label" }, "实际发送 Payload（已脱敏）", -1)),
                l("pre", N2, H(u(C.imageDetail.payload)), 1)
              ])) : Y("", !0),
              C.imageDetail.errorRaw ? (w(), E("div", O2, [
                S[17] || (S[17] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", z2, H(C.imageDetail.errorRaw), 1)
              ])) : Y("", !0)
            ], 64)) : Y("", !0)
          ])) : Y("", !0)
        ], 8, Gw))), 128))
      ]))
    ]));
  }
}), L2 = {
  class: "ink-page",
  "data-ink-page": "gallery"
}, D2 = { class: "ink-page-header" }, U2 = { class: "ink-page-actions" }, V2 = {
  key: 0,
  class: "ink-filter-count"
}, j2 = { class: "ink-gallery-toolbar" }, H2 = { class: "ink-gallery-toolbar-top" }, F2 = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "画廊范围"
}, B2 = ["aria-selected"], J2 = { class: "ink-filter-count" }, W2 = ["aria-selected"], K2 = { class: "ink-filter-count" }, G2 = ["aria-selected"], q2 = { class: "ink-filter-count" }, Y2 = { class: "ink-gallery-search" }, X2 = { class: "ink-gallery-filters" }, Q2 = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert"
}, Z2 = { class: "ink-callout-body" }, e_ = {
  key: 1,
  class: "ink-gallery-loading",
  role: "status"
}, t_ = {
  key: 3,
  class: "ink-gallery-grid",
  "data-ink-gallery-grid": ""
}, n_ = ["data-ink-history-id"], i_ = ["onClick", "onKeydown"], a_ = ["src", "alt", "onError"], o_ = {
  key: 1,
  class: "ink-gallery-broken",
  "data-ink-history-broken": ""
}, r_ = {
  key: 2,
  class: "ink-gallery-source-badge"
}, s_ = ["aria-label", "title", "onClick"], l_ = { class: "ink-gallery-foot" }, d_ = ["title"], c_ = { class: "ink-gallery-time" }, u_ = /* @__PURE__ */ We({
  __name: "GalleryPage",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = /* @__PURE__ */ me("all"), a = /* @__PURE__ */ me("__all__"), o = /* @__PURE__ */ me("__all__"), r = /* @__PURE__ */ me("__all__"), s = /* @__PURE__ */ me(""), d = /* @__PURE__ */ mt({});
    ms(() => {
      !xn.value && !Fn.value && Ki().catch(() => {
      });
    });
    const f = fe(() => {
      if (_i.value) return _i.value;
      const M = Ye();
      return M ? Ct(M) : "";
    }), c = fe(() => {
      var N, V;
      const M = /* @__PURE__ */ new Map();
      for (const te of z.stylePresets)
        M.set(te.id, { label: te.name, thumbnail: te.coverImage });
      for (const te of Le) {
        const de = te.stylePresetId ?? ((N = te.paramsSnapshot) == null ? void 0 : N.stylePresetId);
        !de || M.has(de) || M.set(de, {
          label: te.stylePresetName ?? ((V = te.paramsSnapshot) == null ? void 0 : V.stylePresetName) ?? de
        });
      }
      return [
        { value: "__all__", label: "全部画风" },
        ...Array.from(M.entries()).map(([te, de]) => ({
          value: te,
          label: de.label,
          thumbnail: de.thumbnail
        }))
      ];
    }), u = fe(() => {
      const M = /* @__PURE__ */ new Map();
      for (const N of z.profiles)
        M.set(N.id, N.name);
      for (const N of Le)
        !N.profileId || M.has(N.profileId) || M.set(N.profileId, N.profileName || N.profileId);
      return [
        { value: "__all__", label: "全部方案" },
        ...Array.from(M.entries()).map(([N, V]) => ({ value: N, label: V }))
      ];
    }), m = [
      { value: "__all__", label: "全部后端" },
      { value: "nai", label: "NovelAI" },
      { value: "comfyui", label: "ComfyUI" },
      { value: "openai", label: "OpenAI 兼容" }
    ], k = fe(
      () => Le.reduce((M, N) => M + (N.starred ? 1 : 0), 0)
    ), T = fe(() => Le.length - k.value), S = fe(() => {
      const M = f.value;
      return M ? Le.reduce((N, V) => N + (V.chatId === M ? 1 : 0), 0) : 0;
    }), C = fe(() => {
      const M = new Set(Le.map((N) => N.id));
      return Object.keys(d).filter((N) => d[N] && M.has(N));
    }), R = fe(() => {
      const M = s.value.trim().toLowerCase(), N = f.value;
      return Le.filter((V) => {
        var te, de;
        return !(i.value === "starred" && !V.starred || i.value === "chat" && (!N || V.chatId !== N) || a.value !== "__all__" && (V.stylePresetId ?? ((te = V.paramsSnapshot) == null ? void 0 : te.stylePresetId) ?? "") !== a.value || o.value !== "__all__" && V.profileId !== o.value || r.value !== "__all__" && V.backendType !== r.value || M && ![
          V.finalPromptSnapshot.positive,
          V.finalPromptSnapshot.nl ?? "",
          V.finalPromptSnapshot.negative,
          V.quote ?? "",
          V.stylePresetName ?? ((de = V.paramsSnapshot) == null ? void 0 : de.stylePresetName) ?? "",
          V.profileName,
          V.seed !== void 0 ? String(V.seed) : ""
        ].join(`
`).toLowerCase().includes(M));
      });
    }), $ = fe(
      () => i.value !== "all" || a.value !== "__all__" || o.value !== "__all__" || r.value !== "__all__" || s.value.trim().length > 0
    );
    function U() {
      i.value = "all", a.value = "__all__", o.value = "__all__", r.value = "__all__", s.value = "";
    }
    function J(M) {
      d[M] = !0;
    }
    function B(M) {
      $b(R.value, M.id);
    }
    function L(M, N) {
      M.target === M.currentTarget && (M.preventDefault(), B(N));
    }
    async function F(M) {
      try {
        await ku(M);
      } catch (N) {
        t.error(N instanceof Error ? N.message : "操作失败");
      }
    }
    async function q() {
      const M = C.value;
      if (!(M.length === 0 || !await n({
        title: "清理失效记录",
        message: `确定清理 ${M.length} 条加载失败的记录吗？仅清理画廊记录，不删除原图文件。`,
        confirmText: "确认清理",
        danger: !0
      })))
        try {
          const V = await vu(M);
          for (const te of M) delete d[te];
          t.success(`已清理 ${V} 条失效记录`);
        } catch (V) {
          t.error(V instanceof Error ? V.message : "清理失败");
        }
    }
    async function ee() {
      if (!(T.value === 0 || !await n({
        title: "清空未收藏记录",
        message: `将清理 ${T.value} 条未收藏记录，保留已收藏项。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const N = await Zl({ keepStarred: !0 });
          for (const V of Object.keys(d)) delete d[V];
          t.success(`已清理 ${N} 条未收藏记录`);
        } catch (N) {
          t.error(N instanceof Error ? N.message : "清空失败");
        }
    }
    async function K() {
      if (!(Le.length === 0 || !await n({
        title: "清空全部记录",
        message: `将清理全部 ${Le.length} 条画廊记录（含已收藏）。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const N = await Zl({ keepStarred: !1 });
          for (const V of Object.keys(d)) delete d[V];
          t.success(`已清空 ${N} 条记录`);
        } catch (N) {
          t.error(N instanceof Error ? N.message : "清空失败");
        }
    }
    function G() {
      Ki({ force: !0 }).catch(() => {
      });
    }
    function W(M) {
      var N;
      return M.stylePresetName || ((N = M.paramsSnapshot) == null ? void 0 : N.stylePresetName) || M.profileName || (M.backendType === "nai" ? "NovelAI" : M.backendType === "openai" ? "OpenAI 兼容" : "ComfyUI");
    }
    function ne(M) {
      const N = Date.now() - M;
      if (N >= 0 && N < 6e4) return "刚刚";
      if (N >= 0 && N < 36e5) return `${Math.floor(N / 6e4)} 分钟前`;
      const V = new Date(M);
      if (Number.isNaN(V.getTime())) return "";
      const te = (ke) => String(ke).padStart(2, "0"), de = /* @__PURE__ */ new Date();
      return V.getFullYear() === de.getFullYear() && V.getMonth() === de.getMonth() && V.getDate() === de.getDate() ? `${te(V.getHours())}:${te(V.getMinutes())}` : `${te(V.getMonth() + 1)}-${te(V.getDate())} ${te(V.getHours())}:${te(V.getMinutes())}`;
    }
    return (M, N) => (w(), E("div", L2, [
      l("header", D2, [
        N[12] || (N[12] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "历史画廊")
        ], -1)),
        l("div", U2, [
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: C.value.length === 0,
            "data-ink-action": "clean-broken",
            onClick: q
          }, {
            default: Q(() => [
              N[9] || (N[9] = l("span", null, "清理失效", -1)),
              C.value.length > 0 ? (w(), E("span", V2, " (" + H(C.value.length) + ") ", 1)) : Y("", !0)
            ]),
            _: 1
          }, 8, ["disabled"]),
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: T.value === 0,
            "data-ink-action": "clear-unstarred",
            onClick: ee
          }, {
            default: Q(() => [...N[10] || (N[10] = [
              l("span", null, "清空未收藏", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            disabled: p(Le).length === 0,
            "data-ink-action": "clear-all",
            onClick: K
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "trash",
                size: 13
              }),
              N[11] || (N[11] = l("span", null, "清空全部", -1))
            ]),
            _: 1
          }, 8, ["disabled"])
        ])
      ]),
      l("div", j2, [
        l("div", H2, [
          l("div", F2, [
            l("button", {
              type: "button",
              role: "tab",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "all" }]),
              "aria-selected": i.value === "all" ? "true" : "false",
              "data-ink-gallery-scope": "all",
              onClick: N[0] || (N[0] = (V) => i.value = "all")
            }, [
              N[13] || (N[13] = l("span", null, "全部", -1)),
              l("span", J2, "(" + H(p(Le).length) + ")", 1)
            ], 10, B2),
            l("button", {
              type: "button",
              role: "tab",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
              "aria-selected": i.value === "chat" ? "true" : "false",
              "data-ink-gallery-scope": "chat",
              onClick: N[1] || (N[1] = (V) => i.value = "chat")
            }, [
              N[14] || (N[14] = l("span", null, "当前聊天", -1)),
              l("span", K2, "(" + H(S.value) + ")", 1)
            ], 10, W2),
            l("button", {
              type: "button",
              role: "tab",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "starred" }]),
              "aria-selected": i.value === "starred" ? "true" : "false",
              "data-ink-gallery-scope": "starred",
              onClick: N[2] || (N[2] = (V) => i.value = "starred")
            }, [
              N[15] || (N[15] = l("span", null, "已收藏", -1)),
              l("span", q2, "(" + H(k.value) + ")", 1)
            ], 10, G2)
          ]),
          l("div", Y2, [
            b(p($e), {
              modelValue: s.value,
              "onUpdate:modelValue": N[3] || (N[3] = (V) => s.value = V),
              size: "sm",
              placeholder: "搜索提示词、原句、画风、Seed...",
              "data-ink-input": "gallery-search"
            }, {
              prefix: Q(() => [
                b(p(Z), {
                  name: "search",
                  size: 13
                })
              ]),
              _: 1
            }, 8, ["modelValue"])
          ])
        ]),
        l("div", X2, [
          b(p(qe), {
            modelValue: a.value,
            "onUpdate:modelValue": N[4] || (N[4] = (V) => a.value = V),
            size: "sm",
            options: c.value,
            "data-ink-filter": "gallery-style"
          }, null, 8, ["modelValue", "options"]),
          b(p(qe), {
            modelValue: o.value,
            "onUpdate:modelValue": N[5] || (N[5] = (V) => o.value = V),
            size: "sm",
            options: u.value,
            "data-ink-filter": "gallery-profile"
          }, null, 8, ["modelValue", "options"]),
          b(p(qe), {
            modelValue: r.value,
            "onUpdate:modelValue": N[6] || (N[6] = (V) => r.value = V),
            size: "sm",
            options: m,
            "data-ink-filter": "gallery-backend"
          }, null, 8, ["modelValue"])
        ])
      ]),
      p(Wi) ? (w(), E("div", Q2, [
        b(p(Z), {
          name: "alert",
          size: 15,
          class: "ink-callout-icon"
        }),
        l("div", Z2, [
          l("span", null, H(p(Wi)), 1)
        ]),
        b(p(ae), {
          variant: "secondary",
          size: "sm",
          "data-ink-action": "retry-load-history",
          onClick: G
        }, {
          default: Q(() => [...N[16] || (N[16] = [
            Ce(" 重试 ", -1)
          ])]),
          _: 1
        })
      ])) : Y("", !0),
      p(Fn) && p(Le).length === 0 ? (w(), E("div", e_, [...N[17] || (N[17] = [
        l("span", {
          class: "ink-spinner",
          "aria-hidden": "true"
        }, null, -1),
        l("span", null, "加载中…", -1)
      ])])) : R.value.length === 0 ? (w(), Ie(p(Zt), {
        key: 2,
        icon: "image",
        title: p(Le).length === 0 ? "还没有生成记录" : "没有匹配的图片",
        description: p(Le).length === 0 ? "生成插图或试画预览后会自动归档到这里。" : "调整筛选条件或关键词试试。"
      }, {
        default: Q(() => [
          $.value ? (w(), Ie(p(ae), {
            key: 0,
            variant: "secondary",
            size: "sm",
            onClick: U
          }, {
            default: Q(() => [...N[18] || (N[18] = [
              Ce(" 重置筛选 ", -1)
            ])]),
            _: 1
          })) : Y("", !0)
        ]),
        _: 1
      }, 8, ["title", "description"])) : (w(), E("div", t_, [
        (w(!0), E(we, null, ze(R.value, (V) => (w(), E("article", {
          key: V.id,
          class: "ink-gallery-card",
          "data-ink-history-id": V.id
        }, [
          l("div", {
            class: "ink-gallery-media",
            role: "button",
            tabindex: "0",
            "data-ink-action": "open-history-item",
            onClick: (te) => B(V),
            onKeydown: [
              Zn((te) => L(te, V), ["enter"]),
              Zn((te) => L(te, V), ["space"])
            ]
          }, [
            d[V.id] ? (w(), E("div", o_, [
              b(p(Z), {
                name: "image",
                size: 22
              }),
              N[19] || (N[19] = l("span", null, "原图已移除", -1))
            ])) : (w(), E("img", {
              key: 0,
              class: "ink-gallery-img",
              src: V.path,
              alt: V.quote || W(V),
              loading: "lazy",
              onError: (te) => J(V.id)
            }, null, 40, a_)),
            V.source === "style-preview" ? (w(), E("span", r_, " 试画 ")) : Y("", !0),
            l("button", {
              type: "button",
              class: pe(["ink-gallery-star-btn", { "ink-gallery-star-btn--active": V.starred }]),
              "data-ink-action": "toggle-star",
              "aria-label": V.starred ? "取消收藏" : "收藏",
              title: V.starred ? "取消收藏" : "收藏",
              onClick: tt((te) => F(V.id), ["stop"]),
              onKeydown: [
                N[7] || (N[7] = Zn(tt(() => {
                }, ["stop"]), ["enter"])),
                N[8] || (N[8] = Zn(tt(() => {
                }, ["stop"]), ["space"]))
              ]
            }, [
              b(p(Z), {
                name: V.starred ? "star-filled" : "star",
                size: 14
              }, null, 8, ["name"])
            ], 42, s_)
          ], 40, i_),
          l("div", l_, [
            l("span", {
              class: "ink-gallery-title",
              title: W(V)
            }, H(W(V)), 9, d_),
            l("span", c_, H(ne(V.createdAt)), 1)
          ])
        ], 8, n_))), 128))
      ]))
    ]));
  }
}), f_ = {
  class: "ink-page",
  "data-ink-page": "presets"
}, p_ = {
  key: 0,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "llm"
}, m_ = { class: "ink-section-head" }, g_ = { class: "ink-page-actions" }, h_ = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "llm"
}, k_ = { class: "ink-editor-head" }, v_ = { class: "ink-editor-foot" }, b_ = {
  key: 2,
  class: "ink-list"
}, y_ = ["data-ink-llm-preset-id"], x_ = { class: "ink-list-main" }, w_ = { class: "ink-list-title-line" }, __ = { class: "ink-list-title" }, S_ = { class: "ink-badge ink-badge--info" }, C_ = {
  key: 0,
  class: "ink-badge ink-badge--muted"
}, I_ = {
  key: 0,
  class: "ink-list-meta"
}, $_ = { class: "ink-list-actions" }, P_ = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "llm-preset"
}, A_ = { class: "ink-editor-head" }, E_ = { class: "ink-editor-title" }, T_ = { class: "ink-editor-grid ink-editor-grid--2" }, M_ = { class: "ink-editor-foot" }, N_ = {
  class: "ink-collapse",
  "data-ink-protocol-section": ""
}, O_ = ["aria-expanded"], z_ = {
  key: 0,
  class: "ink-collapse-body"
}, R_ = { class: "ink-section-head" }, L_ = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "协议模式"
}, D_ = {
  class: "ink-code-block",
  "data-ink-protocol-preview": ""
}, U_ = {
  key: 1,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "style"
}, V_ = { class: "ink-section-head" }, j_ = { class: "ink-page-actions" }, H_ = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "style"
}, F_ = { class: "ink-editor-head" }, B_ = { class: "ink-editor-foot" }, J_ = {
  key: 2,
  class: "ink-style-grid",
  "data-ink-style-grid": ""
}, W_ = ["data-ink-style-preset-id"], K_ = ["aria-label", "onClick", "onKeydown"], G_ = ["src", "alt", "onError"], q_ = {
  key: 1,
  class: "ink-style-cover-placeholder",
  "data-ink-style-placeholder": ""
}, Y_ = {
  key: 2,
  class: "ink-style-builtin-badge"
}, X_ = { class: "ink-style-card-foot" }, Q_ = ["title"], Z_ = { class: "ink-style-card-actions" }, eS = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "style-preset"
}, tS = { class: "ink-editor-head" }, nS = { class: "ink-editor-title" }, iS = {
  class: "ink-media-field",
  "data-ink-style-cover-editor": ""
}, aS = { class: "ink-media-editor-row" }, oS = { class: "ink-media-thumb ink-media-thumb--cover" }, rS = ["src", "alt"], sS = {
  key: 1,
  class: "ink-media-thumb-empty"
}, lS = { class: "ink-media-actions" }, dS = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "style-cover"
}, cS = {
  key: 0,
  class: "ink-history-picker-empty"
}, uS = {
  key: 1,
  class: "ink-history-picker-empty"
}, fS = {
  key: 2,
  class: "ink-history-picker-grid"
}, pS = ["data-ink-picker-entry-id", "onClick"], mS = ["src", "alt"], gS = { class: "ink-editor-foot" }, hS = /* @__PURE__ */ We({
  __name: "PresetsPage",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = /* @__PURE__ */ me("llm"), a = fe(() => [
      { id: "llm", label: "提示词预设", icon: "sparkles", badge: z.llmPresets.length },
      { id: "style", label: "画风预设", icon: "palette", badge: z.stylePresets.length }
    ]), o = [
      { value: "nai", label: "NovelAI (V4.5 / V5)" },
      { value: "anima", label: "ComfyUI Anima（混合）" },
      { value: "moss", label: "ComfyUI Moss（自然语言）" },
      { value: "openai", label: "OpenAI 兼容（Nano Banana / Grok）" },
      { value: "custom", label: "自定义 / 通用" }
    ], r = /* @__PURE__ */ me(null), s = /* @__PURE__ */ me(!1), d = /* @__PURE__ */ me("manual"), f = /* @__PURE__ */ me(!1), c = /* @__PURE__ */ me(""), u = /* @__PURE__ */ me(null), m = fe(
      () => _u(d.value)
    );
    function k() {
      r.value = {
        id: lt("llm-preset"),
        isNew: !0,
        name: `提示词预设 ${z.llmPresets.length + 1}`,
        note: "",
        targetHint: "custom",
        systemRules: "",
        extraRules: "",
        contextTemplate: "阅读本楼正文与前文，只为选定原句生成画面；角色用 @角色名 引用，不要复述静态外貌。"
      };
    }
    function T(D) {
      r.value = {
        id: D.id,
        isNew: !1,
        builtin: D.builtin,
        name: D.name,
        note: D.note ?? "",
        targetHint: D.targetHint,
        systemRules: D.systemRules,
        extraRules: D.extraRules,
        contextTemplate: D.contextTemplate
      };
    }
    function S(D) {
      var A;
      const x = {
        id: lt("llm-preset"),
        name: `${D.name}（副本）`,
        ...(A = D.note) != null && A.trim() ? { note: D.note.trim() } : {},
        targetHint: D.targetHint,
        systemRules: D.systemRules,
        extraRules: D.extraRules,
        contextTemplate: D.contextTemplate
      };
      z.llmPresets.push(x), Oe(t) && t.success(`已复制「${x.name}」`);
    }
    function C() {
      const D = r.value;
      if (!D) return;
      const x = D.note.trim(), A = {
        id: D.id,
        name: D.name.trim() || "未命名预设",
        ...x ? { note: x } : {},
        ...D.builtin ? { builtin: !0 } : {},
        targetHint: D.targetHint,
        systemRules: D.systemRules,
        extraRules: D.extraRules,
        contextTemplate: D.contextTemplate
      }, re = z.llmPresets.findIndex((_) => _.id === A.id), P = re >= 0 ? { ...z.llmPresets[re] } : null;
      if (re >= 0 ? z.llmPresets.splice(re, 1, A) : z.llmPresets.push(A), !Oe(t)) {
        if (P && re >= 0)
          z.llmPresets.splice(re, 1, P);
        else if (re === -1) {
          const _ = z.llmPresets.findIndex((O) => O.id === A.id);
          _ >= 0 && z.llmPresets.splice(_, 1);
        }
        return;
      }
      t.success(`已保存「${A.name}」`), r.value = null;
    }
    async function R(D) {
      var P, _;
      if (!await n({
        title: "删除提示词预设",
        message: `确定删除「${D.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const A = z.llmPresets.findIndex((O) => O.id === D.id);
      A >= 0 && z.llmPresets.splice(A, 1);
      const re = ((P = z.llmPresets[0]) == null ? void 0 : P.id) ?? "";
      for (const O of z.profiles)
        O.llmPresetId === D.id && (O.llmPresetId = re);
      ((_ = r.value) == null ? void 0 : _.id) === D.id && (r.value = null), Oe(t) && t.success(`已删除「${D.name}」`);
    }
    async function $(D) {
      const x = D || z.llmPresets, A = JSON.stringify(x, null, 2), re = D ? `inkframe-llm-preset-${D.id}.json` : "inkframe-llm-presets.json";
      es(re, A) ? t.success(D ? `已导出「${D.name}」` : "已导出全部提示词预设") : await ii(A) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function U(D) {
      if (ut(D))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const x = JSON.parse(D), A = Array.isArray(x) ? x : [x];
      if (A.length === 0) throw new Error("导入内容为空");
      const re = new Set(z.llmPresets.map((P) => P.id));
      return A.map((P) => {
        if (!P || typeof P != "object" || Array.isArray(P))
          throw new Error("预设格式无效");
        const _ = P;
        if (typeof _.name != "string" || typeof _.systemRules != "string" || typeof _.contextTemplate != "string")
          throw new Error("缺少必要字段");
        const O = _.targetHint, le = O === "nai" || O === "anima" || O === "moss" || O === "openai" || O === "custom" ? O : "custom";
        let se = typeof _.id == "string" && _.id.trim() ? _.id.trim() : lt("llm-preset");
        re.has(se) && (se = lt("llm-preset")), re.add(se);
        const xe = typeof _.note == "string" ? _.note.trim() : "";
        return {
          id: se,
          name: _.name.trim() || "导入预设",
          ...xe ? { note: xe } : {},
          targetHint: le,
          systemRules: _.systemRules,
          extraRules: typeof _.extraRules == "string" ? _.extraRules : "",
          contextTemplate: _.contextTemplate
        };
      });
    }
    function J(D) {
      const x = (D ?? c.value).trim();
      if (!x) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const A = U(x);
        z.llmPresets.push(...A), Oe(t) && (t.success(`已导入 ${A.length} 套提示词预设`), c.value = "", f.value = !1);
      } catch (A) {
        t.error(`导入失败：${A instanceof Error ? A.message : String(A)}`);
      }
    }
    async function B(D) {
      var re;
      const x = D.target, A = (re = x.files) == null ? void 0 : re[0];
      if (x.value = "", !!A)
        try {
          J(await A.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    const L = /* @__PURE__ */ me(null), F = /* @__PURE__ */ me(!1), q = /* @__PURE__ */ me(""), ee = /* @__PURE__ */ me(null), K = /* @__PURE__ */ me(null), G = /* @__PURE__ */ me(!1), W = /* @__PURE__ */ me(!1), ne = /* @__PURE__ */ me(!1), M = /* @__PURE__ */ mt({});
    let N = null, V = 0, te = 0;
    function de() {
      return V += 1, V;
    }
    function ke(D) {
      return !!(D && !M[D]);
    }
    function ye(D) {
      D && (M[D] = !0);
    }
    function Se(D) {
      L.value && (D && delete M[D], L.value.coverImage = D);
    }
    function Ae() {
      de(), Se(void 0);
    }
    function ue() {
      N && (N.abort(), N = null), ne.value = !1;
    }
    function ve() {
      de(), te = 0, G.value = !1, ue(), W.value = !1, L.value = null;
    }
    function ce() {
      de(), te = 0, G.value = !1, ue(), W.value = !1, L.value = {
        id: lt("style"),
        isNew: !0,
        name: `画风 ${z.stylePresets.length + 1}`,
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      };
    }
    function X(D) {
      de(), te = 0, G.value = !1, ue(), W.value = !1, L.value = {
        id: D.id,
        isNew: !1,
        builtin: D.builtin,
        name: D.name,
        coverImage: D.coverImage,
        positivePrefix: D.positivePrefix,
        positiveSuffix: D.positiveSuffix,
        negativePrompt: D.negativePrompt
      };
    }
    function ie(D) {
      const x = {
        id: lt("style"),
        name: `${D.name}（副本）`,
        ...D.coverImage && $t(D.coverImage) ? { coverImage: D.coverImage } : {},
        positivePrefix: D.positivePrefix,
        positiveSuffix: D.positiveSuffix,
        negativePrompt: D.negativePrompt
      };
      z.stylePresets.push(x), Oe(t) && t.success(`已复制「${x.name}」`);
    }
    function he() {
      const D = L.value;
      if (!D) return;
      const x = D.coverImage && $t(D.coverImage) ? D.coverImage : void 0, A = {
        id: D.id,
        name: D.name.trim() || "未命名画风",
        ...x ? { coverImage: x } : {},
        ...D.builtin ? { builtin: !0 } : {},
        positivePrefix: D.positivePrefix,
        positiveSuffix: D.positiveSuffix,
        negativePrompt: D.negativePrompt
      }, re = z.stylePresets.findIndex((_) => _.id === A.id), P = re >= 0 ? { ...z.stylePresets[re] } : null;
      if (re >= 0 ? z.stylePresets.splice(re, 1, A) : z.stylePresets.push(A), !Oe(t)) {
        if (P && re >= 0)
          z.stylePresets.splice(re, 1, P);
        else if (re === -1) {
          const _ = z.stylePresets.findIndex((O) => O.id === A.id);
          _ >= 0 && z.stylePresets.splice(_, 1);
        }
        return;
      }
      t.success(`已保存「${A.name}」`), ve();
    }
    async function be(D) {
      var P, _;
      if (!await n({
        title: "删除画风预设",
        message: `确定删除「${D.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const A = z.stylePresets.findIndex((O) => O.id === D.id);
      A >= 0 && z.stylePresets.splice(A, 1);
      const re = ((P = z.stylePresets[0]) == null ? void 0 : P.id) ?? "";
      for (const O of z.profiles)
        O.defaultStylePresetId === D.id && (O.defaultStylePresetId = re);
      ((_ = L.value) == null ? void 0 : _.id) === D.id && ve(), Oe(t) && t.success(`已删除「${D.name}」`);
    }
    async function Pe(D) {
      var _, O, le;
      const x = D.target, A = (_ = x.files) == null ? void 0 : _[0];
      if (x.value = "", !A || !L.value) return;
      const re = L.value.id, P = de();
      te = P, G.value = !0;
      try {
        const se = await Bu(A);
        ((O = L.value) == null ? void 0 : O.id) === re && P === V && (Se(se), t.success("封面已上传"));
      } catch (se) {
        ((le = L.value) == null ? void 0 : le.id) === re && P === V && t.error(`上传失败：${se instanceof Error ? se.message : String(se)}`);
      } finally {
        te === P && (G.value = !1);
      }
    }
    function h() {
      W.value = !W.value, W.value && !xn.value && !Fn.value && Ki().catch(() => {
      });
    }
    function v(D) {
      if (!$t(D)) {
        t.error("图片路径无效");
        return;
      }
      de(), Se(D), W.value = !1;
    }
    async function I() {
      var _, O, le;
      const D = L.value;
      if (!D || ne.value) return;
      const x = D.id, A = de(), re = {
        id: D.id,
        name: D.name.trim() || "画风试画",
        positivePrefix: D.positivePrefix,
        positiveSuffix: D.positiveSuffix,
        negativePrompt: D.negativePrompt
      }, P = new AbortController();
      N = P, ne.value = !0;
      try {
        const se = await Xb(re, {
          signal: P.signal
        });
        ((_ = L.value) == null ? void 0 : _.id) === x && A === V && !P.signal.aborted && (Se(se.path), t.success("试画完成，已设为封面"));
      } catch (se) {
        P.signal.aborted ? ((O = L.value) == null ? void 0 : O.id) === x && t.info("已取消试画") : ((le = L.value) == null ? void 0 : le.id) === x && A === V && t.error(`试画失败：${se instanceof Error ? se.message : String(se)}`);
      } finally {
        N === P && (N = null, ne.value = !1);
      }
    }
    async function y(D) {
      const x = D || z.stylePresets, A = JSON.stringify(x, null, 2), re = D ? `inkframe-style-preset-${D.id}.json` : "inkframe-style-presets.json";
      es(re, A) ? t.success(D ? `已导出「${D.name}」` : "已导出全部画风预设") : await ii(A) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function g(D) {
      if (ut(D))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const x = JSON.parse(D), A = Array.isArray(x) ? x : [x];
      if (A.length === 0) throw new Error("导入内容为空");
      const re = new Set(z.stylePresets.map((P) => P.id));
      return A.map((P) => {
        if (!P || typeof P != "object" || Array.isArray(P))
          throw new Error("画风格式无效");
        const _ = P;
        if (typeof _.name != "string" || typeof _.positivePrefix != "string" || typeof _.negativePrompt != "string")
          throw new Error("缺少必要字段");
        let O = typeof _.id == "string" && _.id.trim() ? _.id.trim() : lt("style");
        re.has(O) && (O = lt("style")), re.add(O);
        const le = typeof _.coverImage == "string" && $t(_.coverImage) ? _.coverImage : void 0;
        return {
          id: O,
          name: _.name.trim() || "导入画风",
          ...le ? { coverImage: le } : {},
          positivePrefix: _.positivePrefix,
          positiveSuffix: typeof _.positiveSuffix == "string" ? _.positiveSuffix : "",
          negativePrompt: _.negativePrompt
        };
      });
    }
    function j(D) {
      const x = (D ?? q.value).trim();
      if (!x) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const A = g(x);
        z.stylePresets.push(...A), Oe(t) && (t.success(`已导入 ${A.length} 套画风预设`), q.value = "", F.value = !1);
      } catch (A) {
        t.error(`导入失败：${A instanceof Error ? A.message : String(A)}`);
      }
    }
    async function oe(D) {
      var re;
      const x = D.target, A = (re = x.files) == null ? void 0 : re[0];
      if (x.value = "", !!A)
        try {
          j(await A.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return wn(() => {
      de(), te = 0, G.value = !1, ue();
    }), (D, x) => (w(), E("div", f_, [
      x[65] || (x[65] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "预设库")
        ])
      ], -1)),
      b(p(lu), {
        "model-value": i.value,
        tabs: a.value,
        orientation: "horizontal",
        "onUpdate:modelValue": x[0] || (x[0] = (A) => {
          i.value = A;
        })
      }, null, 8, ["model-value", "tabs"]),
      i.value === "llm" ? (w(), E("section", p_, [
        l("div", m_, [
          x[33] || (x[33] = l("h3", { class: "ink-section-title" }, "提示词预设", -1)),
          l("div", g_, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-llm-import",
              onClick: x[1] || (x[1] = (A) => f.value = !f.value)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                x[30] || (x[30] = l("span", null, "导入", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-llm-presets",
              onClick: x[2] || (x[2] = (A) => $())
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "download",
                  size: 13
                }),
                x[31] || (x[31] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-llm-preset",
              onClick: k
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                x[32] || (x[32] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ])
        ]),
        f.value ? (w(), E("div", h_, [
          l("div", k_, [
            x[35] || (x[35] = l("h4", { class: "ink-editor-title" }, "导入提示词预设", -1)),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: x[3] || (x[3] = (A) => {
                var re;
                return (re = u.value) == null ? void 0 : re.click();
              })
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                x[34] || (x[34] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "llmImportFileInput",
              ref: u,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: B
            }, null, 544)
          ]),
          b(p(nt), {
            modelValue: c.value,
            "onUpdate:modelValue": x[4] || (x[4] = (A) => c.value = A),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "我的预设", "targetHint": "nai", "systemRules": "...", "contextTemplate": "..."}'
          }, null, 8, ["modelValue"]),
          l("div", v_, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: x[5] || (x[5] = (A) => f.value = !1)
            }, {
              default: Q(() => [...x[36] || (x[36] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: x[6] || (x[6] = (A) => J())
            }, {
              default: Q(() => [...x[37] || (x[37] = [
                Ce("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0),
        p(z).llmPresets.length === 0 && !r.value ? (w(), Ie(p(Zt), {
          key: 1,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词预设"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: k
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                x[38] || (x[38] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(z).llmPresets.length > 0 ? (w(), E("div", b_, [
          (w(!0), E(we, null, ze(p(z).llmPresets, (A) => {
            var re;
            return w(), E("div", {
              key: A.id,
              class: pe(["ink-list-row", { "ink-list-row--editing": ((re = r.value) == null ? void 0 : re.id) === A.id }]),
              "data-ink-llm-preset-id": A.id
            }, [
              l("div", x_, [
                l("div", w_, [
                  l("span", __, H(A.name), 1),
                  l("span", S_, H(A.targetHint), 1),
                  A.builtin ? (w(), E("span", C_, "内置")) : Y("", !0)
                ]),
                A.note ? (w(), E("div", I_, [
                  l("span", null, H(A.note), 1)
                ])) : Y("", !0)
              ]),
              l("div", $_, [
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "copy-llm-preset",
                  onClick: (P) => S(A)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "copy",
                      size: 13
                    }),
                    x[39] || (x[39] = l("span", null, "复制", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  onClick: (P) => $(A)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "download",
                      size: 13
                    }),
                    x[40] || (x[40] = l("span", null, "导出", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm-preset",
                  onClick: (P) => T(A)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "edit",
                      size: 13
                    }),
                    x[41] || (x[41] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(p(ae), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm-preset",
                  onClick: (P) => R(A)
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    x[42] || (x[42] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, y_);
          }), 128))
        ])) : Y("", !0),
        r.value ? (w(), E("div", P_, [
          l("div", A_, [
            l("h4", E_, H(r.value.isNew ? "新建提示词预设" : "编辑提示词预设"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: x[7] || (x[7] = (A) => r.value = null)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", T_, [
            b(p($e), {
              modelValue: r.value.name,
              "onUpdate:modelValue": x[8] || (x[8] = (A) => r.value.name = A),
              label: "预设名称",
              placeholder: "例如：NAI V5 精修"
            }, null, 8, ["modelValue"]),
            b(p(qe), {
              "model-value": r.value.targetHint,
              options: o,
              label: "目标模型",
              "onUpdate:modelValue": x[9] || (x[9] = (A) => {
                r.value && (r.value.targetHint = A);
              })
            }, null, 8, ["model-value"])
          ]),
          b(p($e), {
            modelValue: r.value.note,
            "onUpdate:modelValue": x[10] || (x[10] = (A) => r.value.note = A),
            label: "备注（可选）",
            placeholder: "一句话说明适用场景",
            "data-ink-input": "llm-preset-note"
          }, null, 8, ["modelValue"]),
          b(p(nt), {
            modelValue: r.value.systemRules,
            "onUpdate:modelValue": x[11] || (x[11] = (A) => r.value.systemRules = A),
            label: "系统规则",
            rows: 4,
            placeholder: "描述画面语法、构图与光线要求..."
          }, null, 8, ["modelValue"]),
          b(p(nt), {
            modelValue: r.value.extraRules,
            "onUpdate:modelValue": x[12] || (x[12] = (A) => r.value.extraRules = A),
            label: "补充规则（可选）",
            rows: 3,
            placeholder: "额外约束或风格偏好，留空忽略..."
          }, null, 8, ["modelValue"]),
          b(p(nt), {
            modelValue: r.value.contextTemplate,
            "onUpdate:modelValue": x[13] || (x[13] = (A) => r.value.contextTemplate = A),
            label: "上下文模板",
            rows: 3,
            placeholder: "说明如何结合正文、前文与 @角色名 引用..."
          }, null, 8, ["modelValue"]),
          l("div", M_, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: x[14] || (x[14] = (A) => r.value = null)
            }, {
              default: Q(() => [...x[43] || (x[43] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm-preset",
              onClick: C
            }, {
              default: Q(() => [...x[44] || (x[44] = [
                Ce(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0),
        l("div", N_, [
          l("button", {
            type: "button",
            class: "ink-collapse-trigger",
            "aria-expanded": s.value ? "true" : "false",
            "data-ink-action": "toggle-protocol-preview",
            onClick: x[15] || (x[15] = (A) => s.value = !s.value)
          }, [
            x[45] || (x[45] = l("span", null, "输出协议预览（自动附加，只读）", -1)),
            b(p(Z), {
              name: "chevron-down",
              size: 15,
              class: pe(["ink-collapse-chevron", { "ink-collapse-chevron--open": s.value }])
            }, null, 8, ["class"])
          ], 8, O_),
          s.value ? (w(), E("div", z_, [
            l("div", R_, [
              l("div", L_, [
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value === "manual" }]),
                  "data-ink-protocol-mode": "manual",
                  onClick: x[16] || (x[16] = (A) => d.value = "manual")
                }, " 手动标注 ", 2),
                l("button", {
                  type: "button",
                  class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": d.value === "auto" }]),
                  "data-ink-protocol-mode": "auto",
                  onClick: x[17] || (x[17] = (A) => d.value = "auto")
                }, " 自动选句 ", 2)
              ])
            ]),
            l("pre", D_, H(m.value), 1)
          ])) : Y("", !0)
        ])
      ])) : (w(), E("section", U_, [
        l("div", V_, [
          x[49] || (x[49] = l("h3", { class: "ink-section-title" }, "画风预设", -1)),
          l("div", j_, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-style-import",
              onClick: x[18] || (x[18] = (A) => F.value = !F.value)
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                x[46] || (x[46] = l("span", null, "导入", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-style-presets",
              onClick: x[19] || (x[19] = (A) => y())
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "download",
                  size: 13
                }),
                x[47] || (x[47] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-style-preset",
              onClick: ce
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                x[48] || (x[48] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ])
        ]),
        F.value ? (w(), E("div", H_, [
          l("div", F_, [
            x[51] || (x[51] = l("h4", { class: "ink-editor-title" }, "导入画风预设", -1)),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: x[20] || (x[20] = (A) => {
                var re;
                return (re = ee.value) == null ? void 0 : re.click();
              })
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                x[50] || (x[50] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "styleImportFileInput",
              ref: ee,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: oe
            }, null, 544)
          ]),
          b(p(nt), {
            modelValue: q.value,
            "onUpdate:modelValue": x[21] || (x[21] = (A) => q.value = A),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "水彩插画", "positivePrefix": "...", "positiveSuffix": "", "negativePrompt": "..."}'
          }, null, 8, ["modelValue"]),
          l("div", B_, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: x[22] || (x[22] = (A) => F.value = !1)
            }, {
              default: Q(() => [...x[52] || (x[52] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: x[23] || (x[23] = (A) => j())
            }, {
              default: Q(() => [...x[53] || (x[53] = [
                Ce("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0),
        p(z).stylePresets.length === 0 && !L.value ? (w(), Ie(p(Zt), {
          key: 1,
          compact: "",
          icon: "palette",
          title: "暂无画风预设"
        }, {
          default: Q(() => [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              onClick: ce
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 14
                }),
                x[54] || (x[54] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(z).stylePresets.length > 0 ? (w(), E("div", J_, [
          (w(!0), E(we, null, ze(p(z).stylePresets, (A) => {
            var re;
            return w(), E("article", {
              key: A.id,
              class: pe(["ink-style-card", { "ink-style-card--editing": ((re = L.value) == null ? void 0 : re.id) === A.id }]),
              "data-ink-style-preset-id": A.id
            }, [
              l("div", {
                class: "ink-style-cover",
                role: "button",
                tabindex: "0",
                "aria-label": `编辑画风 ${A.name}`,
                onClick: (P) => X(A),
                onKeydown: [
                  Zn(tt((P) => X(A), ["prevent"]), ["enter"]),
                  Zn(tt((P) => X(A), ["prevent"]), ["space"])
                ]
              }, [
                ke(A.coverImage) ? (w(), E("img", {
                  key: 0,
                  class: "ink-style-cover-img",
                  src: A.coverImage,
                  alt: A.name,
                  loading: "lazy",
                  onError: (P) => ye(A.coverImage)
                }, null, 40, G_)) : (w(), E("div", q_, [
                  b(p(Z), {
                    name: "palette",
                    size: 24
                  }),
                  x[55] || (x[55] = l("span", null, "暂无预览", -1))
                ])),
                A.builtin ? (w(), E("span", Y_, "内置")) : Y("", !0)
              ], 40, K_),
              l("div", X_, [
                l("span", {
                  class: "ink-style-card-name",
                  title: A.name
                }, H(A.name), 9, Q_),
                l("div", Z_, [
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "编辑",
                    "aria-label": "编辑画风",
                    "data-ink-action": "edit-style-preset",
                    onClick: (P) => X(A)
                  }, {
                    default: Q(() => [
                      b(p(Z), {
                        name: "edit",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "复制",
                    "aria-label": "复制画风",
                    "data-ink-action": "copy-style-preset",
                    onClick: (P) => ie(A)
                  }, {
                    default: Q(() => [
                      b(p(Z), {
                        name: "copy",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "导出",
                    "aria-label": "导出画风",
                    "data-ink-action": "export-style-preset",
                    onClick: (P) => y(A)
                  }, {
                    default: Q(() => [
                      b(p(Z), {
                        name: "download",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(p(ae), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "删除",
                    "aria-label": "删除画风",
                    "data-ink-action": "delete-style-preset",
                    onClick: (P) => be(A)
                  }, {
                    default: Q(() => [
                      b(p(Z), {
                        name: "trash",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"])
                ])
              ])
            ], 10, W_);
          }), 128))
        ])) : Y("", !0),
        L.value ? (w(), E("div", eS, [
          l("div", tS, [
            l("h4", nS, H(L.value.isNew ? "新建画风预设" : "编辑画风预设"), 1),
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: ve
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          b(p($e), {
            modelValue: L.value.name,
            "onUpdate:modelValue": x[24] || (x[24] = (A) => L.value.name = A),
            label: "画风名称",
            placeholder: "例如：轻小说厚涂 / 暖调水彩"
          }, null, 8, ["modelValue"]),
          l("div", iS, [
            x[62] || (x[62] = l("span", { class: "ink-field-label" }, "封面预览", -1)),
            l("div", aS, [
              l("div", oS, [
                ke(L.value.coverImage) ? (w(), E("img", {
                  key: 0,
                  src: L.value.coverImage,
                  alt: L.value.name,
                  onError: x[25] || (x[25] = (A) => ye(L.value.coverImage))
                }, null, 40, rS)) : (w(), E("div", sS, [
                  b(p(Z), {
                    name: "palette",
                    size: 20
                  }),
                  x[56] || (x[56] = l("span", null, "暂无预览", -1))
                ]))
              ]),
              l("div", lS, [
                b(p(ae), {
                  variant: "secondary",
                  size: "sm",
                  loading: G.value,
                  "data-ink-action": "upload-style-cover",
                  onClick: x[26] || (x[26] = (A) => {
                    var re;
                    return (re = K.value) == null ? void 0 : re.click();
                  })
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "upload",
                      size: 13
                    }),
                    x[57] || (x[57] = l("span", null, "上传图片", -1))
                  ]),
                  _: 1
                }, 8, ["loading"]),
                l("input", {
                  ref_key: "coverUploadInput",
                  ref: K,
                  type: "file",
                  accept: "image/png,image/jpeg,image/webp",
                  class: "ink-sr-file-input",
                  "data-ink-input": "style-cover-file",
                  onChange: Pe
                }, null, 544),
                b(p(ae), {
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "pick-style-cover",
                  onClick: h
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "image",
                      size: 13
                    }),
                    x[58] || (x[58] = l("span", null, "从画廊选择", -1))
                  ]),
                  _: 1
                }),
                ne.value ? (w(), Ie(p(ae), {
                  key: 1,
                  variant: "danger",
                  size: "sm",
                  "data-ink-action": "cancel-style-preview",
                  onClick: ue
                }, {
                  default: Q(() => [...x[60] || (x[60] = [
                    l("span", {
                      class: "ink-spinner",
                      "aria-hidden": "true"
                    }, null, -1),
                    l("span", null, "取消试画", -1)
                  ])]),
                  _: 1
                })) : (w(), Ie(p(ae), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "preview-style-cover",
                  onClick: I
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "sparkles",
                      size: 13
                    }),
                    x[59] || (x[59] = l("span", null, "试画预览", -1))
                  ]),
                  _: 1
                })),
                L.value.coverImage ? (w(), Ie(p(ae), {
                  key: 2,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "remove-style-cover",
                  onClick: Ae
                }, {
                  default: Q(() => [
                    b(p(Z), {
                      name: "trash",
                      size: 13
                    }),
                    x[61] || (x[61] = l("span", null, "移除封面", -1))
                  ]),
                  _: 1
                })) : Y("", !0)
              ])
            ]),
            W.value ? (w(), E("div", dS, [
              p(Fn) ? (w(), E("div", cS, "加载画廊中…")) : p(Le).length === 0 ? (w(), E("div", uS, " 画廊暂无可用图片 ")) : (w(), E("div", fS, [
                (w(!0), E(we, null, ze(p(Le), (A) => (w(), E("button", {
                  key: A.id,
                  type: "button",
                  class: pe(["ink-history-picker-item", {
                    "ink-history-picker-item--selected": L.value.coverImage === A.path
                  }]),
                  "data-ink-picker-entry-id": A.id,
                  onClick: (re) => v(A.path)
                }, [
                  l("img", {
                    src: A.path,
                    alt: A.stylePresetName || "历史图",
                    loading: "lazy"
                  }, null, 8, mS)
                ], 10, pS))), 128))
              ]))
            ])) : Y("", !0)
          ]),
          b(p(nt), {
            modelValue: L.value.positivePrefix,
            "onUpdate:modelValue": x[27] || (x[27] = (A) => L.value.positivePrefix = A),
            label: "正面前置词",
            rows: 3,
            monospace: "",
            placeholder: "画师串、画质词..."
          }, null, 8, ["modelValue"]),
          b(p(nt), {
            modelValue: L.value.positiveSuffix,
            "onUpdate:modelValue": x[28] || (x[28] = (A) => L.value.positiveSuffix = A),
            label: "正面后置词（可选）",
            rows: 2,
            monospace: "",
            placeholder: "补充光影、质感词..."
          }, null, 8, ["modelValue"]),
          b(p(nt), {
            modelValue: L.value.negativePrompt,
            "onUpdate:modelValue": x[29] || (x[29] = (A) => L.value.negativePrompt = A),
            label: "负面词",
            rows: 4,
            monospace: "",
            placeholder: "需要排除的画面元素..."
          }, null, 8, ["modelValue"]),
          l("div", gS, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: ve
            }, {
              default: Q(() => [...x[63] || (x[63] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-style-preset",
              onClick: he
            }, {
              default: Q(() => [...x[64] || (x[64] = [
                Ce(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ]))
    ]));
  }
}), kS = {
  class: "ink-page",
  "data-ink-page": "profiles"
}, vS = { class: "ink-page-header" }, bS = { class: "ink-page-actions" }, yS = {
  key: 1,
  class: "ink-list"
}, xS = ["data-ink-profile-id"], wS = { class: "ink-list-main" }, _S = { class: "ink-list-title-line" }, SS = { class: "ink-list-title" }, CS = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, IS = { class: "ink-badge ink-badge--info" }, $S = {
  key: 1,
  class: "ink-badge ink-badge--warning"
}, PS = { class: "ink-list-meta" }, AS = {
  key: 0,
  class: "ink-list-mono"
}, ES = { class: "ink-list-mono" }, TS = { class: "ink-list-actions" }, MS = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "profile"
}, NS = { class: "ink-editor-head" }, OS = { class: "ink-editor-title" }, zS = { class: "ink-editor-grid ink-editor-grid--2" }, RS = { class: "ink-field" }, LS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "生图后端"
}, DS = { class: "ink-editor-grid ink-editor-grid--2" }, US = { class: "ink-editor-grid ink-editor-grid--2" }, VS = { class: "ink-editor-subblock" }, jS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "默认画幅"
}, HS = ["data-ink-size-btn", "onClick"], FS = { class: "ink-list-mono" }, BS = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, JS = {
  key: 0,
  class: "ink-editor-subblock",
  "data-ink-nai-panel": ""
}, WS = { class: "ink-editor-subtitle" }, KS = {
  key: 0,
  class: "ink-badge ink-badge--warning",
  "data-ink-medium-badge": ""
}, GS = {
  key: 0,
  class: "ink-callout ink-callout--warning",
  "data-ink-medium-lock-notice": ""
}, qS = { class: "ink-editor-grid ink-editor-grid--3" }, YS = { class: "ink-editor-grid ink-editor-grid--2" }, XS = {
  key: 1,
  class: "ink-editor-subblock",
  "data-ink-openai-panel": ""
}, QS = { class: "ink-section-head" }, ZS = { class: "ink-page-actions" }, eC = { class: "ink-field" }, tC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "OpenAI 生图接口协议"
}, nC = { class: "ink-inline-row" }, iC = { class: "ink-inline-grow" }, aC = { class: "ink-field" }, oC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "画幅传参方式"
}, rC = ["data-ink-openai-size-param", "onClick"], sC = { class: "ink-editor-grid ink-editor-grid--2" }, lC = {
  key: 2,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-openai-secret-warning": ""
}, dC = {
  key: 2,
  class: "ink-editor-subblock",
  "data-ink-comfy-panel": ""
}, cC = { class: "ink-section-head" }, uC = {
  class: "ink-placeholder-strip",
  "data-ink-placeholder-strip": ""
}, fC = ["data-ink-placeholder", "data-found"], pC = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-secret-warning": ""
}, mC = { class: "ink-editor-foot" }, gC = /* @__PURE__ */ We({
  __name: "ProfilesPage",
  setup(e) {
    const t = _n(), { confirm: n } = Ai(), i = {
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
    }, a = Ss.map((h) => ({
      value: h,
      label: i[h].label,
      subtitle: i[h].subtitle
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
      { value: "natural", label: "自然语言型", subtitle: "适合 Moss、OpenAI 兼容等自然语言生图模型" }
    ], d = [
      { value: "auto", label: "自动 / 不传（兼容 GPT-Image）" },
      { value: "b64_json", label: "Base64 (b64_json)" },
      { value: "url", label: "图片链接 (url)" }
    ], f = [
      { value: "size", label: "像素尺寸 (size)" },
      { value: "aspect_ratio", label: "纵横比 (aspect_ratio)" },
      { value: "none", label: "不发送 (none)" }
    ];
    function c(h) {
      return h === "nai" ? "NovelAI" : h === "openai" ? "OpenAI 兼容" : "ComfyUI";
    }
    const u = [
      {
        value: "portrait",
        label: "竖图",
        dimText: `${Gn.portrait.width}×${Gn.portrait.height}`
      },
      {
        value: "landscape",
        label: "横图",
        dimText: `${Gn.landscape.width}×${Gn.landscape.height}`
      },
      {
        value: "square",
        label: "方图",
        dimText: `${Gn.square.width}×${Gn.square.height}`
      },
      { value: "custom", label: "自定义", dimText: "手填宽高" }
    ], m = [
      { token: "%prompt%", desc: "主词" },
      { token: "%nl%", desc: "自然语言段" },
      { token: "%negative_prompt%", desc: "负面词" },
      { token: "%width%", desc: "宽度" },
      { token: "%height%", desc: "高度" },
      { token: "%seed%", desc: "随机种子" }
    ], k = /* @__PURE__ */ me(null), T = /* @__PURE__ */ me(null), S = /* @__PURE__ */ me([]), C = /* @__PURE__ */ me(!1);
    let R = 0, $ = null;
    function U() {
      R += 1, $ == null || $.abort(), $ = null, C.value = !1;
    }
    wn(() => {
      U();
    });
    const J = fe(
      () => S.value.map((h) => ({ value: h, label: h }))
    ), B = fe(
      () => {
        var h;
        return !!((h = k.value) != null && h.naiModel.startsWith("nai-diffusion-5-"));
      }
    ), L = fe(
      () => {
        var h;
        return ((h = k.value) == null ? void 0 : h.naiModel) === "nai-diffusion-5-full-medium";
      }
    ), F = fe(() => {
      var v;
      const h = (v = k.value) == null ? void 0 : v.backendType;
      return h ? z.imageConnections.filter((I) => I.type === h).map((I) => ({
        value: I.id,
        label: I.name,
        subtitle: I.endpoint
      })) : [];
    }), q = fe(
      () => z.llmPresets.map((h) => ({
        value: h.id,
        label: h.name,
        subtitle: `目标：${h.targetHint}`
      }))
    ), ee = fe(
      () => z.stylePresets.map((h) => ({
        value: h.id,
        label: h.name,
        thumbnail: h.coverImage
      }))
    ), K = fe(() => {
      var v;
      const h = ((v = k.value) == null ? void 0 : v.workflowJson) ?? "";
      return h.trim().length > 0 && ut(h);
    }), G = fe(() => {
      var v;
      const h = ((v = k.value) == null ? void 0 : v.openaiExtraBodyJson) ?? "";
      return h.trim().length > 0 && ut(h);
    }), W = fe(() => {
      var v;
      const h = ((v = k.value) == null ? void 0 : v.openaiExtraBodyJson) ?? "";
      if (!h.trim())
        return {
          status: "empty",
          message: '可选 JSON 对象，将合并到生图请求体（例如 {"style": "vivid"}）'
        };
      if (ut(h))
        return {
          status: "error",
          message: "附加请求参数包含疑似密钥字段，请移除后再保存"
        };
      try {
        return Ts(h), {
          status: "ok",
          message: "附加请求参数 JSON 格式有效"
        };
      } catch (I) {
        return {
          status: "error",
          message: I instanceof Error ? I.message : "附加请求参数必须为合法 JSON 对象"
        };
      }
    }), ne = fe(() => {
      const h = k.value;
      return h ? h.backendType === "comfyui" ? K.value || N.value.status === "error" : h.backendType === "openai" ? !h.openaiModel.trim() || G.value || W.value.status === "error" : !1 : !0;
    }), M = fe(() => {
      var I;
      const h = ((I = k.value) == null ? void 0 : I.workflowJson) ?? "", v = h.includes("%prompt%") || h.includes("%nl%");
      return m.map((y) => ({
        ...y,
        found: h.includes(y.token),
        requiredMissing: h.trim().length > 0 && !v && (y.token === "%prompt%" || y.token === "%nl%")
      }));
    }), N = fe(() => {
      var v;
      const h = ((v = k.value) == null ? void 0 : v.workflowJson) ?? "";
      if (!h.trim())
        return {
          status: "empty",
          message: "请粘贴或导入从 ComfyUI 导出的 API 格式 JSON（需含 %prompt% 或 %nl%）"
        };
      try {
        const I = Iu(
          h,
          { positive: "preview", nl: "preview", negative: "" },
          { width: 1024, height: 1024 },
          1
        );
        return {
          status: "ok",
          message: `已识别 ${Object.keys(I).length} 个有效工作流节点`
        };
      } catch (I) {
        return {
          status: "error",
          message: I instanceof Error ? I.message : "工作流 JSON 校验失败"
        };
      }
    });
    function V(h) {
      var v;
      return ((v = z.imageConnections.find((I) => I.id === h)) == null ? void 0 : v.name) ?? "未绑定连接";
    }
    function te(h) {
      if (h.defaultSize === "custom")
        return `自定义 ${h.defaultCustomWidth ?? 1024}×${h.defaultCustomHeight ?? 1024}`;
      const v = Gn[h.defaultSize];
      return `${h.defaultSize === "portrait" ? "竖图" : h.defaultSize === "landscape" ? "横图" : "方图"} ${v.width}×${v.height}`;
    }
    function de(h, v) {
      h.naiModel = v, v.startsWith("nai-diffusion-5-") && (h.naiNoiseSchedule = "karras"), v === "nai-diffusion-5-full-medium" && (h.naiSteps = "14", h.naiSampler = "k_euler_ancestral", h.naiCfgRescale = "0", h.naiNoiseSchedule = "karras");
    }
    function ke(h) {
      const v = k.value;
      if (!v || v.backendType === h) return;
      U(), v.backendType = h, S.value = [];
      const I = z.imageConnections.find((y) => y.type === h);
      v.connectionId = (I == null ? void 0 : I.id) ?? "", h === "nai" ? (v.promptMode = "tags", de(v, v.naiModel)) : h === "openai" && (v.promptMode = "natural", z.llmPresets.some((y) => y.id === "openai-natural") && (v.llmPresetId = "openai-natural"));
    }
    function ye(h) {
      const v = k.value;
      if (!v) return;
      const I = String(h);
      v.connectionId !== I && (U(), v.connectionId = I, S.value = []);
    }
    function Se() {
      U(), S.value = [], k.value = null;
    }
    function Ae(h) {
      const v = k.value;
      v && (h === "nano-banana" ? (v.openaiApiMode = "chat", v.openaiSizeParam = "aspect_ratio", v.openaiModel = "gemini-2.5-flash-image", v.openaiStream = !1) : h === "grok-imagine" ? (v.openaiApiMode = "images", v.openaiSizeParam = "aspect_ratio", v.openaiResponseFormat = "b64_json", v.openaiModel = "grok-imagine-image") : (v.openaiApiMode = "images", v.openaiSizeParam = "size", v.openaiResponseFormat = "auto", v.openaiModel = "gpt-image-1.5"));
    }
    async function ue() {
      var D, x;
      const h = k.value;
      if (!h) return;
      const v = z.imageConnections.find(
        (A) => A.type === "openai" && A.id === h.connectionId
      );
      if (!v) {
        t.warning("请先绑定一个 OpenAI 兼容生图连接");
        return;
      }
      let I = "";
      try {
        I = Bi(ra(v.id));
      } catch {
        I = "";
      }
      U();
      const y = R, g = h.id, j = h.connectionId, oe = new AbortController();
      $ = oe, C.value = !0;
      try {
        const A = await Fc(v, I, oe.signal);
        if (y !== R || ((D = k.value) == null ? void 0 : D.id) !== g || k.value.connectionId !== j)
          return;
        S.value = A, A.length > 0 && !k.value.openaiModel.trim() && (k.value.openaiModel = A[0]), t.success(`已拉取 ${A.length} 个可用模型`);
      } catch (A) {
        if (y !== R || ((x = k.value) == null ? void 0 : x.id) !== g || k.value.connectionId !== j)
          return;
        t.error(`拉取模型失败：${A instanceof Error ? A.message : String(A)}`);
      } finally {
        y === R && ($ = null, C.value = !1);
      }
    }
    function ve() {
      var v, I;
      U(), S.value = [];
      const h = z.imageConnections.find((y) => y.type === "nai");
      k.value = {
        id: lt("profile"),
        isNew: !0,
        name: `模型方案 ${z.profiles.length + 1}`,
        backendType: "nai",
        connectionId: (h == null ? void 0 : h.id) ?? "",
        promptMode: "tags",
        llmPresetId: ((v = z.llmPresets[0]) == null ? void 0 : v.id) ?? "",
        defaultStylePresetId: ((I = z.stylePresets[0]) == null ? void 0 : I.id) ?? "",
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
        workflowJson: "",
        openaiModel: "gpt-image-1.5",
        openaiApiMode: "images",
        openaiSizeParam: "size",
        openaiResponseFormat: "auto",
        openaiQuality: "",
        openaiStream: !1,
        openaiExtraBodyJson: ""
      };
    }
    function ce(h) {
      var g;
      U(), S.value = [];
      const v = h.naiParams, I = h.openaiParams, y = {
        id: h.id,
        isNew: !1,
        name: h.name,
        backendType: h.backendType,
        connectionId: h.connectionId,
        promptMode: h.promptMode,
        llmPresetId: h.llmPresetId,
        defaultStylePresetId: h.defaultStylePresetId,
        defaultSize: h.defaultSize,
        defaultCustomWidth: String(h.defaultCustomWidth ?? 1024),
        defaultCustomHeight: String(h.defaultCustomHeight ?? 1024),
        naiModel: (v == null ? void 0 : v.model) ?? "nai-diffusion-5-full",
        naiSteps: String((v == null ? void 0 : v.steps) ?? 23),
        naiScale: String((v == null ? void 0 : v.scale) ?? 5),
        naiCfgRescale: String((v == null ? void 0 : v.cfgRescale) ?? 0),
        naiSampler: (v == null ? void 0 : v.sampler) ?? "k_euler_ancestral",
        naiNoiseSchedule: (v == null ? void 0 : v.noiseSchedule) ?? "karras",
        naiUseCharCaptions: (v == null ? void 0 : v.useCharCaptions) ?? !0,
        naiSeed: v == null ? void 0 : v.seed,
        naiVarietyBoost: v == null ? void 0 : v.varietyBoost,
        workflowJson: ((g = h.comfyParams) == null ? void 0 : g.workflowJson) ?? "",
        openaiModel: (I == null ? void 0 : I.model) ?? "gpt-image-1.5",
        openaiApiMode: (I == null ? void 0 : I.apiMode) ?? "images",
        openaiSizeParam: (I == null ? void 0 : I.sizeParam) ?? "size",
        openaiResponseFormat: (I == null ? void 0 : I.responseFormat) ?? "auto",
        openaiQuality: (I == null ? void 0 : I.quality) ?? "",
        openaiStream: (I == null ? void 0 : I.stream) ?? !1,
        openaiExtraBodyJson: (I == null ? void 0 : I.extraBodyJson) ?? ""
      };
      de(y, y.naiModel), k.value = y;
    }
    function X() {
      const h = k.value;
      if (!h) return;
      if (h.backendType === "comfyui" && K.value) {
        t.error("工作流包含疑似密钥或敏感请求头，请移除后再保存");
        return;
      }
      if (h.backendType === "comfyui" && N.value.status === "error") {
        t.error(N.value.message || "工作流格式有误，请修正后再保存");
        return;
      }
      if (h.backendType === "openai") {
        if (!h.openaiModel.trim()) {
          t.error("请填写 OpenAI 兼容生图模型名称");
          return;
        }
        if (G.value) {
          t.error("附加请求参数包含疑似密钥字段，请移除后再保存");
          return;
        }
        if (W.value.status === "error") {
          t.error(W.value.message || "附加请求参数格式有误");
          return;
        }
      }
      const v = (re) => Math.max(64, Math.min(2048, Math.round(Number(re) || 1024))), I = (re, P, _, O, le = !1) => {
        const se = re.trim();
        if (!se) return P;
        const xe = Number(se);
        if (!Number.isFinite(xe)) return P;
        const _e = Math.max(_, Math.min(O, xe));
        return le ? Math.round(_e) : _e;
      }, y = h.naiModel === "nai-diffusion-5-full-medium", g = h.naiModel.startsWith("nai-diffusion-5-"), j = h.openaiQuality.trim(), oe = h.openaiExtraBodyJson.trim(), D = {
        id: h.id,
        name: h.name.trim() || "未命名方案",
        backendType: h.backendType,
        connectionId: h.connectionId,
        promptMode: h.promptMode,
        llmPresetId: h.llmPresetId,
        defaultStylePresetId: h.defaultStylePresetId,
        defaultSize: h.defaultSize,
        ...h.defaultSize === "custom" ? {
          defaultCustomWidth: v(h.defaultCustomWidth),
          defaultCustomHeight: v(h.defaultCustomHeight)
        } : {},
        ...h.backendType === "nai" ? {
          naiParams: {
            model: h.naiModel,
            steps: y ? 14 : I(h.naiSteps, 23, 1, 50, !0),
            scale: I(h.naiScale, 5, 0, 100),
            cfgRescale: y ? 0 : I(h.naiCfgRescale, 0, 0, 1),
            sampler: y ? "k_euler_ancestral" : h.naiSampler,
            noiseSchedule: g ? "karras" : h.naiNoiseSchedule,
            useCharCaptions: h.naiUseCharCaptions,
            ...h.naiVarietyBoost !== void 0 ? { varietyBoost: h.naiVarietyBoost } : {},
            ...h.naiSeed !== void 0 ? { seed: h.naiSeed } : {}
          }
        } : h.backendType === "openai" ? {
          openaiParams: {
            model: h.openaiModel.trim(),
            apiMode: h.openaiApiMode,
            sizeParam: h.openaiSizeParam,
            ...h.openaiApiMode === "images" ? { responseFormat: h.openaiResponseFormat } : {},
            ...j ? { quality: j } : {},
            ...h.openaiApiMode === "chat" ? { stream: h.openaiStream } : {},
            ...oe ? { extraBodyJson: oe } : {}
          }
        } : {
          comfyParams: {
            workflowJson: h.workflowJson
          }
        }
      }, x = z.profiles.findIndex((re) => re.id === D.id), A = x >= 0 ? JSON.parse(JSON.stringify(z.profiles[x])) : null;
      if (x >= 0 ? z.profiles.splice(x, 1, D) : z.profiles.push(D), z.activeProfileId || (z.activeProfileId = D.id), !Oe(t)) {
        if (A && x >= 0)
          z.profiles.splice(x, 1, A);
        else if (x === -1) {
          const re = z.profiles.findIndex((P) => P.id === D.id);
          re >= 0 && z.profiles.splice(re, 1);
        }
        return;
      }
      t.success(`已保存模型方案「${D.name}」`), Se();
    }
    function ie(h) {
      z.activeProfileId = h.id, Oe(t) && t.success(`已将「${h.name}」设为当前默认方案`);
    }
    async function he(h) {
      var y, g;
      if (!await n({
        title: "删除模型方案",
        message: `确定删除方案「${h.name}」吗？已有插图记录不会受影响。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const I = z.profiles.findIndex((j) => j.id === h.id);
      I >= 0 && z.profiles.splice(I, 1), z.activeProfileId === h.id && (z.activeProfileId = ((y = z.profiles[0]) == null ? void 0 : y.id) ?? ""), ((g = k.value) == null ? void 0 : g.id) === h.id && Se(), Oe(t) && t.success(`已删除模型方案「${h.name}」`);
    }
    function be() {
      var h;
      (h = T.value) == null || h.click();
    }
    async function Pe(h) {
      var y;
      const v = h.target, I = (y = v.files) == null ? void 0 : y[0];
      if (v.value = "", !(!I || !k.value))
        try {
          const g = await I.text();
          k.value.workflowJson = g, ut(g) ? t.warning("已导入工作流，但检测到疑似密钥字段，请清理后再保存") : t.success(`已导入工作流文件「${I.name}」`);
        } catch {
          t.error("读取工作流文件失败");
        }
    }
    return (h, v) => (w(), E("div", kS, [
      l("header", vS, [
        v[29] || (v[29] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "模型方案")
        ], -1)),
        l("div", bS, [
          b(p(ae), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-profile",
            onClick: ve
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              v[28] || (v[28] = l("span", null, "新建方案", -1))
            ]),
            _: 1
          })
        ])
      ]),
      p(z).profiles.length === 0 && !k.value ? (w(), Ie(p(Zt), {
        key: 0,
        icon: "layers",
        title: "暂无模型方案"
      }, {
        default: Q(() => [
          b(p(ae), {
            variant: "primary",
            size: "sm",
            onClick: ve
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 14
              }),
              v[30] || (v[30] = l("span", null, "新建第一个方案", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      })) : p(z).profiles.length > 0 ? (w(), E("div", yS, [
        (w(!0), E(we, null, ze(p(z).profiles, (I) => {
          var y, g;
          return w(), E("div", {
            key: I.id,
            class: pe(["ink-list-row", { "ink-list-row--editing": ((y = k.value) == null ? void 0 : y.id) === I.id }]),
            "data-ink-profile-id": I.id
          }, [
            l("div", wS, [
              l("div", _S, [
                l("span", SS, H(I.name), 1),
                p(z).activeProfileId === I.id ? (w(), E("span", CS, " 当前默认 ")) : Y("", !0),
                l("span", IS, H(c(I.backendType)), 1),
                I.backendType === "nai" && ((g = I.naiParams) == null ? void 0 : g.model) === "nai-diffusion-5-full-medium" ? (w(), E("span", $S, " 性能版锁定参数 ")) : Y("", !0)
              ]),
              l("div", PS, [
                l("span", null, "连接：" + H(V(I.connectionId)), 1),
                I.backendType === "nai" && I.naiParams ? (w(), E("span", AS, H(I.naiParams.model), 1)) : I.backendType === "openai" && I.openaiParams ? (w(), E(we, { key: 1 }, [
                  l("span", ES, H(I.openaiParams.model), 1),
                  l("span", null, H(I.openaiParams.apiMode === "chat" ? "Chat 生图" : "Images API"), 1)
                ], 64)) : Y("", !0),
                l("span", null, "格式：" + H(I.promptMode), 1),
                l("span", null, "画幅：" + H(te(I)), 1)
              ])
            ]),
            l("div", TS, [
              p(z).activeProfileId !== I.id ? (w(), Ie(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "set-default-profile",
                onClick: (j) => ie(I)
              }, {
                default: Q(() => [...v[31] || (v[31] = [
                  Ce(" 设为默认 ", -1)
                ])]),
                _: 1
              }, 8, ["onClick"])) : Y("", !0),
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-profile",
                onClick: (j) => ce(I)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "edit",
                    size: 13
                  }),
                  v[32] || (v[32] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-profile",
                onClick: (j) => he(I)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  v[33] || (v[33] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, xS);
        }), 128))
      ])) : Y("", !0),
      k.value ? (w(), E("div", MS, [
        l("div", NS, [
          l("h4", OS, H(k.value.isNew ? "新建模型方案" : "编辑模型方案"), 1),
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: Se
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", zS, [
          b(p($e), {
            modelValue: k.value.name,
            "onUpdate:modelValue": v[0] || (v[0] = (I) => k.value.name = I),
            label: "方案名称",
            placeholder: "例如：NAI V5 / ComfyUI Anima",
            "data-ink-input": "profile-name"
          }, null, 8, ["modelValue"]),
          l("div", RS, [
            v[34] || (v[34] = l("span", { class: "ink-field-label" }, "生图后端", -1)),
            l("div", LS, [
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.backendType === "nai" }]),
                "data-ink-backend-btn": "nai",
                onClick: v[1] || (v[1] = (I) => ke("nai"))
              }, " NovelAI (V4.5/V5) ", 2),
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.backendType === "comfyui" }]),
                "data-ink-backend-btn": "comfyui",
                onClick: v[2] || (v[2] = (I) => ke("comfyui"))
              }, " ComfyUI 工作流 ", 2),
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.backendType === "openai" }]),
                "data-ink-backend-btn": "openai",
                onClick: v[3] || (v[3] = (I) => ke("openai"))
              }, " OpenAI 兼容 ", 2)
            ])
          ])
        ]),
        l("div", DS, [
          b(p(qe), {
            "model-value": k.value.connectionId,
            options: F.value,
            label: "绑定生图连接",
            placeholder: "选择连接...",
            "empty-text": "请先在 API 连接库中添加对应后端连接",
            "data-ink-select": "profile-connection",
            "onUpdate:modelValue": ye
          }, null, 8, ["model-value", "options"]),
          b(p(qe), {
            "model-value": k.value.promptMode,
            options: s,
            label: "提示词与角色展开格式",
            "onUpdate:modelValue": v[4] || (v[4] = (I) => {
              k.value && (k.value.promptMode = I);
            })
          }, null, 8, ["model-value"])
        ]),
        l("div", US, [
          b(p(qe), {
            "model-value": k.value.llmPresetId,
            options: q.value,
            label: "配套提示词 LLM 预设",
            placeholder: "选择 LLM 预设...",
            "onUpdate:modelValue": v[5] || (v[5] = (I) => {
              k.value && (k.value.llmPresetId = String(I));
            })
          }, null, 8, ["model-value", "options"]),
          b(p(qe), {
            "model-value": k.value.defaultStylePresetId,
            options: ee.value,
            label: "默认画风 / 正负面预设",
            placeholder: "选择画风预设...",
            "onUpdate:modelValue": v[6] || (v[6] = (I) => {
              k.value && (k.value.defaultStylePresetId = String(I));
            })
          }, null, 8, ["model-value", "options"])
        ]),
        l("div", VS, [
          v[35] || (v[35] = l("h5", { class: "ink-editor-subtitle" }, "默认画幅", -1)),
          l("div", jS, [
            (w(), E(we, null, ze(u, (I) => l("button", {
              key: I.value,
              type: "button",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.defaultSize === I.value }]),
              "data-ink-size-btn": I.value,
              onClick: (y) => k.value.defaultSize = I.value
            }, [
              l("span", null, H(I.label), 1),
              l("span", FS, H(I.dimText), 1)
            ], 10, HS)), 64))
          ]),
          k.value.defaultSize === "custom" ? (w(), E("div", BS, [
            b(p($e), {
              modelValue: k.value.defaultCustomWidth,
              "onUpdate:modelValue": v[7] || (v[7] = (I) => k.value.defaultCustomWidth = I),
              type: "number",
              label: "自定义宽度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: k.value.defaultCustomHeight,
              "onUpdate:modelValue": v[8] || (v[8] = (I) => k.value.defaultCustomHeight = I),
              type: "number",
              label: "自定义高度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"])
          ])) : Y("", !0)
        ]),
        k.value.backendType === "nai" ? (w(), E("div", JS, [
          l("h5", WS, [
            v[36] || (v[36] = l("span", null, "NovelAI 参数", -1)),
            L.value ? (w(), E("span", KS, " 性能版锁定参数 ")) : Y("", !0)
          ]),
          b(p(qe), {
            "model-value": k.value.naiModel,
            options: p(a),
            label: "模型",
            "data-ink-select": "nai-model",
            "onUpdate:modelValue": v[9] || (v[9] = (I) => {
              k.value && de(k.value, I);
            })
          }, null, 8, ["model-value", "options"]),
          L.value ? (w(), E("div", GS, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            v[37] || (v[37] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "性能版已锁定 14 步、Euler Ancestral、Karras 与官方 Heavy UC。")
            ], -1))
          ])) : Y("", !0),
          l("div", qS, [
            b(p($e), {
              modelValue: k.value.naiSteps,
              "onUpdate:modelValue": v[10] || (v[10] = (I) => k.value.naiSteps = I),
              type: "number",
              label: "采样步数 (Steps)",
              min: 1,
              max: 50,
              disabled: L.value,
              hint: L.value ? "性能版锁定 14 步" : "建议 23 ~ 28",
              "data-ink-input": "nai-steps"
            }, null, 8, ["modelValue", "disabled", "hint"]),
            b(p($e), {
              modelValue: k.value.naiScale,
              "onUpdate:modelValue": v[11] || (v[11] = (I) => k.value.naiScale = I),
              type: "number",
              label: "提示词引导 (Scale)",
              min: 0,
              max: 100,
              step: "0.5",
              hint: "推荐 4.5 ~ 6",
              "data-ink-input": "nai-scale"
            }, null, 8, ["modelValue"]),
            b(p($e), {
              modelValue: k.value.naiCfgRescale,
              "onUpdate:modelValue": v[12] || (v[12] = (I) => k.value.naiCfgRescale = I),
              type: "number",
              label: "CFG Rescale",
              min: 0,
              max: 1,
              step: "0.05",
              disabled: L.value,
              hint: L.value ? "性能版锁定 0" : "0 ~ 1",
              "data-ink-input": "nai-cfg-rescale"
            }, null, 8, ["modelValue", "disabled", "hint"])
          ]),
          l("div", YS, [
            b(p(qe), {
              "model-value": k.value.naiSampler,
              options: o,
              label: "采样器 (Sampler)",
              disabled: L.value,
              hint: L.value ? "性能版锁定 k_euler_ancestral" : void 0,
              "data-ink-select": "nai-sampler",
              "onUpdate:modelValue": v[13] || (v[13] = (I) => {
                k.value && (k.value.naiSampler = I);
              })
            }, null, 8, ["model-value", "disabled", "hint"]),
            b(p(qe), {
              "model-value": k.value.naiNoiseSchedule,
              options: r,
              label: "噪声调度 (Noise Schedule)",
              disabled: B.value,
              hint: B.value ? "V5 模型固定使用 karras 防止 400 报错" : "V4.5 可选",
              "data-ink-select": "nai-schedule",
              "onUpdate:modelValue": v[14] || (v[14] = (I) => {
                k.value && (k.value.naiNoiseSchedule = I);
              })
            }, null, 8, ["model-value", "disabled", "hint"])
          ]),
          b(p(an), {
            modelValue: k.value.naiUseCharCaptions,
            "onUpdate:modelValue": v[15] || (v[15] = (I) => k.value.naiUseCharCaptions = I),
            label: "多角色分栏",
            description: "按角色独立定位构图"
          }, null, 8, ["modelValue"])
        ])) : k.value.backendType === "openai" ? (w(), E("div", XS, [
          l("div", QS, [
            v[41] || (v[41] = l("h5", { class: "ink-editor-subtitle" }, "OpenAI 兼容生图参数", -1)),
            l("div", ZS, [
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-openai-preset": "nano-banana",
                onClick: v[16] || (v[16] = (I) => Ae("nano-banana"))
              }, {
                default: Q(() => [...v[38] || (v[38] = [
                  Ce(" Nano Banana (Chat) ", -1)
                ])]),
                _: 1
              }),
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-openai-preset": "grok-imagine",
                onClick: v[17] || (v[17] = (I) => Ae("grok-imagine"))
              }, {
                default: Q(() => [...v[39] || (v[39] = [
                  Ce(" Grok Imagine (Images) ", -1)
                ])]),
                _: 1
              }),
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-openai-preset": "gpt-image",
                onClick: v[18] || (v[18] = (I) => Ae("gpt-image"))
              }, {
                default: Q(() => [...v[40] || (v[40] = [
                  Ce(" GPT-Image (Images) ", -1)
                ])]),
                _: 1
              })
            ])
          ]),
          l("div", eC, [
            v[42] || (v[42] = l("span", { class: "ink-field-label" }, "接口协议", -1)),
            l("div", tC, [
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.openaiApiMode === "images" }]),
                "data-ink-openai-api-mode": "images",
                onClick: v[19] || (v[19] = (I) => k.value.openaiApiMode = "images")
              }, " Images API (/images/generations) ", 2),
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.openaiApiMode === "chat" }]),
                "data-ink-openai-api-mode": "chat",
                onClick: v[20] || (v[20] = (I) => k.value.openaiApiMode = "chat")
              }, " Chat 生图 (/chat/completions) ", 2)
            ])
          ]),
          l("div", nC, [
            l("div", iC, [
              b(p($e), {
                modelValue: k.value.openaiModel,
                "onUpdate:modelValue": v[21] || (v[21] = (I) => k.value.openaiModel = I),
                label: "模型名称",
                placeholder: "例如：gemini-2.5-flash-image / grok-imagine-image / gpt-image-1.5",
                "data-ink-input": "openai-profile-model"
              }, null, 8, ["modelValue"])
            ]),
            b(p(ae), {
              variant: "secondary",
              size: "md",
              loading: C.value,
              "data-ink-action": "fetch-openai-profile-models",
              onClick: ue
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 14
                }),
                v[43] || (v[43] = l("span", null, "拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          J.value.length > 0 ? (w(), Ie(p(qe), {
            key: 0,
            "model-value": k.value.openaiModel,
            options: J.value,
            label: "从已拉取列表快速选择模型",
            placeholder: "选择一个模型...",
            "data-ink-select": "openai-fetched-models",
            "onUpdate:modelValue": v[22] || (v[22] = (I) => {
              k.value && (k.value.openaiModel = String(I));
            })
          }, null, 8, ["model-value", "options"])) : Y("", !0),
          l("div", aC, [
            v[44] || (v[44] = l("span", { class: "ink-field-label" }, "画幅传参方式", -1)),
            l("div", oC, [
              (w(), E(we, null, ze(f, (I) => l("button", {
                key: I.value,
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": k.value.openaiSizeParam === I.value }]),
                "data-ink-openai-size-param": I.value,
                onClick: (y) => k.value.openaiSizeParam = I.value
              }, H(I.label), 11, rC)), 64))
            ])
          ]),
          l("div", sC, [
            k.value.openaiApiMode === "images" ? (w(), Ie(p(qe), {
              key: 0,
              "model-value": k.value.openaiResponseFormat,
              options: d,
              label: "响应格式",
              "data-ink-select": "openai-response-format",
              "onUpdate:modelValue": v[23] || (v[23] = (I) => {
                k.value && (k.value.openaiResponseFormat = I);
              })
            }, null, 8, ["model-value"])) : Y("", !0),
            b(p($e), {
              modelValue: k.value.openaiQuality,
              "onUpdate:modelValue": v[24] || (v[24] = (I) => k.value.openaiQuality = I),
              label: "画质 / 分辨率（可选）",
              placeholder: "例如：high / hd / 2K，留空不传",
              "data-ink-input": "openai-quality"
            }, null, 8, ["modelValue"])
          ]),
          k.value.openaiApiMode === "chat" ? (w(), Ie(p(an), {
            key: 1,
            modelValue: k.value.openaiStream,
            "onUpdate:modelValue": v[25] || (v[25] = (I) => k.value.openaiStream = I),
            label: "流式接收 (stream)",
            description: "部分 Chat 生图中转站需要开启流式以防网关超时",
            "data-ink-switch": "openai-stream"
          }, null, 8, ["modelValue"])) : Y("", !0),
          G.value ? (w(), E("div", lC, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            v[45] || (v[45] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。")
            ], -1))
          ])) : Y("", !0),
          b(p(nt), {
            modelValue: k.value.openaiExtraBodyJson,
            "onUpdate:modelValue": v[26] || (v[26] = (I) => k.value.openaiExtraBodyJson = I),
            label: "附加请求参数 JSON（可选）",
            placeholder: '{"style": "vivid"}',
            monospace: "",
            rows: 4,
            error: W.value.status === "error" ? W.value.message : void 0,
            hint: W.value.status !== "error" ? W.value.message : void 0,
            "data-ink-input": "openai-extra-body"
          }, null, 8, ["modelValue", "error", "hint"])
        ])) : (w(), E("div", dC, [
          l("div", cC, [
            v[47] || (v[47] = l("h5", { class: "ink-editor-subtitle" }, "ComfyUI API 工作流", -1)),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "import-workflow-json",
              onClick: be
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 14
                }),
                v[46] || (v[46] = l("span", null, "导入 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "workflowFileInput",
              ref: T,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: Pe
            }, null, 544)
          ]),
          l("div", uC, [
            (w(!0), E(we, null, ze(M.value, (I) => (w(), E("span", {
              key: I.token,
              class: pe(["ink-placeholder-chip", {
                "ink-placeholder-chip--found": I.found,
                "ink-placeholder-chip--required-missing": I.requiredMissing
              }]),
              "data-ink-placeholder": I.token,
              "data-found": I.found ? "true" : "false"
            }, [
              b(p(Z), {
                name: I.found ? "check" : "info",
                size: 11
              }, null, 8, ["name"]),
              l("span", null, H(I.token), 1),
              l("span", null, "· " + H(I.desc), 1)
            ], 10, fC))), 128))
          ]),
          K.value ? (w(), E("div", pC, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            v[48] || (v[48] = l("div", { class: "ink-callout-body" }, [
              l("span", null, "检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。")
            ], -1))
          ])) : Y("", !0),
          b(p(nt), {
            modelValue: k.value.workflowJson,
            "onUpdate:modelValue": v[27] || (v[27] = (I) => k.value.workflowJson = I),
            label: "API 格式工作流内容",
            placeholder: '{"3": {"class_type": "KSampler", "inputs": {"seed": "%seed%"}}}',
            monospace: "",
            rows: 10,
            error: N.value.status === "error" ? N.value.message : void 0,
            hint: N.value.status !== "error" ? N.value.message : void 0,
            "data-ink-input": "comfy-workflow"
          }, null, 8, ["modelValue", "error", "hint"])
        ])),
        l("div", mC, [
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            onClick: Se
          }, {
            default: Q(() => [...v[49] || (v[49] = [
              Ce("取消", -1)
            ])]),
            _: 1
          }),
          b(p(ae), {
            variant: "primary",
            size: "sm",
            disabled: ne.value,
            "data-ink-action": "save-profile",
            onClick: X
          }, {
            default: Q(() => [...v[50] || (v[50] = [
              Ce(" 保存方案 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"])
        ])
      ])) : Y("", !0)
    ]));
  }
}), hC = {
  class: "ink-page",
  "data-ink-page": "settings"
}, kC = { class: "ink-section ink-section--flush" }, vC = { class: "ink-editor-grid ink-editor-grid--2" }, bC = { class: "ink-section" }, yC = { class: "ink-setting-row" }, xC = { class: "ink-setting-row" }, wC = { class: "ink-range-wrap" }, _C = ["value"], SC = { class: "ink-range-value" }, CC = { class: "ink-setting-row" }, IC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动选句"
}, $C = ["data-ink-auto-select-override", "onClick"], PC = { class: "ink-setting-row" }, AC = { class: "ink-setting-row" }, EC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动生图"
}, TC = ["data-ink-auto-generate-override", "onClick"], MC = { class: "ink-section" }, NC = { class: "ink-setting-row" }, OC = { class: "ink-range-wrap" }, zC = ["value"], RC = { class: "ink-range-value" }, LC = { class: "ink-setting-row" }, DC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "画廊缓存上限"
}, UC = ["data-ink-history-limit", "onClick"], VC = { class: "ink-section" }, jC = { class: "ink-setting-row" }, HC = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "界面主题"
}, FC = ["data-ink-theme-btn", "onClick"], BC = { class: "ink-setting-row" }, JC = { class: "ink-section" }, WC = { class: "ink-page-actions" }, KC = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-settings-panel": ""
}, GC = { class: "ink-editor-head" }, qC = { class: "ink-editor-foot" }, YC = /* @__PURE__ */ We({
  __name: "SettingsPage",
  setup(e) {
    const t = _n(), n = /* @__PURE__ */ me(!1), i = /* @__PURE__ */ me(""), a = /* @__PURE__ */ me(null), o = fe(
      () => z.llmConnections.map((K) => ({
        value: K.id,
        label: K.name,
        subtitle: K.mode === "st_main" ? "跟随酒馆主 API" : K.model || K.baseUrl
      }))
    ), r = fe(
      () => z.profiles.map((K) => ({
        value: K.id,
        label: K.name,
        subtitle: K.backendType === "nai" ? "NovelAI" : K.backendType === "openai" ? "OpenAI 兼容" : "ComfyUI"
      }))
    ), s = [
      { value: "inherit", label: "跟随全局" },
      { value: "on", label: "强制开启" },
      { value: "off", label: "强制关闭" }
    ], d = [
      { value: "auto", label: "跟随酒馆" },
      { value: "dark", label: "暗墨" },
      { value: "light", label: "暖纸" }
    ], f = [200, 500, 1e3, 2e3];
    function c(K) {
      return K === !0 ? "on" : K === !1 ? "off" : "inherit";
    }
    function u(K) {
      z.activeLlmConnectionId = String(K), Oe(t);
    }
    function m(K) {
      z.activeProfileId = String(K), Oe(t);
    }
    function k(K) {
      z.autoSelectOnAssistantMessage = K, Oe(t);
    }
    function T(K) {
      const G = Math.max(1, Math.min(5, Number(K.target.value) || 2));
      z.autoSelectMaxSentences = G, Oe(t);
    }
    async function S(K) {
      K === "inherit" ? delete De.autoSelectOverride : De.autoSelectOverride = K === "on", await Na(t);
    }
    function C(K) {
      z.autoGenerateAfterPrompt = K, Oe(t);
    }
    async function R(K) {
      K === "inherit" ? delete De.autoGenerateOverride : De.autoGenerateOverride = K === "on", await Na(t);
    }
    function $(K) {
      const G = Math.max(0, Math.min(5, Number(K.target.value) || 0));
      z.contextPreviousMessages = G, Oe(t);
    }
    async function U(K) {
      const G = z.imageHistoryLimit;
      if (z.imageHistoryLimit = K, !Oe(t)) {
        z.imageHistoryLimit = G;
        return;
      }
      try {
        await Cb(z.imageHistoryLimit);
      } catch (W) {
        t.error(W instanceof Error ? W.message : "更新画廊缓存失败");
      }
    }
    function J(K) {
      z.theme = K, $o(K), Oe(t);
    }
    function B(K) {
      z.showFloatingBall = K, Oe(t);
    }
    async function L() {
      try {
        const K = Dl();
        es("inkframe-settings.json", K) ? t.success("已导出配置（不含密钥）") : await ii(K) ? t.success("已复制配置 JSON（不含密钥）") : t.error("导出失败");
      } catch (K) {
        t.error(`导出失败：${K instanceof Error ? K.message : String(K)}`);
      }
    }
    async function F() {
      try {
        const K = Dl();
        await ii(K) ? t.success("已复制配置 JSON（不含密钥）") : t.error("复制失败");
      } catch (K) {
        t.error(`导出失败：${K instanceof Error ? K.message : String(K)}`);
      }
    }
    function q(K) {
      const G = K.trim();
      if (!G) {
        t.warning("请先粘贴或选择配置 JSON");
        return;
      }
      try {
        const ne = Ye() ?? { extensionSettings: {} };
        Rg(G, ne), $o(z.theme), t.success("已导入配置"), i.value = "", n.value = !1;
      } catch (W) {
        t.error(`导入配置失败：${W instanceof Error ? W.message : String(W)}`);
      }
    }
    async function ee(K) {
      var ne;
      const G = K.target, W = (ne = G.files) == null ? void 0 : ne[0];
      if (G.value = "", !!W)
        try {
          q(await W.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return (K, G) => (w(), E("div", hC, [
      G[22] || (G[22] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "通用设置")
        ])
      ], -1)),
      l("section", kC, [
        G[5] || (G[5] = l("h3", { class: "ink-section-title" }, "默认配置", -1)),
        l("div", vC, [
          b(p(qe), {
            "model-value": p(z).activeLlmConnectionId,
            options: o.value,
            label: "提示词 LLM",
            placeholder: "选择渠道...",
            "data-ink-select": "default-llm",
            "onUpdate:modelValue": u
          }, null, 8, ["model-value", "options"]),
          b(p(qe), {
            "model-value": p(z).activeProfileId,
            options: r.value,
            label: "模型方案",
            placeholder: "选择方案...",
            "data-ink-select": "default-profile",
            "onUpdate:modelValue": m
          }, null, 8, ["model-value", "options"])
        ])
      ]),
      l("section", bC, [
        G[9] || (G[9] = l("h3", { class: "ink-section-title" }, "自动化", -1)),
        l("div", yC, [
          b(p(an), {
            "model-value": p(z).autoSelectOnAssistantMessage,
            label: "回复后自动选句写词",
            "data-ink-switch": "auto-select-global",
            "onUpdate:modelValue": k
          }, null, 8, ["model-value"])
        ]),
        l("div", xC, [
          G[6] || (G[6] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "单楼选句上限")
          ], -1)),
          l("div", wC, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "1",
              max: "5",
              step: "1",
              value: p(z).autoSelectMaxSentences,
              "aria-label": "单楼选句上限",
              "data-ink-range": "auto-select-max",
              onInput: T
            }, null, 40, _C),
            l("span", SC, H(p(z).autoSelectMaxSentences) + " 句", 1)
          ])
        ]),
        l("div", CC, [
          G[7] || (G[7] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "当前聊天 · 自动选句")
          ], -1)),
          l("div", IC, [
            (w(), E(we, null, ze(s, (W) => l("button", {
              key: W.value,
              type: "button",
              class: pe(["ink-segmented-btn", {
                "ink-segmented-btn--active": c(p(De).autoSelectOverride) === W.value
              }]),
              "data-ink-auto-select-override": W.value,
              onClick: (ne) => S(W.value)
            }, H(W.label), 11, $C)), 64))
          ])
        ]),
        l("div", PC, [
          b(p(an), {
            "model-value": p(z).autoGenerateAfterPrompt,
            label: "写词后自动生图",
            description: "关闭时停留在草稿态",
            "data-ink-switch": "auto-generate-global",
            "onUpdate:modelValue": C
          }, null, 8, ["model-value"])
        ]),
        l("div", AC, [
          G[8] || (G[8] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "当前聊天 · 自动生图")
          ], -1)),
          l("div", EC, [
            (w(), E(we, null, ze(s, (W) => l("button", {
              key: W.value,
              type: "button",
              class: pe(["ink-segmented-btn", {
                "ink-segmented-btn--active": c(p(De).autoGenerateOverride) === W.value
              }]),
              "data-ink-auto-generate-override": W.value,
              onClick: (ne) => R(W.value)
            }, H(W.label), 11, TC)), 64))
          ])
        ])
      ]),
      l("section", MC, [
        l("div", NC, [
          G[10] || (G[10] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "前文上下文楼数"),
            l("span", { class: "ink-setting-desc" }, "0 为仅看本楼")
          ], -1)),
          l("div", OC, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "0",
              max: "5",
              step: "1",
              value: p(z).contextPreviousMessages,
              "aria-label": "前文上下文楼数",
              "data-ink-range": "context-messages",
              onInput: $
            }, null, 40, zC),
            l("span", RC, H(p(z).contextPreviousMessages) + " 楼", 1)
          ])
        ]),
        l("div", LC, [
          G[11] || (G[11] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "画廊缓存上限"),
            l("span", { class: "ink-setting-desc" }, "超出时优先淘汰未收藏")
          ], -1)),
          l("div", DC, [
            (w(), E(we, null, ze(f, (W) => l("button", {
              key: W,
              type: "button",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": p(z).imageHistoryLimit === W }]),
              "data-ink-history-limit": W,
              onClick: (ne) => U(W)
            }, H(W) + " 张 ", 11, UC)), 64))
          ])
        ])
      ]),
      l("section", VC, [
        G[13] || (G[13] = l("h3", { class: "ink-section-title" }, "外观", -1)),
        l("div", jC, [
          G[12] || (G[12] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "界面主题")
          ], -1)),
          l("div", HC, [
            (w(), E(we, null, ze(d, (W) => l("button", {
              key: W.value,
              type: "button",
              class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": p(z).theme === W.value }]),
              "data-ink-theme-btn": W.value,
              onClick: (ne) => J(W.value)
            }, H(W.label), 11, FC)), 64))
          ])
        ]),
        l("div", BC, [
          b(p(an), {
            "model-value": p(z).showFloatingBall,
            label: "显示悬浮球",
            "data-ink-switch": "floating-ball",
            "onUpdate:modelValue": B
          }, null, 8, ["model-value"])
        ])
      ]),
      l("section", JC, [
        G[21] || (G[21] = l("div", { class: "ink-section-head" }, [
          l("h3", { class: "ink-section-title" }, "配置备份"),
          l("span", { class: "ink-field-hint" }, "不含本机密钥")
        ], -1)),
        l("div", WC, [
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "export-settings",
            onClick: L
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "download",
                size: 14
              }),
              G[14] || (G[14] = l("span", null, "导出 JSON", -1))
            ]),
            _: 1
          }),
          b(p(ae), {
            variant: "ghost",
            size: "sm",
            "data-ink-action": "copy-settings-json",
            onClick: F
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "copy",
                size: 14
              }),
              G[15] || (G[15] = l("span", null, "复制 JSON", -1))
            ]),
            _: 1
          }),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "toggle-import-settings",
            onClick: G[0] || (G[0] = (W) => n.value = !n.value)
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "upload",
                size: 14
              }),
              G[16] || (G[16] = l("span", null, "导入 JSON", -1))
            ]),
            _: 1
          })
        ]),
        n.value ? (w(), E("div", KC, [
          l("div", GC, [
            G[18] || (G[18] = l("h4", { class: "ink-editor-title" }, "导入配置", -1)),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              onClick: G[1] || (G[1] = (W) => {
                var ne;
                return (ne = a.value) == null ? void 0 : ne.click();
              })
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                G[17] || (G[17] = l("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "importFileInput",
              ref: a,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: ee
            }, null, 544)
          ]),
          b(p(nt), {
            modelValue: i.value,
            "onUpdate:modelValue": G[2] || (G[2] = (W) => i.value = W),
            label: "粘贴配置 JSON",
            monospace: "",
            rows: 6,
            placeholder: '{"version": 1, ...}',
            "data-ink-input": "import-settings-json"
          }, null, 8, ["modelValue"]),
          l("div", qC, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              onClick: G[3] || (G[3] = (W) => n.value = !1)
            }, {
              default: Q(() => [...G[19] || (G[19] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "confirm-import-settings",
              onClick: G[4] || (G[4] = (W) => q(i.value))
            }, {
              default: Q(() => [...G[20] || (G[20] = [
                Ce(" 确认导入 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Y("", !0)
      ])
    ]));
  }
}), XC = {
  class: "ink-page",
  "data-ink-page": "cleaning"
}, QC = {
  class: "ink-section ink-section--flush",
  "data-ink-section": "cleaning-switches"
}, ZC = { class: "ink-setting-row" }, eI = { class: "ink-setting-row" }, tI = {
  class: "ink-section",
  "data-ink-section": "chronoweave-sync"
}, nI = { class: "ink-section-head" }, iI = { class: "ink-section-heading" }, aI = { class: "ink-section-title" }, oI = { class: "ink-page-actions" }, rI = {
  class: "ink-section",
  "data-ink-section": "cleaning-presets"
}, sI = { class: "ink-section-head" }, lI = { class: "ink-section-title" }, dI = { class: "ink-cleaning-preset-grid" }, cI = ["data-ink-clean-preset-id"], uI = { class: "ink-cleaning-preset-info" }, fI = { class: "ink-list-title-line" }, pI = { class: "ink-list-title" }, mI = { class: "ink-list-meta" }, gI = { class: "ink-list-actions" }, hI = { class: "ink-inline-row ink-cleaning-save-preset" }, kI = { class: "ink-inline-grow" }, vI = {
  class: "ink-section",
  "data-ink-section": "cleaning-rules"
}, bI = { class: "ink-section-head" }, yI = { class: "ink-section-title" }, xI = { class: "ink-badge ink-badge--muted" }, wI = {
  key: 1,
  class: "ink-list",
  "data-ink-clean-rule-list": ""
}, _I = ["data-ink-clean-rule-id"], SI = { class: "ink-cleaning-rule-left" }, CI = { class: "ink-list-main" }, II = { class: "ink-list-title-line" }, $I = { class: "ink-list-title" }, PI = { class: "ink-list-meta" }, AI = { class: "ink-list-mono" }, EI = { class: "ink-list-actions" }, TI = {
  class: "ink-section",
  "data-ink-section": "cleaning-add-rule"
}, MI = {
  class: "ink-editor",
  "data-ink-editor": "clean-rule"
}, NI = { class: "ink-editor-head" }, OI = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "规则匹配模式"
}, zI = { class: "ink-editor-grid ink-editor-grid--2" }, RI = { class: "ink-editor-grid ink-editor-grid--2" }, LI = {
  key: 2,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-rule-error": ""
}, DI = { class: "ink-callout-body" }, UI = { class: "ink-editor-foot" }, VI = {
  class: "ink-section",
  "data-ink-section": "cleaning-sandbox"
}, jI = { class: "ink-section-head" }, HI = { class: "ink-section-title" }, FI = {
  key: 0,
  class: "ink-cleaning-floor-picker"
}, BI = {
  key: 0,
  class: "ink-callout ink-callout--warning",
  role: "alert",
  "data-ink-sandbox-warnings": ""
}, JI = { class: "ink-callout-body" }, WI = { class: "ink-cleaning-sandbox-grid" }, KI = {
  class: "ink-cleaning-sandbox-pane",
  "data-ink-sandbox-cleaned": ""
}, GI = { class: "ink-cleaning-pane-head" }, qI = { class: "ink-badge ink-badge--muted ink-badge--mono" }, YI = { class: "ink-code-block" }, XI = {
  class: "ink-cleaning-sandbox-pane",
  "data-ink-sandbox-removed": ""
}, QI = { class: "ink-cleaning-pane-head" }, ZI = { class: "ink-badge ink-badge--muted ink-badge--mono" }, e$ = {
  key: 0,
  class: "ink-cleaning-empty-hits"
}, t$ = {
  key: 1,
  class: "ink-cleaning-hit-list"
}, n$ = { class: "ink-list-title-line" }, i$ = { class: "ink-cleaning-hit-rule" }, a$ = { class: "ink-list-mono ink-cleaning-hit-excerpt" }, o$ = /* @__PURE__ */ We({
  __name: "TextCleaningPage",
  setup(e) {
    const t = _n(), n = [
      "<think>先构思雨夜书店的镜头构图、暖黄灯光与角色站位。</think>",
      "<content>雨点敲打着书店橱窗，她推开木门，风铃轻响了一声。</content>",
      "<UpdateVariable>mood = calm; location = bookstore</UpdateVariable>",
      "<ooc>（本段保持温暖治愈基调，不改动人物设定）</ooc>"
    ].join(`
`), i = [
      { value: "drop_block", label: "整块排除", subtitle: "连同标签与内部文本一并剥离" },
      { value: "unwrap_keep", label: "去壳保留", subtitle: "仅剥离外层标签，保留内部正文" }
    ];
    function a(ce) {
      const X = z.textCleaning.enabled;
      z.textCleaning.enabled = ce, Oe(t) || (z.textCleaning.enabled = X);
    }
    function o(ce) {
      const X = z.textCleaning.stripInvisibleChars;
      z.textCleaning.stripInvisibleChars = ce, Oe(t) || (z.textCleaning.stripInvisibleChars = X);
    }
    const r = /* @__PURE__ */ me(ad()), s = /* @__PURE__ */ me(!1), d = fe(() => r.value.mode === "bridge" ? "已连接 ChronoWeave（实时）" : r.value.mode === "settings" ? "已检测到 ChronoWeave 配置" : "未检测到 ChronoWeave"), f = fe(() => r.value.mode === "bridge" ? "ink-badge--success" : r.value.mode === "settings" ? "ink-badge--info" : "ink-badge--muted");
    function c() {
      r.value = ad();
    }
    function u() {
      try {
        const ce = r1();
        c(), t.success(`已从 ChronoWeave 拉取 ${ce.count} 条清洗规则`);
      } catch (ce) {
        c(), t.error(ce instanceof Error ? ce.message : "从 ChronoWeave 拉取失败");
      }
    }
    async function m() {
      if (!s.value) {
        s.value = !0;
        try {
          const ce = await l1();
          c(), t.success(`已推送 ${ce.count} 条清洗规则到 ChronoWeave`);
        } catch (ce) {
          c(), t.error(ce instanceof Error ? ce.message : "推送到 ChronoWeave 失败");
        } finally {
          s.value = !1;
        }
      }
    }
    const k = /* @__PURE__ */ me(""), T = fe(() => [
      ...wg,
      ...z.textCleaning.presets
    ]);
    function S(ce) {
      const X = z.textCleaning.rules.map((be) => ({ ...be })), ie = z.textCleaning.stripInvisibleChars, he = _g(ce);
      if (z.textCleaning.rules = he.rules, z.textCleaning.stripInvisibleChars = he.stripInvisibleChars, !Oe(t)) {
        z.textCleaning.rules = X, z.textCleaning.stripInvisibleChars = ie;
        return;
      }
      t.success(`已应用预设「${ce.name}」（${he.rules.length} 条规则）`);
    }
    function C() {
      const ce = k.value.trim();
      if (!ce) {
        t.warning("请先输入自定义预设名称");
        return;
      }
      if (ut(ce)) {
        t.error("预设名称包含疑似密钥文本，请修改后再保存");
        return;
      }
      const X = [...z.textCleaning.rules].sort((he, be) => he.order - be.order).map((he, be) => ({ ...he, order: (be + 1) * 10 })), ie = {
        id: lt("clean-preset"),
        name: ce,
        builtin: !1,
        stripInvisibleChars: z.textCleaning.stripInvisibleChars,
        rules: X
      };
      if (z.textCleaning.presets.push(ie), !Oe(t)) {
        const he = z.textCleaning.presets.findIndex((be) => be.id === ie.id);
        he >= 0 && z.textCleaning.presets.splice(he, 1);
        return;
      }
      k.value = "", t.success(`已保存自定义预设「${ie.name}」`);
    }
    function R(ce) {
      if (ce.builtin) return;
      const X = z.textCleaning.presets.findIndex((he) => he.id === ce.id);
      if (X < 0) return;
      const [ie] = z.textCleaning.presets.splice(X, 1);
      if (!Oe(t)) {
        ie && z.textCleaning.presets.splice(X, 0, ie);
        return;
      }
      t.success(`已删除预设「${ce.name}」`);
    }
    const $ = fe(
      () => [...z.textCleaning.rules].sort((ce, X) => ce.order - X.order)
    );
    function U(ce) {
      const X = z.textCleaning.rules.map((ie) => ({ ...ie }));
      return z.textCleaning.rules = ce.map((ie, he) => ({
        ...ie,
        order: (he + 1) * 10
      })), Oe(t) ? !0 : (z.textCleaning.rules = X, !1);
    }
    function J(ce, X) {
      const ie = $.value.map(
        (he) => he.id === ce ? { ...he, enabled: X } : { ...he }
      );
      U(ie);
    }
    function B(ce, X) {
      const ie = $.value.map((Pe) => ({ ...Pe })), he = ce + X;
      if (ce < 0 || he < 0 || he >= ie.length) return;
      const be = ie[ce];
      ie[ce] = ie[he], ie[he] = be, U(ie);
    }
    function L(ce) {
      if (ce.builtin) return;
      const X = $.value.filter((ie) => ie.id !== ce.id).map((ie) => ({ ...ie }));
      U(X) && t.success(`已删除规则「${ce.name}」`);
    }
    function F(ce) {
      if (ce.mode === "tag_name") {
        const ie = ce.tagName ?? "";
        return `<${ie}>…</${ie}>`;
      }
      const X = `/${ce.pattern ?? ""}/${ce.flags ?? "gis"}`;
      return ce.replaceWith !== void 0 ? `${X} → ${JSON.stringify(ce.replaceWith)}` : X;
    }
    const q = /* @__PURE__ */ me("tag_name"), ee = /* @__PURE__ */ me(""), K = /* @__PURE__ */ me("drop_block"), G = /* @__PURE__ */ me(""), W = /* @__PURE__ */ me(""), ne = /* @__PURE__ */ me("gis"), M = /* @__PURE__ */ me(""), N = /* @__PURE__ */ me("");
    function V(ce) {
      return ce.trim().replace(/^<\s*\/?\s*/, "").replace(/\s*\/?\s*>$/, "").replace(/^\/+/, "").trim();
    }
    function te() {
      N.value = "";
      const ce = ee.value.trim();
      if (q.value === "tag_name") {
        const Pe = V(G.value);
        if (!Pe) {
          N.value = "请输入标签名（例如 ooc、statusbar）";
          return;
        }
        if (!Ms(Pe)) {
          N.value = "标签名不得包含空白或尖括号、斜杠、引号、等号";
          return;
        }
        if (ut(ce) || ut(Pe)) {
          N.value = "规则内容包含疑似密钥文本，请修改后再添加";
          return;
        }
        const h = {
          id: lt("clean-rule"),
          name: ce || `${K.value === "unwrap_keep" ? "保留" : "移除"} <${Pe}>`,
          enabled: !0,
          builtin: !1,
          mode: "tag_name",
          tagName: Pe,
          action: K.value,
          order: ($.value.length + 1) * 10
        };
        U([...$.value, h]) && (ee.value = "", G.value = "", t.success(`已添加规则「${h.name}」`));
        return;
      }
      const X = W.value, ie = ne.value.trim() || "gis", he = M.value;
      if (!X.trim()) {
        N.value = "请输入正则表达式源码";
        return;
      }
      if (ut(ce) || ut(X) || ut(ie) || ut(he)) {
        N.value = "规则内容包含疑似密钥文本，请修改后再添加";
        return;
      }
      try {
        new RegExp(X, ie);
      } catch (Pe) {
        N.value = `正则表达式或 Flags 无效：${Pe instanceof Error ? Pe.message : String(Pe)}`;
        return;
      }
      if (!Bc(X)) {
        N.value = "该正则存在回溯风险或超出安全限制，无法保存";
        return;
      }
      const be = {
        id: lt("clean-rule"),
        name: ce || `自定义正则 /${X.slice(0, 24)}/`,
        enabled: !0,
        builtin: !1,
        mode: "custom_regex",
        pattern: X,
        flags: ie,
        action: K.value,
        ...he !== "" ? { replaceWith: he } : {},
        order: ($.value.length + 1) * 10
      };
      U([...$.value, be]) && (ee.value = "", W.value = "", ne.value = "gis", M.value = "", t.success(`已添加规则「${be.name}」`));
    }
    const de = /* @__PURE__ */ me(n), ke = /* @__PURE__ */ me(""), ye = fe(() => {
      var ce;
      return ((ce = Ye()) == null ? void 0 : ce.chat) ?? [];
    }), Se = fe(() => {
      var he;
      const ce = ye.value;
      if (!ce.length) return [];
      const X = [], ie = Math.max(0, ce.length - 30);
      for (let be = ce.length - 1; be >= ie; be -= 1) {
        const Pe = ce[be];
        if (!Pe || typeof Pe.mes != "string" || !Pe.mes.trim()) continue;
        const h = ((he = Pe.name) == null ? void 0 : he.trim()) || (Pe.is_user ? "用户" : "AI"), v = Pe.mes.replace(/\s+/g, " ").trim().slice(0, 42);
        X.push({
          value: String(be),
          label: `#${be} · ${h}`,
          subtitle: v
        });
      }
      return X;
    });
    function Ae(ce) {
      const X = String(ce);
      ke.value = X;
      const ie = Number(X), he = ye.value[ie];
      he && typeof he.mes == "string" && (de.value = he.mes);
    }
    const ue = fe(() => Wc(de.value, z.textCleaning));
    function ve(ce) {
      const X = ce.replace(/\s+/g, " ").trim();
      return X.length > 140 ? `${X.slice(0, 140)}…` : X;
    }
    return (ce, X) => (w(), E("div", XC, [
      X[29] || (X[29] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "标签清洗"),
          l("p", { class: "ink-page-desc" }, " 发送给提示词 LLM 前在副本中剥离思维链、状态栏与 OOC 标签，绝不改动原聊天正文 ")
        ])
      ], -1)),
      l("section", QC, [
        l("div", ZC, [
          b(p(an), {
            "model-value": p(z).textCleaning.enabled,
            label: "启用正文清洗",
            description: "关闭后将直接发送原始聊天正文给提示词 LLM",
            "data-ink-switch": "cleaning-enabled",
            "onUpdate:modelValue": a
          }, null, 8, ["model-value"])
        ]),
        l("div", eI, [
          b(p(an), {
            "model-value": p(z).textCleaning.stripInvisibleChars,
            label: "剥离不可见零宽字符",
            description: "移除零宽空格、双向控制符与盲文空白等隐藏字符",
            "data-ink-switch": "cleaning-strip-invisible",
            "onUpdate:modelValue": o
          }, null, 8, ["model-value"])
        ])
      ]),
      l("section", tI, [
        l("div", nI, [
          l("div", iI, [
            l("h3", aI, [
              b(p(Z), {
                name: "refresh",
                size: 15
              }),
              X[10] || (X[10] = l("span", null, "ChronoWeave 规则同步", -1)),
              l("span", {
                class: pe(["ink-badge", f.value]),
                "data-ink-cw-status": ""
              }, H(d.value), 3)
            ]),
            X[11] || (X[11] = l("p", { class: "ink-section-desc" }, " 同步当前清洗规则与不可见字符设置，推送时自动保留 ChronoWeave 的 MVU/状态栏分流通道 ", -1))
          ]),
          l("div", oI, [
            b(p(ae), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "refresh-cw-peer",
              onClick: c
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "refresh",
                  size: 13
                }),
                X[12] || (X[12] = l("span", null, "刷新", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "pull-cw",
              onClick: u
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "download",
                  size: 13
                }),
                X[13] || (X[13] = l("span", null, "从 ChronoWeave 拉取", -1))
              ]),
              _: 1
            }),
            b(p(ae), {
              variant: "secondary",
              size: "sm",
              loading: s.value,
              disabled: s.value,
              "data-ink-action": "push-cw",
              onClick: m
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "upload",
                  size: 13
                }),
                X[14] || (X[14] = l("span", null, "推送到 ChronoWeave", -1))
              ]),
              _: 1
            }, 8, ["loading", "disabled"])
          ])
        ])
      ]),
      l("section", rI, [
        l("div", sI, [
          l("h3", lI, [
            b(p(Z), {
              name: "layers",
              size: 15
            }),
            X[15] || (X[15] = l("span", null, "快速布置预设", -1))
          ])
        ]),
        l("div", dI, [
          (w(!0), E(we, null, ze(T.value, (ie) => (w(), E("div", {
            key: ie.id,
            class: "ink-cleaning-preset-card",
            "data-ink-clean-preset-id": ie.id
          }, [
            l("div", uI, [
              l("div", fI, [
                l("span", pI, H(ie.name), 1),
                l("span", {
                  class: pe(["ink-badge", ie.builtin ? "ink-badge--muted" : "ink-badge--accent"])
                }, H(ie.builtin ? "内置" : "自定义"), 3)
              ]),
              l("div", mI, [
                l("span", null, H(ie.rules.length) + " 条规则", 1),
                l("span", null, H(ie.stripInvisibleChars ? "去零宽字符" : "保留零宽字符"), 1)
              ])
            ]),
            l("div", gI, [
              b(p(ae), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "apply-clean-preset",
                onClick: (he) => S(ie)
              }, {
                default: Q(() => [...X[16] || (X[16] = [
                  Ce(" 一键应用 ", -1)
                ])]),
                _: 1
              }, 8, ["onClick"]),
              ie.builtin ? Y("", !0) : (w(), Ie(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-clean-preset",
                onClick: (he) => R(ie)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  X[17] || (X[17] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"]))
            ])
          ], 8, cI))), 128))
        ]),
        l("div", hI, [
          l("div", kI, [
            b(p($e), {
              modelValue: k.value,
              "onUpdate:modelValue": X[0] || (X[0] = (ie) => k.value = ie),
              size: "sm",
              placeholder: "将当前规则另存为预设，输入预设名称...",
              "data-ink-input": "clean-preset-name",
              onEnter: C
            }, null, 8, ["modelValue"])
          ]),
          b(p(ae), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "save-clean-preset",
            onClick: C
          }, {
            default: Q(() => [
              b(p(Z), {
                name: "plus",
                size: 13
              }),
              X[18] || (X[18] = l("span", null, "保存为预设", -1))
            ]),
            _: 1
          })
        ])
      ]),
      l("section", vI, [
        l("div", bI, [
          l("h3", yI, [
            b(p(Z), {
              name: "sliders",
              size: 15
            }),
            X[19] || (X[19] = l("span", null, "清洗规则列表", -1)),
            l("span", xI, H($.value.length) + " 条", 1)
          ])
        ]),
        $.value.length === 0 ? (w(), Ie(p(Zt), {
          key: 0,
          compact: "",
          icon: "sliders",
          title: "暂无清洗规则",
          description: "可以从上方快速布置一套内置预设，或在下方添加自定义规则。"
        })) : (w(), E("div", wI, [
          (w(!0), E(we, null, ze($.value, (ie, he) => (w(), E("div", {
            key: ie.id,
            class: "ink-list-row",
            "data-ink-clean-rule-id": ie.id
          }, [
            l("div", SI, [
              b(p(an), {
                "model-value": ie.enabled,
                "data-ink-action": "toggle-clean-rule",
                "onUpdate:modelValue": (be) => J(ie.id, be)
              }, null, 8, ["model-value", "onUpdate:modelValue"]),
              l("div", CI, [
                l("div", II, [
                  l("span", $I, H(ie.name), 1),
                  l("span", {
                    class: pe(["ink-badge", ie.builtin ? "ink-badge--muted" : "ink-badge--accent"])
                  }, H(ie.builtin ? "内置" : "自定义"), 3),
                  l("span", {
                    class: pe(["ink-badge", ie.action === "drop_block" ? "ink-badge--warning" : "ink-badge--info"])
                  }, H(ie.action === "drop_block" ? "整块排除" : "去壳保留"), 3)
                ]),
                l("div", PI, [
                  l("span", AI, H(F(ie)), 1)
                ])
              ])
            ]),
            l("div", EI, [
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                disabled: he === 0,
                "aria-label": "上移优先级",
                "data-ink-action": "move-rule-up",
                onClick: (be) => B(he, -1)
              }, {
                default: Q(() => [...X[20] || (X[20] = [
                  Ce(" 上移 ", -1)
                ])]),
                _: 1
              }, 8, ["disabled", "onClick"]),
              b(p(ae), {
                variant: "ghost",
                size: "sm",
                disabled: he === $.value.length - 1,
                "aria-label": "下移优先级",
                "data-ink-action": "move-rule-down",
                onClick: (be) => B(he, 1)
              }, {
                default: Q(() => [...X[21] || (X[21] = [
                  Ce(" 下移 ", -1)
                ])]),
                _: 1
              }, 8, ["disabled", "onClick"]),
              ie.builtin ? Y("", !0) : (w(), Ie(p(ae), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-clean-rule",
                onClick: (be) => L(ie)
              }, {
                default: Q(() => [
                  b(p(Z), {
                    name: "trash",
                    size: 13
                  }),
                  X[22] || (X[22] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"]))
            ])
          ], 8, _I))), 128))
        ]))
      ]),
      l("section", TI, [
        l("div", MI, [
          l("div", NI, [
            X[23] || (X[23] = l("h4", { class: "ink-editor-title" }, "添加自定义规则", -1)),
            l("div", OI, [
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": q.value === "tag_name" }]),
                "data-ink-rule-mode": "tag_name",
                onClick: X[1] || (X[1] = (ie) => {
                  q.value = "tag_name", N.value = "";
                })
              }, " 按标签名 ", 2),
              l("button", {
                type: "button",
                class: pe(["ink-segmented-btn", { "ink-segmented-btn--active": q.value === "custom_regex" }]),
                "data-ink-rule-mode": "custom_regex",
                onClick: X[2] || (X[2] = (ie) => {
                  q.value = "custom_regex", N.value = "";
                })
              }, " 按自定义正则 ", 2)
            ])
          ]),
          l("div", zI, [
            b(p($e), {
              modelValue: ee.value,
              "onUpdate:modelValue": X[3] || (X[3] = (ie) => ee.value = ie),
              label: "规则名称（可选）",
              placeholder: "留空时自动按标签或正则生成名称",
              "data-ink-input": "clean-rule-name"
            }, null, 8, ["modelValue"]),
            b(p(qe), {
              "model-value": K.value,
              options: i,
              label: "处理动作",
              "data-ink-select": "clean-rule-action",
              "onUpdate:modelValue": X[4] || (X[4] = (ie) => {
                K.value = ie;
              })
            }, null, 8, ["model-value"])
          ]),
          q.value === "tag_name" ? (w(), Ie(p($e), {
            key: 0,
            modelValue: G.value,
            "onUpdate:modelValue": X[5] || (X[5] = (ie) => G.value = ie),
            label: "标签名",
            placeholder: "例如：ooc 或 <statusbar>（自动去除尖括号与斜杠）",
            hint: "匹配同名成对或自闭合 HTML/XML 标签，自动忽略大小写",
            "data-ink-input": "clean-rule-tag",
            onEnter: te
          }, null, 8, ["modelValue"])) : (w(), E(we, { key: 1 }, [
            l("div", RI, [
              b(p($e), {
                modelValue: W.value,
                "onUpdate:modelValue": X[6] || (X[6] = (ie) => W.value = ie),
                label: "正则表达式",
                placeholder: "例如：\\\\[OOC:[^\\\\]]*\\\\]",
                "data-ink-input": "clean-rule-pattern"
              }, null, 8, ["modelValue"]),
              b(p($e), {
                modelValue: ne.value,
                "onUpdate:modelValue": X[7] || (X[7] = (ie) => ne.value = ie),
                label: "Flags",
                placeholder: "gis",
                hint: "默认 gis（全局、忽略大小写、点号匹配换行）",
                "data-ink-input": "clean-rule-flags"
              }, null, 8, ["modelValue"])
            ]),
            b(p($e), {
              modelValue: M.value,
              "onUpdate:modelValue": X[8] || (X[8] = (ie) => M.value = ie),
              label: "替换文本（可选）",
              placeholder: "留空则按处理动作自动剥离或保留捕获组 $1",
              "data-ink-input": "clean-rule-replace"
            }, null, 8, ["modelValue"])
          ], 64)),
          N.value ? (w(), E("div", LI, [
            b(p(Z), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            l("div", DI, [
              l("span", null, H(N.value), 1)
            ])
          ])) : Y("", !0),
          l("div", UI, [
            b(p(ae), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-clean-rule",
              onClick: te
            }, {
              default: Q(() => [
                b(p(Z), {
                  name: "plus",
                  size: 13
                }),
                X[24] || (X[24] = l("span", null, "添加规则", -1))
              ]),
              _: 1
            })
          ])
        ])
      ]),
      l("section", VI, [
        l("div", jI, [
          l("h3", HI, [
            b(p(Z), {
              name: "terminal",
              size: 15
            }),
            X[25] || (X[25] = l("span", null, "实时清洗预览沙盒", -1))
          ]),
          Se.value.length > 0 ? (w(), E("div", FI, [
            b(p(qe), {
              "model-value": ke.value,
              options: Se.value,
              size: "sm",
              placeholder: "载入当前聊天楼层原文…",
              "data-ink-select": "sandbox-chat-floor",
              "onUpdate:modelValue": Ae
            }, null, 8, ["model-value", "options"])
          ])) : Y("", !0)
        ]),
        b(p(nt), {
          modelValue: de.value,
          "onUpdate:modelValue": X[9] || (X[9] = (ie) => de.value = ie),
          label: "测试原文",
          rows: 5,
          monospace: "",
          "data-ink-input": "sandbox-raw"
        }, null, 8, ["modelValue"]),
        ue.value.warnings.length > 0 ? (w(), E("div", BI, [
          b(p(Z), {
            name: "alert",
            size: 15,
            class: "ink-callout-icon"
          }),
          l("div", JI, [
            X[26] || (X[26] = l("span", { class: "ink-callout-title" }, "清洗规则警告", -1)),
            (w(!0), E(we, null, ze(ue.value.warnings, (ie, he) => (w(), E("span", { key: he }, H(ie), 1))), 128))
          ])
        ])) : Y("", !0),
        l("div", WI, [
          l("div", KI, [
            l("div", GI, [
              X[27] || (X[27] = l("span", { class: "ink-detail-label" }, "送入 LLM 的清洗后正文", -1)),
              l("span", qI, H(ue.value.cleanedText.length) + " 字 ", 1)
            ]),
            l("pre", YI, H(ue.value.cleanedText || "（清洗后为空）"), 1)
          ]),
          l("div", XI, [
            l("div", QI, [
              X[28] || (X[28] = l("span", { class: "ink-detail-label" }, "命中的移除 / 去壳片段", -1)),
              l("span", ZI, H(ue.value.removedSegments.length) + " 处 ", 1)
            ]),
            ue.value.removedSegments.length === 0 ? (w(), E("div", e$, " 当前规则未命中任何片段 ")) : (w(), E("div", t$, [
              (w(!0), E(we, null, ze(ue.value.removedSegments, (ie, he) => (w(), E("div", {
                key: `${ie.ruleId}-${he}`,
                class: "ink-cleaning-hit-item",
                "data-ink-sandbox-hit": ""
              }, [
                l("div", n$, [
                  l("span", i$, H(ie.ruleName), 1),
                  l("span", {
                    class: pe(["ink-badge", ie.action === "drop_block" ? "ink-badge--warning" : "ink-badge--info"])
                  }, H(ie.action === "drop_block" ? "整块排除" : "去壳保留"), 3)
                ]),
                l("div", a$, H(ve(ie.raw)), 1)
              ]))), 128))
            ]))
          ])
        ])
      ])
    ]));
  }
}), r$ = {
  class: "ink-app-root",
  "data-ink-app-root": ""
}, s$ = { class: "ink-app-settings-modal" }, l$ = { class: "ink-settings-brand" }, d$ = {
  class: "ink-settings-brand-mark",
  "aria-hidden": "true"
}, c$ = { class: "ink-settings-shell" }, u$ = {
  class: "ink-settings-nav",
  "aria-label": "设置中心导航"
}, f$ = { class: "ink-settings-nav-summary" }, p$ = { class: "ink-settings-nav-meta" }, m$ = ["title"], g$ = { class: "ink-settings-nav-meta" }, h$ = ["title"], k$ = {
  class: "ink-settings-content",
  "data-ink-settings-content": ""
}, v$ = {
  key: 0,
  class: "ink-app-ann-bar-dock",
  "data-ink-app-annotation-dock": ""
}, b$ = /* @__PURE__ */ We({
  __name: "App",
  props: {
    annotationSession: {}
  },
  emits: ["annotationSelect", "annotationRemove", "annotationClear", "annotationConfirm", "annotationCancel", "annotationClearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = t, i = /* @__PURE__ */ me(!1);
    let a = null;
    function o() {
      typeof window > "u" || typeof window.matchMedia != "function" || (i.value = window.matchMedia("(max-width: 768px)").matches);
    }
    ms(() => {
      var R;
      typeof window < "u" && typeof window.matchMedia == "function" && (a = window.matchMedia("(max-width: 768px)"), i.value = a.matches, (R = a.addEventListener) == null || R.call(a, "change", o));
    }), wn(() => {
      var R;
      (R = a == null ? void 0 : a.removeEventListener) == null || R.call(a, "change", o);
    });
    const r = fe(
      () => E1.map((R) => ({
        id: R.id,
        label: R.label,
        icon: R.icon,
        badge: R.id === "debug" && xt.length > 0 ? xt.length : void 0
      }))
    ), s = fe(
      () => {
        var R;
        return ((R = z.profiles.find(($) => $.id === z.activeProfileId)) == null ? void 0 : R.name) ?? "未选择";
      }
    ), d = fe(
      () => {
        var R;
        return ((R = z.llmConnections.find(($) => $.id === z.activeLlmConnectionId)) == null ? void 0 : R.name) ?? "未配置";
      }
    );
    function f(R) {
      R || Qo();
    }
    function c(R) {
      Tt.activeTab = R;
    }
    function u(R) {
      n("annotationSelect", R);
    }
    function m(R) {
      n("annotationRemove", R);
    }
    function k() {
      n("annotationClear");
    }
    function T() {
      n("annotationConfirm");
    }
    function S() {
      n("annotationCancel");
    }
    function C() {
      n("annotationClearRangeAnchor");
    }
    return (R, $) => (w(), E("div", r$, [
      l("div", s$, [
        b(p(Ak), {
          open: p(Tt).open,
          title: "Inkframe 设置中心",
          width: "xl",
          "onUpdate:open": f
        }, {
          header: Q(() => [
            l("div", l$, [
              l("span", d$, [
                b(p(Z), {
                  name: "highlighter",
                  size: 17
                })
              ]),
              $[0] || ($[0] = l("div", { class: "ink-settings-brand-text" }, [
                l("h2", { class: "ink-settings-brand-title" }, "Inkframe")
              ], -1))
            ])
          ]),
          default: Q(() => [
            l("div", c$, [
              l("nav", u$, [
                b(p(lu), {
                  "model-value": p(Tt).activeTab,
                  tabs: r.value,
                  orientation: i.value ? "horizontal" : "vertical",
                  "onUpdate:modelValue": c
                }, null, 8, ["model-value", "tabs", "orientation"]),
                l("div", f$, [
                  l("div", p$, [
                    $[1] || ($[1] = l("span", { class: "ink-settings-nav-meta-label" }, "当前方案", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: s.value
                    }, H(s.value), 9, m$)
                  ]),
                  l("div", g$, [
                    $[2] || ($[2] = l("span", { class: "ink-settings-nav-meta-label" }, "提示词 LLM", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: d.value
                    }, H(d.value), 9, h$)
                  ])
                ])
              ]),
              l("main", k$, [
                p(Tt).activeTab === "connections" ? (w(), Ie(jw, { key: 0 })) : p(Tt).activeTab === "profiles" ? (w(), Ie(gC, { key: 1 })) : p(Tt).activeTab === "presets" ? (w(), Ie(hS, { key: 2 })) : p(Tt).activeTab === "characters" ? (w(), Ie(Wx, { key: 3 })) : p(Tt).activeTab === "cleaning" ? (w(), Ie(o$, { key: 4 })) : p(Tt).activeTab === "gallery" ? (w(), Ie(u_, { key: 5 })) : p(Tt).activeTab === "debug" ? (w(), Ie(R2, { key: 6 })) : (w(), Ie(YC, { key: 7 }))
              ])
            ])
          ]),
          _: 1
        }, 8, ["open"])
      ]),
      e.annotationSession && e.annotationSession.active ? (w(), E("div", v$, [
        b(P1, {
          session: e.annotationSession,
          onSelect: u,
          onRemove: m,
          onClear: k,
          onConfirm: T,
          onCancel: S,
          onClearRangeAnchor: C
        }, null, 8, ["session"])
      ])) : Y("", !0),
      b(ix),
      b(p(zk)),
      b(p(Bk))
    ]));
  }
});
let zi, St;
const no = _n(), _r = (e) => e instanceof Error ? e.message : String(e);
function Sr(e) {
  const t = e && typeof e == "object" ? e.messageId : e;
  return typeof t == "number" && Number.isSafeInteger(t) && t >= 0 ? t : void 0;
}
function ld(e, t, n) {
  const i = document.createElement("button");
  return i.id = e, i.type = "button", i.className = "ink-floor-btn", i.title = t, i.setAttribute("aria-label", t), i.setAttribute("aria-haspopup", "dialog"), i.style.cssText = "flex-shrink:0;touch-action:manipulation;align-self:center", i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>', i.onclick = n, i;
}
function y$(e = {}) {
  if (zi) return;
  St == null || St();
  let t = e.context ?? Wt();
  const n = [];
  zi = n;
  try {
    let i = function($) {
      var J, B, L;
      const U = /* @__PURE__ */ new Map();
      for (const F of document.querySelectorAll("#chat .mes[mesid]")) {
        const q = F.getAttribute("mesid");
        if (!/^\d+$/.test(q)) continue;
        const ee = Number(q);
        (J = t.chat) != null && J[ee] ? U.set(ee, F) : (B = F.querySelector(".ink-floor-actions")) == null || B.remove();
      }
      for (const [F, q] of d)
        U.get(F) !== q && (s.disposeMessage(F), (L = q.querySelector(".ink-floor-actions")) == null || L.remove(), d.delete(F));
      for (const [F, q] of U)
        $ !== void 0 && $ !== F || (s.hydrateMessage(q, Ct(t), F, t.chat[F]), d.set(F, q));
    }, a = function($) {
      const U = Sr($);
      (U === void 0 || Me.messageId === U) && zn(), i(U);
    }, o = function($) {
      const U = Ct(t);
      for (const J of [...Qe.values()])
        J.target.chatId === U && ($ === void 0 || J.target.messageId === $) && Pi(J.target);
    }, r = function($) {
      const U = Sr($);
      o(U), a($);
    };
    if (Mg(t), n.push(o1()), Ki().catch(() => {
    }), Rs(), n.push(() => ph()), $o(z.theme), n.push(bh(), yn(() => z.theme, ($) => $o($))), e.autoMount !== !1) {
      const $ = au({ id: "inkframe-app-host", extraCss: [A1] });
      document.body.append($.host);
      const U = wc(b$, {
        annotationSession: Me,
        onAnnotationSelect: tu,
        onAnnotationRemove: eh,
        onAnnotationClear: th,
        onAnnotationConfirm: () => void ih().catch((L) => no.error(_r(L))),
        onAnnotationCancel: zn,
        onAnnotationClearRangeAnchor: () => {
          Me.rangeAnchorToken = null;
        }
      });
      n.push(() => {
        U.unmount(), $.dispose(), $.host.remove();
      }), U.mount($.mountTarget);
      const J = document.querySelector("#extensionsMenu");
      if (J && !document.getElementById("inkframe-ext-menu-item")) {
        const L = ld("inkframe-ext-menu-item", "Inkframe", () => Fu());
        L.append(document.createTextNode("Inkframe")), L.style.cssText += ";width:100%;justify-content:flex-start;gap:8px;padding:0 12px", J.append(L), n.push(() => {
          L.onclick = null, L.remove();
        });
      }
      let B;
      n.push(yn(() => z.showFloatingBall, (L) => {
        if (!L) {
          B == null || B.remove(), B = void 0;
          return;
        }
        B || (B = ld("inkframe-floating-ball", "Inkframe 设置", () => T1()), B.style.cssText += ";position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;border-radius:50%;background:var(--SmartThemeBlurTintColor,#1e2028);color:var(--SmartThemeBodyColor,#ece8e1)", document.body.append(B));
      }, { immediate: !0 })), n.push(() => {
        B && (B.onclick = null, B.remove());
      });
    }
    const s = Nb(n1({
      onOpenLightbox: Ib,
      onSelectExisting: ($, U) => {
        s.scrollToAnnotation(U);
      },
      onNotice: ($) => {
        no.info($);
      }
    })), d = /* @__PURE__ */ new Map();
    n.push(() => {
      var $;
      s.disposeAll();
      for (const U of d.values()) ($ = U.querySelector(".ink-floor-actions")) == null || $.remove();
      d.clear();
    }), n.push(Kb(i)), n.push(c1(() => i()));
    const f = m1();
    let c = !1, u = !1, m, k;
    const T = ($) => `${kn($)}:${co($.mes)}`, S = () => {
      f.reset(), c = !1, u = !1, k = void 0, m = void 0;
    }, C = () => {
      var U, J;
      const $ = (Ye() ?? t).streamingProcessor;
      return !!($ && ($.isStopped || (J = (U = $.abortController) == null ? void 0 : U.signal) != null && J.aborted));
    }, R = () => {
      var L, F;
      if (!c || !u || !k) return;
      if (C()) {
        S();
        return;
      }
      const $ = k, U = (L = t.chat) == null ? void 0 : L[$.id];
      if (!U || U !== $.message || Ct(t) !== $.chatId || kn(U) !== $.swipeId || U.mes !== $.text) return;
      c = !1, k = void 0;
      const J = JSON.stringify([$.chatId, $.id, $.swipeId, co($.text)]);
      f.complete(J, {
        isUser: U.is_user,
        isSystem: U.is_system,
        alreadyPlanned: ((F = vn(U)) == null ? void 0 : F.autoPlannedHash) === co(U.mes)
      }) && (De.autoSelectOverride ?? z.autoSelectOnAssistantMessage) && Lu($.id, { source: "auto" }).catch((q) => no.error(_r(q)));
    };
    n.push(p1({
      CHAT_CHANGED: () => {
        zn(), Fr(), t = Ye() ?? t, Yc(t), S(), s.disposeAll(), i();
      },
      MESSAGE_SWIPED: r,
      MESSAGE_UPDATED: r,
      MESSAGE_EDITED: r,
      MESSAGE_RENDERED: a,
      CHARACTER_MESSAGE_RENDERED: a,
      USER_MESSAGE_RENDERED: a,
      MESSAGE_DELETED: () => {
        zn(), Fr(Ct(t)), i();
      },
      MESSAGE_SWIPE_DELETED: ($) => {
        const U = f1($);
        U && (Me.messageId === U.messageId && zn(), t1(U).catch((J) => no.error(_r(J))));
      },
      GENERATION_STARTED: ($, U, J) => {
        var ee;
        const B = typeof $ == "string" ? $ : void 0, L = B === "quiet" || !!(U != null && U.quiet);
        if (!!J || L || B === "dry-run" || B === "impersonate") {
          c || f.start({ type: B, dryRun: !!J, quiet: L });
          return;
        }
        f.start({ type: B, dryRun: !1, quiet: !1 }), c = !0, u = !1, k = void 0;
        const q = (ee = t.chat) == null ? void 0 : ee.at(-1);
        m = q ? { message: q, version: T(q) } : void 0;
      },
      GENERATION_STOPPED: () => {
        f.stop(), c = !1, k = void 0;
      },
      MESSAGE_RECEIVED: ($, U) => {
        var L, F;
        if (C()) {
          S();
          return;
        }
        const J = Sr($), B = J === void 0 || (L = t.chat) == null ? void 0 : L[J];
        !c || J === void 0 || J !== (((F = t.chat) == null ? void 0 : F.length) ?? 0) - 1 || !B || B.is_user || B.is_system || !B.mes.trim() || U === "first_message" || (m == null ? void 0 : m.message) === B && m.version === T(B) || (k = { id: J, message: B, chatId: Ct(t), swipeId: kn(B), text: B.mes }, u && queueMicrotask(R));
      },
      // stopGeneration() hides the Stop button (ENDED) before emitting STOPPED.
      // Let that synchronous cancellation win before dispatching a paid request.
      GENERATION_ENDED: () => {
        c && (u = !0, k && queueMicrotask(R));
      }
    }, t)), n.push(S), i();
  } catch (i) {
    throw x$(), i;
  }
}
function x$() {
  St == null || St(), Xt(), _i.value = "", zn(), Fr(), bu({ closeDb: !0 });
  for (const e of (zi == null ? void 0 : zi.splice(0).reverse()) ?? []) e();
  zi = void 0, Qo(), xk(), su();
}
function w$() {
  if (!Ye() && !document.querySelector("#chat")) return;
  let t, n, i = 0;
  St = () => {
    clearTimeout(t), n == null || n(), document.removeEventListener("DOMContentLoaded", a), St = void 0;
  };
  function a() {
    const o = Ye();
    if (o != null && o.eventSource && document.querySelector("#chat") && document.body) {
      St == null || St(), y$({ context: o });
      return;
    }
    !n && (o != null && o.eventSource) && (n = Hu("APP_READY", a, o)), clearTimeout(t), ++i < 120 ? t = setTimeout(a, 250) : St == null || St();
  }
  document.addEventListener("DOMContentLoaded", a, { once: !0 }), a();
}
typeof window < "u" && typeof document < "u" && w$();
export {
  x$ as disposeInkframe,
  y$ as initInkframe
};
