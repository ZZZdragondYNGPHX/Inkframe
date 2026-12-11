var Hd = Object.defineProperty;
var Fd = (e, t, n) => t in e ? Hd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var an = (e, t, n) => Fd(e, typeof t != "symbol" ? t + "" : t, n);
/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Yo(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ze = {}, Zn = [], ei = () => {
}, Os = () => !1, za = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ra = (e) => e.startsWith("onUpdate:"), We = Object.assign, Ls = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Bd = Object.prototype.hasOwnProperty, Se = (e, t) => Bd.call(e, t), ve = Array.isArray, En = (e) => wi(e) === "[object Map]", ha = (e) => wi(e) === "[object Set]", Mr = (e) => wi(e) === "[object Date]", Te = (e) => typeof e == "function", je = (e) => typeof e == "string", Dt = (e) => typeof e == "symbol", Me = (e) => e !== null && typeof e == "object", zs = (e) => (Me(e) || Te(e)) && Te(e.then) && Te(e.catch), Rs = Object.prototype.toString, wi = (e) => Rs.call(e), Jd = (e) => wi(e).slice(8, -1), Ds = (e) => wi(e) === "[object Object]", Zo = (e) => je(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ei = /* @__PURE__ */ Yo(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Kd = 1e4, Da = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const a = t[i];
    return a !== void 0 ? a : (++n > Kd && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, Wd = /-\w/g, Lt = /* @__PURE__ */ Da((e) => e.replace(Wd, (t) => t.slice(1).toUpperCase())), Gd = /\B([A-Z])/g, Rn = /* @__PURE__ */ Da(
  (e) => e.replace(Gd, "-$1").toLowerCase()
), Vs = /* @__PURE__ */ Da((e) => e.charAt(0).toUpperCase() + e.slice(1)), so = /* @__PURE__ */ Da((e) => e ? `on${Vs(e)}` : ""), qt = (e, t) => !Object.is(e, t), lo = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Us = (e, t, n, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, qd = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, Yd = (e) => {
  const t = je(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let Nr;
const Va = () => Nr || (Nr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ua(e) {
  if (ve(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], a = je(i) ? ec(i) : Ua(i);
      if (a)
        for (const o in a)
          t[o] = a[o];
    }
    return t;
  } else if (je(e) || Me(e))
    return e;
}
const Zd = /;(?![^(]*\))/g, Xd = /:([^]+)/, Qd = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ec(e) {
  const t = {};
  return e.replace(Qd, (n) => n.startsWith("/*") ? "" : n).split(Zd).forEach((n) => {
    if (n) {
      const i = n.split(Xd);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function de(e) {
  let t = "";
  if (je(e))
    t = e;
  else if (ve(e))
    for (let n = 0; n < e.length; n++) {
      const i = de(e[n]);
      i && (t += i + " ");
    }
  else if (Me(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const tc = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", nc = /* @__PURE__ */ Yo(tc);
function js(e) {
  return !!e || e === "";
}
function ic(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let a = 0; i && a < e.length; a++)
    i = ja(e[a], t[a], n);
  return i;
}
function Or(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), a = new Uint8Array(i.length);
  for (const o of e) {
    let r = -1;
    for (let s = 0; s < i.length; s++)
      if (!a[s] && ja(o, i[s], n)) {
        r = s;
        break;
      }
    if (r < 0) return !1;
    a[r] = 1;
  }
  return !0;
}
function ac(e, t, n) {
  let i = En(e), a = En(t);
  if (i || a || (i = ha(e), a = ha(t), i || a))
    return i && a ? Or(e, t, n) : !1;
  const o = Object.keys(e).length, r = Object.keys(t).length;
  if (o !== r)
    return !1;
  for (const s in e) {
    const c = Se(e, s), u = Se(t, s);
    if (c && !u || !c && u || !ja(e[s], t[s], n))
      return !1;
  }
  return zr(e) === zr(t);
}
function Lr(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [a, o] = n;
  if (a.has(e) || o.has(t))
    return a.get(e) === t && o.get(t) === e;
  a.set(e, t), o.set(t, e);
  const r = i(e, t, n);
  return a.delete(e), o.delete(t), r;
}
function ja(e, t, n) {
  if (e === t) return !0;
  let i = Mr(e), a = Mr(t);
  return i || a ? i && a ? e.getTime() === t.getTime() : !1 : (i = Dt(e), a = Dt(t), i || a ? e === t : (i = ve(e), a = ve(t), i || a ? i && a ? Lr(e, t, n, ic) : !1 : (i = Me(e), a = Me(t), i || a ? !i || !a ? !1 : Lr(e, t, n, ac) : String(e) === String(t))));
}
function zr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? wi(e) : String(e);
}
const Hs = (e) => !!(e && e.__v_isRef === !0), z = (e) => je(e) ? e : e == null ? "" : ve(e) || Me(e) && (e.toString === Rs || !Te(e.toString)) ? Hs(e) ? z(e.value) : JSON.stringify(e, Fs, 2) : String(e), Fs = (e, t) => Hs(t) ? Fs(e, t.value) : En(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, a], o) => (n[co(i, o) + " =>"] = a, n),
    {}
  )
} : ha(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => co(n))
} : Dt(t) ? co(t) : Me(t) && !ve(t) && !Ds(t) ? String(t) : t, co = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Dt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Fe;
class Bs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Fe && (Fe.active ? (this.parent = Fe, this.index = (Fe.scopes || (Fe.scopes = [])).push(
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
      const n = Fe;
      try {
        return Fe = this, t();
      } finally {
        Fe = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Fe, Fe = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Fe === this)
        Fe = this.prevScope;
      else {
        let t = Fe;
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
function Js() {
  return Fe;
}
function oc(e, t = !1) {
  Fe && (Fe.active ? Fe.cleanups.push(e) : e());
}
let Ae;
const uo = /* @__PURE__ */ new WeakSet();
class Ks {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Fe && (Fe.active ? Fe.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, uo.has(this) && (uo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Gs(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Rr(this), qs(this);
    const t = Ae, n = zt;
    Ae = this, zt = !0;
    try {
      return this.fn();
    } finally {
      Ys(this), Ae = t, zt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        er(t);
      this.deps = this.depsTail = void 0, Rr(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? uo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Mo(this) && this.run();
  }
  get dirty() {
    return Mo(this);
  }
}
let Ws = 0, Mi, Ni;
function Gs(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Ni, Ni = e;
    return;
  }
  e.next = Mi, Mi = e;
}
function Xo() {
  Ws++;
}
function Qo() {
  if (--Ws > 0)
    return;
  if (Ni) {
    let t = Ni;
    for (Ni = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Mi; ) {
    let t = Mi;
    for (Mi = void 0; t; ) {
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
function qs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ys(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const a = i.prevDep;
    i.version === -1 ? (i === n && (n = a), er(i), rc(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = a;
  }
  e.deps = t, e.depsTail = n;
}
function Mo(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Zs(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Zs(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Hi) || (e.globalVersion = Hi, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Mo(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Ae, i = zt;
  Ae = e, zt = !0;
  try {
    qs(e);
    const a = e.fn(e._value);
    (t.version === 0 || qt(a, e._value)) && (e.flags |= 128, e._value = a, t.version++);
  } catch (a) {
    throw t.version++, a;
  } finally {
    Ae = n, zt = i, Ys(e), e.flags &= -3;
  }
}
function er(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: a } = e;
  if (i && (i.nextSub = a, e.prevSub = void 0), a && (a.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      er(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function rc(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let zt = !0;
const Xs = [];
function vn() {
  Xs.push(zt), zt = !1;
}
function bn() {
  const e = Xs.pop();
  zt = e === void 0 ? !0 : e;
}
function Rr(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Ae;
    Ae = void 0;
    try {
      t();
    } finally {
      Ae = n;
    }
  }
}
let Hi = 0;
class sc {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class tr {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Ae || !zt || Ae === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ae)
      n = this.activeLink = new sc(Ae, this), Ae.deps ? (n.prevDep = Ae.depsTail, Ae.depsTail.nextDep = n, Ae.depsTail = n) : Ae.deps = Ae.depsTail = n, Qs(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = Ae.depsTail, n.nextDep = void 0, Ae.depsTail.nextDep = n, Ae.depsTail = n, Ae.deps === n && (Ae.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, Hi++, this.notify(t);
  }
  notify(t) {
    Xo();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Qo();
    }
  }
}
function Qs(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        Qs(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const No = /* @__PURE__ */ new WeakMap(), ti = /* @__PURE__ */ Symbol(
  ""
), Oo = /* @__PURE__ */ Symbol(
  ""
), vi = /* @__PURE__ */ Symbol(
  ""
);
function Xe(e, t, n) {
  if (zt && Ae) {
    let i = No.get(e);
    i || No.set(e, i = /* @__PURE__ */ new Map());
    let a = i.get(n);
    a || (i.set(n, a = new tr()), a.map = i, a.key = n), a.track();
  }
}
function cn(e, t, n, i, a, o) {
  const r = No.get(e);
  if (!r) {
    Hi++;
    return;
  }
  const s = (c) => {
    c && c.trigger();
  };
  if (Xo(), t === "clear")
    r.forEach(s);
  else {
    const c = ve(e), u = c && Zo(n);
    if (c && n === "length") {
      const d = Number(i);
      r.forEach((f, m) => {
        (m === "length" || m === vi || !Dt(m) && m >= d) && s(f);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && s(r.get(n)), u && s(r.get(vi)), t) {
        case "add":
          c ? u && s(r.get("length")) : (s(r.get(ti)), En(e) && s(r.get(Oo)));
          break;
        case "delete":
          c || (s(r.get(ti)), En(e) && s(r.get(Oo)));
          break;
        case "set":
          En(e) && s(r.get(ti));
          break;
      }
  }
  Qo();
}
function di(e) {
  const t = /* @__PURE__ */ xe(e);
  return t === e || (Xe(t, "iterate", vi), /* @__PURE__ */ yt(e)) ? t : /* @__PURE__ */ Vt(e) ? /* @__PURE__ */ mn(e) ? t.map((n) => Nn(wt(n))) : t.map(Nn) : t.map(wt);
}
function Ha(e) {
  return Xe(e = /* @__PURE__ */ xe(e), "iterate", vi), e;
}
const lc = (e) => Nn(wt(e));
function sn(e) {
  return /* @__PURE__ */ Vt(e) ? /* @__PURE__ */ mn(e) ? lc : Nn : wt;
}
const dc = {
  __proto__: null,
  [Symbol.iterator]() {
    return fo(this, Symbol.iterator, sn(this));
  },
  concat(...e) {
    return di(this).concat(
      ...e.map((t) => ve(t) ? di(t) : t)
    );
  },
  entries() {
    const e = sn(this);
    return fo(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return on(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return on(
      this,
      "filter",
      e,
      t,
      (n) => n.map(sn(this)),
      arguments
    );
  },
  find(e, t) {
    return on(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => sn(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return on(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return on(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => sn(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return on(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return on(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return po(this, "includes", e);
  },
  indexOf(...e) {
    return po(this, "indexOf", e);
  },
  join(e) {
    return di(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return po(this, "lastIndexOf", e);
  },
  map(e, t) {
    return on(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return _i(this, "pop");
  },
  push(...e) {
    return _i(this, "push", e);
  },
  reduce(e, ...t) {
    return Vr(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Vr(this, "reduceRight", e, t);
  },
  shift() {
    return _i(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return on(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return _i(this, "splice", e);
  },
  toReversed() {
    return di(this).toReversed();
  },
  toSorted(e) {
    return di(this).toSorted(e);
  },
  toSpliced(...e) {
    return di(this).toSpliced(...e);
  },
  unshift(...e) {
    return _i(this, "unshift", e);
  },
  values() {
    return fo(this, "values", sn(this));
  }
};
function fo(e, t, n) {
  const i = Ha(e), a = i[t], o = a.call(i);
  if (i !== e && !/* @__PURE__ */ yt(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const r = Object.create(Object.getPrototypeOf(o));
      return r.next = () => Dr(o.next(), n), a !== el[t] && Object.defineProperties(r, {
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
    o._next = o.next, o.next = () => Dr(o._next(), n);
  }
  return o;
}
function Dr(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const el = Array.prototype;
function on(e, t, n, i, a, o) {
  const r = Ha(e), s = r !== e && !/* @__PURE__ */ yt(e), c = r[t];
  if (c !== el[t]) {
    const f = c.apply(e, o);
    return s ? wt(f) : f;
  }
  let u = n;
  if (r !== e)
    if (s) {
      const f = sn(e);
      u = function(m, _) {
        return n.call(this, f(m), _, e);
      };
    } else n.length > 2 && (u = function(f, m) {
      return n.call(this, f, m, e);
    });
  const d = c.call(r, u, i);
  return s && a ? a(d) : d;
}
function Vr(e, t, n, i) {
  const a = Ha(e), o = a !== e && !/* @__PURE__ */ yt(e);
  let r = n, s = !1;
  if (a !== e)
    if (o) {
      const u = sn(e);
      s = i.length === 0, r = function(d, f, m) {
        return s && (s = !1, d = u(d)), n.call(this, d, u(f), m, e);
      };
    } else n.length > 3 && (r = function(u, d, f) {
      return n.call(this, u, d, f, e);
    });
  const c = a[t](r, ...i);
  return s ? sn(e)(c) : c;
}
function po(e, t, n) {
  const i = /* @__PURE__ */ xe(e);
  Xe(i, "iterate", vi);
  const a = i[t](...n);
  return (a === -1 || a === !1) && /* @__PURE__ */ ar(n[0]) ? (n[0] = /* @__PURE__ */ xe(n[0]), i[t](...n)) : a;
}
function _i(e, t, n = []) {
  vn(), Xo();
  const i = (/* @__PURE__ */ xe(e))[t].apply(e, n);
  return Qo(), bn(), i;
}
const cc = /* @__PURE__ */ Yo("__proto__,__v_isRef,__isVue"), tl = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Dt)
);
function uc(e) {
  Dt(e) || (e = String(e));
  const t = /* @__PURE__ */ xe(this);
  return Xe(t, "has", e), t.hasOwnProperty(e);
}
class nl {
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
      return i === (a ? o ? yc : rl : o ? ol : al).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const r = ve(t);
    if (!a) {
      let c;
      if (r && (c = dc[n]))
        return c;
      if (n === "hasOwnProperty")
        return uc;
    }
    const s = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ tt(t) ? t : i
    );
    if ((Dt(n) ? tl.has(n) : cc(n)) || (a || Xe(t, "get", n), o))
      return s;
    if (/* @__PURE__ */ tt(s)) {
      const c = r && Zo(n) ? s : s.value;
      return a && Me(c) ? /* @__PURE__ */ Fi(c) : c;
    }
    return Me(s) ? a ? /* @__PURE__ */ Fi(s) : /* @__PURE__ */ jt(s) : s;
  }
}
class il extends nl {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, a) {
    let o = t[n];
    const r = ve(t) && Zo(n);
    if (!this._isShallow) {
      const u = /* @__PURE__ */ Vt(o);
      if (!/* @__PURE__ */ yt(i) && !/* @__PURE__ */ Vt(i) && (o = /* @__PURE__ */ xe(o), i = /* @__PURE__ */ xe(i)), !r && /* @__PURE__ */ tt(o) && !/* @__PURE__ */ tt(i))
        return u || (o.value = i), !0;
    }
    const s = r ? Number(n) < t.length : Se(t, n), c = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ tt(t) ? t : a
    );
    return t === /* @__PURE__ */ xe(a) && c && (s ? qt(i, o) && cn(t, "set", n, i) : cn(t, "add", n, i)), c;
  }
  deleteProperty(t, n) {
    const i = Se(t, n);
    t[n];
    const a = Reflect.deleteProperty(t, n);
    return a && i && cn(t, "delete", n, void 0), a;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!Dt(n) || !tl.has(n)) && Xe(t, "has", n), i;
  }
  ownKeys(t) {
    return Xe(
      t,
      "iterate",
      ve(t) ? "length" : ti
    ), Reflect.ownKeys(t);
  }
}
class fc extends nl {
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
const pc = /* @__PURE__ */ new il(), mc = /* @__PURE__ */ new fc(), gc = /* @__PURE__ */ new il(!0);
const Lo = (e) => e, sa = (e) => Reflect.getPrototypeOf(e);
function kc(e, t, n) {
  return function(...i) {
    const a = this.__v_raw, o = /* @__PURE__ */ xe(a), r = En(o), s = e === "entries" || e === Symbol.iterator && r, c = e === "keys" && r, u = a[e](...i), d = n ? Lo : t ? Nn : wt;
    return !t && Xe(
      o,
      "iterate",
      c ? Oo : ti
    ), We(
      // inheriting all iterator properties
      Object.create(u),
      {
        // iterator protocol
        next() {
          const { value: f, done: m } = u.next();
          return m ? { value: f, done: m } : {
            value: s ? [d(f[0]), d(f[1])] : d(f),
            done: m
          };
        }
      }
    );
  };
}
function la(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function hc(e, t) {
  const n = {
    get(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ xe(o), s = /* @__PURE__ */ xe(a);
      e || (qt(a, s) && Xe(r, "get", a), Xe(r, "get", s));
      const { has: c } = sa(r), u = t ? Lo : e ? Nn : wt;
      if (c.call(r, a))
        return u(o.get(a));
      if (c.call(r, s))
        return u(o.get(s));
      o !== r && o.get(a);
    },
    get size() {
      const a = this.__v_raw;
      return !e && Xe(/* @__PURE__ */ xe(a), "iterate", ti), a.size;
    },
    has(a) {
      const o = this.__v_raw, r = /* @__PURE__ */ xe(o), s = /* @__PURE__ */ xe(a);
      return e || (qt(a, s) && Xe(r, "has", a), Xe(r, "has", s)), a === s ? o.has(a) : o.has(a) || o.has(s);
    },
    forEach(a, o) {
      const r = this, s = r.__v_raw, c = /* @__PURE__ */ xe(s), u = t ? Lo : e ? Nn : wt;
      return !e && Xe(c, "iterate", ti), s.forEach((d, f) => a.call(o, u(d), u(f), r));
    }
  };
  return We(
    n,
    e ? {
      add: la("add"),
      set: la("set"),
      delete: la("delete"),
      clear: la("clear")
    } : {
      add(a) {
        const o = /* @__PURE__ */ xe(this), r = sa(o), s = /* @__PURE__ */ xe(a), c = !t && !/* @__PURE__ */ yt(a) && !/* @__PURE__ */ Vt(a) ? s : a;
        return r.has.call(o, c) || qt(a, c) && r.has.call(o, a) || qt(s, c) && r.has.call(o, s) || (o.add(c), cn(o, "add", c, c)), this;
      },
      set(a, o) {
        !t && !/* @__PURE__ */ yt(o) && !/* @__PURE__ */ Vt(o) && (o = /* @__PURE__ */ xe(o));
        const r = /* @__PURE__ */ xe(this), { has: s, get: c } = sa(r);
        let u = s.call(r, a);
        u || (a = /* @__PURE__ */ xe(a), u = s.call(r, a));
        const d = c.call(r, a);
        return r.set(a, o), u ? qt(o, d) && cn(r, "set", a, o) : cn(r, "add", a, o), this;
      },
      delete(a) {
        const o = /* @__PURE__ */ xe(this), { has: r, get: s } = sa(o);
        let c = r.call(o, a);
        c || (a = /* @__PURE__ */ xe(a), c = r.call(o, a)), s && s.call(o, a);
        const u = o.delete(a);
        return c && cn(o, "delete", a, void 0), u;
      },
      clear() {
        const a = /* @__PURE__ */ xe(this), o = a.size !== 0, r = a.clear();
        return o && cn(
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
    n[a] = kc(a, e, t);
  }), n;
}
function nr(e, t) {
  const n = hc(e, t);
  return (i, a, o) => a === "__v_isReactive" ? !e : a === "__v_isReadonly" ? e : a === "__v_isShallow" ? t : a === "__v_raw" ? i : Reflect.get(
    Se(n, a) && a in i ? n : i,
    a,
    o
  );
}
const vc = {
  get: /* @__PURE__ */ nr(!1, !1)
}, bc = {
  get: /* @__PURE__ */ nr(!1, !0)
}, xc = {
  get: /* @__PURE__ */ nr(!0, !1)
};
const al = /* @__PURE__ */ new WeakMap(), ol = /* @__PURE__ */ new WeakMap(), rl = /* @__PURE__ */ new WeakMap(), yc = /* @__PURE__ */ new WeakMap();
function wc(e) {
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
function jt(e) {
  return /* @__PURE__ */ Vt(e) ? e : ir(
    e,
    !1,
    pc,
    vc,
    al
  );
}
// @__NO_SIDE_EFFECTS__
function Sc(e) {
  return ir(
    e,
    !1,
    gc,
    bc,
    ol
  );
}
// @__NO_SIDE_EFFECTS__
function Fi(e) {
  return ir(
    e,
    !0,
    mc,
    xc,
    rl
  );
}
function ir(e, t, n, i, a) {
  if (!Me(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = a.get(e);
  if (o)
    return o;
  const r = wc(Jd(e));
  if (r === 0)
    return e;
  const s = new Proxy(
    e,
    r === 2 ? i : n
  );
  return a.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function mn(e) {
  return /* @__PURE__ */ Vt(e) ? /* @__PURE__ */ mn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function yt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function ar(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function xe(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ xe(t) : e;
}
function _c(e) {
  return !Se(e, "__v_skip") && Object.isExtensible(e) && Us(e, "__v_skip", !0), e;
}
const wt = (e) => Me(e) ? /* @__PURE__ */ jt(e) : e, Nn = (e) => Me(e) ? /* @__PURE__ */ Fi(e) : e;
// @__NO_SIDE_EFFECTS__
function tt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function ke(e) {
  return Cc(e, !1);
}
function Cc(e, t) {
  return /* @__PURE__ */ tt(e) ? e : new Ic(e, t);
}
class Ic {
  constructor(t, n) {
    this.dep = new tr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ xe(t), this._value = n ? t : wt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ yt(t) || /* @__PURE__ */ Vt(t);
    t = i ? t : /* @__PURE__ */ xe(t), qt(t, n) && (this._rawValue = t, this._value = i ? t : wt(t), this.dep.trigger());
  }
}
function p(e) {
  return /* @__PURE__ */ tt(e) ? e.value : e;
}
const $c = {
  get: (e, t, n) => t === "__v_raw" ? e : p(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const a = e[t];
    return /* @__PURE__ */ tt(a) && !/* @__PURE__ */ tt(n) ? (a.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function sl(e) {
  return /* @__PURE__ */ mn(e) ? e : new Proxy(e, $c);
}
class Pc {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new tr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Hi - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Ae !== this)
      return Gs(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Zs(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Tc(e, t, n = !1) {
  let i, a;
  return Te(e) ? i = e : (i = e.get, a = e.set), new Pc(i, a, n);
}
const da = {}, va = /* @__PURE__ */ new WeakMap();
let Kn;
function Ac(e, t = !1, n = Kn) {
  if (n) {
    let i = va.get(n);
    i || va.set(n, i = []), i.push(e);
  }
}
function Ec(e, t, n = ze) {
  const { immediate: i, deep: a, once: o, scheduler: r, augmentJob: s, call: c, onStop: u } = n, d = (R) => a ? R : /* @__PURE__ */ yt(R) || a === !1 || a === 0 ? ln(R, 1) : ln(R);
  let f, m, _, y, b = !1, x = !1;
  if (/* @__PURE__ */ tt(e) ? (m = () => e.value, b = /* @__PURE__ */ yt(e)) : /* @__PURE__ */ mn(e) ? (m = () => d(e), b = !0) : ve(e) ? (x = !0, b = e.some((R) => /* @__PURE__ */ mn(R) || /* @__PURE__ */ yt(R)), m = () => e.map((R) => {
    if (/* @__PURE__ */ tt(R))
      return R.value;
    if (/* @__PURE__ */ mn(R))
      return d(R);
    if (Te(R))
      return c ? c(R, 2) : R();
  })) : Te(e) ? t ? m = c ? () => c(e, 2) : e : m = () => {
    if (_) {
      vn();
      try {
        _();
      } finally {
        bn();
      }
    }
    const R = Kn;
    Kn = f;
    try {
      return c ? c(e, 3, [y]) : e(y);
    } finally {
      Kn = R;
    }
  } : m = ei, t && a) {
    const R = m, j = a === !0 ? 1 / 0 : a;
    m = () => ln(R(), x ? j + 1 : j);
  }
  const E = Js(), L = () => {
    f.stop(), E && E.active && Ls(E.effects, f);
  };
  let V = !1;
  if (o && t) {
    const R = t;
    t = (...j) => {
      V = !0;
      try {
        return R(...j);
      } finally {
        L();
      }
    };
  }
  let N = x ? new Array(e.length).fill(da) : da;
  const $ = (R) => {
    if (!(V || !(f.flags & 1) || !f.dirty && !R))
      if (t) {
        const j = f.run();
        if (R || a || b || (x ? j.some((D, M) => qt(D, N[M])) : qt(j, N))) {
          const D = Kn;
          vn();
          try {
            _ && _(), Kn = f;
            const M = [
              j,
              // pass undefined as the old value when it's changed for the first time
              N === da ? void 0 : x && N[0] === da ? [] : N,
              y
            ];
            N = j, c ? c(t, 3, M) : (
              // @ts-expect-error
              t(...M)
            );
          } finally {
            Kn = D, bn();
          }
        }
      } else
        f.run();
  };
  return s && s($), f = new Ks(m), f.scheduler = r ? () => r($, !1) : $, y = (R) => Ac(R, !1, f), _ = f.onStop = () => {
    const R = va.get(f);
    if (R) {
      if (c)
        c(R, 4);
      else
        for (const j of R) j();
      va.delete(f);
    }
  }, u && (f.onStop = () => {
    _(), u();
  }), t ? i ? $(!0) : N = f.run() : r ? r($.bind(null, !0), !0) : f.run(), L.pause = f.pause.bind(f), L.resume = f.resume.bind(f), L.stop = L, L;
}
function ln(e, t = 1 / 0, n) {
  if (t <= 0 || !Me(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ tt(e))
    ln(e.value, t, n);
  else if (ve(e))
    if (/* @__PURE__ */ mn(e) && !/* @__PURE__ */ Vt(e) && !/* @__PURE__ */ yt(e)) {
      const i = /* @__PURE__ */ xe(e);
      Xe(i, "iterate", vi);
      for (let a = 0; a < i.length; a++) {
        const o = i[a];
        ln(/* @__PURE__ */ tt(o) ? o : wt(o), t, n);
      }
    } else
      for (let i = 0; i < e.length; i++)
        ln(e[i], t, n);
  else if (ha(e) || En(e))
    e.forEach((i) => {
      ln(i, t, n);
    });
  else if (Ds(e)) {
    for (const a in e)
      ln(e[a], t, n);
    const i = /* @__PURE__ */ xe(e);
    for (const a of Object.getOwnPropertySymbols(i))
      Object.prototype.propertyIsEnumerable.call(i, a) && ln(e[a], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function ta(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (a) {
    Fa(a, t, n);
  }
}
function Ut(e, t, n, i) {
  if (Te(e)) {
    const a = ta(e, t, n, i);
    return a && zs(a) && a.catch((o) => {
      Fa(o, t, n, void 0, !0);
    }), a;
  }
  if (ve(e)) {
    const a = [];
    for (let o = 0; o < e.length; o++)
      a.push(Ut(e[o], t, n, i));
    return a;
  }
}
function Fa(e, t, n, i = !0, a = !1) {
  const o = t ? t.vnode : null, { errorHandler: r, throwUnhandledErrorInProduction: s } = t && t.appContext.config || ze;
  if (t) {
    let c = t.parent;
    const u = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const f = c.ec;
      if (f && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!a || c.scope.active)) {
        for (let m = 0; m < f.length; m++)
          if (f[m](e, u, d) === !1)
            return;
      }
      c = c.parent;
    }
    if (r) {
      vn(), ta(r, null, 10, [
        e,
        u,
        d
      ]), bn();
      return;
    }
  }
  Mc(e, n, o, i, s);
}
function Mc(e, t, n, i = !0, a = !1) {
  if (a)
    throw e;
  console.error(e);
}
const ot = [];
let At = -1;
const Wt = [];
let In = null, ci = 0;
const ll = /* @__PURE__ */ Promise.resolve();
let ba = null;
function Ba(e) {
  const t = ba || ll;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Nc(e) {
  let t = At + 1, n = ot.length;
  for (; t < n; ) {
    const i = t + n >>> 1, a = ot[i], o = Bi(a);
    o < e || o === e && a.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function Ja(e) {
  if (!(e.flags & 1)) {
    const t = Bi(e), n = ot[ot.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Bi(n) ? ot.push(e) : ot.splice(Nc(t), 0, e), e.flags |= 1, dl();
  }
}
function dl() {
  ba || (ba = ll.then(fl));
}
function Oc(e) {
  if (!ve(e))
    In && e.id === -1 ? In.splice(ci + 1, 0, e) : e.flags & 1 || (Wt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Wt.push(e[t]);
  dl();
}
function cl(e, t, n, i = At + 1) {
  for (; i < ot.length; i++) {
    const a = ot[i];
    if (a && a.flags & 2) {
      if (e && a.id !== e.uid || t !== void 0 && !(a.id >= t))
        continue;
      ot.splice(i, 1), i = e ? i - 1 : At, a.flags & 4 && (a.flags &= -2), a(), a.flags & 4 || (a.flags &= -2);
    }
  }
}
function ul(e, t, n = 0) {
  if (Wt.length) {
    let i = Wt, a = 0;
    if (t) {
      i = [];
      for (let r = 0; r < Wt.length; r++) {
        const s = Wt[r];
        (s.i !== void 0 ? !s.i || s.i.uid < n : t.has(s)) ? Wt[a++] = s : i.push(s);
      }
    }
    const o = [...new Set(i)].sort((r, s) => Bi(r) - Bi(s));
    if (Wt.length = a, In) {
      for (let r = 0; r < o.length; r++)
        In.push(o[r]);
      return;
    }
    for (In = o, ci = 0; ci < In.length; ci++) {
      const r = In[ci];
      r.flags & 4 && (r.flags &= -2), r.flags & 8 || r(), r.flags &= -2;
    }
    In = null, ci = 0;
  }
}
let mo = !1;
function Lc(e, t) {
  if (mo) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Wt);
  e(), mo = !0;
  try {
    cl(void 0, t), ul(void 0, n, t);
  } finally {
    mo = !1;
  }
}
const Bi = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function fl(e) {
  try {
    for (At = 0; At < ot.length; At++) {
      const t = ot[At];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ta(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; At < ot.length; At++) {
      const t = ot[At];
      t && (t.flags &= -2);
    }
    At = -1, ot.length = 0, ul(), ba = null, (ot.length || Wt.length) && fl();
  }
}
let lt = null, pl = null;
function xa(e) {
  const t = lt;
  return lt = e, pl = e && e.type.__scopeId || null, t;
}
function G(e, t = lt, n) {
  if (!t || e._n)
    return e;
  const i = (...a) => {
    i._d && Sa(-1);
    const o = xa(t), r = hn.length;
    let s;
    try {
      s = e(...a);
    } finally {
      for (let c = hn.length; c > r; c--) ur();
      xa(o), i._d && Sa(1);
    }
    return s;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function Hn(e, t, n, i) {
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
    r ? c.oldValue = r[s].value : i === "mounted" && c.oldValue !== void 0 && (c = We({}, c, { oldValue: void 0 }));
    let u = c.dir[i];
    u && (vn(), Ut(u, n, 8, [
      e.el,
      c,
      a,
      t
    ]), bn());
  }
}
function zc(e, t) {
  if (ht) {
    let n = ht.provides;
    const i = ht.parent && ht.parent.provides;
    i === n && (n = ht.provides = Object.create(i)), n[e] = t;
  }
}
function or(e, t, n = !1) {
  const i = fr();
  if (i || mi) {
    let a = mi ? mi._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (a && e in a)
      return a[e];
    if (arguments.length > 1)
      return n && Te(t) ? t.call(i && i.proxy) : t;
  }
}
const Rc = /* @__PURE__ */ Symbol.for("v-scx"), Dc = () => or(Rc);
function On(e, t, n) {
  return Vc(e, t, n);
}
function Vc(e, t, n = ze) {
  const { immediate: i, deep: a, flush: o, once: r } = n, s = We({}, n), c = t && i || !t && o !== "post";
  let u;
  if (qi) {
    if (o === "sync") {
      const y = Dc();
      u = y.__watcherHandles || (y.__watcherHandles = []);
    } else if (!c) {
      const y = () => {
      };
      return y.stop = ei, y.resume = ei, y.pause = ei, y;
    }
  }
  let d = ht, f;
  if (d && Js() !== d.scope)
    if (d.scope.active) {
      const y = d.scope.run(() => new Bs());
      y.run(
        () => oc(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, f && (f.i = null);
            })
          )
        )
      ), s.onStop = () => y.stop();
    } else
      d = null;
  s.call = (y, b, x) => Ut(y, d, b, x);
  let m = !1;
  o === "post" ? s.scheduler = (y) => {
    y.i = d, nt(y, d && d.suspense);
  } : o !== "sync" && (m = !0, s.scheduler = (y, b) => {
    b ? y() : Ja(y);
  }), s.augmentJob = (y) => {
    f = y, t && (y.flags |= 4), m && (y.flags |= 2, d && (y.id = d.uid, y.i = d));
  };
  const _ = Ec(e, t, s);
  return qi && (u ? u.push(_) : c && _()), _;
}
const Uc = /* @__PURE__ */ Symbol("_vte"), Ka = (e) => e.__isTeleport, pt = /* @__PURE__ */ Symbol("_leaveCb"), Ci = /* @__PURE__ */ Symbol("_enterCb");
function ml() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return vl(() => {
    e.isMounted = !0;
  }), Si(() => {
    e.isUnmounting = !0;
  }), e;
}
const St = [Function, Array], gl = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: St,
  onEnter: St,
  onAfterEnter: St,
  onEnterCancelled: St,
  // leave
  onBeforeLeave: St,
  onLeave: St,
  onAfterLeave: St,
  onLeaveCancelled: St,
  // appear
  onBeforeAppear: St,
  onAppear: St,
  onAfterAppear: St,
  onAppearCancelled: St
}, jc = {
  name: "BaseTransition",
  props: gl,
  setup(e, { slots: t }) {
    const n = fr(), i = ml();
    return () => {
      const a = t.default && rr(t.default(), !0), o = a && a.length ? kl(a) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? B() : void 0
      );
      if (!o)
        return;
      const r = /* @__PURE__ */ xe(e), { mode: s } = r;
      if (i.isLeaving)
        return go(o);
      const c = ya(o);
      if (!c)
        return go(o);
      const u = Ji(
        c,
        r,
        i,
        n
      );
      c.type !== Qe && gn(c, u);
      let d = n.subTree && ya(n.subTree);
      if (d && d.type !== Qe && !Wn(d, c) && Ki(n.subTree)) {
        let f = Ji(
          d,
          r,
          i,
          n
        );
        if (gn(d, f), s === "out-in" && c.type !== Qe)
          return i.isLeaving = !0, f.afterLeave = () => {
            if (i.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const m = () => {
                  n.job.flags & 8 || n.update();
                };
                m.i = n, Ja(m);
              } else
                n.update();
            delete f.afterLeave, d = void 0;
          }, go(o);
        s === "in-out" && c.type !== Qe ? f.delayLeave = (m, _, y) => {
          const b = hl(
            i,
            d
          );
          b[String(d.key)] = d, m[pt] = () => {
            _(), m[pt] = void 0, delete u.delayedLeave, delete f.delayLeave, d = void 0;
          }, u.delayedLeave = () => {
            y(), delete u.delayedLeave, delete f.delayLeave, d = void 0;
          };
        } : d = void 0;
      } else d && (d = void 0);
      return o;
    };
  }
};
function kl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Qe) {
        t = n;
        break;
      }
  }
  return t;
}
const Hc = jc;
function hl(e, t) {
  const { leavingVNodes: n } = e;
  let i = n.get(t.type);
  return i || (i = /* @__PURE__ */ Object.create(null), n.set(t.type, i)), i;
}
function Ji(e, t, n, i) {
  const {
    appear: a,
    mode: o,
    persisted: r = !1,
    onBeforeEnter: s,
    onEnter: c,
    onAfterEnter: u,
    onEnterCancelled: d,
    onBeforeLeave: f,
    onLeave: m,
    onAfterLeave: _,
    onLeaveCancelled: y,
    onBeforeAppear: b,
    onAppear: x,
    onAfterAppear: E,
    onAppearCancelled: L
  } = t, V = String(e.key), N = hl(n, e), $ = (D, M) => {
    D && Ut(
      D,
      i,
      9,
      M
    );
  }, R = (D, M) => {
    const te = M[1];
    $(D, M), ve(D) ? D.every((H) => H.length <= 1) && te() : D.length <= 1 && te();
  }, j = {
    mode: o,
    persisted: r,
    beforeEnter(D) {
      let M = s;
      if (!n.isMounted)
        if (a)
          M = b || s;
        else
          return;
      D[pt] && D[pt](
        !0
        /* cancelled */
      );
      const te = N[V];
      if (te && Wn(e, te)) {
        let H = te.el[pt];
        if (!H) {
          const F = Ki(te);
          H = F && F.el[pt];
        }
        H && H();
      }
      $(M, [D]);
    },
    enter(D) {
      if (D[pt]) {
        j.delayedLeave && j.delayedLeave();
        return;
      }
      let M = c, te = u, H = d;
      if (!n.isMounted)
        if (a)
          M = x || c, te = E || u, H = L || d;
        else
          return;
      let F = !1;
      D[Ci] = (oe) => {
        F || (F = !0, oe ? $(H, [D]) : $(te, [D]), j.delayedLeave && j.delayedLeave(), D[Ci] = void 0);
      };
      const ee = D[Ci].bind(null, !1);
      M ? R(M, [D, ee]) : ee();
    },
    leave(D, M) {
      const te = String(e.key);
      if (D[Ci] && D[Ci](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return M();
      $(f, [D]);
      let H = !1;
      D[pt] = (ee) => {
        H || (H = !0, M(), ee ? $(y, [D]) : $(_, [D]), D[pt] = void 0, N[te] === e && delete N[te]);
      };
      const F = D[pt].bind(null, !1);
      N[te] = e, m ? R(m, [D, F]) : F();
    },
    clone(D) {
      const M = Ji(D, t, n, i);
      return M.afterLeave = () => {
        j.afterLeave && j.afterLeave();
      }, M.delayLeave = (te, H, F) => {
        j.delayLeave ? j.delayLeave(te, H, F) : F();
      }, M.delayedLeave = () => {
        j.delayedLeave && j.delayedLeave();
      }, M;
    }
  };
  return j;
}
function go(e) {
  if (sr(e))
    return e = Ln(e), e.children = null, e;
}
function ya(e) {
  if (!sr(e))
    return Ka(e.type) && e.children ? kl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && Te(n.default))
      return n.default();
  }
}
function gn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    gn(
      Ka(n.type) && ya(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && gn(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === me && ve(e.children)) {
    const n = yl(e.children, !1);
    n && gn(n, t);
  }
}
function rr(e, t = !1, n) {
  let i = [], a = 0;
  for (let o = 0; o < e.length; o++) {
    let r = e[o];
    const s = n == null ? r.key : String(n) + String(r.key != null ? r.key : o);
    r.type === me ? (r.patchFlag & 128 && a++, i = i.concat(
      rr(r.children, t, s)
    )) : (t || r.type !== Qe) && i.push(s != null ? Ln(r, { key: s }) : r);
  }
  if (a > 1)
    for (let o = 0; o < i.length; o++)
      i[o].patchFlag = -2;
  return i;
}
function Ki(e) {
  if (e.component)
    return Ki(e.component.subTree);
  if (e.type === me) {
    const t = ve(e.children) && yl(e.children, !1);
    return t ? Ki(t) : void 0;
  }
  if (e.type !== Qe)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ve(e, t) {
  return Te(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    We({ name: e.name }, t, { setup: e })
  ) : e;
}
function Fc(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Ur(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const wa = /* @__PURE__ */ new WeakMap();
function Oi(e, t, n, i, a = !1) {
  if (ve(e)) {
    e.forEach(
      (b, x) => Oi(
        b,
        t && (ve(t) ? t[x] : t),
        n,
        i,
        a
      )
    );
    return;
  }
  if (pi(i) && !a) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Oi(e, t, n, i.component.subTree);
    return;
  }
  const o = i.shapeFlag & 4 ? mr(i.component) : i.el, r = a ? null : o, { i: s, r: c } = e, u = t && t.r, d = s.refs === ze ? s.refs = {} : s.refs, f = s.setupState, m = /* @__PURE__ */ xe(f), _ = f === ze ? Os : (b) => Ur(d, b) ? !1 : Se(m, b), y = (b, x) => !(x && Ur(d, x));
  if (u != null && u !== c) {
    if (jr(t), je(u))
      d[u] = null, _(u) && (f[u] = null);
    else if (/* @__PURE__ */ tt(u)) {
      const b = t;
      y(u, b.k) && (u.value = null), b.k && (d[b.k] = null);
    }
  }
  if (Te(c))
    ta(c, s, 12, [r, d]);
  else {
    const b = je(c), x = /* @__PURE__ */ tt(c);
    if (b || x) {
      const E = () => {
        if (e.f) {
          const L = b ? _(c) ? f[c] : d[c] : y() || !e.k ? c.value : d[e.k];
          if (a)
            ve(L) && Ls(L, o);
          else if (ve(L))
            L.includes(o) || L.push(o);
          else if (b)
            d[c] = [o], _(c) && (f[c] = d[c]);
          else {
            const V = [o];
            y(c, e.k) && (c.value = V), e.k && (d[e.k] = V);
          }
        } else b ? (d[c] = r, _(c) && (f[c] = r)) : x && (y(c, e.k) && (c.value = r), e.k && (d[e.k] = r));
      };
      if (r) {
        const L = () => {
          E(), wa.delete(e);
        };
        L.id = -1, wa.set(e, L), nt(L, n);
      } else
        jr(e), E();
    }
  }
}
function jr(e) {
  const t = wa.get(e);
  t && (t.flags |= 8, wa.delete(e));
}
Va().requestIdleCallback;
Va().cancelIdleCallback;
const pi = (e) => !!e.type.__asyncLoader, sr = (e) => e.type.__isKeepAlive;
function Bc(e, t, n = ht, i = !1) {
  if (n) {
    const a = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      vn();
      const s = pr(n), c = Ut(t, n, e, r);
      return s(), bn(), c;
    });
    return i ? a.unshift(o) : a.push(o), o;
  }
}
const lr = (e) => (t, n = ht) => {
  (!qi || e === "sp") && Bc(e, (...i) => t(...i), n);
}, vl = lr("m"), Jc = lr("u"), Si = lr(
  "bum"
), Kc = /* @__PURE__ */ Symbol.for("v-ndc");
function Le(e, t, n, i) {
  let a;
  const o = n, r = ve(e);
  if (r || je(e)) {
    const s = r && /* @__PURE__ */ mn(e);
    let c = !1, u = !1;
    s && (c = !/* @__PURE__ */ yt(e), u = /* @__PURE__ */ Vt(e), e = Ha(e)), a = new Array(e.length);
    for (let d = 0, f = e.length; d < f; d++)
      a[d] = t(
        c ? u ? Nn(wt(e[d])) : wt(e[d]) : e[d],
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
  else if (Me(e))
    if (e[Symbol.iterator])
      a = Array.from(
        e,
        (s, c) => t(s, c, void 0, o)
      );
    else {
      const s = Object.keys(e);
      a = new Array(s.length);
      for (let c = 0, u = s.length; c < u; c++) {
        const d = s[c];
        a[c] = t(e[d], d, c, o);
      }
    }
  else
    a = [];
  return a;
}
function kn(e, t, n, i, a, o) {
  if (n == null && (n = {}), lt.ce || lt.parent && pi(lt.parent) && lt.parent.ce) {
    const u = o != null && n.key == null ? We({}, n, { key: o }) : n, d = Object.keys(u).length > 0;
    return t !== "default" && (u.name = t), C(), $e(
      me,
      null,
      [h("slot", u, i && i())],
      d ? -2 : 64
    );
  }
  let r = e[t];
  r && r._c && (r._d = !1);
  const s = hn.length;
  C();
  let c;
  try {
    const u = r && bl(r(n)), d = n.key || o || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    u && u.key;
    c = $e(
      me,
      {
        key: (d && !Dt(d) ? d : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!u && i ? "_fb" : "")
      },
      u || (i ? i() : []),
      u && e._ === 1 ? 64 : -2
    );
  } catch (u) {
    for (let d = hn.length; d > s; d--) ur();
    throw u;
  } finally {
    r && r._c && (r._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function bl(e) {
  return e.some((t) => bi(t) ? !(t.type === Qe || t.type === me && !bl(t.children)) : !0) ? e : null;
}
const zo = (e) => e ? zl(e) ? mr(e) : zo(e.parent) : null, Li = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ We(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => zo(e.parent),
    $root: (e) => zo(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => e.type,
    $forceUpdate: (e) => e.f || (e.f = () => {
      Ja(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Ba.bind(e.proxy)),
    $watch: (e) => ei
  })
), ko = (e, t) => e !== ze && !e.__isScriptSetup && Se(e, t), Wc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: a, props: o, accessCache: r, type: s, appContext: c } = e;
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
        if (ko(i, t))
          return r[t] = 1, i[t];
        if (Se(o, t))
          return r[t] = 3, o[t];
        if (n !== ze && Se(n, t))
          return r[t] = 4, n[t];
        r[t] = 0;
      }
    }
    const u = Li[t];
    let d, f;
    if (u)
      return t === "$attrs" && Xe(e.attrs, "get", ""), u(e);
    if (
      // css module (injected by vue-loader)
      (d = s.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== ze && Se(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      f = c.config.globalProperties, Se(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: a, ctx: o } = e;
    return ko(a, t) ? (a[t] = n, !0) : Se(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: a, props: o, type: r }
  }, s) {
    let c;
    return !!(n[s] || ko(t, s) || Se(o, s) || Se(i, s) || Se(Li, s) || Se(a.config.globalProperties, s) || (c = r.__cssModules) && c[s]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Se(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function xl() {
  return {
    app: null,
    config: {
      isNativeTag: Os,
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
let Gc = 0;
function qc(e, t) {
  return function(i, a = null) {
    Te(i) || (i = We({}, i)), a != null && !Me(a) && (a = null);
    const o = xl(), r = /* @__PURE__ */ new WeakSet(), s = [];
    let c = !1;
    const u = o.app = {
      _uid: Gc++,
      _component: i,
      _props: a,
      _container: null,
      _context: o,
      _instance: null,
      version: Iu,
      get config() {
        return o.config;
      },
      set config(d) {
      },
      use(d, ...f) {
        return r.has(d) || (d && Te(d.install) ? (r.add(d), d.install(u, ...f)) : Te(d) && (r.add(d), d(u, ...f))), u;
      },
      mixin(d) {
        return u;
      },
      component(d, f) {
        return f ? (o.components[d] = f, u) : o.components[d];
      },
      directive(d, f) {
        return f ? (o.directives[d] = f, u) : o.directives[d];
      },
      mount(d, f, m) {
        if (!c) {
          const _ = u._ceVNode || h(i, a);
          return _.appContext = o, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(_, d, m), c = !0, u._container = d, d.__vue_app__ = u, mr(_.component);
        }
      },
      onUnmount(d) {
        s.push(d);
      },
      unmount() {
        c && (Ut(
          s,
          u._instance,
          16
        ), e(null, u._container), delete u._container.__vue_app__);
      },
      provide(d, f) {
        return o.provides[d] = f, u;
      },
      runWithContext(d) {
        const f = mi;
        mi = u;
        try {
          return d();
        } finally {
          mi = f;
        }
      }
    };
    return u;
  };
}
let mi = null;
const Yc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Lt(t)}Modifiers`] || e[`${Rn(t)}Modifiers`];
function Zc(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || ze;
  let a = n;
  const o = t.startsWith("update:"), r = o && Yc(i, t.slice(7));
  r && (r.trim && (a = n.map((d) => je(d) ? d.trim() : d)), r.number && (a = a.map(qd)));
  let s, c = i[s = so(t)] || // also try camelCase event handler (#2249)
  i[s = so(Lt(t))];
  !c && o && (c = i[s = so(Rn(t))]), c && Ut(
    c,
    e,
    6,
    a
  );
  const u = i[s + "Once"];
  if (u) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[s])
      return;
    e.emitted[s] = !0, Ut(
      u,
      e,
      6,
      a
    );
  }
}
function Xc(e, t, n = !1) {
  const i = t.emitsCache, a = i.get(e);
  if (a !== void 0)
    return a;
  const o = e.emits;
  let r = {};
  return o ? (ve(o) ? o.forEach((s) => r[s] = null) : We(r, o), Me(e) && i.set(e, r), r) : (Me(e) && i.set(e, null), null);
}
function Wa(e, t) {
  return !e || !za(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Se(e, t[0].toLowerCase() + t.slice(1)) || Se(e, Rn(t)) || Se(e, t));
}
function Hr(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: a,
    propsOptions: [o],
    slots: r,
    attrs: s,
    emit: c,
    render: u,
    renderCache: d,
    props: f,
    data: m,
    setupState: _,
    ctx: y,
    inheritAttrs: b
  } = e, x = xa(e);
  let E, L;
  try {
    if (n.shapeFlag & 4) {
      const N = a || i, $ = N;
      E = Gt(
        u.call(
          $,
          N,
          d,
          f,
          _,
          m,
          y
        )
      ), L = s;
    } else {
      const N = t;
      E = Gt(
        N.length > 1 ? N(
          f,
          { attrs: s, slots: r, emit: c }
        ) : N(
          f,
          null
        )
      ), L = t.props ? s : Qc(s);
    }
  } catch (N) {
    hn.length = 0, Fa(N, e, 1), E = h(Qe);
  }
  let V = E;
  if (L && b !== !1) {
    const N = Object.keys(L), { shapeFlag: $ } = V;
    N.length && $ & 7 && (o && N.some(Ra) && (L = eu(
      L,
      o
    )), V = Ln(V, L, !1, !0));
  }
  if (n.dirs && (V = Ln(V, null, !1, !0), V.dirs = V.dirs ? V.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const N = Ka(V.type) && ya(V) || V;
    gn(N, n.transition);
  }
  return E = V, xa(x), E;
}
function yl(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const a = e[i];
    if (bi(a)) {
      if (a.type !== Qe || a.children === "v-if") {
        if (n)
          return;
        n = a;
      }
    } else
      return;
  }
  return n;
}
const Qc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || za(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, eu = (e, t) => {
  const n = {};
  for (const i in e)
    (!Ra(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function tu(e, t, n) {
  const { props: i, children: a, component: o } = e, { props: r, children: s, patchFlag: c } = t, u = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return i ? Fr(i, r, u) : !!r;
    if (c & 8) {
      const d = t.dynamicProps;
      for (let f = 0; f < d.length; f++) {
        const m = d[f];
        if (wl(r, i, m) && !Wa(u, m))
          return !0;
      }
    }
  } else
    return (a || s) && (!s || !s.$stable) ? !0 : i === r ? !1 : i ? r ? Fr(i, r, u) : !0 : !!r;
  return !1;
}
function Fr(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let a = 0; a < i.length; a++) {
    const o = i[a];
    if (!Se(e, o) || wl(t, e, o) && !Wa(n, o))
      return !0;
  }
  return !1;
}
function wl(e, t, n) {
  const i = e[n], a = t[n];
  return n === "style" && Me(i) && Me(a) ? !ja(i, a) : i !== a;
}
function nu({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const a = t.subTree;
    if (a.suspense && a.suspense.activeBranch === e && (a.suspense.vnode.el = a.el = i, e = a), a === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Sl = {}, _l = () => Object.create(Sl), Cl = (e) => Object.getPrototypeOf(e) === Sl;
function iu(e, t, n, i = !1) {
  const a = {}, o = _l();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Il(e, t, a, o);
  for (const r in e.propsOptions[0])
    r in a || (a[r] = void 0);
  n ? e.props = i ? a : /* @__PURE__ */ Sc(a) : e.type.props ? e.props = a : e.props = o, e.attrs = o;
}
function au(e, t, n, i) {
  const {
    props: a,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, s = /* @__PURE__ */ xe(a), [c] = e.propsOptions;
  let u = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const d = e.vnode.dynamicProps;
      for (let f = 0; f < d.length; f++) {
        let m = d[f];
        if (Wa(e.emitsOptions, m))
          continue;
        const _ = t[m];
        if (c)
          if (Se(o, m))
            _ !== o[m] && (o[m] = _, u = !0);
          else {
            const y = Lt(m);
            a[y] = Ro(
              c,
              s,
              y,
              _,
              e,
              !1
            );
          }
        else
          _ !== o[m] && (o[m] = _, u = !0);
      }
    }
  } else {
    Il(e, t, a, o) && (u = !0);
    let d;
    for (const f in s)
      (!t || // for camelCase
      !Se(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = Rn(f)) === f || !Se(t, d))) && (c ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[d] !== void 0) && (a[f] = Ro(
        c,
        s,
        f,
        void 0,
        e,
        !0
      )) : delete a[f]);
    if (o !== s)
      for (const f in o)
        (!t || !Se(t, f)) && (delete o[f], u = !0);
  }
  u && cn(e.attrs, "set", "");
}
function Il(e, t, n, i) {
  const [a, o] = e.propsOptions;
  let r = !1, s;
  if (t)
    for (let c in t) {
      if (Ei(c))
        continue;
      const u = t[c];
      let d;
      a && Se(a, d = Lt(c)) ? !o || !o.includes(d) ? n[d] = u : (s || (s = {}))[d] = u : Wa(e.emitsOptions, c) || (!(c in i) || u !== i[c]) && (i[c] = u, r = !0);
    }
  if (o) {
    const c = /* @__PURE__ */ xe(n), u = s || ze;
    for (let d = 0; d < o.length; d++) {
      const f = o[d];
      n[f] = Ro(
        a,
        c,
        f,
        u[f],
        e,
        !Se(u, f)
      );
    }
  }
  return r;
}
function Ro(e, t, n, i, a, o) {
  const r = e[n];
  if (r != null) {
    const s = Se(r, "default");
    if (s && i === void 0) {
      const c = r.default;
      if (r.type !== Function && !r.skipFactory && Te(c)) {
        const { propsDefaults: u } = a;
        if (n in u)
          i = u[n];
        else {
          const d = pr(a);
          i = u[n] = c.call(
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
    ] && (i === "" || i === Rn(n)) && (i = !0));
  }
  return i;
}
function ou(e, t, n = !1) {
  const i = t.propsCache, a = i.get(e);
  if (a)
    return a;
  const o = e.props, r = {}, s = [];
  if (!o)
    return Me(e) && i.set(e, Zn), Zn;
  if (ve(o))
    for (let u = 0; u < o.length; u++) {
      const d = Lt(o[u]);
      Br(d) && (r[d] = ze);
    }
  else if (o)
    for (const u in o) {
      const d = Lt(u);
      if (Br(d)) {
        const f = o[u], m = r[d] = ve(f) || Te(f) ? { type: f } : We({}, f), _ = m.type;
        let y = !1, b = !0;
        if (ve(_))
          for (let x = 0; x < _.length; ++x) {
            const E = _[x], L = Te(E) && E.name;
            if (L === "Boolean") {
              y = !0;
              break;
            } else L === "String" && (b = !1);
          }
        else
          y = Te(_) && _.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = y, m[
          1
          /* shouldCastTrue */
        ] = b, (y || Se(m, "default")) && s.push(d);
      }
    }
  const c = [r, s];
  return Me(e) && i.set(e, c), c;
}
function Br(e) {
  return e[0] !== "$" && !Ei(e);
}
const dr = (e) => e === "_" || e === "_ctx" || e === "$stable", cr = (e) => ve(e) ? e.map(Gt) : [Gt(e)], ru = (e, t, n) => {
  if (t._n)
    return t;
  const i = G((...a) => cr(t(...a)), n);
  return i._c = !1, i;
}, $l = (e, t, n) => {
  const i = e._ctx;
  for (const a in e) {
    if (dr(a)) continue;
    const o = e[a];
    if (Te(o))
      t[a] = ru(a, o, i);
    else if (o != null) {
      const r = cr(o);
      t[a] = () => r;
    }
  }
}, Pl = (e, t) => {
  const n = cr(t);
  e.slots.default = () => n;
}, Tl = (e, t, n) => {
  for (const i in t)
    (n || !dr(i)) && (e[i] = t[i]);
}, su = (e, t, n) => {
  const i = e.slots = _l();
  if (e.vnode.shapeFlag & 32) {
    const a = t._;
    a ? (Tl(i, t, n), n && Us(i, "_", a, !0)) : $l(t, i);
  } else t && Pl(e, t);
}, lu = (e, t, n) => {
  const { vnode: i, slots: a } = e;
  let o = !0, r = ze;
  if (i.shapeFlag & 32) {
    const s = t._;
    s ? n && s === 1 ? o = !1 : Tl(a, t, n) : (o = !t.$stable, $l(t, a)), r = t;
  } else t && (Pl(e, t), r = { default: 1 });
  if (o)
    for (const s in a)
      !dr(s) && r[s] == null && delete a[s];
}, nt = mu;
function du(e) {
  return cu(e);
}
function cu(e, t) {
  const n = Va();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: a,
    patchProp: o,
    createElement: r,
    createText: s,
    createComment: c,
    setText: u,
    setElementText: d,
    parentNode: f,
    nextSibling: m,
    setScopeId: _ = ei,
    insertStaticContent: y
  } = e, b = (S, v, w, Y = null, J = null, Z = null, W = void 0, ae = null, re = !!v.dynamicChildren) => {
    if (S === v)
      return;
    S && !Wn(S, v) && (Y = Re(S), A(S, J, Z, !0), S = null), v.patchFlag === -2 && (re = !1, v.dynamicChildren = null), v.dynamicChildren && S && S.dynamicChildren && S.dynamicChildren.hasOnce && (v.dynamicChildren === Zn && (v.dynamicChildren = []), v.dynamicChildren.hasOnce = !0);
    const { type: X, ref: ce, shapeFlag: se } = v;
    switch (X) {
      case Ga:
        x(S, v, w, Y);
        break;
      case Qe:
        E(S, v, w, Y);
        break;
      case vo:
        S == null && L(v, w, Y, W);
        break;
      case me:
        F(
          S,
          v,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re
        );
        break;
      default:
        se & 1 ? $(
          S,
          v,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re
        ) : se & 6 ? ee(
          S,
          v,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re
        ) : (se & 64 || se & 128) && X.process(
          S,
          v,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re,
          dt
        );
    }
    ce != null && J ? Oi(ce, S && S.ref, Z, v || S, !v) : ce == null && S && S.ref != null && Oi(S.ref, null, Z, S, !0);
  }, x = (S, v, w, Y) => {
    if (S == null)
      i(
        v.el = s(v.children),
        w,
        Y
      );
    else {
      const J = v.el = S.el;
      v.children !== S.children && u(J, v.children);
    }
  }, E = (S, v, w, Y) => {
    S == null ? i(
      v.el = c(v.children || ""),
      w,
      Y
    ) : v.el = S.el;
  }, L = (S, v, w, Y) => {
    [S.el, S.anchor] = y(
      S.children,
      v,
      w,
      Y,
      S.el,
      S.anchor
    );
  }, V = ({ el: S, anchor: v }, w, Y) => {
    let J;
    for (; S && S !== v; )
      J = m(S), i(S, w, Y), S = J;
    i(v, w, Y);
  }, N = ({ el: S, anchor: v }) => {
    let w;
    for (; S && S !== v; )
      w = m(S), a(S), S = w;
    a(v);
  }, $ = (S, v, w, Y, J, Z, W, ae, re) => {
    if (v.type === "svg" ? W = "svg" : v.type === "math" && (W = "mathml"), S == null)
      R(
        v,
        w,
        Y,
        J,
        Z,
        W,
        ae,
        re
      );
    else {
      const X = S.el && S.el._isVueCE ? S.el : null;
      try {
        X && X._beginPatch(), M(
          S,
          v,
          J,
          Z,
          W,
          ae,
          re
        );
      } finally {
        X && X._endPatch();
      }
    }
  }, R = (S, v, w, Y, J, Z, W, ae) => {
    let re, X;
    const { props: ce, shapeFlag: se, transition: ue, dirs: ge } = S;
    if (re = S.el = r(
      S.type,
      Z,
      ce && ce.is,
      ce
    ), se & 8 ? d(re, S.children) : se & 16 && D(
      S.children,
      re,
      null,
      Y,
      J,
      ho(S, Z),
      W,
      ae
    ), ge && Hn(S, null, Y, "created"), j(re, S, S.scopeId, W, Y), ce) {
      for (const Pe in ce)
        Pe !== "value" && !Ei(Pe) && o(re, Pe, null, ce[Pe], Z, Y);
      "value" in ce && o(re, "value", null, ce.value, Z), (X = ce.onVnodeBeforeMount) && Jt(X, Y, S);
    }
    ge && Hn(S, null, Y, "beforeMount");
    const ye = uu(J, ue);
    ye ? ue.beforeEnter(re) : ue && !ue.persisted && (re[pu] = !0), i(re, v, w), ((X = ce && ce.onVnodeMounted) || ye || ge) && nt(() => {
      try {
        X && Jt(X, Y, S), ye && ue.enter(re), ge && Hn(S, null, Y, "mounted");
      } finally {
      }
    }, J);
  }, j = (S, v, w, Y, J) => {
    if (w && _(S, w), Y)
      for (let Z = 0; Z < Y.length; Z++)
        _(S, Y[Z]);
    if (J) {
      let Z = J.subTree;
      if (v === Z || Ml(Z.type) && (Z.ssContent === v || Z.ssFallback === v)) {
        const W = J.vnode;
        j(
          S,
          W,
          W.scopeId,
          W.slotScopeIds,
          J.parent
        );
      }
    }
  }, D = (S, v, w, Y, J, Z, W, ae, re = 0) => {
    for (let X = re; X < S.length; X++) {
      const ce = S[X] = ae ? dn(S[X]) : Gt(S[X]);
      b(
        null,
        ce,
        v,
        w,
        Y,
        J,
        Z,
        W,
        ae
      );
    }
  }, M = (S, v, w, Y, J, Z, W) => {
    const ae = v.el = S.el;
    let { patchFlag: re, dynamicChildren: X, dirs: ce } = v;
    re |= S.patchFlag & 16;
    const se = S.props || ze, ue = v.props || ze;
    let ge;
    if (w && Fn(w, !1), (ge = ue.onVnodeBeforeUpdate) && Jt(ge, w, v, S), ce && Hn(v, S, w, "beforeUpdate"), w && Fn(w, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    X && (!S.dynamicChildren || S.dynamicChildren.length !== X.length) && (re = 0, W = !1, X = null), (se.innerHTML && ue.innerHTML == null || se.textContent && ue.textContent == null) && d(ae, ""), X ? te(
      S.dynamicChildren,
      X,
      ae,
      w,
      Y,
      ho(v, J),
      Z
    ) : W || fe(
      S,
      v,
      ae,
      null,
      w,
      Y,
      ho(v, J),
      Z,
      !1
    ), re > 0) {
      if (re & 16)
        H(ae, se, ue, w, J);
      else if (re & 2 && se.class !== ue.class && o(ae, "class", null, ue.class, J), re & 4 && o(ae, "style", se.style, ue.style, J), re & 8) {
        const ye = v.dynamicProps;
        for (let Pe = 0; Pe < ye.length; Pe++) {
          const _e = ye[Pe], He = se[_e], qe = ue[_e];
          (qe !== He || _e === "value") && o(ae, _e, He, qe, J, w);
        }
      }
      re & 1 && S.children !== v.children && d(ae, v.children);
    } else !W && X == null && H(ae, se, ue, w, J);
    ((ge = ue.onVnodeUpdated) || ce) && nt(() => {
      ge && Jt(ge, w, v, S), ce && Hn(v, S, w, "updated");
    }, Y);
  }, te = (S, v, w, Y, J, Z, W) => {
    for (let ae = 0; ae < v.length; ae++) {
      const re = S[ae], X = v[ae], ce = re.el || zi(re), se = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ce && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (re.type === me || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Wn(re, X) || // - In the case of a component, it could contain anything.
        re.shapeFlag & 198) ? f(ce) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          w
        )
      );
      b(
        re,
        X,
        se,
        null,
        Y,
        J,
        Z,
        W,
        !0
      );
    }
  }, H = (S, v, w, Y, J) => {
    if (v !== w) {
      if (v !== ze)
        for (const Z in v)
          !Ei(Z) && !(Z in w) && o(
            S,
            Z,
            v[Z],
            null,
            J,
            Y
          );
      for (const Z in w) {
        if (Ei(Z)) continue;
        const W = w[Z], ae = v[Z];
        W !== ae && Z !== "value" && o(S, Z, ae, W, J, Y);
      }
      "value" in w && o(S, "value", v.value, w.value, J);
    }
  }, F = (S, v, w, Y, J, Z, W, ae, re) => {
    const X = v.el = S ? S.el : s(""), ce = v.anchor = S ? S.anchor : s("");
    let { patchFlag: se, dynamicChildren: ue, slotScopeIds: ge } = v;
    ge && (ae = ae ? ae.concat(ge) : ge), S == null ? (i(X, w, Y), i(ce, w, Y), D(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      v.children || [],
      w,
      ce,
      J,
      Z,
      W,
      ae,
      re
    )) : se > 0 && se & 64 && ue && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    S.dynamicChildren && S.dynamicChildren.length === ue.length ? (te(
      S.dynamicChildren,
      ue,
      w,
      J,
      Z,
      W,
      ae
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (v.key != null || J && v === J.subTree) && Al(
      S,
      v,
      !0
      /* shallow */
    )) : fe(
      S,
      v,
      w,
      ce,
      J,
      Z,
      W,
      ae,
      re
    );
  }, ee = (S, v, w, Y, J, Z, W, ae, re) => {
    v.slotScopeIds = ae, S == null ? v.shapeFlag & 512 ? J.ctx.activate(
      v,
      w,
      Y,
      W,
      re
    ) : oe(
      v,
      w,
      Y,
      J,
      Z,
      W,
      re
    ) : I(S, v, re);
  }, oe = (S, v, w, Y, J, Z, W) => {
    const ae = S.component = xu(
      S,
      Y,
      J
    );
    if (sr(S) && (ae.ctx.renderer = dt), yu(ae, !1, W), ae.asyncDep) {
      if (J && J.registerDep(
        ae,
        P,
        W,
        Z
      ), !S.el) {
        const re = ae.subTree = h(Qe);
        E(null, re, v, w), S.placeholder = re.el;
      }
    } else
      P(
        ae,
        S,
        v,
        w,
        J,
        Z,
        W
      );
  }, I = (S, v, w) => {
    const Y = v.component = S.component;
    if (tu(S, v, w))
      if (Y.asyncDep && !Y.asyncResolved) {
        v.el = S.el, v.placeholder = S.placeholder, U(Y, v, w);
        return;
      } else
        Y.next = v, Y.update();
    else
      v.el = S.el, v.placeholder = S.placeholder, Y.vnode = v;
  }, P = (S, v, w, Y, J, Z, W) => {
    const ae = () => {
      if (S.isMounted) {
        let { next: se, bu: ue, u: ge, parent: ye, vnode: Pe } = S;
        {
          const Ft = El(S);
          if (Ft) {
            se && (se.el = Pe.el, U(S, se, W)), Ft.asyncDep.then(() => {
              const nn = () => {
                S.job.flags & 8 || (J && J.pendingBranch ? nt(nn, J) : X());
              };
              nn.flags = 48, nt(nn, J);
            });
            return;
          }
        }
        let _e = se, He;
        Fn(S, !1), se ? (se.el = Pe.el, U(S, se, W)) : se = Pe, ue && lo(ue), (He = se.props && se.props.onVnodeBeforeUpdate) && Jt(He, ye, se, Pe), Fn(S, !0);
        const qe = Hr(S), $t = S.subTree;
        S.subTree = qe, b(
          $t,
          qe,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            $t.el || zi($t)
          ),
          // anchor may have changed if it's in a fragment
          Re($t),
          S,
          J,
          Z
        ), se.el = qe.el, _e === null && nu(S, qe.el), ge && nt(ge, J), (He = se.props && se.props.onVnodeUpdated) && nt(
          () => Jt(He, ye, se, Pe),
          J
        );
      } else {
        let se;
        const { el: ue, props: ge } = v, { bm: ye, m: Pe, parent: _e, root: He, type: qe } = S, $t = pi(v);
        Fn(S, !1), ye && lo(ye), !$t && (se = ge && ge.onVnodeBeforeMount) && Jt(se, _e, v), Fn(S, !0);
        {
          He.ce && He.ce._hasShadowRoot() && He.ce._injectChildStyle(
            qe,
            S.parent ? S.parent.type : void 0
          );
          const Ft = S.subTree = Hr(S);
          b(
            null,
            Ft,
            w,
            Y,
            S,
            J,
            Z
          ), v.el = Ft.el;
        }
        if (Pe && nt(Pe, J), !$t && (se = ge && ge.onVnodeMounted)) {
          const Ft = v;
          nt(
            () => Jt(se, _e, Ft),
            J
          );
        }
        (v.shapeFlag & 256 || _e && pi(_e.vnode) && _e.vnode.shapeFlag & 256) && S.a && nt(S.a, J), S.isMounted = !0, v = w = Y = null;
      }
    };
    S.scope.on();
    const re = S.effect = new Ks(ae);
    S.scope.off();
    const X = S.update = re.run.bind(re), ce = S.job = re.runIfDirty.bind(re);
    ce.i = S, ce.id = S.uid, re.scheduler = () => Ja(ce), Fn(S, !0), X();
  }, U = (S, v, w) => {
    v.component = S;
    const Y = S.vnode.props;
    S.vnode = v, S.next = null, au(S, v.props, Y, w), lu(S, v.children, w), vn(), cl(S), bn();
  }, fe = (S, v, w, Y, J, Z, W, ae, re = !1) => {
    const X = S && S.children, ce = S ? S.shapeFlag : 0, se = v.children, { patchFlag: ue, shapeFlag: ge } = v;
    if (ue > 0) {
      if (ue & 128) {
        g(
          X,
          se,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re
        );
        return;
      } else if (ue & 256) {
        K(
          X,
          se,
          w,
          Y,
          J,
          Z,
          W,
          ae,
          re
        );
        return;
      }
    }
    ge & 8 ? (ce & 16 && Ne(X, J, Z), se !== X && d(w, se)) : ce & 16 ? ge & 16 ? g(
      X,
      se,
      w,
      Y,
      J,
      Z,
      W,
      ae,
      re
    ) : Ne(X, J, Z, !0) : (ce & 8 && d(w, ""), ge & 16 && D(
      se,
      w,
      Y,
      J,
      Z,
      W,
      ae,
      re
    ));
  }, K = (S, v, w, Y, J, Z, W, ae, re) => {
    S = S || Zn, v = v || Zn;
    const X = S.length, ce = v.length, se = Math.min(X, ce);
    let ue;
    for (ue = 0; ue < se; ue++) {
      const ge = v[ue] = re ? dn(v[ue]) : Gt(v[ue]);
      b(
        S[ue],
        ge,
        w,
        null,
        J,
        Z,
        W,
        ae,
        re
      );
    }
    X > ce ? Ne(
      S,
      J,
      Z,
      !0,
      !1,
      se
    ) : D(
      v,
      w,
      Y,
      J,
      Z,
      W,
      ae,
      re,
      se
    );
  }, g = (S, v, w, Y, J, Z, W, ae, re) => {
    let X = 0;
    const ce = v.length;
    let se = S.length - 1, ue = ce - 1;
    for (; X <= se && X <= ue; ) {
      const ge = S[X], ye = v[X] = re ? dn(v[X]) : Gt(v[X]);
      if (Wn(ge, ye))
        b(
          ge,
          ye,
          w,
          null,
          J,
          Z,
          W,
          ae,
          re
        );
      else
        break;
      X++;
    }
    for (; X <= se && X <= ue; ) {
      const ge = S[se], ye = v[ue] = re ? dn(v[ue]) : Gt(v[ue]);
      if (Wn(ge, ye))
        b(
          ge,
          ye,
          w,
          null,
          J,
          Z,
          W,
          ae,
          re
        );
      else
        break;
      se--, ue--;
    }
    if (X > se) {
      if (X <= ue) {
        const ge = ue + 1, ye = ge < ce ? v[ge].el : Y;
        for (; X <= ue; )
          b(
            null,
            v[X] = re ? dn(v[X]) : Gt(v[X]),
            w,
            ye,
            J,
            Z,
            W,
            ae,
            re
          ), X++;
      }
    } else if (X > ue)
      for (; X <= se; )
        A(S[X], J, Z, !0), X++;
    else {
      const ge = X, ye = X, Pe = /* @__PURE__ */ new Map();
      for (X = ye; X <= ue; X++) {
        const ct = v[X] = re ? dn(v[X]) : Gt(v[X]);
        ct.key != null && Pe.set(ct.key, X);
      }
      let _e, He = 0;
      const qe = ue - ye + 1;
      let $t = !1, Ft = 0;
      const nn = new Array(qe);
      for (X = 0; X < qe; X++) nn[X] = 0;
      for (X = ge; X <= se; X++) {
        const ct = S[X];
        if (He >= qe) {
          A(ct, J, Z, !0);
          continue;
        }
        let Bt;
        if (ct.key != null)
          Bt = Pe.get(ct.key);
        else
          for (_e = ye; _e <= ue; _e++)
            if (nn[_e - ye] === 0 && Wn(ct, v[_e])) {
              Bt = _e;
              break;
            }
        Bt === void 0 ? A(ct, J, Z, !0) : (nn[Bt - ye] = X + 1, Bt >= Ft ? Ft = Bt : $t = !0, b(
          ct,
          v[Bt],
          w,
          null,
          J,
          Z,
          W,
          ae,
          re
        ), He++);
      }
      const Tr = $t ? fu(nn) : Zn;
      for (_e = Tr.length - 1, X = qe - 1; X >= 0; X--) {
        const ct = ye + X, Bt = v[ct], Ar = v[ct + 1], Er = ct + 1 < ce ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ar.el || zi(Ar)
        ) : Y;
        nn[X] === 0 ? b(
          null,
          Bt,
          w,
          Er,
          J,
          Z,
          W,
          ae,
          re
        ) : $t && (_e < 0 || X !== Tr[_e] ? k(Bt, w, Er, 2) : _e--);
      }
    }
  }, k = (S, v, w, Y, J = null) => {
    const { el: Z, type: W, transition: ae, children: re, shapeFlag: X } = S;
    if (X & 6) {
      k(S.component.subTree, v, w, Y);
      return;
    }
    if (X & 128) {
      S.suspense.move(v, w, Y);
      return;
    }
    if (X & 64) {
      W.move(S, v, w, dt);
      return;
    }
    if (W === me) {
      i(Z, v, w);
      for (let se = 0; se < re.length; se++)
        k(re[se], v, w, Y);
      i(S.anchor, v, w);
      return;
    }
    if (W === vo) {
      V(S, v, w);
      return;
    }
    if (Y !== 2 && X & 1 && ae)
      if (Y === 0)
        ae.persisted && !Z[pt] ? i(Z, v, w) : (ae.beforeEnter(Z), i(Z, v, w), nt(() => ae.enter(Z), J));
      else {
        const { leave: se, delayLeave: ue, afterLeave: ge } = ae, ye = () => {
          S.ctx.isUnmounted ? a(Z) : i(Z, v, w);
        }, Pe = () => {
          const _e = Z._isLeaving || !!Z[pt];
          Z._isLeaving && Z[pt](
            !0
            /* cancelled */
          ), ae.persisted && !_e ? ye() : se(Z, () => {
            ye(), ge && ge();
          });
        };
        ue ? ue(Z, ye, Pe) : Pe();
      }
    else
      i(Z, v, w);
  }, A = (S, v, w, Y = !1, J = !1) => {
    const {
      type: Z,
      props: W,
      ref: ae,
      children: re,
      dynamicChildren: X,
      shapeFlag: ce,
      patchFlag: se,
      dirs: ue,
      cacheIndex: ge,
      memo: ye
    } = S;
    if ((se === -2 || X && X.hasOnce) && (J = !1), ae != null && (vn(), Oi(ae, null, w, S, !0), bn()), ge != null && (!S.ctx || S.ctx === v) && (v.renderCache[ge] = void 0), ce & 256 && v.ctx.deactivate(S))
      return;
    const Pe = ce & 1 && ue, _e = !pi(S);
    let He;
    if (_e && (He = W && W.onVnodeBeforeUnmount) && Jt(He, v, S), ce & 6)
      pe(S.component, w, Y);
    else {
      if (ce & 128) {
        S.suspense.unmount(w, Y);
        return;
      }
      Pe && Hn(S, null, v, "beforeUnmount"), ce & 64 ? S.type.remove(
        S,
        v,
        w,
        dt,
        Y
      ) : X && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !X.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (Z !== me || se > 0 && se & 64) ? Ne(
        X,
        v,
        w,
        !1,
        !0
      ) : (Z === me && se & 384 || !J && ce & 16) && Ne(re, v, w), Y && Q(S);
    }
    const qe = ye != null && ge == null;
    (_e && (He = W && W.onVnodeUnmounted) || Pe || qe) && nt(() => {
      He && Jt(He, v, S), Pe && Hn(S, null, v, "unmounted"), qe && (S.el = null);
    }, w);
  }, Q = (S) => {
    const { type: v, el: w, anchor: Y, transition: J } = S, Z = v === me;
    if (Z && !J) {
      ie(w, Y);
      return;
    }
    if (v === vo) {
      N(S), J && !J.persisted && J.afterLeave && J.afterLeave();
      return;
    }
    const W = Z ? Ki(S) : S, ae = () => {
      Z ? f(w) && ie(w, Y) : a(w), J && !J.persisted && J.afterLeave && J.afterLeave();
    };
    if (W && W.shapeFlag & 1 && J && !J.persisted) {
      const { leave: re, delayLeave: X } = J, ce = W.el, se = () => re(ce, ae);
      X ? X(ce, ae, se) : se();
    } else
      ae();
  }, ie = (S, v) => {
    let w;
    for (; S !== v; )
      w = m(S), a(S), S = w;
    a(v);
  }, pe = (S, v, w) => {
    const { bum: Y, scope: J, job: Z, subTree: W, um: ae, m: re, a: X } = S;
    Jr(re), Jr(X), Y && lo(Y), J.stop(), Z ? (Z.flags |= 8, A(W, S, v, w)) : W && (W.transition = S.vnode.transition, A(W, S, v, w)), ae && nt(ae, v);
    const ce = () => {
      S.isUnmounted = !0;
    };
    ce.flags = 16, nt(ce, v);
  }, Ne = (S, v, w, Y = !1, J = !1, Z = 0) => {
    for (let W = Z; W < S.length; W++)
      A(S[W], v, w, Y, J);
  }, Re = (S) => {
    if (S.shapeFlag & 6)
      return Re(S.component.subTree);
    if (S.shapeFlag & 128)
      return S.suspense.next();
    const v = m(S.anchor || S.el), w = v && v[Uc];
    return w ? m(w) : v;
  }, Ke = (S, v, w) => {
    const Y = S && v._vnode ? void 0 : S && S.component ? S.component.uid : bu();
    Lc(() => {
      S == null ? v._vnode && A(v._vnode, null, null, !0) : b(
        v._vnode || null,
        S,
        v,
        null,
        null,
        null,
        w
      ), v._vnode = S;
    }, Y);
  }, dt = {
    p: b,
    um: A,
    m: k,
    r: Q,
    mt: oe,
    mc: D,
    pc: fe,
    pbc: te,
    n: Re,
    o: e
  };
  return {
    render: Ke,
    hydrate: void 0,
    createApp: qc(Ke)
  };
}
function ho({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Fn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function uu(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Al(e, t, n = !1) {
  const i = e.children, a = t.children;
  if (ve(i) && ve(a))
    for (let o = 0; o < i.length; o++) {
      const r = i[o];
      let s = a[o];
      s.shapeFlag & 1 && !s.dynamicChildren && ((s.patchFlag <= 0 || s.patchFlag === 32) && (s = a[o] = dn(a[o]), s.el = r.el), !n && s.patchFlag !== -2 && Al(r, s)), s.type === Ga && (s.patchFlag === -1 && (s = a[o] = dn(s)), s.el = r.el), s.type === Qe && !s.el && (s.el = r.el);
    }
}
function fu(e) {
  const t = e.slice(), n = [0];
  let i, a, o, r, s;
  const c = e.length;
  for (i = 0; i < c; i++) {
    const u = e[i];
    if (u !== 0) {
      if (a = n[n.length - 1], e[a] < u) {
        t[i] = a, n.push(i);
        continue;
      }
      for (o = 0, r = n.length - 1; o < r; )
        s = o + r >> 1, e[n[s]] < u ? o = s + 1 : r = s;
      u < e[n[o]] && (o > 0 && (t[i] = n[o - 1]), n[o] = i);
    }
  }
  for (o = n.length, r = n[o - 1]; o-- > 0; )
    n[o] = r, r = t[r];
  return n;
}
function El(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : El(t);
}
function Jr(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function zi(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return zi(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? zi(n.activeBranch) : null;
}
const Ml = (e) => e.__isSuspense, pu = /* @__PURE__ */ Symbol("_deferredEnter");
function mu(e, t) {
  t && t.pendingBranch ? ve(e) ? t.effects.push(...e) : t.effects.push(e) : Oc(e);
}
const me = /* @__PURE__ */ Symbol.for("v-fgt"), Ga = /* @__PURE__ */ Symbol.for("v-txt"), Qe = /* @__PURE__ */ Symbol.for("v-cmt"), vo = /* @__PURE__ */ Symbol.for("v-stc"), hn = [];
let bt = null;
function C(e = !1) {
  hn.push(bt = e ? null : []);
}
function ur() {
  hn.pop(), bt = hn[hn.length - 1] || null;
}
let Wi = 1;
function Sa(e, t = !1) {
  Wi += e, e < 0 && bt && t && (bt.hasOnce = !0);
}
function Nl(e) {
  return e.dynamicChildren = Wi > 0 ? bt || Zn : null, ur(), Wi > 0 && bt && bt.push(e), e;
}
function T(e, t, n, i, a, o) {
  return Nl(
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
function $e(e, t, n, i, a) {
  return Nl(
    h(
      e,
      t,
      n,
      i,
      a,
      !0
    )
  );
}
function bi(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Wn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Ol = ({ key: e }) => e ?? null, ma = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? je(e) || /* @__PURE__ */ tt(e) || Te(e) ? { i: lt, r: e, k: t, f: !!n } : e : null);
function l(e, t = null, n = null, i = 0, a = null, o = e === me ? 0 : 1, r = !1, s = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Ol(t),
    ref: t && ma(t),
    scopeId: pl,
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
    ctx: lt
  };
  return s ? (_a(c, n), o & 128 && e.normalize(c)) : n && (c.shapeFlag |= je(n) ? 8 : 16), Wi > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  bt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && bt.push(c), c;
}
const h = gu;
function gu(e, t = null, n = null, i = 0, a = null, o = !1) {
  if ((!e || e === Kc) && (e = Qe), bi(e)) {
    const s = Ln(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && _a(s, n), Wi > 0 && !o && bt && (s.shapeFlag & 6 ? bt[bt.indexOf(e)] = s : bt.push(s)), s.patchFlag = -2, s;
  }
  if (Cu(e) && (e = e.__vccOpts), t) {
    t = ku(t);
    let { class: s, style: c } = t;
    s && !je(s) && (t.class = de(s)), Me(c) && (/* @__PURE__ */ ar(c) && !ve(c) && (c = We({}, c)), t.style = Ua(c));
  }
  const r = je(e) ? 1 : Ml(e) ? 128 : Ka(e) ? 64 : Me(e) ? 4 : Te(e) ? 2 : 0;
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
function ku(e) {
  return e ? /* @__PURE__ */ ar(e) ? We({}, e) : Cl(e) ? We({}, e[Dl] || e) : e : null;
}
function Ln(e, t, n = !1, i = !1) {
  const { props: a, ref: o, patchFlag: r, children: s, transition: c } = e, u = t ? hu(a || {}, t) : a, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: u,
    key: u && Ol(u),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? ve(o) ? o.concat(ma(t)) : [o, ma(t)] : ma(t)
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
    patchFlag: t && e.type !== me ? r === -1 ? 16 : r | 16 : r,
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
    ssContent: e.ssContent && Ln(e.ssContent),
    ssFallback: e.ssFallback && Ln(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && i && gn(
    d,
    c.clone(d)
  ), d;
}
function he(e = " ", t = 0) {
  return h(Ga, null, e, t);
}
function B(e = "", t = !1) {
  return t ? (C(), $e(Qe, null, e)) : h(Qe, null, e);
}
function Gt(e) {
  return e == null || typeof e == "boolean" ? h(Qe) : ve(e) ? h(
    me,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : bi(e) ? dn(e) : h(Ga, null, String(e));
}
function dn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ln(e);
}
function _a(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (ve(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const a = t.default;
      a && (a._c && (a._d = !1), _a(e, a()), a._c && (a._d = !0));
      return;
    } else {
      n = 32;
      const a = t._;
      !a && !Cl(t) ? t._ctx = lt : a === 3 && lt && (lt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (Te(t)) {
    if (i & 65) {
      _a(e, { default: t });
      return;
    }
    t = { default: t, _ctx: lt }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [he(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function hu(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const a in i)
      if (a === "class")
        t.class !== i.class && (t.class = de([t.class, i.class]));
      else if (a === "style")
        t.style = Ua([t.style, i.style]);
      else if (za(a)) {
        const o = t[a], r = i[a];
        r && o !== r && !(ve(o) && o.includes(r)) ? t[a] = o ? [].concat(o, r) : r : r == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ra(a) && (t[a] = r);
      } else a !== "" && (t[a] = i[a]);
  }
  return t;
}
function Jt(e, t, n, i = null) {
  Ut(e, t, 7, [
    n,
    i
  ]);
}
const vu = /* @__PURE__ */ xl();
let Ll = 0;
function bu() {
  return Ll;
}
function xu(e, t, n) {
  const i = e.type, a = (t ? t.appContext : e.appContext) || vu, o = {
    uid: Ll++,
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
    scope: new Bs(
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
    propsOptions: ou(i, a),
    emitsOptions: Xc(i, a),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ze,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: ze,
    data: ze,
    props: ze,
    attrs: ze,
    slots: ze,
    refs: ze,
    setupState: ze,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Zc.bind(null, o), e.ce && e.ce(o), o;
}
let ht = null;
const fr = () => ht || lt;
let Ca, Gi;
{
  const e = Va(), t = (n, i) => {
    let a;
    return (a = e[n]) || (a = e[n] = []), a.push(i), (o) => {
      a.length > 1 ? a.forEach((r) => r(o)) : a[0](o);
    };
  };
  Ca = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => ht = n
  ), Gi = t(
    "__VUE_SSR_SETTERS__",
    (n) => qi = n
  );
}
const pr = (e) => {
  const t = ht;
  return Ca(e), e.scope.on(), () => {
    e.scope.off(), Ca(t);
  };
}, Kr = () => {
  ht && ht.scope.off(), Ca(null);
};
function zl(e) {
  return e.vnode.shapeFlag & 4;
}
let qi = !1;
function yu(e, t = !1, n = !1) {
  t && Gi(t);
  const { props: i, children: a } = e.vnode, o = zl(e);
  iu(e, i, o, t), su(e, a, n || t);
  const r = o ? wu(e, t) : void 0;
  return t && Gi(!1), r;
}
function wu(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Wc);
  const { setup: i } = n;
  if (i) {
    vn();
    const a = e.setupContext = i.length > 1 ? _u(e) : null, o = pr(e), r = ta(
      i,
      e,
      0,
      [
        e.props,
        a
      ]
    ), s = zs(r);
    if (bn(), o(), (s || e.sp) && !pi(e) && Fc(e), s) {
      if (r.then(Kr, Kr), t)
        return r.then((c) => {
          Gi(!0);
          try {
            Wr(e, c, t);
          } finally {
            Gi(!1);
          }
        }).catch((c) => {
          Fa(c, e, 0, void 0, !0), e.ssrRender = (u, d) => d("<!---->");
        });
      e.asyncDep = r;
    } else
      Wr(e, r);
  } else
    Rl(e);
}
function Wr(e, t, n) {
  Te(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Me(t) && (e.setupState = sl(t)), Rl(e);
}
function Rl(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || ei);
}
const Dl = /* @__PURE__ */ Symbol(), Su = {
  get(e, t) {
    return Xe(e, "get", ""), t === Dl ? e : e[t];
  }
};
function _u(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Su),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function mr(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(sl(_c(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Li)
        return Li[n](e);
    },
    has(t, n) {
      return n in t || n in Li;
    }
  })) : e.proxy;
}
function Cu(e) {
  return Te(e) && "__vccOpts" in e;
}
const le = (e, t) => /* @__PURE__ */ Tc(e, t, qi);
function Vl(e, t, n) {
  try {
    Sa(-1);
    const i = arguments.length;
    return i === 2 ? Me(t) && !ve(t) ? bi(t) ? h(e, null, [t]) : h(e, t) : h(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && bi(n) && (n = [n]), h(e, t, n));
  } finally {
    Sa(1);
  }
}
const Iu = "3.5.47";
/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Do;
const Gr = typeof window < "u" && window.trustedTypes;
if (Gr)
  try {
    Do = /* @__PURE__ */ Gr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ul = Do ? (e) => Do.createHTML(e) : (e) => e, $u = "http://www.w3.org/2000/svg", Pu = "http://www.w3.org/1998/Math/MathML", rn = typeof document < "u" ? document : null, qr = rn && /* @__PURE__ */ rn.createElement("template"), Tu = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const a = t === "svg" ? rn.createElementNS($u, e) : t === "mathml" ? rn.createElementNS(Pu, e) : n ? rn.createElement(e, { is: n }) : rn.createElement(e);
    return e === "select" && i && i.multiple != null && a.setAttribute("multiple", i.multiple), a;
  },
  createText: (e) => rn.createTextNode(e),
  createComment: (e) => rn.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => rn.querySelector(e),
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
      qr.innerHTML = Ul(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const s = qr.content;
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
}, xn = "transition", Ii = "animation", xi = /* @__PURE__ */ Symbol("_vtc"), jl = {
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
}, Hl = /* @__PURE__ */ We(
  {},
  gl,
  jl
), Au = (e) => (e.displayName = "Transition", e.props = Hl, e), gr = /* @__PURE__ */ Au(
  (e, { slots: t }) => Vl(Hc, Fl(e), t)
), Bn = (e, t = []) => {
  ve(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, Yr = (e) => e ? ve(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function Fl(e) {
  const t = {};
  for (const F in e)
    F in jl || (t[F] = e[F]);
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
    appearActiveClass: u = r,
    appearToClass: d = s,
    leaveFromClass: f = `${n}-leave-from`,
    leaveActiveClass: m = `${n}-leave-active`,
    leaveToClass: _ = `${n}-leave-to`
  } = e, y = Eu(a), b = y && y[0], x = y && y[1], {
    onBeforeEnter: E,
    onEnter: L,
    onEnterCancelled: V,
    onLeave: N,
    onLeaveCancelled: $,
    onBeforeAppear: R = E,
    onAppear: j = L,
    onAppearCancelled: D = V
  } = t, M = (F, ee, oe, I) => {
    F._enterResolve = void 0, F._enterCancelled = I, Sn(F, ee ? d : s), Sn(F, ee ? u : r), oe && oe();
  }, te = (F, ee) => {
    F._leaveResolve = void 0, F._isLeaving = !1, Sn(F, f), Sn(F, _), Sn(F, m), ee && ee();
  }, H = (F) => (ee, oe) => {
    const I = F ? j : L, P = () => {
      ee._enterResolve === P && M(ee, F, oe);
    };
    ee._enterResolve = P, Bn(I, [ee, P]), Zr(() => {
      Sn(ee, F ? c : o), ee._enterResolve === P && (Kt(ee, F ? d : s), Yr(I) || Xr(ee, i, b, P));
    });
  };
  return We(t, {
    onBeforeEnter(F) {
      Bn(E, [F]), Kt(F, o), Kt(F, r);
    },
    onBeforeAppear(F) {
      Bn(R, [F]), Kt(F, c), Kt(F, u);
    },
    onEnter: H(!1),
    onAppear: H(!0),
    onLeave(F, ee) {
      F._isLeaving = !0;
      const oe = () => {
        F._leaveResolve === oe && te(F, ee);
      };
      F._leaveResolve = oe, Kt(F, f), F._enterCancelled ? (Kt(F, m), Vo(F)) : (Vo(F), Kt(F, m)), Zr(() => {
        F._leaveResolve === oe && (Sn(F, f), Kt(F, _), Yr(N) || Xr(F, i, x, oe));
      }), Bn(N, [F, oe]);
    },
    onEnterCancelled(F) {
      M(F, !1, void 0, !0), Bn(V, [F]);
    },
    onAppearCancelled(F) {
      M(F, !0, void 0, !0), Bn(D, [F]);
    },
    onLeaveCancelled(F) {
      te(F), Bn($, [F]);
    }
  });
}
function Eu(e) {
  if (e == null)
    return null;
  if (Me(e))
    return [bo(e.enter), bo(e.leave)];
  {
    const t = bo(e);
    return [t, t];
  }
}
function bo(e) {
  return Yd(e);
}
function Kt(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[xi] || (e[xi] = /* @__PURE__ */ new Set())).add(t);
}
function Sn(e, t) {
  t.split(/\s+/).forEach((i) => i && e.classList.remove(i));
  const n = e[xi];
  n && (n.delete(t), n.size || (e[xi] = void 0));
}
function Zr(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let Mu = 0;
function Xr(e, t, n, i) {
  const a = e._endId = ++Mu, o = () => {
    a === e._endId && i();
  };
  if (n != null)
    return setTimeout(o, n);
  const { type: r, timeout: s, propCount: c } = Bl(e, t);
  if (!r)
    return i();
  const u = r + "end";
  let d = 0;
  const f = () => {
    e.removeEventListener(u, m), o();
  }, m = (_) => {
    _.target === e && ++d >= c && f();
  };
  setTimeout(() => {
    d < c && f();
  }, s + 1), e.addEventListener(u, m);
}
function Bl(e, t) {
  const n = window.getComputedStyle(e), i = (y) => (n[y] || "").split(", "), a = i(`${xn}Delay`), o = i(`${xn}Duration`), r = Qr(a, o), s = i(`${Ii}Delay`), c = i(`${Ii}Duration`), u = Qr(s, c);
  let d = null, f = 0, m = 0;
  t === xn ? r > 0 && (d = xn, f = r, m = o.length) : t === Ii ? u > 0 && (d = Ii, f = u, m = c.length) : (f = Math.max(r, u), d = f > 0 ? r > u ? xn : Ii : null, m = d ? d === xn ? o.length : c.length : 0);
  const _ = d === xn && /\b(?:transform|all)(?:,|$)/.test(
    i(`${xn}Property`).toString()
  );
  return {
    type: d,
    timeout: f,
    propCount: m,
    hasTransform: _
  };
}
function Qr(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, i) => es(n) + es(e[i])));
}
function es(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function Vo(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Nu(e, t, n) {
  const i = e[xi];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const ts = /* @__PURE__ */ Symbol("_vod"), Jl = /* @__PURE__ */ Symbol("_vsh"), Ou = /* @__PURE__ */ Symbol(""), Lu = /(?:^|;)\s*display\s*:/;
function zu(e, t, n) {
  const i = e.style, a = je(n);
  let o = !1;
  if (n && !a) {
    if (t)
      if (je(t))
        for (const r of t.split(";")) {
          const s = r.slice(0, r.indexOf(":")).trim();
          n[s] == null && Ai(i, s, "");
        }
      else
        for (const r in t)
          n[r] == null && Ai(i, r, "");
    for (const r in n) {
      r === "display" && (o = !0);
      const s = n[r];
      s != null ? Du(
        e,
        r,
        !je(t) && t ? t[r] : void 0,
        s
      ) || Ai(i, r, s) : Ai(i, r, "");
    }
  } else if (a) {
    if (t !== n) {
      const r = i[Ou];
      r && (n += ";" + r), i.cssText = n, o = Lu.test(n);
    }
  } else t && e.removeAttribute("style");
  ts in e && ((!a || t !== n) && (e[ts] = o ? i.display : ""), e[Jl] && (i.display = "none"));
}
const ca = /\s*!important$/;
function Ai(e, t, n) {
  if (ve(n))
    n.forEach((i) => Ai(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    ca.test(n) ? e.setProperty(t, n.replace(ca, ""), "important") : e.setProperty(t, n);
  else {
    const i = Ru(e, t);
    ca.test(n) ? e.setProperty(
      Rn(i),
      n.replace(ca, ""),
      "important"
    ) : e[i] = n;
  }
}
const ns = ["Webkit", "Moz", "ms"], xo = {};
function Ru(e, t) {
  const n = xo[t];
  if (n)
    return n;
  let i = Lt(t);
  if (i !== "filter" && i in e)
    return xo[t] = i;
  i = Vs(i);
  for (let a = 0; a < ns.length; a++) {
    const o = ns[a] + i;
    if (o in e)
      return xo[t] = o;
  }
  return t;
}
function Du(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && je(i) && n === i;
}
const is = "http://www.w3.org/1999/xlink";
function as(e, t, n, i, a, o = nc(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(is, t.slice(6, t.length)) : e.setAttributeNS(is, t, n) : n == null || o && !js(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : Dt(n) ? String(n) : n
  );
}
function os(e, t, n, i, a) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Ul(n) : n);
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
    s === "boolean" ? n = js(n) : n == null && s === "string" ? (n = "", r = !0) : s === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(a || t);
}
function Vu(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function Uu(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const rs = /* @__PURE__ */ Symbol("_vei");
function ju(e, t, n, i, a = null) {
  const o = e[rs] || (e[rs] = {}), r = o[t];
  if (i && r)
    r.value = i;
  else {
    const [s, c] = Bu(t);
    if (i) {
      const u = o[t] = Wu(
        i,
        a
      );
      Vu(e, s, u, c);
    } else r && (Uu(e, s, r, c), o[t] = void 0);
  }
}
const Hu = /(Once|Passive|Capture)$/, Fu = /^on:?(?:Once|Passive|Capture)$/;
function Bu(e) {
  let t, n;
  for (; (n = e.match(Hu)) && !Fu.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Rn(e.slice(2)), t];
}
let yo = 0;
const Ju = /* @__PURE__ */ Promise.resolve(), Ku = () => yo || (Ju.then(() => yo = 0), yo = Date.now());
function Wu(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const a = n.value;
    if (ve(a)) {
      const o = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        o.call(i), i._stopped = !0;
      };
      const r = a.slice(), s = [i];
      for (let c = 0; c < r.length && !i._stopped; c++) {
        const u = r[c];
        u && Ut(
          u,
          t,
          5,
          s
        );
      }
    } else
      Ut(
        a,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = Ku(), n;
}
const ss = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Gu = (e, t, n, i, a, o) => {
  const r = a === "svg";
  t === "class" ? Nu(e, i, r) : t === "style" ? zu(e, n, i) : za(t) ? Ra(t) || ju(e, t, n, i, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : qu(e, t, i, r)) ? (os(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && as(e, t, i, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Yu(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !je(i))) ? os(e, Lt(t), i, o, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), as(e, t, i, r));
};
function qu(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ss(t) && Te(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const a = e.tagName;
    if (a === "IMG" || a === "VIDEO" || a === "CANVAS" || a === "SOURCE")
      return !1;
  }
  return ss(t) && je(n) ? !1 : t in e;
}
function Yu(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = Lt(t);
  return Array.isArray(n) ? n.some((a) => Lt(a) === i) : Object.keys(n).some((a) => Lt(a) === i);
}
const Kl = /* @__PURE__ */ new WeakMap(), Wl = /* @__PURE__ */ new WeakMap(), Ia = /* @__PURE__ */ Symbol("_moveCb"), ls = /* @__PURE__ */ Symbol("_enterCb"), Uo = /* @__PURE__ */ new WeakMap(), Zu = (e) => (delete e.props.mode, e), Xu = /* @__PURE__ */ Zu({
  name: "TransitionGroup",
  props: /* @__PURE__ */ We({}, Hl, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = fr(), i = ml();
    let a, o, r, s;
    const c = () => (s === void 0 && (s = a.length > 0 && sf(
      a[0].el,
      n.vnode.el,
      ds(e)
    )), s);
    return Jc(() => {
      if (Uo.delete(n), !c()) {
        a = [], r = void 0;
        return;
      }
      const u = ds(e);
      a.forEach(ef);
      const d = r && rf(r, n.vnode.el);
      r = void 0, a.forEach((m) => tf(m, d));
      const f = a.filter(nf);
      Vo(n.vnode.el), f.forEach((m) => {
        const _ = m.el, y = _.style;
        Kt(_, u), y.transform = y.webkitTransform = y.transitionDuration = "";
        const b = _[Ia] = (x) => {
          x && x.target !== _ || (!x || x.propertyName.endsWith("transform")) && (_.removeEventListener("transitionend", b), _[Ia] = null, Sn(_, u));
        };
        _.addEventListener("transitionend", b);
      }), a = [];
    }), () => {
      const u = /* @__PURE__ */ xe(e), d = Fl(u);
      let f = u.tag || me;
      if (a = [], s = void 0, o)
        for (let m = 0; m < o.length; m++) {
          const _ = o[m];
          _.el && _.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !_.el[Jl] && (a.push(_), gn(
            _,
            Ji(
              _,
              d,
              i,
              n
            )
          ), Kl.set(_, qa(_.el)));
        }
      o = t.default ? rr(t.default()) : [];
      for (let m = 0; m < o.length; m++) {
        const _ = o[m];
        _.key != null && gn(
          _,
          Ji(_, d, i, n)
        );
      }
      return a.length && (r = af(n), Uo.set(n, c)), h(f, null, o);
    };
  }
}), Qu = Xu;
function ef(e) {
  const t = e.el;
  t[Ia] && t[Ia](), t[ls] && t[ls]();
}
function ds(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function tf(e, t) {
  Wl.set(e, qa(e.el, t));
}
function nf(e) {
  const t = Kl.get(e), n = Wl.get(e), i = t.left - n.left, a = t.top - n.top;
  if (i || a) {
    const o = e.el, r = o.style, s = o.getBoundingClientRect();
    let c = 1, u = 1;
    return o.offsetWidth && (c = s.width / o.offsetWidth), o.offsetHeight && (u = s.height / o.offsetHeight), (!Number.isFinite(c) || c === 0) && (c = 1), (!Number.isFinite(u) || u === 0) && (u = 1), Math.abs(c - 1) < 0.01 && (c = 1), Math.abs(u - 1) < 0.01 && (u = 1), r.transform = r.webkitTransform = `translate(${i / c}px,${a / u}px)`, r.transitionDuration = "0s", e;
  }
}
function qa(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function af(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const i = Uo.get(n);
    if (i) {
      const a = of(n.vnode.el, e.vnode.el);
      a && (t || (t = [])).push(
        We(qa(a), { item: a, willMove: i })
      );
    }
  }
  return t;
}
function of(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function rf(e, t) {
  const n = e.find((i) => i.willMove() && i.item.contains(t));
  return n && qa(n.item, n);
}
function sf(e, t, n) {
  const i = e.cloneNode(), a = e[xi];
  a && a.forEach((s) => {
    s.split(/\s+/).forEach((c) => c && i.classList.remove(c));
  }), n.split(/\s+/).forEach((s) => s && i.classList.add(s)), i.style.display = "none";
  const o = t.nodeType === 1 ? t : t.parentNode;
  o.appendChild(i);
  const { hasTransform: r } = Bl(i);
  return o.removeChild(i), r;
}
const lf = ["ctrl", "shift", "alt", "meta"], df = {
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
  exact: (e, t) => lf.some((n) => e[`${n}Key`] && !t.includes(n))
}, rt = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), i = t.join(".");
  return n[i] || (n[i] = ((a, ...o) => {
    for (let r = 0; r < t.length; r++) {
      const s = df[t[r]];
      if (s && s(a, t)) return;
    }
    return e(a, ...o);
  }));
}, cf = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, cs = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), i = t.join("."), a = n[i];
  if (a) return a;
  const o = t.some((r) => r === "left" || r === "right");
  return n[i] = ((r) => {
    if (!("key" in r))
      return o ? e(r) : void 0;
    const s = Rn(r.key);
    if (t.some(
      (c) => c === s || cf[c] === s
    ))
      return e(r);
  });
}, uf = /* @__PURE__ */ We({ patchProp: Gu }, Tu);
let us;
function ff() {
  return us || (us = du(uf));
}
const Gl = ((...e) => {
  const t = ff().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const a = mf(i);
    if (!a) return;
    const o = t._component;
    !Te(o) && !o.render && !o.template && (o.template = a.innerHTML), a.nodeType === 1 && (a.textContent = "");
    const r = n(a, !1, pf(a));
    return a instanceof Element && (a.removeAttribute("v-cloak"), a.setAttribute("data-v-app", "")), r;
  }, t;
});
function pf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function mf(e) {
  return je(e) ? document.querySelector(e) : e;
}
function ga(e, t) {
  if (!t) return [];
  const n = [];
  for (let i = e.indexOf(t); i >= 0; i = e.indexOf(t, i + 1)) n.push(i);
  return n;
}
function ql(e, t) {
  return (e.slice(0, t).match(/\n[\t ]*\n/g) ?? []).length;
}
function Yl(e, t, n) {
  if (!Number.isInteger(t) || !Number.isInteger(n) || t < 0 || n <= t || n > e.length)
    throw new Error("选句范围无效");
  const i = e.slice(t, n);
  return {
    exact: i,
    prefix: e.slice(Math.max(0, t - 32), t),
    suffix: e.slice(n, n + 32),
    occurrenceIndex: ga(e, i).indexOf(t),
    paragraphIndex: ql(e, t)
  };
}
function ai(e, t) {
  const n = ga(e, t.exact), i = (r, s, c) => ({ status: r, start: s, end: c, paragraphIndex: ql(e, s) }), a = t.prefix.length + t.suffix.length;
  let o;
  if (n.length) {
    const r = n.map((d) => ({ start: d, score: (t.prefix && e.slice(0, d).endsWith(t.prefix) ? t.prefix.length : 0) + (t.suffix && e.slice(d + t.exact.length).startsWith(t.suffix) ? t.suffix.length : 0) })), s = Math.max(...r.map((d) => d.score)), c = r.filter((d) => d.score === s), u = c.length === 1 ? c[0] : c.find((d) => d.start === n[t.occurrenceIndex]);
    if (u && (s === a || !t.prefix && !t.suffix))
      return i("exact", u.start, u.start + t.exact.length);
    u && s > 0 && (o = u);
  }
  if (t.prefix && t.suffix) {
    const r = [], s = ga(e, t.suffix);
    for (const c of ga(e, t.prefix)) {
      const u = c + t.prefix.length;
      for (const d of s)
        if (d > u && r.push([u, d]), r.length > 1) return { status: "orphaned" };
    }
    if (r.length === 1) return i("context", r[0][0], r[0][1]);
  }
  return o ? i("exact", o.start, o.start + t.exact.length) : { status: "orphaned" };
}
const Zl = /* @__PURE__ */ new Set([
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
]), gf = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
function Xl(e) {
  return !!(gf.has(e.tagName) || e.hasAttribute("data-inkframe-ignore") || e.classList.contains("ink-floor-card-host") || e.classList.contains("ink-orphaned-zone"));
}
function kf(e) {
  if (/\S/.test(e.data)) return !1;
  const t = e.parentElement;
  if (!t) return !1;
  for (const n of Array.from(t.children))
    if (!Xl(n) && Zl.has(n.tagName))
      return !0;
  return !1;
}
function Ql(e) {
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
      const f = s;
      if (!f.data.length || kf(f)) return;
      o();
      const m = t.length;
      t += f.data, n.push({
        node: f,
        start: m,
        end: t.length,
        paragraphIndex: i
      });
      return;
    }
    if (s.nodeType !== 1) return;
    const u = s;
    if (!c && Xl(u)) return;
    if (!c && u.tagName === "BR") {
      o(), t += `
`;
      return;
    }
    const d = !c && Zl.has(u.tagName);
    d && t.length > 0 && (a = !0);
    for (const f of Array.from(u.childNodes))
      r(f, !1);
    d && t.length > 0 && (a = !0);
  };
  return r(e, !0), { text: t, segments: n };
}
function xt() {
  var e, t;
  return (t = (e = window.SillyTavern) == null ? void 0 : e.getContext) == null ? void 0 : t.call(e);
}
function It() {
  const e = xt();
  if (!e) throw new Error("SillyTavern 尚未就绪");
  return e;
}
function Yt(e = It()) {
  var n, i, a;
  const t = ((n = e.getCurrentChatId) == null ? void 0 : n.call(e)) ?? e.chatId ?? "";
  if (e.groupId) return `group:${e.groupId}:${t}`;
  if (e.characterId !== void 0 && e.characterId !== null && e.characterId !== "") {
    const o = Number(e.characterId);
    return `char:${(Number.isInteger(o) ? (a = (i = e.characters) == null ? void 0 : i[o]) == null ? void 0 : a.avatar : void 0) || String(e.characterId)}:${t}`;
  }
  return t;
}
function kr(e = It()) {
  var t;
  return { ...(t = e.getRequestHeaders) == null ? void 0 : t.call(e), "Content-Type": "application/json" };
}
function hf(e = It()) {
  var o;
  const t = e, n = t.chatCompletionSettings;
  if (t.mainApi && t.mainApi !== "openai") throw new Error("跟随酒馆主 API 需要选择聊天补全 API");
  if (!n || typeof n.chat_completion_source != "string") throw new Error("无法读取酒馆主 API 连接，请切换到独立提示词渠道");
  const i = (r) => typeof n[r] == "string" ? n[r] : "", a = ((o = t.getChatCompletionModel) == null ? void 0 : o.call(t)) || i("openai_model");
  if (!a) throw new Error("酒馆主 API 尚未选择模型");
  return { source: n.chat_completion_source, model: a, reverseProxy: i("reverse_proxy"), proxyPassword: i("proxy_password"), customUrl: i("custom_url"), customIncludeHeaders: i("custom_include_headers"), customIncludeBody: i("custom_include_body"), customExcludeBody: i("custom_exclude_body") };
}
class Je extends Error {
  constructor(n) {
    super(n.message ?? n.userMessage, { cause: n.cause });
    an(this, "code");
    an(this, "userMessage");
    an(this, "httpStatus");
    an(this, "retryAfterSec");
    an(this, "rawDetail");
    this.name = "BackendError", this.code = n.code, this.userMessage = n.userMessage, this.httpStatus = n.httpStatus, this.retryAfterSec = n.retryAfterSec, this.rawDetail = n.rawDetail;
  }
}
const _n = {
  portrait: { width: 832, height: 1216 },
  landscape: { width: 1216, height: 832 },
  square: { width: 1024, height: 1024 }
}, hr = [
  "nai-diffusion-5-full",
  "nai-diffusion-5-full-medium",
  "nai-diffusion-5-curated",
  "nai-diffusion-4-5-full",
  "nai-diffusion-4-5-curated"
];
function $a(...e) {
  return e.map((t) => (t == null ? void 0 : t.trim().replace(/^[,，\s]+|[,，\s]+$/g, "").replace(/(?:[,，]\s*){2,}/g, ", ")) ?? "").filter(Boolean).join(", ");
}
function Ya(e, t = []) {
  const n = [...e];
  for (const i of t) {
    const a = i.name.trim().toLocaleLowerCase(), o = n.filter((r) => r.id !== i.id && r.name.trim().toLocaleLowerCase() !== a);
    n.splice(0, n.length, ...o, i);
  }
  return n;
}
function oi(e, t, n) {
  const i = t.replace(/^@/, "").trim().toLocaleLowerCase();
  return (n ? e.find((a) => a.id === n) : void 0) ?? e.find((a) => [a.name, ...a.aliases].some((o) => o.toLocaleLowerCase() === i));
}
function fs(e, t) {
  var n, i, a, o;
  return t === "natural" ? ((n = e == null ? void 0 : e.natural) == null ? void 0 : n.trim()) || ((i = e == null ? void 0 : e.tags) == null ? void 0 : i.trim()) || "" : ((a = e == null ? void 0 : e.tags) == null ? void 0 : a.trim()) || ((o = e == null ? void 0 : e.natural) == null ? void 0 : o.trim()) || "";
}
function ed(e, t, n = "tags") {
  const i = t == null ? void 0 : t.trim();
  return $a(fs(e.staticTraits, n), i || fs(e.defaultDynamic, n));
}
function ps(e, t, n) {
  var a;
  const i = oi(t, e.name, e.cardId);
  return i ? ed(i, e.dynamicOverride, n) : ((a = e.dynamicOverride) == null ? void 0 : a.trim()) || e.name;
}
function ms(e, t, n, i = [], a = /* @__PURE__ */ new Set()) {
  const o = t.flatMap((s) => [s.name, ...s.aliases]).filter(Boolean).sort((s, c) => c.length - s.length);
  if (!o.length) return e;
  const r = new RegExp("@(" + o.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/[A-Za-z0-9_]$/.test(s) ? "(?![A-Za-z0-9_])" : "")).join("|") + ")", "gi");
  return e.replace(r, (s, c) => {
    const u = oi(t, c);
    if (a.has(u.id)) return n === "natural" ? u.name : "";
    a.add(u.id);
    const d = i.find((f) => {
      var m;
      return ((m = oi(t, f.name, f.cardId)) == null ? void 0 : m.id) === u.id;
    });
    return ed(u, d == null ? void 0 : d.dynamicOverride, n);
  });
}
const vr = "lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page";
function td(e, t, n) {
  if (e !== "custom") return { ..._n[e] };
  const i = (a) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(a) ? a : 1024) / 64) * 64));
  return { width: i(t), height: i(n) };
}
function nd(e, t, n, i = [], a = []) {
  var y, b;
  const o = Ya(i, a), r = t.backendType === "nai" && ((y = t.naiParams) == null ? void 0 : y.useCharCaptions), s = t.backendType === "nai" && ((b = t.naiParams) == null ? void 0 : b.model) === "nai-diffusion-5-full-medium", c = /* @__PURE__ */ new Set(), u = e.characters.filter((x) => {
    var L;
    const E = ((L = oi(o, x.name, x.cardId)) == null ? void 0 : L.id) ?? x.name.toLocaleLowerCase();
    return c.has(E) ? !1 : (c.add(E), !0);
  });
  r || c.clear();
  const d = ms(e.basePrompt, o, t.promptMode, u, c), f = u.map((x) => {
    var E;
    return { positive: ps(x, o, t.promptMode), negative: s ? "" : ((E = x.negative) == null ? void 0 : E.trim()) ?? "" };
  }), m = r ? [] : u.filter((x) => {
    var L;
    const E = ((L = oi(o, x.name, x.cardId)) == null ? void 0 : L.id) ?? x.name.toLocaleLowerCase();
    return c.has(E) ? !1 : (c.add(E), !0);
  }).map((x) => ps(x, o, t.promptMode)), _ = e.nlPrompt === void 0 ? void 0 : ms(e.nlPrompt, o, "natural", u);
  return {
    positive: $a(n.positivePrefix, $a(d, ...m), n.positiveSuffix),
    nl: _,
    negative: s ? vr : e.negativeOverride !== void 0 ? e.negativeOverride : n.negativePrompt,
    charCaptions: r ? f.slice(0, t.naiParams.model.startsWith("nai-diffusion-5-") ? 22 : 6) : void 0
  };
}
var vt = Uint8Array, ui = Uint16Array, vf = Int32Array, id = new vt([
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
]), ad = new vt([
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
]), bf = new vt([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), od = function(e, t) {
  for (var n = new ui(31), i = 0; i < 31; ++i)
    n[i] = t += 1 << e[i - 1];
  for (var a = new vf(n[30]), i = 1; i < 30; ++i)
    for (var o = n[i]; o < n[i + 1]; ++o)
      a[o] = o - n[i] << 5 | i;
  return { b: n, r: a };
}, rd = od(id, 2), sd = rd.b, xf = rd.r;
sd[28] = 258, xf[258] = 28;
var yf = od(ad, 0), wf = yf.b, jo = new ui(32768);
for (var Oe = 0; Oe < 32768; ++Oe) {
  var yn = (Oe & 43690) >> 1 | (Oe & 21845) << 1;
  yn = (yn & 52428) >> 2 | (yn & 13107) << 2, yn = (yn & 61680) >> 4 | (yn & 3855) << 4, jo[Oe] = ((yn & 65280) >> 8 | (yn & 255) << 8) >> 1;
}
var Ri = (function(e, t, n) {
  for (var i = e.length, a = 0, o = new ui(t); a < i; ++a)
    e[a] && ++o[e[a] - 1];
  var r = new ui(t);
  for (a = 1; a < t; ++a)
    r[a] = r[a - 1] + o[a - 1] << 1;
  var s;
  if (n) {
    s = new ui(1 << t);
    var c = 15 - t;
    for (a = 0; a < i; ++a)
      if (e[a])
        for (var u = a << 4 | e[a], d = t - e[a], f = r[e[a] - 1]++ << d, m = f | (1 << d) - 1; f <= m; ++f)
          s[jo[f] >> c] = u;
  } else
    for (s = new ui(i), a = 0; a < i; ++a)
      e[a] && (s[a] = jo[r[e[a] - 1]++] >> 15 - e[a]);
  return s;
}), na = new vt(288);
for (var Oe = 0; Oe < 144; ++Oe)
  na[Oe] = 8;
for (var Oe = 144; Oe < 256; ++Oe)
  na[Oe] = 9;
for (var Oe = 256; Oe < 280; ++Oe)
  na[Oe] = 7;
for (var Oe = 280; Oe < 288; ++Oe)
  na[Oe] = 8;
var ld = new vt(32);
for (var Oe = 0; Oe < 32; ++Oe)
  ld[Oe] = 5;
var Sf = /* @__PURE__ */ Ri(na, 9, 1), _f = /* @__PURE__ */ Ri(ld, 5, 1), wo = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Pt = function(e, t, n) {
  var i = t / 8 | 0;
  return (e[i] | e[i + 1] << 8) >> (t & 7) & n;
}, So = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, Cf = function(e) {
  return (e + 7) / 8 | 0;
}, br = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new vt(e.subarray(t, n));
}, If = [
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
], mt = function(e, t, n) {
  var i = new Error(t || If[e]);
  if (i.code = e, Error.captureStackTrace && Error.captureStackTrace(i, mt), !n)
    throw i;
  return i;
}, $f = function(e, t, n, i) {
  var a = e.length, o = i ? i.length : 0, r = a * 8, s = !n, c = t.i, u = s || c != 2, d = t.f || 0, f = t.p || 0, m = t.b || 0, _ = t.l, y = t.d, b = t.m, x = t.n;
  if (!a || d && !_)
    return s ? new vt(0) : n.subarray(0, t.b || 0);
  s && (n = new vt(a * 3));
  var E = function(S) {
    var v = n.length;
    if (S > v) {
      var w = new vt(Math.max(v * 2, S));
      w.set(n), n = w;
    }
  };
  do {
    if (!_) {
      d = Pt(e, f, 1);
      var L = Pt(e, f + 1, 3);
      if (f += 3, L)
        if (L == 1)
          _ = Sf, y = _f, b = 9, x = 5;
        else if (L == 2) {
          var R = Pt(e, f, 31) + 257, j = Pt(e, f + 10, 15) + 4, D = R + Pt(e, f + 5, 31) + 1;
          f += 14;
          for (var M = new vt(D), te = new vt(19), H = 0; H < j; ++H)
            te[bf[H]] = Pt(e, f + H * 3, 7);
          f += j * 3;
          for (var F = wo(te), ee = (1 << F) - 1, oe = Ri(te, F, 1), H = 0; H < D; ) {
            var I = oe[Pt(e, f, ee)];
            f += I & 15;
            var V = I >> 4;
            if (V < 16)
              M[H++] = V;
            else {
              var P = 0, U = 0;
              for (V == 16 ? (U = 3 + Pt(e, f, 3), f += 2, P = M[H - 1]) : V == 17 ? (U = 3 + Pt(e, f, 7), f += 3) : V == 18 && (U = 11 + Pt(e, f, 127), f += 7); U--; )
                M[H++] = P;
            }
          }
          var fe = M.subarray(0, R), K = M.subarray(R);
          b = wo(fe), x = wo(K), _ = Ri(fe, b, 1), y = Ri(K, x, 1);
        } else
          mt(1);
      else {
        var V = Cf(f) + 4, N = e[V - 4] | e[V - 3] << 8, $ = V + N;
        if ($ > a) {
          mt(0);
          break;
        }
        u && E(m + N), n.set(e.subarray(V, Math.min($, V + n.length - m)), m), t.b = m += N, t.p = f = $ * 8, t.f = d;
        continue;
      }
      if (f > r) {
        mt(0);
        break;
      }
    }
    u && E(m + 131072);
    for (var g = (1 << b) - 1, k = (1 << x) - 1, A = f; ; A = f) {
      var P = _[So(e, f) & g], Q = P >> 4;
      if (f += P & 15, f > r) {
        mt(0);
        break;
      }
      if (P || mt(2), Q < 256)
        n[m++] = Q;
      else if (Q == 256) {
        A = f, _ = null;
        break;
      } else {
        var ie = Q - 254;
        if (Q > 264) {
          var H = Q - 257, pe = id[H];
          ie = Pt(e, f, (1 << pe) - 1) + sd[H], f += pe;
        }
        var Ne = y[So(e, f) & k], Re = Ne >> 4;
        Ne || mt(3), f += Ne & 15;
        var K = wf[Re];
        if (Re > 3) {
          var pe = ad[Re];
          K += So(e, f) & (1 << pe) - 1, f += pe;
        }
        if (f > r) {
          mt(0);
          break;
        }
        u && E(m + 131072);
        var Ke = m + ie;
        if (m < K) {
          var dt = o - K, jn = Math.min(K, Ke);
          for (dt + m < 0 && mt(3); m < jn; ++m)
            n[m] = i[dt + m];
        }
        for (; m < Ke; ++m)
          n[m] = n[m - K];
      }
    }
    t.l = _, t.p = A, t.b = m, t.f = d, _ && (d = 1, t.m = b, t.d = y, t.n = x);
  } while (!d && (u || m < n.length));
  return m != n.length && s ? br(n, 0, m) : n.subarray(0, m);
}, Pf = /* @__PURE__ */ new vt(0), Zt = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, _t = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, Di = function(e, t) {
  return _t(e, t) + _t(e, t + 4) * 4294967296;
};
function Tf(e, t) {
  return $f(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var Ho = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Af = 0;
try {
  Ho.decode(Pf, { stream: !0 }), Af = 1;
} catch {
}
var Ef = function(e) {
  for (var t = "", n = 0; ; ) {
    var i = e[n++], a = (i > 127) + (i > 223) + (i > 239);
    if (n + a > e.length)
      return { s: t, r: br(e, n - 1) };
    a ? a == 3 ? (i = ((i & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023)) : a & 1 ? t += String.fromCharCode((i & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((i & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(i);
  }
};
function gs(e, t) {
  if (t) {
    for (var n = "", i = 0; i < e.length; i += 16384)
      n += String.fromCharCode.apply(null, e.subarray(i, i + 16384));
    return n;
  } else {
    if (Ho)
      return Ho.decode(e);
    var a = Ef(e), o = a.s, n = a.r;
    return n.length && mt(8), o;
  }
}
var Mf = function(e, t) {
  return t + 30 + Zt(e, t + 26) + Zt(e, t + 28);
}, Nf = function(e, t, n) {
  return t ? gs(e) : n ? n(e) : gs(e, !0);
}, Of = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, Lf = function(e, t, n) {
  var i = Zt(e, t + 28), a = Zt(e, t + 30), o = Nf(e.subarray(t + 46, t + 46 + i), Zt(e, t + 8) & 2048, n), r = t + 46 + i, s = zf(e, r, a, _t(e, t + 20), _t(e, t + 24), _t(e, t + 42)), c = s[0], u = s[1], d = s[2];
  return [Zt(e, t + 10), Of(_t(e, t + 12)), c, u, o, r + a + Zt(e, t + 32), _t(e, t + 38), d];
}, zf = function(e, t, n, i, a, o) {
  var r = i == 4294967295, s = a == 4294967295, c = o == 4294967295, u = t + n, d = r + s + c;
  if (d) {
    for (; t + 4 < u; t += 4 + Zt(e, t + 2))
      if (Zt(e, t) == 1)
        return [
          r ? Di(e, t + 4 + 8 * s) : i,
          s ? Di(e, t + 4) : a,
          c ? Di(e, t + 4 + 8 * (s + r)) : o,
          1
        ];
  }
  return [i, a, o, 0];
};
function Rf(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), i = e.length, a = i - 22; _t(e, a) != 101010256; --a)
    (a < 0 || i - a > 65558) && mt(13);
  var o = Zt(e, a + 8), r = _t(e, a + 16);
  if (_t(e, a - 20) == 117853008) {
    var s = Di(e, a - 12);
    _t(e, s) == 101075792 && (o = _t(e, s + 32), r = Di(e, s + 48));
  }
  if (!o)
    return n;
  for (var c = t, u = 0; u < o; ++u) {
    var d = Lf(e, r, c), f = d[0];
    d[1];
    var m = d[2], _ = d[3], y = d[4], b = d[5];
    d[6];
    var x = d[7], E = Mf(e, x);
    r = b, (r > i || E + m > i || f == 8 && _ > m * 1032) && mt(13), f ? f == 8 ? n[y] = Tf(e.subarray(E, E + m), { out: new vt(_) }) : mt(14, "unknown compression type " + f) : n[y] = br(e, E, E + m);
  }
  return n;
}
const Df = new TextDecoder();
function Ce(e) {
  throw new Je({ code: "INVALID_RESPONSE", userMessage: "生图服务未返回有效图片，请查看错误原文", rawDetail: e });
}
const $n = (e, t, n) => String.fromCharCode(...e.subarray(t, t + n));
function Vf(e) {
  let t = 4294967295;
  for (const n of e) {
    t ^= n;
    for (let i = 0; i < 8; i++) t = t >>> 1 ^ (t & 1 ? 3988292384 : 0);
  }
  return (t ^ 4294967295) >>> 0;
}
function ks(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (e[0] === 137 && $n(e, 1, 7) === `PNG\r

`) {
    let n = 8, i = !1, a = !1;
    for (; n + 12 <= e.length; ) {
      const o = t.getUint32(n), r = $n(e, n + 4, 4);
      if ((n + o + 12 > e.length || Vf(e.subarray(n + 4, n + 8 + o)) !== t.getUint32(n + 8 + o)) && Ce("PNG 数据损坏（区块长度或 CRC 错误）"), n === 8 && (r !== "IHDR" || o !== 13 || !t.getUint32(n + 8) || !t.getUint32(n + 12)) && Ce("PNG 缺少有效 IHDR"), i || (i = r === "IDAT"), n += o + 12, r === "IEND") {
        a = o === 0 && n === e.length;
        break;
      }
    }
    return (!i || !a) && Ce("PNG 数据不完整"), { bytes: e, mimeType: "image/png", extension: "png", format: "PNG" };
  }
  if (e[0] === 255 && e[1] === 216 && e[2] === 255) {
    let n = 2, i = !1, a = !1, o = !1;
    for (; n < e.length; ) {
      for (e[n++] !== 255 && Ce("JPEG 区块标记损坏"); e[n] === 255; ) n++;
      const r = e[n++];
      if (r === 217) {
        o = n === e.length;
        break;
      }
      if (r === 1 || r !== void 0 && r >= 208 && r <= 215) continue;
      (r === void 0 || n + 2 > e.length) && Ce("JPEG 数据不完整");
      const s = t.getUint16(n);
      if ((s < 2 || n + s > e.length) && Ce("JPEG 区块长度错误"), r >= 192 && r <= 207 && ![196, 200, 204].includes(r) && ((s < 8 || !t.getUint16(n + 3) || !t.getUint16(n + 5)) && Ce("JPEG 帧尺寸无效"), i = !0), n += s, r === 218)
        for ((!i || s < 6) && Ce("JPEG 扫描区块无效"), a = !0; n < e.length; ) {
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
    return (!i || !a || !o) && Ce("JPEG 数据不完整"), { bytes: e, mimeType: "image/jpeg", extension: "jpg", format: "JPEG" };
  }
  if ($n(e, 0, 4) === "RIFF" && $n(e, 8, 4) === "WEBP") {
    (e.length < 20 || t.getUint32(4, !0) + 8 !== e.length) && Ce("WebP 数据损坏");
    let n = 12, i = !1;
    for (; n + 8 <= e.length; ) {
      const a = $n(e, n, 4), o = t.getUint32(n + 4, !0);
      (a === "ANIM" || a === "ANMF" || a === "VP8X" && e[n + 8] & 2) && Ce("不支持动态 WebP"), (o === 0 || n + 8 + o > e.length) && Ce("WebP 区块损坏"), a === "VP8 " && (o < 10 || $n(e, n + 11, 3) !== "*") && Ce("WebP VP8 帧损坏"), a === "VP8L" && (o < 5 || e[n + 8] !== 47) && Ce("WebP VP8L 帧损坏"), i || (i = a === "VP8 " || a === "VP8L"), n += 8 + o + o % 2;
    }
    return (!i || n !== e.length) && Ce("WebP 缺少有效图像区块"), { bytes: e, mimeType: "image/webp", extension: "webp", format: "WebP" };
  }
}
async function Tn(e, t = {}, n = 0) {
  var i;
  if ((i = t.signal) == null || i.throwIfAborted(), n > 6 && Ce("图片响应嵌套层数过多"), e instanceof ArrayBuffer && (e = new Uint8Array(e)), e instanceof Uint8Array) {
    const a = ks(e);
    if (a) return a;
    if (e[0] === 80 && e[1] === 75 && [3, 5, 6].includes(e[2] ?? -1)) {
      let o;
      try {
        o = Rf(e);
      } catch (r) {
        Ce(`ZIP / ZIP64 解包失败：${String(r)}`);
      }
      for (const r of Object.values(o)) {
        const s = ks(r);
        if (s) return { ...s, format: `ZIP/${s.format}` };
      }
      Ce("ZIP 中没有有效图片");
    }
    e = Df.decode(e);
  }
  if (typeof e == "string") {
    const a = e.trim();
    if ((/^<(!doctype|html|head|body)\b/i.test(a) || /^</.test(a)) && Ce(a), /^[\[{]/.test(a) || a.startsWith('"')) {
      let s;
      try {
        s = JSON.parse(a);
      } catch {
        Ce(a);
      }
      const c = await Tn(s, t, n + 1);
      return { ...c, format: `JSON/${c.format}` };
    }
    if (/^https?:\/\//i.test(a)) {
      const s = await (t.fetcher ?? fetch)(a, { signal: t.signal });
      s.ok || Ce(`图片 URL HTTP ${s.status}: ${await s.text()}`);
      const c = await Tn(await s.arrayBuffer(), t, n + 1);
      return { ...c, format: `URL/${c.format}` };
    }
    const o = /^data:image\/(?:png|jpe?g|webp);base64,([\s\S]+)$/i.exec(a), r = ((o == null ? void 0 : o[1]) ?? a).replace(/\s/g, "");
    if (r.length >= 8 && r.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(r)) {
      let s;
      try {
        s = Uint8Array.from(atob(r), (u) => u.charCodeAt(0));
      } catch {
        Ce(a);
      }
      s[0] === 137 || s[0] === 255 || $n(s, 0, 4) === "RIFF" || $n(s, 0, 2) === "PK" || Ce(a);
      const c = await Tn(s, t, n + 1);
      return { ...c, format: `${o ? "DataURL" : "Base64"}/${c.format}` };
    }
    Ce(a || "响应为空");
  }
  if (typeof e == "object" && e !== null) {
    if (Array.isArray(e))
      return e.length || Ce("图片数组为空"), Tn(e[0], t, n + 1);
    const a = e;
    (a.error || a.errors || a.message && !a.image && !a.data && !a.images && !a.base64 && !a.b64_json && !a.url) && Ce(JSON.stringify(a));
    for (const o of ["b64_json", "base64", "image", "url", "data", "images"])
      if (a[o] !== void 0) return Tn(a[o], t, n + 1);
    Ce(JSON.stringify(a));
  }
  Ce("无法识别生图响应");
}
function dd(e) {
  const t = new URL(e.endpoint);
  if (!["https:", "http:"].includes(t.protocol)) throw new Je({ code: "CONFIG_ERROR", userMessage: "NAI 地址必须为 HTTP(S) URL" });
  const n = t.pathname.replace(/\/+$/, "");
  return e.autoAppendPath && !n.endsWith("/ai/generate-image") && (t.pathname = n + "/ai/generate-image"), t.toString();
}
function Uf(e) {
  return Number.isFinite(e) ? Math.trunc(Math.abs(e)) >>> 0 : 0;
}
function jf() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0];
}
function Hf(e) {
  const t = e.profile.naiParams;
  if (e.connection.type !== "nai" || !t || !hr.includes(t.model)) throw new Je({ code: "CONFIG_ERROR", userMessage: "仅支持清单中的 NAI V4.5 / V5 模型" });
  const n = t.model.startsWith("nai-diffusion-5-"), i = t.model === "nai-diffusion-5-full-medium", a = (t.useCharCaptions ? e.prompt.charCaptions ?? [] : []).slice(0, n ? 22 : 6), o = i ? vr : e.prompt.negative, r = Uf(e.seed), s = [{ x: 0.5, y: 0.5 }];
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
function Za(e, t = 12e4) {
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
function Ff(e) {
  const t = e.trim();
  if (!t || !t.startsWith("{")) return "";
  try {
    const n = JSON.parse(t), i = n.detail && typeof n.detail == "object" ? n.detail : void 0, a = n.error && typeof n.error == "object" ? n.error : void 0, o = (i == null ? void 0 : i.message) ?? n.message ?? (a == null ? void 0 : a.message) ?? (typeof n.detail == "string" ? n.detail : void 0);
    return typeof o == "string" && o.trim() ? o.trim().slice(0, 180) : "";
  } catch {
    return "";
  }
}
async function Xt(e, t) {
  var i, a, o;
  (i = t.signal) == null || i.throwIfAborted();
  let n;
  try {
    n = await fetch(e, t);
  } catch (r) {
    throw (a = t.signal) != null && a.aborted ? r : new Je({ code: "CORS", userMessage: "连接失败：请检查地址、网络与 CORS；直连服务需启用 CORS 或使用反向代理 / ST 代理", rawDetail: String(r), cause: r });
  }
  if ((o = t.signal) == null || o.throwIfAborted(), !n.ok) {
    const r = await n.text(), s = n.headers.get("Retry-After"), c = s === null ? void 0 : /^\d+(?:\.\d+)?$/.test(s) ? Number(s) : Math.max(0, Math.ceil((Date.parse(s) - Date.now()) / 1e3)), u = Ff(r);
    throw new Je({
      code: n.status === 429 ? "RATE_LIMIT" : [401, 403].includes(n.status) ? "AUTH" : "HTTP_ERROR",
      httpStatus: n.status,
      retryAfterSec: Number.isFinite(c) ? c : void 0,
      userMessage: n.status === 429 ? `请求过于频繁${c !== void 0 ? `，请等待 ${c} 秒后手动重试` : "，请稍后手动重试"}` : [401, 403].includes(n.status) ? "鉴权失败，请检查 API Key 与访问权限" : `服务返回 HTTP ${n.status}${u ? `：${u}` : ""}`,
      rawDetail: r
    });
  }
  return n;
}
function Xa(e, t) {
  return t.signal.aborted ? new Je({ code: t.isTimedOut() ? "TIMEOUT" : "CANCELLED", userMessage: t.isTimedOut() ? "请求超时，未自动重试" : "任务已取消", cause: e }) : e instanceof Je ? e : new Je({ code: "INVALID_RESPONSE", userMessage: "服务响应处理失败", rawDetail: String(e), cause: e });
}
async function Bf(e) {
  var a;
  const t = Hf(e), n = dd(e.connection), i = Za(e.signal, e.connection.timeoutMs);
  try {
    (a = e.onPayloadReady) == null || a.call(e, t, n);
    const o = await Xt(n, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.secret}` }, body: JSON.stringify(t), signal: i.signal }), r = await Tn(await o.arrayBuffer(), { signal: i.signal, fetcher: Xt });
    return i.signal.throwIfAborted(), { ...r, responseFormat: r.format, seed: t.parameters.seed, ...e.dimensions, payloadSent: t, endpoint: n };
  } catch (o) {
    throw Xa(o, i);
  } finally {
    i.dispose();
  }
}
function xr(e) {
  if (typeof e != "string" || !e || e !== e.trim() || e.startsWith("//") || /[\\?#\x00-\x1f]/.test(e) || /^(?:data:|blob:|https?:)/i.test(e)) return !1;
  let t;
  try {
    t = decodeURIComponent(e);
  } catch {
    return !1;
  }
  return t.split("/").some((n) => n === ".." || n === ".") || /[\\?#\x00-\x1f]/.test(t) ? !1 : /^\/?(?:user\/)?images\/.+\.(?:png|jpe?g|webp)$/i.test(t);
}
function Jf(e) {
  const t = [];
  for (let n = 0; n < e.length; n += 32768) t.push(String.fromCharCode(...e.subarray(n, n + 32768)));
  return btoa(t.join(""));
}
async function Kf(e, t = {}) {
  var o, r;
  if ((o = t.signal) == null || o.throwIfAborted(), !e.bytes.length) throw new Error("不能上传空图片");
  const i = await (await Xt("/api/images/upload", {
    method: "POST",
    headers: { ...t.headers ?? kr(), "Content-Type": "application/json" },
    signal: t.signal,
    body: JSON.stringify({ image: Jf(e.bytes), format: e.extension, filename: t.filename ?? `inkframe-${crypto.randomUUID()}.${e.extension}`, ch_name: t.characterName ?? "Inkframe" })
  })).json();
  (r = t.signal) == null || r.throwIfAborted();
  const a = i && typeof i == "object" && "path" in i ? i.path : void 0;
  if (typeof a != "string" || !xr(a)) throw new Je({ code: "INVALID_RESPONSE", userMessage: "图片上传成功响应中缺少有效服务端路径", rawDetail: JSON.stringify(i) });
  return a;
}
function Qt(e) {
  return String(e.swipe_id ?? 0);
}
function cd(e, t = !1) {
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
function en(e, t = Qt(e), n = !1) {
  const i = cd(e, n);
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
function hs(e, t) {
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
function Wf(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return !1;
  const t = e;
  return t.version === 1 && !!t.bySwipe && typeof t.bySwipe == "object" && !Array.isArray(t.bySwipe);
}
function Gf(e, t) {
  var o;
  if (!Number.isSafeInteger(t) || t < 0) return !1;
  const n = /* @__PURE__ */ new Set();
  let i = !1;
  const a = cd(e);
  if (a && (n.add(a), i = hs(a, t) || i), Array.isArray(e.swipe_info))
    for (const r of e.swipe_info) {
      const s = (o = r == null ? void 0 : r.extra) == null ? void 0 : o.inkframe;
      Wf(s) && !n.has(s) && (n.add(s), i = hs(s, t) || i);
    }
  return i;
}
function ud(e, t, n = Qt(e)) {
  const i = en(e, n, !0);
  if (i.annotations.some((a) => a.id === t.id)) throw new Error("标注 id 已存在");
  for (const a of t.candidates) if (!xr(a.path)) throw new Error("候选图片必须使用酒馆服务端相对路径");
  i.annotations.push(t);
}
function qf(e, t, n = Qt(e)) {
  const i = en(e, n);
  if (!i) return !1;
  const a = i.annotations.findIndex((o) => o.id === t);
  return a < 0 ? !1 : (i.annotations.splice(a, 1), !0);
}
function Yf(e, t) {
  if (!xr(t.path)) throw new Error("候选图片必须先保存到酒馆服务端，禁止 Base64");
  e.candidates.some((n) => n.id === t.id) || (e.candidates.push(t), !e.selectedCandidateId && !e.manuallyHidden && (e.selectedCandidateId = t.id));
}
function Zf(e, t) {
  if (t !== null && !e.candidates.some((n) => n.id === t)) throw new Error("候选图片不存在");
  e.selectedCandidateId = t, e.manuallyHidden = t === null;
}
async function Xf(e = It()) {
  if (e.saveChatConditional) await e.saveChatConditional();
  else if (e.saveChat) await e.saveChat();
  else throw new Error("酒馆未提供聊天保存接口");
}
function Qf(e) {
  let t = null, n = null;
  const i = (c) => {
    if (c.button !== 0) return;
    const u = e.tokenAt(c.target);
    u && (c.preventDefault(), !u.element.dataset.inkAnnId && (t = n = u.index, e.preview(t, n)));
  }, a = (c) => {
    if (t === null) return;
    const u = e.tokenAt(c.target);
    u && (n = u.index, e.preview(t, n));
  }, o = () => {
    t !== null && n !== null && e.addRange(t, n), t = n = null, e.preview(null);
  }, r = (c) => {
    const u = e.tokenAt(c.target);
    u && e.selectExisting(u);
  };
  e.root.addEventListener("mousedown", i), e.root.addEventListener("mouseover", a), e.root.addEventListener("mousemove", a), e.root.addEventListener("click", r);
  const s = e.root.ownerDocument;
  return s.addEventListener("mouseup", o), () => {
    e.root.removeEventListener("mousedown", i), e.root.removeEventListener("mouseover", a), e.root.removeEventListener("mousemove", a), e.root.removeEventListener("click", r), s.removeEventListener("mouseup", o);
  };
}
function ep(e, t = {}) {
  let n, i;
  const a = () => {
    clearTimeout(i), i = void 0;
  }, o = (d) => d.preventDefault(), r = (d) => {
    if (a(), n = void 0, d.touches.length !== 1) return;
    const f = d.touches[0], m = e.tokenAt(d.target);
    m && (n = { id: f.identifier, x: f.clientX, y: f.clientY, token: m, moved: !1, long: !1 }, i = setTimeout(() => {
      var _;
      !n || n.moved || (n.long = !0, !e.selectExisting(m) && (e.setRangeAnchor(m.index), e.preview(m.index, m.index), (_ = navigator.vibrate) == null || _.call(navigator, 15)));
    }, t.longPressMs ?? 200));
  }, s = (d) => {
    if (!n) return;
    const f = Array.from(d.touches).find((m) => m.identifier === n.id);
    (!f || d.touches.length !== 1 || Math.hypot(f.clientX - n.x, f.clientY - n.y) > 10) && (n.moved = !0, a(), n.long && (e.setRangeAnchor(null), e.preview(null)));
  }, c = (d) => {
    a();
    const f = n;
    if (n = void 0, !f || f.moved || !Array.from(d.changedTouches).some((_) => _.identifier === f.id) || (d.preventDefault(), f.long || e.selectExisting(f.token))) return;
    const m = e.getRangeAnchor();
    if (m !== null)
      e.addRange(m, f.token.index), e.setRangeAnchor(null), e.preview(null);
    else if (t.rangeMode)
      e.setRangeAnchor(f.token.index), e.preview(f.token.index, f.token.index);
    else {
      const _ = e.tokens.filter((y) => y.sentIndex === f.token.sentIndex);
      e.addRange(_[0].index, _.at(-1).index, !0);
    }
  }, u = () => {
    a(), n = void 0, e.setRangeAnchor(null), e.preview(null);
  };
  return e.root.addEventListener("contextmenu", o), e.root.addEventListener("selectstart", o), e.root.addEventListener("touchstart", r, { passive: !0 }), e.root.addEventListener("touchmove", s, { passive: !0 }), e.root.addEventListener("touchend", c, { passive: !1 }), e.root.addEventListener("touchcancel", u), () => {
    u(), e.root.removeEventListener("contextmenu", o), e.root.removeEventListener("selectstart", o), e.root.removeEventListener("touchstart", r), e.root.removeEventListener("touchmove", s), e.root.removeEventListener("touchend", c), e.root.removeEventListener("touchcancel", u);
  };
}
const De = /* @__PURE__ */ jt({
  active: !1,
  chatId: "",
  messageId: null,
  swipeId: "",
  inputMode: "desktop",
  selections: [],
  rangeAnchorToken: null
});
let Ue;
const Vi = (e, t) => e.start < t.end && t.start < e.end;
function Qa(e = null, t = e) {
  if (!Ue) return;
  const n = e === null ? -1 : Math.min(e, t ?? e), i = e === null ? -1 : Math.max(e, t ?? e);
  for (const a of Ue.tokens)
    a.element.classList.toggle("ink-highlight-pending", De.selections.some((o) => Vi(a, o)) || a.index >= n && a.index <= i && !a.element.dataset.inkAnnId);
}
function tp(e, t, n = !1) {
  var f, m, _;
  if (!Ue || !Number.isInteger(e) || !Number.isInteger(t)) return;
  const i = Ue.tokens[Math.min(e, t)], a = Ue.tokens[Math.max(e, t)];
  if (!i || !a) return;
  let o = i.start, r = a.end;
  if (!Ue.fullText.slice(o, r).trim()) return;
  const s = /* @__PURE__ */ new Set();
  let c = !0;
  for (; c; ) {
    c = !1;
    for (const y of De.selections) {
      if (s.has(y)) continue;
      const b = n && (y.end <= o && !Ue.fullText.slice(y.end, o).trim() || r <= y.start && !Ue.fullText.slice(r, y.start).trim());
      (Vi({ start: o, end: r }, y) || b) && (o = Math.min(o, y.start), r = Math.max(r, y.end), s.add(y), c = !0);
    }
  }
  if (Ue.saved.some((y) => Vi({ start: o, end: r }, y))) {
    (m = (f = Ue.callbacks).onNotice) == null || m.call(f, "这段文字已有标注，请选择其他片段。");
    return;
  }
  const u = Ue.tokens.filter((y) => Vi(y, { start: o, end: r })), d = {
    id: ((_ = [...s][0]) == null ? void 0 : _.id) ?? crypto.randomUUID(),
    start: o,
    end: r,
    tokenStart: u[0].index,
    tokenEnd: u.at(-1).index,
    anchor: Yl(Ue.fullText, o, r),
    preview: Ue.fullText.slice(o, r)
  };
  return De.selections = [...De.selections.filter((y) => !s.has(y)), d].sort((y, b) => y.start - b.start), Qa(), d;
}
function np(e) {
  De.selections = De.selections.filter((t) => t.id !== e), Qa();
}
function ip() {
  De.selections = [], De.rangeAnchorToken = null, Qa();
}
function ap(e, t, n, i = {}) {
  var R, j, D;
  un();
  const a = It(), o = (R = a.chat) == null ? void 0 : R[e];
  if (!o) throw new Error("消息不存在");
  const r = t.matches(".mes_text") ? t : t.querySelector(".mes_text");
  if (!r) throw new Error("消息正文容器不存在");
  const s = Yt(a), c = Qt(o);
  if (i.chatId !== void 0 && i.chatId !== s || i.swipeId !== void 0 && i.swipeId !== c) return;
  const { text: u, segments: d } = Ql(r), f = o.mes, m = d.map((M) => ({ ...M, wrappers: [] })), _ = [];
  let y = 0, b = !1, x = 0, E = 0;
  for (const M of m) {
    (M.paragraphIndex !== E || u.slice(x, M.start).includes(`
`)) && (b = !0);
    let te = M.start;
    const H = r.ownerDocument.createDocumentFragment(), F = M.node.data.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{Script=Latin}\p{N}_]+(?:['’][\p{Script=Latin}\p{N}_]+)*|\s+|[^\s]/gu) ?? [];
    for (const ee of F) {
      b && !/^[\s”’"'」』）)\]】]+$/.test(ee) && (y++, b = !1);
      const oe = r.ownerDocument.createElement("span");
      oe.className = "ink-token", oe.textContent = ee;
      const I = { element: oe, index: _.length, start: te, end: te + ee.length, sentIndex: y };
      Object.assign(oe.dataset, { inkTok: String(I.index), inkSent: String(y), inkStart: String(I.start), inkEnd: String(I.end) }), _.push(I), M.wrappers.push(oe), H.append(oe), te = I.end, /[.!?。！？\n]/u.test(ee) && (b = !0);
    }
    M.node.replaceWith(H), x = M.end, E = M.paragraphIndex;
  }
  const L = [];
  for (const M of ((j = en(o, c)) == null ? void 0 : j.annotations) ?? []) {
    const te = ai(u, M.anchor), H = te.status === "orphaned" ? ai(f, M.anchor) : te;
    if (H.status !== "orphaned") {
      L.push({ ...H, id: M.id });
      for (const F of _.filter((ee) => Vi(ee, H)))
        F.element.classList.add("ink-highlight-saved"), F.element.dataset.inkAnnId = M.id;
    }
  }
  Ue = { root: r, fullText: u, expectedMessageText: f, tokens: _, originals: m, saved: L, callbacks: n, cleanup: () => {
  }, style: r.getAttribute("style"), hadClass: r.classList.contains("ink-annotating") }, r.classList.add("ink-annotating"), r.style.setProperty("user-select", "none"), r.style.setProperty("-webkit-user-select", "none"), r.style.setProperty("-webkit-touch-callout", "none"), Object.assign(De, { active: !0, chatId: s, messageId: e, swipeId: c, inputMode: i.inputMode ?? ((D = window.matchMedia) != null && D.call(window, "(pointer: coarse)").matches ? "mobile" : "desktop"), selections: [], rangeAnchorToken: null });
  const V = {
    root: r,
    tokens: _,
    tokenAt: (M) => {
      const te = M instanceof Element ? M.closest(".ink-token") : null;
      return te && r.contains(te) ? _.find((H) => H.element === te) : void 0;
    },
    preview: Qa,
    addRange: tp,
    selectExisting: (M) => {
      var H;
      const te = M.element.dataset.inkAnnId;
      return te ? ((H = n.onSelectExisting) == null || H.call(n, te), !0) : !1;
    },
    getRangeAnchor: () => De.rangeAnchorToken,
    setRangeAnchor: (M) => {
      De.rangeAnchorToken = M;
    }
  }, N = De.inputMode === "mobile" ? ep(V, { rangeMode: i.rangeMode }) : Qf(V), $ = (M) => {
    M.key === "Escape" && !M.isComposing && (M.preventDefault(), un());
  };
  r.ownerDocument.addEventListener("keydown", $), Ue.cleanup = () => {
    N(), r.ownerDocument.removeEventListener("keydown", $);
  };
}
function un() {
  var t;
  const e = Ue;
  if (e) {
    e.cleanup();
    for (const { node: n, wrappers: i } of e.originals) {
      (t = i[0]) == null || t.replaceWith(n);
      for (const a of i.slice(1)) a.remove();
    }
    e.hadClass || e.root.classList.remove("ink-annotating"), e.root.className || e.root.removeAttribute("class"), e.style === null ? e.root.removeAttribute("style") : e.root.setAttribute("style", e.style);
  }
  Ue = void 0, Object.assign(De, { active: !1, chatId: "", messageId: null, swipeId: "", inputMode: "desktop", selections: [], rangeAnchorToken: null });
}
async function op() {
  if (!Ue || De.messageId === null) return;
  const e = Ue.callbacks.onConfirm, t = {
    chatId: De.chatId,
    messageId: De.messageId,
    swipeId: De.swipeId,
    expectedMessageText: Ue.expectedMessageText,
    domText: Ue.fullText,
    selections: De.selections.map((n) => ({ ...n, anchor: { ...n.anchor } }))
  };
  un(), t.selections.length && await e(t);
}
const Ge = /* @__PURE__ */ jt(/* @__PURE__ */ new Map());
function Ht(e) {
  return JSON.stringify([e.chatId, e.messageId, e.swipeId, e.annotationId]);
}
function Pa(e, t, n, i = {}) {
  const a = Ht(e), o = Ge.get(a);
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
  return Ge.set(a, r), r;
}
function yi(e, t) {
  var n;
  return ((n = Ge.get(Ht(e))) == null ? void 0 : n.runToken) === t;
}
function rp(e, t, n, i) {
  const a = Ht(e), o = Ge.get(a);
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
  return Ge.set(a, r), r;
}
function pn(e, t, n) {
  const i = Ge.get(Ht(e));
  return !i || i.runToken !== t ? !1 : (Object.assign(i, n), !0);
}
function sp(e) {
  const t = Ht(e), n = Ge.get(t);
  n && (n.pendingCandidate = void 0, n.pendingDraft = void 0, n.phase === "error" && n.failedPhase === "saving" && Ge.delete(t));
}
function Ct(e, t) {
  return yi(e, t) ? Ge.delete(Ht(e)) : !1;
}
function si(e) {
  var n;
  const t = Ge.get(Ht(e));
  t && (Ge.delete(t.key), (n = t.cancel) == null || n.call(t));
}
function Fo(e) {
  for (const t of [...Ge.values()]) (e === void 0 || t.target.chatId === e) && si(t.target);
}
const _o = "阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。", lp = [
  { id: "nai-columns", name: "NAI V4.5/V5 分栏预设", builtin: !0, targetHint: "nai", systemRules: "为 NovelAI V4.5/V5 编写英文 Danbooru 标签。basePrompt 只写公共场景、构图与光线。每个角色单独放入 characters，使用 characterRef 引用名录角色；dynamicOverride 写本次服装、表情和动作，非空时会完全替换默认动态。不得猜测画幅。V4.5 最多 6 个角色，V5 最多 22 个角色。", extraRules: "", contextTemplate: _o },
  { id: "anima-hybrid", name: "ComfyUI Anima 混合预设", builtin: !0, targetHint: "anima", systemRules: "为 Anima 生成英文标签 basePrompt 与补充镜头关系的英文自然语言 nlPrompt。角色放入 characters，使用 characterRef；dynamicOverride 描述本次动态并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: _o },
  { id: "moss-natural", name: "ComfyUI Moss 自然语言预设", builtin: !0, targetHint: "moss", systemRules: "为 Moss 编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: _o }
], dp = [
  { id: "default-style", name: "默认画风", builtin: !0, positivePrefix: "very aesthetic, masterpiece", positiveSuffix: "no text", negativePrompt: vr }
], cp = [
  { id: "llm-default", name: "独立提示词 API", mode: "custom", baseUrl: "", model: "", stream: !0, temperature: 0.7, maxTokens: 2048, timeoutMs: 12e4 }
], up = [
  { id: "nai-official", type: "nai", name: "NovelAI 官方", endpoint: "https://image.novelai.net", autoAppendPath: !0, timeoutMs: 12e4 },
  { id: "comfy-default", type: "comfyui", name: "ComfyUI", channel: "st_proxy", endpoint: "http://127.0.0.1:8188", timeoutMs: 12e4 }
], fp = [
  { id: "nai-5", name: "NAI V5", backendType: "nai", connectionId: "nai-official", promptMode: "tags", llmPresetId: "nai-columns", defaultStylePresetId: "default-style", defaultSize: "portrait", naiParams: { model: "nai-diffusion-5-full", steps: 23, scale: 5, cfgRescale: 0, sampler: "k_euler_ancestral", noiseSchedule: "karras", useCharCaptions: !0 } },
  { id: "comfy-anima", name: "ComfyUI Anima", backendType: "comfyui", connectionId: "comfy-default", promptMode: "hybrid", llmPresetId: "anima-hybrid", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } },
  { id: "comfy-moss", name: "ComfyUI Moss", backendType: "comfyui", connectionId: "comfy-default", promptMode: "natural", llmPresetId: "moss-natural", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } }
];
function Ta() {
  return JSON.parse(JSON.stringify({ version: 1, theme: "auto", showFloatingBall: !1, activeLlmConnectionId: "llm-default", activeProfileId: "nai-5", contextPreviousMessages: 1, autoSelectOnAssistantMessage: !1, autoSelectMaxSentences: 2, autoGenerateAfterPrompt: !1, llmConnections: cp, imageConnections: up, profiles: fp, llmPresets: lp, stylePresets: dp, globalCharacters: [] }));
}
const fd = "inkframe_secrets_v1", li = "(?:x[_-]?api[_-]?key|api[_-]?key|x[_-]?auth[_-]?token|authorization|proxy[_-]?password|password|secrets?|token|access[_-]?token|refresh[_-]?token|auth[_-]?value|cookie|set[_-]?cookie)", pp = new RegExp(`^${li}$`, "i"), mp = new RegExp(`(?:^|[^A-Za-z0-9_-])${li}["']?\\s*:`, "i"), gp = new RegExp(`(["'])(${li})\\1(\\s*:\\s*)(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|[^,\\s}\\]]+)`, "gi"), kp = new RegExp(`(\\\\"${li}\\\\"\\s*:\\s*\\\\")[\\s\\S]*?(?=\\\\")`, "gi"), hp = new RegExp(`((?:^|[^A-Za-z0-9_-])${li}\\s*:[ \\t]*)([^\\r\\n<>]+)`, "gi"), vp = new RegExp(`([?&](?:${li}|key)=)[^&#\\s"'<>]*`, "gi"), bp = new RegExp(`https?:\\/\\/[^/@\\s]+@|[?&](?:${li}|key)=`, "i"), xp = /\bBearer\s+[^\s"'<>;,}]+|\b(?:sk|pst)-[A-Za-z0-9_.-]+/i;
function ia() {
  const e = localStorage.getItem(fd);
  if (e === null) return {};
  const t = JSON.parse(e);
  if (!t || typeof t != "object" || Array.isArray(t) || Object.values(t).some((n) => typeof n != "string")) throw new Error("本地密钥库格式无效");
  return t;
}
function Aa(e) {
  return ia()[e] ?? "";
}
function pd(e, t) {
  const n = ia();
  t.trim() ? Object.defineProperty(n, e, { value: t.trim(), enumerable: !0, configurable: !0, writable: !0 }) : delete n[e], localStorage.setItem(fd, JSON.stringify(n));
}
function md(e) {
  pd(e, "");
}
function gd(e) {
  return pp.test(e);
}
function ri(e) {
  const t = e.replace(/\\u([a-f0-9]{4})/gi, (n, i) => String.fromCharCode(parseInt(i, 16))).replace(/\\(["'])/g, "$1");
  return mp.test(t) || bp.test(t) || xp.test(t);
}
function yr(e) {
  const t = Object.values(ia()).filter(Boolean).sort((o, r) => r.length - o.length), n = /* @__PURE__ */ new WeakSet(), i = (o) => {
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
    return o.replace(kp, "$1***").replace(gp, (r, s, c, u) => `${s}${c}${s}${u}"***"`).replace(hp, "$1***").replace(/\bBearer\s+[^\s"'<>;,}]+/gi, "Bearer ***").replace(/\b(?:sk|pst)-[A-Za-z0-9_.-]+/g, "***").replace(/(https?:\/\/)[^/@\s]+@/gi, "$1***@").replace(vp, "$1***");
  }, a = (o) => {
    if (typeof o == "string") return i(o);
    if (!o || typeof o != "object") return o;
    if (n.has(o)) return "[Circular]";
    n.add(o);
    const r = Array.isArray(o) ? o.map(a) : Object.fromEntries(Object.entries(o).map(([s, c]) => [s, gd(s) ? "***" : a(c)]));
    return n.delete(o), r;
  };
  return a(e);
}
const wr = {
  llm: "llm:",
  nai: "nai:",
  comfyui: "comfy:"
};
function Gn(e) {
  return `${wr.llm}${e}`;
}
function qn(e) {
  return `${wr.nai}${e}`;
}
function Yn(e) {
  return `${wr.comfyui}${e}`;
}
function eo(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error(`${t} 必须为对象`);
  return e;
}
function Et(e, t, n) {
  const i = eo(e, n);
  return Object.fromEntries(t.filter((a) => i[a] !== void 0).map((a) => [a, i[a]]));
}
function at(e, t) {
  if (typeof e != "string") throw new Error(`${t} 必须为字符串`);
}
function Cn(e, t) {
  if (typeof e != "boolean") throw new Error(`${t} 必须为布尔值`);
}
function ut(e, t, n) {
  if (!t.includes(e)) throw new Error(`${n} 取值无效`);
}
function Tt(e, t, n, i, a = !1) {
  if (typeof e != "number" || !Number.isFinite(e) || e < t || e > n || a && !Number.isInteger(e)) throw new Error(`${i} 超出范围`);
}
function Pn(e, t, n) {
  if (!Array.isArray(e)) throw new Error(`${t} 必须为数组`);
  const i = /* @__PURE__ */ new Set();
  return e.map((a) => {
    const o = n(a);
    if (at(o.id, `${t}.id`), at(o.name, `${t}.name`), !o.id || i.has(o.id)) throw new Error(`${t} 存在空或重复 id`);
    return i.add(o.id), o;
  });
}
function Sr(e) {
  const t = Et(e, ["id", "name", "aliases", "briefNote", "staticTraits", "defaultDynamic"], "角色卡");
  if (!Array.isArray(t.aliases) || t.aliases.some((n) => typeof n != "string")) throw new Error("角色 aliases 必须为字符串数组");
  if (t.briefNote !== void 0 && at(t.briefNote, "briefNote"), t.staticTraits = Et(t.staticTraits, ["tags", "natural"], "staticTraits"), at(t.staticTraits.tags, "staticTraits.tags"), at(t.staticTraits.natural, "staticTraits.natural"), t.defaultDynamic !== void 0) {
    t.defaultDynamic = Et(t.defaultDynamic, ["tags", "natural"], "defaultDynamic");
    for (const [n, i] of Object.entries(t.defaultDynamic)) at(i, `defaultDynamic.${n}`);
  }
  return t;
}
function aa(e) {
  const t = { ...Ta(), ...eo(e, "配置") };
  ut(t.version, [1], "version"), ut(t.theme, ["auto", "dark", "light"], "theme");
  for (const n of ["showFloatingBall", "autoSelectOnAssistantMessage", "autoGenerateAfterPrompt"]) Cn(t[n], n);
  for (const n of ["activeLlmConnectionId", "activeProfileId"]) at(t[n], n);
  return Tt(t.contextPreviousMessages, 0, 5, "前文楼数", !0), Tt(t.autoSelectMaxSentences, 1, 5, "自动选句数量", !0), t.llmConnections = Pn(t.llmConnections, "LLM 连接", (n) => {
    const i = Et(n, ["id", "name", "mode", "baseUrl", "model", "stream", "temperature", "maxTokens", "timeoutMs"], "LLM 连接");
    if (ut(i.mode, ["custom", "st_main"], "LLM mode"), at(i.baseUrl, "baseUrl"), at(i.model, "model"), Cn(i.stream, "stream"), ri(i.baseUrl)) throw new Error("LLM 连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return Tt(i.temperature, 0, 2, "temperature"), Tt(i.maxTokens, 1, 1e6, "maxTokens", !0), Tt(i.timeoutMs, 1, 36e5, "timeoutMs", !0), i;
  }), t.imageConnections = Pn(t.imageConnections, "生图连接", (n) => {
    const i = Et(n, ["id", "name", "type", "endpoint", "autoAppendPath", "channel", "authHeaderName", "timeoutMs"], "生图连接");
    if (ut(i.type, ["nai", "comfyui"], "backend"), at(i.endpoint, "endpoint"), Tt(i.timeoutMs, 1, 36e5, "timeoutMs", !0), ri(i.endpoint)) throw new Error("生图连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return i.type === "nai" ? (Cn(i.autoAppendPath, "autoAppendPath"), delete i.channel, delete i.authHeaderName) : (ut(i.channel, ["st_proxy", "direct"], "ComfyUI channel"), i.authHeaderName !== void 0 && at(i.authHeaderName, "authHeaderName"), delete i.autoAppendPath), i;
  }), t.profiles = Pn(t.profiles, "模型方案", (n) => {
    const i = Et(n, ["id", "name", "backendType", "connectionId", "promptMode", "llmPresetId", "defaultStylePresetId", "defaultSize", "defaultCustomWidth", "defaultCustomHeight", "naiParams", "comfyParams"], "方案");
    ut(i.backendType, ["nai", "comfyui"], "backendType"), ut(i.promptMode, ["tags", "hybrid", "natural"], "promptMode"), ut(i.defaultSize, ["portrait", "landscape", "square", "custom"], "defaultSize");
    for (const a of ["connectionId", "llmPresetId", "defaultStylePresetId"]) at(i[a], a);
    for (const a of ["defaultCustomWidth", "defaultCustomHeight"]) i[a] !== void 0 && Tt(i[a], 64, 2048, a, !0);
    if (i.backendType === "nai") {
      const a = Et(i.naiParams, ["model", "steps", "scale", "cfgRescale", "sampler", "noiseSchedule", "useCharCaptions", "varietyBoost", "seed"], "NAI 参数");
      ut(a.model, hr, "NAI 模型"), ut(a.sampler, ["k_euler", "k_euler_ancestral", "k_dpmpp_2s_ancestral", "k_dpmpp_2m", "k_dpmpp_2m_sde", "k_dpmpp_sde", "ddim"], "sampler"), ut(a.noiseSchedule, ["karras", "exponential", "polyexponential"], "noiseSchedule"), Tt(a.steps, 1, 50, "steps", !0), Tt(a.scale, 0, 100, "scale"), Tt(a.cfgRescale, 0, 1, "cfgRescale"), Cn(a.useCharCaptions, "useCharCaptions"), a.seed !== void 0 && Tt(a.seed, 0, Number.MAX_SAFE_INTEGER - 1, "seed", !0), a.varietyBoost !== void 0 && Cn(a.varietyBoost, "varietyBoost"), i.naiParams = a, delete i.comfyParams;
    } else {
      i.comfyParams = Et(i.comfyParams, ["workflowJson"], "ComfyUI 参数");
      const a = i.comfyParams.workflowJson;
      at(a, "workflowJson"), _r(a), delete i.naiParams;
    }
    return i;
  }), t.llmPresets = Pn(t.llmPresets, "LLM 预设", (n) => {
    const i = Et(n, ["id", "name", "builtin", "targetHint", "systemRules", "extraRules", "contextTemplate"], "LLM 预设");
    ut(i.targetHint, ["nai", "anima", "moss", "custom"], "targetHint");
    for (const a of ["systemRules", "extraRules", "contextTemplate"]) at(i[a], a);
    return i.builtin !== void 0 && Cn(i.builtin, "builtin"), i;
  }), t.stylePresets = Pn(t.stylePresets, "画风预设", (n) => {
    const i = Et(n, ["id", "name", "builtin", "positivePrefix", "positiveSuffix", "negativePrompt"], "画风预设");
    for (const a of ["positivePrefix", "positiveSuffix", "negativePrompt"]) at(i[a], a);
    return i.builtin !== void 0 && Cn(i.builtin, "builtin"), i;
  }), t.globalCharacters = Pn(t.globalCharacters, "角色卡", Sr), Et(t, Object.keys(Ta()), "配置");
}
const O = /* @__PURE__ */ jt(Ta()), Ee = /* @__PURE__ */ jt({ version: 1, characters: [] });
function yp(e = xt()) {
  const t = aa((e == null ? void 0 : e.extensionSettings.inkframe) ?? Ta()), n = JSON.parse(JSON.stringify(O));
  return vd(n, t), Object.assign(O, t), hd(e), O;
}
function kd(e = It()) {
  var n;
  const t = aa(O);
  e.extensionSettings.inkframe = t, to(t), (n = e.saveSettingsDebounced) == null || n.call(e);
}
function hd(e = xt()) {
  var i;
  const t = eo(((i = e == null ? void 0 : e.chatMetadata) == null ? void 0 : i.inkframe) ?? { version: 1, characters: [] }, "聊天配置");
  ut(t.version, [1], "聊天 version");
  const n = { version: 1, characters: Pn(t.characters, "聊天角色", Sr) };
  for (const a of ["autoSelectOverride", "autoGenerateOverride"]) t[a] !== void 0 && (Cn(t[a], a), n[a] = t[a]);
  return delete Ee.autoSelectOverride, delete Ee.autoGenerateOverride, Object.assign(Ee, n), Ee;
}
async function wp(e = It()) {
  var t;
  if (!e.chatMetadata) throw new Error("当前没有可保存的聊天元数据");
  e.chatMetadata.inkframe = { version: 1, characters: Pn(Ee.characters, "聊天角色", Sr), ...Ee.autoSelectOverride !== void 0 ? { autoSelectOverride: Ee.autoSelectOverride } : {}, ...Ee.autoGenerateOverride !== void 0 ? { autoGenerateOverride: Ee.autoGenerateOverride } : {} }, await ((t = e.saveMetadata) == null ? void 0 : t.call(e));
}
function _r(e) {
  if (typeof e == "string" && ri(e)) throw new Error("配置含密钥字段或敏感请求头；请在本机密钥栏单独填写");
  if (!(!e || typeof e != "object"))
    for (const [t, n] of Object.entries(e)) {
      if (gd(t)) throw new Error("导入配置含密钥字段；请在本机密钥栏单独填写");
      _r(n);
    }
}
function vs(e = O) {
  return JSON.stringify(aa(e), null, 2);
}
const Sp = [
  "version",
  "llmConnections",
  "imageConnections",
  "profiles",
  "llmPresets",
  "stylePresets",
  "globalCharacters"
];
function bs(e) {
  const t = e.trim().replace(/\/+$/, "");
  try {
    const n = new URL(t);
    return `${n.origin.toLowerCase()}${n.pathname.replace(/\/+$/, "")}`;
  } catch {
    return t.toLowerCase();
  }
}
const Xn = "inkframe_endpoints_v1";
function Bo(e) {
  const t = {};
  for (const n of e.llmConnections)
    t[Gn(n.id)] = `llm|${n.mode}|${bs(n.baseUrl)}`;
  for (const n of e.imageConnections) {
    const i = n.type === "nai" ? qn(n.id) : Yn(n.id), a = n.type === "comfyui" ? `|${n.channel}|${n.authHeaderName ?? ""}` : "";
    t[i] = `${n.type}${a}|${bs(n.endpoint)}`;
  }
  return t;
}
function _p() {
  try {
    const e = localStorage.getItem(Xn);
    if (!e) return {};
    const t = JSON.parse(e);
    return !t || typeof t != "object" || Array.isArray(t) ? {} : t;
  } catch {
    return {};
  }
}
function to(e) {
  const t = ia(), n = Object.keys(t);
  if (!n.length) {
    localStorage.getItem(Xn) !== null && localStorage.removeItem(Xn);
    return;
  }
  const i = Bo(e), a = {};
  for (const o of n)
    i[o] && (a[o] = i[o]);
  Object.keys(a).length ? localStorage.setItem(Xn, JSON.stringify(a)) : localStorage.removeItem(Xn);
}
function vd(e, t) {
  const n = ia(), i = Object.keys(n);
  if (!i.length) {
    localStorage.getItem(Xn) !== null && localStorage.removeItem(Xn);
    return;
  }
  const a = _p(), o = Bo(e), r = Bo(t);
  for (const s of i) {
    const c = a[s] ?? o[s];
    c && (!r[s] || r[s] !== c) && md(s);
  }
  to(t);
}
function Co(e, t) {
  pd(e, t), to(O);
}
function xs(e) {
  md(e), to(O);
}
function Cp(e, t = It()) {
  const n = JSON.parse(e), i = eo(n, "导入配置");
  for (const r of Sp)
    if (!Object.hasOwn(i, r))
      throw new Error("不是完整的 Inkframe 全局配置文件；单条预设请前往「预设库」导入");
  _r(n);
  const a = aa(n), o = JSON.parse(JSON.stringify(O));
  return vd(o, a), Object.assign(O, a), kd(t), O;
}
const Ip = ':host,:host([data-theme="dark"]),[data-theme=dark]{--ink-color-scheme: dark;--ink-bg-base: #16171c;--ink-bg-elevated: #1e2028;--ink-bg-subtle: #252832;--ink-bg-hover: #2c303d;--ink-bg-active: #343949;--ink-bg-glass: rgba(24, 26, 34, .86);--ink-bg-scrim: rgba(11, 12, 16, .72);--ink-text-primary: #ece8e1;--ink-text-secondary: #9b9892;--ink-text-muted: #6e6c67;--ink-text-inverse: #171614;--ink-accent: #d4a359;--ink-accent-hover: #e0b26c;--ink-accent-active: #be8e46;--ink-accent-soft: rgba(212, 163, 89, .14);--ink-accent-soft-hover: rgba(212, 163, 89, .22);--ink-accent-border: rgba(212, 163, 89, .36);--ink-success: #79b48a;--ink-success-soft: rgba(121, 180, 138, .14);--ink-success-border: rgba(121, 180, 138, .34);--ink-warning: #d8a256;--ink-warning-soft: rgba(216, 162, 86, .14);--ink-warning-border: rgba(216, 162, 86, .34);--ink-danger: #d4726a;--ink-danger-hover: #e0837b;--ink-danger-active: #bf615a;--ink-danger-soft: rgba(212, 114, 106, .14);--ink-danger-border: rgba(212, 114, 106, .36);--ink-info: #7ea3c4;--ink-info-soft: rgba(126, 163, 196, .14);--ink-info-border: rgba(126, 163, 196, .34);--ink-border: rgba(255, 255, 255, .08);--ink-border-strong: rgba(255, 255, 255, .16);--ink-border-subtle: rgba(255, 255, 255, .045);--ink-focus-ring: 0 0 0 2px rgba(212, 163, 89, .38);--ink-shadow-sm: 0 2px 8px rgba(0, 0, 0, .24), 0 1px 2px rgba(0, 0, 0, .18);--ink-shadow-md: 0 10px 28px rgba(0, 0, 0, .36), 0 2px 6px rgba(0, 0, 0, .22);--ink-shadow-lg: 0 22px 58px rgba(0, 0, 0, .5), 0 4px 16px rgba(0, 0, 0, .28);--ink-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;--ink-font-serif: Georgia, "Songti SC", "Noto Serif SC", STSong, serif;--ink-font-mono: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;--ink-text-xs: 12px;--ink-text-sm: 13px;--ink-text-base: 14px;--ink-text-md: 15px;--ink-text-lg: 17px;--ink-text-xl: 20px;--ink-space-1: 4px;--ink-space-2: 8px;--ink-space-3: 12px;--ink-space-4: 16px;--ink-space-5: 20px;--ink-space-6: 24px;--ink-radius-xs: 4px;--ink-radius-sm: 7px;--ink-radius-md: 10px;--ink-radius-lg: 14px;--ink-radius-xl: 18px;--ink-radius-pill: 9999px;--ink-ease: cubic-bezier(.22, 1, .36, 1);--ink-duration-fast: .15s;--ink-duration-normal: .19s;--ink-duration-slow: .22s;--ink-touch-min: 44px;--ink-safe-bottom: env(safe-area-inset-bottom, 0px);--ink-z-dropdown: 100;--ink-z-modal: 25000;--ink-z-confirm: 26000;--ink-z-toast: 27000}:host([data-theme="light"]),[data-theme=light]{--ink-color-scheme: light;--ink-bg-base: #faf8f4;--ink-bg-elevated: #f2ede4;--ink-bg-subtle: #ebe4d8;--ink-bg-hover: #e3dacb;--ink-bg-active: #d9cebc;--ink-bg-glass: rgba(250, 248, 244, .88);--ink-bg-scrim: rgba(34, 29, 25, .42);--ink-text-primary: #2b2623;--ink-text-secondary: #686058;--ink-text-muted: #938a80;--ink-text-inverse: #faf8f4;--ink-accent: #9c6e2c;--ink-accent-hover: #875d22;--ink-accent-active: #724d1a;--ink-accent-soft: rgba(156, 110, 44, .11);--ink-accent-soft-hover: rgba(156, 110, 44, .18);--ink-accent-border: rgba(156, 110, 44, .34);--ink-success: #3e7a52;--ink-success-soft: rgba(62, 122, 82, .11);--ink-success-border: rgba(62, 122, 82, .28);--ink-warning: #a66c1f;--ink-warning-soft: rgba(166, 108, 31, .11);--ink-warning-border: rgba(166, 108, 31, .28);--ink-danger: #b54842;--ink-danger-hover: #9f3c37;--ink-danger-active: #8b332e;--ink-danger-soft: rgba(181, 72, 66, .1);--ink-danger-border: rgba(181, 72, 66, .28);--ink-info: #3d5a6c;--ink-info-soft: rgba(61, 90, 108, .11);--ink-info-border: rgba(61, 90, 108, .28);--ink-border: rgba(43, 38, 35, .1);--ink-border-strong: rgba(43, 38, 35, .19);--ink-border-subtle: rgba(43, 38, 35, .06);--ink-focus-ring: 0 0 0 2px rgba(156, 110, 44, .3);--ink-shadow-sm: 0 2px 8px rgba(43, 38, 35, .06), 0 1px 2px rgba(43, 38, 35, .04);--ink-shadow-md: 0 10px 28px rgba(43, 38, 35, .1), 0 2px 6px rgba(43, 38, 35, .06);--ink-shadow-lg: 0 24px 60px rgba(43, 38, 35, .16), 0 6px 16px rgba(43, 38, 35, .08)}:host{all:initial;display:block;color-scheme:var(--ink-color-scheme);font-family:var(--ink-font-sans);font-size:var(--ink-text-base);line-height:1.5;color:var(--ink-text-primary);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}*,*:before,*:after{box-sizing:border-box}button,input,textarea{font-family:inherit;font-size:inherit;color:inherit}@media(prefers-reduced-motion:reduce){:host,:host([data-theme="dark"]),:host([data-theme="light"]),[data-theme=dark],[data-theme=light]{--ink-duration-fast: .01ms;--ink-duration-normal: .01ms;--ink-duration-slow: .01ms}*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}', $p = '::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--ink-border-strong);border-radius:var(--ink-radius-pill)}::-webkit-scrollbar-thumb:hover{background:var(--ink-text-muted)}.ink-icon{display:inline-block;flex-shrink:0;vertical-align:middle;pointer-events:none}@keyframes ink-spin{to{transform:rotate(360deg)}}.ink-spinner{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.75px solid currentColor;border-right-color:transparent;animation:ink-spin .68s linear infinite;flex-shrink:0}.ink-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;border-radius:var(--ink-radius-sm);font-weight:500;letter-spacing:.01em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;text-decoration:none;background:transparent;color:var(--ink-text-primary);transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-btn:active:not(:disabled){transform:translateY(.5px)}.ink-btn:disabled{opacity:.46;cursor:not-allowed}.ink-btn--sm{height:30px;padding:0 11px;font-size:var(--ink-text-xs);border-radius:var(--ink-radius-sm)}.ink-btn--md{height:36px;padding:0 15px;font-size:var(--ink-text-sm);border-radius:var(--ink-radius-sm)}.ink-btn--icon.ink-btn--sm{width:30px;padding:0}.ink-btn--icon.ink-btn--md{width:36px;padding:0}.ink-btn--primary{background:var(--ink-accent);color:var(--ink-text-inverse);border-color:transparent;box-shadow:0 1px 2px #00000029}.ink-btn--primary:hover:not(:disabled){background:var(--ink-accent-hover)}.ink-btn--primary:active:not(:disabled){background:var(--ink-accent-active)}.ink-btn--secondary{background:var(--ink-bg-subtle);color:var(--ink-text-primary);border-color:var(--ink-border)}.ink-btn--secondary:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-btn--secondary:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--ghost{background:transparent;color:var(--ink-text-secondary);border-color:transparent}.ink-btn--ghost:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-btn--ghost:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--danger{background:var(--ink-danger-soft);color:var(--ink-danger);border-color:var(--ink-danger-border)}.ink-btn--danger:hover:not(:disabled){background:var(--ink-danger);color:#fff;border-color:var(--ink-danger)}.ink-btn--danger:active:not(:disabled){background:var(--ink-danger-active)}.ink-btn--capsule{border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border-color:var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-sm)}.ink-btn--capsule:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-accent-border)}.ink-btn--loading{cursor:progress}.ink-field{display:flex;flex-direction:column;gap:6px;width:100%}.ink-field-label{display:inline-flex;align-items:center;gap:6px;font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);letter-spacing:.02em}.ink-field-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;min-height:16px}.ink-field-hint{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.45}.ink-field-error{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.45}.ink-field-count{margin-left:auto;flex-shrink:0;font-size:11px;font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-input-wrap{display:flex;align-items:center;gap:8px;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-input-wrap--sm{min-height:32px}.ink-input-wrap--md{min-height:38px}.ink-input-wrap:hover:not(.ink-input-wrap--disabled){border-color:var(--ink-border-strong)}.ink-input-wrap:focus-within:not(.ink-input-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-input-wrap--error,.ink-input-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-input-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-input{flex:1;min-width:0;width:100%;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.45;padding:6px 0}.ink-input::placeholder{color:var(--ink-text-muted)}.ink-input:disabled{cursor:not-allowed}.ink-input-affix{display:inline-flex;align-items:center;color:var(--ink-text-muted);flex-shrink:0}.ink-input-toggle{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:-4px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-input-toggle:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-input-toggle:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap{display:flex;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-textarea-wrap:hover:not(.ink-textarea-wrap--disabled){border-color:var(--ink-border-strong)}.ink-textarea-wrap:focus-within:not(.ink-textarea-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap--error,.ink-textarea-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-textarea-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-textarea{width:100%;min-width:0;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.55;padding:9px 11px}.ink-textarea::placeholder{color:var(--ink-text-muted)}.ink-textarea--mono{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);line-height:1.6}.ink-textarea--resize-none{resize:none}.ink-textarea--resize-vertical{resize:vertical}.ink-select{position:relative;width:100%}.ink-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;background:var(--ink-bg-subtle);color:var(--ink-text-primary);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-select-trigger--sm{min-height:32px;font-size:var(--ink-text-xs)}.ink-select-trigger--md{min-height:38px;font-size:var(--ink-text-sm)}.ink-select-trigger:hover:not(:disabled){border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-select-trigger:focus-visible,.ink-select-trigger--open{outline:none;border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-select-trigger--error{border-color:var(--ink-danger-border)}.ink-select-trigger:disabled{opacity:.5;cursor:not-allowed}.ink-select-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-placeholder{color:var(--ink-text-muted)}.ink-select-chevron{color:var(--ink-text-muted);transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-select-trigger--open .ink-select-chevron{transform:rotate(180deg);color:var(--ink-accent)}.ink-select-menu{position:absolute;top:calc(100% + 5px);left:0;right:0;z-index:var(--ink-z-dropdown);max-height:272px;overflow-y:auto;padding:5px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-md);box-shadow:var(--ink-shadow-md)}.ink-select-group-label{padding:7px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-text-muted);-webkit-user-select:none;user-select:none}.ink-select-group-label:not(:first-child){margin-top:4px;padding-top:9px;border-top:1px solid var(--ink-border-subtle)}.ink-select-option{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 9px;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-primary);text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-select-option--active:not(.ink-select-option--disabled),.ink-select-option:hover:not(.ink-select-option--disabled){background:var(--ink-bg-hover)}.ink-select-option--selected{background:var(--ink-accent-soft)}.ink-select-option--selected:hover:not(.ink-select-option--disabled),.ink-select-option--selected.ink-select-option--active:not(.ink-select-option--disabled){background:var(--ink-accent-soft-hover)}.ink-select-option--disabled{opacity:.42;cursor:not-allowed}.ink-select-option-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-select-option-label{font-size:var(--ink-text-sm);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option--selected .ink-select-option-label{color:var(--ink-accent);font-weight:500}.ink-select-option-subtitle{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option-check{color:var(--ink-accent);flex-shrink:0}.ink-select-empty{padding:14px 10px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-dropdown-enter-active,.ink-dropdown-leave-active{transition:opacity var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease);transform-origin:top center}.ink-dropdown-enter-from,.ink-dropdown-leave-to{opacity:0;transform:translateY(-4px) scale(.985)}.ink-switch{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;width:100%;cursor:pointer;-webkit-user-select:none;user-select:none}.ink-switch--disabled{opacity:.48;cursor:not-allowed}.ink-switch-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-switch-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);line-height:1.4}.ink-switch-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-switch-control{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;cursor:inherit;flex-shrink:0;margin-top:1px}.ink-switch-control:focus-visible .ink-switch-track{box-shadow:var(--ink-focus-ring)}.ink-switch-track{position:relative;display:inline-flex;align-items:center;width:40px;height:22px;padding:2px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-strong);transition:background-color var(--ink-duration-normal) var(--ink-ease),border-color var(--ink-duration-normal) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-switch-track--checked{background:var(--ink-accent);border-color:var(--ink-accent)}.ink-switch-thumb{width:16px;height:16px;border-radius:50%;background:var(--ink-text-secondary);box-shadow:0 1px 3px #00000047;transform:translate(0);transition:transform var(--ink-duration-normal) var(--ink-ease),background-color var(--ink-duration-normal) var(--ink-ease)}.ink-switch-track--checked .ink-switch-thumb{transform:translate(18px);background:var(--ink-text-inverse)}.ink-modal-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-modal);display:flex;align-items:center;justify-content:center;padding:24px;background:var(--ink-bg-scrim);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.ink-modal{position:relative;display:flex;flex-direction:column;width:100%;max-height:min(86vh,820px);background:var(--ink-bg-base);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl);box-shadow:var(--ink-shadow-lg);overflow:hidden;outline:none}.ink-modal--sm{max-width:440px}.ink-modal--md{max-width:620px}.ink-modal--lg{max-width:860px}.ink-modal--xl{max-width:1040px}.ink-modal-handle{display:none}.ink-modal-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px 16px;border-bottom:1px solid var(--ink-border);flex-shrink:0}.ink-modal-heading{display:flex;flex-direction:column;gap:4px;min-width:0}.ink-modal-title{margin:0;font-size:var(--ink-text-lg);font-weight:600;letter-spacing:-.01em;color:var(--ink-text-primary);line-height:1.3}.ink-modal-subtitle{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-modal-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;margin:-4px -6px 0 0;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-modal-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-modal-close:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-modal-body{flex:1;min-height:0;overflow-y:auto;padding:20px 24px}.ink-modal-footer{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 24px 18px;border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated);flex-shrink:0}.ink-modal-enter-active,.ink-modal-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-active .ink-modal,.ink-modal-leave-active .ink-modal,.ink-modal-enter-active .ink-confirm,.ink-modal-leave-active .ink-confirm{transition:transform var(--ink-duration-slow) var(--ink-ease),opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-from,.ink-modal-leave-to{opacity:0}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal,.ink-modal-enter-from .ink-confirm,.ink-modal-leave-to .ink-confirm{opacity:0;transform:translateY(10px) scale(.985)}.ink-confirm-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-confirm);display:flex;align-items:center;justify-content:center;padding:20px;background:var(--ink-bg-scrim);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}.ink-confirm{width:100%;max-width:400px;padding:22px 24px 20px;background:var(--ink-bg-elevated);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-lg);box-shadow:var(--ink-shadow-lg);outline:none}.ink-confirm-header{display:flex;align-items:center;gap:12px;margin-bottom:10px}.ink-confirm-badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);color:var(--ink-accent);flex-shrink:0}.ink-confirm-badge--danger{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-confirm-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-confirm-message{margin:0 0 20px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.6;white-space:pre-wrap}.ink-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px}.ink-toast-region{position:fixed;z-index:var(--ink-z-toast);display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 28px))}.ink-toast-region--top-right{top:18px;right:18px;align-items:flex-end}.ink-toast-region--bottom-center{bottom:calc(20px + var(--ink-safe-bottom));left:50%;transform:translate(-50%);align-items:center}.ink-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;min-width:220px;max-width:100%;padding:10px 12px 10px 14px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--ink-shadow-md)}.ink-toast--info{border-color:var(--ink-info-border)}.ink-toast--success{border-color:var(--ink-success-border)}.ink-toast--warning{border-color:var(--ink-warning-border)}.ink-toast--error{border-color:var(--ink-danger-border)}.ink-toast-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.ink-toast--info .ink-toast-icon{color:var(--ink-info)}.ink-toast--success .ink-toast-icon{color:var(--ink-success)}.ink-toast--warning .ink-toast-icon{color:var(--ink-warning)}.ink-toast--error .ink-toast-icon{color:var(--ink-danger)}.ink-toast-message{flex:1;min-width:0;font-size:var(--ink-text-sm);line-height:1.4;word-break:break-word}.ink-toast-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-toast-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-toast-enter-active,.ink-toast-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-toast-enter-from,.ink-toast-leave-to{opacity:0;transform:translateY(-6px) scale(.96)}.ink-tabs{position:relative;display:flex}.ink-tabs--horizontal{flex-direction:row;align-items:center;gap:4px;border-bottom:1px solid var(--ink-border);overflow-x:auto;scrollbar-width:none}.ink-tabs--horizontal::-webkit-scrollbar{display:none}.ink-tabs--vertical{flex-direction:column;align-items:stretch;gap:3px}.ink-tab{position:relative;display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-sm);font-weight:500;white-space:nowrap;cursor:pointer;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab{padding:10px 14px;border-radius:var(--ink-radius-sm) var(--ink-radius-sm) 0 0}.ink-tabs--vertical .ink-tab{justify-content:flex-start;padding:9px 13px;border-radius:var(--ink-radius-sm);text-align:left}.ink-tab:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-tab--active{color:var(--ink-text-primary)}.ink-tabs--vertical .ink-tab--active{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-tab--disabled{opacity:.42;cursor:not-allowed}.ink-tab:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-tabs--horizontal .ink-tab:after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:var(--ink-accent);transform:scaleX(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab--active:after{transform:scaleX(1);opacity:1}.ink-tabs--vertical .ink-tab:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:2.5px;border-radius:0 2px 2px 0;background:var(--ink-accent);transform:scaleY(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--vertical .ink-tab--active:before{transform:scaleY(1);opacity:1}.ink-tab-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.ink-tab-badge{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:11px;font-family:var(--ink-font-mono);line-height:1}.ink-tab--active .ink-tab-badge{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 24px;border:1px dashed var(--ink-border-strong);border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated)}.ink-empty--compact{padding:26px 18px}.ink-empty-medallion{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;margin-bottom:14px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-empty--compact .ink-empty-medallion{width:40px;height:40px;margin-bottom:10px}.ink-empty-title{margin:0 0 6px;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-empty-desc{margin:0;max-width:360px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.55}.ink-empty-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:18px}@media(max-width:768px){.ink-modal-backdrop{align-items:flex-end;padding:0}.ink-modal{max-width:100%;width:100%;height:auto;max-height:90vh;max-height:90dvh;border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0;border-bottom:none}.ink-modal-handle{display:block;width:38px;height:4px;margin:10px auto 2px;border-radius:var(--ink-radius-pill);background:var(--ink-border-strong);flex-shrink:0}.ink-modal-header{padding:12px 18px 14px}.ink-modal-body{padding:16px 18px}.ink-modal-footer{padding:12px 18px calc(14px + var(--ink-safe-bottom))}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal{opacity:1;transform:translateY(100%)}.ink-toast-region--top-right{top:calc(12px + env(safe-area-inset-top,0px));right:auto;bottom:auto;left:50%;transform:translate(-50%);align-items:center}.ink-btn--md,.ink-select-trigger--md,.ink-input-wrap--md,.ink-modal-close{min-height:var(--ink-touch-min)}.ink-btn--icon.ink-btn--md,.ink-modal-close{min-width:var(--ink-touch-min)}.ink-select-option{min-height:var(--ink-touch-min)}}@media(pointer:coarse){.ink-btn,.ink-select-trigger,.ink-select-option,.ink-modal-close,.ink-input-toggle,.ink-toast-close,.ink-tab{min-height:var(--ink-touch-min)}.ink-btn--icon,.ink-modal-close,.ink-input-toggle,.ink-toast-close{min-width:var(--ink-touch-min)}}', Pp = "@keyframes ink-shimmer{0%{background-position:-180% 0}to{background-position:180% 0}}@keyframes ink-card-flash{0%{box-shadow:0 0 #d4a3598c}50%{box-shadow:0 0 0 4px #d4a35947}to{box-shadow:0 0 #d4a35900}}@keyframes ink-cta-pulse{0%,to{box-shadow:0 1px 3px #0000002e,0 0 #d4a35947}50%{box-shadow:0 2px 10px #d4a35942,0 0 0 3px #d4a3591f}}.ink-ann-bar{position:relative;display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(12px + var(--ink-safe-bottom));border-radius:var(--ink-radius-xl);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary)}.ink-ann-bar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-ann-bar-status{display:inline-flex;align-items:center;gap:8px;min-width:0}.ink-ann-bar-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);font-size:var(--ink-text-xs);font-weight:600;letter-spacing:.01em}.ink-ann-bar-hint{font-size:var(--ink-text-xs);color:var(--ink-text-secondary)}.ink-ann-bar-anchor-tip{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:var(--ink-text-xs);line-height:1.35}.ink-ann-bar-anchor-clear{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border:none;border-radius:var(--ink-radius-pill);background:transparent;color:inherit;font-size:11px;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:2px;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-ann-bar-anchor-clear:hover{opacity:.8}.ink-ann-bar-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow-y:auto;padding:2px 0}.ink-ann-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 6px 4px 9px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);color:var(--ink-text-primary);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip:hover{border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-ann-chip-idx{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:50%;background:var(--ink-accent-soft);color:var(--ink-accent);font-size:10px;font-family:var(--ink-font-mono);font-weight:600;flex-shrink:0}.ink-ann-chip-text{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--ink-font-serif);color:var(--ink-text-primary)}.ink-ann-chip-remove{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip-remove:hover{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-ann-chip-remove:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-ann-bar-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-ann-bar-secondary{display:inline-flex;align-items:center;gap:6px}.ink-ann-bar-cta{border-radius:var(--ink-radius-pill);padding-left:16px;padding-right:16px}.ink-ann-bar-cta--ready{animation:ink-cta-pulse 2.4s var(--ink-ease) infinite}.ink-ann-bar-cta--ready:hover:not(:disabled){transform:translateY(-1px)}.ink-card{position:relative;width:100%;max-width:680px;margin:0 auto;border-radius:12px;color:var(--ink-text-primary);transition:box-shadow var(--ink-duration-normal) var(--ink-ease)}.ink-card--flash{animation:ink-card-flash 1.1s var(--ink-ease) 1}.ink-card-orphan-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);color:var(--ink-text-secondary);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-card-quote{display:flex;align-items:baseline;gap:8px;min-width:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-card-quote-mark{width:2px;align-self:stretch;min-height:13px;border-radius:2px;background:var(--ink-accent);opacity:.72;flex-shrink:0}.ink-card-quote-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-card-error{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 14px;margin-bottom:8px;border-radius:11px;background:var(--ink-danger-soft);border:1px solid var(--ink-danger-border);color:var(--ink-text-primary)}.ink-card-error-body{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1}.ink-card-error-icon{color:var(--ink-danger);margin-top:2px;flex-shrink:0}.ink-card-error-content{display:flex;flex-direction:column;gap:3px;min-width:0}.ink-card-error-title{font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-danger)}.ink-card-error-message{font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.5;word-break:break-word}.ink-card-error-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-skeleton{position:relative;display:flex;flex-direction:column;justify-content:space-between;width:100%;max-height:460px;min-height:180px;padding:14px 16px;border-radius:12px;border:1px solid var(--ink-border);background:linear-gradient(110deg,var(--ink-bg-elevated) 24%,var(--ink-bg-subtle) 45%,var(--ink-bg-elevated) 66%);background-size:260% 100%;animation:ink-shimmer 2.1s linear infinite;overflow:hidden;box-shadow:var(--ink-shadow-sm)}.ink-card-skeleton-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.ink-card-skeleton-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;margin:auto 0;padding:16px 0;text-align:center}.ink-card-skeleton-orb{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-card-skeleton-status{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);letter-spacing:.01em}.ink-card-skeleton-meta{font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-card-skeleton-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px}.ink-card-draft{display:flex;flex-direction:column;gap:10px;padding:13px 15px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border);box-shadow:var(--ink-shadow-sm)}.ink-card-draft-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.ink-card-draft-meta{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-draft-summary{margin:0;font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-secondary);line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.ink-card-draft-summary--empty{font-family:var(--ink-font-sans);font-style:italic;color:var(--ink-text-muted)}.ink-card-draft-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}.ink-card-gallery{position:relative;display:flex;justify-content:center;width:100%;border-radius:12px;overflow:hidden;background:var(--ink-bg-elevated);box-shadow:var(--ink-shadow-md)}.ink-card-gallery-figure{position:relative;margin:0;width:100%;display:flex;justify-content:center;align-items:center;background:var(--ink-bg-base)}.ink-card-gallery-img{display:block;width:100%;height:auto;max-height:74vh;object-fit:contain;border-radius:12px;cursor:pointer;user-select:none;-webkit-user-select:none}.ink-card-quote-overlay{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:2}.ink-card-quote-pill{display:inline-flex;align-items:center;gap:6px;max-width:min(82%,440px);padding:4px 10px;border-radius:var(--ink-radius-pill);background:#1011167a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);color:#f2eee8e6;font-family:var(--ink-font-serif);font-size:11px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-card-counter-pill{position:absolute;right:10px;bottom:10px;z-index:2;padding:3px 9px;border-radius:var(--ink-radius-pill);background:#1011168a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:#f2eee8eb;font-family:var(--ink-font-mono);font-size:11px;line-height:1.35;pointer-events:none;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-card-busy-pill{position:absolute;top:42px;left:50%;transform:translate(-50%);z-index:4;display:inline-flex;align-items:center;gap:8px;padding:6px 10px 6px 12px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-accent-border);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary);font-size:var(--ink-text-xs);white-space:nowrap}.ink-card-toolbar{position:absolute;left:50%;bottom:12px;transform:translate(-50%,6px);z-index:3;display:inline-flex;align-items:center;gap:2px;max-width:calc(100% - 20px);padding:4px 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);opacity:0;pointer-events:none;transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-gallery:hover .ink-card-toolbar,.ink-card-gallery:focus-within .ink-card-toolbar,.ink-card-gallery--controls-visible .ink-card-toolbar{opacity:1;pointer-events:auto;transform:translate(-50%)}.ink-card-gallery:hover .ink-card-counter-pill,.ink-card-gallery--controls-visible .ink-card-counter-pill{opacity:.35}.ink-card-tool-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-primary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-tool-btn:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-card-tool-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-card-tool-btn:disabled{opacity:.38;cursor:not-allowed}.ink-card-tool-sep{width:1px;height:16px;margin:0 3px;background:var(--ink-border-strong);flex-shrink:0}.ink-card-tool-count{padding:0 5px;font-family:var(--ink-font-mono);font-size:11px;color:var(--ink-text-secondary);white-space:nowrap;-webkit-user-select:none;user-select:none}.ink-card-hidden{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 13px;border-radius:10px;background:var(--ink-bg-elevated);border:1px dashed var(--ink-border-strong);flex-wrap:wrap}.ink-card-hidden-info{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.ink-card-hidden-meta{font-size:var(--ink-text-xs);color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-card-hidden-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-editor{margin-top:8px;padding:15px 16px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);box-shadow:var(--ink-shadow-sm);display:flex;flex-direction:column;gap:14px}.ink-card-editor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ink-card-size-group{display:flex;flex-direction:column;gap:6px}.ink-card-size-pills{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);width:fit-content;max-width:100%;flex-wrap:wrap}.ink-card-size-pill{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;border:none;border-radius:5px;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-size-pill:hover{color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-card-size-pill--active{background:var(--ink-accent);color:var(--ink-text-inverse)}.ink-card-size-pill--active:hover{background:var(--ink-accent-hover);color:var(--ink-text-inverse)}.ink-card-custom-dims{display:grid;grid-template-columns:repeat(2,minmax(0,140px));gap:10px;margin-top:4px}.ink-card-chars{display:flex;flex-direction:column;gap:8px}.ink-card-char-row{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border)}.ink-card-char-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-card-char-name{display:inline-flex;align-items:center;gap:5px;font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-card-char-note{font-size:11px;color:var(--ink-text-muted)}.ink-card-preview-box{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base);overflow:hidden}.ink-card-preview-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 12px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;text-align:left;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-preview-toggle:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-card-preview-toggle-left{display:inline-flex;align-items:center;gap:7px}.ink-card-preview-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-preview-chevron--open{transform:rotate(180deg)}.ink-card-preview-body{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-card-preview-section{display:flex;flex-direction:column;gap:4px}.ink-card-preview-label{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-text-muted)}.ink-card-preview-code{margin:0;padding:8px 10px;border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-subtle);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word}.ink-card-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--ink-border-subtle)}.ink-card-editor-footer-group{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-lightbox-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) + 40);display:flex;flex-direction:column;background:#0c0d12eb;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#ece8e1;outline:none}.ink-lightbox-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.08);background:#121319b8;flex-shrink:0}.ink-lightbox-title-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.ink-lightbox-counter{padding:3px 9px;border-radius:var(--ink-radius-pill);background:#d4a35929;border:1px solid rgba(212,163,89,.36);color:#e0b26c;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);flex-shrink:0}.ink-lightbox-quote{font-family:var(--ink-font-serif);font-size:var(--ink-text-sm);color:#ece8e1d6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-lightbox-top-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-lightbox-icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;min-width:36px;padding:0 11px;border:1px solid rgba(255,255,255,.14);border-radius:var(--ink-radius-pill);background:#ffffff0f;color:#ece8e1;font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-icon-btn:hover:not(:disabled){background:#ffffff24;border-color:#d4a35973;color:#fff}.ink-lightbox-icon-btn--active{background:#d4a35938;border-color:#d4a35985;color:#e0b26c}.ink-lightbox-icon-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-main{position:relative;flex:1;min-height:0;display:flex;overflow:hidden}.ink-lightbox-stage{position:relative;flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;padding:20px 56px calc(20px + var(--ink-safe-bottom));touch-action:pan-y}.ink-lightbox-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 24px 64px #0000009e;user-select:none;-webkit-user-select:none}.ink-lightbox-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#16171cb8;color:#ece8e1;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-nav:hover{background:#d4a3593d;border-color:#d4a3598f;color:#fff}.ink-lightbox-nav:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-nav--prev{left:14px}.ink-lightbox-nav--next{right:14px}.ink-lightbox-drawer{width:380px;max-width:100%;height:100%;display:flex;flex-direction:column;background:var(--ink-bg-base);color:var(--ink-text-primary);border-left:1px solid var(--ink-border-strong);flex-shrink:0}.ink-lightbox-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--ink-border)}.ink-lightbox-drawer-title{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary)}.ink-lightbox-drawer-body{flex:1;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px}.ink-lightbox-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ink-lightbox-meta-cell{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border)}.ink-lightbox-meta-label{font-size:10.5px;color:var(--ink-text-muted);letter-spacing:.03em}.ink-lightbox-meta-value{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-lightbox-drawer-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px calc(12px + var(--ink-safe-bottom));border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated)}@media(max-width:768px){.ink-card-editor-grid{grid-template-columns:1fr}.ink-card-custom-dims{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-lightbox-main{flex-direction:column}.ink-lightbox-stage{padding:14px 12px}.ink-lightbox-nav--prev{left:8px}.ink-lightbox-nav--next{right:8px}.ink-lightbox-drawer{width:100%;height:56vh;max-height:60dvh;border-left:none;border-top:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0}}@media(pointer:coarse),(max-width:768px){.ink-ann-chip-remove{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min);margin:-10px -6px -10px -2px}.ink-ann-bar-anchor-clear{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-tool-btn{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min)}.ink-card-size-pill{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-preview-toggle{min-height:var(--ink-touch-min)}.ink-lightbox-icon-btn{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}}@media(prefers-reduced-motion:reduce){.ink-card-skeleton,.ink-card--flash,.ink-ann-bar-cta--ready{animation:none!important}}", Tp = ".ink-annotating{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.ink-token{border-radius:3px;cursor:pointer;transition:background-color .15s cubic-bezier(.22,1,.36,1)}.ink-token:hover{background-color:#d4a35924}.ink-highlight-pending{background-color:#d4a35947;border-bottom:1.5px solid rgba(212,163,89,.72);border-radius:3px;padding:0 1px;box-decoration-break:clone;-webkit-box-decoration-break:clone}.ink-highlight-saved{background-color:#9b989229;border-bottom:1px dashed rgba(155,152,146,.55);border-radius:3px;padding:0 1px;cursor:pointer;box-decoration-break:clone;-webkit-box-decoration-break:clone;transition:background-color .16s cubic-bezier(.22,1,.36,1),border-color .16s cubic-bezier(.22,1,.36,1)}.ink-highlight-saved:hover,.ink-highlight-active{background-color:#d4a35938;border-bottom-color:#d4a359bf}.ink-floor-actions{display:inline-flex;align-items:center;gap:2px}.ink-floor-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:6px;background:transparent;color:inherit;opacity:.72;cursor:pointer;transition:opacity .15s cubic-bezier(.22,1,.36,1),background-color .15s cubic-bezier(.22,1,.36,1),color .15s cubic-bezier(.22,1,.36,1)}.ink-floor-btn:hover{opacity:1;background-color:#d4a35924;color:#d4a359}.ink-floor-btn.ink-floor-btn--active{opacity:1;background-color:#d4a35933;color:#d4a359}.ink-floor-btn svg{width:15px;height:15px;display:block;pointer-events:none}.ink-card-host,.ink-bar-host{display:block;margin:10px 0}@media(pointer:coarse),(max-width:768px){.ink-floor-btn{min-width:44px;min-height:44px}}@media(prefers-reduced-motion:reduce){.ink-token,.ink-highlight-saved,.ink-floor-btn{transition:none!important}}", Jo = "inkframe-host-styles", Ko = [
  { id: "tokens", css: Ip },
  { id: "components", css: `${$p}
${Pp}` }
];
let ua = null;
const ys = /* @__PURE__ */ new Map();
function bd() {
  var e;
  return typeof CSSStyleSheet < "u" && typeof ((e = CSSStyleSheet.prototype) == null ? void 0 : e.replaceSync) == "function";
}
function xd(e) {
  const t = new CSSStyleSheet();
  return t.replaceSync(e), t;
}
function Ap() {
  if (!bd()) return null;
  if (!ua)
    try {
      ua = Ko.map((e) => xd(e.css));
    } catch {
      return ua = null, null;
    }
  return ua;
}
function Ep(e) {
  if (!bd()) return null;
  const t = ys.get(e);
  if (t) return t;
  try {
    const n = xd(e);
    return ys.set(e, n), n;
  } catch {
    return null;
  }
}
function ws(e, t, n) {
  if (e.querySelector(`style[data-inkframe-style="${t}"]`)) return;
  const a = (e.ownerDocument ?? document).createElement("style");
  a.setAttribute("data-inkframe-style", t), a.textContent = n, e.prepend(a);
}
function Mp(e, t) {
  const n = t ? (Array.isArray(t) ? t : [t]).filter((o) => o.length > 0) : [], i = Ap();
  if (i !== null && "adoptedStyleSheets" in e && Array.isArray(e.adoptedStyleSheets))
    try {
      const o = [...i];
      for (const c of n) {
        const u = Ep(c);
        u && o.push(u);
      }
      const r = Array.from(e.adoptedStyleSheets);
      let s = !1;
      for (const c of o)
        r.includes(c) || (r.push(c), s = !0);
      return s && (e.adoptedStyleSheets = r), "adopted";
    } catch {
    }
  for (let o = Ko.length - 1; o >= 0; o -= 1) {
    const r = Ko[o];
    r && ws(e, r.id, r.css);
  }
  return n.forEach((o, r) => {
    ws(e, `extra-${r}`, o);
  }), "fallback";
}
function Cr(e = document) {
  const t = e.getElementById(Jo);
  if (t && t.tagName === "STYLE")
    return t;
  const n = e.createElement("style");
  return n.id = Jo, n.textContent = Tp, (e.head ?? e.documentElement).appendChild(n), n;
}
function Np(e = document) {
  var t;
  (t = e.getElementById(Jo)) == null || t.remove();
}
function Op(e) {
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
function Lp({ r: e, g: t, b: n }) {
  return (0.299 * e + 0.587 * t + 0.114 * n) / 255;
}
function zp(e, t) {
  const n = [
    e.querySelector("#chat"),
    e.body,
    e.documentElement
  ];
  for (const i of n)
    if (i)
      try {
        const a = t.getComputedStyle(i).backgroundColor, o = Op(a);
        if (o)
          return Lp(o) >= 0.55 ? "light" : "dark";
      } catch {
      }
  return null;
}
function no(e, t) {
  if (e === "dark" || e === "light") return e;
  const n = (t == null ? void 0 : t.doc) ?? (typeof document < "u" ? document : void 0), i = (t == null ? void 0 : t.win) ?? (typeof window < "u" ? window : void 0);
  if (n && i) {
    const a = zp(n, i);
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
const io = /* @__PURE__ */ ke("auto"), Ir = /* @__PURE__ */ ke("dark"), Ea = /* @__PURE__ */ new Set();
function ao(e, t) {
  e.setAttribute("data-theme", t);
}
function Ma(e, t) {
  io.value = e;
  const n = no(e, t);
  Ir.value = n;
  for (const i of Ea)
    ao(i, n);
  return n;
}
function Rp(e) {
  const t = no(io.value, e);
  Ir.value = t;
  for (const n of Ea)
    ao(n, t);
  return t;
}
function Dp(e, t) {
  const n = no(io.value, t);
  return Ir.value = n, ao(e, n), Ea.add(e), () => {
    Ea.delete(e);
  };
}
function Vp(e) {
  const t = typeof document < "u" ? document : void 0, n = typeof window < "u" ? window : void 0, i = [], a = () => {
    io.value === "auto" && Rp({ doc: t, win: n });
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
const Up = 229;
function oa(e) {
  return !!(e.isComposing || e.key === "Process" || e.keyCode === Up);
}
function jp(e) {
  if (!e || typeof e != "object") return !1;
  const t = e, n = typeof t.tagName == "string" ? t.tagName.toUpperCase() : "";
  if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || t.isContentEditable) return !0;
  if (typeof t.getAttribute == "function") {
    const i = t.getAttribute("contenteditable");
    if (i !== null && i !== "false") return !0;
  }
  return !1;
}
function Yi(e, t) {
  var n, i;
  return (t == null ? void 0 : t.stopPropagation) !== !1 && e.stopPropagation(), oa(e) ? !1 : (e.key === "Enter" ? (n = t == null ? void 0 : t.onEnter) == null || n.call(t, e) : e.key === "Escape" && ((i = t == null ? void 0 : t.onEscape) == null || i.call(t, e)), !0);
}
function Hp(e) {
  const t = (n) => {
    const i = n, o = (typeof i.composedPath == "function" ? i.composedPath() : [])[0] ?? i.target;
    jp(o) && i.stopPropagation();
  };
  return e.addEventListener("keydown", t), e.addEventListener("keyup", t), e.addEventListener("keypress", t), () => {
    e.removeEventListener("keydown", t), e.removeEventListener("keyup", t), e.removeEventListener("keypress", t);
  };
}
function yd(e = {}) {
  var s;
  const t = ((s = e.env) == null ? void 0 : s.doc) ?? document, n = e.host ?? t.createElement(e.tagName ?? "div");
  e.id && (n.id = e.id), e.className && (n.className = e.className);
  const i = n.shadowRoot ?? n.attachShadow({ mode: "open" });
  Mp(i, e.extraCss);
  let a = i.querySelector("[data-inkframe-mount]");
  a || (a = t.createElement("div"), a.setAttribute("data-inkframe-mount", "true"), i.appendChild(a));
  let o = null;
  e.theme && e.theme !== "auto" ? ao(n, no(e.theme, e.env)) : o = Dp(n, e.env);
  const r = e.guardInputs === !1 ? null : Hp(i);
  return {
    host: n,
    shadowRoot: i,
    mountTarget: a,
    dispose() {
      o == null || o(), r == null || r();
    }
  };
}
const Ss = "http://www.w3.org/2000/svg", Wo = /* @__PURE__ */ new WeakMap();
function Fp(e, t) {
  const n = e.createElementNS(Ss, "svg");
  n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "1.65"), n.setAttribute("stroke-linecap", "round"), n.setAttribute("stroke-linejoin", "round"), n.setAttribute("aria-hidden", "true");
  for (const i of t) {
    const a = e.createElementNS(Ss, "path");
    a.setAttribute("d", i), n.appendChild(a);
  }
  return n;
}
const Bp = [
  "m9 11-6 6v3h9l3-3",
  "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"
], Jp = [
  "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  "M20 3v4",
  "M22 5h-4",
  "M4 17v2",
  "M5 18H3"
];
function Kp(e) {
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
function _s(e, t, n, i, a) {
  const o = e.createElement("button");
  return o.type = "button", o.className = "ink-floor-btn", o.title = n, o.setAttribute("aria-label", n), o.setAttribute("data-inkframe-action", t), o.setAttribute("data-inkframe-ignore", "true"), o.appendChild(Fp(e, i)), o.addEventListener("click", (r) => {
    r.stopPropagation();
    const s = Wo.get(a);
    s && (t === "annotate" ? s.handlers.onAnnotate(s.messageId, s.mesEl) : s.handlers.onAutoSelect(s.messageId, s.mesEl));
  }), o;
}
function Wp(e, t, n) {
  const i = e.ownerDocument ?? document;
  Cr(i);
  const { container: a, prepend: o } = Kp(e), r = e.querySelector(
    '.ink-floor-actions[data-inkframe-ignore="true"]'
  );
  if (r)
    return Wo.set(r, { messageId: t, mesEl: e, handlers: n }), r.parentElement !== a && (o ? a.prepend(r) : a.appendChild(r)), r;
  const s = i.createElement("span");
  s.className = "ink-floor-actions", s.setAttribute("data-inkframe-ignore", "true"), Wo.set(s, { messageId: t, mesEl: e, handlers: n });
  const c = _s(
    i,
    "annotate",
    "标注选句配图",
    Bp,
    s
  ), u = _s(
    i,
    "auto-select",
    "AI 选句配图",
    Jp,
    s
  );
  return s.append(c, u), o ? a.prepend(s) : a.appendChild(s), s;
}
const Gp = ["width", "height", "stroke-width", "role", "aria-label", "aria-hidden"], qp = ["d"], Yp = ["cx", "cy", "r"], Zp = ["x", "y", "width", "height", "rx", "ry"], Xp = ["x1", "y1", "x2", "y2"], Qp = ["points"], em = ["points"], tm = {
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
  ]
}, q = /* @__PURE__ */ Ve({
  __name: "SvgIcon",
  props: {
    name: {},
    size: { default: 16 },
    strokeWidth: { default: 1.65 },
    ariaLabel: {}
  },
  setup(e) {
    const t = e, n = le(() => tm[t.name] ?? []), i = le(
      () => typeof t.size == "number" ? `${t.size}px` : t.size
    );
    return (a, o) => (C(), T("svg", {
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
      (C(!0), T(me, null, Le(n.value, (r, s) => (C(), T(me, { key: s }, [
        r.tag === "path" ? (C(), T("path", {
          key: 0,
          d: r.d
        }, null, 8, qp)) : r.tag === "circle" ? (C(), T("circle", {
          key: 1,
          cx: r.cx,
          cy: r.cy,
          r: r.r
        }, null, 8, Yp)) : r.tag === "rect" ? (C(), T("rect", {
          key: 2,
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
          rx: r.rx,
          ry: r.ry
        }, null, 8, Zp)) : r.tag === "line" ? (C(), T("line", {
          key: 3,
          x1: r.x1,
          y1: r.y1,
          x2: r.x2,
          y2: r.y2
        }, null, 8, Xp)) : r.tag === "polyline" ? (C(), T("polyline", {
          key: 4,
          points: r.points
        }, null, 8, Qp)) : r.tag === "polygon" ? (C(), T("polygon", {
          key: 5,
          points: r.points
        }, null, 8, em)) : B("", !0)
      ], 64))), 128))
    ], 8, Gp));
  }
}), nm = ["type", "disabled", "aria-busy", "aria-label", "title"], im = {
  key: 0,
  class: "ink-spinner",
  "aria-hidden": "true"
}, ne = /* @__PURE__ */ Ve({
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
    return (o, r) => (C(), T("button", {
      type: e.type,
      class: de(["ink-btn", [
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
      e.loading ? (C(), T("span", im)) : B("", !0),
      !e.loading || !e.iconOnly ? kn(o.$slots, "default", {}, void 0, void 0, 1) : B("", !0)
    ], 10, nm));
  }
}), am = { class: "ink-field" }, om = ["for"], rm = ["id", "disabled", "aria-expanded", "aria-invalid", "aria-activedescendant"], sm = {
  key: 0,
  class: "ink-select-empty"
}, lm = {
  key: 0,
  class: "ink-select-group-label",
  role: "presentation"
}, dm = ["id", "data-option-index", "disabled", "aria-selected", "aria-disabled", "onMouseenter", "onClick"], cm = { class: "ink-select-option-main" }, um = { class: "ink-select-option-label" }, fm = {
  key: 0,
  class: "ink-select-option-subtitle"
}, pm = {
  key: 1,
  class: "ink-field-footer"
}, mm = {
  key: 0,
  class: "ink-field-error"
}, gm = {
  key: 1,
  class: "ink-field-hint"
};
let km = 1;
const kt = /* @__PURE__ */ Ve({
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
    const n = e, i = t, a = `ink-select-${km++}`, o = le(() => n.id ?? `${a}-trigger`), r = `${a}-listbox`, s = /* @__PURE__ */ ke(null), c = /* @__PURE__ */ ke(null), u = /* @__PURE__ */ ke(null), d = /* @__PURE__ */ ke(!1), f = /* @__PURE__ */ ke(-1), m = le(() => {
      const H = [], F = /* @__PURE__ */ new Map(), ee = [];
      for (const oe of n.options) {
        const I = oe.group ?? null;
        let P = F.get(I);
        P || (P = [], F.set(I, P), ee.push(I)), P.push(oe);
      }
      for (const oe of ee) {
        const I = F.get(oe);
        I && H.push(...I);
      }
      return H;
    }), _ = le(() => {
      const H = [];
      let F;
      return m.value.forEach((ee, oe) => {
        const I = ee.group ?? null;
        (I !== F || H.length === 0) && (F = I, H.push({ group: I, items: [] }));
        const P = H[H.length - 1];
        P == null || P.items.push({ option: ee, flatIndex: oe });
      }), H;
    }), y = le(
      () => m.value.find((H) => H.value === n.modelValue) ?? null
    );
    function b() {
      return m.value.findIndex((H) => !H.disabled);
    }
    function x() {
      var H;
      for (let F = m.value.length - 1; F >= 0; F -= 1)
        if (!((H = m.value[F]) != null && H.disabled)) return F;
      return -1;
    }
    function E(H, F) {
      var I;
      const ee = m.value.length;
      if (ee === 0) return -1;
      let oe = H;
      for (let P = 0; P < ee; P += 1)
        if (oe = (oe + F + ee) % ee, !((I = m.value[oe]) != null && I.disabled)) return oe;
      return -1;
    }
    function L() {
      Ba(() => {
        const H = u.value;
        if (!H || f.value < 0) return;
        const F = H.querySelector(
          `[data-option-index="${f.value}"]`
        );
        F && typeof F.scrollIntoView == "function" && F.scrollIntoView({ block: "nearest" });
      });
    }
    function V(H) {
      if (n.disabled) return;
      d.value = !0;
      const F = m.value.findIndex(
        (ee) => ee.value === n.modelValue && !ee.disabled
      );
      F >= 0 ? f.value = F : H === -1 ? f.value = x() : f.value = b(), L();
    }
    function N(H = !1) {
      var F;
      d.value && (d.value = !1, f.value = -1, H && ((F = c.value) == null || F.focus()));
    }
    function $() {
      d.value ? N() : V();
    }
    function R(H) {
      H.disabled || (i("update:modelValue", H.value), i("change", H.value), N(!0));
    }
    function j(H) {
      if (!n.disabled) {
        if (oa(H)) {
          H.stopPropagation();
          return;
        }
        switch (H.key) {
          case "ArrowDown":
            H.preventDefault(), H.stopPropagation(), d.value ? (f.value = E(f.value, 1), L()) : V(1);
            break;
          case "ArrowUp":
            H.preventDefault(), H.stopPropagation(), d.value ? (f.value = E(
              f.value < 0 ? 0 : f.value,
              -1
            ), L()) : V(-1);
            break;
          case "Home":
            d.value && (H.preventDefault(), H.stopPropagation(), f.value = b(), L());
            break;
          case "End":
            d.value && (H.preventDefault(), H.stopPropagation(), f.value = x(), L());
            break;
          case "Enter":
          case " ":
            if (H.preventDefault(), H.stopPropagation(), !d.value)
              V();
            else if (f.value >= 0) {
              const F = m.value[f.value];
              F && !F.disabled && R(F);
            }
            break;
          case "Escape":
            d.value && (H.preventDefault(), H.stopPropagation(), N(!0));
            break;
          case "Tab":
            d.value && N(!1);
            break;
          default:
            Yi(H);
            break;
        }
      }
    }
    let D = null;
    function M(H) {
      const F = s.value;
      if (!F) return;
      const ee = typeof H.composedPath == "function" ? H.composedPath() : [];
      if (ee.length > 0) {
        if (ee.includes(F)) return;
      } else if (H.target instanceof Node && F.contains(H.target))
        return;
      N(!1);
    }
    function te() {
      D == null || D();
      const H = s.value, F = H == null ? void 0 : H.getRootNode(), ee = /* @__PURE__ */ new Set();
      F && (F instanceof ShadowRoot || F instanceof Document) && ee.add(F), typeof document < "u" && ee.add(document);
      for (const oe of ee)
        oe.addEventListener("pointerdown", M, !0), oe.addEventListener("mousedown", M, !0);
      D = () => {
        for (const oe of ee)
          oe.removeEventListener("pointerdown", M, !0), oe.removeEventListener("mousedown", M, !0);
        D = null;
      };
    }
    return On(d, (H) => {
      H ? te() : D == null || D();
    }), Si(() => {
      D == null || D();
    }), (H, F) => (C(), T("div", am, [
      e.label ? (C(), T("label", {
        key: 0,
        for: o.value,
        class: "ink-field-label"
      }, z(e.label), 9, om)) : B("", !0),
      l("div", {
        ref_key: "containerRef",
        ref: s,
        class: "ink-select",
        onKeydown: j
      }, [
        l("button", {
          id: o.value,
          ref_key: "triggerRef",
          ref: c,
          type: "button",
          role: "combobox",
          class: de(["ink-select-trigger", [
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
          "aria-activedescendant": d.value && f.value >= 0 ? `${a}-opt-${f.value}` : void 0,
          onClick: $
        }, [
          l("span", {
            class: de(["ink-select-value", { "ink-select-placeholder": !y.value }])
          }, z(y.value ? y.value.label : e.placeholder), 3),
          h(q, {
            name: "chevron-down",
            size: 15,
            class: "ink-select-chevron"
          })
        ], 10, rm),
        h(gr, { name: "ink-dropdown" }, {
          default: G(() => [
            d.value ? (C(), T("div", {
              key: 0,
              id: r,
              ref_key: "menuRef",
              ref: u,
              role: "listbox",
              class: "ink-select-menu"
            }, [
              m.value.length === 0 ? (C(), T("div", sm, z(e.emptyText), 1)) : (C(!0), T(me, { key: 1 }, Le(_.value, (ee, oe) => (C(), T(me, {
                key: ee.group ?? `ungrouped-${oe}`
              }, [
                ee.group ? (C(), T("div", lm, z(ee.group), 1)) : B("", !0),
                (C(!0), T(me, null, Le(ee.items, (I) => (C(), T("button", {
                  id: `${a}-opt-${I.flatIndex}`,
                  key: String(I.option.value),
                  type: "button",
                  role: "option",
                  class: de(["ink-select-option", {
                    "ink-select-option--selected": I.option.value === e.modelValue,
                    "ink-select-option--active": I.flatIndex === f.value,
                    "ink-select-option--disabled": !!I.option.disabled
                  }]),
                  "data-option-index": I.flatIndex,
                  disabled: I.option.disabled,
                  "aria-selected": I.option.value === e.modelValue ? "true" : "false",
                  "aria-disabled": I.option.disabled ? "true" : void 0,
                  onMouseenter: (P) => !I.option.disabled && (f.value = I.flatIndex),
                  onClick: (P) => R(I.option)
                }, [
                  l("span", cm, [
                    l("span", um, z(I.option.label), 1),
                    I.option.subtitle ? (C(), T("span", fm, z(I.option.subtitle), 1)) : B("", !0)
                  ]),
                  I.option.value === e.modelValue ? (C(), $e(q, {
                    key: 0,
                    name: "check",
                    size: 14,
                    class: "ink-select-option-check"
                  })) : B("", !0)
                ], 42, dm))), 128))
              ], 64))), 128))
            ], 512)) : B("", !0)
          ]),
          _: 1
        })
      ], 544),
      e.error || e.hint ? (C(), T("div", pm, [
        e.error ? (C(), T("span", mm, z(e.error), 1)) : e.hint ? (C(), T("span", gm, z(e.hint), 1)) : B("", !0)
      ])) : B("", !0)
    ]));
  }
}), hm = {
  key: 0,
  class: "ink-switch-text"
}, vm = {
  key: 0,
  class: "ink-switch-label"
}, bm = {
  key: 1,
  class: "ink-switch-desc"
}, xm = ["id", "disabled", "aria-checked", "aria-label"], gi = /* @__PURE__ */ Ve({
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
    return (r, s) => (C(), T("div", {
      class: de(["ink-switch", { "ink-switch--disabled": e.disabled }]),
      onClick: a
    }, [
      e.label || e.description ? (C(), T("div", hm, [
        e.label ? (C(), T("span", vm, z(e.label), 1)) : B("", !0),
        e.description ? (C(), T("span", bm, z(e.description), 1)) : B("", !0)
      ])) : B("", !0),
      l("button", {
        id: e.id,
        type: "button",
        role: "switch",
        class: "ink-switch-control",
        disabled: e.disabled,
        "aria-checked": e.modelValue ? "true" : "false",
        "aria-label": e.label ? void 0 : "切换开关",
        onClick: rt(a, ["stop"]),
        onKeydown: o
      }, [
        l("span", {
          class: de(["ink-switch-track", { "ink-switch-track--checked": e.modelValue }])
        }, [...s[0] || (s[0] = [
          l("span", { class: "ink-switch-thumb" }, null, -1)
        ])], 2)
      ], 40, xm)
    ], 2));
  }
}), ym = { class: "ink-field" }, wm = ["for"], Sm = {
  key: 0,
  class: "ink-input-affix"
}, _m = ["id", "type", "value", "placeholder", "disabled", "readonly", "maxlength", "min", "max", "step", "autocomplete", "aria-invalid"], Cm = ["disabled", "aria-label", "title"], Im = {
  key: 2,
  class: "ink-input-affix"
}, $m = {
  key: 1,
  class: "ink-field-footer"
}, Pm = {
  key: 0,
  class: "ink-field-error"
}, Tm = {
  key: 1,
  class: "ink-field-hint"
}, Am = {
  key: 2,
  class: "ink-field-count"
}, we = /* @__PURE__ */ Ve({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = or(n, null), r = /* @__PURE__ */ ke(!1), s = le(() => i.type === "password" ? r.value ? "text" : "password" : i.type), c = le(() => String(i.modelValue ?? "")), u = le(() => !i.showCount && i.maxlength === void 0 ? "" : i.maxlength !== void 0 ? `${c.value.length}/${i.maxlength}` : String(c.value.length));
    function d(y) {
      const b = y.target;
      a("update:modelValue", b.value);
    }
    function f(y) {
      Yi(y, {
        onEnter: (b) => a("enter", b),
        onEscape: (b) => {
          a("escape", b), o == null || o();
        }
      });
    }
    function m(y) {
      Yi(y);
    }
    function _() {
      i.disabled || (r.value = !r.value);
    }
    return (y, b) => (C(), T("div", ym, [
      e.label ? (C(), T("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, z(e.label), 9, wm)) : B("", !0),
      l("div", {
        class: de(["ink-input-wrap", [
          `ink-input-wrap--${e.size}`,
          {
            "ink-input-wrap--error": !!e.error,
            "ink-input-wrap--disabled": e.disabled
          }
        ]])
      }, [
        y.$slots.prefix ? (C(), T("span", Sm, [
          kn(y.$slots, "prefix")
        ])) : B("", !0),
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
          onKeydown: f,
          onKeyup: m,
          onKeypress: m,
          onFocus: b[0] || (b[0] = (x) => a("focus", x)),
          onBlur: b[1] || (b[1] = (x) => a("blur", x))
        }, null, 40, _m),
        e.type === "password" ? (C(), T("button", {
          key: 1,
          type: "button",
          class: "ink-input-toggle",
          disabled: e.disabled,
          "aria-label": r.value ? "隐藏密钥" : "显示密钥",
          title: r.value ? "隐藏" : "显示",
          onClick: _
        }, [
          h(q, {
            name: r.value ? "eye-off" : "eye",
            size: 15
          }, null, 8, ["name"])
        ], 8, Cm)) : B("", !0),
        y.$slots.suffix ? (C(), T("span", Im, [
          kn(y.$slots, "suffix")
        ])) : B("", !0)
      ], 2),
      e.error || e.hint || u.value ? (C(), T("div", $m, [
        e.error ? (C(), T("span", Pm, z(e.error), 1)) : e.hint ? (C(), T("span", Tm, z(e.hint), 1)) : B("", !0),
        u.value ? (C(), T("span", Am, z(u.value), 1)) : B("", !0)
      ])) : B("", !0)
    ]));
  }
}), Em = { class: "ink-field" }, Mm = ["for"], Nm = ["id", "value", "placeholder", "disabled", "readonly", "rows", "maxlength", "aria-invalid"], Om = {
  key: 1,
  class: "ink-field-footer"
}, Lm = {
  key: 0,
  class: "ink-field-error"
}, zm = {
  key: 1,
  class: "ink-field-hint"
}, Rm = {
  key: 2,
  class: "ink-field-count"
}, Ze = /* @__PURE__ */ Ve({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = or(n, null), r = le(() => {
      if (!i.showCount && i.maxlength === void 0) return "";
      const d = (i.modelValue ?? "").length;
      return i.maxlength !== void 0 ? `${d}/${i.maxlength}` : String(d);
    });
    function s(d) {
      const f = d.target;
      a("update:modelValue", f.value);
    }
    function c(d) {
      Yi(d, {
        onEscape: (f) => {
          a("escape", f), o == null || o();
        }
      });
    }
    function u(d) {
      Yi(d);
    }
    return (d, f) => (C(), T("div", Em, [
      e.label ? (C(), T("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, z(e.label), 9, Mm)) : B("", !0),
      l("div", {
        class: de(["ink-textarea-wrap", {
          "ink-textarea-wrap--error": !!e.error,
          "ink-textarea-wrap--disabled": e.disabled
        }])
      }, [
        l("textarea", {
          id: e.id,
          class: de(["ink-textarea", [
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
          onKeyup: u,
          onKeypress: u,
          onFocus: f[0] || (f[0] = (m) => a("focus", m)),
          onBlur: f[1] || (f[1] = (m) => a("blur", m))
        }, null, 42, Nm)
      ], 2),
      e.error || e.hint || r.value ? (C(), T("div", Om, [
        e.error ? (C(), T("span", Lm, z(e.error), 1)) : e.hint ? (C(), T("span", zm, z(e.hint), 1)) : B("", !0),
        r.value ? (C(), T("span", Rm, z(r.value), 1)) : B("", !0)
      ])) : B("", !0)
    ]));
  }
});
let Dm = 1;
const Na = [], oo = /* @__PURE__ */ ke(null);
let ni = null;
function wd() {
  if (ni) return;
  const e = Na.shift() ?? null;
  ni = e, oo.value = e ? {
    id: e.id,
    title: e.title,
    message: e.message,
    confirmText: e.confirmText,
    cancelText: e.cancelText,
    danger: e.danger
  } : null;
}
const ft = /* @__PURE__ */ Fi(oo);
function fa(e) {
  const t = ni;
  t && (ni = null, oo.value = null, t.resolve(e), wd());
}
function Vm() {
  if (ni) {
    const e = ni;
    ni = null, oo.value = null, e.resolve(!1);
  }
  for (; Na.length > 0; ) {
    const e = Na.shift();
    e == null || e.resolve(!1);
  }
}
function ra() {
  function e(t) {
    const n = typeof t == "string" ? { title: "确认操作", message: t } : t;
    return new Promise((i) => {
      Na.push({
        id: Dm++,
        title: n.title,
        message: n.message,
        confirmText: n.confirmText ?? (n.danger ? "确认删除" : "确认"),
        cancelText: n.cancelText ?? "取消",
        danger: !!n.danger,
        resolve: i
      }), wd();
    });
  }
  return { confirm: e };
}
const Um = ["aria-label"], jm = {
  key: 0,
  class: "ink-modal-header"
}, Hm = { class: "ink-modal-heading" }, Fm = {
  key: 0,
  class: "ink-modal-title"
}, Bm = {
  key: 1,
  class: "ink-modal-subtitle"
}, Jm = { class: "ink-modal-body" }, Km = {
  key: 1,
  class: "ink-modal-footer"
}, Wm = /* @__PURE__ */ Ve({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, o = /* @__PURE__ */ ke(null);
    function r() {
      a("update:open", !1), a("close");
    }
    function s() {
      !i.open || !i.closeOnEsc || ft.value || r();
    }
    zc(n, s);
    function c(m) {
      i.closeOnBackdrop && m.target === m.currentTarget && r();
    }
    function u(m) {
      !i.open || !i.closeOnEsc || m.key === "Escape" && (oa(m) || ft.value || (m.preventDefault(), m.stopPropagation(), r()));
    }
    let d = null;
    function f() {
      var b;
      d == null || d();
      const m = (b = o.value) == null ? void 0 : b.getRootNode(), _ = m instanceof ShadowRoot || m instanceof Document ? m : document, y = (x) => u(x);
      _.addEventListener("keydown", y), d = () => {
        _.removeEventListener("keydown", y), d = null;
      };
    }
    return On(
      () => i.open,
      (m) => {
        m ? Ba(() => {
          var _;
          f(), (_ = o.value) == null || _.focus({ preventScroll: !0 });
        }) : d == null || d();
      },
      { immediate: !0 }
    ), Si(() => {
      d == null || d();
    }), (m, _) => (C(), $e(gr, { name: "ink-modal" }, {
      default: G(() => [
        e.open ? (C(), T("div", {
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
            class: de(["ink-modal", `ink-modal--${e.width}`]),
            onKeydown: u
          }, [
            _[0] || (_[0] = l("div", {
              class: "ink-modal-handle",
              "aria-hidden": "true"
            }, null, -1)),
            m.$slots.header || e.title || e.showClose ? (C(), T("div", jm, [
              kn(m.$slots, "header", {}, () => [
                l("div", Hm, [
                  e.title ? (C(), T("h2", Fm, z(e.title), 1)) : B("", !0),
                  e.subtitle ? (C(), T("p", Bm, z(e.subtitle), 1)) : B("", !0)
                ])
              ]),
              e.showClose ? (C(), T("button", {
                key: 0,
                type: "button",
                class: "ink-modal-close",
                "aria-label": "关闭弹窗",
                onClick: r
              }, [
                h(q, {
                  name: "close",
                  size: 17
                })
              ])) : B("", !0)
            ])) : B("", !0),
            l("div", Jm, [
              kn(m.$slots, "default")
            ]),
            m.$slots.footer ? (C(), T("div", Km, [
              kn(m.$slots, "footer")
            ])) : B("", !0)
          ], 42, Um)
        ])) : B("", !0)
      ]),
      _: 3
    }));
  }
}), Gm = ["aria-label"], qm = { class: "ink-confirm-header" }, Ym = { class: "ink-confirm-title" }, Zm = { class: "ink-confirm-message" }, Xm = { class: "ink-confirm-actions" }, Qm = /* @__PURE__ */ Ve({
  __name: "InkConfirm",
  setup(e) {
    const t = /* @__PURE__ */ ke(null);
    function n(r) {
      r.target === r.currentTarget && fa(!1);
    }
    function i(r) {
      ft.value && (oa(r) || r.key === "Escape" && (r.preventDefault(), r.stopPropagation(), fa(!1)));
    }
    let a = null;
    function o() {
      var u;
      a == null || a();
      const r = (u = t.value) == null ? void 0 : u.getRootNode(), s = r instanceof ShadowRoot || r instanceof Document ? r : document, c = (d) => i(d);
      s.addEventListener("keydown", c), a = () => {
        s.removeEventListener("keydown", c), a = null;
      };
    }
    return On(
      ft,
      (r) => {
        r ? Ba(() => {
          var s;
          o(), (s = t.value) == null || s.focus({ preventScroll: !0 });
        }) : a == null || a();
      },
      { immediate: !0 }
    ), Si(() => {
      a == null || a();
    }), (r, s) => (C(), $e(gr, { name: "ink-modal" }, {
      default: G(() => [
        p(ft) ? (C(), T("div", {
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
            l("div", qm, [
              l("span", {
                class: de(["ink-confirm-badge", { "ink-confirm-badge--danger": p(ft).danger }])
              }, [
                h(q, {
                  name: p(ft).danger ? "alert" : "info",
                  size: 18
                }, null, 8, ["name"])
              ], 2),
              l("h3", Ym, z(p(ft).title), 1)
            ]),
            l("p", Zm, z(p(ft).message), 1),
            l("div", Xm, [
              h(ne, {
                variant: "ghost",
                onClick: s[0] || (s[0] = (c) => p(fa)(!1))
              }, {
                default: G(() => [
                  he(z(p(ft).cancelText), 1)
                ]),
                _: 1
              }),
              h(ne, {
                variant: p(ft).danger ? "danger" : "primary",
                onClick: s[1] || (s[1] = (c) => p(fa)(!0))
              }, {
                default: G(() => [
                  he(z(p(ft).confirmText), 1)
                ]),
                _: 1
              }, 8, ["variant"])
            ])
          ], 40, Gm)
        ])) : B("", !0)
      ]),
      _: 1
    }));
  }
}), eg = 5, tg = 3200, ng = 4500;
let ig = 1;
const ii = /* @__PURE__ */ ke([]), Zi = /* @__PURE__ */ new Map(), Sd = /* @__PURE__ */ Fi(ii);
function Oa(e) {
  const t = Zi.get(e);
  t !== void 0 && (clearTimeout(t), Zi.delete(e));
  const n = ii.value.findIndex((i) => i.id === e);
  n !== -1 && ii.value.splice(n, 1);
}
function _d() {
  for (const e of Zi.values())
    clearTimeout(e);
  Zi.clear(), ii.value = [];
}
function $i(e, t = "info") {
  const n = typeof e == "string" ? { message: e, type: t } : e, i = n.type ?? t, a = n.duration ?? (i === "error" ? ng : tg), o = ig++, r = {
    id: o,
    message: n.message,
    type: i,
    duration: a
  };
  for (ii.value.push(r); ii.value.length > eg; ) {
    const s = ii.value[0];
    if (!s) break;
    Oa(s.id);
  }
  if (a > 0) {
    const s = setTimeout(() => {
      Oa(o);
    }, a);
    Zi.set(o, s);
  }
  return o;
}
function Dn() {
  return {
    toasts: Sd,
    show: (e) => $i(e, "info"),
    info: (e, t) => $i({ message: e, type: "info", duration: t }),
    success: (e, t) => $i({ message: e, type: "success", duration: t }),
    warning: (e, t) => $i({ message: e, type: "warning", duration: t }),
    error: (e, t) => $i({ message: e, type: "error", duration: t }),
    dismiss: Oa,
    clear: _d
  };
}
const ag = ["role"], og = { class: "ink-toast-icon" }, rg = { class: "ink-toast-message" }, sg = ["onClick"], lg = /* @__PURE__ */ Ve({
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
    return (n, i) => (C(), T("div", {
      class: de(["ink-toast-region", `ink-toast-region--${e.position}`]),
      role: "region",
      "aria-label": "通知提示",
      "aria-live": "polite"
    }, [
      h(Qu, { name: "ink-toast" }, {
        default: G(() => [
          (C(!0), T(me, null, Le(p(Sd), (a) => (C(), T("div", {
            key: a.id,
            class: de(["ink-toast", `ink-toast--${a.type}`]),
            role: a.type === "error" ? "alert" : "status"
          }, [
            l("span", og, [
              h(q, {
                name: t[a.type],
                size: 15
              }, null, 8, ["name"])
            ]),
            l("span", rg, z(a.message), 1),
            l("button", {
              type: "button",
              class: "ink-toast-close",
              "aria-label": "关闭通知",
              onClick: (o) => p(Oa)(a.id)
            }, [
              h(q, {
                name: "close",
                size: 13
              })
            ], 8, sg)
          ], 10, ag))), 128))
        ]),
        _: 1
      })
    ], 2));
  }
}), dg = ["aria-orientation"], cg = ["disabled", "aria-selected", "tabindex", "onClick", "onKeydown"], ug = { class: "ink-tab-label" }, fg = {
  key: 1,
  class: "ink-tab-badge"
}, Cd = /* @__PURE__ */ Ve({
  __name: "InkTabs",
  props: {
    modelValue: {},
    tabs: {},
    orientation: { default: "horizontal" }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = /* @__PURE__ */ ke([]), i = e, a = t;
    function o(s) {
      s.disabled || s.id === i.modelValue || (a("update:modelValue", s.id), a("change", s.id));
    }
    function r(s, c) {
      var _, y, b, x;
      const u = i.orientation === "vertical" ? "ArrowUp" : "ArrowLeft", d = i.orientation === "vertical" ? "ArrowDown" : "ArrowRight";
      let f = -1;
      const m = i.tabs.length;
      if (m !== 0) {
        if (s.key === d)
          for (let E = 1; E <= m; E += 1) {
            const L = (c + E) % m;
            if (!((_ = i.tabs[L]) != null && _.disabled)) {
              f = L;
              break;
            }
          }
        else if (s.key === u)
          for (let E = 1; E <= m; E += 1) {
            const L = (c - E + m) % m;
            if (!((y = i.tabs[L]) != null && y.disabled)) {
              f = L;
              break;
            }
          }
        else if (s.key === "Home")
          f = i.tabs.findIndex((E) => !E.disabled);
        else if (s.key === "End") {
          for (let E = m - 1; E >= 0; E -= 1)
            if (!((b = i.tabs[E]) != null && b.disabled)) {
              f = E;
              break;
            }
        }
        if (f !== -1) {
          s.preventDefault(), s.stopPropagation();
          const E = i.tabs[f];
          E && (o(E), (x = n.value[f]) == null || x.focus());
        }
      }
    }
    return (s, c) => (C(), T("div", {
      role: "tablist",
      class: de(["ink-tabs", `ink-tabs--${e.orientation}`]),
      "aria-orientation": e.orientation
    }, [
      (C(!0), T(me, null, Le(e.tabs, (u, d) => (C(), T("button", {
        key: u.id,
        ref_for: !0,
        ref: (f) => {
          n.value[d] = f;
        },
        type: "button",
        role: "tab",
        class: de(["ink-tab", {
          "ink-tab--active": u.id === e.modelValue,
          "ink-tab--disabled": !!u.disabled
        }]),
        disabled: u.disabled,
        "aria-selected": u.id === e.modelValue ? "true" : "false",
        tabindex: u.id === e.modelValue ? 0 : -1,
        onClick: (f) => o(u),
        onKeydown: (f) => r(f, d)
      }, [
        u.icon ? (C(), $e(q, {
          key: 0,
          name: u.icon,
          size: 15
        }, null, 8, ["name"])) : B("", !0),
        l("span", ug, z(u.label), 1),
        u.badge !== void 0 && u.badge !== null && u.badge !== "" ? (C(), T("span", fg, z(u.badge), 1)) : B("", !0)
      ], 42, cg))), 128))
    ], 10, dg));
  }
}), pg = {
  class: "ink-empty-medallion",
  "aria-hidden": "true"
}, mg = { class: "ink-empty-title" }, gg = {
  key: 0,
  class: "ink-empty-desc"
}, kg = {
  key: 1,
  class: "ink-empty-actions"
}, Mn = /* @__PURE__ */ Ve({
  __name: "InkEmptyState",
  props: {
    icon: { default: "sparkles" },
    title: {},
    description: {},
    compact: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (t, n) => (C(), T("div", {
      class: de(["ink-empty", { "ink-empty--compact": e.compact }])
    }, [
      l("div", pg, [
        kn(t.$slots, "icon", {}, () => [
          h(q, {
            name: e.icon,
            size: e.compact ? 18 : 22
          }, null, 8, ["name", "size"])
        ])
      ]),
      l("h3", mg, z(e.title), 1),
      e.description ? (C(), T("p", gg, z(e.description), 1)) : B("", !0),
      t.$slots.default || t.$slots.secondary ? (C(), T("div", kg, [
        kn(t.$slots, "default"),
        kn(t.$slots, "secondary")
      ])) : B("", !0)
    ], 2));
  }
}), hg = ["data-ink-card-id"], vg = {
  key: 0,
  class: "ink-card-error",
  role: "alert"
}, bg = { class: "ink-card-error-body" }, xg = { class: "ink-card-error-content" }, yg = { class: "ink-card-error-message" }, wg = { class: "ink-card-error-actions" }, Sg = ["data-ink-phase"], _g = { class: "ink-card-skeleton-header" }, Cg = { class: "ink-card-quote" }, Ig = ["title"], $g = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Pg = { class: "ink-card-skeleton-center" }, Tg = {
  class: "ink-card-skeleton-orb",
  "aria-hidden": "true"
}, Ag = { class: "ink-card-skeleton-status" }, Eg = { class: "ink-card-skeleton-meta" }, Mg = { class: "ink-card-skeleton-footer" }, Ng = { class: "ink-card-gallery-figure" }, Og = ["src", "alt"], Lg = { class: "ink-card-quote-overlay" }, zg = ["title"], Rg = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Dg = {
  key: 0,
  class: "ink-card-busy-pill",
  role: "status",
  "aria-live": "polite"
}, Vg = {
  class: "ink-card-counter-pill",
  "data-ink-counter": ""
}, Ug = {
  class: "ink-card-toolbar",
  role: "toolbar",
  "aria-label": "插图操作栏"
}, jg = { class: "ink-card-tool-count" }, Hg = ["disabled"], Fg = ["title", "aria-label"], Bg = {
  key: 3,
  class: "ink-card-hidden",
  "data-ink-state": "hidden"
}, Jg = { class: "ink-card-hidden-info" }, Kg = { class: "ink-card-quote" }, Wg = ["title"], Gg = { class: "ink-card-hidden-meta" }, qg = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Yg = { class: "ink-card-hidden-actions" }, Zg = {
  key: 4,
  class: "ink-card-draft",
  "data-ink-state": "draft"
}, Xg = { class: "ink-card-draft-head" }, Qg = { class: "ink-card-quote" }, ek = ["title"], tk = { class: "ink-card-draft-meta" }, nk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, ik = { class: "ink-card-badge ink-card-badge--accent" }, ak = { class: "ink-card-badge" }, ok = { class: "ink-card-draft-actions" }, rk = {
  key: 5,
  class: "ink-card-editor",
  "aria-label": "插图提示词微调面板",
  "data-ink-editor": ""
}, sk = { class: "ink-card-editor-grid" }, lk = { class: "ink-card-size-group" }, dk = { class: "ink-field-label" }, ck = {
  class: "ink-card-size-pills",
  role: "group",
  "aria-label": "固定画幅"
}, uk = ["data-ink-size", "aria-pressed", "onClick"], fk = {
  key: 0,
  class: "ink-card-custom-dims"
}, pk = {
  key: 1,
  class: "ink-card-chars"
}, mk = { class: "ink-card-char-head" }, gk = { class: "ink-card-char-name" }, kk = { class: "ink-card-char-note" }, hk = { class: "ink-card-preview-box" }, vk = ["aria-expanded"], bk = { class: "ink-card-preview-toggle-left" }, xk = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-preview": ""
}, yk = { class: "ink-card-preview-section" }, wk = { class: "ink-card-preview-code" }, Sk = {
  key: 0,
  class: "ink-card-preview-section"
}, _k = { class: "ink-card-preview-code" }, Ck = { class: "ink-card-preview-section" }, Ik = { class: "ink-card-preview-code" }, $k = {
  key: 1,
  class: "ink-card-preview-section"
}, Pk = { class: "ink-card-preview-label" }, Tk = { class: "ink-card-editor-footer" }, Ak = { class: "ink-card-editor-footer-group" }, Ek = { class: "ink-card-editor-footer-group" }, Mk = /* @__PURE__ */ Ve({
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
    ], { confirm: o } = ra(), r = /* @__PURE__ */ ke(!1), s = /* @__PURE__ */ ke(!1), c = /* @__PURE__ */ ke(!1), u = le(
      () => n.profiles.find((v) => v.id === n.annotation.draft.profileId) ?? n.profiles[0]
    ), d = le(
      () => {
        var v, w;
        return n.annotation.draft.stylePresetId ?? ((v = u.value) == null ? void 0 : v.defaultStylePresetId) ?? ((w = n.stylePresets[0]) == null ? void 0 : w.id) ?? "";
      }
    ), f = le(
      () => n.stylePresets.find((v) => v.id === d.value) ?? n.stylePresets[0] ?? {
        id: "__fallback__",
        name: "默认画风",
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      }
    ), m = le(
      () => {
        var v, w;
        return ((v = u.value) == null ? void 0 : v.backendType) === "nai" && ((w = u.value.naiParams) == null ? void 0 : w.model) === "nai-diffusion-5-full-medium";
      }
    ), _ = le(
      () => {
        var v, w;
        return ((v = u.value) == null ? void 0 : v.promptMode) === "hybrid" || ((w = u.value) == null ? void 0 : w.backendType) === "comfyui" || n.annotation.draft.nlPrompt !== void 0;
      }
    ), y = le(
      () => {
        var v, w;
        return ((v = u.value) == null ? void 0 : v.backendType) === "nai" && !!((w = u.value.naiParams) != null && w.useCharCaptions) && !m.value;
      }
    ), b = le(
      () => {
        var v, w;
        return td(
          n.annotation.draft.sizePreset,
          n.annotation.draft.customWidth ?? ((v = u.value) == null ? void 0 : v.defaultCustomWidth),
          n.annotation.draft.customHeight ?? ((w = u.value) == null ? void 0 : w.defaultCustomHeight)
        );
      }
    ), x = le(() => ({
      aspectRatio: `${b.value.width} / ${b.value.height}`
    })), E = le(() => {
      const v = a.find((w) => w.value === n.annotation.draft.sizePreset);
      return (v == null ? void 0 : v.label) ?? "竖";
    }), L = le(() => {
      const v = n.annotation.selectedCandidateId;
      return v ? n.annotation.candidates.find((w) => w.id === v) ?? null : null;
    }), V = le(() => L.value ? n.annotation.candidates.findIndex((v) => v.id === L.value.id) : -1), N = le(() => n.annotation.candidates.length > 0), $ = le(
      () => n.annotation.selectedCandidateId === null && N.value
    ), R = le(() => {
      var w;
      const v = (w = n.runtime) == null ? void 0 : w.phase;
      return v === "prompting" || v === "queued" || v === "generating" ? v : null;
    }), j = le(() => R.value !== null), D = le(() => {
      var v;
      return ((v = n.runtime) == null ? void 0 : v.phase) === "error";
    }), M = le(() => {
      var v;
      if (R.value === "prompting") return "正在生成提示词…";
      if (R.value === "queued") {
        const w = (v = n.runtime) == null ? void 0 : v.queuePosition;
        return w !== void 0 && w > 0 ? `排队第 ${w} 位` : "排队中…";
      }
      return R.value === "generating" ? "绘图中…" : "";
    }), te = le(
      () => n.profiles.map((v) => {
        var w;
        return {
          value: v.id,
          label: v.name,
          subtitle: v.backendType === "nai" ? ((w = v.naiParams) == null ? void 0 : w.model) ?? "NovelAI" : `ComfyUI · ${v.promptMode}`,
          group: v.backendType === "nai" ? "NovelAI" : "ComfyUI"
        };
      })
    ), H = le(
      () => n.stylePresets.map((v) => ({
        value: v.id,
        label: v.name,
        subtitle: v.positivePrefix || void 0
      }))
    ), F = le(
      () => Ya(n.globalCharacters, n.chatCharacters)
    ), ee = le(() => !r.value || !s.value || !u.value ? null : nd(
      n.annotation.draft,
      u.value,
      f.value,
      n.globalCharacters,
      n.chatCharacters
    ));
    function oe(v) {
      return oi(F.value, v.name, v.cardId);
    }
    function I(v) {
      var Y, J;
      const w = oe(v);
      return w != null && w.defaultDynamic ? !!((Y = w.defaultDynamic.tags) != null && Y.trim() || (J = w.defaultDynamic.natural) != null && J.trim()) : !1;
    }
    function P(v) {
      const w = n.annotation.candidates;
      if (w.length <= 1 || V.value < 0) return;
      const Y = (V.value + v + w.length) % w.length, J = w[Y];
      J && i("select-candidate", J.id);
    }
    function U() {
      const v = n.annotation.candidates[n.annotation.candidates.length - 1];
      v && i("select-candidate", v.id);
    }
    function fe() {
      c.value = !1, i("select-candidate", null);
    }
    function K() {
      var w;
      const v = (w = n.runtime) == null ? void 0 : w.failedPhase;
      if (v === "prompting") {
        i("rerun-prompt", { retrySave: !0 });
        return;
      }
      if (v === "saving") {
        i("generate", { retrySave: !0 });
        return;
      }
      if (v === "generating") {
        i("generate");
        return;
      }
      !n.annotation.draft.basePrompt.trim() && !N.value ? i("rerun-prompt") : i("generate");
    }
    async function g() {
      await o({
        title: "删除标注",
        message: "仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。",
        confirmText: "确认删除",
        cancelText: "取消",
        danger: !0
      }) && i("delete");
    }
    function k() {
      const v = L.value;
      if (!v || typeof document > "u") return;
      const w = document.createElement("a");
      w.href = v.path, w.download = v.path.split("/").pop() || `inkframe-${v.id}.png`, w.rel = "noopener", document.body.appendChild(w), w.click(), w.remove();
    }
    function A(v) {
      i("update-draft", { profileId: String(v) });
    }
    function Q(v) {
      i("update-draft", { stylePresetId: String(v) });
    }
    function ie(v) {
      if (v === "custom") {
        i("update-draft", {
          sizePreset: "custom",
          customWidth: n.annotation.draft.customWidth ?? b.value.width,
          customHeight: n.annotation.draft.customHeight ?? b.value.height
        });
        return;
      }
      i("update-draft", { sizePreset: v });
    }
    function pe(v) {
      const w = v.trim();
      if (!w) return;
      const Y = Number(w);
      return Number.isFinite(Y) && Y > 0 ? Math.round(Y) : void 0;
    }
    function Ne(v) {
      i("update-draft", { customWidth: pe(v) });
    }
    function Re(v) {
      i("update-draft", { customHeight: pe(v) });
    }
    function Ke(v) {
      i("update-draft", { basePrompt: v });
    }
    function dt(v) {
      i("update-draft", { nlPrompt: v });
    }
    function jn(v) {
      i("update-draft", { negativeOverride: v === "" ? void 0 : v });
    }
    function S(v, w, Y) {
      const J = n.annotation.draft.characters.map(
        (Z, W) => W === v ? {
          ...Z,
          [w]: Y
        } : { ...Z }
      );
      i("update-draft", { characters: J });
    }
    return (v, w) => {
      var Y, J, Z;
      return C(), T("article", {
        class: de(["ink-card", { "ink-card--orphaned": e.isOrphaned }]),
        "data-ink-card-id": e.annotation.id
      }, [
        D.value ? (C(), T("div", vg, [
          l("div", bg, [
            h(p(q), {
              name: "alert",
              size: 16,
              class: "ink-card-error-icon"
            }),
            l("div", xg, [
              w[16] || (w[16] = l("span", { class: "ink-card-error-title" }, "生成遇到问题", -1)),
              l("span", yg, z(((Y = e.runtime) == null ? void 0 : Y.errorMessage) || "任务执行失败，请检查连接或稍后重试。"), 1)
            ])
          ]),
          l("div", wg, [
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "retry",
              onClick: K
            }, {
              default: G(() => [
                h(p(q), {
                  name: "refresh",
                  size: 13
                }),
                w[17] || (w[17] = l("span", null, "重试", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: w[0] || (w[0] = (W) => r.value = !r.value)
            }, {
              default: G(() => [
                l("span", null, z(r.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            })
          ])
        ])) : B("", !0),
        j.value && !L.value ? (C(), T("div", {
          key: 1,
          class: "ink-card-skeleton",
          style: Ua(x.value),
          role: "status",
          "aria-live": "polite",
          "data-ink-phase": R.value
        }, [
          l("div", _g, [
            l("div", Cg, [
              w[18] || (w[18] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, z(e.annotation.anchor.exact), 9, Ig)
            ]),
            e.isOrphaned ? (C(), T("span", $g, "原文已变动（失锚）")) : B("", !0)
          ]),
          l("div", Pg, [
            l("span", Tg, [
              h(p(q), {
                name: R.value === "prompting" ? "sparkles" : "image",
                size: 18
              }, null, 8, ["name"])
            ]),
            l("span", Ag, z(M.value), 1),
            l("span", Eg, z(((J = u.value) == null ? void 0 : J.name) || e.annotation.draft.profileId) + " · " + z(b.value.width) + "×" + z(b.value.height), 1)
          ]),
          l("div", Mg, [
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "cancel",
              onClick: w[1] || (w[1] = (W) => i("cancel"))
            }, {
              default: G(() => [
                h(p(q), {
                  name: "x-circle",
                  size: 13
                }),
                w[19] || (w[19] = l("span", null, "取消", -1))
              ]),
              _: 1
            })
          ])
        ], 12, Sg)) : L.value ? (C(), T("div", {
          key: 2,
          class: de(["ink-card-gallery", { "ink-card-gallery--controls-visible": c.value }]),
          "data-ink-state": "ready"
        }, [
          l("figure", Ng, [
            l("img", {
              class: "ink-card-gallery-img",
              src: L.value.path,
              alt: e.annotation.anchor.exact,
              loading: "lazy",
              onClick: w[2] || (w[2] = (W) => c.value = !c.value)
            }, null, 8, Og),
            l("div", Lg, [
              l("span", {
                class: "ink-card-quote-pill",
                title: e.annotation.anchor.exact
              }, z(e.annotation.anchor.exact), 9, zg),
              e.isOrphaned ? (C(), T("span", Rg, "原文已变动（失锚）")) : B("", !0)
            ]),
            j.value ? (C(), T("div", Dg, [
              w[21] || (w[21] = l("span", {
                class: "ink-spinner",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", null, z(M.value), 1),
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "cancel",
                onClick: w[3] || (w[3] = rt((W) => i("cancel"), ["stop"]))
              }, {
                default: G(() => [...w[20] || (w[20] = [
                  he(" 取消 ", -1)
                ])]),
                _: 1
              })
            ])) : B("", !0),
            l("span", Vg, z(V.value + 1) + "/" + z(e.annotation.candidates.length), 1),
            l("div", Ug, [
              e.annotation.candidates.length > 1 ? (C(), T(me, { key: 0 }, [
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "prev-candidate",
                  title: "上一张候选",
                  "aria-label": "上一张候选",
                  onClick: w[4] || (w[4] = rt((W) => P(-1), ["stop"]))
                }, [
                  h(p(q), {
                    name: "chevron-left",
                    size: 15
                  })
                ]),
                l("span", jg, z(V.value + 1) + "/" + z(e.annotation.candidates.length), 1),
                l("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "next-candidate",
                  title: "下一张候选",
                  "aria-label": "下一张候选",
                  onClick: w[5] || (w[5] = rt((W) => P(1), ["stop"]))
                }, [
                  h(p(q), {
                    name: "chevron-right",
                    size: 15
                  })
                ]),
                w[22] || (w[22] = l("span", {
                  class: "ink-card-tool-sep",
                  "aria-hidden": "true"
                }, null, -1))
              ], 64)) : B("", !0),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "regenerate",
                title: "再画一张",
                "aria-label": "再画一张",
                disabled: j.value,
                onClick: w[6] || (w[6] = rt((W) => i("generate"), ["stop"]))
              }, [
                h(p(q), {
                  name: "refresh",
                  size: 15
                })
              ], 8, Hg),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "toggle-editor",
                title: r.value ? "收起微调" : "改词与换画风",
                "aria-label": r.value ? "收起微调" : "改词与换画风",
                onClick: w[7] || (w[7] = rt((W) => r.value = !r.value, ["stop"]))
              }, [
                h(p(q), {
                  name: "sliders",
                  size: 15
                })
              ], 8, Fg),
              l("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "hide-image",
                title: "隐藏图片（保留候选）",
                "aria-label": "隐藏图片",
                onClick: rt(fe, ["stop"])
              }, [
                h(p(q), {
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
                onClick: w[8] || (w[8] = rt((W) => i("open-lightbox", L.value.id), ["stop"]))
              }, [
                h(p(q), {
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
                onClick: rt(k, ["stop"])
              }, [
                h(p(q), {
                  name: "download",
                  size: 15
                })
              ])
            ])
          ])
        ], 2)) : $.value ? (C(), T("div", Bg, [
          l("div", Jg, [
            l("div", Kg, [
              w[23] || (w[23] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, z(e.annotation.anchor.exact), 9, Wg)
            ]),
            l("span", Gg, " 已隐藏 · " + z(e.annotation.candidates.length) + " 张候选 ", 1),
            e.isOrphaned ? (C(), T("span", qg, "原文已变动（失锚）")) : B("", !0)
          ]),
          l("div", Yg, [
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "show-image",
              onClick: U
            }, {
              default: G(() => [
                h(p(q), {
                  name: "eye",
                  size: 13
                }),
                w[24] || (w[24] = l("span", null, "显示图片", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: w[9] || (w[9] = (W) => r.value = !r.value)
            }, {
              default: G(() => [
                l("span", null, z(r.value ? "收起草稿" : "展开草稿"), 1)
              ]),
              _: 1
            })
          ])
        ])) : (C(), T("div", Zg, [
          l("div", Xg, [
            l("div", Qg, [
              w[25] || (w[25] = l("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              l("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, z(e.annotation.anchor.exact), 9, ek)
            ]),
            l("div", tk, [
              e.isOrphaned ? (C(), T("span", nk, "原文已变动（失锚）")) : B("", !0),
              l("span", ik, z(((Z = u.value) == null ? void 0 : Z.name) || e.annotation.draft.profileId), 1),
              l("span", ak, z(E.value) + " " + z(b.value.width) + "×" + z(b.value.height), 1)
            ])
          ]),
          l("p", {
            class: de(["ink-card-draft-summary", { "ink-card-draft-summary--empty": !e.annotation.draft.basePrompt.trim() }])
          }, z(e.annotation.draft.basePrompt.trim() || "提示词草稿为空，可点击「展开微调」手写或重写提示词。"), 3),
          l("div", ok, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: w[10] || (w[10] = (W) => r.value = !r.value)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "sliders",
                  size: 13
                }),
                l("span", null, z(r.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "generate",
              onClick: w[11] || (w[11] = (W) => i("generate"))
            }, {
              default: G(() => [
                h(p(q), {
                  name: "sparkles",
                  size: 13
                }),
                w[26] || (w[26] = l("span", null, "生成插图", -1))
              ]),
              _: 1
            })
          ])
        ])),
        r.value ? (C(), T("section", rk, [
          l("div", sk, [
            h(p(kt), {
              label: "模型方案",
              size: "sm",
              "model-value": e.annotation.draft.profileId,
              options: te.value,
              "onUpdate:modelValue": A
            }, null, 8, ["model-value", "options"]),
            h(p(kt), {
              label: "画风预设",
              size: "sm",
              "model-value": d.value,
              options: H.value,
              "onUpdate:modelValue": Q
            }, null, 8, ["model-value", "options"])
          ]),
          l("div", lk, [
            l("span", dk, " 固定画幅（" + z(b.value.width) + " × " + z(b.value.height) + "） ", 1),
            l("div", ck, [
              (C(), T(me, null, Le(a, (W) => l("button", {
                key: W.value,
                type: "button",
                class: de(["ink-card-size-pill", {
                  "ink-card-size-pill--active": e.annotation.draft.sizePreset === W.value
                }]),
                "data-ink-size": W.value,
                "aria-pressed": e.annotation.draft.sizePreset === W.value ? "true" : "false",
                onClick: (ae) => ie(W.value)
              }, z(W.label), 11, uk)), 64))
            ]),
            e.annotation.draft.sizePreset === "custom" ? (C(), T("div", fk, [
              h(p(we), {
                type: "number",
                size: "sm",
                label: "宽度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customWidth ?? b.value.width,
                "onUpdate:modelValue": Ne
              }, null, 8, ["model-value"]),
              h(p(we), {
                type: "number",
                size: "sm",
                label: "高度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customHeight ?? b.value.height,
                "onUpdate:modelValue": Re
              }, null, 8, ["model-value"])
            ])) : B("", !0)
          ]),
          h(p(Ze), {
            label: "主提示词 (basePrompt)",
            rows: 3,
            monospace: "",
            placeholder: "场景、构图、光线、镜头与主体标签...",
            "model-value": e.annotation.draft.basePrompt,
            "onUpdate:modelValue": Ke
          }, null, 8, ["model-value"]),
          _.value ? (C(), $e(p(Ze), {
            key: 0,
            label: "自然语言补充段 (nlPrompt)",
            rows: 2,
            placeholder: "用于混合或 ComfyUI 工作流的自然语言补充描述...",
            "model-value": e.annotation.draft.nlPrompt ?? "",
            "onUpdate:modelValue": dt
          }, null, 8, ["model-value"])) : B("", !0),
          h(p(Ze), {
            label: "单张负面词微调 (negativeOverride)",
            rows: 2,
            monospace: "",
            disabled: m.value,
            hint: m.value ? "NAI V5 性能版已锁定官方重度 UC，不支持单张覆盖。" : "留空时自动沿用当前画风预设的负面词。",
            placeholder: "留空则使用当前画风预设负面词...",
            "model-value": e.annotation.draft.negativeOverride ?? "",
            "onUpdate:modelValue": jn
          }, null, 8, ["disabled", "hint", "model-value"]),
          e.annotation.draft.characters.length > 0 ? (C(), T("div", pk, [
            w[27] || (w[27] = l("span", { class: "ink-field-label" }, "角色动态覆盖（静态核心外貌自动保底）", -1)),
            (C(!0), T(me, null, Le(e.annotation.draft.characters, (W, ae) => (C(), T("div", {
              key: `${W.cardId ?? W.name}-${ae}`,
              class: "ink-card-char-row"
            }, [
              l("div", mk, [
                l("span", gk, [
                  h(p(q), {
                    name: "user",
                    size: 13
                  }),
                  l("span", null, "@" + z(W.name), 1)
                ]),
                l("span", kk, z(I(W) ? "非空时覆盖角色卡默认动态；留空则回退默认动态" : "静态外貌保底，以下内容描述本句服装与动作"), 1)
              ]),
              h(p(we), {
                size: "sm",
                placeholder: "本次动态 / 服装 / 表情 / 姿态（非空时覆盖默认动态）",
                "model-value": W.dynamicOverride ?? "",
                "onUpdate:modelValue": (re) => S(ae, "dynamicOverride", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"]),
              y.value ? (C(), $e(p(we), {
                key: 0,
                size: "sm",
                placeholder: "单角色负面词（可选）",
                "model-value": W.negative ?? "",
                "onUpdate:modelValue": (re) => S(ae, "negative", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"])) : B("", !0)
            ]))), 128))
          ])) : B("", !0),
          l("div", hk, [
            l("button", {
              type: "button",
              class: "ink-card-preview-toggle",
              "data-ink-action": "toggle-preview",
              "aria-expanded": s.value ? "true" : "false",
              onClick: w[12] || (w[12] = (W) => s.value = !s.value)
            }, [
              l("span", bk, [
                h(p(q), {
                  name: "layers",
                  size: 14
                }),
                w[28] || (w[28] = l("span", null, "最终展开预览（实际发给生图模型）", -1))
              ]),
              h(p(q), {
                name: "chevron-down",
                size: 14,
                class: de(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": s.value }])
              }, null, 8, ["class"])
            ], 8, vk),
            s.value && ee.value ? (C(), T("div", xk, [
              l("div", yk, [
                w[29] || (w[29] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
                l("pre", wk, z(ee.value.positive || "（空）"), 1)
              ]),
              ee.value.nl !== void 0 && ee.value.nl !== "" ? (C(), T("div", Sk, [
                w[30] || (w[30] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
                l("pre", _k, z(ee.value.nl), 1)
              ])) : B("", !0),
              l("div", Ck, [
                w[31] || (w[31] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
                l("pre", Ik, z(ee.value.negative || "（空）"), 1)
              ]),
              ee.value.charCaptions && ee.value.charCaptions.length > 0 ? (C(), T("div", $k, [
                l("span", Pk, " 角色分栏 (charCaptions · " + z(ee.value.charCaptions.length) + ") ", 1),
                (C(!0), T(me, null, Le(ee.value.charCaptions, (W, ae) => (C(), T("pre", {
                  key: ae,
                  class: "ink-card-preview-code"
                }, "#" + z(ae + 1) + " + " + z(W.positive || "（空）") + z(W.negative ? `
    - ${W.negative}` : ""), 1))), 128))
              ])) : B("", !0)
            ])) : B("", !0)
          ]),
          l("div", Tk, [
            l("div", Ak, [
              h(p(ne), {
                variant: "secondary",
                size: "sm",
                disabled: j.value,
                "data-ink-action": "rerun-prompt",
                onClick: w[13] || (w[13] = (W) => i("rerun-prompt"))
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "refresh",
                    size: 13
                  }),
                  w[32] || (w[32] = l("span", null, "重写提示词", -1))
                ]),
                _: 1
              }, 8, ["disabled"]),
              h(p(ne), {
                variant: "danger",
                size: "sm",
                "data-ink-action": "delete",
                onClick: g
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "trash",
                    size: 13
                  }),
                  w[33] || (w[33] = l("span", null, "删除标注", -1))
                ]),
                _: 1
              })
            ]),
            l("div", Ek, [
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                onClick: w[14] || (w[14] = (W) => r.value = !1)
              }, {
                default: G(() => [...w[34] || (w[34] = [
                  he(" 收起 ", -1)
                ])]),
                _: 1
              }),
              h(p(ne), {
                variant: "primary",
                size: "sm",
                disabled: j.value,
                "data-ink-action": "editor-generate",
                onClick: w[15] || (w[15] = (W) => i("generate"))
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "sparkles",
                    size: 13
                  }),
                  w[35] || (w[35] = l("span", null, "生成插图", -1))
                ]),
                _: 1
              }, 8, ["disabled"])
            ])
          ])
        ])) : B("", !0)
      ], 10, hg);
    };
  }
}), be = /* @__PURE__ */ jt({
  open: !1,
  target: null,
  annotation: null,
  candidateId: null
});
function Nk(e, t, n) {
  const i = e.candidates;
  if (i.length === 0) return;
  const a = t ?? e.selectedCandidateId, o = (a && i.some((r) => r.id === a) ? a : null) ?? i[0].id;
  be.target = n ? { ...n } : null, be.annotation = e, be.candidateId = o, be.open = !0;
}
function Qn() {
  be.open = !1, be.target = null, be.annotation = null, be.candidateId = null;
}
function Ok(e, t) {
  if (!be.open) return !1;
  const n = be.target;
  if (!n || n.chatId !== e.chatId || n.messageId !== e.messageId || n.swipeId !== e.swipeId || n.annotationId !== e.annotationId)
    return !1;
  if (t.candidates.length === 0)
    return Qn(), !0;
  if (be.annotation = t, !(be.candidateId !== null && t.candidates.some((a) => a.id === be.candidateId))) {
    const a = t.selectedCandidateId;
    be.candidateId = (a && t.candidates.some((o) => o.id === a) ? a : null) ?? t.candidates[0].id;
  }
  return !0;
}
function Jn(e) {
  var i;
  if (!be.open) return !1;
  const t = e.chatId !== void 0 || e.messageId !== void 0 || e.swipeId !== void 0, n = be.target;
  return n ? e.chatId !== void 0 && n.chatId !== e.chatId || e.messageId !== void 0 && n.messageId !== e.messageId || e.swipeId !== void 0 && n.swipeId !== e.swipeId || e.annotationId !== void 0 && n.annotationId !== e.annotationId ? !1 : (Qn(), !0) : t || e.annotationId !== void 0 && ((i = be.annotation) == null ? void 0 : i.id) !== e.annotationId ? !1 : (Qn(), !0);
}
function Pi(e) {
  var o;
  const t = (o = be.annotation) == null ? void 0 : o.candidates;
  if (!t || t.length <= 1) return;
  const n = t.findIndex((r) => r.id === be.candidateId), a = ((n >= 0 ? n : 0) + e + t.length) % t.length;
  be.candidateId = t[a].id;
}
const Lk = /* @__PURE__ */ new Set([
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
function Io(e) {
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
function zk(e) {
  const t = [];
  for (const n of Array.from(e.children))
    n instanceof HTMLElement && (n.hasAttribute("data-inkframe-ignore") || Lk.has(n.tagName.toUpperCase()) && t.push(n));
  return t;
}
function Cs(e, t, n) {
  n.parentNode === e && n.previousSibling === t || e.insertBefore(n, t.nextSibling);
}
function Rk(e, t, n) {
  n.parentNode === e && n.nextSibling === t || e.insertBefore(n, t);
}
function Id(e) {
  for (const t of Array.from(e.children))
    if (t instanceof HTMLElement && t.classList.contains("ink-orphaned-zone") && t.getAttribute("data-inkframe-ignore") === "true")
      return t;
  return null;
}
function Is(e) {
  var t;
  e && ((t = Id(e)) == null || t.remove());
}
function $s(e, t) {
  const n = e.querySelectorAll("[data-inkframe-card-id]");
  for (const i of n)
    t.has(i) || i.remove();
}
function Dk(e) {
  const t = /* @__PURE__ */ new Map();
  let n = null;
  function i(d) {
    d.flashTimer !== null && (clearTimeout(d.flashTimer), d.flashTimer = null), d.app.unmount(), d.hostHandle.dispose(), d.hostHandle.host.remove();
  }
  function a(d) {
    for (const m of d.cards.values())
      i(m);
    d.cards.clear();
    const f = d.mesEl.querySelector(".mes_text") ?? d.mesEl;
    Is(f), t.delete(d.messageId);
  }
  function o(d) {
    const f = t.get(d);
    if (!f) {
      n !== null && Jn({ chatId: n, messageId: d });
      return;
    }
    Jn({
      chatId: f.chatId,
      messageId: f.messageId,
      swipeId: f.swipeId
    }), a(f);
  }
  function r() {
    for (const d of [...t.keys()])
      o(d);
    Jn({}), n = null;
  }
  function s(d, f, m, _, y, b) {
    const x = yd({
      className: "ink-card-host",
      env: { doc: d, win: d.defaultView ?? void 0 }
    });
    x.host.setAttribute("data-inkframe-ignore", "true"), x.host.setAttribute("data-inkframe-card-id", y.id);
    const E = /* @__PURE__ */ jt({
      annotation: Io(y),
      isOrphaned: b,
      chatId: f,
      messageId: m,
      swipeId: _
    }), V = Gl(/* @__PURE__ */ Ve({
      name: "InkframeFloorCardWrapper",
      setup() {
        return () => {
          const N = Ht({
            chatId: E.chatId,
            messageId: E.messageId,
            swipeId: E.swipeId,
            annotationId: E.annotation.id
          });
          return Vl(Mk, {
            annotation: E.annotation,
            runtime: Ge.get(N),
            isOrphaned: E.isOrphaned,
            profiles: O.profiles,
            stylePresets: O.stylePresets,
            globalCharacters: O.globalCharacters,
            chatCharacters: Ee.characters,
            onGenerate: ($) => {
              e.onGenerateImage(
                E.messageId,
                E.swipeId,
                E.annotation.id,
                $
              );
            },
            onRerunPrompt: ($) => {
              e.onRerunPrompt(
                E.messageId,
                E.swipeId,
                E.annotation.id,
                $
              );
            },
            onCancel: () => {
              e.onCancelTask(
                E.messageId,
                E.swipeId,
                E.annotation.id
              );
            },
            onUpdateDraft: ($) => {
              e.onUpdateDraft(
                E.messageId,
                E.swipeId,
                E.annotation.id,
                $
              );
            },
            onDelete: () => {
              Jn({
                chatId: E.chatId,
                messageId: E.messageId,
                swipeId: E.swipeId,
                annotationId: E.annotation.id
              }), e.onDeleteAnnotation(
                E.messageId,
                E.swipeId,
                E.annotation.id
              );
            },
            onSelectCandidate: ($) => {
              e.onSelectCandidate(
                E.messageId,
                E.swipeId,
                E.annotation.id,
                $
              );
            },
            onOpenLightbox: ($) => {
              var M;
              const R = {
                chatId: E.chatId,
                messageId: E.messageId,
                swipeId: E.swipeId,
                annotationId: E.annotation.id
              }, j = be.open, D = be.annotation;
              e.onOpenLightbox(E.annotation, $, R), be.open && be.target === null && (!j || be.annotation !== D) && ((M = be.annotation) == null ? void 0 : M.id) === R.annotationId && (be.target = R);
            }
          });
        };
      }
    }));
    return V.mount(x.mountTarget), {
      annotationId: y.id,
      hostHandle: x,
      app: V,
      state: E,
      flashTimer: null
    };
  }
  function c(d, f, m, _) {
    const y = d.ownerDocument ?? document;
    Cr(y), Wp(d, m, {
      onAnnotate: (I, P) => e.onEnterAnnotation(I, P),
      onAutoSelect: (I) => {
        e.onAutoSelectMessage(I);
      }
    }), n !== null && n !== f && r(), n = f;
    const b = Qt(_), x = en(_, b), E = d.querySelector(".mes_text") ?? d, L = t.get(m);
    if (L && (L.chatId !== f || L.swipeId !== b ? o(m) : L.mesEl !== d && a(L)), !x || x.annotations.length === 0) {
      o(m), Jn({ chatId: f, messageId: m, swipeId: b }), Is(E), $s(E, /* @__PURE__ */ new Set());
      return;
    }
    let V = t.get(m);
    V || (V = {
      chatId: f,
      messageId: m,
      swipeId: b,
      mesEl: d,
      cards: /* @__PURE__ */ new Map()
    }, t.set(m, V));
    const N = new Set(x.annotations.map((I) => I.id));
    for (const [I, P] of [...V.cards.entries()])
      N.has(I) || (i(P), V.cards.delete(I), Jn({
        chatId: V.chatId,
        messageId: V.messageId,
        swipeId: V.swipeId,
        annotationId: I
      }));
    be.open && be.target && be.target.chatId === f && be.target.messageId === m && be.target.swipeId === b && !N.has(be.target.annotationId) && Jn(be.target);
    const $ = zk(E), R = Ql(E).text, j = _.mes ?? "", D = /* @__PURE__ */ new Map(), M = [], te = [];
    for (const I of x.annotations) {
      let P = ai(R, I.anchor);
      if (P.status === "orphaned" && j !== R && (P = ai(j, I.anchor)), P.status === "orphaned")
        te.push(I);
      else if ($.length > 0) {
        const U = Math.max(0, Math.min(P.paragraphIndex, $.length - 1));
        let fe = D.get(U);
        fe || (fe = [], D.set(U, fe)), fe.push({ annotation: I, start: P.start });
      } else
        M.push({ annotation: I, start: P.start });
    }
    const H = (I, P) => I.start - P.start || I.annotation.createdAt - P.annotation.createdAt;
    for (const I of D.values())
      I.sort(H);
    M.sort(H);
    const F = (I, P) => {
      const U = {
        chatId: f,
        messageId: m,
        swipeId: b,
        annotationId: I.id
      };
      Ok(U, Io(I));
      const fe = V.cards.get(I.id);
      if (fe)
        return fe.state.annotation = Io(I), fe.state.isOrphaned = P, fe;
      const K = s(y, f, m, b, I, P);
      return V.cards.set(I.id, K), K;
    };
    for (let I = 0; I < $.length; I += 1) {
      const P = D.get(I);
      if (!P || P.length === 0) continue;
      let U = $[I];
      for (const fe of P) {
        const K = F(fe.annotation, !1);
        Cs(E, U, K.hostHandle.host), U = K.hostHandle.host;
      }
    }
    let ee = Id(E);
    if (te.length > 0 ? ee ? E.lastElementChild !== ee && E.appendChild(ee) : (ee = y.createElement("div"), ee.className = "ink-orphaned-zone", ee.setAttribute("data-inkframe-ignore", "true"), E.appendChild(ee)) : ee && (ee.remove(), ee = null), M.length > 0) {
      let I = ee;
      for (let P = M.length - 1; P >= 0; P -= 1) {
        const U = F(M[P].annotation, !1);
        Rk(E, I, U.hostHandle.host), I = U.hostHandle.host;
      }
    }
    if (ee && te.length > 0) {
      let I = null;
      for (const P of te) {
        const U = F(P, !0);
        I === null ? (U.hostHandle.host.parentNode !== ee || ee.firstChild !== U.hostHandle.host) && ee.insertBefore(U.hostHandle.host, ee.firstChild) : Cs(ee, I, U.hostHandle.host), I = U.hostHandle.host;
      }
    }
    const oe = new Set(
      Array.from(V.cards.values(), (I) => I.hostHandle.host)
    );
    $s(E, oe);
  }
  function u(d) {
    for (const f of t.values()) {
      const m = f.cards.get(d);
      if (!m) continue;
      const _ = m.hostHandle.host;
      typeof _.scrollIntoView == "function" && _.scrollIntoView({ behavior: "smooth", block: "center" });
      const y = m.hostHandle.shadowRoot.querySelector(".ink-card");
      return y && (y.classList.remove("ink-card--flash"), y.classList.add("ink-card--flash"), m.flashTimer !== null && clearTimeout(m.flashTimer), m.flashTimer = setTimeout(() => {
        y.classList.remove("ink-card--flash"), m.flashTimer = null;
      }, 1200)), !0;
    }
    return !1;
  }
  return {
    hydrateMessage: c,
    scrollToAnnotation: u,
    disposeMessage: o,
    disposeAll: r
  };
}
function $d(e = "manual") {
  const t = {
    ...e === "manual" ? { index: { type: "integer", minimum: 1, description: "对应 [1]..[N]，每个编号恰好一次" } } : { quote: { type: "string", minLength: 1, description: "必须逐字摘录本楼正文原句，不得改写" } },
    basePrompt: { type: "string", minLength: 1 },
    nlPrompt: { type: "string" },
    characters: { type: "array", items: { type: "object", additionalProperties: !1, required: ["characterRef"], properties: { characterRef: { type: "string", description: "@角色名；不复述静态外貌" }, dynamicOverride: { type: "string", description: "非空时完全替换默认动态；必须包含所有本次需要保留的服装和动作" }, negative: { type: "string" } } } }
  };
  return `严格输出一个 JSON 数组，禁止解释、Markdown 或额外字段。不得生成宽高或画幅。手动模式按全部编号输出，自动模式输出不超过指定上限的原句。JSON Schema:
` + JSON.stringify({ type: "array", items: { type: "object", additionalProperties: !1, required: [e === "manual" ? "index" : "quote", "basePrompt", "characters"], properties: t } }, null, 2);
}
function Pd(e) {
  const t = [], n = e.replace(/<think\b[^>]*>([\s\S]*?)<\/think\s*>/gi, (i, a) => (t.push(a), ""));
  if (/<\/?think\b/i.test(n)) throw new Error("思考块未闭合，无法解析提示词");
  return { text: n.trim(), thinkContent: t.join(`

`) };
}
const Ps = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function Ts(e, t) {
  if (Object.keys(e).some((n) => !t.includes(n))) throw new Error("提示词 JSON 含未约定字段");
}
function $o(e, t) {
  if (e !== void 0 && typeof e != "string") throw new Error(`${t} 必须为字符串`);
  return e;
}
function Vk(e, t = { mode: "manual", selectionCount: 1 }) {
  const n = typeof t == "number" ? { mode: "manual", selectionCount: t } : t, i = Pd(e), a = i.text.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, "$1").trim();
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
  const s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), u = o.map((d) => {
    if (!Ps(d)) throw new Error("提示词条目必须为对象");
    if (Ts(d, [n.mode === "manual" ? "index" : "quote", "basePrompt", "nlPrompt", "characters"]), typeof d.basePrompt != "string" || !d.basePrompt.trim()) throw new Error("basePrompt 不能为空");
    if (!Array.isArray(d.characters)) throw new Error("characters 必须为数组");
    const f = { basePrompt: d.basePrompt.trim(), nlPrompt: $o(d.nlPrompt, "nlPrompt"), characters: d.characters.map((m) => {
      if (!Ps(m)) throw new Error("角色槽必须为对象");
      if (Ts(m, ["characterRef", "dynamicOverride", "negative"]), typeof m.characterRef != "string" || !/^@\S/.test(m.characterRef.trim())) throw new Error("角色必须使用 @角色名 引用");
      return { name: m.characterRef.trim().slice(1), dynamicOverride: $o(m.dynamicOverride, "dynamicOverride"), negative: $o(m.negative, "negative") };
    }) };
    if (n.mode === "manual") {
      if (!Number.isInteger(d.index) || d.index < 1 || d.index > r || s.has(d.index)) throw new Error("选句编号缺失、重复或越界");
      f.index = d.index, s.add(f.index);
    } else {
      if (typeof d.quote != "string" || !d.quote.trim() || c.has(d.quote) || n.sourceText !== void 0 && !n.sourceText.includes(d.quote)) throw new Error("自动选句 quote 必须为本楼不重复的原文摘录");
      f.quote = d.quote, c.add(f.quote);
    }
    return f;
  });
  return n.mode === "manual" && u.sort((d, f) => d.index - f.index), { items: u, thinkContent: i.thinkContent, cleanedText: a };
}
function Uk(e) {
  var r;
  const t = e.mode ?? "manual", n = Math.max(0, Math.min(5, Math.floor(e.contextPreviousMessages ?? 1))), i = n ? (e.previousMessages ?? []).slice(-n).map((s, c) => `[前文 ${c + 1}] ${typeof s == "string" ? s : `${s.name ?? ""}: ${s.mes}`}`).join(`
`) : "", a = (e.characters ?? []).map((s) => {
    var c, u, d, f;
    return { name: s.name, aliases: s.aliases, briefNote: s.briefNote ?? "", hasDefaultDynamic: !!((u = (c = s.defaultDynamic) == null ? void 0 : c.tags) != null && u.trim() || (f = (d = s.defaultDynamic) == null ? void 0 : d.natural) != null && f.trim()) };
  }), o = t === "auto" ? `从本楼正文选择 0..${Math.max(1, Math.min(5, e.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。` : (e.selections ?? []).map((s, c) => `[${c + 1}] ${s}`).join(`
`);
  if (t === "manual" && !((r = e.selections) != null && r.length)) throw new Error("手动模式至少需要一条选句");
  return [
    { role: "system", content: [e.preset.systemRules, e.preset.extraRules, e.preset.contextTemplate, $d(t)].map((s) => s.trim()).filter(Boolean).join(`

`) },
    { role: "user", content: [i && `前文（仅供理解，不可选句）：
${i}`, `角色名录：
${JSON.stringify(a)}`, `本楼正文：
${e.text}`, `选句任务：
${o}`].filter(Boolean).join(`

`) }
  ];
}
function jk() {
  const e = new Uint32Array(2);
  let t;
  do
    crypto.getRandomValues(e), t = (e[0] & 2097151) * 4294967296 + e[1];
  while (t >= Number.MAX_SAFE_INTEGER);
  return t;
}
function Ot(e) {
  throw new Je({ code: "WORKFLOW_ERROR", userMessage: e });
}
const it = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Td(e, t, n, i) {
  (!Number.isSafeInteger(i) || i < 0 || i >= Number.MAX_SAFE_INTEGER) && Ot("seed 必须是有效的非负安全整数"), [n.width, n.height].every((d) => Number.isInteger(d) && d > 0) || Ot("画幅宽高必须为正整数");
  let a = !1, o = !1, r = "";
  for (let d = 0; d < e.length; d++) {
    const f = e[d];
    if (!a && f === "%") {
      const m = /^(%width%|%height%|%seed%)/.exec(e.slice(d));
      if (m) {
        r += JSON.stringify(m[0]), d += m[0].length - 1;
        continue;
      }
    }
    r += f, f === '"' && !o && (a = !a), o = f === "\\" && !o;
  }
  let s;
  try {
    s = JSON.parse(r);
  } catch {
    Ot("工作流不是有效 JSON，请导出 ComfyUI API 格式");
  }
  (!it(s) || !Object.keys(s).length || Object.values(s).some((d) => !it(d) || typeof d.class_type != "string" || !it(d.inputs))) && Ot("工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）"), !e.includes("%prompt%") && !e.includes("%nl%") && Ot("工作流至少需要 %prompt% 或 %nl% 占位符");
  const c = {
    "%prompt%": e.includes("%nl%") ? t.positive : $a(t.positive, t.nl),
    "%nl%": t.nl ?? "",
    "%negative_prompt%": t.negative,
    "%width%": n.width,
    "%height%": n.height,
    "%seed%": i
  }, u = (d) => typeof d == "string" ? Object.hasOwn(c, d) ? c[d] : d.replace(/%[a-z_]+%/gi, (f) => (Object.hasOwn(c, f) || Ot(`未知工作流占位符：${f}`), String(c[f]))) : Array.isArray(d) ? d.map(u) : it(d) ? Object.fromEntries(Object.entries(d).map(([f, m]) => [f, u(m)])) : d;
  return u(s);
}
function Ti(e, t) {
  return e.endpoint.replace(/\/+$/, "") + t;
}
function Hk(e, t = 500) {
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
async function Fk(e) {
  var y, b;
  if (e.connection.type !== "comfyui" || !e.profile.comfyParams) throw new Je({ code: "CONFIG_ERROR", userMessage: "缺少 ComfyUI 连接或工作流" });
  const t = e.connection, n = Td(e.profile.comfyParams.workflowJson, e.prompt, e.dimensions, e.seed), i = Za(e.signal, t.timeoutMs), a = { ...(y = e.getStHeaders) == null ? void 0 : y.call(e), "Content-Type": "application/json" }, o = { "Content-Type": "application/json" };
  t.authHeaderName && e.secret && (o[t.authHeaderName] = e.secret);
  const r = t.channel === "st_proxy" ? "/api/sd/comfy/generate" : Ti(t, "/prompt"), s = crypto.randomUUID(), c = t.channel === "st_proxy" ? { url: t.endpoint, prompt: JSON.stringify({ prompt: n }) } : { prompt: n, client_id: s };
  let u, d = !1, f;
  const m = async () => {
    let x;
    try {
      x = await (await Xt(Ti(t, "/queue"), { headers: o })).json();
    } catch {
    }
    const E = ($) => {
      if (!Array.isArray($)) return;
      const R = $.find((j) => Array.isArray(j) && typeof j[1] == "string" && (u ? j[1] === u : it(j[3]) && j[3].client_id === s));
      return Array.isArray(R) ? R[1] : void 0;
    }, L = it(x) ? E(x.queue_running) : void 0, V = it(x) ? E(x.queue_pending) : void 0, N = L ?? V ?? u;
    N && await Xt(Ti(t, L ? "/interrupt" : "/queue"), {
      method: "POST",
      headers: o,
      body: JSON.stringify(L ? { prompt_id: N } : { delete: [N] })
    });
  }, _ = () => {
    t.channel !== "direct" || !d || (f = m().catch((x) => console.warn("Inkframe ComfyUI 取消请求失败", x instanceof Je ? x.code : "NETWORK")));
  };
  i.signal.addEventListener("abort", _, { once: !0 });
  try {
    (b = e.onPayloadReady) == null || b.call(e, c, r), d = !0;
    const x = await Xt(r, { method: "POST", headers: t.channel === "st_proxy" ? a : o, body: JSON.stringify(c), signal: i.signal });
    let E;
    if (t.channel === "st_proxy") {
      const L = await x.json();
      E = await Tn(it(L) && typeof L.data == "string" ? L.data : L, { signal: i.signal });
    } else {
      const L = await x.json();
      for ((!it(L) || typeof L.prompt_id != "string") && Ot(`ComfyUI 未返回 prompt_id：${JSON.stringify(L)}`), u = L.prompt_id; ; ) {
        i.signal.throwIfAborted();
        const N = await (await Xt(Ti(t, `/history/${encodeURIComponent(u)}`), { headers: o, signal: i.signal })).json();
        it(N) || Ot("ComfyUI history 格式无效");
        const $ = N[u];
        if (it($)) {
          it($.status) && $.status.status_str === "error" && Ot(`ComfyUI 执行失败：${JSON.stringify($.status)}`), it($.outputs) || Ot("ComfyUI 输出缺失");
          const j = Object.values($.outputs).flatMap((te) => it(te) && Array.isArray(te.images) ? te.images : [])[0];
          (!it(j) || typeof j.filename != "string") && Ot("ComfyUI 未返回有效图片文件");
          const D = new URLSearchParams({ filename: j.filename, subfolder: typeof j.subfolder == "string" ? j.subfolder : "", type: typeof j.type == "string" ? j.type : "output" }), M = await Xt(Ti(t, `/view?${D}`), { headers: o, signal: i.signal });
          E = await Tn(await M.arrayBuffer(), { signal: i.signal });
          break;
        }
        await Hk(i.signal);
      }
    }
    return i.signal.throwIfAborted(), { ...E, responseFormat: E.format, seed: e.seed, ...e.dimensions, payloadSent: c, endpoint: r };
  } catch (x) {
    throw Xa(x, i);
  } finally {
    i.signal.removeEventListener("abort", _), i.dispose(), await f;
  }
}
const Bk = () => new Je({ code: "CANCELLED", userMessage: "任务已取消" });
class As {
  constructor(t, n = 1) {
    an(this, "concurrency");
    an(this, "pending", []);
    an(this, "active", 0);
    this.concurrency = t === "nai" ? 1 : Math.max(1, Math.floor(n) || 1);
  }
  enqueue(t, n = {}) {
    var u, d;
    const i = new AbortController();
    let a, o;
    const r = new Promise((f, m) => {
      a = f, o = m;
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
        var f;
        return (f = n.signal) == null ? void 0 : f.removeEventListener("abort", c);
      },
      execute: async () => {
        try {
          i.signal.throwIfAborted();
          const f = await t(i.signal, s.runToken);
          s.cancelled || a(f);
        } catch (f) {
          s.cancelled || o(f);
        } finally {
          s.finished = !0, s.cleanup();
        }
      }
    }, c = () => {
      var f;
      s.cancelled || s.finished || (s.cancelled = !0, i.abort(), s.reject(Bk()), s.cleanup(), s.running || (this.pending = this.pending.filter((m) => m !== s)), s.position = -1, (f = s.notify) == null || f.call(s, -1), this.updatePositions());
    };
    return (u = n.signal) == null || u.addEventListener("abort", c, { once: !0 }), (d = n.signal) != null && d.aborted ? c() : (this.pending.push(s), this.updatePositions(), this.drain()), { promise: r, cancel: c, runToken: s.runToken, get queuePosition() {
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
const Jk = { nai: new As("nai"), comfyui: new As("comfyui") }, Ye = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Be(e) {
  throw new Je({ code: "INVALID_RESPONSE", userMessage: "提示词 API 响应无效，请查看错误原文", rawDetail: e });
}
function Ad(e) {
  const t = e.connection;
  if (t.mode === "st_main") {
    const i = e.mainConfig ?? hf();
    return {
      chat_completion_source: i.source,
      model: i.model,
      reverse_proxy: i.reverseProxy ?? "",
      proxy_password: i.proxyPassword ?? "",
      ...i.source === "custom" ? { custom_url: i.customUrl ?? "", custom_include_headers: i.customIncludeHeaders ?? "", custom_include_body: i.customIncludeBody ?? "", custom_exclude_body: i.customExcludeBody ?? "" } : {}
    };
  }
  if (!t.baseUrl.trim()) throw new Je({ code: "CONFIG_ERROR", userMessage: "请先填写提示词 API 地址" });
  const n = new URL(t.baseUrl);
  if (!["http:", "https:"].includes(n.protocol)) throw new Je({ code: "CONFIG_ERROR", userMessage: "提示词 API 地址必须是 HTTP(S) URL" });
  return { chat_completion_source: "openai", model: t.model, reverse_proxy: t.baseUrl.replace(/\/+$/, ""), proxy_password: e.secret ?? "" };
}
function wn(e, t) {
  return e == null ? "" : (typeof e != "string" && Be(t), e);
}
function Ed(e, t) {
  (!Ye(e) || e.error != null || e.type === "error") && Be(t);
  const n = { text: "", reasoning: "", finished: !1 }, i = (a, o = !1) => {
    Array.isArray(a) || Be(t);
    for (const r of a)
      if (Ye(r) || Be(t), o) {
        const s = wn(r.text, t);
        r.thought ? n.reasoning += s : n.text += s;
      } else r.type === "thinking" ? n.reasoning += wn(r.thinking, t) : r.type === "text" && (n.text += wn(r.text, t));
  };
  if (Array.isArray(e.content))
    i(e.content);
  else if (Ye(e.responseContent) && Array.isArray(e.responseContent.parts))
    i(e.responseContent.parts, !0);
  else if (Array.isArray(e.candidates) && e.candidates.length) {
    const a = e.candidates[0];
    Ye(a) || Be(t), a.content !== void 0 && (Ye(a.content) || Be(t), i(a.content.parts, !0)), n.finished = typeof a.finishReason == "string" && !!a.finishReason;
  } else if (Array.isArray(e.choices) && e.choices.length) {
    const a = e.choices[0];
    Ye(a) || Be(t);
    const o = Ye(a.delta) ? a.delta : Ye(a.message) ? a.message : void 0;
    n.text = wn((o == null ? void 0 : o.content) ?? a.text, t), n.reasoning = wn((o == null ? void 0 : o.reasoning_content) ?? (o == null ? void 0 : o.reasoning), t), n.finished = a.finish_reason !== void 0 && a.finish_reason !== null;
  } else e.type === "content_block_delta" ? (Ye(e.delta) || Be(t), n.text = wn(e.delta.text, t), n.reasoning = wn(e.delta.thinking, t), n.finished = e.delta.stop_reason != null) : e.type === "message_stop" || e.type === "message-end" || e.type === "stream-end" ? n.finished = !0 : e.type === "message_delta" ? (Ye(e.delta) || Be(t), n.finished = e.delta.stop_reason != null) : Ye(e.delta) && Ye(e.delta.message) && Ye(e.delta.message.content) ? (n.text = wn(e.delta.message.content.text, t), n.finished = e.delta.finish_reason != null) : Ye(e.message) && Array.isArray(e.message.content) ? i(e.message.content) : !["message_start", "content_block_start", "content_block_stop", "ping", "message-start", "content-start", "content-end"].includes(String(e.type)) && !e.usage && Be(t);
  return n;
}
function Kk(e, t) {
  const { text: n, reasoning: i } = Ed(e, t);
  return n.trim() || Be(t), i ? `<think>${i}</think>
${n}` : n;
}
async function Wk(e, t) {
  e.body || Be("流式响应缺少 body");
  const n = e.body.getReader(), i = new TextDecoder();
  let a = "", o = "", r = "", s = "", c = !1, u = !1;
  const d = (m) => {
    const _ = m.split(/\r?\n/).filter((x) => x.startsWith("data:")).map((x) => x.slice(5).replace(/^ /, "")).join(`
`);
    if (!_) return;
    if (_.trim() === "[DONE]") {
      c = !0;
      return;
    }
    let y;
    try {
      y = JSON.parse(_);
    } catch {
      Be(_);
    }
    const b = Ed(y, _);
    r += b.text, s += b.reasoning, u || (u = b.finished);
  }, f = () => {
    n.cancel().catch((m) => console.warn("Inkframe LLM 流取消失败", String(m)));
  };
  t == null || t.addEventListener("abort", f, { once: !0 });
  try {
    for (t == null || t.throwIfAborted(); !c; ) {
      const m = await n.read();
      t == null || t.throwIfAborted();
      const _ = i.decode(m.value, { stream: !m.done });
      o += _, a += _;
      let y;
      for (; (y = /\r?\n\r?\n/.exec(a)) && (d(a.slice(0, y.index)), a = a.slice(y.index + y[0].length), !c); )
        ;
      if (m.done) {
        a.trim() && d(a);
        break;
      }
    }
    return !c && !u && Be(`流式响应意外中断：${o}`), r.trim() || Be(o || "提示词 API 返回空内容"), c && await n.cancel(), { text: s ? `<think>${s}</think>
${r}` : r, rawResponse: o };
  } finally {
    t == null || t.removeEventListener("abort", f), n.releaseLock();
  }
}
async function Gk(e) {
  var r, s, c;
  const t = "/api/backends/chat-completions/generate", n = e.connection, i = Ad(e);
  if (!i.model) throw new Je({ code: "CONFIG_ERROR", userMessage: "请先选择提示词模型" });
  if (!e.messages.length) throw new Je({ code: "CONFIG_ERROR", userMessage: "提示词请求不能为空" });
  const a = { ...i, messages: e.messages, stream: n.stream, temperature: n.temperature, max_tokens: n.maxTokens }, o = Za(e.signal, n.timeoutMs || 12e4);
  try {
    (r = e.onPayloadReady) == null || r.call(e, a, t);
    const u = await Xt(t, { method: "POST", headers: { ...e.headers ?? kr(), "Content-Type": "application/json" }, body: JSON.stringify(a), signal: o.signal });
    let d;
    if ((s = u.headers.get("content-type")) != null && s.includes("text/event-stream") || n.stream && !((c = u.headers.get("content-type")) != null && c.includes("application/json")))
      d = await Wk(u, o.signal);
    else {
      const f = await u.text();
      let m;
      try {
        m = JSON.parse(f);
      } catch {
        Be(f);
      }
      d = { text: Kk(m, f), rawResponse: f };
    }
    return o.signal.throwIfAborted(), { ...d, payloadSent: a, httpStatus: u.status };
  } catch (u) {
    throw Xa(u, o);
  } finally {
    o.dispose();
  }
}
async function Md(e) {
  const t = Za(e.signal, e.connection.timeoutMs || 12e4);
  try {
    const i = await (await Xt("/api/backends/chat-completions/status", { method: "POST", headers: { ...e.headers ?? kr(), "Content-Type": "application/json" }, body: JSON.stringify(Ad(e)), signal: t.signal })).text();
    let a;
    try {
      a = JSON.parse(i);
    } catch {
      Be(i);
    }
    Ye(a) && a.error && Be(i);
    const o = Array.isArray(a) ? a : Ye(a) ? a.data ?? a.models : void 0;
    Array.isArray(o) || Be(i);
    const r = o.map((s) => typeof s == "string" ? s : Ye(s) && typeof s.id == "string" ? s.id : void 0);
    return r.some((s) => s === void 0) && Be(i), t.signal.throwIfAborted(), [...new Set(r)];
  } catch (n) {
    throw Xa(n, t);
  } finally {
    t.dispose();
  }
}
async function qk(e) {
  return { ok: !0, models: await Md(e) };
}
const et = /* @__PURE__ */ jt([]);
function Nd(e) {
  const t = yr({ ...e, id: e.id ?? crypto.randomUUID(), timestamp: e.timestamp ?? Date.now() });
  return et.push(t), et.length > 80 && et.splice(0, et.length - 80), t.id;
}
function fn(e, t) {
  const n = et.find((i) => i.id === e);
  n && Object.assign(n, yr(t));
}
function Yk() {
  et.splice(0);
}
function Zk(e) {
  const t = e === void 0 ? et : et.find((n) => n.id === e);
  if (t === void 0) throw new Error("调试日志不存在");
  return JSON.stringify(yr(t), null, 2);
}
const Go = /* @__PURE__ */ new Set();
function Xk(e) {
  return Go.add(e), () => {
    Go.delete(e);
  };
}
function Rt(e) {
  for (const t of Go) t(e);
}
function Vn(e, t = {}) {
  var r;
  const n = It(), i = (r = n.chat) == null ? void 0 : r[e];
  if (!i) return;
  const a = Yt(n), o = Qt(i);
  if (!(t.chatId !== void 0 && t.chatId !== a || t.swipeId !== void 0 && t.swipeId !== o))
    return { context: n, message: i, messageId: e, chatId: a, swipeId: o, text: i.mes };
}
function zn(e) {
  var n;
  const t = xt();
  return !!t && Yt(t) === e.chatId && ((n = t.chat) == null ? void 0 : n[e.messageId]) === e.message && Qt(e.message) === e.swipeId && e.message.mes === e.text;
}
function Xi(e, t) {
  return { chatId: e.chatId, messageId: e.messageId, swipeId: e.swipeId, annotationId: t };
}
function tn(e, t) {
  var n;
  return (n = en(e.message, e.swipeId)) == null ? void 0 : n.annotations.find((i) => i.id === t);
}
function An(e, t, n) {
  return zn(e) && yi(t, n) ? tn(e, t.annotationId) : void 0;
}
let Es = Promise.resolve();
function Un(e, t, n) {
  t(), Rt(e.messageId);
  const i = Es.then(async () => {
    try {
      await Xf(e.context);
    } catch (a) {
      throw n == null || n(), Rt(e.messageId), a;
    }
  });
  return Es = i.then(() => {
  }, () => {
  }), i;
}
function ro(e = O.activeProfileId) {
  const t = O.profiles.find((n) => n.id === e);
  if (!t) throw new Error("请先选择有效的模型方案");
  return t;
}
function Od(e, t, n, i) {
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
function Ld(e, t) {
  const n = Ya(O.globalCharacters, Ee.characters);
  Object.assign(e.draft, {
    basePrompt: t.basePrompt,
    nlPrompt: t.nlPrompt,
    characters: t.characters.map((i) => {
      var a;
      return { ...i, cardId: (a = oi(n, i.name)) == null ? void 0 : a.id };
    })
  });
}
const Ui = () => Ee.autoGenerateOverride ?? O.autoGenerateAfterPrompt, Po = () => Ee.autoSelectOverride ?? O.autoSelectOnAssistantMessage;
function Qi(e) {
  return {
    errorSummary: e instanceof Error ? e.message : String(e),
    ...e instanceof Je && e.httpStatus !== void 0 ? { httpStatus: e.httpStatus } : {},
    errorRaw: e instanceof Je ? e.rawDetail ?? e.message : String(e)
  };
}
async function zd(e, t, n, i, a) {
  var f, m;
  const o = O.llmConnections.find((_) => _.id === O.activeLlmConnectionId);
  if (!o) throw new Error("请先配置提示词连接");
  const r = O.llmPresets.find((_) => _.id === t.llmPresetId);
  if (!r) throw new Error("提示词预设不存在");
  const s = Uk({
    preset: r,
    text: e.text,
    ...i,
    previousMessages: (f = e.context.chat) == null ? void 0 : f.slice(0, e.messageId),
    contextPreviousMessages: O.contextPreviousMessages,
    characters: Ya(O.globalCharacters, Ee.characters)
  });
  let c = { url: o.baseUrl, model: o.model, stream: o.stream, messages: s };
  const u = Date.now(), d = Nd({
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
    const _ = await Gk({
      connection: JSON.parse(JSON.stringify(o)),
      secret: Aa(Gn(o.id)),
      signal: n.signal,
      messages: s,
      onPayloadReady: (b, x) => {
        const E = b;
        c = { ...c, url: E.custom_url || E.reverse_proxy || x, model: E.model ?? o.model }, fn(d, { llmDetail: c });
      }
    });
    c = { ...c, rawResponse: _.rawResponse }, fn(d, { httpStatus: _.httpStatus, llmDetail: c }), c = { ...c, thinkContent: Pd(_.text).thinkContent }, fn(d, { llmDetail: c });
    const y = Vk(_.text, { ...i, selectionCount: (m = i.selections) == null ? void 0 : m.length, sourceText: e.text });
    return c = { ...c, parsedDraft: y.items }, fn(d, {
      status: n.signal.aborted || !zn(e) ? "cancelled" : "success",
      durationMs: Date.now() - u,
      llmDetail: c
    }), y.items;
  } catch (_) {
    const { errorRaw: y, ...b } = Qi(_);
    throw fn(d, {
      status: n.signal.aborted || !zn(e) ? "cancelled" : "error",
      durationMs: Date.now() - u,
      ...b,
      llmDetail: { ...c, errorRaw: y }
    }), _;
  }
}
async function Rd(e, t, n, i = {}) {
  const a = new AbortController(), o = [], r = () => {
    o.every((c) => !yi(c.target, c.runToken)) && a.abort(), Rt(e.messageId);
  };
  for (const c of t) {
    const u = Xi(e, c.id), d = Pa(u, "prompting", r, { reusePending: i.retrySave });
    d && o.push({ target: u, runToken: d.runToken, annotation: c, pendingDraft: i.retrySave ? d.pendingDraft : void 0 });
  }
  if (!o.length) return [];
  n || Rt(e.messageId);
  const s = [];
  try {
    if (await (n == null ? void 0 : n()), !zn(e) || a.signal.aborted) return [];
    const c = o.filter((_) => An(e, _.target, _.runToken));
    if (!c.length) return [];
    let u;
    i.retrySave && c.every((_) => _.pendingDraft) ? u = c.map((_) => _.pendingDraft) : u = await zd(
      e,
      ro(c[0].annotation.draft.profileId),
      a,
      { mode: "manual", selections: c.map((_) => _.annotation.anchor.exact) },
      c.map((_) => _.annotation.id)
    );
    const d = c.filter((_) => An(e, _.target, _.runToken));
    if (!d.length) return [];
    const f = /* @__PURE__ */ new Map();
    await Un(e, () => {
      for (let _ = 0; _ < c.length; _++) {
        const y = c[_], b = An(e, y.target, y.runToken);
        b && (f.set(b.id, JSON.parse(JSON.stringify(b.draft))), Ld(b, u[_]), pn(y.target, y.runToken, { pendingDraft: u[_] }));
      }
    }, () => {
      for (let _ = 0; _ < c.length; _++) {
        const y = c[_], b = tn(e, y.target.annotationId), x = f.get(y.target.annotationId);
        b && x && (b.draft = x);
      }
    });
    const m = [];
    for (const _ of d) {
      pn(_.target, _.runToken, { pendingDraft: void 0 });
      const y = An(e, _.target, _.runToken);
      y && (s.push(y), Ui() ? m.push($r(
        e.messageId,
        e.swipeId,
        y.id,
        { trigger: "auto", expectedRunToken: _.runToken }
      )) : Ct(_.target, _.runToken));
    }
    await Promise.all(m);
  } catch (c) {
    for (const u of o) An(e, u.target, u.runToken) && (a.signal.aborted ? Ct(u.target, u.runToken) : pn(u.target, u.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Qi(c).errorSummary }));
  } finally {
    for (const c of o) (!zn(e) || !tn(e, c.target.annotationId)) && Ct(c.target, c.runToken);
    Rt(e.messageId);
  }
  return s;
}
async function Qk(e, t, n = {}) {
  var f;
  const i = Vn(e, n);
  if (!i) return [];
  if (n.expectedMessageText !== void 0 && i.message.mes !== n.expectedMessageText) throw new Error("消息正文已修改，请重新选择标注片段");
  if (!t.length) return [];
  const a = ro(), o = n.domText ?? i.text, r = (m) => {
    const _ = ai(o, m);
    return _.status !== "orphaned" || o === i.text ? _ : ai(i.text, m);
  }, s = ((f = en(i.message, i.swipeId)) == null ? void 0 : f.annotations) ?? [], c = new Set(s.map((m) => m.id)), u = [];
  for (const m of s) {
    const _ = r(m.anchor);
    _.status !== "orphaned" && u.push(_);
  }
  const d = t.filter((m) => {
    if (c.has(m.id)) return !1;
    const _ = r(m.anchor);
    return _.status === "orphaned" || u.some((y) => _.start < y.end && y.start < _.end) ? !1 : (c.add(m.id), u.push(_), !0);
  }).map((m) => Od(m.id, m.anchor, "manual", a));
  return d.length ? Rd(i, d, () => Un(i, () => {
    for (const m of d) ud(i.message, m, i.swipeId);
  })) : [];
}
async function eh(e, t, n, i = {}) {
  const a = Vn(e, { swipeId: t }), o = a && tn(a, n);
  a && o && await Rd(a, [o], void 0, i);
}
function ka(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
  return `${e.length}:${(t >>> 0).toString(16)}`;
}
async function Dd(e, t = {}) {
  var m, _, y;
  const n = Vn(e, t), i = t.source ?? "manual";
  if (!n || !n.text.trim() || i === "auto" && !Po()) return [];
  const a = ka(n.text);
  if (i === "auto" && ((m = en(n.message, n.swipeId)) == null ? void 0 : m.autoPlannedHash) === a) return [];
  const o = new AbortController(), r = Xi(n, "$auto-select"), s = Pa(r, "prompting", () => o.abort());
  if (!s) return [];
  const c = () => zn(n) && yi(r, s.runToken) && !o.signal.aborted && (i !== "auto" || Po()), u = i === "auto" ? On(Po, (b) => {
    !b && yi(r, s.runToken) && si(r);
  }, { flush: "sync" }) : void 0, d = [], f = [];
  Rt(e);
  try {
    const b = ro(), x = await zd(
      n,
      b,
      o,
      { mode: "auto", maxSelections: Math.max(1, Math.min(5, t.maxSelections ?? O.autoSelectMaxSentences)) },
      []
    );
    if (!c()) return [];
    const E = [];
    for (const V of ((_ = en(n.message, n.swipeId)) == null ? void 0 : _.annotations) ?? []) {
      const N = ai(n.text, V.anchor);
      N.status !== "orphaned" && E.push(N);
    }
    for (const V of x) {
      const N = V.quote;
      let $ = n.text.indexOf(N);
      for (; $ >= 0 && E.some((j) => $ < j.end && $ + N.length > j.start); ) $ = n.text.indexOf(N, $ + 1);
      if ($ < 0) continue;
      const R = Od(crypto.randomUUID(), Yl(n.text, $, $ + N.length), i, b);
      Ld(R, V), d.push(R), E.push({ start: $, end: $ + N.length });
    }
    for (const V of d) {
      const N = Xi(n, V.id), $ = Pa(N, "prompting");
      $ && f.push({ target: N, runToken: $.runToken });
    }
    if (await Un(n, () => {
      for (const V of d) ud(n.message, V, n.swipeId);
      i === "auto" && (en(n.message, n.swipeId, !0).autoPlannedHash = a);
    }), !c()) return [];
    Ct(r, s.runToken);
    const L = [];
    for (const V of f)
      An(n, V.target, V.runToken) && (Ui() ? L.push($r(
        e,
        n.swipeId,
        V.target.annotationId,
        { trigger: "auto", expectedRunToken: V.runToken }
      )) : Ct(V.target, V.runToken));
    await Promise.all(L);
  } catch (b) {
    c() && pn(r, s.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Qi(b).errorSummary });
    for (const x of f) An(n, x.target, x.runToken) && pn(x.target, x.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Qi(b).errorSummary });
    return [];
  } finally {
    u == null || u(), Ct(r, s.runToken);
    for (const b of f)
      (!zn(n) || ((y = Ge.get(Ht(b.target))) == null ? void 0 : y.phase) !== "error") && Ct(b.target, b.runToken);
    Rt(e);
  }
  return d;
}
async function $r(e, t, n, i = {}) {
  var x, E, L, V;
  const a = Vn(e, { swipeId: t }), o = a && tn(a, n);
  if (!a || !o) return;
  const r = Xi(a, n), s = new AbortController();
  if (i.trigger === "auto" && !Ui()) {
    i.expectedRunToken && Ct(r, i.expectedRunToken);
    return;
  }
  if (i.expectedRunToken && ((x = Ge.get(Ht(r))) == null ? void 0 : x.phase) !== "prompting") return;
  const c = i.expectedRunToken ? rp(r, i.expectedRunToken, "queued", () => s.abort()) : Pa(r, "queued", () => s.abort(), { reusePending: i.retrySave });
  if (!c) return;
  const u = () => !s.signal.aborted && !!An(a, r, c.runToken) && (i.trigger !== "auto" || Ui()), d = i.trigger === "auto" ? On(Ui, (N) => {
    !N && yi(r, c.runToken) && si(r);
  }, { flush: "sync" }) : void 0, f = Date.now();
  let m, _, y = "generating";
  const b = async (N) => {
    if (!u()) throw new DOMException("任务已失效", "AbortError");
    const $ = tn(a, n), R = $.selectedCandidateId;
    await Un(a, () => {
      Yf($, N), y = "saving", pn(r, c.runToken, { pendingCandidate: N });
    }, () => {
      $.candidates = $.candidates.filter((j) => j.id !== N.id), $.selectedCandidateId === N.id && ($.selectedCandidateId = R);
    }), pn(r, c.runToken, { pendingCandidate: void 0 });
  };
  Rt(e);
  try {
    if (!u()) throw new DOMException("任务已失效", "AbortError");
    if (i.retrySave && c.pendingCandidate) {
      await b(c.pendingCandidate), Ct(r, c.runToken);
      return;
    }
    const N = JSON.parse(JSON.stringify(o.draft)), $ = JSON.parse(JSON.stringify(ro(N.profileId))), R = O.imageConnections.find((I) => I.id === $.connectionId && I.type === $.backendType);
    if (!R) throw new Error("生图连接不存在或后端类型不匹配");
    const j = O.stylePresets.find((I) => I.id === (N.stylePresetId ?? $.defaultStylePresetId));
    if (!j) throw new Error("画风预设不存在");
    const D = nd(N, $, j, O.globalCharacters, Ee.characters), M = td(N.sizePreset, N.customWidth, N.customHeight), te = $.backendType === "nai" ? ((E = $.naiParams) == null ? void 0 : E.seed) ?? jf() : jk(), H = $.backendType === "nai" ? ((L = $.naiParams) == null ? void 0 : L.model) ?? "" : ((V = $.comfyParams) == null ? void 0 : V.workflowJson) ?? "";
    if (_ = {
      backendType: $.backendType,
      endpoint: R.endpoint,
      channel: R.type === "comfyui" ? R.channel : void 0,
      modelOrWorkflow: H,
      payload: null
    }, m = Nd({
      kind: "image",
      status: "running",
      chatId: a.chatId,
      messageId: e,
      swipeId: t,
      annotationIds: [n],
      imageDetail: _
    }), !u()) throw new DOMException("任务已失效", "AbortError");
    const ee = await Jk[$.backendType].enqueue((I) => {
      if (!u()) throw new DOMException("任务已失效", "AbortError");
      const P = {
        profile: $,
        connection: JSON.parse(JSON.stringify(R)),
        secret: Aa($.backendType === "nai" ? qn(R.id) : Yn(R.id)),
        prompt: D,
        dimensions: M,
        seed: te,
        signal: I,
        onPayloadReady: (U, fe) => {
          _ = { ..._, payload: U, endpoint: fe }, fn(m, { imageDetail: _ });
        }
      };
      return $.backendType === "nai" ? Bf(P) : Fk(P);
    }, { signal: s.signal, onPosition: (I) => {
      I >= 0 && pn(r, c.runToken, { phase: I === 0 ? "generating" : "queued", queuePosition: I || void 0 }) && Rt(e);
    } }).promise;
    if (_ = { ..._, endpoint: ee.endpoint, payload: ee.payloadSent, responseFormat: ee.responseFormat }, fn(m, { imageDetail: _ }), !u()) throw new DOMException("任务已失效", "AbortError");
    const oe = await Kf(ee, { signal: s.signal });
    if (!u()) throw new DOMException("任务已失效", "AbortError");
    await b({
      id: crypto.randomUUID(),
      path: oe,
      createdAt: Date.now(),
      profileId: $.id,
      backendType: $.backendType,
      modelOrWorkflow: H,
      seed: ee.seed,
      width: ee.width,
      height: ee.height,
      finalPromptSnapshot: D
    }), Ct(r, c.runToken), fn(m, { status: "success", durationMs: Date.now() - f, imageDetail: { ..._, savedPath: oe } });
  } catch (N) {
    const $ = !u(), { errorRaw: R, ...j } = Qi(N);
    m && fn(m, {
      status: $ ? "cancelled" : "error",
      durationMs: Date.now() - f,
      ...j,
      imageDetail: { ..._, errorRaw: R }
    }), $ ? Ct(r, c.runToken) : pn(r, c.runToken, { phase: "error", failedPhase: y, errorMessage: j.errorSummary });
  } finally {
    d == null || d(), (!zn(a) || !tn(a, n)) && Ct(r, c.runToken), Rt(e);
  }
}
async function th(e, t, n, i) {
  var r;
  const a = Vn(e, { swipeId: t }), o = a && tn(a, n);
  if (a && o) {
    const s = Xi(a, n);
    ((r = Ge.get(Ht(s))) == null ? void 0 : r.phase) === "prompting" && si(s), sp(s), await Un(a, () => {
      Object.assign(o.draft, i, i.characters === void 0 ? {} : { characters: i.characters.map((c) => ({ ...c })) });
      for (const c of ["negativeOverride", "stylePresetId", "nlPrompt", "customWidth", "customHeight"])
        Object.hasOwn(i, c) && i[c] === void 0 && delete o.draft[c];
    });
  }
}
function Vd(e, t, n) {
  si({ chatId: Yt(), messageId: e, swipeId: t, annotationId: n }), Rt(e);
}
async function nh(e, t, n) {
  Vd(e, t, n);
  const i = Vn(e, { swipeId: t });
  i && tn(i, n) && await Un(i, () => {
    qf(i.message, n, t);
  });
}
async function ih(e, t, n, i) {
  const a = Vn(e, { swipeId: t }), o = a && tn(a, n);
  a && o && await Un(a, () => Zf(o, i));
}
async function ah(e) {
  const t = Vn(e.messageId);
  if (t) {
    for (const n of [...Ge.values()]) n.target.chatId === t.chatId && n.target.messageId === e.messageId && si(n.target);
    await Un(t, () => {
      Gf(t.message, e.swipeId);
    });
  }
}
function oh(e) {
  return {
    onEnterAnnotation: (t, n) => ap(t, n, {
      onConfirm: async (i) => {
        await Qk(i.messageId, i.selections, i);
      },
      onSelectExisting: (i) => {
        var a;
        return (a = e.onSelectExisting) == null ? void 0 : a.call(e, t, i);
      },
      onNotice: e.onNotice
    }),
    onAutoSelectMessage: async (t) => {
      await Dd(t, { source: "manual" });
    },
    onGenerateImage: $r,
    onRerunPrompt: eh,
    onCancelTask: Vd,
    onUpdateDraft: th,
    onDeleteAnnotation: nh,
    onSelectCandidate: ih,
    onOpenLightbox: e.onOpenLightbox
  };
}
const ji = /* @__PURE__ */ new Set();
let Nt, ki, hi;
function Ms() {
  hi === void 0 && (hi = requestAnimationFrame(() => {
    if (hi = void 0, ki) for (const e of ji) e(ki);
  }));
}
function rh(e) {
  const t = document.querySelector("#chat");
  if (!t) throw new Error("酒馆 #chat 尚未挂载");
  return ki && ki !== t && (Nt == null || Nt.disconnect(), Nt = void 0), ki = t, ji.add(e), Nt || (Nt = new MutationObserver((n) => {
    n.some((a) => {
      const o = a.target instanceof Element ? a.target : a.target.parentElement;
      return !(o != null && o.closest("[data-inkframe-host], #inkframe-app-host"));
    }) && Ms();
  }), Nt.observe(t, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ["mesid", "swipeid"] })), Ms(), () => {
    ji.delete(e), ji.size || sh();
  };
}
function sh() {
  Nt == null || Nt.disconnect(), Nt = void 0, ki = void 0, hi !== void 0 && cancelAnimationFrame(hi), hi = void 0, ji.clear();
}
function lh(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const { messageId: t, swipeId: n, newSwipeId: i } = e, a = (o) => typeof o == "number" && Number.isSafeInteger(o) && o >= 0;
  return a(t) && a(n) && a(i) ? { messageId: t, swipeId: n, newSwipeId: i } : void 0;
}
function Ud(e, t, n = It()) {
  var o, r;
  const i = n.eventSource;
  if (!i) throw new Error("酒馆事件总线尚未就绪");
  const a = ((o = n.event_types) == null ? void 0 : o[e]) ?? ((r = n.eventTypes) == null ? void 0 : r[e]) ?? e;
  if (!i.off && !i.removeListener) throw new Error("酒馆事件总线缺少取消订阅接口");
  return i.on(a, t), () => {
    i.off ? i.off(a, t) : i.removeListener(a, t);
  };
}
function dh(e, t = It()) {
  const n = [];
  try {
    for (const [i, a] of Object.entries(e)) n.push(Ud(i, a, t));
  } catch (i) {
    for (const a of n) a();
    throw i;
  }
  return () => {
    for (const i of n.splice(0)) i();
  };
}
function ch() {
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
const uh = {
  key: 0,
  class: "ink-ann-bar",
  role: "region",
  "aria-label": "句子标注待确认栏"
}, fh = { class: "ink-ann-bar-top" }, ph = { class: "ink-ann-bar-status" }, mh = { class: "ink-ann-bar-badge" }, gh = {
  key: 0,
  class: "ink-ann-bar-hint"
}, kh = {
  key: 0,
  class: "ink-ann-bar-anchor-tip",
  role: "status",
  "aria-live": "polite"
}, hh = {
  key: 0,
  class: "ink-ann-bar-chips",
  role: "list"
}, vh = { class: "ink-ann-chip-idx" }, bh = ["title"], xh = ["data-ink-remove-id", "aria-label", "onClick"], yh = { class: "ink-ann-bar-actions" }, wh = { class: "ink-ann-bar-secondary" }, Sh = /* @__PURE__ */ Ve({
  __name: "AnnotationBar",
  props: {
    session: {}
  },
  emits: ["remove", "clear", "confirm", "cancel", "clearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = le(() => n.session.selections.length), o = le(() => a.value > 0), r = le(() => n.session.rangeAnchorToken !== null), s = le(
      () => n.session.inputMode === "mobile" ? "轻点句子快选，或长按选择起止范围" : "按住左键拖过句子即可涂亮加入队列"
    );
    return (c, u) => e.session.active ? (C(), T("div", uh, [
      l("div", fh, [
        l("div", ph, [
          l("span", mh, [
            h(p(q), {
              name: "highlighter",
              size: 13
            }),
            l("span", null, "已选 " + z(a.value) + " 处", 1)
          ]),
          !o.value && !r.value ? (C(), T("span", gh, z(s.value), 1)) : B("", !0)
        ]),
        r.value ? (C(), T("div", kh, [
          u[4] || (u[4] = l("span", null, "已选起点，请轻点结束位置", -1)),
          l("button", {
            type: "button",
            class: "ink-ann-bar-anchor-clear",
            "data-ink-action": "clear-range-anchor",
            onClick: u[0] || (u[0] = (d) => i("clearRangeAnchor"))
          }, " 取消起点 ")
        ])) : B("", !0)
      ]),
      o.value ? (C(), T("div", hh, [
        (C(!0), T(me, null, Le(e.session.selections, (d, f) => (C(), T("div", {
          key: d.id,
          class: "ink-ann-chip",
          role: "listitem"
        }, [
          l("span", vh, z(f + 1), 1),
          l("span", {
            class: "ink-ann-chip-text",
            title: d.anchor.exact
          }, z(d.preview || d.anchor.exact), 9, bh),
          l("button", {
            type: "button",
            class: "ink-ann-chip-remove",
            "data-ink-remove-id": d.id,
            "aria-label": `移除第 ${f + 1} 处选句`,
            title: "移除此句",
            onClick: (m) => i("remove", d.id)
          }, [
            h(p(q), {
              name: "close",
              size: 12
            })
          ], 8, xh)
        ]))), 128))
      ])) : B("", !0),
      l("div", yh, [
        l("div", wh, [
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            disabled: !o.value,
            "data-ink-action": "clear",
            onClick: u[1] || (u[1] = (d) => i("clear"))
          }, {
            default: G(() => [...u[5] || (u[5] = [
              he(" 清空 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "cancel",
            onClick: u[2] || (u[2] = (d) => i("cancel"))
          }, {
            default: G(() => [...u[6] || (u[6] = [
              he(" 取消 ", -1)
            ])]),
            _: 1
          })
        ]),
        h(p(ne), {
          variant: "primary",
          size: "sm",
          class: de(["ink-ann-bar-cta", { "ink-ann-bar-cta--ready": o.value }]),
          disabled: !o.value,
          "data-ink-action": "confirm",
          onClick: u[3] || (u[3] = (d) => i("confirm"))
        }, {
          default: G(() => [
            h(p(q), {
              name: "sparkles",
              size: 14
            }),
            l("span", null, "生成提示词 (" + z(a.value) + ")", 1)
          ]),
          _: 1
        }, 8, ["class", "disabled"])
      ])
    ])) : B("", !0);
  }
}), _h = {
  key: 0,
  class: "ink-lightbox-backdrop",
  role: "dialog",
  "aria-modal": "true",
  "aria-label": "插图全屏灯箱",
  "data-ink-lightbox": ""
}, Ch = { class: "ink-lightbox-topbar" }, Ih = { class: "ink-lightbox-title-wrap" }, $h = {
  class: "ink-lightbox-counter",
  "data-ink-lightbox-counter": ""
}, Ph = ["title"], Th = { class: "ink-lightbox-top-actions" }, Ah = ["aria-expanded"], Eh = { class: "ink-lightbox-main" }, Mh = ["src", "alt"], Nh = {
  key: 0,
  class: "ink-lightbox-drawer",
  "aria-label": "参数与提示词快照抽屉",
  "data-ink-lightbox-drawer": ""
}, Oh = { class: "ink-lightbox-drawer-head" }, Lh = { class: "ink-lightbox-drawer-body" }, zh = { class: "ink-lightbox-meta-grid" }, Rh = { class: "ink-lightbox-meta-cell" }, Dh = { class: "ink-lightbox-meta-value" }, Vh = { class: "ink-lightbox-meta-cell" }, Uh = ["title"], jh = { class: "ink-lightbox-meta-cell" }, Hh = { class: "ink-lightbox-meta-value" }, Fh = { class: "ink-lightbox-meta-cell" }, Bh = { class: "ink-lightbox-meta-value" }, Jh = { class: "ink-card-preview-section" }, Kh = { class: "ink-card-preview-code" }, Wh = {
  key: 0,
  class: "ink-card-preview-section"
}, Gh = { class: "ink-card-preview-code" }, qh = { class: "ink-card-preview-section" }, Yh = { class: "ink-card-preview-code" }, Zh = {
  key: 1,
  class: "ink-card-preview-section"
}, Xh = { class: "ink-card-preview-label" }, Qh = { class: "ink-lightbox-drawer-foot" }, ev = /* @__PURE__ */ Ve({
  __name: "Lightbox",
  setup(e) {
    const t = Dn(), n = /* @__PURE__ */ ke(!1), i = /* @__PURE__ */ ke(null), a = le(() => {
      var N;
      return ((N = be.annotation) == null ? void 0 : N.candidates) ?? [];
    }), o = le(() => {
      if (a.value.length === 0) return -1;
      const N = a.value.findIndex(($) => $.id === be.candidateId);
      return N >= 0 ? N : 0;
    }), r = le(() => o.value < 0 ? null : a.value[o.value] ?? null), s = le(() => a.value.length > 1), c = le(() => {
      var N;
      return ((N = be.annotation) == null ? void 0 : N.anchor.exact) ?? "";
    }), u = le(() => {
      const N = r.value;
      return !N || !N.width || !N.height ? "未记录" : `${N.width} × ${N.height}`;
    }), d = le(() => {
      var $;
      const N = ($ = r.value) == null ? void 0 : $.seed;
      return N !== void 0 ? String(N) : "未记录";
    });
    function f(N) {
      const $ = N.finalPromptSnapshot, R = [];
      if ($.positive && R.push(`[Positive]
${$.positive}`), $.nl && R.push(`[NL]
${$.nl}`), $.negative && R.push(`[Negative]
${$.negative}`), $.charCaptions && $.charCaptions.length > 0) {
        const j = $.charCaptions.map((D, M) => {
          const te = D.negative ? `
  - ${D.negative}` : "";
          return `#${M + 1} + ${D.positive}${te}`;
        });
        R.push(`[CharCaptions]
${j.join(`
`)}`);
      }
      return R.join(`

`);
    }
    async function m() {
      var R;
      const N = r.value;
      if (!N) return;
      const $ = f(N);
      if (!$) {
        t.warning("当前候选没有可复制的提示词快照");
        return;
      }
      try {
        if (typeof navigator < "u" && ((R = navigator.clipboard) != null && R.writeText))
          await navigator.clipboard.writeText($);
        else if (typeof document < "u") {
          const j = document.createElement("textarea");
          j.value = $, j.style.position = "fixed", j.style.opacity = "0", document.body.appendChild(j), j.select();
          const D = document.execCommand("copy");
          if (j.remove(), !D) throw new Error("copy command failed");
        } else
          throw new Error("clipboard unavailable");
        t.success("已复制提示词快照");
      } catch {
        t.error("复制失败，请手动选中文本复制");
      }
    }
    function _() {
      const N = r.value;
      if (!N || typeof document > "u") return;
      const $ = document.createElement("a");
      $.href = N.path, $.download = N.path.split("/").pop() || `inkframe-${N.id}.png`, $.rel = "noopener", document.body.appendChild($), $.click(), $.remove();
    }
    function y(N) {
      N.target === N.currentTarget && Qn();
    }
    function b(N) {
      const $ = N.touches[0];
      $ && (i.value = { x: $.clientX, y: $.clientY });
    }
    function x(N) {
      if (!i.value || !s.value) {
        i.value = null;
        return;
      }
      const $ = N.changedTouches[0];
      if (!$) {
        i.value = null;
        return;
      }
      const R = $.clientX - i.value.x, j = $.clientY - i.value.y;
      i.value = null, Math.abs(R) >= 48 && Math.abs(R) > Math.abs(j) * 1.2 && Pi(R < 0 ? 1 : -1);
    }
    function E(N) {
      be.open && (oa(N) || (N.key === "Escape" ? (N.preventDefault(), N.stopPropagation(), Qn()) : N.key === "ArrowLeft" ? (N.preventDefault(), N.stopPropagation(), Pi(-1)) : N.key === "ArrowRight" && (N.preventDefault(), N.stopPropagation(), Pi(1))));
    }
    function L() {
      typeof window < "u" && window.addEventListener("keydown", E, !0);
    }
    function V() {
      typeof window < "u" && window.removeEventListener("keydown", E, !0);
    }
    return On(
      () => be.open,
      (N) => {
        N ? (n.value = !1, L()) : (n.value = !1, V());
      },
      { immediate: !0 }
    ), Si(() => {
      V();
    }), (N, $) => p(be).open && r.value ? (C(), T("div", _h, [
      l("header", Ch, [
        l("div", Ih, [
          l("span", $h, z(o.value + 1) + " / " + z(a.value.length), 1),
          c.value ? (C(), T("span", {
            key: 0,
            class: "ink-lightbox-quote",
            title: c.value
          }, z(c.value), 9, Ph)) : B("", !0)
        ]),
        l("div", Th, [
          l("button", {
            type: "button",
            class: de(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--active": n.value }]),
            "data-ink-action": "toggle-drawer",
            "aria-expanded": n.value ? "true" : "false",
            title: "参数与提示词快照",
            onClick: $[0] || ($[0] = (R) => n.value = !n.value)
          }, [
            h(p(q), {
              name: "info",
              size: 15
            }),
            $[5] || ($[5] = l("span", null, "参数快照", -1))
          ], 10, Ah),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "download",
            title: "下载原图",
            "aria-label": "下载原图",
            onClick: _
          }, [
            h(p(q), {
              name: "download",
              size: 15
            })
          ]),
          l("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "close",
            title: "关闭 (Esc)",
            "aria-label": "关闭灯箱",
            onClick: $[1] || ($[1] = //@ts-ignore
            (...R) => p(Qn) && p(Qn)(...R))
          }, [
            h(p(q), {
              name: "close",
              size: 16
            })
          ])
        ])
      ]),
      l("div", Eh, [
        l("div", {
          class: "ink-lightbox-stage",
          "data-ink-lightbox-stage": "",
          onClick: y,
          onTouchstartPassive: b,
          onTouchendPassive: x
        }, [
          s.value ? (C(), T("button", {
            key: 0,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--prev",
            "data-ink-action": "prev",
            title: "上一张 (←)",
            "aria-label": "上一张候选",
            onClick: $[2] || ($[2] = rt((R) => p(Pi)(-1), ["stop"]))
          }, [
            h(p(q), {
              name: "chevron-left",
              size: 20
            })
          ])) : B("", !0),
          l("img", {
            class: "ink-lightbox-img",
            src: r.value.path,
            alt: c.value || "插图预览"
          }, null, 8, Mh),
          s.value ? (C(), T("button", {
            key: 1,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--next",
            "data-ink-action": "next",
            title: "下一张 (→)",
            "aria-label": "下一张候选",
            onClick: $[3] || ($[3] = rt((R) => p(Pi)(1), ["stop"]))
          }, [
            h(p(q), {
              name: "chevron-right",
              size: 20
            })
          ])) : B("", !0)
        ], 32),
        n.value ? (C(), T("aside", Nh, [
          l("div", Oh, [
            $[6] || ($[6] = l("h3", { class: "ink-lightbox-drawer-title" }, "参数与提示词快照", -1)),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "收起快照抽屉",
              onClick: $[4] || ($[4] = (R) => n.value = !1)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", Lh, [
            l("div", zh, [
              l("div", Rh, [
                $[7] || ($[7] = l("span", { class: "ink-lightbox-meta-label" }, "后端", -1)),
                l("span", Dh, z(r.value.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
              ]),
              l("div", Vh, [
                $[8] || ($[8] = l("span", { class: "ink-lightbox-meta-label" }, "模型 / 工作流", -1)),
                l("span", {
                  class: "ink-lightbox-meta-value",
                  title: r.value.modelOrWorkflow
                }, z(r.value.modelOrWorkflow || "未记录"), 9, Uh)
              ]),
              l("div", jh, [
                $[9] || ($[9] = l("span", { class: "ink-lightbox-meta-label" }, "尺寸", -1)),
                l("span", Hh, z(u.value), 1)
              ]),
              l("div", Fh, [
                $[10] || ($[10] = l("span", { class: "ink-lightbox-meta-label" }, "种子 (Seed)", -1)),
                l("span", Bh, z(d.value), 1)
              ])
            ]),
            l("div", Jh, [
              $[11] || ($[11] = l("span", { class: "ink-card-preview-label" }, "Positive", -1)),
              l("pre", Kh, z(r.value.finalPromptSnapshot.positive || "（空）"), 1)
            ]),
            r.value.finalPromptSnapshot.nl !== void 0 && r.value.finalPromptSnapshot.nl !== "" ? (C(), T("div", Wh, [
              $[12] || ($[12] = l("span", { class: "ink-card-preview-label" }, "NL", -1)),
              l("pre", Gh, z(r.value.finalPromptSnapshot.nl), 1)
            ])) : B("", !0),
            l("div", qh, [
              $[13] || ($[13] = l("span", { class: "ink-card-preview-label" }, "Negative", -1)),
              l("pre", Yh, z(r.value.finalPromptSnapshot.negative || "（空）"), 1)
            ]),
            r.value.finalPromptSnapshot.charCaptions && r.value.finalPromptSnapshot.charCaptions.length > 0 ? (C(), T("div", Zh, [
              l("span", Xh, " 角色分栏 (charCaptions · " + z(r.value.finalPromptSnapshot.charCaptions.length) + ") ", 1),
              (C(!0), T(me, null, Le(r.value.finalPromptSnapshot.charCaptions, (R, j) => (C(), T("pre", {
                key: j,
                class: "ink-card-preview-code"
              }, "#" + z(j + 1) + " + " + z(R.positive || "（空）") + z(R.negative ? `
    - ${R.negative}` : ""), 1))), 128))
            ])) : B("", !0)
          ]),
          l("div", Qh, [
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "copy-prompt",
              onClick: m
            }, {
              default: G(() => [
                h(p(q), {
                  name: "copy",
                  size: 13
                }),
                $[14] || ($[14] = l("span", null, "复制提示词", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "drawer-download",
              onClick: _
            }, {
              default: G(() => [
                h(p(q), {
                  name: "download",
                  size: 13
                }),
                $[15] || ($[15] = l("span", null, "下载原图", -1))
              ]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ])
    ])) : B("", !0);
  }
}), tv = ".ink-app-settings-modal .ink-modal{height:min(84vh,780px)}.ink-app-settings-modal .ink-modal-header{padding:16px 24px 14px}.ink-app-settings-modal .ink-modal-body{padding:0;overflow:hidden;display:flex;flex-direction:column}.ink-settings-brand{display:flex;align-items:center;gap:12px;min-width:0}.ink-settings-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);flex-shrink:0}.ink-settings-brand-text{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-brand-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;letter-spacing:.01em;color:var(--ink-text-primary);line-height:1.25}.ink-settings-brand-sub{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.3}.ink-settings-shell{display:flex;flex:1;min-height:0;overflow:hidden}.ink-settings-nav{display:flex;flex-direction:column;justify-content:space-between;width:212px;flex-shrink:0;padding:16px 12px;border-right:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow-y:auto}.ink-settings-nav-summary{margin-top:20px;padding:12px 10px 4px;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:8px}.ink-settings-nav-meta{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-nav-meta-label{font-size:11px;letter-spacing:.04em;color:var(--ink-text-muted)}.ink-settings-nav-meta-value{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-settings-content{flex:1;min-width:0;min-height:0;overflow-y:auto;padding:24px 28px 32px;background:var(--ink-bg-base)}.ink-page{display:flex;flex-direction:column;gap:24px}.ink-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid var(--ink-border)}.ink-page-heading{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-page-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;color:var(--ink-text-primary);line-height:1.3}.ink-page-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-page-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-section{display:flex;flex-direction:column;gap:14px;padding-top:20px;border-top:1px solid var(--ink-border)}.ink-section:first-of-type,.ink-section--flush{padding-top:0;border-top:none}.ink-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-section-heading{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-section-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35;display:inline-flex;align-items:center;gap:8px}.ink-section-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-list-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 12px;border-bottom:1px solid var(--ink-border-subtle);transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-list-row:last-child{border-bottom:none}.ink-list-row:hover{background:var(--ink-bg-elevated)}.ink-list-row--editing{background:var(--ink-accent-soft)}.ink-list-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-list-title-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-list-title{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-list-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-list-mono{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted);word-break:break-all}.ink-list-actions{display:flex;align-items:center;gap:4px;flex-shrink:0;flex-wrap:wrap}.ink-editor{display:flex;flex-direction:column;gap:16px;padding:18px 20px;border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--ink-border)}.ink-editor-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary)}.ink-editor-grid{display:grid;gap:14px}.ink-editor-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-editor-grid--3{grid-template-columns:repeat(3,minmax(0,1fr))}.ink-editor-subblock{display:flex;flex-direction:column;gap:12px;padding-top:14px;border-top:1px solid var(--ink-border)}.ink-editor-subhead{display:flex;flex-direction:column;gap:3px}.ink-editor-subtitle{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);display:inline-flex;align-items:center;gap:8px}.ink-editor-subdesc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-editor-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--ink-border);flex-wrap:wrap}.ink-inline-row{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.ink-inline-grow{flex:1;min-width:180px}.ink-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);font-size:11px;font-weight:500;line-height:1.5;white-space:nowrap;border:1px solid transparent}.ink-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-badge--success{background:var(--ink-success-soft);border-color:var(--ink-success-border);color:var(--ink-success)}.ink-badge--warning{background:var(--ink-warning-soft);border-color:var(--ink-warning-border);color:var(--ink-warning)}.ink-badge--danger{background:var(--ink-danger-soft);border-color:var(--ink-danger-border);color:var(--ink-danger)}.ink-badge--info{background:var(--ink-info-soft);border-color:var(--ink-info-border);color:var(--ink-info)}.ink-badge--muted{background:var(--ink-bg-subtle);border-color:var(--ink-border);color:var(--ink-text-secondary)}.ink-badge--mono{font-family:var(--ink-font-mono)}.ink-segmented{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:var(--ink-radius-md);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);flex-wrap:wrap}.ink-segmented-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;padding:5px 12px;border:1px solid transparent;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-segmented-btn:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-segmented-btn--active{background:var(--ink-bg-base);color:var(--ink-accent);border-color:var(--ink-accent-border)}.ink-segmented-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-callout{display:flex;align-items:flex-start;gap:10px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:2.5px solid var(--ink-border-strong);background:var(--ink-bg-subtle);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-callout-icon{margin-top:2px;flex-shrink:0}.ink-callout-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-callout-title{font-weight:600;color:var(--ink-text-primary)}.ink-callout--info{border-left-color:var(--ink-info);background:var(--ink-info-soft)}.ink-callout--info .ink-callout-icon{color:var(--ink-info)}.ink-callout--accent{border-left-color:var(--ink-accent);background:var(--ink-accent-soft)}.ink-callout--accent .ink-callout-icon{color:var(--ink-accent)}.ink-callout--warning{border-left-color:var(--ink-warning);background:var(--ink-warning-soft)}.ink-callout--warning .ink-callout-icon{color:var(--ink-warning)}.ink-callout--danger{border-left-color:var(--ink-danger);background:var(--ink-danger-soft);color:var(--ink-text-primary)}.ink-callout--danger .ink-callout-icon,.ink-callout--danger .ink-callout-title{color:var(--ink-danger)}.ink-endpoint-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);flex-wrap:wrap}.ink-endpoint-preview-label{color:var(--ink-text-muted);flex-shrink:0}.ink-endpoint-preview-url{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-accent);word-break:break-all}.ink-endpoint-preview-err{color:var(--ink-danger)}.ink-placeholder-strip{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.ink-placeholder-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:var(--ink-radius-pill);font-family:var(--ink-font-mono);font-size:11px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted)}.ink-placeholder-chip--found{border-color:var(--ink-success-border);background:var(--ink-success-soft);color:var(--ink-success)}.ink-placeholder-chip--required-missing{border-color:var(--ink-warning-border);background:var(--ink-warning-soft);color:var(--ink-warning)}.ink-collapse{border-top:1px solid var(--ink-border);padding-top:12px}.ink-collapse-trigger{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);color:var(--ink-text-primary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-collapse-trigger:hover{background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-collapse-trigger:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-collapse-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease);color:var(--ink-text-muted)}.ink-collapse-chevron--open{transform:rotate(180deg);color:var(--ink-accent)}.ink-collapse-body{margin-top:10px;display:flex;flex-direction:column;gap:10px}.ink-code-block{margin:0;padding:11px 13px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:280px;overflow-y:auto}.ink-think-block{display:flex;flex-direction:column;gap:6px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:3px solid var(--ink-accent);background:var(--ink-accent-soft)}.ink-think-label{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--ink-accent)}.ink-think-text{margin:0;font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:220px;overflow-y:auto}.ink-filter-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-filter-pill{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:5px 12px;border-radius:var(--ink-radius-pill);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-filter-pill:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-filter-pill--active{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-filter-count{font-family:var(--ink-font-mono);font-size:11px;opacity:.85}.ink-log-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-log-item{border-bottom:1px solid var(--ink-border-subtle)}.ink-log-item:last-child{border-bottom:none}.ink-log-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px 10px;border:none;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-log-summary:hover{background:var(--ink-bg-elevated)}.ink-log-summary-main{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}.ink-log-summary-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.ink-log-time{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted)}.ink-log-error-line{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.4;word-break:break-word}.ink-log-summary-right{display:flex;align-items:center;gap:6px;flex-shrink:0}.ink-log-detail{padding:14px 16px 18px;background:var(--ink-bg-elevated);border-top:1px solid var(--ink-border-subtle);display:flex;flex-direction:column;gap:12px}.ink-kv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ink-kv-item{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-kv-label{font-size:11px;color:var(--ink-text-muted)}.ink-kv-value{font-family:var(--ink-font-mono);font-size:12px;color:var(--ink-text-primary);word-break:break-all}.ink-detail-block{display:flex;flex-direction:column;gap:5px}.ink-detail-label{font-size:11.5px;font-weight:600;color:var(--ink-text-secondary)}.ink-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--ink-border-subtle);flex-wrap:wrap}.ink-setting-row:last-child{border-bottom:none}.ink-setting-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-setting-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary)}.ink-setting-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-range-wrap{display:flex;align-items:center;gap:12px;min-width:200px}.ink-range{flex:1;accent-color:var(--ink-accent);cursor:pointer}.ink-range-value{min-width:44px;text-align:right;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-sr-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}.ink-app-ann-bar-dock{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) - 50);display:flex;align-items:flex-end;justify-content:center;padding:0 14px calc(14px + var(--ink-safe-bottom));pointer-events:none;box-sizing:border-box}.ink-app-ann-bar-dock>*{pointer-events:auto;width:min(640px,100%)}@media(max-width:768px){.ink-app-settings-modal .ink-modal{height:90vh;height:90dvh;max-height:90dvh}.ink-app-settings-modal .ink-modal-header{padding:12px 16px}.ink-settings-shell{flex-direction:column}.ink-settings-nav{position:sticky;top:0;z-index:10;width:100%;padding:4px 10px 0;border-right:none;border-bottom:1px solid var(--ink-border);overflow-x:auto;overflow-y:hidden}.ink-settings-nav .ink-tabs{flex-direction:row;align-items:center;border-bottom:none}.ink-settings-nav .ink-tab{min-height:var(--ink-touch-min);padding:10px 13px}.ink-settings-nav-summary{display:none}.ink-settings-content{padding:16px 16px calc(24px + var(--ink-safe-bottom))}.ink-editor{padding:14px}.ink-editor-grid--2,.ink-editor-grid--3{grid-template-columns:1fr}.ink-list-row{flex-direction:column;align-items:stretch}.ink-list-actions{justify-content:flex-end}.ink-segmented-btn,.ink-filter-pill,.ink-collapse-trigger,.ink-log-summary{min-height:var(--ink-touch-min)}}", nv = [
  { id: "connections", label: "API 连接", icon: "link" },
  { id: "profiles", label: "模型方案", icon: "layers" },
  { id: "presets", label: "预设库", icon: "palette" },
  { id: "characters", label: "角色卡", icon: "user" },
  { id: "debug", label: "调试日志", icon: "terminal" },
  { id: "settings", label: "通用设置", icon: "settings" }
], Mt = /* @__PURE__ */ jt({
  open: !1,
  activeTab: "connections"
});
function jd(e) {
  Mt.open = !0;
}
function Pr() {
  Mt.open = !1;
}
function Ns(e) {
  if (Mt.open) {
    Pr();
    return;
  }
  jd();
}
function Ie(e) {
  var t, n;
  try {
    aa(O);
  } catch (i) {
    return (t = e == null ? void 0 : e.error) == null || t.call(e, i instanceof Error ? i.message : String(i)), !1;
  }
  try {
    return kd(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") ? !0 : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
async function La(e) {
  var t, n;
  try {
    return await wp(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") || a.includes("当前没有可保存的聊天元数据") ? ((t = e == null ? void 0 : e.warning) == null || t.call(e, "当前未连接到聊天会话，本聊天覆盖仅暂存于内存"), !1) : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
function gt(e) {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? `${e}-${crypto.randomUUID().slice(0, 8)}` : `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
async function ea(e) {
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
function qo(e, t) {
  if (typeof document > "u" || typeof Blob > "u" || typeof URL > "u")
    return !1;
  try {
    const n = new Blob([t], { type: "application/json;charset=utf-8" }), i = URL.createObjectURL(n), a = document.createElement("a");
    return a.href = i, a.download = e, a.rel = "noopener", document.body.appendChild(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e3), !0;
  } catch {
    return !1;
  }
}
const iv = {
  class: "ink-page",
  "data-ink-page": "characters"
}, av = { class: "ink-page-header" }, ov = { class: "ink-page-actions" }, rv = { class: "ink-section-head" }, sv = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "角色库作用域"
}, lv = ["aria-selected"], dv = { class: "ink-filter-count" }, cv = ["aria-selected"], uv = { class: "ink-filter-count" }, fv = { class: "ink-callout ink-callout--info" }, pv = { class: "ink-callout-body" }, mv = { key: 0 }, gv = { key: 1 }, kv = {
  key: 1,
  class: "ink-list"
}, hv = ["data-ink-char-id"], vv = { class: "ink-list-main" }, bv = { class: "ink-list-title-line" }, xv = { class: "ink-list-title" }, yv = { class: "ink-list-meta" }, wv = { key: 0 }, Sv = { class: "ink-list-mono" }, _v = { class: "ink-list-actions" }, Cv = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "character"
}, Iv = { class: "ink-editor-head" }, $v = { class: "ink-editor-title" }, Pv = { class: "ink-editor-grid ink-editor-grid--2" }, Tv = { class: "ink-editor-subblock" }, Av = { class: "ink-editor-grid ink-editor-grid--2" }, Ev = { class: "ink-editor-subblock" }, Mv = { class: "ink-editor-grid ink-editor-grid--2" }, Nv = { class: "ink-editor-foot" }, Ov = /* @__PURE__ */ Ve({
  __name: "CharactersPage",
  setup(e) {
    const t = Dn(), { confirm: n } = ra(), i = /* @__PURE__ */ ke("global"), a = le(
      () => i.value === "global" ? O.globalCharacters : Ee.characters
    ), o = /* @__PURE__ */ ke(null);
    function r(y) {
      i.value = y, o.value && o.value.scope !== y && (o.value = null);
    }
    function s(y) {
      const b = /* @__PURE__ */ new Set(), x = [];
      for (const E of y.split(/[,，]/)) {
        const L = E.trim();
        L && !b.has(L) && (b.add(L), x.push(L));
      }
      return x;
    }
    function c(y) {
      var b, x, E, L;
      return !!((x = (b = y.defaultDynamic) == null ? void 0 : b.tags) != null && x.trim() || (L = (E = y.defaultDynamic) == null ? void 0 : E.natural) != null && L.trim());
    }
    function u() {
      const y = xt();
      return y ? Yt(y) : "";
    }
    function d() {
      var y;
      o.value = {
        id: gt("char"),
        isNew: !0,
        scope: i.value,
        chatId: i.value === "chat" ? u() : void 0,
        metadataRef: i.value === "chat" ? (y = xt()) == null ? void 0 : y.chatMetadata : void 0,
        name: "",
        aliasesText: "",
        briefNote: "",
        staticTags: "",
        staticNatural: "",
        dynamicTags: "",
        dynamicNatural: ""
      };
    }
    function f(y) {
      var b, x, E;
      o.value = {
        id: y.id,
        isNew: !1,
        scope: i.value,
        chatId: i.value === "chat" ? u() : void 0,
        metadataRef: i.value === "chat" ? (b = xt()) == null ? void 0 : b.chatMetadata : void 0,
        name: y.name,
        aliasesText: y.aliases.join(", "),
        briefNote: y.briefNote ?? "",
        staticTags: y.staticTraits.tags,
        staticNatural: y.staticTraits.natural,
        dynamicTags: ((x = y.defaultDynamic) == null ? void 0 : x.tags) ?? "",
        dynamicNatural: ((E = y.defaultDynamic) == null ? void 0 : E.natural) ?? ""
      };
    }
    async function m() {
      var D;
      const y = o.value;
      if (!y) return;
      if (y.scope === "chat" && (y.chatId !== void 0 && u() !== y.chatId || y.metadataRef !== void 0 && ((D = xt()) == null ? void 0 : D.chatMetadata) !== /* @__PURE__ */ xe(y.metadataRef))) {
        o.value = null, t.warning("当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑");
        return;
      }
      const b = y.name.trim().replace(/^@+/, "");
      if (!b) {
        t.warning("请先填写角色正式名称");
        return;
      }
      const x = y.dynamicTags.trim(), E = y.dynamicNatural.trim(), L = !!(x || E), V = y.briefNote.trim(), N = {
        id: y.id,
        name: b,
        aliases: s(y.aliasesText),
        ...V ? { briefNote: V } : {},
        staticTraits: {
          tags: y.staticTags.trim(),
          natural: y.staticNatural.trim()
        },
        ...L ? {
          defaultDynamic: {
            ...x ? { tags: x } : {},
            ...E ? { natural: E } : {}
          }
        } : {}
      }, $ = y.scope === "global" ? O.globalCharacters : Ee.characters, R = $.findIndex((M) => M.id === N.id), j = R >= 0 ? JSON.parse(JSON.stringify($[R])) : null;
      if (R >= 0 ? $.splice(R, 1, N) : $.push(N), y.scope === "global") {
        if (!Ie(t)) {
          if (j && R >= 0) $.splice(R, 1, j);
          else if (R === -1) {
            const M = $.findIndex((te) => te.id === N.id);
            M >= 0 && $.splice(M, 1);
          }
          return;
        }
        t.success(`已保存全局角色卡「@${N.name}」`);
      } else
        await La(t) && t.success(`已保存本聊天角色覆盖「@${N.name}」`);
      o.value = null;
    }
    async function _(y) {
      var V;
      const b = i.value === "global" ? "全局角色库" : "本聊天角色覆盖";
      if (!await n({
        title: "删除角色卡",
        message: `确定从${b}中删除「@${y.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const E = i.value === "global" ? O.globalCharacters : Ee.characters, L = E.findIndex((N) => N.id === y.id);
      L >= 0 && E.splice(L, 1), ((V = o.value) == null ? void 0 : V.id) === y.id && (o.value = null), i.value === "global" ? Ie(t) && t.success(`已删除全局角色卡「@${y.name}」`) : await La(t) && t.success(`已删除本聊天角色覆盖「@${y.name}」`);
    }
    return (y, b) => (C(), T("div", iv, [
      l("header", av, [
        b[12] || (b[12] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "轻量角色卡"),
          l("p", { class: "ink-page-desc" }, " 核心静态外貌由前端确定性保底展开，永不被 LLM 删改；可选默认常服仅作回退，剧情出现换装/动态时由 LLM 覆盖、绝不叠穿。 ")
        ], -1)),
        l("div", ov, [
          h(p(ne), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-character",
            onClick: d
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              b[11] || (b[11] = l("span", null, "新建角色卡", -1))
            ]),
            _: 1
          })
        ])
      ]),
      l("div", rv, [
        l("div", sv, [
          l("button", {
            type: "button",
            role: "tab",
            class: de(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "global" }]),
            "aria-selected": i.value === "global" ? "true" : "false",
            "data-ink-char-scope": "global",
            onClick: b[0] || (b[0] = (x) => r("global"))
          }, [
            b[13] || (b[13] = l("span", null, "全局角色库", -1)),
            l("span", dv, "(" + z(p(O).globalCharacters.length) + ")", 1)
          ], 10, lv),
          l("button", {
            type: "button",
            role: "tab",
            class: de(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
            "aria-selected": i.value === "chat" ? "true" : "false",
            "data-ink-char-scope": "chat",
            onClick: b[1] || (b[1] = (x) => r("chat"))
          }, [
            b[14] || (b[14] = l("span", null, "本聊天角色覆盖", -1)),
            l("span", uv, "(" + z(p(Ee).characters.length) + ")", 1)
          ], 10, cv)
        ])
      ]),
      l("div", fv, [
        h(p(q), {
          name: "info",
          size: 15,
          class: "ink-callout-icon"
        }),
        l("div", pv, [
          i.value === "global" ? (C(), T("span", mv, [...b[15] || (b[15] = [
            l("strong", null, "全局角色库（跨聊天复用）", -1),
            he("：存入扩展全局配置，所有聊天自动可用；若本聊天存在同名或同 ID 的角色覆盖卡，将自动优先采用本聊天版本。 ", -1)
          ])])) : (C(), T("span", gv, [...b[16] || (b[16] = [
            l("strong", null, "本聊天角色覆盖（绑定当前聊天）", -1),
            he("：存入当前聊天元数据，同名或同 ID 时优先覆盖全局角色卡，适合为单条剧情设定限定服装或外貌变化。 ", -1)
          ])]))
        ])
      ]),
      a.value.length === 0 && !o.value ? (C(), $e(p(Mn), {
        key: 0,
        icon: "user",
        title: i.value === "global" ? "全局角色库还是空的" : "本聊天尚未添加角色覆盖",
        description: i.value === "global" ? "为常驻主角登记发色、瞳色等静态外貌，提示词 LLM 只需引用 @角色名，生图前自动确定性保底展开。" : "若当前聊天需要覆盖某个全局角色的造型，或补充本剧情专属人物，可在此新增。"
      }, {
        default: G(() => [
          h(p(ne), {
            variant: "primary",
            size: "sm",
            onClick: d
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              b[17] || (b[17] = l("span", null, "创建角色卡", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["title", "description"])) : a.value.length > 0 ? (C(), T("div", kv, [
        (C(!0), T(me, null, Le(a.value, (x) => {
          var E;
          return C(), T("div", {
            key: x.id,
            class: de(["ink-list-row", { "ink-list-row--editing": ((E = o.value) == null ? void 0 : E.id) === x.id }]),
            "data-ink-char-id": x.id
          }, [
            l("div", vv, [
              l("div", bv, [
                l("span", xv, "@" + z(x.name), 1),
                (C(!0), T(me, null, Le(x.aliases, (L) => (C(), T("span", {
                  key: L,
                  class: "ink-badge ink-badge--muted"
                }, z(L), 1))), 128)),
                l("span", {
                  class: de(["ink-badge", c(x) ? "ink-badge--accent" : "ink-badge--info"])
                }, z(c(x) ? "含默认常服/动态" : "纯静态保底"), 3)
              ]),
              l("div", yv, [
                x.briefNote ? (C(), T("span", wv, z(x.briefNote), 1)) : B("", !0),
                l("span", Sv, z(x.staticTraits.tags || x.staticTraits.natural || "（未填静态外貌）"), 1)
              ])
            ]),
            l("div", _v, [
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-character",
                onClick: (L) => f(x)
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "edit",
                    size: 13
                  }),
                  b[18] || (b[18] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-character",
                onClick: (L) => _(x)
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "trash",
                    size: 13
                  }),
                  b[19] || (b[19] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, hv);
        }), 128))
      ])) : B("", !0),
      o.value ? (C(), T("div", Cv, [
        l("div", Iv, [
          l("h4", $v, z(o.value.isNew ? "新建" : "编辑") + z(o.value.scope === "global" ? "全局角色卡" : "本聊天角色覆盖"), 1),
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: b[2] || (b[2] = (x) => o.value = null)
          }, {
            default: G(() => [
              h(p(q), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", Pv, [
          h(p(we), {
            modelValue: o.value.name,
            "onUpdate:modelValue": b[3] || (b[3] = (x) => o.value.name = x),
            label: "角色正式名（用于 @角色名 引用）",
            placeholder: "例如：白露",
            hint: "自动去除多余 @ 前缀，生图草稿中以 @角色名 标识",
            "data-ink-input": "char-name"
          }, null, 8, ["modelValue"]),
          h(p(we), {
            modelValue: o.value.aliasesText,
            "onUpdate:modelValue": b[4] || (b[4] = (x) => o.value.aliasesText = x),
            label: "别名 / 昵称（逗号分隔）",
            placeholder: "例如：小白, 露露, Bailu",
            hint: "帮助提示词 LLM 识别正文里的不同称呼",
            "data-ink-input": "char-aliases"
          }, null, 8, ["modelValue"])
        ]),
        h(p(we), {
          modelValue: o.value.briefNote,
          "onUpdate:modelValue": b[5] || (b[5] = (x) => o.value.briefNote = x),
          label: "一句话身份说明（仅给提示词 LLM 看）",
          placeholder: "例如：主角的青梅竹马，书店店主",
          hint: "仅用于提示词 LLM 理解人物关系，绝不会直接发给生图模型",
          "data-ink-input": "char-brief"
        }, null, 8, ["modelValue"]),
        l("div", Tv, [
          b[20] || (b[20] = l("div", { class: "ink-editor-subhead" }, [
            l("h5", { class: "ink-editor-subtitle" }, [
              l("span", null, "核心静态外貌 · 绝对保底"),
              l("span", { class: "ink-badge ink-badge--accent" }, "永不被 LLM 删改")
            ]),
            l("p", { class: "ink-editor-subdesc" }, " 填写发色、发型、瞳色、体型、标志饰品等固有特征；生图前按当前模型方案格式确定性展开注入。 ")
          ], -1)),
          l("div", Av, [
            h(p(Ze), {
              modelValue: o.value.staticTags,
              "onUpdate:modelValue": b[6] || (b[6] = (x) => o.value.staticTags = x),
              label: "Tag 标签格式（NAI / Anima）",
              rows: 3,
              monospace: "",
              placeholder: "1girl, silver long hair, amber eyes, mole under eye",
              "data-ink-input": "char-static-tags"
            }, null, 8, ["modelValue"]),
            h(p(Ze), {
              modelValue: o.value.staticNatural,
              "onUpdate:modelValue": b[7] || (b[7] = (x) => o.value.staticNatural = x),
              label: "自然语言格式（Moss；留空自动回退 Tag）",
              rows: 3,
              placeholder: "A young woman with long silver hair and warm amber eyes...",
              "data-ink-input": "char-static-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", Ev, [
          b[21] || (b[21] = l("div", { class: "ink-editor-subhead" }, [
            l("h5", { class: "ink-editor-subtitle" }, [
              l("span", null, "可选默认动态 / 常服"),
              l("span", { class: "ink-badge ink-badge--info" }, "LLM 给出动态时完全覆盖、绝不叠穿")
            ]),
            l("p", { class: "ink-editor-subdesc" }, " 可完全留空。仅当 LLM 未提供本次剧情动态（dynamicOverride）时回退拼接；一旦 LLM 给出新服装或状态，生图拼装器将完全丢弃此处默认常服。 ")
          ], -1)),
          l("div", Mv, [
            h(p(Ze), {
              modelValue: o.value.dynamicTags,
              "onUpdate:modelValue": b[8] || (b[8] = (x) => o.value.dynamicTags = x),
              label: "默认动态 · Tag（可选）",
              rows: 2,
              monospace: "",
              placeholder: "white knit sweater, pleated skirt",
              "data-ink-input": "char-dynamic-tags"
            }, null, 8, ["modelValue"]),
            h(p(Ze), {
              modelValue: o.value.dynamicNatural,
              "onUpdate:modelValue": b[9] || (b[9] = (x) => o.value.dynamicNatural = x),
              label: "默认动态 · 自然语言（可选）",
              rows: 2,
              placeholder: "wearing a cozy white knit sweater and dark pleated skirt",
              "data-ink-input": "char-dynamic-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        l("div", Nv, [
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            onClick: b[10] || (b[10] = (x) => o.value = null)
          }, {
            default: G(() => [...b[22] || (b[22] = [
              he("取消", -1)
            ])]),
            _: 1
          }),
          h(p(ne), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "save-character",
            onClick: m
          }, {
            default: G(() => [...b[23] || (b[23] = [
              he(" 保存角色卡 ", -1)
            ])]),
            _: 1
          })
        ])
      ])) : B("", !0)
    ]));
  }
}), Lv = {
  class: "ink-page",
  "data-ink-page": "connections"
}, zv = {
  class: "ink-section ink-section--flush",
  "data-ink-section": "llm"
}, Rv = { class: "ink-section-head" }, Dv = { class: "ink-section-heading" }, Vv = { class: "ink-section-title" }, Uv = {
  key: 1,
  class: "ink-list"
}, jv = ["data-ink-llm-id"], Hv = { class: "ink-list-main" }, Fv = { class: "ink-list-title-line" }, Bv = { class: "ink-list-title" }, Jv = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, Kv = { class: "ink-badge ink-badge--muted" }, Wv = { class: "ink-list-meta" }, Gv = {
  key: 0,
  class: "ink-list-mono"
}, qv = { key: 1 }, Yv = { class: "ink-list-actions" }, Zv = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "llm"
}, Xv = { class: "ink-editor-head" }, Qv = { class: "ink-editor-title" }, eb = { class: "ink-editor-grid ink-editor-grid--2" }, tb = { class: "ink-field" }, nb = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "LLM 接入模式"
}, ib = {
  key: 0,
  class: "ink-callout ink-callout--info"
}, ab = {
  key: 1,
  class: "ink-editor-grid ink-editor-grid--2"
}, ob = { class: "ink-inline-row" }, rb = { class: "ink-inline-grow" }, sb = { class: "ink-callout-body" }, lb = { class: "ink-editor-grid ink-editor-grid--3" }, db = { class: "ink-editor-foot" }, cb = {
  class: "ink-section",
  "data-ink-section": "nai"
}, ub = { class: "ink-section-head" }, fb = { class: "ink-section-heading" }, pb = { class: "ink-section-title" }, mb = {
  key: 1,
  class: "ink-list"
}, gb = ["data-ink-nai-id"], kb = { class: "ink-list-main" }, hb = { class: "ink-list-title-line" }, vb = { class: "ink-list-title" }, bb = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, xb = { class: "ink-list-meta" }, yb = { class: "ink-list-mono" }, wb = { class: "ink-list-actions" }, Sb = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "nai"
}, _b = { class: "ink-editor-head" }, Cb = { class: "ink-editor-title" }, Ib = { class: "ink-editor-grid ink-editor-grid--2" }, $b = {
  class: "ink-endpoint-preview",
  "data-ink-nai-resolved": ""
}, Pb = { class: "ink-editor-grid ink-editor-grid--2" }, Tb = { class: "ink-callout ink-callout--warning" }, Ab = { class: "ink-editor-foot" }, Eb = {
  class: "ink-section",
  "data-ink-section": "comfyui"
}, Mb = { class: "ink-section-head" }, Nb = { class: "ink-section-heading" }, Ob = { class: "ink-section-title" }, Lb = {
  key: 1,
  class: "ink-list"
}, zb = ["data-ink-comfy-id"], Rb = { class: "ink-list-main" }, Db = { class: "ink-list-title-line" }, Vb = { class: "ink-list-title" }, Ub = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, jb = { class: "ink-badge ink-badge--info" }, Hb = { class: "ink-list-meta" }, Fb = { class: "ink-list-mono" }, Bb = { class: "ink-list-actions" }, Jb = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "comfyui"
}, Kb = { class: "ink-editor-head" }, Wb = { class: "ink-editor-title" }, Gb = { class: "ink-editor-grid ink-editor-grid--2" }, qb = { class: "ink-field" }, Yb = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "ComfyUI 连接通道"
}, Zb = { class: "ink-callout-body" }, Xb = { class: "ink-callout-title" }, Qb = { key: 0 }, e1 = { key: 1 }, t1 = { class: "ink-editor-grid ink-editor-grid--2" }, n1 = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, i1 = { class: "ink-editor-foot" }, a1 = /* @__PURE__ */ Ve({
  __name: "ConnectionsPage",
  setup(e) {
    const t = Dn(), { confirm: n } = ra(), i = /* @__PURE__ */ ke(0), a = le(() => O.llmConnections), o = le(
      () => O.imageConnections.filter((g) => g.type === "nai")
    ), r = le(
      () => O.imageConnections.filter((g) => g.type === "comfyui")
    );
    function s(g) {
      i.value;
      try {
        return Aa(g).length > 0;
      } catch {
        return !1;
      }
    }
    function c(g) {
      try {
        return Aa(g);
      } catch {
        return "";
      }
    }
    function u(g) {
      var Q;
      const k = O.profiles.find((ie) => ie.id === O.activeProfileId);
      if (k && k.backendType === g && k.connectionId)
        return k.connectionId;
      const A = O.profiles.find((ie) => ie.backendType === g && ie.connectionId);
      return A ? A.connectionId : ((Q = O.imageConnections.find((ie) => ie.type === g)) == null ? void 0 : Q.id) ?? "";
    }
    const d = /* @__PURE__ */ ke(null), f = /* @__PURE__ */ ke([]), m = /* @__PURE__ */ ke(!1), _ = /* @__PURE__ */ ke(!1), y = /* @__PURE__ */ ke(null), b = le(
      () => f.value.map((g) => ({ value: g, label: g }))
    );
    function x() {
      f.value = [], y.value = null, d.value = {
        id: gt("llm"),
        isNew: !0,
        name: `提示词渠道 ${O.llmConnections.length + 1}`,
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
    function E(g) {
      f.value = [], y.value = null, d.value = {
        id: g.id,
        isNew: !1,
        name: g.name,
        mode: g.mode,
        baseUrl: g.baseUrl,
        model: g.model,
        secret: c(Gn(g.id)),
        stream: g.stream,
        temperature: String(g.temperature),
        maxTokens: String(g.maxTokens),
        timeoutSec: String(Math.max(1, Math.round(g.timeoutMs / 1e3)))
      };
    }
    function L() {
      d.value = null, f.value = [], y.value = null;
    }
    function V(g) {
      const k = Math.max(0, Math.min(2, Number(g.temperature) || 0)), A = Math.max(1, Math.min(1e6, Math.round(Number(g.maxTokens) || 2048))), Q = Math.max(1, Math.min(3600, Math.round(Number(g.timeoutSec) || 120)));
      return {
        id: g.id,
        name: g.name.trim() || "未命名 LLM 渠道",
        mode: g.mode,
        baseUrl: g.baseUrl.trim(),
        model: g.model.trim(),
        stream: g.stream,
        temperature: k,
        maxTokens: A,
        timeoutMs: Q * 1e3
      };
    }
    function N() {
      const g = d.value;
      if (!g) return;
      const k = V(g), A = O.llmConnections.findIndex((ie) => ie.id === k.id), Q = A >= 0 ? { ...O.llmConnections[A] } : null;
      if (A >= 0 ? O.llmConnections.splice(A, 1, k) : O.llmConnections.push(k), O.activeLlmConnectionId || (O.activeLlmConnectionId = k.id), !Ie(t)) {
        if (Q && A >= 0)
          O.llmConnections.splice(A, 1, Q);
        else if (A === -1) {
          const ie = O.llmConnections.findIndex((pe) => pe.id === k.id);
          ie >= 0 && O.llmConnections.splice(ie, 1);
        }
        return;
      }
      Co(Gn(k.id), g.secret), i.value += 1, t.success(`已保存提示词渠道「${k.name}」`), L();
    }
    function $(g) {
      O.activeLlmConnectionId = g.id, Ie(t) && t.success(`已将「${g.name}」设为默认提示词 LLM`);
    }
    async function R(g) {
      var Q, ie;
      if (!await n({
        title: "删除提示词 LLM 渠道",
        message: `确定删除「${g.name}」吗？同时会清理本机保存的对应 API 密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const A = O.llmConnections.findIndex((pe) => pe.id === g.id);
      A >= 0 && O.llmConnections.splice(A, 1), xs(Gn(g.id)), i.value += 1, O.activeLlmConnectionId === g.id && (O.activeLlmConnectionId = ((Q = O.llmConnections[0]) == null ? void 0 : Q.id) ?? ""), ((ie = d.value) == null ? void 0 : ie.id) === g.id && L(), Ie(t) && t.success(`已删除提示词渠道「${g.name}」并清理本机密钥`);
    }
    async function j() {
      const g = d.value;
      if (g) {
        m.value = !0, y.value = null;
        try {
          const k = await Md({
            connection: V(g),
            secret: g.secret.trim()
          });
          f.value = k, k.length > 0 && !g.model.trim() && (g.model = k[0]), t.success(`已拉取 ${k.length} 个可用模型`);
        } catch (k) {
          const A = k instanceof Error ? k.message : String(k);
          t.error(`拉取模型失败：${A}`);
        } finally {
          m.value = !1;
        }
      }
    }
    async function D() {
      const g = d.value;
      if (g) {
        _.value = !0, y.value = null;
        try {
          const k = await qk({
            connection: V(g),
            secret: g.secret.trim()
          });
          f.value = k.models;
          const A = `连通正常（发现 ${k.models.length} 个模型）`;
          y.value = { ok: !0, message: A }, t.success(A);
        } catch (k) {
          const A = k instanceof Error ? k.message : String(k);
          y.value = { ok: !1, message: A }, t.error(`连通性测试失败：${A}`);
        } finally {
          _.value = !1;
        }
      }
    }
    const M = /* @__PURE__ */ ke(null), te = le(() => {
      const g = M.value;
      if (!g) return { ok: !0, text: "" };
      if (!g.endpoint.trim())
        return { ok: !1, text: "请输入 HTTP(S) 站点地址" };
      try {
        return { ok: !0, text: dd({
          id: g.id,
          type: "nai",
          name: g.name,
          endpoint: g.endpoint.trim(),
          autoAppendPath: g.autoAppendPath,
          timeoutMs: 12e4
        }) };
      } catch (k) {
        return { ok: !1, text: k instanceof Error ? k.message : "地址格式无效" };
      }
    });
    function H() {
      M.value = {
        id: gt("nai"),
        isNew: !0,
        name: `NovelAI 站点 ${o.value.length + 1}`,
        endpoint: "https://image.novelai.net",
        autoAppendPath: !0,
        secret: "",
        timeoutSec: "120"
      };
    }
    function F(g) {
      M.value = {
        id: g.id,
        isNew: !1,
        name: g.name,
        endpoint: g.endpoint,
        autoAppendPath: g.autoAppendPath,
        secret: c(qn(g.id)),
        timeoutSec: String(Math.max(1, Math.round(g.timeoutMs / 1e3)))
      };
    }
    function ee() {
      const g = M.value;
      if (!g) return;
      const k = Math.max(1, Math.min(3600, Math.round(Number(g.timeoutSec) || 120))), A = {
        id: g.id,
        type: "nai",
        name: g.name.trim() || "未命名 NovelAI 站点",
        endpoint: g.endpoint.trim(),
        autoAppendPath: g.autoAppendPath,
        timeoutMs: k * 1e3
      }, Q = O.imageConnections.findIndex((pe) => pe.id === A.id), ie = Q >= 0 ? { ...O.imageConnections[Q] } : null;
      if (Q >= 0 ? O.imageConnections.splice(Q, 1, A) : O.imageConnections.push(A), !Ie(t)) {
        if (ie && Q >= 0)
          O.imageConnections.splice(Q, 1, ie);
        else if (Q === -1) {
          const pe = O.imageConnections.findIndex((Ne) => Ne.id === A.id);
          pe >= 0 && O.imageConnections.splice(pe, 1);
        }
        return;
      }
      Co(qn(A.id), g.secret), i.value += 1, t.success(`已保存 NovelAI 站点「${A.name}」`), M.value = null;
    }
    const oe = /* @__PURE__ */ ke(null);
    function I() {
      oe.value = {
        id: gt("comfy"),
        isNew: !0,
        name: `ComfyUI 服务器 ${r.value.length + 1}`,
        channel: "st_proxy",
        endpoint: "http://127.0.0.1:8188",
        authHeaderName: "",
        secret: "",
        timeoutSec: "120"
      };
    }
    function P(g) {
      oe.value = {
        id: g.id,
        isNew: !1,
        name: g.name,
        channel: g.channel,
        endpoint: g.endpoint,
        authHeaderName: g.authHeaderName ?? "",
        secret: c(Yn(g.id)),
        timeoutSec: String(Math.max(1, Math.round(g.timeoutMs / 1e3)))
      };
    }
    function U() {
      const g = oe.value;
      if (!g) return;
      const k = Math.max(1, Math.min(3600, Math.round(Number(g.timeoutSec) || 120))), A = g.channel === "direct" ? g.authHeaderName.trim() : "", Q = {
        id: g.id,
        type: "comfyui",
        name: g.name.trim() || "未命名 ComfyUI 服务器",
        channel: g.channel,
        endpoint: g.endpoint.trim(),
        ...A ? { authHeaderName: A } : {},
        timeoutMs: k * 1e3
      }, ie = O.imageConnections.findIndex((Ne) => Ne.id === Q.id), pe = ie >= 0 ? { ...O.imageConnections[ie] } : null;
      if (ie >= 0 ? O.imageConnections.splice(ie, 1, Q) : O.imageConnections.push(Q), !Ie(t)) {
        if (pe && ie >= 0)
          O.imageConnections.splice(ie, 1, pe);
        else if (ie === -1) {
          const Ne = O.imageConnections.findIndex((Re) => Re.id === Q.id);
          Ne >= 0 && O.imageConnections.splice(Ne, 1);
        }
        return;
      }
      Co(Yn(Q.id), g.channel === "direct" ? g.secret : ""), i.value += 1, t.success(`已保存 ComfyUI 连接「${Q.name}」`), oe.value = null;
    }
    function fe(g) {
      const k = O.profiles.find((Q) => Q.id === O.activeProfileId), A = k && k.backendType === g.type ? k : O.profiles.find((Q) => Q.backendType === g.type);
      if (A)
        A.connectionId = g.id;
      else {
        const Q = O.imageConnections.findIndex((ie) => ie.id === g.id);
        if (Q > 0) {
          const [ie] = O.imageConnections.splice(Q, 1);
          ie && O.imageConnections.unshift(ie);
        }
      }
      Ie(t) && t.success(
        A ? `已将「${g.name}」设为默认，并绑定至方案「${A.name}」` : `已将「${g.name}」设为默认连接`
      );
    }
    async function K(g) {
      var pe, Ne, Re;
      const k = g.type === "nai" ? "NovelAI 站点" : "ComfyUI 服务器";
      if (!await n({
        title: `删除${k}`,
        message: `确定删除「${g.name}」吗？同时会清理本机保存的对应密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const Q = O.imageConnections.findIndex((Ke) => Ke.id === g.id);
      Q >= 0 && O.imageConnections.splice(Q, 1), xs(g.type === "nai" ? qn(g.id) : Yn(g.id)), i.value += 1;
      const ie = ((pe = O.imageConnections.find((Ke) => Ke.type === g.type)) == null ? void 0 : pe.id) ?? "";
      for (const Ke of O.profiles)
        Ke.backendType === g.type && Ke.connectionId === g.id && (Ke.connectionId = ie);
      g.type === "nai" && ((Ne = M.value) == null ? void 0 : Ne.id) === g.id && (M.value = null), g.type === "comfyui" && ((Re = oe.value) == null ? void 0 : Re.id) === g.id && (oe.value = null), Ie(t) && t.success(`已删除「${g.name}」并清理本机密钥`);
    }
    return (g, k) => (C(), T("div", Lv, [
      k[61] || (k[61] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "API 连接库"),
          l("p", { class: "ink-page-desc" }, " 三层解耦底层连接：独立管理提示词 LLM、NovelAI（V4.5/V5）与 ComfyUI 地址。所有密钥仅保存在本机浏览器 localStorage，不写入酒馆配置、不随设置导出。 ")
        ])
      ], -1)),
      l("section", zv, [
        l("div", Rv, [
          l("div", Dv, [
            l("h3", Vv, [
              h(p(q), {
                name: "sparkles",
                size: 15
              }),
              k[27] || (k[27] = l("span", null, "独立提示词 LLM 渠道", -1))
            ]),
            k[28] || (k[28] = l("p", { class: "ink-section-desc" }, " 用于阶段一选句与画面提示词撰写，经酒馆代理转发，不污染主聊天上下文。 ", -1))
          ]),
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-llm",
            onClick: x
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              k[29] || (k[29] = l("span", null, "新建 LLM 渠道", -1))
            ]),
            _: 1
          })
        ]),
        a.value.length === 0 && !d.value ? (C(), $e(p(Mn), {
          key: 0,
          compact: "",
          icon: "sparkles",
          title: "尚未配置提示词 LLM 渠道",
          description: "添加一个 OpenAI 兼容反代或跟随酒馆主 API，即可开始划句写词。"
        }, {
          default: G(() => [
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: x
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                k[30] || (k[30] = l("span", null, "添加第一个渠道", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : a.value.length > 0 ? (C(), T("div", Uv, [
          (C(!0), T(me, null, Le(a.value, (A) => {
            var Q;
            return C(), T("div", {
              key: A.id,
              class: de(["ink-list-row", { "ink-list-row--editing": ((Q = d.value) == null ? void 0 : Q.id) === A.id }]),
              "data-ink-llm-id": A.id
            }, [
              l("div", Hv, [
                l("div", Fv, [
                  l("span", Bv, z(A.name), 1),
                  p(O).activeLlmConnectionId === A.id ? (C(), T("span", Jv, " 当前默认 ")) : B("", !0),
                  l("span", Kv, z(A.mode === "st_main" ? "跟随酒馆主 API" : "自定义反代"), 1),
                  A.mode === "custom" ? (C(), T("span", {
                    key: 1,
                    class: de([
                      "ink-badge",
                      s(p(Gn)(A.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, z(s(p(Gn)(A.id)) ? "已存本机密钥" : "未填密钥"), 3)) : B("", !0)
                ]),
                l("div", Wv, [
                  A.mode === "custom" ? (C(), T("span", Gv, z(A.baseUrl || "未填 Base URL"), 1)) : B("", !0),
                  A.model ? (C(), T("span", qv, "模型：" + z(A.model), 1)) : B("", !0),
                  l("span", null, z(A.stream ? "流式收齐" : "非流式"), 1),
                  l("span", null, "超时 " + z(Math.round(A.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", Yv, [
                p(O).activeLlmConnectionId !== A.id ? (C(), $e(p(ne), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-llm",
                  onClick: (ie) => $(A)
                }, {
                  default: G(() => [...k[31] || (k[31] = [
                    he(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : B("", !0),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm",
                  onClick: (ie) => E(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "edit",
                      size: 13
                    }),
                    k[32] || (k[32] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm",
                  onClick: (ie) => R(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "trash",
                      size: 13
                    }),
                    k[33] || (k[33] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, jv);
          }), 128))
        ])) : B("", !0),
        d.value ? (C(), T("div", Zv, [
          l("div", Xv, [
            l("h4", Qv, z(d.value.isNew ? "新建提示词 LLM 渠道" : "编辑提示词 LLM 渠道"), 1),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: L
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", eb, [
            h(p(we), {
              modelValue: d.value.name,
              "onUpdate:modelValue": k[0] || (k[0] = (A) => d.value.name = A),
              label: "渠道名称",
              placeholder: "例如：DeepSeek / Claude 反代"
            }, null, 8, ["modelValue"]),
            l("div", tb, [
              k[34] || (k[34] = l("span", { class: "ink-field-label" }, "接入模式", -1)),
              l("div", nb, [
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.mode === "custom" }]),
                  "data-ink-llm-mode": "custom",
                  onClick: k[1] || (k[1] = (A) => d.value.mode = "custom")
                }, " 自定义 OpenAI 兼容反代 ", 2),
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.mode === "st_main" }]),
                  "data-ink-llm-mode": "st_main",
                  onClick: k[2] || (k[2] = (A) => d.value.mode = "st_main")
                }, " 跟随酒馆主 API ", 2)
              ])
            ])
          ]),
          d.value.mode === "st_main" ? (C(), T("div", ib, [
            h(p(q), {
              name: "info",
              size: 15,
              class: "ink-callout-icon"
            }),
            k[35] || (k[35] = l("div", { class: "ink-callout-body" }, [
              l("span", { class: "ink-callout-title" }, "跟随酒馆主 API 模式说明"),
              l("span", null, " 仅复用酒馆当前主聊天补全 API 的连接地址与鉴权，绝不携带主聊天历史记录与主提示词预设，仍保持独立的低 Token 写词上下文。 ")
            ], -1))
          ])) : (C(), T("div", ab, [
            h(p(we), {
              modelValue: d.value.baseUrl,
              "onUpdate:modelValue": k[3] || (k[3] = (A) => d.value.baseUrl = A),
              type: "url",
              label: "Base URL（OpenAI 兼容地址）",
              placeholder: "https://api.example.com/v1",
              "data-ink-input": "llm-base-url"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: d.value.secret,
              "onUpdate:modelValue": k[4] || (k[4] = (A) => d.value.secret = A),
              type: "password",
              label: "API Key（本机保存）",
              placeholder: "sk-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "llm-secret"
            }, null, 8, ["modelValue"])
          ])),
          l("div", ob, [
            l("div", rb, [
              h(p(we), {
                modelValue: d.value.model,
                "onUpdate:modelValue": k[5] || (k[5] = (A) => d.value.model = A),
                label: "模型名称",
                placeholder: "例如：gpt-4o-mini / claude-sonnet-4-5",
                "data-ink-input": "llm-model"
              }, null, 8, ["modelValue"])
            ]),
            h(p(ne), {
              variant: "secondary",
              size: "md",
              loading: m.value,
              "data-ink-action": "fetch-llm-models",
              onClick: j
            }, {
              default: G(() => [
                h(p(q), {
                  name: "refresh",
                  size: 14
                }),
                k[36] || (k[36] = l("span", null, "拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"]),
            h(p(ne), {
              variant: "secondary",
              size: "md",
              loading: _.value,
              "data-ink-action": "test-llm",
              onClick: D
            }, {
              default: G(() => [
                h(p(q), {
                  name: "check",
                  size: 14
                }),
                k[37] || (k[37] = l("span", null, "连通性测试", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          b.value.length > 0 ? (C(), $e(p(kt), {
            key: 2,
            "model-value": d.value.model,
            options: b.value,
            label: "从已拉取列表快速选择模型",
            placeholder: "选择一个模型...",
            "onUpdate:modelValue": k[6] || (k[6] = (A) => {
              d.value && (d.value.model = String(A));
            })
          }, null, 8, ["model-value", "options"])) : B("", !0),
          y.value ? (C(), T("div", {
            key: 3,
            class: de(["ink-callout", y.value.ok ? "ink-callout--accent" : "ink-callout--danger"]),
            "data-ink-llm-test-result": ""
          }, [
            h(p(q), {
              name: y.value.ok ? "check" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", sb, [
              l("span", null, z(y.value.message), 1)
            ])
          ], 2)) : B("", !0),
          h(p(gi), {
            modelValue: d.value.stream,
            "onUpdate:modelValue": k[7] || (k[7] = (A) => d.value.stream = A),
            label: "流式收齐响应",
            description: "推荐，防 524 超时：中转站非流式生成思考模型或长回复时容易触发网关超时。"
          }, null, 8, ["modelValue"]),
          l("div", lb, [
            h(p(we), {
              modelValue: d.value.temperature,
              "onUpdate:modelValue": k[8] || (k[8] = (A) => d.value.temperature = A),
              type: "number",
              label: "温度 (Temperature)",
              min: 0,
              max: 2,
              step: "0.1"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: d.value.maxTokens,
              "onUpdate:modelValue": k[9] || (k[9] = (A) => d.value.maxTokens = A),
              type: "number",
              label: "最大输出 Token",
              min: 1,
              max: 1e6,
              step: "128"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: d.value.timeoutSec,
              "onUpdate:modelValue": k[10] || (k[10] = (A) => d.value.timeoutSec = A),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", db, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: L
            }, {
              default: G(() => [...k[38] || (k[38] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm",
              onClick: N
            }, {
              default: G(() => [...k[39] || (k[39] = [
                he(" 保存渠道 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ]),
      l("section", cb, [
        l("div", ub, [
          l("div", fb, [
            l("h3", pb, [
              h(p(q), {
                name: "image",
                size: 15
              }),
              k[40] || (k[40] = l("span", null, "NovelAI 站点（仅 V4.5 / V5）", -1))
            ]),
            k[41] || (k[41] = l("p", { class: "ink-section-desc" }, " 支持官方与第三方兼容站点，自动解包 ZIP / PNG / WebP / Base64 / JSON 响应。 ", -1))
          ]),
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-nai",
            onClick: H
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              k[42] || (k[42] = l("span", null, "新建 NAI 站点", -1))
            ]),
            _: 1
          })
        ]),
        o.value.length === 0 && !M.value ? (C(), $e(p(Mn), {
          key: 0,
          compact: "",
          icon: "image",
          title: "尚未配置 NovelAI 站点",
          description: "添加官方或第三方兼容 NAI 站点，站点波动时可随时一键切换。"
        }, {
          default: G(() => [
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: H
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                k[43] || (k[43] = l("span", null, "新建 NAI 站点", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : o.value.length > 0 ? (C(), T("div", mb, [
          (C(!0), T(me, null, Le(o.value, (A) => {
            var Q;
            return C(), T("div", {
              key: A.id,
              class: de(["ink-list-row", { "ink-list-row--editing": ((Q = M.value) == null ? void 0 : Q.id) === A.id }]),
              "data-ink-nai-id": A.id
            }, [
              l("div", kb, [
                l("div", hb, [
                  l("span", vb, z(A.name), 1),
                  u("nai") === A.id ? (C(), T("span", bb, " 默认 ")) : B("", !0),
                  l("span", {
                    class: de([
                      "ink-badge",
                      s(p(qn)(A.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, z(s(p(qn)(A.id)) ? "已存本机密钥" : "未填密钥"), 3)
                ]),
                l("div", xb, [
                  l("span", yb, z(A.endpoint), 1),
                  l("span", null, z(A.autoAppendPath ? "自动补全路径" : "使用完整路径"), 1),
                  l("span", null, "超时 " + z(Math.round(A.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", wb, [
                u("nai") !== A.id ? (C(), $e(p(ne), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-nai",
                  onClick: (ie) => fe(A)
                }, {
                  default: G(() => [...k[44] || (k[44] = [
                    he(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : B("", !0),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-nai",
                  onClick: (ie) => F(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "edit",
                      size: 13
                    }),
                    k[45] || (k[45] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-nai",
                  onClick: (ie) => K(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "trash",
                      size: 13
                    }),
                    k[46] || (k[46] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, gb);
          }), 128))
        ])) : B("", !0),
        M.value ? (C(), T("div", Sb, [
          l("div", _b, [
            l("h4", Cb, z(M.value.isNew ? "新建 NovelAI 站点" : "编辑 NovelAI 站点"), 1),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: k[11] || (k[11] = (A) => M.value = null)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", Ib, [
            h(p(we), {
              modelValue: M.value.name,
              "onUpdate:modelValue": k[12] || (k[12] = (A) => M.value.name = A),
              label: "站点名称",
              placeholder: "例如：NovelAI 官方 / 第三方反代站"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: M.value.endpoint,
              "onUpdate:modelValue": k[13] || (k[13] = (A) => M.value.endpoint = A),
              type: "url",
              label: "站点地址",
              placeholder: "https://image.novelai.net",
              "data-ink-input": "nai-endpoint"
            }, null, 8, ["modelValue"])
          ]),
          h(p(gi), {
            modelValue: M.value.autoAppendPath,
            "onUpdate:modelValue": k[14] || (k[14] = (A) => M.value.autoAppendPath = A),
            label: "自动补全生图路径 (/ai/generate-image)",
            description: "开启时只填域名或前缀会自动拼接 /ai/generate-image；已填完整路径则原样保留。"
          }, null, 8, ["modelValue"]),
          l("div", $b, [
            k[47] || (k[47] = l("span", { class: "ink-endpoint-preview-label" }, "实际请求地址预览", -1)),
            l("span", {
              class: de(
                te.value.ok ? "ink-endpoint-preview-url" : "ink-endpoint-preview-err"
              )
            }, z(te.value.text), 3)
          ]),
          l("div", Pb, [
            h(p(we), {
              modelValue: M.value.secret,
              "onUpdate:modelValue": k[15] || (k[15] = (A) => M.value.secret = A),
              type: "password",
              label: "NovelAI API Key / Persistent Token",
              placeholder: "pst-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "nai-secret"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: M.value.timeoutSec,
              "onUpdate:modelValue": k[16] || (k[16] = (A) => M.value.timeoutSec = A),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          l("div", Tb, [
            h(p(q), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            k[48] || (k[48] = l("div", { class: "ink-callout-body" }, [
              l("span", { class: "ink-callout-title" }, "第三方站点 CORS 跨域说明"),
              l("span", null, " 酒馆内置 NAI 代理写死了官方域名，因此纯前端扩展连接第三方兼容站时由浏览器直连 fetch。请确保目标第三方站已开启 CORS 跨域允许头（Access-Control-Allow-Origin），或经同源反代转发。 ")
            ], -1))
          ]),
          l("div", Ab, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: k[17] || (k[17] = (A) => M.value = null)
            }, {
              default: G(() => [...k[49] || (k[49] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-nai",
              onClick: ee
            }, {
              default: G(() => [...k[50] || (k[50] = [
                he(" 保存站点 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ]),
      l("section", Eb, [
        l("div", Mb, [
          l("div", Nb, [
            l("h3", Ob, [
              h(p(q), {
                name: "sliders",
                size: 15
              }),
              k[51] || (k[51] = l("span", null, "ComfyUI 服务器", -1))
            ]),
            k[52] || (k[52] = l("p", { class: "ink-section-desc" }, " 支持 Anima、Moss 等自定义 API 工作流，提供酒馆代理与浏览器直连双通道。 ", -1))
          ]),
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-comfy",
            onClick: I
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              k[53] || (k[53] = l("span", null, "新建 ComfyUI 连接", -1))
            ]),
            _: 1
          })
        ]),
        r.value.length === 0 && !oe.value ? (C(), $e(p(Mn), {
          key: 0,
          compact: "",
          icon: "sliders",
          title: "尚未配置 ComfyUI 服务器",
          description: "默认推荐使用酒馆服务端代理通道，免配置 ComfyUI 跨域参数。"
        }, {
          default: G(() => [
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: I
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                k[54] || (k[54] = l("span", null, "新建 ComfyUI 连接", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : r.value.length > 0 ? (C(), T("div", Lb, [
          (C(!0), T(me, null, Le(r.value, (A) => {
            var Q;
            return C(), T("div", {
              key: A.id,
              class: de(["ink-list-row", { "ink-list-row--editing": ((Q = oe.value) == null ? void 0 : Q.id) === A.id }]),
              "data-ink-comfy-id": A.id
            }, [
              l("div", Rb, [
                l("div", Db, [
                  l("span", Vb, z(A.name), 1),
                  u("comfyui") === A.id ? (C(), T("span", Ub, " 默认 ")) : B("", !0),
                  l("span", jb, z(A.channel === "st_proxy" ? "酒馆代理（免 CORS）" : "浏览器直连"), 1),
                  A.channel === "direct" && A.authHeaderName ? (C(), T("span", {
                    key: 1,
                    class: de([
                      "ink-badge",
                      s(p(Yn)(A.id)) ? "ink-badge--success" : "ink-badge--muted"
                    ])
                  }, z(s(p(Yn)(A.id)) ? `鉴权头 ${A.authHeaderName}` : "未填鉴权值"), 3)) : B("", !0)
                ]),
                l("div", Hb, [
                  l("span", Fb, z(A.endpoint), 1),
                  l("span", null, "超时 " + z(Math.round(A.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              l("div", Bb, [
                u("comfyui") !== A.id ? (C(), $e(p(ne), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-comfy",
                  onClick: (ie) => fe(A)
                }, {
                  default: G(() => [...k[55] || (k[55] = [
                    he(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : B("", !0),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-comfy",
                  onClick: (ie) => P(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "edit",
                      size: 13
                    }),
                    k[56] || (k[56] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-comfy",
                  onClick: (ie) => K(A)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "trash",
                      size: 13
                    }),
                    k[57] || (k[57] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, zb);
          }), 128))
        ])) : B("", !0),
        oe.value ? (C(), T("div", Jb, [
          l("div", Kb, [
            l("h4", Wb, z(oe.value.isNew ? "新建 ComfyUI 服务器" : "编辑 ComfyUI 服务器"), 1),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: k[18] || (k[18] = (A) => oe.value = null)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", Gb, [
            h(p(we), {
              modelValue: oe.value.name,
              "onUpdate:modelValue": k[19] || (k[19] = (A) => oe.value.name = A),
              label: "连接名称",
              placeholder: "例如：本机 ComfyUI / 远端租卡机"
            }, null, 8, ["modelValue"]),
            l("div", qb, [
              k[58] || (k[58] = l("span", { class: "ink-field-label" }, "连接通道", -1)),
              l("div", Yb, [
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": oe.value.channel === "st_proxy" }]),
                  "data-ink-comfy-channel": "st_proxy",
                  onClick: k[20] || (k[20] = (A) => oe.value.channel = "st_proxy")
                }, " 酒馆代理（默认推荐） ", 2),
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": oe.value.channel === "direct" }]),
                  "data-ink-comfy-channel": "direct",
                  onClick: k[21] || (k[21] = (A) => oe.value.channel = "direct")
                }, " 浏览器直连 ", 2)
              ])
            ])
          ]),
          l("div", {
            class: de(["ink-callout", oe.value.channel === "st_proxy" ? "ink-callout--info" : "ink-callout--warning"])
          }, [
            h(p(q), {
              name: oe.value.channel === "st_proxy" ? "info" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            l("div", Zb, [
              l("span", Xb, z(oe.value.channel === "st_proxy" ? "酒馆服务端代理通道（免 CORS）" : "浏览器直连通道（多人共享队列精准删队）"), 1),
              oe.value.channel === "st_proxy" ? (C(), T("span", Qb, " 经酒馆内置 /api/sd/comfy/* 转发，无需在 ComfyUI 启动参数中添加 --enable-cors-header。 ")) : (C(), T("span", e1, " 需 ComfyUI 开启 --enable-cors-header。多人共享同一 ComfyUI 队列时，取消任务会精准匹配当前请求的 prompt_id / client_id，仅中断或从队列删除本任务，绝不误删他人任务。 "))
            ])
          ], 2),
          l("div", t1, [
            h(p(we), {
              modelValue: oe.value.endpoint,
              "onUpdate:modelValue": k[22] || (k[22] = (A) => oe.value.endpoint = A),
              type: "url",
              label: "ComfyUI 服务器地址",
              placeholder: "http://127.0.0.1:8188",
              "data-ink-input": "comfy-endpoint"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: oe.value.timeoutSec,
              "onUpdate:modelValue": k[23] || (k[23] = (A) => oe.value.timeoutSec = A),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          oe.value.channel === "direct" ? (C(), T("div", n1, [
            h(p(we), {
              modelValue: oe.value.authHeaderName,
              "onUpdate:modelValue": k[24] || (k[24] = (A) => oe.value.authHeaderName = A),
              label: "自定义鉴权请求头名称（可选）",
              placeholder: "例如：Authorization 或 X-API-Key",
              "data-ink-input": "comfy-auth-header"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: oe.value.secret,
              "onUpdate:modelValue": k[25] || (k[25] = (A) => oe.value.secret = A),
              type: "password",
              label: "本机鉴权值（可选）",
              placeholder: "Bearer xxx 或密钥值",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "comfy-secret"
            }, null, 8, ["modelValue"])
          ])) : B("", !0),
          l("div", i1, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: k[26] || (k[26] = (A) => oe.value = null)
            }, {
              default: G(() => [...k[59] || (k[59] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-comfy",
              onClick: U
            }, {
              default: G(() => [...k[60] || (k[60] = [
                he(" 保存连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ])
    ]));
  }
}), o1 = {
  class: "ink-page",
  "data-ink-page": "debug"
}, r1 = { class: "ink-filter-bar" }, s1 = {
  class: "ink-filter-pills",
  role: "tablist",
  "aria-label": "日志类型筛选"
}, l1 = ["aria-selected", "data-ink-log-filter", "onClick"], d1 = { class: "ink-filter-count" }, c1 = {
  key: 1,
  class: "ink-log-list",
  "data-ink-log-list": ""
}, u1 = ["data-ink-log-id", "data-ink-log-kind", "data-ink-log-status"], f1 = ["aria-expanded", "onClick", "onKeydown"], p1 = { class: "ink-log-summary-main" }, m1 = { class: "ink-log-summary-top" }, g1 = { class: "ink-log-time" }, k1 = {
  key: 0,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, h1 = {
  key: 1,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, v1 = {
  key: 0,
  class: "ink-log-error-line"
}, b1 = {
  key: 0,
  class: "ink-log-detail",
  "data-ink-log-detail": ""
}, x1 = { class: "ink-kv-grid" }, y1 = { class: "ink-kv-item" }, w1 = { class: "ink-kv-value" }, S1 = { class: "ink-kv-item" }, _1 = { class: "ink-kv-value" }, C1 = { class: "ink-kv-item" }, I1 = { class: "ink-kv-value" }, $1 = {
  key: 0,
  class: "ink-think-block",
  "data-ink-think-block": ""
}, P1 = { class: "ink-think-label" }, T1 = { class: "ink-think-text" }, A1 = { class: "ink-detail-block" }, E1 = { class: "ink-code-block" }, M1 = {
  key: 1,
  class: "ink-detail-block"
}, N1 = { class: "ink-code-block" }, O1 = {
  key: 2,
  class: "ink-detail-block"
}, L1 = { class: "ink-code-block" }, z1 = {
  key: 3,
  class: "ink-detail-block"
}, R1 = { class: "ink-code-block" }, D1 = { class: "ink-kv-grid" }, V1 = { class: "ink-kv-item" }, U1 = { class: "ink-kv-value" }, j1 = { class: "ink-kv-item" }, H1 = { class: "ink-kv-value" }, F1 = { class: "ink-kv-item" }, B1 = { class: "ink-kv-value" }, J1 = {
  key: 0,
  class: "ink-kv-item"
}, K1 = { class: "ink-kv-value" }, W1 = {
  key: 1,
  class: "ink-kv-item"
}, G1 = { class: "ink-kv-value" }, q1 = {
  key: 0,
  class: "ink-detail-block"
}, Y1 = { class: "ink-code-block" }, Z1 = {
  key: 1,
  class: "ink-detail-block"
}, X1 = { class: "ink-code-block" }, Q1 = /* @__PURE__ */ Ve({
  __name: "DebugLogPage",
  setup(e) {
    const t = Dn(), n = /* @__PURE__ */ ke("all"), i = /* @__PURE__ */ jt({}), a = le(() => {
      let y = 0, b = 0, x = 0;
      for (const E of et)
        E.kind === "llm" && (y += 1), E.kind === "image" && (b += 1), E.status === "error" && (x += 1);
      return { all: et.length, llm: y, image: b, error: x };
    }), o = le(() => [
      { id: "all", label: "全部", count: a.value.all },
      { id: "llm", label: "LLM 写词", count: a.value.llm },
      { id: "image", label: "生图", count: a.value.image },
      { id: "error", label: "仅报错", count: a.value.error }
    ]), r = le(() => {
      const y = [...et].reverse();
      return n.value === "all" ? y : n.value === "llm" ? y.filter((b) => b.kind === "llm") : n.value === "image" ? y.filter((b) => b.kind === "image") : y.filter((b) => b.status === "error");
    });
    function s(y) {
      i[y] = !i[y];
    }
    function c() {
      Yk();
      for (const y of Object.keys(i))
        delete i[y];
      t.info("已清空调试日志");
    }
    async function u(y) {
      try {
        const b = Zk(y.id);
        await ea(b) ? t.success("已复制脱敏诊断 JSON") : t.error("剪贴板不可用，复制失败");
      } catch (b) {
        t.error(b instanceof Error ? b.message : "导出诊断日志失败");
      }
    }
    function d(y) {
      const b = new Date(y), x = (E, L = 2) => String(E).padStart(L, "0");
      return `${x(b.getHours())}:${x(b.getMinutes())}:${x(b.getSeconds())}.${x(b.getMilliseconds(), 3)}`;
    }
    function f(y) {
      if (y === void 0) return "";
      if (typeof y == "string") return y;
      try {
        return JSON.stringify(y, null, 2);
      } catch {
        return String(y);
      }
    }
    const m = {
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
    return (y, b) => (C(), T("div", o1, [
      b[18] || (b[18] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "排错调试日志中心"),
          l("p", { class: "ink-page-desc" }, " 内存环形缓冲保留最近 80 条调用记录（刷新即清，不污染存储），所有 API Key 与鉴权头已自动脱敏为 ***。 ")
        ])
      ], -1)),
      l("div", r1, [
        l("div", s1, [
          (C(!0), T(me, null, Le(o.value, (x) => (C(), T("button", {
            key: x.id,
            type: "button",
            role: "tab",
            class: de(["ink-filter-pill", { "ink-filter-pill--active": n.value === x.id }]),
            "aria-selected": n.value === x.id ? "true" : "false",
            "data-ink-log-filter": x.id,
            onClick: (E) => n.value = x.id
          }, [
            l("span", null, z(x.label), 1),
            l("span", d1, z(x.count), 1)
          ], 10, l1))), 128))
        ]),
        h(p(ne), {
          variant: "ghost",
          size: "sm",
          disabled: p(et).length === 0,
          "data-ink-action": "clear-logs",
          onClick: c
        }, {
          default: G(() => [
            h(p(q), {
              name: "trash",
              size: 13
            }),
            b[1] || (b[1] = l("span", null, "清空日志", -1))
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      r.value.length === 0 ? (C(), $e(p(Mn), {
        key: 0,
        icon: "terminal",
        title: p(et).length === 0 ? "暂无调用记录" : "当前筛选条件下没有日志",
        description: p(et).length === 0 ? "执行一次划句写词或生图后，这里会完整记录脱敏后的请求入参、思考块与响应详情。" : "切换上方筛选胶囊查看其他阶段的调用日志。"
      }, null, 8, ["title", "description"])) : (C(), T("div", c1, [
        (C(!0), T(me, null, Le(r.value, (x) => (C(), T("div", {
          key: x.id,
          class: "ink-log-item",
          "data-ink-log-id": x.id,
          "data-ink-log-kind": x.kind,
          "data-ink-log-status": x.status
        }, [
          l("div", {
            class: "ink-log-summary",
            role: "button",
            tabindex: "0",
            "aria-expanded": i[x.id] ? "true" : "false",
            "data-ink-action": "toggle-log",
            onClick: (E) => s(x.id),
            onKeydown: [
              cs(rt((E) => s(x.id), ["prevent"]), ["enter"]),
              cs(rt((E) => s(x.id), ["prevent"]), ["space"])
            ]
          }, [
            l("div", p1, [
              l("div", m1, [
                l("span", g1, z(d(x.timestamp)), 1),
                l("span", {
                  class: de(["ink-badge", x.kind === "llm" ? "ink-badge--accent" : "ink-badge--info"])
                }, z(x.kind === "llm" ? "LLM 写词" : "生图"), 3),
                l("span", {
                  class: de(["ink-badge", _[x.status]])
                }, z(m[x.status]), 3),
                x.messageId !== void 0 ? (C(), T("span", k1, " #" + z(x.messageId) + z(x.swipeId !== void 0 ? ` · swipe ${x.swipeId}` : ""), 1)) : B("", !0),
                x.durationMs !== void 0 ? (C(), T("span", h1, z(x.durationMs) + "ms ", 1)) : B("", !0),
                x.httpStatus !== void 0 ? (C(), T("span", {
                  key: 2,
                  class: de(["ink-badge ink-badge--mono", x.httpStatus >= 400 ? "ink-badge--danger" : "ink-badge--muted"])
                }, " HTTP " + z(x.httpStatus), 3)) : B("", !0)
              ]),
              x.errorSummary ? (C(), T("div", v1, z(x.errorSummary), 1)) : B("", !0)
            ]),
            l("div", {
              class: "ink-log-summary-right",
              onClick: b[0] || (b[0] = rt(() => {
              }, ["stop"]))
            }, [
              h(p(ne), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "copy-log-json",
                onClick: (E) => u(x)
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "copy",
                    size: 13
                  }),
                  b[2] || (b[2] = l("span", null, "复制脱敏诊断 JSON", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              h(p(q), {
                name: "chevron-down",
                size: 15,
                class: de(["ink-collapse-chevron", { "ink-collapse-chevron--open": i[x.id] }])
              }, null, 8, ["class"])
            ])
          ], 40, f1),
          i[x.id] ? (C(), T("div", b1, [
            x.kind === "llm" && x.llmDetail ? (C(), T(me, { key: 0 }, [
              l("div", x1, [
                l("div", y1, [
                  b[3] || (b[3] = l("span", { class: "ink-kv-label" }, "请求 URL", -1)),
                  l("span", w1, z(x.llmDetail.url), 1)
                ]),
                l("div", S1, [
                  b[4] || (b[4] = l("span", { class: "ink-kv-label" }, "模型", -1)),
                  l("span", _1, z(x.llmDetail.model || "未记录"), 1)
                ]),
                l("div", C1, [
                  b[5] || (b[5] = l("span", { class: "ink-kv-label" }, "传输模式", -1)),
                  l("span", I1, z(x.llmDetail.stream ? "流式 (SSE)" : "非流式"), 1)
                ])
              ]),
              x.llmDetail.thinkContent ? (C(), T("div", $1, [
                l("span", P1, [
                  h(p(q), {
                    name: "sparkles",
                    size: 13
                  }),
                  b[6] || (b[6] = l("span", null, "思考模型 <think> 原文（已自动剥离，不影响草稿解析）", -1))
                ]),
                l("pre", T1, z(x.llmDetail.thinkContent), 1)
              ])) : B("", !0),
              l("div", A1, [
                b[7] || (b[7] = l("span", { class: "ink-detail-label" }, "发送消息 (messages)", -1)),
                l("pre", E1, z(f(x.llmDetail.messages)), 1)
              ]),
              x.llmDetail.rawResponse !== void 0 ? (C(), T("div", M1, [
                b[8] || (b[8] = l("span", { class: "ink-detail-label" }, "模型原始回复 (rawResponse)", -1)),
                l("pre", N1, z(x.llmDetail.rawResponse), 1)
              ])) : B("", !0),
              x.llmDetail.parsedDraft !== void 0 ? (C(), T("div", O1, [
                b[9] || (b[9] = l("span", { class: "ink-detail-label" }, "解析后的结构化草稿 (parsedDraft)", -1)),
                l("pre", L1, z(f(x.llmDetail.parsedDraft)), 1)
              ])) : B("", !0),
              x.llmDetail.errorRaw ? (C(), T("div", z1, [
                b[10] || (b[10] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", R1, z(x.llmDetail.errorRaw), 1)
              ])) : B("", !0)
            ], 64)) : x.kind === "image" && x.imageDetail ? (C(), T(me, { key: 1 }, [
              l("div", D1, [
                l("div", V1, [
                  b[11] || (b[11] = l("span", { class: "ink-kv-label" }, "后端", -1)),
                  l("span", U1, z(x.imageDetail.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
                ]),
                l("div", j1, [
                  b[12] || (b[12] = l("span", { class: "ink-kv-label" }, "地址与通道", -1)),
                  l("span", H1, [
                    he(z(x.imageDetail.endpoint) + " ", 1),
                    x.imageDetail.channel ? (C(), T(me, { key: 0 }, [
                      he(" (" + z(x.imageDetail.channel === "st_proxy" ? "酒馆代理" : "浏览器直连") + ") ", 1)
                    ], 64)) : B("", !0)
                  ])
                ]),
                l("div", F1, [
                  b[13] || (b[13] = l("span", { class: "ink-kv-label" }, "模型 / 工作流", -1)),
                  l("span", B1, z(x.imageDetail.modelOrWorkflow || "未记录"), 1)
                ]),
                x.imageDetail.responseFormat ? (C(), T("div", J1, [
                  b[14] || (b[14] = l("span", { class: "ink-kv-label" }, "响应格式", -1)),
                  l("span", K1, z(x.imageDetail.responseFormat), 1)
                ])) : B("", !0),
                x.imageDetail.savedPath ? (C(), T("div", W1, [
                  b[15] || (b[15] = l("span", { class: "ink-kv-label" }, "落盘路径", -1)),
                  l("span", G1, z(x.imageDetail.savedPath), 1)
                ])) : B("", !0)
              ]),
              x.imageDetail.payload !== void 0 ? (C(), T("div", q1, [
                b[16] || (b[16] = l("span", { class: "ink-detail-label" }, "实际发送 Payload（已脱敏）", -1)),
                l("pre", Y1, z(f(x.imageDetail.payload)), 1)
              ])) : B("", !0),
              x.imageDetail.errorRaw ? (C(), T("div", Z1, [
                b[17] || (b[17] = l("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                l("pre", X1, z(x.imageDetail.errorRaw), 1)
              ])) : B("", !0)
            ], 64)) : B("", !0)
          ])) : B("", !0)
        ], 8, u1))), 128))
      ]))
    ]));
  }
}), ex = {
  class: "ink-page",
  "data-ink-page": "presets"
}, tx = {
  key: 0,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "llm"
}, nx = { class: "ink-section-head" }, ix = { class: "ink-page-actions" }, ax = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "llm"
}, ox = { class: "ink-editor-head" }, rx = { class: "ink-editor-foot" }, sx = {
  key: 2,
  class: "ink-list"
}, lx = ["data-ink-llm-preset-id"], dx = { class: "ink-list-main" }, cx = { class: "ink-list-title-line" }, ux = { class: "ink-list-title" }, fx = { class: "ink-badge ink-badge--info" }, px = {
  key: 0,
  class: "ink-badge ink-badge--muted"
}, mx = { class: "ink-list-meta" }, gx = { class: "ink-list-actions" }, kx = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "llm-preset"
}, hx = { class: "ink-editor-head" }, vx = { class: "ink-editor-title" }, bx = { class: "ink-editor-grid ink-editor-grid--2" }, xx = { class: "ink-editor-foot" }, yx = {
  class: "ink-collapse",
  "data-ink-protocol-section": ""
}, wx = ["aria-expanded"], Sx = {
  key: 0,
  class: "ink-collapse-body"
}, _x = { class: "ink-section-head" }, Cx = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "协议预览模式"
}, Ix = {
  class: "ink-code-block",
  "data-ink-protocol-preview": ""
}, $x = {
  key: 1,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "style"
}, Px = { class: "ink-section-head" }, Tx = { class: "ink-page-actions" }, Ax = { class: "ink-callout ink-callout--accent" }, Ex = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "style"
}, Mx = { class: "ink-editor-head" }, Nx = { class: "ink-editor-foot" }, Ox = {
  key: 2,
  class: "ink-list"
}, Lx = ["data-ink-style-preset-id"], zx = { class: "ink-list-main" }, Rx = { class: "ink-list-title-line" }, Dx = { class: "ink-list-title" }, Vx = {
  key: 0,
  class: "ink-badge ink-badge--muted"
}, Ux = { class: "ink-list-meta" }, jx = { class: "ink-list-mono" }, Hx = { class: "ink-list-actions" }, Fx = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "style-preset"
}, Bx = { class: "ink-editor-head" }, Jx = { class: "ink-editor-title" }, Kx = { class: "ink-editor-foot" }, Wx = /* @__PURE__ */ Ve({
  __name: "PresetsPage",
  setup(e) {
    const t = Dn(), { confirm: n } = ra(), i = /* @__PURE__ */ ke("llm"), a = le(() => [
      { id: "llm", label: "提示词 LLM 预设", icon: "sparkles", badge: O.llmPresets.length },
      { id: "style", label: "画风与正负面预设", icon: "palette", badge: O.stylePresets.length }
    ]), o = [
      { value: "nai", label: "NovelAI (V4.5/V5 分栏)", subtitle: "Danbooru 标签 + char_captions" },
      { value: "anima", label: "ComfyUI Anima (混合)", subtitle: "前置标签 + 独立自然语言段" },
      { value: "moss", label: "ComfyUI Moss (自然语言)", subtitle: "完整英文自然语言描述" },
      { value: "custom", label: "自定义工作流 / 通用", subtitle: "按自定义规则编写" }
    ], r = /* @__PURE__ */ ke(null), s = /* @__PURE__ */ ke(!1), c = /* @__PURE__ */ ke("manual"), u = /* @__PURE__ */ ke(!1), d = /* @__PURE__ */ ke(""), f = /* @__PURE__ */ ke(null), m = le(
      () => $d(c.value)
    );
    function _() {
      r.value = {
        id: gt("llm-preset"),
        isNew: !0,
        name: `提示词预设 ${O.llmPresets.length + 1}`,
        targetHint: "custom",
        systemRules: "",
        extraRules: "",
        contextTemplate: "阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。"
      };
    }
    function y(K) {
      r.value = {
        id: K.id,
        isNew: !1,
        builtin: K.builtin,
        name: K.name,
        targetHint: K.targetHint,
        systemRules: K.systemRules,
        extraRules: K.extraRules,
        contextTemplate: K.contextTemplate
      };
    }
    function b(K) {
      const g = {
        id: gt("llm-preset"),
        name: `${K.name}（副本）`,
        targetHint: K.targetHint,
        systemRules: K.systemRules,
        extraRules: K.extraRules,
        contextTemplate: K.contextTemplate
      };
      O.llmPresets.push(g), Ie(t) && t.success(`已复制预设「${g.name}」`);
    }
    function x() {
      const K = r.value;
      if (!K) return;
      const g = {
        id: K.id,
        name: K.name.trim() || "未命名提示词预设",
        ...K.builtin ? { builtin: !0 } : {},
        targetHint: K.targetHint,
        systemRules: K.systemRules,
        extraRules: K.extraRules,
        contextTemplate: K.contextTemplate
      }, k = O.llmPresets.findIndex((Q) => Q.id === g.id), A = k >= 0 ? { ...O.llmPresets[k] } : null;
      if (k >= 0 ? O.llmPresets.splice(k, 1, g) : O.llmPresets.push(g), !Ie(t)) {
        if (A && k >= 0)
          O.llmPresets.splice(k, 1, A);
        else if (k === -1) {
          const Q = O.llmPresets.findIndex((ie) => ie.id === g.id);
          Q >= 0 && O.llmPresets.splice(Q, 1);
        }
        return;
      }
      t.success(`已保存提示词预设「${g.name}」`), r.value = null;
    }
    async function E(K) {
      var Q, ie;
      if (!await n({
        title: "删除提示词 LLM 预设",
        message: `确定删除预设「${K.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const k = O.llmPresets.findIndex((pe) => pe.id === K.id);
      k >= 0 && O.llmPresets.splice(k, 1);
      const A = ((Q = O.llmPresets[0]) == null ? void 0 : Q.id) ?? "";
      for (const pe of O.profiles)
        pe.llmPresetId === K.id && (pe.llmPresetId = A);
      ((ie = r.value) == null ? void 0 : ie.id) === K.id && (r.value = null), Ie(t) && t.success(`已删除提示词预设「${K.name}」`);
    }
    async function L(K) {
      const g = K || O.llmPresets, k = JSON.stringify(g, null, 2), A = K ? `inkframe-llm-preset-${K.id}.json` : "inkframe-llm-presets.json";
      qo(A, k) ? t.success(K ? `已导出预设「${K.name}」` : "已导出全部提示词预设 JSON") : await ea(k) ? t.success("已复制提示词预设 JSON 到剪贴板") : t.error("导出失败");
    }
    function V(K) {
      if (ri(K))
        throw new Error("导入内容疑似包含密钥字段，已拒绝导入");
      const g = JSON.parse(K), k = Array.isArray(g) ? g : [g];
      if (k.length === 0) throw new Error("导入 JSON 为空");
      const A = new Set(O.llmPresets.map((Q) => Q.id));
      return k.map((Q) => {
        if (!Q || typeof Q != "object" || Array.isArray(Q))
          throw new Error("预设条目必须为 JSON 对象");
        const ie = Q;
        if (typeof ie.name != "string" || typeof ie.systemRules != "string" || typeof ie.contextTemplate != "string")
          throw new Error("缺少必要字段（name / systemRules / contextTemplate）");
        const pe = ie.targetHint, Ne = pe === "nai" || pe === "anima" || pe === "moss" || pe === "custom" ? pe : "custom";
        let Re = typeof ie.id == "string" && ie.id.trim() ? ie.id.trim() : gt("llm-preset");
        return A.has(Re) && (Re = gt("llm-preset")), A.add(Re), {
          id: Re,
          name: ie.name.trim() || "导入提示词预设",
          targetHint: Ne,
          systemRules: ie.systemRules,
          extraRules: typeof ie.extraRules == "string" ? ie.extraRules : "",
          contextTemplate: ie.contextTemplate
        };
      });
    }
    function N(K) {
      const g = (K ?? d.value).trim();
      if (!g) {
        t.warning("请先粘贴或选择提示词预设 JSON");
        return;
      }
      try {
        const k = V(g);
        O.llmPresets.push(...k), Ie(t) && (t.success(`已导入 ${k.length} 套提示词 LLM 预设`), d.value = "", u.value = !1);
      } catch (k) {
        t.error(`导入失败：${k instanceof Error ? k.message : String(k)}`);
      }
    }
    async function $(K) {
      var A;
      const g = K.target, k = (A = g.files) == null ? void 0 : A[0];
      if (g.value = "", !!k)
        try {
          N(await k.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    const R = /* @__PURE__ */ ke(null), j = /* @__PURE__ */ ke(!1), D = /* @__PURE__ */ ke(""), M = /* @__PURE__ */ ke(null);
    function te() {
      R.value = {
        id: gt("style"),
        isNew: !0,
        name: `画风预设 ${O.stylePresets.length + 1}`,
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      };
    }
    function H(K) {
      R.value = {
        id: K.id,
        isNew: !1,
        builtin: K.builtin,
        name: K.name,
        positivePrefix: K.positivePrefix,
        positiveSuffix: K.positiveSuffix,
        negativePrompt: K.negativePrompt
      };
    }
    function F(K) {
      const g = {
        id: gt("style"),
        name: `${K.name}（副本）`,
        positivePrefix: K.positivePrefix,
        positiveSuffix: K.positiveSuffix,
        negativePrompt: K.negativePrompt
      };
      O.stylePresets.push(g), Ie(t) && t.success(`已复制画风预设「${g.name}」`);
    }
    function ee() {
      const K = R.value;
      if (!K) return;
      const g = {
        id: K.id,
        name: K.name.trim() || "未命名画风预设",
        ...K.builtin ? { builtin: !0 } : {},
        positivePrefix: K.positivePrefix,
        positiveSuffix: K.positiveSuffix,
        negativePrompt: K.negativePrompt
      }, k = O.stylePresets.findIndex((Q) => Q.id === g.id), A = k >= 0 ? { ...O.stylePresets[k] } : null;
      if (k >= 0 ? O.stylePresets.splice(k, 1, g) : O.stylePresets.push(g), !Ie(t)) {
        if (A && k >= 0)
          O.stylePresets.splice(k, 1, A);
        else if (k === -1) {
          const Q = O.stylePresets.findIndex((ie) => ie.id === g.id);
          Q >= 0 && O.stylePresets.splice(Q, 1);
        }
        return;
      }
      t.success(`已保存画风预设「${g.name}」`), R.value = null;
    }
    async function oe(K) {
      var Q, ie;
      if (!await n({
        title: "删除画风预设",
        message: `确定删除画风预设「${K.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const k = O.stylePresets.findIndex((pe) => pe.id === K.id);
      k >= 0 && O.stylePresets.splice(k, 1);
      const A = ((Q = O.stylePresets[0]) == null ? void 0 : Q.id) ?? "";
      for (const pe of O.profiles)
        pe.defaultStylePresetId === K.id && (pe.defaultStylePresetId = A);
      ((ie = R.value) == null ? void 0 : ie.id) === K.id && (R.value = null), Ie(t) && t.success(`已删除画风预设「${K.name}」`);
    }
    async function I(K) {
      const g = K || O.stylePresets, k = JSON.stringify(g, null, 2), A = K ? `inkframe-style-preset-${K.id}.json` : "inkframe-style-presets.json";
      qo(A, k) ? t.success(K ? `已导出画风「${K.name}」` : "已导出全部画风预设 JSON") : await ea(k) ? t.success("已复制画风预设 JSON 到剪贴板") : t.error("导出失败");
    }
    function P(K) {
      if (ri(K))
        throw new Error("导入内容疑似包含密钥字段，已拒绝导入");
      const g = JSON.parse(K), k = Array.isArray(g) ? g : [g];
      if (k.length === 0) throw new Error("导入 JSON 为空");
      const A = new Set(O.stylePresets.map((Q) => Q.id));
      return k.map((Q) => {
        if (!Q || typeof Q != "object" || Array.isArray(Q))
          throw new Error("画风条目必须为 JSON 对象");
        const ie = Q;
        if (typeof ie.name != "string" || typeof ie.positivePrefix != "string" || typeof ie.negativePrompt != "string")
          throw new Error("缺少必要字段（name / positivePrefix / negativePrompt）");
        let pe = typeof ie.id == "string" && ie.id.trim() ? ie.id.trim() : gt("style");
        return A.has(pe) && (pe = gt("style")), A.add(pe), {
          id: pe,
          name: ie.name.trim() || "导入画风预设",
          positivePrefix: ie.positivePrefix,
          positiveSuffix: typeof ie.positiveSuffix == "string" ? ie.positiveSuffix : "",
          negativePrompt: ie.negativePrompt
        };
      });
    }
    function U(K) {
      const g = (K ?? D.value).trim();
      if (!g) {
        t.warning("请先粘贴或选择画风预设 JSON");
        return;
      }
      try {
        const k = P(g);
        O.stylePresets.push(...k), Ie(t) && (t.success(`已导入 ${k.length} 套画风预设`), D.value = "", j.value = !1);
      } catch (k) {
        t.error(`导入失败：${k instanceof Error ? k.message : String(k)}`);
      }
    }
    async function fe(K) {
      var A;
      const g = K.target, k = (A = g.files) == null ? void 0 : A[0];
      if (g.value = "", !!k)
        try {
          U(await k.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return (K, g) => (C(), T("div", ex, [
      g[62] || (g[62] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "预设库"),
          l("p", { class: "ink-page-desc" }, " 将「提示词 LLM 规则」与「画风/正负面词」解耦管理，草稿卡片内可随时单独切换画风重画。 ")
        ])
      ], -1)),
      h(p(Cd), {
        "model-value": i.value,
        tabs: a.value,
        orientation: "horizontal",
        "onUpdate:modelValue": g[0] || (g[0] = (k) => {
          i.value = k;
        })
      }, null, 8, ["model-value", "tabs"]),
      i.value === "llm" ? (C(), T("section", tx, [
        l("div", nx, [
          g[32] || (g[32] = l("div", { class: "ink-section-heading" }, [
            l("h3", { class: "ink-section-title" }, "提示词 LLM 预设"),
            l("p", { class: "ink-section-desc" }, " 简洁三段式规则编辑；严格的 JSON 输出协议由插件在末尾自动附加，改写规则不会破坏解析。 ")
          ], -1)),
          l("div", ix, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-llm-import",
              onClick: g[1] || (g[1] = (k) => u.value = !u.value)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 13
                }),
                g[29] || (g[29] = l("span", null, "导入 JSON", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-llm-presets",
              onClick: g[2] || (g[2] = (k) => L())
            }, {
              default: G(() => [
                h(p(q), {
                  name: "download",
                  size: 13
                }),
                g[30] || (g[30] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-llm-preset",
              onClick: _
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                g[31] || (g[31] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ])
        ]),
        u.value ? (C(), T("div", ax, [
          l("div", ox, [
            g[34] || (g[34] = l("h4", { class: "ink-editor-title" }, "导入提示词 LLM 预设 JSON", -1)),
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              onClick: g[3] || (g[3] = (k) => {
                var A;
                return (A = f.value) == null ? void 0 : A.click();
              })
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 13
                }),
                g[33] || (g[33] = l("span", null, "选择 .json 文件", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "llmImportFileInput",
              ref: f,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: $
            }, null, 544)
          ]),
          h(p(Ze), {
            modelValue: d.value,
            "onUpdate:modelValue": g[4] || (g[4] = (k) => d.value = k),
            label: "或直接粘贴单个预设对象 / 预设数组 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "我的预设", "targetHint": "nai", "systemRules": "...", "extraRules": "", "contextTemplate": "..."}'
          }, null, 8, ["modelValue"]),
          l("div", rx, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: g[5] || (g[5] = (k) => u.value = !1)
            }, {
              default: G(() => [...g[35] || (g[35] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: g[6] || (g[6] = (k) => N())
            }, {
              default: G(() => [...g[36] || (g[36] = [
                he("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0),
        p(O).llmPresets.length === 0 && !r.value ? (C(), $e(p(Mn), {
          key: 1,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词 LLM 预设",
          description: "新建或导入一套提示词预设，指导独立 LLM 按目标后端语法撰写画面词。"
        }, {
          default: G(() => [
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: _
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                g[37] || (g[37] = l("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(O).llmPresets.length > 0 ? (C(), T("div", sx, [
          (C(!0), T(me, null, Le(p(O).llmPresets, (k) => {
            var A;
            return C(), T("div", {
              key: k.id,
              class: de(["ink-list-row", { "ink-list-row--editing": ((A = r.value) == null ? void 0 : A.id) === k.id }]),
              "data-ink-llm-preset-id": k.id
            }, [
              l("div", dx, [
                l("div", cx, [
                  l("span", ux, z(k.name), 1),
                  l("span", fx, z(k.targetHint), 1),
                  k.builtin ? (C(), T("span", px, "内置")) : B("", !0)
                ]),
                l("div", mx, [
                  l("span", null, z(k.systemRules.slice(0, 72) || "未填写系统规则"), 1)
                ])
              ]),
              l("div", gx, [
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "copy-llm-preset",
                  onClick: (Q) => b(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "copy",
                      size: 13
                    }),
                    g[38] || (g[38] = l("span", null, "复制", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  onClick: (Q) => L(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "download",
                      size: 13
                    }),
                    g[39] || (g[39] = l("span", null, "导出", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm-preset",
                  onClick: (Q) => y(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "edit",
                      size: 13
                    }),
                    g[40] || (g[40] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm-preset",
                  onClick: (Q) => E(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "trash",
                      size: 13
                    }),
                    g[41] || (g[41] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, lx);
          }), 128))
        ])) : B("", !0),
        r.value ? (C(), T("div", kx, [
          l("div", hx, [
            l("h4", vx, z(r.value.isNew ? "新建提示词 LLM 预设" : "编辑提示词 LLM 预设"), 1),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: g[7] || (g[7] = (k) => r.value = null)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          l("div", bx, [
            h(p(we), {
              modelValue: r.value.name,
              "onUpdate:modelValue": g[8] || (g[8] = (k) => r.value.name = k),
              label: "预设名称",
              placeholder: "例如：NAI V5 分栏精修"
            }, null, 8, ["modelValue"]),
            h(p(kt), {
              "model-value": r.value.targetHint,
              options: o,
              label: "目标模型提示",
              "onUpdate:modelValue": g[9] || (g[9] = (k) => {
                r.value && (r.value.targetHint = k);
              })
            }, null, 8, ["model-value"])
          ]),
          h(p(Ze), {
            modelValue: r.value.systemRules,
            "onUpdate:modelValue": g[10] || (g[10] = (k) => r.value.systemRules = k),
            label: "一、系统角色与画风规则",
            rows: 4,
            placeholder: "定义目标生图模型的标签/自然语言语法、镜头与构图规范..."
          }, null, 8, ["modelValue"]),
          h(p(Ze), {
            modelValue: r.value.extraRules,
            "onUpdate:modelValue": g[11] || (g[11] = (k) => r.value.extraRules = k),
            label: "二、补充 / 破限规则（可选）",
            rows: 3,
            placeholder: "按需填写额外约束或补充指导；留空则自动忽略..."
          }, null, 8, ["modelValue"]),
          h(p(Ze), {
            modelValue: r.value.contextTemplate,
            "onUpdate:modelValue": g[12] || (g[12] = (k) => r.value.contextTemplate = k),
            label: "三、上下文提示模板",
            rows: 3,
            placeholder: "说明如何结合本楼正文、前文与角色名录引用 @角色名..."
          }, null, 8, ["modelValue"]),
          l("div", xx, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: g[13] || (g[13] = (k) => r.value = null)
            }, {
              default: G(() => [...g[42] || (g[42] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm-preset",
              onClick: x
            }, {
              default: G(() => [...g[43] || (g[43] = [
                he(" 保存预设 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0),
        l("div", yx, [
          l("button", {
            type: "button",
            class: "ink-collapse-trigger",
            "aria-expanded": s.value ? "true" : "false",
            "data-ink-action": "toggle-protocol-preview",
            onClick: g[14] || (g[14] = (k) => s.value = !s.value)
          }, [
            g[44] || (g[44] = l("span", null, "插件兜底 JSON 协议预览（只读 · 请求末尾自动附加）", -1)),
            h(p(q), {
              name: "chevron-down",
              size: 15,
              class: de(["ink-collapse-chevron", { "ink-collapse-chevron--open": s.value }])
            }, null, 8, ["class"])
          ], 8, wx),
          s.value ? (C(), T("div", Sx, [
            l("div", _x, [
              l("div", Cx, [
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "manual" }]),
                  "data-ink-protocol-mode": "manual",
                  onClick: g[15] || (g[15] = (k) => c.value = "manual")
                }, " 手动标注模式 (manual) ", 2),
                l("button", {
                  type: "button",
                  class: de(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "auto" }]),
                  "data-ink-protocol-mode": "auto",
                  onClick: g[16] || (g[16] = (k) => c.value = "auto")
                }, " 自动选句模式 (auto) ", 2)
              ]),
              g[45] || (g[45] = l("span", { class: "ink-field-hint" }, "此段由插件自动附加，无需手写进预设", -1))
            ]),
            l("pre", Ix, z(m.value), 1)
          ])) : B("", !0)
        ])
      ])) : (C(), T("section", $x, [
        l("div", Px, [
          g[49] || (g[49] = l("div", { class: "ink-section-heading" }, [
            l("h3", { class: "ink-section-title" }, "画风与正负面预设"),
            l("p", { class: "ink-section-desc" }, " 独立管理画师串、质量词与负面词（UC），换画风无需复制整套模型方案。 ")
          ], -1)),
          l("div", Tx, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-style-import",
              onClick: g[17] || (g[17] = (k) => j.value = !j.value)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 13
                }),
                g[46] || (g[46] = l("span", null, "导入 JSON", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-style-presets",
              onClick: g[18] || (g[18] = (k) => I())
            }, {
              default: G(() => [
                h(p(q), {
                  name: "download",
                  size: 13
                }),
                g[47] || (g[47] = l("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-style-preset",
              onClick: te
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                g[48] || (g[48] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ])
        ]),
        l("div", Ax, [
          h(p(q), {
            name: "info",
            size: 15,
            class: "ink-callout-icon"
          }),
          g[50] || (g[50] = l("div", { class: "ink-callout-body" }, [
            l("span", { class: "ink-callout-title" }, "确定性拼装顺序与 NAI 分栏规则"),
            l("span", null, [
              he(" 最终正面词按 "),
              l("code", null, "[positivePrefix] + [LLM 主画面词] + [positiveSuffix]"),
              he(" 确定性拼装；在 NAI 多角色分栏（"),
              l("code", null, "char_captions"),
              he("）模式下，前置与后置画风词仅拼入公共 "),
              l("code", null, "base_caption"),
              he("，绝不重复污染每个单角色槽。 ")
            ])
          ], -1))
        ]),
        j.value ? (C(), T("div", Ex, [
          l("div", Mx, [
            g[52] || (g[52] = l("h4", { class: "ink-editor-title" }, "导入画风预设 JSON", -1)),
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              onClick: g[19] || (g[19] = (k) => {
                var A;
                return (A = M.value) == null ? void 0 : A.click();
              })
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 13
                }),
                g[51] || (g[51] = l("span", null, "选择 .json 文件", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "styleImportFileInput",
              ref: M,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: fe
            }, null, 544)
          ]),
          h(p(Ze), {
            modelValue: D.value,
            "onUpdate:modelValue": g[20] || (g[20] = (k) => D.value = k),
            label: "或直接粘贴单个画风对象 / 数组 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "水彩插画", "positivePrefix": "watercolor, masterpiece", "positiveSuffix": "", "negativePrompt": "lowres, worst quality"}'
          }, null, 8, ["modelValue"]),
          l("div", Nx, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: g[21] || (g[21] = (k) => j.value = !1)
            }, {
              default: G(() => [...g[53] || (g[53] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: g[22] || (g[22] = (k) => U())
            }, {
              default: G(() => [...g[54] || (g[54] = [
                he("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0),
        p(O).stylePresets.length === 0 && !R.value ? (C(), $e(p(Mn), {
          key: 1,
          compact: "",
          icon: "palette",
          title: "暂无画风预设",
          description: "添加一套画师串与负面词预设，可在任意插图草稿卡片上一键换画风重画。"
        }, {
          default: G(() => [
            h(p(ne), {
              variant: "primary",
              size: "sm",
              onClick: te
            }, {
              default: G(() => [
                h(p(q), {
                  name: "plus",
                  size: 14
                }),
                g[55] || (g[55] = l("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : p(O).stylePresets.length > 0 ? (C(), T("div", Ox, [
          (C(!0), T(me, null, Le(p(O).stylePresets, (k) => {
            var A;
            return C(), T("div", {
              key: k.id,
              class: de(["ink-list-row", { "ink-list-row--editing": ((A = R.value) == null ? void 0 : A.id) === k.id }]),
              "data-ink-style-preset-id": k.id
            }, [
              l("div", zx, [
                l("div", Rx, [
                  l("span", Dx, z(k.name), 1),
                  k.builtin ? (C(), T("span", Vx, "内置")) : B("", !0)
                ]),
                l("div", Ux, [
                  l("span", jx, " + " + z(k.positivePrefix || "（无前置词）"), 1)
                ])
              ]),
              l("div", Hx, [
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "copy-style-preset",
                  onClick: (Q) => F(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "copy",
                      size: 13
                    }),
                    g[56] || (g[56] = l("span", null, "复制", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  onClick: (Q) => I(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "download",
                      size: 13
                    }),
                    g[57] || (g[57] = l("span", null, "导出", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-style-preset",
                  onClick: (Q) => H(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "edit",
                      size: 13
                    }),
                    g[58] || (g[58] = l("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                h(p(ne), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-style-preset",
                  onClick: (Q) => oe(k)
                }, {
                  default: G(() => [
                    h(p(q), {
                      name: "trash",
                      size: 13
                    }),
                    g[59] || (g[59] = l("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, Lx);
          }), 128))
        ])) : B("", !0),
        R.value ? (C(), T("div", Fx, [
          l("div", Bx, [
            l("h4", Jx, z(R.value.isNew ? "新建画风预设" : "编辑画风预设"), 1),
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: g[23] || (g[23] = (k) => R.value = null)
            }, {
              default: G(() => [
                h(p(q), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          h(p(we), {
            modelValue: R.value.name,
            "onUpdate:modelValue": g[24] || (g[24] = (k) => R.value.name = k),
            label: "画风名称",
            placeholder: "例如：轻小说厚涂 / 暖调水彩"
          }, null, 8, ["modelValue"]),
          h(p(Ze), {
            modelValue: R.value.positivePrefix,
            "onUpdate:modelValue": g[25] || (g[25] = (k) => R.value.positivePrefix = k),
            label: "前置画师串 / 质量词 (positivePrefix)",
            rows: 3,
            monospace: "",
            placeholder: "very aesthetic, masterpiece, @artist...",
            hint: "拼在 LLM 主画面词最前面；NAI 分栏仅拼入公共 base_caption"
          }, null, 8, ["modelValue"]),
          h(p(Ze), {
            modelValue: R.value.positiveSuffix,
            "onUpdate:modelValue": g[26] || (g[26] = (k) => R.value.positiveSuffix = k),
            label: "后置补强词 (positiveSuffix，可选)",
            rows: 2,
            monospace: "",
            placeholder: "no text, detailed lighting...",
            hint: "拼在 LLM 主画面词末尾；NAI 分栏仅拼入公共 base_caption"
          }, null, 8, ["modelValue"]),
          h(p(Ze), {
            modelValue: R.value.negativePrompt,
            "onUpdate:modelValue": g[27] || (g[27] = (k) => R.value.negativePrompt = k),
            label: "负面提示词 / UC (negativePrompt)",
            rows: 4,
            monospace: "",
            placeholder: "lowres, worst quality, bad quality...",
            hint: "注意：NAI V5 Full Medium 性能版会强制覆盖为官方重度 UC"
          }, null, 8, ["modelValue"]),
          l("div", Kx, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: g[28] || (g[28] = (k) => R.value = null)
            }, {
              default: G(() => [...g[60] || (g[60] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-style-preset",
              onClick: ee
            }, {
              default: G(() => [...g[61] || (g[61] = [
                he(" 保存画风 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ]))
    ]));
  }
}), Gx = {
  class: "ink-page",
  "data-ink-page": "profiles"
}, qx = { class: "ink-page-header" }, Yx = { class: "ink-page-actions" }, Zx = {
  key: 1,
  class: "ink-list"
}, Xx = ["data-ink-profile-id"], Qx = { class: "ink-list-main" }, ey = { class: "ink-list-title-line" }, ty = { class: "ink-list-title" }, ny = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, iy = { class: "ink-badge ink-badge--info" }, ay = {
  key: 1,
  class: "ink-badge ink-badge--warning"
}, oy = { class: "ink-list-meta" }, ry = {
  key: 0,
  class: "ink-list-mono"
}, sy = { class: "ink-list-actions" }, ly = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "profile"
}, dy = { class: "ink-editor-head" }, cy = { class: "ink-editor-title" }, uy = { class: "ink-editor-grid ink-editor-grid--2" }, fy = { class: "ink-field" }, py = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "生图后端"
}, my = { class: "ink-editor-grid ink-editor-grid--2" }, gy = { class: "ink-editor-grid ink-editor-grid--2" }, ky = { class: "ink-editor-subblock" }, hy = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "固定画幅"
}, vy = ["data-ink-size-btn", "onClick"], by = { class: "ink-list-mono" }, xy = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, yy = {
  key: 0,
  class: "ink-editor-subblock",
  "data-ink-nai-panel": ""
}, wy = { class: "ink-editor-subhead" }, Sy = { class: "ink-editor-subtitle" }, _y = {
  key: 0,
  class: "ink-badge ink-badge--warning",
  "data-ink-medium-badge": ""
}, Cy = {
  key: 0,
  class: "ink-callout ink-callout--warning",
  "data-ink-medium-lock-notice": ""
}, Iy = { class: "ink-editor-grid ink-editor-grid--3" }, $y = { class: "ink-editor-grid ink-editor-grid--2" }, Py = {
  key: 1,
  class: "ink-editor-subblock",
  "data-ink-comfy-panel": ""
}, Ty = { class: "ink-section-head" }, Ay = {
  class: "ink-placeholder-strip",
  "data-ink-placeholder-strip": ""
}, Ey = ["data-ink-placeholder", "data-found"], My = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-secret-warning": ""
}, Ny = { class: "ink-editor-foot" }, Oy = /* @__PURE__ */ Ve({
  __name: "ProfilesPage",
  setup(e) {
    const t = Dn(), { confirm: n } = ra(), i = {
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
    }, a = hr.map((I) => ({
      value: I,
      label: i[I].label,
      subtitle: i[I].subtitle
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
        dimText: `${_n.portrait.width}×${_n.portrait.height}`
      },
      {
        value: "landscape",
        label: "横图",
        dimText: `${_n.landscape.width}×${_n.landscape.height}`
      },
      {
        value: "square",
        label: "方图",
        dimText: `${_n.square.width}×${_n.square.height}`
      },
      { value: "custom", label: "自定义", dimText: "手填宽高" }
    ], u = [
      { token: "%prompt%", desc: "主词" },
      { token: "%nl%", desc: "自然语言段" },
      { token: "%negative_prompt%", desc: "负面词" },
      { token: "%width%", desc: "宽度" },
      { token: "%height%", desc: "高度" },
      { token: "%seed%", desc: "随机种子" }
    ], d = /* @__PURE__ */ ke(null), f = /* @__PURE__ */ ke(null), m = le(
      () => {
        var I;
        return !!((I = d.value) != null && I.naiModel.startsWith("nai-diffusion-5-"));
      }
    ), _ = le(
      () => {
        var I;
        return ((I = d.value) == null ? void 0 : I.naiModel) === "nai-diffusion-5-full-medium";
      }
    ), y = le(() => {
      var P;
      const I = (P = d.value) == null ? void 0 : P.backendType;
      return I ? O.imageConnections.filter((U) => U.type === I).map((U) => ({
        value: U.id,
        label: U.name,
        subtitle: U.endpoint
      })) : [];
    }), b = le(
      () => O.llmPresets.map((I) => ({
        value: I.id,
        label: I.name,
        subtitle: `目标：${I.targetHint}`
      }))
    ), x = le(
      () => O.stylePresets.map((I) => ({
        value: I.id,
        label: I.name,
        subtitle: I.positivePrefix ? I.positivePrefix.slice(0, 48) : "未设前置词"
      }))
    ), E = le(() => {
      var P;
      const I = ((P = d.value) == null ? void 0 : P.workflowJson) ?? "";
      return I.trim().length > 0 && ri(I);
    }), L = le(() => {
      var U;
      const I = ((U = d.value) == null ? void 0 : U.workflowJson) ?? "", P = I.includes("%prompt%") || I.includes("%nl%");
      return u.map((fe) => ({
        ...fe,
        found: I.includes(fe.token),
        requiredMissing: I.trim().length > 0 && !P && (fe.token === "%prompt%" || fe.token === "%nl%")
      }));
    }), V = le(() => {
      var P;
      const I = ((P = d.value) == null ? void 0 : P.workflowJson) ?? "";
      if (!I.trim())
        return {
          status: "empty",
          message: "请粘贴或导入从 ComfyUI 导出的 API 格式 JSON（需含 %prompt% 或 %nl%）"
        };
      try {
        const U = Td(
          I,
          { positive: "preview", nl: "preview", negative: "" },
          { width: 1024, height: 1024 },
          1
        );
        return {
          status: "ok",
          message: `已识别 ${Object.keys(U).length} 个有效工作流节点`
        };
      } catch (U) {
        return {
          status: "error",
          message: U instanceof Error ? U.message : "工作流 JSON 校验失败"
        };
      }
    });
    function N(I) {
      var P;
      return ((P = O.imageConnections.find((U) => U.id === I)) == null ? void 0 : P.name) ?? "未绑定连接";
    }
    function $(I) {
      if (I.defaultSize === "custom")
        return `自定义 ${I.defaultCustomWidth ?? 1024}×${I.defaultCustomHeight ?? 1024}`;
      const P = _n[I.defaultSize];
      return `${I.defaultSize === "portrait" ? "竖图" : I.defaultSize === "landscape" ? "横图" : "方图"} ${P.width}×${P.height}`;
    }
    function R(I, P) {
      I.naiModel = P, P.startsWith("nai-diffusion-5-") && (I.naiNoiseSchedule = "karras"), P === "nai-diffusion-5-full-medium" && (I.naiSteps = "14", I.naiSampler = "k_euler_ancestral", I.naiCfgRescale = "0", I.naiNoiseSchedule = "karras");
    }
    function j(I) {
      const P = d.value;
      if (!P || P.backendType === I) return;
      P.backendType = I;
      const U = O.imageConnections.find((fe) => fe.type === I);
      P.connectionId = (U == null ? void 0 : U.id) ?? "", I === "nai" && (P.promptMode = "tags", R(P, P.naiModel));
    }
    function D() {
      var P, U;
      const I = O.imageConnections.find((fe) => fe.type === "nai");
      d.value = {
        id: gt("profile"),
        isNew: !0,
        name: `模型方案 ${O.profiles.length + 1}`,
        backendType: "nai",
        connectionId: (I == null ? void 0 : I.id) ?? "",
        promptMode: "tags",
        llmPresetId: ((P = O.llmPresets[0]) == null ? void 0 : P.id) ?? "",
        defaultStylePresetId: ((U = O.stylePresets[0]) == null ? void 0 : U.id) ?? "",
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
    function M(I) {
      var fe;
      const P = I.naiParams, U = {
        id: I.id,
        isNew: !1,
        name: I.name,
        backendType: I.backendType,
        connectionId: I.connectionId,
        promptMode: I.promptMode,
        llmPresetId: I.llmPresetId,
        defaultStylePresetId: I.defaultStylePresetId,
        defaultSize: I.defaultSize,
        defaultCustomWidth: String(I.defaultCustomWidth ?? 1024),
        defaultCustomHeight: String(I.defaultCustomHeight ?? 1024),
        naiModel: (P == null ? void 0 : P.model) ?? "nai-diffusion-5-full",
        naiSteps: String((P == null ? void 0 : P.steps) ?? 23),
        naiScale: String((P == null ? void 0 : P.scale) ?? 5),
        naiCfgRescale: String((P == null ? void 0 : P.cfgRescale) ?? 0),
        naiSampler: (P == null ? void 0 : P.sampler) ?? "k_euler_ancestral",
        naiNoiseSchedule: (P == null ? void 0 : P.noiseSchedule) ?? "karras",
        naiUseCharCaptions: (P == null ? void 0 : P.useCharCaptions) ?? !0,
        naiSeed: P == null ? void 0 : P.seed,
        naiVarietyBoost: P == null ? void 0 : P.varietyBoost,
        workflowJson: ((fe = I.comfyParams) == null ? void 0 : fe.workflowJson) ?? ""
      };
      R(U, U.naiModel), d.value = U;
    }
    function te() {
      const I = d.value;
      if (!I) return;
      if (I.backendType === "comfyui" && E.value) {
        t.error("工作流包含疑似密钥或敏感请求头，请移除后再保存");
        return;
      }
      if (I.backendType === "comfyui" && V.value.status === "error") {
        t.error(V.value.message || "工作流格式有误，请修正后再保存");
        return;
      }
      const P = (Q) => Math.max(64, Math.min(2048, Math.round(Number(Q) || 1024))), U = (Q, ie, pe, Ne, Re = !1) => {
        const Ke = Q.trim();
        if (!Ke) return ie;
        const dt = Number(Ke);
        if (!Number.isFinite(dt)) return ie;
        const jn = Math.max(pe, Math.min(Ne, dt));
        return Re ? Math.round(jn) : jn;
      }, fe = I.naiModel === "nai-diffusion-5-full-medium", K = I.naiModel.startsWith("nai-diffusion-5-"), g = {
        id: I.id,
        name: I.name.trim() || "未命名方案",
        backendType: I.backendType,
        connectionId: I.connectionId,
        promptMode: I.promptMode,
        llmPresetId: I.llmPresetId,
        defaultStylePresetId: I.defaultStylePresetId,
        defaultSize: I.defaultSize,
        ...I.defaultSize === "custom" ? {
          defaultCustomWidth: P(I.defaultCustomWidth),
          defaultCustomHeight: P(I.defaultCustomHeight)
        } : {},
        ...I.backendType === "nai" ? {
          naiParams: {
            model: I.naiModel,
            steps: fe ? 14 : U(I.naiSteps, 23, 1, 50, !0),
            scale: U(I.naiScale, 5, 0, 100),
            cfgRescale: fe ? 0 : U(I.naiCfgRescale, 0, 0, 1),
            sampler: fe ? "k_euler_ancestral" : I.naiSampler,
            noiseSchedule: K ? "karras" : I.naiNoiseSchedule,
            useCharCaptions: I.naiUseCharCaptions,
            ...I.naiVarietyBoost !== void 0 ? { varietyBoost: I.naiVarietyBoost } : {},
            ...I.naiSeed !== void 0 ? { seed: I.naiSeed } : {}
          }
        } : {
          comfyParams: {
            workflowJson: I.workflowJson
          }
        }
      }, k = O.profiles.findIndex((Q) => Q.id === g.id), A = k >= 0 ? JSON.parse(JSON.stringify(O.profiles[k])) : null;
      if (k >= 0 ? O.profiles.splice(k, 1, g) : O.profiles.push(g), O.activeProfileId || (O.activeProfileId = g.id), !Ie(t)) {
        if (A && k >= 0)
          O.profiles.splice(k, 1, A);
        else if (k === -1) {
          const Q = O.profiles.findIndex((ie) => ie.id === g.id);
          Q >= 0 && O.profiles.splice(Q, 1);
        }
        return;
      }
      t.success(`已保存模型方案「${g.name}」`), d.value = null;
    }
    function H(I) {
      O.activeProfileId = I.id, Ie(t) && t.success(`已将「${I.name}」设为当前默认方案`);
    }
    async function F(I) {
      var fe, K;
      if (!await n({
        title: "删除模型方案",
        message: `确定删除方案「${I.name}」吗？已有插图记录不会受影响。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const U = O.profiles.findIndex((g) => g.id === I.id);
      U >= 0 && O.profiles.splice(U, 1), O.activeProfileId === I.id && (O.activeProfileId = ((fe = O.profiles[0]) == null ? void 0 : fe.id) ?? ""), ((K = d.value) == null ? void 0 : K.id) === I.id && (d.value = null), Ie(t) && t.success(`已删除模型方案「${I.name}」`);
    }
    function ee() {
      var I;
      (I = f.value) == null || I.click();
    }
    async function oe(I) {
      var fe;
      const P = I.target, U = (fe = P.files) == null ? void 0 : fe[0];
      if (P.value = "", !(!U || !d.value))
        try {
          const K = await U.text();
          d.value.workflowJson = K, ri(K) ? t.warning("已导入工作流，但检测到疑似密钥字段，请清理后再保存") : t.success(`已导入工作流文件「${U.name}」`);
        } catch {
          t.error("读取工作流文件失败");
        }
    }
    return (I, P) => (C(), T("div", Gx, [
      l("header", qx, [
        P[20] || (P[20] = l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "模型方案 (Profile)"),
          l("p", { class: "ink-page-desc" }, " 日常切换的核心单元：绑定生图后端连接、提示词格式、LLM 预设、默认画风与固定画幅。 ")
        ], -1)),
        l("div", Yx, [
          h(p(ne), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-profile",
            onClick: D
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              P[19] || (P[19] = l("span", null, "新建方案", -1))
            ]),
            _: 1
          })
        ])
      ]),
      p(O).profiles.length === 0 && !d.value ? (C(), $e(p(Mn), {
        key: 0,
        icon: "layers",
        title: "尚未建立模型方案",
        description: "创建一个 NovelAI V5 或 ComfyUI 工作流方案，即可在楼层卡片中快速切换生成。"
      }, {
        default: G(() => [
          h(p(ne), {
            variant: "primary",
            size: "sm",
            onClick: D
          }, {
            default: G(() => [
              h(p(q), {
                name: "plus",
                size: 14
              }),
              P[21] || (P[21] = l("span", null, "新建第一个方案", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      })) : p(O).profiles.length > 0 ? (C(), T("div", Zx, [
        (C(!0), T(me, null, Le(p(O).profiles, (U) => {
          var fe, K;
          return C(), T("div", {
            key: U.id,
            class: de(["ink-list-row", { "ink-list-row--editing": ((fe = d.value) == null ? void 0 : fe.id) === U.id }]),
            "data-ink-profile-id": U.id
          }, [
            l("div", Qx, [
              l("div", ey, [
                l("span", ty, z(U.name), 1),
                p(O).activeProfileId === U.id ? (C(), T("span", ny, " 当前默认 ")) : B("", !0),
                l("span", iy, z(U.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1),
                U.backendType === "nai" && ((K = U.naiParams) == null ? void 0 : K.model) === "nai-diffusion-5-full-medium" ? (C(), T("span", ay, " 性能版锁定参数 ")) : B("", !0)
              ]),
              l("div", oy, [
                l("span", null, "连接：" + z(N(U.connectionId)), 1),
                U.backendType === "nai" && U.naiParams ? (C(), T("span", ry, z(U.naiParams.model), 1)) : B("", !0),
                l("span", null, "格式：" + z(U.promptMode), 1),
                l("span", null, "画幅：" + z($(U)), 1)
              ])
            ]),
            l("div", sy, [
              p(O).activeProfileId !== U.id ? (C(), $e(p(ne), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "set-default-profile",
                onClick: (g) => H(U)
              }, {
                default: G(() => [...P[22] || (P[22] = [
                  he(" 设为默认 ", -1)
                ])]),
                _: 1
              }, 8, ["onClick"])) : B("", !0),
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-profile",
                onClick: (g) => M(U)
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "edit",
                    size: 13
                  }),
                  P[23] || (P[23] = l("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              h(p(ne), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-profile",
                onClick: (g) => F(U)
              }, {
                default: G(() => [
                  h(p(q), {
                    name: "trash",
                    size: 13
                  }),
                  P[24] || (P[24] = l("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, Xx);
        }), 128))
      ])) : B("", !0),
      d.value ? (C(), T("div", ly, [
        l("div", dy, [
          l("h4", cy, z(d.value.isNew ? "新建模型方案" : "编辑模型方案"), 1),
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: P[0] || (P[0] = (U) => d.value = null)
          }, {
            default: G(() => [
              h(p(q), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        l("div", uy, [
          h(p(we), {
            modelValue: d.value.name,
            "onUpdate:modelValue": P[1] || (P[1] = (U) => d.value.name = U),
            label: "方案名称",
            placeholder: "例如：NAI V5 / ComfyUI Anima",
            "data-ink-input": "profile-name"
          }, null, 8, ["modelValue"]),
          l("div", fy, [
            P[25] || (P[25] = l("span", { class: "ink-field-label" }, "生图后端", -1)),
            l("div", py, [
              l("button", {
                type: "button",
                class: de(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.backendType === "nai" }]),
                "data-ink-backend-btn": "nai",
                onClick: P[2] || (P[2] = (U) => j("nai"))
              }, " NovelAI (V4.5/V5) ", 2),
              l("button", {
                type: "button",
                class: de(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.backendType === "comfyui" }]),
                "data-ink-backend-btn": "comfyui",
                onClick: P[3] || (P[3] = (U) => j("comfyui"))
              }, " ComfyUI 工作流 ", 2)
            ])
          ])
        ]),
        l("div", my, [
          h(p(kt), {
            "model-value": d.value.connectionId,
            options: y.value,
            label: "绑定生图连接",
            placeholder: "选择连接...",
            "empty-text": "请先在 API 连接库中添加对应后端连接",
            "onUpdate:modelValue": P[4] || (P[4] = (U) => {
              d.value && (d.value.connectionId = String(U));
            })
          }, null, 8, ["model-value", "options"]),
          h(p(kt), {
            "model-value": d.value.promptMode,
            options: s,
            label: "提示词与角色展开格式",
            "onUpdate:modelValue": P[5] || (P[5] = (U) => {
              d.value && (d.value.promptMode = U);
            })
          }, null, 8, ["model-value"])
        ]),
        l("div", gy, [
          h(p(kt), {
            "model-value": d.value.llmPresetId,
            options: b.value,
            label: "配套提示词 LLM 预设",
            placeholder: "选择 LLM 预设...",
            "onUpdate:modelValue": P[6] || (P[6] = (U) => {
              d.value && (d.value.llmPresetId = String(U));
            })
          }, null, 8, ["model-value", "options"]),
          h(p(kt), {
            "model-value": d.value.defaultStylePresetId,
            options: x.value,
            label: "默认画风 / 正负面预设",
            placeholder: "选择画风预设...",
            "onUpdate:modelValue": P[7] || (P[7] = (U) => {
              d.value && (d.value.defaultStylePresetId = String(U));
            })
          }, null, 8, ["model-value", "options"])
        ]),
        l("div", ky, [
          P[26] || (P[26] = l("div", { class: "ink-editor-subhead" }, [
            l("h5", { class: "ink-editor-subtitle" }, "固定画幅设置"),
            l("p", { class: "ink-editor-subdesc" }, " 画幅由用户固定选择，不交给 LLM 猜测；在每张草稿卡片生图前仍可单张临时切换。 ")
          ], -1)),
          l("div", hy, [
            (C(), T(me, null, Le(c, (U) => l("button", {
              key: U.value,
              type: "button",
              class: de(["ink-segmented-btn", { "ink-segmented-btn--active": d.value.defaultSize === U.value }]),
              "data-ink-size-btn": U.value,
              onClick: (fe) => d.value.defaultSize = U.value
            }, [
              l("span", null, z(U.label), 1),
              l("span", by, z(U.dimText), 1)
            ], 10, vy)), 64))
          ]),
          d.value.defaultSize === "custom" ? (C(), T("div", xy, [
            h(p(we), {
              modelValue: d.value.defaultCustomWidth,
              "onUpdate:modelValue": P[8] || (P[8] = (U) => d.value.defaultCustomWidth = U),
              type: "number",
              label: "自定义宽度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: d.value.defaultCustomHeight,
              "onUpdate:modelValue": P[9] || (P[9] = (U) => d.value.defaultCustomHeight = U),
              type: "number",
              label: "自定义高度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"])
          ])) : B("", !0)
        ]),
        d.value.backendType === "nai" ? (C(), T("div", yy, [
          l("div", wy, [
            l("h5", Sy, [
              P[27] || (P[27] = l("span", null, "NovelAI 采样与分栏参数", -1)),
              _.value ? (C(), T("span", _y, " 性能版锁定参数 ")) : B("", !0)
            ]),
            P[28] || (P[28] = l("p", { class: "ink-editor-subdesc" }, " 仅支持 NovelAI V4.5 / V5 系列（5 个官方模型，不包含已淘汰的 V3 / V4）。 ", -1))
          ]),
          h(p(kt), {
            "model-value": d.value.naiModel,
            options: p(a),
            label: "NovelAI 模型",
            "data-ink-select": "nai-model",
            "onUpdate:modelValue": P[10] || (P[10] = (U) => {
              d.value && R(d.value, U);
            })
          }, null, 8, ["model-value", "options"]),
          _.value ? (C(), T("div", Cy, [
            h(p(q), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            P[29] || (P[29] = l("div", { class: "ink-callout-body" }, [
              l("span", { class: "ink-callout-title" }, "性能版锁定参数（NAI V5 Full Medium）"),
              l("span", null, " 该蒸馏模型已自动锁定 steps = 14、sampler = k_euler_ancestral、cfgRescale = 0、noiseSchedule = karras；生图时将强制使用官方重度负面词（Heavy UC）并清空单角色负面词。 ")
            ], -1))
          ])) : B("", !0),
          l("div", Iy, [
            h(p(we), {
              modelValue: d.value.naiSteps,
              "onUpdate:modelValue": P[11] || (P[11] = (U) => d.value.naiSteps = U),
              type: "number",
              label: "采样步数 (Steps)",
              min: 1,
              max: 50,
              disabled: _.value,
              hint: _.value ? "性能版锁定 14 步" : "建议 23 ~ 28",
              "data-ink-input": "nai-steps"
            }, null, 8, ["modelValue", "disabled", "hint"]),
            h(p(we), {
              modelValue: d.value.naiScale,
              "onUpdate:modelValue": P[12] || (P[12] = (U) => d.value.naiScale = U),
              type: "number",
              label: "提示词引导 (Scale)",
              min: 0,
              max: 100,
              step: "0.5",
              hint: "推荐 4.5 ~ 6",
              "data-ink-input": "nai-scale"
            }, null, 8, ["modelValue"]),
            h(p(we), {
              modelValue: d.value.naiCfgRescale,
              "onUpdate:modelValue": P[13] || (P[13] = (U) => d.value.naiCfgRescale = U),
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
          l("div", $y, [
            h(p(kt), {
              "model-value": d.value.naiSampler,
              options: o,
              label: "采样器 (Sampler)",
              disabled: _.value,
              hint: _.value ? "性能版锁定 k_euler_ancestral" : void 0,
              "data-ink-select": "nai-sampler",
              "onUpdate:modelValue": P[14] || (P[14] = (U) => {
                d.value && (d.value.naiSampler = U);
              })
            }, null, 8, ["model-value", "disabled", "hint"]),
            h(p(kt), {
              "model-value": d.value.naiNoiseSchedule,
              options: r,
              label: "噪声调度 (Noise Schedule)",
              disabled: m.value,
              hint: m.value ? "V5 模型固定使用 karras 防止 400 报错" : "V4.5 可选",
              "data-ink-select": "nai-schedule",
              "onUpdate:modelValue": P[15] || (P[15] = (U) => {
                d.value && (d.value.naiNoiseSchedule = U);
              })
            }, null, 8, ["model-value", "disabled", "hint"])
          ]),
          h(p(gi), {
            modelValue: d.value.naiUseCharCaptions,
            "onUpdate:modelValue": P[16] || (P[16] = (U) => d.value.naiUseCharCaptions = U),
            label: "启用多角色分栏 (char_captions)",
            description: "开启后将每个角色独立写入 v4_prompt.char_captions（自动构图；V4.5 上限 6 角色，V5 上限 22 角色）。"
          }, null, 8, ["modelValue"])
        ])) : (C(), T("div", Py, [
          l("div", Ty, [
            P[31] || (P[31] = l("div", { class: "ink-editor-subhead" }, [
              l("h5", { class: "ink-editor-subtitle" }, "ComfyUI API 工作流 JSON"),
              l("p", { class: "ink-editor-subdesc" }, " 在 ComfyUI 开启 Dev Mode 后选择「Export (API)」导出 JSON，并将对应节点输入替换为下方占位符。 ")
            ], -1)),
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "import-workflow-json",
              onClick: ee
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 14
                }),
                P[30] || (P[30] = l("span", null, "导入 .json 文件", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "workflowFileInput",
              ref: f,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: oe
            }, null, 544)
          ]),
          l("div", Ay, [
            (C(!0), T(me, null, Le(L.value, (U) => (C(), T("span", {
              key: U.token,
              class: de(["ink-placeholder-chip", {
                "ink-placeholder-chip--found": U.found,
                "ink-placeholder-chip--required-missing": U.requiredMissing
              }]),
              "data-ink-placeholder": U.token,
              "data-found": U.found ? "true" : "false"
            }, [
              h(p(q), {
                name: U.found ? "check" : "info",
                size: 11
              }, null, 8, ["name"]),
              l("span", null, z(U.token), 1),
              l("span", null, "· " + z(U.desc), 1)
            ], 10, Ey))), 128))
          ]),
          E.value ? (C(), T("div", My, [
            h(p(q), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            P[32] || (P[32] = l("div", { class: "ink-callout-body" }, [
              l("span", { class: "ink-callout-title" }, "检测到疑似敏感凭据 / 密钥"),
              l("span", null, " 工作流 JSON 中包含疑似 api_key、Authorization、token、password 或带凭据 URL。请勿把密钥粘贴进工作流，应改在「API 连接」本机密钥栏单独填写。 ")
            ], -1))
          ])) : B("", !0),
          h(p(Ze), {
            modelValue: d.value.workflowJson,
            "onUpdate:modelValue": P[17] || (P[17] = (U) => d.value.workflowJson = U),
            label: "API 格式工作流内容",
            placeholder: '{"3": {"class_type": "KSampler", "inputs": {"seed": "%seed%"}}}',
            monospace: "",
            rows: 10,
            error: V.value.status === "error" ? V.value.message : void 0,
            hint: V.value.status !== "error" ? V.value.message : void 0,
            "data-ink-input": "comfy-workflow"
          }, null, 8, ["modelValue", "error", "hint"])
        ])),
        l("div", Ny, [
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            onClick: P[18] || (P[18] = (U) => d.value = null)
          }, {
            default: G(() => [...P[33] || (P[33] = [
              he("取消", -1)
            ])]),
            _: 1
          }),
          h(p(ne), {
            variant: "primary",
            size: "sm",
            disabled: d.value.backendType === "comfyui" && (E.value || V.value.status === "error"),
            "data-ink-action": "save-profile",
            onClick: te
          }, {
            default: G(() => [...P[34] || (P[34] = [
              he(" 保存方案 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"])
        ])
      ])) : B("", !0)
    ]));
  }
}), Ly = {
  class: "ink-page",
  "data-ink-page": "settings"
}, zy = { class: "ink-section ink-section--flush" }, Ry = { class: "ink-editor-grid ink-editor-grid--2" }, Dy = { class: "ink-section" }, Vy = { class: "ink-setting-row" }, Uy = { class: "ink-setting-row" }, jy = { class: "ink-range-wrap" }, Hy = ["value"], Fy = { class: "ink-range-value" }, By = { class: "ink-setting-row" }, Jy = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "本聊天自动选句覆盖"
}, Ky = ["data-ink-auto-select-override", "onClick"], Wy = { class: "ink-setting-row" }, Gy = { class: "ink-setting-row" }, qy = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "本聊天自动生图覆盖"
}, Yy = ["data-ink-auto-generate-override", "onClick"], Zy = { class: "ink-section" }, Xy = { class: "ink-setting-row" }, Qy = { class: "ink-range-wrap" }, e0 = ["value"], t0 = { class: "ink-range-value" }, n0 = { class: "ink-section" }, i0 = { class: "ink-setting-row" }, a0 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "界面主题"
}, o0 = ["data-ink-theme-btn", "onClick"], r0 = { class: "ink-setting-row" }, s0 = { class: "ink-section" }, l0 = { class: "ink-callout ink-callout--info" }, d0 = { class: "ink-page-actions" }, c0 = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-settings-panel": ""
}, u0 = { class: "ink-editor-head" }, f0 = { class: "ink-editor-foot" }, p0 = /* @__PURE__ */ Ve({
  __name: "SettingsPage",
  setup(e) {
    const t = Dn(), n = /* @__PURE__ */ ke(!1), i = /* @__PURE__ */ ke(""), a = /* @__PURE__ */ ke(null), o = le(
      () => O.llmConnections.map((D) => ({
        value: D.id,
        label: D.name,
        subtitle: D.mode === "st_main" ? "跟随酒馆主 API" : D.model || D.baseUrl
      }))
    ), r = le(
      () => O.profiles.map((D) => ({
        value: D.id,
        label: D.name,
        subtitle: D.backendType === "nai" ? "NovelAI" : "ComfyUI"
      }))
    ), s = [
      { value: "inherit", label: "跟随全局" },
      { value: "on", label: "强制开启" },
      { value: "off", label: "强制关闭" }
    ], c = [
      { value: "auto", label: "跟随酒馆" },
      { value: "dark", label: "暗墨主题" },
      { value: "light", label: "暖纸主题" }
    ];
    function u(D) {
      return D === !0 ? "on" : D === !1 ? "off" : "inherit";
    }
    function d(D) {
      O.activeLlmConnectionId = String(D), Ie(t);
    }
    function f(D) {
      O.activeProfileId = String(D), Ie(t);
    }
    function m(D) {
      O.autoSelectOnAssistantMessage = D, Ie(t);
    }
    function _(D) {
      const M = Math.max(1, Math.min(5, Number(D.target.value) || 2));
      O.autoSelectMaxSentences = M, Ie(t);
    }
    async function y(D) {
      D === "inherit" ? delete Ee.autoSelectOverride : Ee.autoSelectOverride = D === "on", await La(t);
    }
    function b(D) {
      O.autoGenerateAfterPrompt = D, Ie(t);
    }
    async function x(D) {
      D === "inherit" ? delete Ee.autoGenerateOverride : Ee.autoGenerateOverride = D === "on", await La(t);
    }
    function E(D) {
      const M = Math.max(0, Math.min(5, Number(D.target.value) || 0));
      O.contextPreviousMessages = M, Ie(t);
    }
    function L(D) {
      O.theme = D, Ma(D), Ie(t);
    }
    function V(D) {
      O.showFloatingBall = D, Ie(t);
    }
    async function N() {
      try {
        const D = vs();
        qo("inkframe-settings.json", D) ? t.success("已导出配置 JSON（不含本机密钥）") : await ea(D) ? t.success("已复制配置 JSON（不含本机密钥）") : t.error("导出配置失败");
      } catch (D) {
        t.error(`导出失败：${D instanceof Error ? D.message : String(D)}`);
      }
    }
    async function $() {
      try {
        const D = vs();
        await ea(D) ? t.success("已复制配置 JSON（不含本机密钥）") : t.error("剪贴板不可用，复制失败");
      } catch (D) {
        t.error(`导出失败：${D instanceof Error ? D.message : String(D)}`);
      }
    }
    function R(D) {
      const M = D.trim();
      if (!M) {
        t.warning("请先粘贴或选择配置 JSON");
        return;
      }
      try {
        const H = xt() ?? { extensionSettings: {} };
        Cp(M, H), Ma(O.theme), t.success("配置导入成功（本机密钥不受影响）"), i.value = "", n.value = !1;
      } catch (te) {
        t.error(`导入配置失败：${te instanceof Error ? te.message : String(te)}`);
      }
    }
    async function j(D) {
      var H;
      const M = D.target, te = (H = M.files) == null ? void 0 : H[0];
      if (M.value = "", !!te)
        try {
          R(await te.text());
        } catch {
          t.error("读取配置文件失败");
        }
    }
    return (D, M) => (C(), T("div", Ly, [
      M[22] || (M[22] = l("header", { class: "ink-page-header" }, [
        l("div", { class: "ink-page-heading" }, [
          l("h2", { class: "ink-page-title" }, "通用设置"),
          l("p", { class: "ink-page-desc" }, " 管理默认通道与方案、两阶段自动化开关（含本聊天覆盖）、上下文楼数、主题外观与配置迁移。 ")
        ])
      ], -1)),
      l("section", zy, [
        M[5] || (M[5] = l("div", { class: "ink-section-heading" }, [
          l("h3", { class: "ink-section-title" }, "当前默认配置"),
          l("p", { class: "ink-section-desc" }, "快捷切换全局默认的提示词 LLM 渠道与生图模型方案。")
        ], -1)),
        l("div", Ry, [
          h(p(kt), {
            "model-value": p(O).activeLlmConnectionId,
            options: o.value,
            label: "默认提示词 LLM 渠道",
            placeholder: "选择默认 LLM...",
            "data-ink-select": "default-llm",
            "onUpdate:modelValue": d
          }, null, 8, ["model-value", "options"]),
          h(p(kt), {
            "model-value": p(O).activeProfileId,
            options: r.value,
            label: "默认模型方案 (Profile)",
            placeholder: "选择默认方案...",
            "data-ink-select": "default-profile",
            "onUpdate:modelValue": f
          }, null, 8, ["model-value", "options"])
        ])
      ]),
      l("section", Dy, [
        M[9] || (M[9] = l("div", { class: "ink-section-heading" }, [
          l("h3", { class: "ink-section-title" }, "自动化流程与本聊天覆盖"),
          l("p", { class: "ink-section-desc" }, " 两项开关彼此独立且默认关闭：不开启自动生图时，写词完成将停留在墨签草稿态等待确认，避免意外扣费。 ")
        ], -1)),
        l("div", Vy, [
          h(p(gi), {
            "model-value": p(O).autoSelectOnAssistantMessage,
            label: "回复后自动选句写词（全局）",
            description: "新助手回复稳定落盘后，由独立提示词 LLM 通读本楼挑出原句并生成草稿（不打扰主模型）。",
            "data-ink-switch": "auto-select-global",
            "onUpdate:modelValue": m
          }, null, 8, ["model-value"])
        ]),
        l("div", Uy, [
          M[6] || (M[6] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "单楼自动选句上限"),
            l("span", { class: "ink-setting-desc" }, "限制自动模式每次最多挑选的原句数量（1 ~ 5 句）。")
          ], -1)),
          l("div", jy, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "1",
              max: "5",
              step: "1",
              value: p(O).autoSelectMaxSentences,
              "aria-label": "单楼自动选句上限",
              "data-ink-range": "auto-select-max",
              onInput: _
            }, null, 40, Hy),
            l("span", Fy, z(p(O).autoSelectMaxSentences) + " 句", 1)
          ])
        ]),
        l("div", By, [
          M[7] || (M[7] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "本聊天覆盖 · 自动选句写词"),
            l("span", { class: "ink-setting-desc" }, "仅影响当前聊天，优先级高于全局设置。")
          ], -1)),
          l("div", Jy, [
            (C(), T(me, null, Le(s, (te) => l("button", {
              key: te.value,
              type: "button",
              class: de(["ink-segmented-btn", {
                "ink-segmented-btn--active": u(p(Ee).autoSelectOverride) === te.value
              }]),
              "data-ink-auto-select-override": te.value,
              onClick: (H) => y(te.value)
            }, z(te.label), 11, Ky)), 64))
          ])
        ]),
        l("div", Wy, [
          h(p(gi), {
            "model-value": p(O).autoGenerateAfterPrompt,
            label: "写词后自动紧接着生图（全局）",
            description: "同时作用于手动确认和自动选句产出的新草稿；关闭时需手动点击卡片「生成插图」。",
            "data-ink-switch": "auto-generate-global",
            "onUpdate:modelValue": b
          }, null, 8, ["model-value"])
        ]),
        l("div", Gy, [
          M[8] || (M[8] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "本聊天覆盖 · 写词后自动生图"),
            l("span", { class: "ink-setting-desc" }, "仅影响当前聊天，优先级高于全局设置。")
          ], -1)),
          l("div", qy, [
            (C(), T(me, null, Le(s, (te) => l("button", {
              key: te.value,
              type: "button",
              class: de(["ink-segmented-btn", {
                "ink-segmented-btn--active": u(p(Ee).autoGenerateOverride) === te.value
              }]),
              "data-ink-auto-generate-override": te.value,
              onClick: (H) => x(te.value)
            }, z(te.label), 11, Yy)), 64))
          ])
        ])
      ]),
      l("section", Zy, [
        l("div", Xy, [
          M[10] || (M[10] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "前文上下文楼数"),
            l("span", { class: "ink-setting-desc" }, " 默认 1 楼，接住上一楼交代的地点、天气或换装语境；调为 0 时仅看本楼正文以节省 Token。 ")
          ], -1)),
          l("div", Qy, [
            l("input", {
              type: "range",
              class: "ink-range",
              min: "0",
              max: "5",
              step: "1",
              value: p(O).contextPreviousMessages,
              "aria-label": "前文上下文楼数",
              "data-ink-range": "context-messages",
              onInput: E
            }, null, 40, e0),
            l("span", t0, z(p(O).contextPreviousMessages) + " 楼", 1)
          ])
        ])
      ]),
      l("section", n0, [
        M[12] || (M[12] = l("div", { class: "ink-section-heading" }, [
          l("h3", { class: "ink-section-title" }, "外观与入口")
        ], -1)),
        l("div", i0, [
          M[11] || (M[11] = l("div", { class: "ink-setting-info" }, [
            l("span", { class: "ink-setting-label" }, "界面主题"),
            l("span", { class: "ink-setting-desc" }, "默认自动贴合酒馆明暗背景，也可手动锁定暗墨或暖纸主题。")
          ], -1)),
          l("div", a0, [
            (C(), T(me, null, Le(c, (te) => l("button", {
              key: te.value,
              type: "button",
              class: de(["ink-segmented-btn", { "ink-segmented-btn--active": p(O).theme === te.value }]),
              "data-ink-theme-btn": te.value,
              onClick: (H) => L(te.value)
            }, z(te.label), 11, o0)), 64))
          ])
        ]),
        l("div", r0, [
          h(p(gi), {
            "model-value": p(O).showFloatingBall,
            label: "显示屏幕悬浮球快捷入口",
            description: "默认关闭以保持阅读视野纯净；顶部导航栏与扩展菜单始终保留入口。",
            "data-ink-switch": "floating-ball",
            "onUpdate:modelValue": V
          }, null, 8, ["model-value"])
        ])
      ]),
      l("section", s0, [
        M[21] || (M[21] = l("div", { class: "ink-section-heading" }, [
          l("h3", { class: "ink-section-title" }, "配置导出与导入"),
          l("p", { class: "ink-section-desc" }, " 用于备份或跨设备迁移方案、预设与全局角色卡；导出的 JSON 严格不包含任何本机 API 密钥。 ")
        ], -1)),
        l("div", l0, [
          h(p(q), {
            name: "info",
            size: 15,
            class: "ink-callout-icon"
          }),
          M[13] || (M[13] = l("div", { class: "ink-callout-body" }, [
            l("span", null, [
              he(" 导出文件仅包含连接地址、模型方案、提示词/画风预设与全局角色库，"),
              l("strong", null, "不含本机浏览器密钥"),
              he("。导入含密钥字段的文件会被自动拦截。 ")
            ])
          ], -1))
        ]),
        l("div", d0, [
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "export-settings",
            onClick: N
          }, {
            default: G(() => [
              h(p(q), {
                name: "download",
                size: 14
              }),
              M[14] || (M[14] = l("span", null, "导出配置 JSON", -1))
            ]),
            _: 1
          }),
          h(p(ne), {
            variant: "ghost",
            size: "sm",
            "data-ink-action": "copy-settings-json",
            onClick: $
          }, {
            default: G(() => [
              h(p(q), {
                name: "copy",
                size: 14
              }),
              M[15] || (M[15] = l("span", null, "复制配置 JSON", -1))
            ]),
            _: 1
          }),
          h(p(ne), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "toggle-import-settings",
            onClick: M[0] || (M[0] = (te) => n.value = !n.value)
          }, {
            default: G(() => [
              h(p(q), {
                name: "upload",
                size: 14
              }),
              M[16] || (M[16] = l("span", null, "导入配置 JSON", -1))
            ]),
            _: 1
          })
        ]),
        n.value ? (C(), T("div", c0, [
          l("div", u0, [
            M[18] || (M[18] = l("h4", { class: "ink-editor-title" }, "导入 Inkframe 配置 JSON", -1)),
            h(p(ne), {
              variant: "secondary",
              size: "sm",
              onClick: M[1] || (M[1] = (te) => {
                var H;
                return (H = a.value) == null ? void 0 : H.click();
              })
            }, {
              default: G(() => [
                h(p(q), {
                  name: "upload",
                  size: 13
                }),
                M[17] || (M[17] = l("span", null, "选择 .json 文件", -1))
              ]),
              _: 1
            }),
            l("input", {
              ref_key: "importFileInput",
              ref: a,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: j
            }, null, 544)
          ]),
          h(p(Ze), {
            modelValue: i.value,
            "onUpdate:modelValue": M[2] || (M[2] = (te) => i.value = te),
            label: "粘贴配置 JSON 内容",
            monospace: "",
            rows: 6,
            placeholder: '{"version": 1, ...}',
            "data-ink-input": "import-settings-json"
          }, null, 8, ["modelValue"]),
          l("div", f0, [
            h(p(ne), {
              variant: "ghost",
              size: "sm",
              onClick: M[3] || (M[3] = (te) => n.value = !1)
            }, {
              default: G(() => [...M[19] || (M[19] = [
                he("取消", -1)
              ])]),
              _: 1
            }),
            h(p(ne), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "confirm-import-settings",
              onClick: M[4] || (M[4] = (te) => R(i.value))
            }, {
              default: G(() => [...M[20] || (M[20] = [
                he(" 确认导入并覆盖当前配置 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : B("", !0)
      ])
    ]));
  }
}), m0 = {
  class: "ink-app-root",
  "data-ink-app-root": ""
}, g0 = { class: "ink-app-settings-modal" }, k0 = { class: "ink-settings-brand" }, h0 = {
  class: "ink-settings-brand-mark",
  "aria-hidden": "true"
}, v0 = { class: "ink-settings-shell" }, b0 = {
  class: "ink-settings-nav",
  "aria-label": "设置中心导航"
}, x0 = { class: "ink-settings-nav-summary" }, y0 = { class: "ink-settings-nav-meta" }, w0 = ["title"], S0 = { class: "ink-settings-nav-meta" }, _0 = ["title"], C0 = {
  class: "ink-settings-content",
  "data-ink-settings-content": ""
}, I0 = {
  key: 0,
  class: "ink-app-ann-bar-dock",
  "data-ink-app-annotation-dock": ""
}, $0 = /* @__PURE__ */ Ve({
  __name: "App",
  props: {
    annotationSession: {}
  },
  emits: ["annotationRemove", "annotationClear", "annotationConfirm", "annotationCancel", "annotationClearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = t, i = /* @__PURE__ */ ke(!1);
    let a = null;
    function o() {
      typeof window > "u" || typeof window.matchMedia != "function" || (i.value = window.matchMedia("(max-width: 768px)").matches);
    }
    vl(() => {
      var x;
      typeof window < "u" && typeof window.matchMedia == "function" && (a = window.matchMedia("(max-width: 768px)"), i.value = a.matches, (x = a.addEventListener) == null || x.call(a, "change", o));
    }), Si(() => {
      var x;
      (x = a == null ? void 0 : a.removeEventListener) == null || x.call(a, "change", o);
    });
    const r = le(
      () => nv.map((x) => ({
        id: x.id,
        label: x.label,
        icon: x.icon,
        badge: x.id === "debug" && et.length > 0 ? et.length : void 0
      }))
    ), s = le(
      () => {
        var x;
        return ((x = O.profiles.find((E) => E.id === O.activeProfileId)) == null ? void 0 : x.name) ?? "未选择";
      }
    ), c = le(
      () => {
        var x;
        return ((x = O.llmConnections.find((E) => E.id === O.activeLlmConnectionId)) == null ? void 0 : x.name) ?? "未配置";
      }
    );
    function u(x) {
      x || Pr();
    }
    function d(x) {
      Mt.activeTab = x;
    }
    function f(x) {
      n("annotationRemove", x);
    }
    function m() {
      n("annotationClear");
    }
    function _() {
      n("annotationConfirm");
    }
    function y() {
      n("annotationCancel");
    }
    function b() {
      n("annotationClearRangeAnchor");
    }
    return (x, E) => (C(), T("div", m0, [
      l("div", g0, [
        h(p(Wm), {
          open: p(Mt).open,
          title: "Inkframe 设置中心",
          width: "xl",
          "onUpdate:open": u
        }, {
          header: G(() => [
            l("div", k0, [
              l("span", h0, [
                h(p(q), {
                  name: "highlighter",
                  size: 17
                })
              ]),
              E[0] || (E[0] = l("div", { class: "ink-settings-brand-text" }, [
                l("h2", { class: "ink-settings-brand-title" }, "Inkframe"),
                l("p", { class: "ink-settings-brand-sub" }, "精装阅读流插画工作台 · 配置与排错中心")
              ], -1))
            ])
          ]),
          default: G(() => [
            l("div", v0, [
              l("nav", b0, [
                h(p(Cd), {
                  "model-value": p(Mt).activeTab,
                  tabs: r.value,
                  orientation: i.value ? "horizontal" : "vertical",
                  "onUpdate:modelValue": d
                }, null, 8, ["model-value", "tabs", "orientation"]),
                l("div", x0, [
                  l("div", y0, [
                    E[1] || (E[1] = l("span", { class: "ink-settings-nav-meta-label" }, "当前方案", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: s.value
                    }, z(s.value), 9, w0)
                  ]),
                  l("div", S0, [
                    E[2] || (E[2] = l("span", { class: "ink-settings-nav-meta-label" }, "提示词 LLM", -1)),
                    l("span", {
                      class: "ink-settings-nav-meta-value",
                      title: c.value
                    }, z(c.value), 9, _0)
                  ])
                ])
              ]),
              l("main", C0, [
                p(Mt).activeTab === "connections" ? (C(), $e(a1, { key: 0 })) : p(Mt).activeTab === "profiles" ? (C(), $e(Oy, { key: 1 })) : p(Mt).activeTab === "presets" ? (C(), $e(Wx, { key: 2 })) : p(Mt).activeTab === "characters" ? (C(), $e(Ov, { key: 3 })) : p(Mt).activeTab === "debug" ? (C(), $e(Q1, { key: 4 })) : (C(), $e(p0, { key: 5 }))
              ])
            ])
          ]),
          _: 1
        }, 8, ["open"])
      ]),
      e.annotationSession && e.annotationSession.active ? (C(), T("div", I0, [
        h(Sh, {
          session: e.annotationSession,
          onRemove: f,
          onClear: m,
          onConfirm: _,
          onCancel: y,
          onClearRangeAnchor: b
        }, null, 8, ["session"])
      ])) : B("", !0),
      h(ev),
      h(p(Qm)),
      h(p(lg))
    ]));
  }
});
let fi, st;
const pa = Dn(), To = (e) => e instanceof Error ? e.message : String(e);
function Ao(e) {
  const t = e && typeof e == "object" ? e.messageId : e;
  return typeof t == "number" && Number.isSafeInteger(t) && t >= 0 ? t : void 0;
}
function Eo(e, t, n) {
  const i = document.createElement("button");
  return i.id = e, i.type = "button", i.className = "ink-floor-btn", i.title = t, i.setAttribute("aria-label", t), i.setAttribute("aria-haspopup", "dialog"), i.style.cssText = "flex-shrink:0;touch-action:manipulation;align-self:center", i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>', i.onclick = n, i;
}
function P0(e = {}) {
  if (fi) return;
  st == null || st();
  let t = e.context ?? It();
  const n = [];
  fi = n;
  try {
    let i = function(L) {
      var N, $, R;
      const V = /* @__PURE__ */ new Map();
      for (const j of document.querySelectorAll("#chat .mes[mesid]")) {
        const D = j.getAttribute("mesid");
        if (!/^\d+$/.test(D)) continue;
        const M = Number(D);
        (N = t.chat) != null && N[M] ? V.set(M, j) : ($ = j.querySelector(".ink-floor-actions")) == null || $.remove();
      }
      for (const [j, D] of c)
        V.get(j) !== D && (s.disposeMessage(j), (R = D.querySelector(".ink-floor-actions")) == null || R.remove(), c.delete(j));
      for (const [j, D] of V)
        L !== void 0 && L !== j || (s.hydrateMessage(D, Yt(t), j, t.chat[j]), c.set(j, D));
    }, a = function(L) {
      const V = Ao(L);
      (V === void 0 || De.messageId === V) && un(), i(V);
    }, o = function(L) {
      const V = Yt(t);
      for (const N of [...Ge.values()])
        N.target.chatId === V && (L === void 0 || N.target.messageId === L) && si(N.target);
    }, r = function(L) {
      const V = Ao(L);
      o(V), a(L);
    };
    if (yp(t), Cr(), n.push(() => Np()), Ma(O.theme), n.push(Vp(), On(() => O.theme, (L) => Ma(L))), e.autoMount !== !1) {
      const L = yd({ id: "inkframe-app-host", extraCss: [tv] });
      document.body.append(L.host);
      const V = Gl($0, {
        annotationSession: De,
        onAnnotationRemove: np,
        onAnnotationClear: ip,
        onAnnotationConfirm: () => void op().catch((j) => pa.error(To(j))),
        onAnnotationCancel: un,
        onAnnotationClearRangeAnchor: () => {
          De.rangeAnchorToken = null;
        }
      });
      n.push(() => {
        V.unmount(), L.dispose(), L.host.remove();
      }), V.mount(L.mountTarget);
      const N = document.querySelector("#top-settings-holder") ?? document.querySelector("#top-bar");
      if (N && !document.getElementById("inkframe-nav-btn")) {
        const j = Eo("inkframe-nav-btn", "Inkframe 设置", () => Ns());
        N.append(j), n.push(() => {
          j.onclick = null, j.remove();
        });
      }
      const $ = document.querySelector("#extensionsMenu");
      if ($ && !document.getElementById("inkframe-ext-menu-item")) {
        const j = Eo("inkframe-ext-menu-item", "Inkframe", () => jd());
        j.append(document.createTextNode("Inkframe")), j.style.cssText += ";width:100%;justify-content:flex-start;gap:8px;padding:0 12px", $.append(j), n.push(() => {
          j.onclick = null, j.remove();
        });
      }
      let R;
      n.push(On(() => O.showFloatingBall, (j) => {
        if (!j) {
          R == null || R.remove(), R = void 0;
          return;
        }
        R || (R = Eo("inkframe-floating-ball", "Inkframe 设置", () => Ns()), R.style.cssText += ";position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;border-radius:50%;background:var(--SmartThemeBlurTintColor,#1e2028);color:var(--SmartThemeBodyColor,#ece8e1)", document.body.append(R));
      }, { immediate: !0 })), n.push(() => {
        R && (R.onclick = null, R.remove());
      });
    }
    const s = Dk(oh({
      onOpenLightbox: Nk,
      onSelectExisting: (L, V) => {
        s.scrollToAnnotation(V);
      },
      onNotice: (L) => {
        pa.info(L);
      }
    })), c = /* @__PURE__ */ new Map();
    n.push(() => {
      var L;
      s.disposeAll();
      for (const V of c.values()) (L = V.querySelector(".ink-floor-actions")) == null || L.remove();
      c.clear();
    }), n.push(Xk(i)), n.push(rh(() => i()));
    const u = ch();
    let d = !1, f = !1, m, _;
    const y = (L) => `${Qt(L)}:${ka(L.mes)}`, b = () => {
      u.reset(), d = !1, f = !1, _ = void 0, m = void 0;
    }, x = () => {
      var V, N;
      const L = (xt() ?? t).streamingProcessor;
      return !!(L && (L.isStopped || (N = (V = L.abortController) == null ? void 0 : V.signal) != null && N.aborted));
    }, E = () => {
      var R, j;
      if (!d || !f || !_) return;
      if (x()) {
        b();
        return;
      }
      const L = _, V = (R = t.chat) == null ? void 0 : R[L.id];
      if (!V || V !== L.message || Yt(t) !== L.chatId || Qt(V) !== L.swipeId || V.mes !== L.text) return;
      d = !1, _ = void 0;
      const N = JSON.stringify([L.chatId, L.id, L.swipeId, ka(L.text)]);
      u.complete(N, {
        isUser: V.is_user,
        isSystem: V.is_system,
        alreadyPlanned: ((j = en(V)) == null ? void 0 : j.autoPlannedHash) === ka(V.mes)
      }) && (Ee.autoSelectOverride ?? O.autoSelectOnAssistantMessage) && Dd(L.id, { source: "auto" }).catch((D) => pa.error(To(D)));
    };
    n.push(dh({
      CHAT_CHANGED: () => {
        un(), Fo(), t = xt() ?? t, hd(t), b(), s.disposeAll(), i();
      },
      MESSAGE_SWIPED: r,
      MESSAGE_UPDATED: r,
      MESSAGE_EDITED: r,
      MESSAGE_RENDERED: a,
      CHARACTER_MESSAGE_RENDERED: a,
      USER_MESSAGE_RENDERED: a,
      MESSAGE_DELETED: () => {
        un(), Fo(Yt(t)), i();
      },
      MESSAGE_SWIPE_DELETED: (L) => {
        const V = lh(L);
        V && (De.messageId === V.messageId && un(), ah(V).catch((N) => pa.error(To(N))));
      },
      GENERATION_STARTED: (L, V, N) => {
        var M;
        const $ = typeof L == "string" ? L : void 0, R = $ === "quiet" || !!(V != null && V.quiet);
        if (!!N || R || $ === "dry-run" || $ === "impersonate") {
          d || u.start({ type: $, dryRun: !!N, quiet: R });
          return;
        }
        u.start({ type: $, dryRun: !1, quiet: !1 }), d = !0, f = !1, _ = void 0;
        const D = (M = t.chat) == null ? void 0 : M.at(-1);
        m = D ? { message: D, version: y(D) } : void 0;
      },
      GENERATION_STOPPED: () => {
        u.stop(), d = !1, _ = void 0;
      },
      MESSAGE_RECEIVED: (L, V) => {
        var R, j;
        if (x()) {
          b();
          return;
        }
        const N = Ao(L), $ = N === void 0 || (R = t.chat) == null ? void 0 : R[N];
        !d || N === void 0 || N !== (((j = t.chat) == null ? void 0 : j.length) ?? 0) - 1 || !$ || $.is_user || $.is_system || !$.mes.trim() || V === "first_message" || (m == null ? void 0 : m.message) === $ && m.version === y($) || (_ = { id: N, message: $, chatId: Yt(t), swipeId: Qt($), text: $.mes }, f && queueMicrotask(E));
      },
      // stopGeneration() hides the Stop button (ENDED) before emitting STOPPED.
      // Let that synchronous cancellation win before dispatching a paid request.
      GENERATION_ENDED: () => {
        d && (f = !0, _ && queueMicrotask(E));
      }
    }, t)), n.push(b), i();
  } catch (i) {
    throw T0(), i;
  }
}
function T0() {
  st == null || st(), un(), Fo();
  for (const e of (fi == null ? void 0 : fi.splice(0).reverse()) ?? []) e();
  fi = void 0, Pr(), Vm(), _d();
}
function A0() {
  if (!xt() && !document.querySelector("#chat")) return;
  let t, n, i = 0;
  st = () => {
    clearTimeout(t), n == null || n(), document.removeEventListener("DOMContentLoaded", a), st = void 0;
  };
  function a() {
    const o = xt();
    if (o != null && o.eventSource && document.querySelector("#chat") && document.body) {
      st == null || st(), P0({ context: o });
      return;
    }
    !n && (o != null && o.eventSource) && (n = Ud("APP_READY", a, o)), clearTimeout(t), ++i < 120 ? t = setTimeout(a, 250) : st == null || st();
  }
  document.addEventListener("DOMContentLoaded", a, { once: !0 }), a();
}
typeof window < "u" && typeof document < "u" && A0();
export {
  T0 as disposeInkframe,
  P0 as initInkframe
};
