var uu = Object.defineProperty;
var fu = (e, t, n) => t in e ? uu(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var kn = (e, t, n) => fu(e, typeof t != "symbol" ? t + "" : t, n);
/**
* @vue/shared v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Ro(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const He = {}, ui = [], pi = () => {
}, Dl = () => !1, fr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), pr = (e) => e.startsWith("onUpdate:"), Qe = Object.assign, Ul = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, pu = Object.prototype.hasOwnProperty, ze = (e, t) => pu.call(e, t), xe = Array.isArray, Yn = (e) => Ji(e) === "[object Map]", Ka = (e) => Ji(e) === "[object Set]", _s = (e) => Ji(e) === "[object Date]", De = (e) => typeof e == "function", Fe = (e) => typeof e == "string", Yt = (e) => typeof e == "symbol", Ve = (e) => e !== null && typeof e == "object", Vl = (e) => (Ve(e) || De(e)) && De(e.then) && De(e.catch), jl = Object.prototype.toString, Ji = (e) => jl.call(e), mu = (e) => Ji(e).slice(8, -1), Hl = (e) => Ji(e) === "[object Object]", Do = (e) => Fe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ea = /* @__PURE__ */ Ro(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), gu = 1e4, mr = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const a = t[i];
    return a !== void 0 ? a : (++n > gu && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, hu = /-\w/g, Kt = /* @__PURE__ */ mr((e) => e.replace(hu, (t) => t.slice(1).toUpperCase())), ku = /\B([A-Z])/g, ni = /* @__PURE__ */ mr(
  (e) => e.replace(ku, "-$1").toLowerCase()
), Bl = /* @__PURE__ */ mr((e) => e.charAt(0).toUpperCase() + e.slice(1)), Rr = /* @__PURE__ */ mr((e) => e ? `on${Bl(e)}` : ""), on = (e, t) => !Object.is(e, t), Dr = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Fl = (e, t, n, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, vu = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
}, bu = (e) => {
  const t = Fe(e) ? Number(e) : NaN;
  return isNaN(t) ? e : t;
};
let Cs;
const gr = () => Cs || (Cs = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function hr(e) {
  if (xe(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], a = Fe(i) ? Su(i) : hr(i);
      if (a)
        for (const r in a)
          t[r] = a[r];
    }
    return t;
  } else if (Fe(e) || Ve(e))
    return e;
}
const yu = /;(?![^(]*\))/g, xu = /:([^]+)/, wu = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Su(e) {
  const t = {};
  return e.replace(wu, (n) => n.startsWith("/*") ? "" : n).split(yu).forEach((n) => {
    if (n) {
      const i = n.split(xu);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function me(e) {
  let t = "";
  if (Fe(e))
    t = e;
  else if (xe(e))
    for (let n = 0; n < e.length; n++) {
      const i = me(e[n]);
      i && (t += i + " ");
    }
  else if (Ve(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const _u = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Cu = /* @__PURE__ */ Ro(_u);
function Jl(e) {
  return !!e || e === "";
}
function Iu(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let a = 0; i && a < e.length; a++)
    i = kr(e[a], t[a], n);
  return i;
}
function Is(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), a = new Uint8Array(i.length);
  for (const r of e) {
    let o = -1;
    for (let s = 0; s < i.length; s++)
      if (!a[s] && kr(r, i[s], n)) {
        o = s;
        break;
      }
    if (o < 0) return !1;
    a[o] = 1;
  }
  return !0;
}
function $u(e, t, n) {
  let i = Yn(e), a = Yn(t);
  if (i || a || (i = Ka(e), a = Ka(t), i || a))
    return i && a ? Is(e, t, n) : !1;
  const r = Object.keys(e).length, o = Object.keys(t).length;
  if (r !== o)
    return !1;
  for (const s in e) {
    const c = ze(e, s), f = ze(t, s);
    if (c && !f || !c && f || !kr(e[s], t[s], n))
      return !1;
  }
  return Ps(e) === Ps(t);
}
function $s(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [a, r] = n;
  if (a.has(e) || r.has(t))
    return a.get(e) === t && r.get(t) === e;
  a.set(e, t), r.set(t, e);
  const o = i(e, t, n);
  return a.delete(e), r.delete(t), o;
}
function kr(e, t, n) {
  if (e === t) return !0;
  let i = _s(e), a = _s(t);
  return i || a ? i && a ? e.getTime() === t.getTime() : !1 : (i = Yt(e), a = Yt(t), i || a ? e === t : (i = xe(e), a = xe(t), i || a ? i && a ? $s(e, t, n, Iu) : !1 : (i = Ve(e), a = Ve(t), i || a ? !i || !a ? !1 : $s(e, t, n, $u) : String(e) === String(t))));
}
function Ps(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Ji(e) : String(e);
}
const Wl = (e) => !!(e && e.__v_isRef === !0), F = (e) => Fe(e) ? e : e == null ? "" : xe(e) || Ve(e) && (e.toString === jl || !De(e.toString)) ? Wl(e) ? F(e.value) : JSON.stringify(e, Kl, 2) : String(e), Kl = (e, t) => Wl(t) ? Kl(e, t.value) : Yn(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, a], r) => (n[Ur(i, r) + " =>"] = a, n),
    {}
  )
} : Ka(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Ur(n))
} : Yt(t) ? Ur(t) : Ve(t) && !xe(t) && !Hl(t) ? String(t) : t, Ur = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Yt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ke;
class ql {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Ke && (Ke.active ? (this.parent = Ke, this.index = (Ke.scopes || (Ke.scopes = [])).push(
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
      const n = Ke;
      try {
        return Ke = this, t();
      } finally {
        Ke = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Ke, Ke = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Ke === this)
        Ke = this.prevScope;
      else {
        let t = Ke;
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
function Gl() {
  return Ke;
}
function Pu(e, t = !1) {
  Ke && (Ke.active ? Ke.cleanups.push(e) : e());
}
let Ue;
const Vr = /* @__PURE__ */ new WeakSet();
class Yl {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ke && (Ke.active ? Ke.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Vr.has(this) && (Vr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Zl(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Es(this), Ql(this);
    const t = Ue, n = qt;
    Ue = this, qt = !0;
    try {
      return this.fn();
    } finally {
      ed(this), Ue = t, qt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        jo(t);
      this.deps = this.depsTail = void 0, Es(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Vr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    uo(this) && this.run();
  }
  get dirty() {
    return uo(this);
  }
}
let Xl = 0, ta, na;
function Zl(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = na, na = e;
    return;
  }
  e.next = ta, ta = e;
}
function Uo() {
  Xl++;
}
function Vo() {
  if (--Xl > 0)
    return;
  if (na) {
    let t = na;
    for (na = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; ta; ) {
    let t = ta;
    for (ta = void 0; t; ) {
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
function Ql(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ed(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const a = i.prevDep;
    i.version === -1 ? (i === n && (n = a), jo(i), Eu(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = a;
  }
  e.deps = t, e.depsTail = n;
}
function uo(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (td(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function td(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === fa) || (e.globalVersion = fa, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !uo(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Ue, i = qt;
  Ue = e, qt = !0;
  try {
    Ql(e);
    const a = e.fn(e._value);
    (t.version === 0 || on(a, e._value)) && (e.flags |= 128, e._value = a, t.version++);
  } catch (a) {
    throw t.version++, a;
  } finally {
    Ue = n, qt = i, ed(e), e.flags &= -3;
  }
}
function jo(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: a } = e;
  if (i && (i.nextSub = a, e.prevSub = void 0), a && (a.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      jo(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Eu(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let qt = !0;
const nd = [];
function An() {
  nd.push(qt), qt = !1;
}
function Mn() {
  const e = nd.pop();
  qt = e === void 0 ? !0 : e;
}
function Es(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Ue;
    Ue = void 0;
    try {
      t();
    } finally {
      Ue = n;
    }
  }
}
let fa = 0;
class Tu {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ho {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Ue || !qt || Ue === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ue)
      n = this.activeLink = new Tu(Ue, this), Ue.deps ? (n.prevDep = Ue.depsTail, Ue.depsTail.nextDep = n, Ue.depsTail = n) : Ue.deps = Ue.depsTail = n, id(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = Ue.depsTail, n.nextDep = void 0, Ue.depsTail.nextDep = n, Ue.depsTail = n, Ue.deps === n && (Ue.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, fa++, this.notify(t);
  }
  notify(t) {
    Uo();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Vo();
    }
  }
}
function id(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        id(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const fo = /* @__PURE__ */ new WeakMap(), mi = /* @__PURE__ */ Symbol(
  ""
), po = /* @__PURE__ */ Symbol(
  ""
), Ri = /* @__PURE__ */ Symbol(
  ""
);
function it(e, t, n) {
  if (qt && Ue) {
    let i = fo.get(e);
    i || fo.set(e, i = /* @__PURE__ */ new Map());
    let a = i.get(n);
    a || (i.set(n, a = new Ho()), a.map = i, a.key = n), a.track();
  }
}
function Sn(e, t, n, i, a, r) {
  const o = fo.get(e);
  if (!o) {
    fa++;
    return;
  }
  const s = (c) => {
    c && c.trigger();
  };
  if (Uo(), t === "clear")
    o.forEach(s);
  else {
    const c = xe(e), f = c && Do(n);
    if (c && n === "length") {
      const l = Number(i);
      o.forEach((u, p) => {
        (p === "length" || p === Ri || !Yt(p) && p >= l) && s(u);
      });
    } else
      switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), f && s(o.get(Ri)), t) {
        case "add":
          c ? f && s(o.get("length")) : (s(o.get(mi)), Yn(e) && s(o.get(po)));
          break;
        case "delete":
          c || (s(o.get(mi)), Yn(e) && s(o.get(po)));
          break;
        case "set":
          Yn(e) && s(o.get(mi));
          break;
      }
  }
  Vo();
}
function Ci(e) {
  const t = /* @__PURE__ */ Ee(e);
  return t === e || (it(t, "iterate", Ri), /* @__PURE__ */ Tt(e)) ? t : /* @__PURE__ */ Xt(e) ? /* @__PURE__ */ Cn(e) ? t.map((n) => Qn(At(n))) : t.map(Qn) : t.map(At);
}
function vr(e) {
  return it(e = /* @__PURE__ */ Ee(e), "iterate", Ri), e;
}
const Au = (e) => Qn(At(e));
function yn(e) {
  return /* @__PURE__ */ Xt(e) ? /* @__PURE__ */ Cn(e) ? Au : Qn : At;
}
const Mu = {
  __proto__: null,
  [Symbol.iterator]() {
    return jr(this, Symbol.iterator, yn(this));
  },
  concat(...e) {
    return Ci(this).concat(
      ...e.map((t) => xe(t) ? Ci(t) : t)
    );
  },
  entries() {
    const e = yn(this);
    return jr(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return vn(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return vn(
      this,
      "filter",
      e,
      t,
      (n) => n.map(yn(this)),
      arguments
    );
  },
  find(e, t) {
    return vn(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => yn(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return vn(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return vn(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => yn(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return vn(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return vn(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Hr(this, "includes", e);
  },
  indexOf(...e) {
    return Hr(this, "indexOf", e);
  },
  join(e) {
    return Ci(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Hr(this, "lastIndexOf", e);
  },
  map(e, t) {
    return vn(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Wi(this, "pop");
  },
  push(...e) {
    return Wi(this, "push", e);
  },
  reduce(e, ...t) {
    return As(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return As(this, "reduceRight", e, t);
  },
  shift() {
    return Wi(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return vn(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Wi(this, "splice", e);
  },
  toReversed() {
    return Ci(this).toReversed();
  },
  toSorted(e) {
    return Ci(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ci(this).toSpliced(...e);
  },
  unshift(...e) {
    return Wi(this, "unshift", e);
  },
  values() {
    return jr(this, "values", yn(this));
  }
};
function jr(e, t, n) {
  const i = vr(e), a = i[t], r = a.call(i);
  if (i !== e && !/* @__PURE__ */ Tt(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const o = Object.create(Object.getPrototypeOf(r));
      return o.next = () => Ts(r.next(), n), a !== ad[t] && Object.defineProperties(o, {
        return: {
          get() {
            const s = r.return;
            return typeof s == "function" ? s.bind(r) : s;
          }
        },
        throw: {
          get() {
            const s = r.throw;
            return typeof s == "function" ? s.bind(r) : s;
          }
        }
      }), o;
    }
    r._next = r.next, r.next = () => Ts(r._next(), n);
  }
  return r;
}
function Ts(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const ad = Array.prototype;
function vn(e, t, n, i, a, r) {
  const o = vr(e), s = o !== e && !/* @__PURE__ */ Tt(e), c = o[t];
  if (c !== ad[t]) {
    const u = c.apply(e, r);
    return s ? At(u) : u;
  }
  let f = n;
  if (o !== e)
    if (s) {
      const u = yn(e);
      f = function(p, y) {
        return n.call(this, u(p), y, e);
      };
    } else n.length > 2 && (f = function(u, p) {
      return n.call(this, u, p, e);
    });
  const l = c.call(o, f, i);
  return s && a ? a(l) : l;
}
function As(e, t, n, i) {
  const a = vr(e), r = a !== e && !/* @__PURE__ */ Tt(e);
  let o = n, s = !1;
  if (a !== e)
    if (r) {
      const f = yn(e);
      s = i.length === 0, o = function(l, u, p) {
        return s && (s = !1, l = f(l)), n.call(this, l, f(u), p, e);
      };
    } else n.length > 3 && (o = function(f, l, u) {
      return n.call(this, f, l, u, e);
    });
  const c = a[t](o, ...i);
  return s ? yn(e)(c) : c;
}
function Hr(e, t, n) {
  const i = /* @__PURE__ */ Ee(e);
  it(i, "iterate", Ri);
  const a = i[t](...n);
  return (a === -1 || a === !1) && /* @__PURE__ */ Jo(n[0]) ? (n[0] = /* @__PURE__ */ Ee(n[0]), i[t](...n)) : a;
}
function Wi(e, t, n = []) {
  An(), Uo();
  const i = (/* @__PURE__ */ Ee(e))[t].apply(e, n);
  return Vo(), Mn(), i;
}
const Nu = /* @__PURE__ */ Ro("__proto__,__v_isRef,__isVue"), rd = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Yt)
);
function Ou(e) {
  Yt(e) || (e = String(e));
  const t = /* @__PURE__ */ Ee(this);
  return it(t, "has", e), t.hasOwnProperty(e);
}
class od {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, i) {
    if (n === "__v_skip") return t.__v_skip;
    const a = this._isReadonly, r = this._isShallow;
    if (n === "__v_isReactive")
      return !a;
    if (n === "__v_isReadonly")
      return a;
    if (n === "__v_isShallow")
      return r;
    if (n === "__v_raw")
      return i === (a ? r ? Fu : cd : r ? dd : ld).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const o = xe(t);
    if (!a) {
      let c;
      if (o && (c = Mu[n]))
        return c;
      if (n === "hasOwnProperty")
        return Ou;
    }
    const s = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ lt(t) ? t : i
    );
    if ((Yt(n) ? rd.has(n) : Nu(n)) || (a || it(t, "get", n), r))
      return s;
    if (/* @__PURE__ */ lt(s)) {
      const c = o && Do(n) ? s : s.value;
      return a && Ve(c) ? /* @__PURE__ */ pa(c) : c;
    }
    return Ve(s) ? a ? /* @__PURE__ */ pa(s) : /* @__PURE__ */ dt(s) : s;
  }
}
class sd extends od {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, a) {
    let r = t[n];
    const o = xe(t) && Do(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Xt(r);
      if (!/* @__PURE__ */ Tt(i) && !/* @__PURE__ */ Xt(i) && (r = /* @__PURE__ */ Ee(r), i = /* @__PURE__ */ Ee(i)), !o && /* @__PURE__ */ lt(r) && !/* @__PURE__ */ lt(i))
        return f || (r.value = i), !0;
    }
    const s = o ? Number(n) < t.length : ze(t, n), c = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ lt(t) ? t : a
    );
    return t === /* @__PURE__ */ Ee(a) && c && (s ? on(i, r) && Sn(t, "set", n, i) : Sn(t, "add", n, i)), c;
  }
  deleteProperty(t, n) {
    const i = ze(t, n);
    t[n];
    const a = Reflect.deleteProperty(t, n);
    return a && i && Sn(t, "delete", n, void 0), a;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!Yt(n) || !rd.has(n)) && it(t, "has", n), i;
  }
  ownKeys(t) {
    return it(
      t,
      "iterate",
      xe(t) ? "length" : mi
    ), Reflect.ownKeys(t);
  }
}
class zu extends od {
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
const Lu = /* @__PURE__ */ new sd(), Ru = /* @__PURE__ */ new zu(), Du = /* @__PURE__ */ new sd(!0);
const mo = (e) => e, za = (e) => Reflect.getPrototypeOf(e);
function Uu(e, t, n) {
  return function(...i) {
    const a = this.__v_raw, r = /* @__PURE__ */ Ee(a), o = Yn(r), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, f = a[e](...i), l = n ? mo : t ? Qn : At;
    return !t && it(
      r,
      "iterate",
      c ? po : mi
    ), Qe(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: u, done: p } = f.next();
          return p ? { value: u, done: p } : {
            value: s ? [l(u[0]), l(u[1])] : l(u),
            done: p
          };
        }
      }
    );
  };
}
function La(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Vu(e, t) {
  const n = {
    get(a) {
      const r = this.__v_raw, o = /* @__PURE__ */ Ee(r), s = /* @__PURE__ */ Ee(a);
      e || (on(a, s) && it(o, "get", a), it(o, "get", s));
      const { has: c } = za(o), f = t ? mo : e ? Qn : At;
      if (c.call(o, a))
        return f(r.get(a));
      if (c.call(o, s))
        return f(r.get(s));
      r !== o && r.get(a);
    },
    get size() {
      const a = this.__v_raw;
      return !e && it(/* @__PURE__ */ Ee(a), "iterate", mi), a.size;
    },
    has(a) {
      const r = this.__v_raw, o = /* @__PURE__ */ Ee(r), s = /* @__PURE__ */ Ee(a);
      return e || (on(a, s) && it(o, "has", a), it(o, "has", s)), a === s ? r.has(a) : r.has(a) || r.has(s);
    },
    forEach(a, r) {
      const o = this, s = o.__v_raw, c = /* @__PURE__ */ Ee(s), f = t ? mo : e ? Qn : At;
      return !e && it(c, "iterate", mi), s.forEach((l, u) => a.call(r, f(l), f(u), o));
    }
  };
  return Qe(
    n,
    e ? {
      add: La("add"),
      set: La("set"),
      delete: La("delete"),
      clear: La("clear")
    } : {
      add(a) {
        const r = /* @__PURE__ */ Ee(this), o = za(r), s = /* @__PURE__ */ Ee(a), c = !t && !/* @__PURE__ */ Tt(a) && !/* @__PURE__ */ Xt(a) ? s : a;
        return o.has.call(r, c) || on(a, c) && o.has.call(r, a) || on(s, c) && o.has.call(r, s) || (r.add(c), Sn(r, "add", c, c)), this;
      },
      set(a, r) {
        !t && !/* @__PURE__ */ Tt(r) && !/* @__PURE__ */ Xt(r) && (r = /* @__PURE__ */ Ee(r));
        const o = /* @__PURE__ */ Ee(this), { has: s, get: c } = za(o);
        let f = s.call(o, a);
        f || (a = /* @__PURE__ */ Ee(a), f = s.call(o, a));
        const l = c.call(o, a);
        return o.set(a, r), f ? on(r, l) && Sn(o, "set", a, r) : Sn(o, "add", a, r), this;
      },
      delete(a) {
        const r = /* @__PURE__ */ Ee(this), { has: o, get: s } = za(r);
        let c = o.call(r, a);
        c || (a = /* @__PURE__ */ Ee(a), c = o.call(r, a)), s && s.call(r, a);
        const f = r.delete(a);
        return c && Sn(r, "delete", a, void 0), f;
      },
      clear() {
        const a = /* @__PURE__ */ Ee(this), r = a.size !== 0, o = a.clear();
        return r && Sn(
          a,
          "clear",
          void 0,
          void 0
        ), o;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((a) => {
    n[a] = Uu(a, e, t);
  }), n;
}
function Bo(e, t) {
  const n = Vu(e, t);
  return (i, a, r) => a === "__v_isReactive" ? !e : a === "__v_isReadonly" ? e : a === "__v_isShallow" ? t : a === "__v_raw" ? i : Reflect.get(
    ze(n, a) && a in i ? n : i,
    a,
    r
  );
}
const ju = {
  get: /* @__PURE__ */ Bo(!1, !1)
}, Hu = {
  get: /* @__PURE__ */ Bo(!1, !0)
}, Bu = {
  get: /* @__PURE__ */ Bo(!0, !1)
};
const ld = /* @__PURE__ */ new WeakMap(), dd = /* @__PURE__ */ new WeakMap(), cd = /* @__PURE__ */ new WeakMap(), Fu = /* @__PURE__ */ new WeakMap();
function Ju(e) {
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
function dt(e) {
  return /* @__PURE__ */ Xt(e) ? e : Fo(
    e,
    !1,
    Lu,
    ju,
    ld
  );
}
// @__NO_SIDE_EFFECTS__
function Wu(e) {
  return Fo(
    e,
    !1,
    Du,
    Hu,
    dd
  );
}
// @__NO_SIDE_EFFECTS__
function pa(e) {
  return Fo(
    e,
    !0,
    Ru,
    Bu,
    cd
  );
}
function Fo(e, t, n, i, a) {
  if (!Ve(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = a.get(e);
  if (r)
    return r;
  const o = Ju(mu(e));
  if (o === 0)
    return e;
  const s = new Proxy(
    e,
    o === 2 ? i : n
  );
  return a.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Cn(e) {
  return /* @__PURE__ */ Xt(e) ? /* @__PURE__ */ Cn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Xt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Tt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Jo(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Ee(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Ee(t) : e;
}
function Ku(e) {
  return !ze(e, "__v_skip") && Object.isExtensible(e) && Fl(e, "__v_skip", !0), e;
}
const At = (e) => Ve(e) ? /* @__PURE__ */ dt(e) : e, Qn = (e) => Ve(e) ? /* @__PURE__ */ pa(e) : e;
// @__NO_SIDE_EFFECTS__
function lt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function ge(e) {
  return qu(e, !1);
}
function qu(e, t) {
  return /* @__PURE__ */ lt(e) ? e : new Gu(e, t);
}
class Gu {
  constructor(t, n) {
    this.dep = new Ho(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Ee(t), this._value = n ? t : At(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ Tt(t) || /* @__PURE__ */ Xt(t);
    t = i ? t : /* @__PURE__ */ Ee(t), on(t, n) && (this._rawValue = t, this._value = i ? t : At(t), this.dep.trigger());
  }
}
function m(e) {
  return /* @__PURE__ */ lt(e) ? e.value : e;
}
const Yu = {
  get: (e, t, n) => t === "__v_raw" ? e : m(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const a = e[t];
    return /* @__PURE__ */ lt(a) && !/* @__PURE__ */ lt(n) ? (a.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function ud(e) {
  return /* @__PURE__ */ Cn(e) ? e : new Proxy(e, Yu);
}
class Xu {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ho(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = fa - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Ue !== this)
      return Zl(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return td(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Zu(e, t, n = !1) {
  let i, a;
  return De(e) ? i = e : (i = e.get, a = e.set), new Xu(i, a, n);
}
const Ra = {}, qa = /* @__PURE__ */ new WeakMap();
let li;
function Qu(e, t = !1, n = li) {
  if (n) {
    let i = qa.get(n);
    i || qa.set(n, i = []), i.push(e);
  }
}
function ef(e, t, n = He) {
  const { immediate: i, deep: a, once: r, scheduler: o, augmentJob: s, call: c, onStop: f } = n, l = (O) => a ? O : /* @__PURE__ */ Tt(O) || a === !1 || a === 0 ? xn(O, 1) : xn(O);
  let u, p, y, $, w = !1, C = !1;
  if (/* @__PURE__ */ lt(e) ? (p = () => e.value, w = /* @__PURE__ */ Tt(e)) : /* @__PURE__ */ Cn(e) ? (p = () => l(e), w = !0) : xe(e) ? (C = !0, w = e.some((O) => /* @__PURE__ */ Cn(O) || /* @__PURE__ */ Tt(O)), p = () => e.map((O) => {
    if (/* @__PURE__ */ lt(O))
      return O.value;
    if (/* @__PURE__ */ Cn(O))
      return l(O);
    if (De(O))
      return c ? c(O, 2) : O();
  })) : De(e) ? t ? p = c ? () => c(e, 2) : e : p = () => {
    if (y) {
      An();
      try {
        y();
      } finally {
        Mn();
      }
    }
    const O = li;
    li = u;
    try {
      return c ? c(e, 3, [$]) : e($);
    } finally {
      li = O;
    }
  } : p = pi, t && a) {
    const O = p, L = a === !0 ? 1 / 0 : a;
    p = () => xn(O(), C ? L + 1 : L);
  }
  const z = Gl(), T = () => {
    u.stop(), z && z.active && Ul(z.effects, u);
  };
  let U = !1;
  if (r && t) {
    const O = t;
    t = (...L) => {
      U = !0;
      try {
        return O(...L);
      } finally {
        T();
      }
    };
  }
  let H = C ? new Array(e.length).fill(Ra) : Ra;
  const j = (O) => {
    if (!(U || !(u.flags & 1) || !u.dirty && !O))
      if (t) {
        const L = u.run();
        if (O || a || w || (C ? L.some((q, J) => on(q, H[J])) : on(L, H))) {
          const q = li;
          An();
          try {
            y && y(), li = u;
            const J = [
              L,
              // pass undefined as the old value when it's changed for the first time
              H === Ra ? void 0 : C && H[0] === Ra ? [] : H,
              $
            ];
            H = L, c ? c(t, 3, J) : (
              // @ts-expect-error
              t(...J)
            );
          } finally {
            li = q, Mn();
          }
        }
      } else
        u.run();
  };
  return s && s(j), u = new Yl(p), u.scheduler = o ? () => o(j, !1) : j, $ = (O) => Qu(O, !1, u), y = u.onStop = () => {
    const O = qa.get(u);
    if (O) {
      if (c)
        c(O, 4);
      else
        for (const L of O) L();
      qa.delete(u);
    }
  }, f && (u.onStop = () => {
    y(), f();
  }), t ? i ? j(!0) : H = u.run() : o ? o(j.bind(null, !0), !0) : u.run(), T.pause = u.pause.bind(u), T.resume = u.resume.bind(u), T.stop = T, T;
}
function xn(e, t = 1 / 0, n) {
  if (t <= 0 || !Ve(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ lt(e))
    xn(e.value, t, n);
  else if (xe(e))
    if (/* @__PURE__ */ Cn(e) && !/* @__PURE__ */ Xt(e) && !/* @__PURE__ */ Tt(e)) {
      const i = /* @__PURE__ */ Ee(e);
      it(i, "iterate", Ri);
      for (let a = 0; a < i.length; a++) {
        const r = i[a];
        xn(/* @__PURE__ */ lt(r) ? r : At(r), t, n);
      }
    } else
      for (let i = 0; i < e.length; i++)
        xn(e[i], t, n);
  else if (Ka(e) || Yn(e))
    e.forEach((i) => {
      xn(i, t, n);
    });
  else if (Hl(e)) {
    for (const a in e)
      xn(e[a], t, n);
    const i = /* @__PURE__ */ Ee(e);
    for (const a of Object.getOwnPropertySymbols(i))
      Object.prototype.propertyIsEnumerable.call(i, a) && xn(e[a], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Ia(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (a) {
    br(a, t, n);
  }
}
function Zt(e, t, n, i) {
  if (De(e)) {
    const a = Ia(e, t, n, i);
    return a && Vl(a) && a.catch((r) => {
      br(r, t, n, void 0, !0);
    }), a;
  }
  if (xe(e)) {
    const a = [];
    for (let r = 0; r < e.length; r++)
      a.push(Zt(e[r], t, n, i));
    return a;
  }
}
function br(e, t, n, i = !0, a = !1) {
  const r = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = t && t.appContext.config || He;
  if (t) {
    let c = t.parent;
    const f = t.proxy, l = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const u = c.ec;
      if (u && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!a || c.scope.active)) {
        for (let p = 0; p < u.length; p++)
          if (u[p](e, f, l) === !1)
            return;
      }
      c = c.parent;
    }
    if (o) {
      An(), Ia(o, null, 10, [
        e,
        f,
        l
      ]), Mn();
      return;
    }
  }
  tf(e, n, r, i, s);
}
function tf(e, t, n, i = !0, a = !1) {
  if (a)
    throw e;
  console.error(e);
}
const ft = [];
let jt = -1;
const an = [];
let jn = null, Ii = 0;
const fd = /* @__PURE__ */ Promise.resolve();
let Ga = null;
function yr(e) {
  const t = Ga || fd;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function nf(e) {
  let t = jt + 1, n = ft.length;
  for (; t < n; ) {
    const i = t + n >>> 1, a = ft[i], r = ma(a);
    r < e || r === e && a.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function xr(e) {
  if (!(e.flags & 1)) {
    const t = ma(e), n = ft[ft.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= ma(n) ? ft.push(e) : ft.splice(nf(t), 0, e), e.flags |= 1, pd();
  }
}
function pd() {
  Ga || (Ga = fd.then(hd));
}
function af(e) {
  if (!xe(e))
    jn && e.id === -1 ? jn.splice(Ii + 1, 0, e) : e.flags & 1 || (an.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      an.push(e[t]);
  pd();
}
function md(e, t, n, i = jt + 1) {
  for (; i < ft.length; i++) {
    const a = ft[i];
    if (a && a.flags & 2) {
      if (e && a.id !== e.uid || t !== void 0 && !(a.id >= t))
        continue;
      ft.splice(i, 1), i = e ? i - 1 : jt, a.flags & 4 && (a.flags &= -2), a(), a.flags & 4 || (a.flags &= -2);
    }
  }
}
function gd(e, t, n = 0) {
  if (an.length) {
    let i = an, a = 0;
    if (t) {
      i = [];
      for (let o = 0; o < an.length; o++) {
        const s = an[o];
        (s.i !== void 0 ? !s.i || s.i.uid < n : t.has(s)) ? an[a++] = s : i.push(s);
      }
    }
    const r = [...new Set(i)].sort((o, s) => ma(o) - ma(s));
    if (an.length = a, jn) {
      for (let o = 0; o < r.length; o++)
        jn.push(r[o]);
      return;
    }
    for (jn = r, Ii = 0; Ii < jn.length; Ii++) {
      const o = jn[Ii];
      o.flags & 4 && (o.flags &= -2), o.flags & 8 || o(), o.flags &= -2;
    }
    jn = null, Ii = 0;
  }
}
let Br = !1;
function rf(e, t) {
  if (Br) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(an);
  e(), Br = !0;
  try {
    md(void 0, t), gd(void 0, n, t);
  } finally {
    Br = !1;
  }
}
const ma = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function hd(e) {
  try {
    for (jt = 0; jt < ft.length; jt++) {
      const t = ft[jt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Ia(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; jt < ft.length; jt++) {
      const t = ft[jt];
      t && (t.flags &= -2);
    }
    jt = -1, ft.length = 0, gd(), Ga = null, (ft.length || an.length) && hd();
  }
}
let vt = null, kd = null;
function Ya(e) {
  const t = vt;
  return vt = e, kd = e && e.type.__scopeId || null, t;
}
function ne(e, t = vt, n) {
  if (!t || e._n)
    return e;
  const i = (...a) => {
    i._d && Qa(-1);
    const r = Ya(t), o = Pn.length;
    let s;
    try {
      s = e(...a);
    } finally {
      for (let c = Pn.length; c > o; c--) Qo();
      Ya(r), i._d && Qa(1);
    }
    return s;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function ai(e, t, n, i) {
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
  const r = a.dirs, o = t && t.dirs;
  for (let s = 0; s < r.length; s++) {
    let c = r[s];
    o ? c.oldValue = o[s].value : i === "mounted" && c.oldValue !== void 0 && (c = Qe({}, c, { oldValue: void 0 }));
    let f = c.dir[i];
    f && (An(), Zt(f, n, 8, [
      e.el,
      c,
      a,
      t
    ]), Mn());
  }
}
function of(e, t) {
  if (It) {
    let n = It.provides;
    const i = It.parent && It.parent.provides;
    i === n && (n = It.provides = Object.create(i)), n[e] = t;
  }
}
function Wo(e, t, n = !1) {
  const i = es();
  if (i || Ai) {
    let a = Ai ? Ai._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (a && e in a)
      return a[e];
    if (arguments.length > 1)
      return n && De(t) ? t.call(i && i.proxy) : t;
  }
}
const sf = /* @__PURE__ */ Symbol.for("v-scx"), lf = () => Wo(sf);
function fn(e, t, n) {
  return df(e, t, n);
}
function df(e, t, n = He) {
  const { immediate: i, deep: a, flush: r, once: o } = n, s = Qe({}, n), c = t && i || !t && r !== "post";
  let f;
  if (ba) {
    if (r === "sync") {
      const $ = lf();
      f = $.__watcherHandles || ($.__watcherHandles = []);
    } else if (!c) {
      const $ = () => {
      };
      return $.stop = pi, $.resume = pi, $.pause = pi, $;
    }
  }
  let l = It, u;
  if (l && Gl() !== l.scope)
    if (l.scope.active) {
      const $ = l.scope.run(() => new ql());
      $.run(
        () => Pu(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              l = null, u && (u.i = null);
            })
          )
        )
      ), s.onStop = () => $.stop();
    } else
      l = null;
  s.call = ($, w, C) => Zt($, l, w, C);
  let p = !1;
  r === "post" ? s.scheduler = ($) => {
    $.i = l, ct($, l && l.suspense);
  } : r !== "sync" && (p = !0, s.scheduler = ($, w) => {
    w ? $() : xr($);
  }), s.augmentJob = ($) => {
    u = $, t && ($.flags |= 4), p && ($.flags |= 2, l && ($.id = l.uid, $.i = l));
  };
  const y = ef(e, t, s);
  return ba && (f ? f.push(y) : c && y()), y;
}
const cf = /* @__PURE__ */ Symbol("_vte"), wr = (e) => e.__isTeleport, St = /* @__PURE__ */ Symbol("_leaveCb"), Ki = /* @__PURE__ */ Symbol("_enterCb");
function vd() {
  const e = {
    isMounted: !1,
    isLeaving: !1,
    isUnmounting: !1,
    leavingVNodes: /* @__PURE__ */ new Map()
  };
  return Yo(() => {
    e.isMounted = !0;
  }), ii(() => {
    e.isUnmounting = !0;
  }), e;
}
const Mt = [Function, Array], bd = {
  mode: String,
  appear: Boolean,
  persisted: Boolean,
  // enter
  onBeforeEnter: Mt,
  onEnter: Mt,
  onAfterEnter: Mt,
  onEnterCancelled: Mt,
  // leave
  onBeforeLeave: Mt,
  onLeave: Mt,
  onAfterLeave: Mt,
  onLeaveCancelled: Mt,
  // appear
  onBeforeAppear: Mt,
  onAppear: Mt,
  onAfterAppear: Mt,
  onAppearCancelled: Mt
}, uf = {
  name: "BaseTransition",
  props: bd,
  setup(e, { slots: t }) {
    const n = es(), i = vd();
    return () => {
      const a = t.default && Ko(t.default(), !0), r = a && a.length ? yd(a) : (
        // Keep explicit default-slot conditionals on the same transition path
        // as regular v-if branches, which render a comment placeholder.
        n.subTree ? Z() : void 0
      );
      if (!r)
        return;
      const o = /* @__PURE__ */ Ee(e), { mode: s } = o;
      if (i.isLeaving)
        return Fr(r);
      const c = Xa(r);
      if (!c)
        return Fr(r);
      const f = ga(
        c,
        o,
        i,
        n
      );
      c.type !== at && In(c, f);
      let l = n.subTree && Xa(n.subTree);
      if (l && l.type !== at && !di(l, c) && ha(n.subTree)) {
        let u = ga(
          l,
          o,
          i,
          n
        );
        if (In(l, u), s === "out-in" && c.type !== at)
          return i.isLeaving = !0, u.afterLeave = () => {
            if (i.isLeaving = !1, !(n.job.flags & 8))
              if (n.effect.flags & 2) {
                const p = () => {
                  n.job.flags & 8 || n.update();
                };
                p.i = n, xr(p);
              } else
                n.update();
            delete u.afterLeave, l = void 0;
          }, Fr(r);
        s === "in-out" && c.type !== at ? u.delayLeave = (p, y, $) => {
          const w = xd(
            i,
            l
          );
          w[String(l.key)] = l, p[St] = () => {
            y(), p[St] = void 0, delete f.delayedLeave, delete u.delayLeave, l = void 0;
          }, f.delayedLeave = () => {
            $(), delete f.delayedLeave, delete u.delayLeave, l = void 0;
          };
        } : l = void 0;
      } else l && (l = void 0);
      return r;
    };
  }
};
function yd(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== at) {
        t = n;
        break;
      }
  }
  return t;
}
const ff = uf;
function xd(e, t) {
  const { leavingVNodes: n } = e;
  let i = n.get(t.type);
  return i || (i = /* @__PURE__ */ Object.create(null), n.set(t.type, i)), i;
}
function ga(e, t, n, i) {
  const {
    appear: a,
    mode: r,
    persisted: o = !1,
    onBeforeEnter: s,
    onEnter: c,
    onAfterEnter: f,
    onEnterCancelled: l,
    onBeforeLeave: u,
    onLeave: p,
    onAfterLeave: y,
    onLeaveCancelled: $,
    onBeforeAppear: w,
    onAppear: C,
    onAfterAppear: z,
    onAppearCancelled: T
  } = t, U = String(e.key), H = xd(n, e), j = (q, J) => {
    q && Zt(
      q,
      i,
      9,
      J
    );
  }, O = (q, J) => {
    const Y = J[1];
    j(q, J), xe(q) ? q.every((K) => K.length <= 1) && Y() : q.length <= 1 && Y();
  }, L = {
    mode: r,
    persisted: o,
    beforeEnter(q) {
      let J = s;
      if (!n.isMounted)
        if (a)
          J = w || s;
        else
          return;
      q[St] && q[St](
        !0
        /* cancelled */
      );
      const Y = H[U];
      if (Y && di(e, Y)) {
        let K = Y.el[St];
        if (!K) {
          const G = ha(Y);
          K = G && G.el[St];
        }
        K && K();
      }
      j(J, [q]);
    },
    enter(q) {
      if (q[St]) {
        L.delayedLeave && L.delayedLeave();
        return;
      }
      let J = c, Y = f, K = l;
      if (!n.isMounted)
        if (a)
          J = C || c, Y = z || f, K = T || l;
        else
          return;
      let G = !1;
      q[Ki] = (S) => {
        G || (G = !0, S ? j(K, [q]) : j(Y, [q]), L.delayedLeave && L.delayedLeave(), q[Ki] = void 0);
      };
      const Q = q[Ki].bind(null, !1);
      J ? O(J, [q, Q]) : Q();
    },
    leave(q, J) {
      const Y = String(e.key);
      if (q[Ki] && q[Ki](
        !0
        /* cancelled */
      ), n.isUnmounting)
        return J();
      j(u, [q]);
      let K = !1;
      q[St] = (Q) => {
        K || (K = !0, J(), Q ? j($, [q]) : j(y, [q]), q[St] = void 0, H[Y] === e && delete H[Y]);
      };
      const G = q[St].bind(null, !1);
      H[Y] = e, p ? O(p, [q, G]) : G();
    },
    clone(q) {
      const J = ga(q, t, n, i);
      return J.afterLeave = () => {
        L.afterLeave && L.afterLeave();
      }, J.delayLeave = (Y, K, G) => {
        L.delayLeave ? L.delayLeave(Y, K, G) : G();
      }, J.delayedLeave = () => {
        L.delayedLeave && L.delayedLeave();
      }, J;
    }
  };
  return L;
}
function Fr(e) {
  if (qo(e))
    return e = ei(e), e.children = null, e;
}
function Xa(e) {
  if (!qo(e))
    return wr(e.type) && e.children ? yd(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && De(n.default))
      return n.default();
  }
}
function In(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    In(
      wr(n.type) && Xa(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && In(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ve && xe(e.children)) {
    const n = _d(e.children, !1);
    n && In(n, t);
  }
}
function Ko(e, t = !1, n) {
  let i = [], a = 0;
  for (let r = 0; r < e.length; r++) {
    let o = e[r];
    const s = n == null ? o.key : String(n) + String(o.key != null ? o.key : r);
    o.type === ve ? (o.patchFlag & 128 && a++, i = i.concat(
      Ko(o.children, t, s)
    )) : (t || o.type !== at) && i.push(s != null ? ei(o, { key: s }) : o);
  }
  if (a > 1)
    for (let r = 0; r < i.length; r++)
      i[r].patchFlag = -2;
  return i;
}
function ha(e) {
  if (e.component)
    return ha(e.component.subTree);
  if (e.type === ve) {
    const t = xe(e.children) && _d(e.children, !1);
    return t ? ha(t) : void 0;
  }
  if (e.type !== at)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Be(e, t) {
  return De(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Qe({ name: e.name }, t, { setup: e })
  ) : e;
}
function pf(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Ms(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Za = /* @__PURE__ */ new WeakMap();
function ia(e, t, n, i, a = !1) {
  if (xe(e)) {
    e.forEach(
      (w, C) => ia(
        w,
        t && (xe(t) ? t[C] : t),
        n,
        i,
        a
      )
    );
    return;
  }
  if (Ti(i) && !a) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && ia(e, t, n, i.component.subTree);
    return;
  }
  const r = i.shapeFlag & 4 ? ns(i.component) : i.el, o = a ? null : r, { i: s, r: c } = e, f = t && t.r, l = s.refs === He ? s.refs = {} : s.refs, u = s.setupState, p = /* @__PURE__ */ Ee(u), y = u === He ? Dl : (w) => Ms(l, w) ? !1 : ze(p, w), $ = (w, C) => !(C && Ms(l, C));
  if (f != null && f !== c) {
    if (Ns(t), Fe(f))
      l[f] = null, y(f) && (u[f] = null);
    else if (/* @__PURE__ */ lt(f)) {
      const w = t;
      $(f, w.k) && (f.value = null), w.k && (l[w.k] = null);
    }
  }
  if (De(c))
    Ia(c, s, 12, [o, l]);
  else {
    const w = Fe(c), C = /* @__PURE__ */ lt(c);
    if (w || C) {
      const z = () => {
        if (e.f) {
          const T = w ? y(c) ? u[c] : l[c] : $() || !e.k ? c.value : l[e.k];
          if (a)
            xe(T) && Ul(T, r);
          else if (xe(T))
            T.includes(r) || T.push(r);
          else if (w)
            l[c] = [r], y(c) && (u[c] = l[c]);
          else {
            const U = [r];
            $(c, e.k) && (c.value = U), e.k && (l[e.k] = U);
          }
        } else w ? (l[c] = o, y(c) && (u[c] = o)) : C && ($(c, e.k) && (c.value = o), e.k && (l[e.k] = o));
      };
      if (o) {
        const T = () => {
          z(), Za.delete(e);
        };
        T.id = -1, Za.set(e, T), ct(T, n);
      } else
        Ns(e), z();
    }
  }
}
function Ns(e) {
  const t = Za.get(e);
  t && (t.flags |= 8, Za.delete(e));
}
gr().requestIdleCallback;
gr().cancelIdleCallback;
const Ti = (e) => !!e.type.__asyncLoader, qo = (e) => e.type.__isKeepAlive;
function mf(e, t, n = It, i = !1) {
  if (n) {
    const a = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...o) => {
      An();
      const s = ts(n), c = Zt(t, n, e, o);
      return s(), Mn(), c;
    });
    return i ? a.unshift(r) : a.push(r), r;
  }
}
const Go = (e) => (t, n = It) => {
  (!ba || e === "sp") && mf(e, (...i) => t(...i), n);
}, Yo = Go("m"), gf = Go("u"), ii = Go(
  "bum"
), hf = /* @__PURE__ */ Symbol.for("v-ndc");
function Le(e, t, n, i) {
  let a;
  const r = n, o = xe(e);
  if (o || Fe(e)) {
    const s = o && /* @__PURE__ */ Cn(e);
    let c = !1, f = !1;
    s && (c = !/* @__PURE__ */ Tt(e), f = /* @__PURE__ */ Xt(e), e = vr(e)), a = new Array(e.length);
    for (let l = 0, u = e.length; l < u; l++)
      a[l] = t(
        c ? f ? Qn(At(e[l])) : At(e[l]) : e[l],
        l,
        void 0,
        r
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      a = [];
    else {
      a = new Array(e);
      for (let s = 0; s < e; s++)
        a[s] = t(s + 1, s, void 0, r);
    }
  else if (Ve(e))
    if (e[Symbol.iterator])
      a = Array.from(
        e,
        (s, c) => t(s, c, void 0, r)
      );
    else {
      const s = Object.keys(e);
      a = new Array(s.length);
      for (let c = 0, f = s.length; c < f; c++) {
        const l = s[c];
        a[c] = t(e[l], l, c, r);
      }
    }
  else
    a = [];
  return a;
}
function $n(e, t, n, i, a, r) {
  if (n == null && (n = {}), vt.ce || vt.parent && Ti(vt.parent) && vt.parent.ce) {
    const f = r != null && n.key == null ? Qe({}, n, { key: r }) : n, l = Object.keys(f).length > 0;
    return t !== "default" && (f.name = t), _(), $e(
      ve,
      null,
      [b("slot", f, i && i())],
      l ? -2 : 64
    );
  }
  let o = e[t];
  o && o._c && (o._d = !1);
  const s = Pn.length;
  _();
  let c;
  try {
    const f = o && wd(o(n)), l = n.key || r || // slot content array of a dynamic conditional slot may have a branch
    // key attached in the `createSlots` helper, respect that
    f && f.key;
    c = $e(
      ve,
      {
        key: (l && !Yt(l) ? l : `_${t}`) + // #7256 force differentiate fallback content from actual content
        (!f && i ? "_fb" : "")
      },
      f || (i ? i() : []),
      f && e._ === 1 ? 64 : -2
    );
  } catch (f) {
    for (let l = Pn.length; l > s; l--) Qo();
    throw f;
  } finally {
    o && o._c && (o._d = !0);
  }
  return c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function wd(e) {
  return e.some((t) => Di(t) ? !(t.type === at || t.type === ve && !wd(t.children)) : !0) ? e : null;
}
const go = (e) => e ? Ud(e) ? ns(e) : go(e.parent) : null, aa = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Qe(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => go(e.parent),
    $root: (e) => go(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => e.type,
    $forceUpdate: (e) => e.f || (e.f = () => {
      xr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = yr.bind(e.proxy)),
    $watch: (e) => pi
  })
), Jr = (e, t) => e !== He && !e.__isScriptSetup && ze(e, t), kf = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: a, props: r, accessCache: o, type: s, appContext: c } = e;
    if (t[0] !== "$") {
      const p = o[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return i[t];
          case 2:
            return a[t];
          case 4:
            return n[t];
          case 3:
            return r[t];
        }
      else {
        if (Jr(i, t))
          return o[t] = 1, i[t];
        if (ze(r, t))
          return o[t] = 3, r[t];
        if (n !== He && ze(n, t))
          return o[t] = 4, n[t];
        o[t] = 0;
      }
    }
    const f = aa[t];
    let l, u;
    if (f)
      return t === "$attrs" && it(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (l = s.__cssModules) && (l = l[t])
    )
      return l;
    if (n !== He && ze(n, t))
      return o[t] = 4, n[t];
    if (
      // global properties
      u = c.config.globalProperties, ze(u, t)
    )
      return u[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: a, ctx: r } = e;
    return Jr(a, t) ? (a[t] = n, !0) : ze(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: a, props: r, type: o }
  }, s) {
    let c;
    return !!(n[s] || Jr(t, s) || ze(r, s) || ze(i, s) || ze(aa, s) || ze(a.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ze(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Sd() {
  return {
    app: null,
    config: {
      isNativeTag: Dl,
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
let vf = 0;
function bf(e, t) {
  return function(i, a = null) {
    De(i) || (i = Qe({}, i)), a != null && !Ve(a) && (a = null);
    const r = Sd(), o = /* @__PURE__ */ new WeakSet(), s = [];
    let c = !1;
    const f = r.app = {
      _uid: vf++,
      _component: i,
      _props: a,
      _container: null,
      _context: r,
      _instance: null,
      version: Yf,
      get config() {
        return r.config;
      },
      set config(l) {
      },
      use(l, ...u) {
        return o.has(l) || (l && De(l.install) ? (o.add(l), l.install(f, ...u)) : De(l) && (o.add(l), l(f, ...u))), f;
      },
      mixin(l) {
        return f;
      },
      component(l, u) {
        return u ? (r.components[l] = u, f) : r.components[l];
      },
      directive(l, u) {
        return u ? (r.directives[l] = u, f) : r.directives[l];
      },
      mount(l, u, p) {
        if (!c) {
          const y = f._ceVNode || b(i, a);
          return y.appContext = r, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(y, l, p), c = !0, f._container = l, l.__vue_app__ = f, ns(y.component);
        }
      },
      onUnmount(l) {
        s.push(l);
      },
      unmount() {
        c && (Zt(
          s,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(l, u) {
        return r.provides[l] = u, f;
      },
      runWithContext(l) {
        const u = Ai;
        Ai = f;
        try {
          return l();
        } finally {
          Ai = u;
        }
      }
    };
    return f;
  };
}
let Ai = null;
const yf = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Kt(t)}Modifiers`] || e[`${ni(t)}Modifiers`];
function xf(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || He;
  let a = n;
  const r = t.startsWith("update:"), o = r && yf(i, t.slice(7));
  o && (o.trim && (a = n.map((l) => Fe(l) ? l.trim() : l)), o.number && (a = a.map(vu)));
  let s, c = i[s = Rr(t)] || // also try camelCase event handler (#2249)
  i[s = Rr(Kt(t))];
  !c && r && (c = i[s = Rr(ni(t))]), c && Zt(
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
    e.emitted[s] = !0, Zt(
      f,
      e,
      6,
      a
    );
  }
}
function wf(e, t, n = !1) {
  const i = t.emitsCache, a = i.get(e);
  if (a !== void 0)
    return a;
  const r = e.emits;
  let o = {};
  return r ? (xe(r) ? r.forEach((s) => o[s] = null) : Qe(o, r), Ve(e) && i.set(e, o), o) : (Ve(e) && i.set(e, null), null);
}
function Sr(e, t) {
  return !e || !fr(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ze(e, t[0].toLowerCase() + t.slice(1)) || ze(e, ni(t)) || ze(e, t));
}
function Os(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: a,
    propsOptions: [r],
    slots: o,
    attrs: s,
    emit: c,
    render: f,
    renderCache: l,
    props: u,
    data: p,
    setupState: y,
    ctx: $,
    inheritAttrs: w
  } = e, C = Ya(e);
  let z, T;
  try {
    if (n.shapeFlag & 4) {
      const H = a || i, j = H;
      z = rn(
        f.call(
          j,
          H,
          l,
          u,
          y,
          p,
          $
        )
      ), T = s;
    } else {
      const H = t;
      z = rn(
        H.length > 1 ? H(
          u,
          { attrs: s, slots: o, emit: c }
        ) : H(
          u,
          null
        )
      ), T = t.props ? s : Sf(s);
    }
  } catch (H) {
    Pn.length = 0, br(H, e, 1), z = b(at);
  }
  let U = z;
  if (T && w !== !1) {
    const H = Object.keys(T), { shapeFlag: j } = U;
    H.length && j & 7 && (r && H.some(pr) && (T = _f(
      T,
      r
    )), U = ei(U, T, !1, !0));
  }
  if (n.dirs && (U = ei(U, null, !1, !0), U.dirs = U.dirs ? U.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const H = wr(U.type) && Xa(U) || U;
    In(H, n.transition);
  }
  return z = U, Ya(C), z;
}
function _d(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const a = e[i];
    if (Di(a)) {
      if (a.type !== at || a.children === "v-if") {
        if (n)
          return;
        n = a;
      }
    } else
      return;
  }
  return n;
}
const Sf = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || fr(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, _f = (e, t) => {
  const n = {};
  for (const i in e)
    (!pr(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function Cf(e, t, n) {
  const { props: i, children: a, component: r } = e, { props: o, children: s, patchFlag: c } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return i ? zs(i, o, f) : !!o;
    if (c & 8) {
      const l = t.dynamicProps;
      for (let u = 0; u < l.length; u++) {
        const p = l[u];
        if (Cd(o, i, p) && !Sr(f, p))
          return !0;
      }
    }
  } else
    return (a || s) && (!s || !s.$stable) ? !0 : i === o ? !1 : i ? o ? zs(i, o, f) : !0 : !!o;
  return !1;
}
function zs(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let a = 0; a < i.length; a++) {
    const r = i[a];
    if (!ze(e, r) || Cd(t, e, r) && !Sr(n, r))
      return !0;
  }
  return !1;
}
function Cd(e, t, n) {
  const i = e[n], a = t[n];
  return n === "style" && Ve(i) && Ve(a) ? !kr(i, a) : i !== a;
}
function If({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const a = t.subTree;
    if (a.suspense && a.suspense.activeBranch === e && (a.suspense.vnode.el = a.el = i, e = a), a === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Id = {}, $d = () => Object.create(Id), Pd = (e) => Object.getPrototypeOf(e) === Id;
function $f(e, t, n, i = !1) {
  const a = {}, r = $d();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ed(e, t, a, r);
  for (const o in e.propsOptions[0])
    o in a || (a[o] = void 0);
  n ? e.props = i ? a : /* @__PURE__ */ Wu(a) : e.type.props ? e.props = a : e.props = r, e.attrs = r;
}
function Pf(e, t, n, i) {
  const {
    props: a,
    attrs: r,
    vnode: { patchFlag: o }
  } = e, s = /* @__PURE__ */ Ee(a), [c] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || o > 0) && !(o & 16)
  ) {
    if (o & 8) {
      const l = e.vnode.dynamicProps;
      for (let u = 0; u < l.length; u++) {
        let p = l[u];
        if (Sr(e.emitsOptions, p))
          continue;
        const y = t[p];
        if (c)
          if (ze(r, p))
            y !== r[p] && (r[p] = y, f = !0);
          else {
            const $ = Kt(p);
            a[$] = ho(
              c,
              s,
              $,
              y,
              e,
              !1
            );
          }
        else
          y !== r[p] && (r[p] = y, f = !0);
      }
    }
  } else {
    Ed(e, t, a, r) && (f = !0);
    let l;
    for (const u in s)
      (!t || // for camelCase
      !ze(t, u) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((l = ni(u)) === u || !ze(t, l))) && (c ? n && // for camelCase
      (n[u] !== void 0 || // for kebab-case
      n[l] !== void 0) && (a[u] = ho(
        c,
        s,
        u,
        void 0,
        e,
        !0
      )) : delete a[u]);
    if (r !== s)
      for (const u in r)
        (!t || !ze(t, u)) && (delete r[u], f = !0);
  }
  f && Sn(e.attrs, "set", "");
}
function Ed(e, t, n, i) {
  const [a, r] = e.propsOptions;
  let o = !1, s;
  if (t)
    for (let c in t) {
      if (ea(c))
        continue;
      const f = t[c];
      let l;
      a && ze(a, l = Kt(c)) ? !r || !r.includes(l) ? n[l] = f : (s || (s = {}))[l] = f : Sr(e.emitsOptions, c) || (!(c in i) || f !== i[c]) && (i[c] = f, o = !0);
    }
  if (r) {
    const c = /* @__PURE__ */ Ee(n), f = s || He;
    for (let l = 0; l < r.length; l++) {
      const u = r[l];
      n[u] = ho(
        a,
        c,
        u,
        f[u],
        e,
        !ze(f, u)
      );
    }
  }
  return o;
}
function ho(e, t, n, i, a, r) {
  const o = e[n];
  if (o != null) {
    const s = ze(o, "default");
    if (s && i === void 0) {
      const c = o.default;
      if (o.type !== Function && !o.skipFactory && De(c)) {
        const { propsDefaults: f } = a;
        if (n in f)
          i = f[n];
        else {
          const l = ts(a);
          i = f[n] = c.call(
            null,
            t
          ), l();
        }
      } else
        i = c;
      a.ce && a.ce._setProp(n, i);
    }
    o[
      0
      /* shouldCast */
    ] && (r && !s ? i = !1 : o[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === ni(n)) && (i = !0));
  }
  return i;
}
function Ef(e, t, n = !1) {
  const i = t.propsCache, a = i.get(e);
  if (a)
    return a;
  const r = e.props, o = {}, s = [];
  if (!r)
    return Ve(e) && i.set(e, ui), ui;
  if (xe(r))
    for (let f = 0; f < r.length; f++) {
      const l = Kt(r[f]);
      Ls(l) && (o[l] = He);
    }
  else if (r)
    for (const f in r) {
      const l = Kt(f);
      if (Ls(l)) {
        const u = r[f], p = o[l] = xe(u) || De(u) ? { type: u } : Qe({}, u), y = p.type;
        let $ = !1, w = !0;
        if (xe(y))
          for (let C = 0; C < y.length; ++C) {
            const z = y[C], T = De(z) && z.name;
            if (T === "Boolean") {
              $ = !0;
              break;
            } else T === "String" && (w = !1);
          }
        else
          $ = De(y) && y.name === "Boolean";
        p[
          0
          /* shouldCast */
        ] = $, p[
          1
          /* shouldCastTrue */
        ] = w, ($ || ze(p, "default")) && s.push(l);
      }
    }
  const c = [o, s];
  return Ve(e) && i.set(e, c), c;
}
function Ls(e) {
  return e[0] !== "$" && !ea(e);
}
const Xo = (e) => e === "_" || e === "_ctx" || e === "$stable", Zo = (e) => xe(e) ? e.map(rn) : [rn(e)], Tf = (e, t, n) => {
  if (t._n)
    return t;
  const i = ne((...a) => Zo(t(...a)), n);
  return i._c = !1, i;
}, Td = (e, t, n) => {
  const i = e._ctx;
  for (const a in e) {
    if (Xo(a)) continue;
    const r = e[a];
    if (De(r))
      t[a] = Tf(a, r, i);
    else if (r != null) {
      const o = Zo(r);
      t[a] = () => o;
    }
  }
}, Ad = (e, t) => {
  const n = Zo(t);
  e.slots.default = () => n;
}, Md = (e, t, n) => {
  for (const i in t)
    (n || !Xo(i)) && (e[i] = t[i]);
}, Af = (e, t, n) => {
  const i = e.slots = $d();
  if (e.vnode.shapeFlag & 32) {
    const a = t._;
    a ? (Md(i, t, n), n && Fl(i, "_", a, !0)) : Td(t, i);
  } else t && Ad(e, t);
}, Mf = (e, t, n) => {
  const { vnode: i, slots: a } = e;
  let r = !0, o = He;
  if (i.shapeFlag & 32) {
    const s = t._;
    s ? n && s === 1 ? r = !1 : Md(a, t, n) : (r = !t.$stable, Td(t, a)), o = t;
  } else t && (Ad(e, t), o = { default: 1 });
  if (r)
    for (const s in a)
      !Xo(s) && o[s] == null && delete a[s];
}, ct = Df;
function Nf(e) {
  return Of(e);
}
function Of(e, t) {
  const n = gr();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: a,
    patchProp: r,
    createElement: o,
    createText: s,
    createComment: c,
    setText: f,
    setElementText: l,
    parentNode: u,
    nextSibling: p,
    setScopeId: y = pi,
    insertStaticContent: $
  } = e, w = (h, g, N, M = null, I = null, te = null, de = void 0, R = null, x = !!g.dynamicChildren) => {
    if (h === g)
      return;
    h && !di(h, g) && (M = Ie(h), W(h, I, te, !0), h = null), g.patchFlag === -2 && (x = !1, g.dynamicChildren = null), g.dynamicChildren && h && h.dynamicChildren && h.dynamicChildren.hasOnce && (g.dynamicChildren === ui && (g.dynamicChildren = []), g.dynamicChildren.hasOnce = !0);
    const { type: P, ref: re, shapeFlag: X } = g;
    switch (P) {
      case _r:
        C(h, g, N, M);
        break;
      case at:
        z(h, g, N, M);
        break;
      case Kr:
        h == null && T(g, N, M, de);
        break;
      case ve:
        G(
          h,
          g,
          N,
          M,
          I,
          te,
          de,
          R,
          x
        );
        break;
      default:
        X & 1 ? j(
          h,
          g,
          N,
          M,
          I,
          te,
          de,
          R,
          x
        ) : X & 6 ? Q(
          h,
          g,
          N,
          M,
          I,
          te,
          de,
          R,
          x
        ) : (X & 64 || X & 128) && P.process(
          h,
          g,
          N,
          M,
          I,
          te,
          de,
          R,
          x,
          Oe
        );
    }
    re != null && I ? ia(re, h && h.ref, te, g || h, !g) : re == null && h && h.ref != null && ia(h.ref, null, te, h, !0);
  }, C = (h, g, N, M) => {
    if (h == null)
      i(
        g.el = s(g.children),
        N,
        M
      );
    else {
      const I = g.el = h.el;
      g.children !== h.children && f(I, g.children);
    }
  }, z = (h, g, N, M) => {
    h == null ? i(
      g.el = c(g.children || ""),
      N,
      M
    ) : g.el = h.el;
  }, T = (h, g, N, M) => {
    [h.el, h.anchor] = $(
      h.children,
      g,
      N,
      M,
      h.el,
      h.anchor
    );
  }, U = ({ el: h, anchor: g }, N, M) => {
    let I;
    for (; h && h !== g; )
      I = p(h), i(h, N, M), h = I;
    i(g, N, M);
  }, H = ({ el: h, anchor: g }) => {
    let N;
    for (; h && h !== g; )
      N = p(h), a(h), h = N;
    a(g);
  }, j = (h, g, N, M, I, te, de, R, x) => {
    if (g.type === "svg" ? de = "svg" : g.type === "math" && (de = "mathml"), h == null)
      O(
        g,
        N,
        M,
        I,
        te,
        de,
        R,
        x
      );
    else {
      const P = h.el && h.el._isVueCE ? h.el : null;
      try {
        P && P._beginPatch(), J(
          h,
          g,
          I,
          te,
          de,
          R,
          x
        );
      } finally {
        P && P._endPatch();
      }
    }
  }, O = (h, g, N, M, I, te, de, R) => {
    let x, P;
    const { props: re, shapeFlag: X, transition: ee, dirs: fe } = h;
    if (x = h.el = o(
      h.type,
      te,
      re && re.is,
      re
    ), X & 8 ? l(x, h.children) : X & 16 && q(
      h.children,
      x,
      null,
      M,
      I,
      Wr(h, te),
      de,
      R
    ), fe && ai(h, null, M, "created"), L(x, h, h.scopeId, de, M), re) {
      for (const ye in re)
        ye !== "value" && !ea(ye) && r(x, ye, null, re[ye], te, M);
      "value" in re && r(x, "value", null, re.value, te), (P = re.onVnodeBeforeMount) && tn(P, M, h);
    }
    fe && ai(h, null, M, "beforeMount");
    const be = zf(I, ee);
    be ? ee.beforeEnter(x) : ee && !ee.persisted && (x[Rf] = !0), i(x, g, N), ((P = re && re.onVnodeMounted) || be || fe) && ct(() => {
      try {
        P && tn(P, M, h), be && ee.enter(x), fe && ai(h, null, M, "mounted");
      } finally {
      }
    }, I);
  }, L = (h, g, N, M, I) => {
    if (N && y(h, N), M)
      for (let te = 0; te < M.length; te++)
        y(h, M[te]);
    if (I) {
      let te = I.subTree;
      if (g === te || zd(te.type) && (te.ssContent === g || te.ssFallback === g)) {
        const de = I.vnode;
        L(
          h,
          de,
          de.scopeId,
          de.slotScopeIds,
          I.parent
        );
      }
    }
  }, q = (h, g, N, M, I, te, de, R, x = 0) => {
    for (let P = x; P < h.length; P++) {
      const re = h[P] = R ? wn(h[P]) : rn(h[P]);
      w(
        null,
        re,
        g,
        N,
        M,
        I,
        te,
        de,
        R
      );
    }
  }, J = (h, g, N, M, I, te, de) => {
    const R = g.el = h.el;
    let { patchFlag: x, dynamicChildren: P, dirs: re } = g;
    x |= h.patchFlag & 16;
    const X = h.props || He, ee = g.props || He;
    let fe;
    if (N && ri(N, !1), (fe = ee.onVnodeBeforeUpdate) && tn(fe, N, g, h), re && ai(g, h, N, "beforeUpdate"), N && ri(N, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    P && (!h.dynamicChildren || h.dynamicChildren.length !== P.length) && (x = 0, de = !1, P = null), (X.innerHTML && ee.innerHTML == null || X.textContent && ee.textContent == null) && l(R, ""), P ? Y(
      h.dynamicChildren,
      P,
      R,
      N,
      M,
      Wr(g, I),
      te
    ) : de || se(
      h,
      g,
      R,
      null,
      N,
      M,
      Wr(g, I),
      te,
      !1
    ), x > 0) {
      if (x & 16)
        K(R, X, ee, N, I);
      else if (x & 2 && X.class !== ee.class && r(R, "class", null, ee.class, I), x & 4 && r(R, "style", X.style, ee.style, I), x & 8) {
        const be = g.dynamicProps;
        for (let ye = 0; ye < be.length; ye++) {
          const Pe = be[ye], We = X[Pe], et = ee[Pe];
          (et !== We || Pe === "value") && r(R, Pe, We, et, I, N);
        }
      }
      x & 1 && h.children !== g.children && l(R, g.children);
    } else !de && P == null && K(R, X, ee, N, I);
    ((fe = ee.onVnodeUpdated) || re) && ct(() => {
      fe && tn(fe, N, g, h), re && ai(g, h, N, "updated");
    }, M);
  }, Y = (h, g, N, M, I, te, de) => {
    for (let R = 0; R < g.length; R++) {
      const x = h[R], P = g[R], re = x.el || ra(x), X = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        re && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (x.type === ve || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !di(x, P) || // - In the case of a component, it could contain anything.
        x.shapeFlag & 198) ? u(re) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          N
        )
      );
      w(
        x,
        P,
        X,
        null,
        M,
        I,
        te,
        de,
        !0
      );
    }
  }, K = (h, g, N, M, I) => {
    if (g !== N) {
      if (g !== He)
        for (const te in g)
          !ea(te) && !(te in N) && r(
            h,
            te,
            g[te],
            null,
            I,
            M
          );
      for (const te in N) {
        if (ea(te)) continue;
        const de = N[te], R = g[te];
        de !== R && te !== "value" && r(h, te, R, de, I, M);
      }
      "value" in N && r(h, "value", g.value, N.value, I);
    }
  }, G = (h, g, N, M, I, te, de, R, x) => {
    const P = g.el = h ? h.el : s(""), re = g.anchor = h ? h.anchor : s("");
    let { patchFlag: X, dynamicChildren: ee, slotScopeIds: fe } = g;
    fe && (R = R ? R.concat(fe) : fe), h == null ? (i(P, N, M), i(re, N, M), q(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      g.children || [],
      N,
      re,
      I,
      te,
      de,
      R,
      x
    )) : X > 0 && X & 64 && ee && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    h.dynamicChildren && h.dynamicChildren.length === ee.length ? (Y(
      h.dynamicChildren,
      ee,
      N,
      I,
      te,
      de,
      R
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (g.key != null || I && g === I.subTree) && Nd(
      h,
      g,
      !0
      /* shallow */
    )) : se(
      h,
      g,
      N,
      re,
      I,
      te,
      de,
      R,
      x
    );
  }, Q = (h, g, N, M, I, te, de, R, x) => {
    g.slotScopeIds = R, h == null ? g.shapeFlag & 512 ? I.ctx.activate(
      g,
      N,
      M,
      de,
      x
    ) : S(
      g,
      N,
      M,
      I,
      te,
      de,
      x
    ) : k(h, g, x);
  }, S = (h, g, N, M, I, te, de) => {
    const R = h.component = Ff(
      h,
      M,
      I
    );
    if (qo(h) && (R.ctx.renderer = Oe), Jf(R, !1, de), R.asyncDep) {
      if (I && I.registerDep(
        R,
        v,
        de,
        te
      ), !h.el) {
        const x = R.subTree = b(at);
        z(null, x, g, N), h.placeholder = x.el;
      }
    } else
      v(
        R,
        h,
        g,
        N,
        I,
        te,
        de
      );
  }, k = (h, g, N) => {
    const M = g.component = h.component;
    if (Cf(h, g, N))
      if (M.asyncDep && !M.asyncResolved) {
        g.el = h.el, g.placeholder = h.placeholder, E(M, g, N);
        return;
      } else
        M.next = g, M.update();
    else
      g.el = h.el, g.placeholder = h.placeholder, M.vnode = g;
  }, v = (h, g, N, M, I, te, de) => {
    const R = () => {
      if (h.isMounted) {
        let { next: X, bu: ee, u: fe, parent: be, vnode: ye } = h;
        {
          const Qt = Od(h);
          if (Qt) {
            X && (X.el = ye.el, E(h, X, de)), Qt.asyncDep.then(() => {
              const hn = () => {
                h.job.flags & 8 || (I && I.pendingBranch ? ct(hn, I) : P());
              };
              hn.flags = 48, ct(hn, I);
            });
            return;
          }
        }
        let Pe = X, We;
        ri(h, !1), X ? (X.el = ye.el, E(h, X, de)) : X = ye, ee && Dr(ee), (We = X.props && X.props.onVnodeBeforeUpdate) && tn(We, be, X, ye), ri(h, !0);
        const et = Os(h), Ut = h.subTree;
        h.subTree = et, w(
          Ut,
          et,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          u(
            Ut.el || ra(Ut)
          ),
          // anchor may have changed if it's in a fragment
          Ie(Ut),
          h,
          I,
          te
        ), X.el = et.el, Pe === null && If(h, et.el), fe && ct(fe, I), (We = X.props && X.props.onVnodeUpdated) && ct(
          () => tn(We, be, X, ye),
          I
        );
      } else {
        let X;
        const { el: ee, props: fe } = g, { bm: be, m: ye, parent: Pe, root: We, type: et } = h, Ut = Ti(g);
        ri(h, !1), be && Dr(be), !Ut && (X = fe && fe.onVnodeBeforeMount) && tn(X, Pe, g), ri(h, !0);
        {
          We.ce && We.ce._hasShadowRoot() && We.ce._injectChildStyle(
            et,
            h.parent ? h.parent.type : void 0
          );
          const Qt = h.subTree = Os(h);
          w(
            null,
            Qt,
            N,
            M,
            h,
            I,
            te
          ), g.el = Qt.el;
        }
        if (ye && ct(ye, I), !Ut && (X = fe && fe.onVnodeMounted)) {
          const Qt = g;
          ct(
            () => tn(X, Pe, Qt),
            I
          );
        }
        (g.shapeFlag & 256 || Pe && Ti(Pe.vnode) && Pe.vnode.shapeFlag & 256) && h.a && ct(h.a, I), h.isMounted = !0, g = N = M = null;
      }
    };
    h.scope.on();
    const x = h.effect = new Yl(R);
    h.scope.off();
    const P = h.update = x.run.bind(x), re = h.job = x.runIfDirty.bind(x);
    re.i = h, re.id = h.uid, x.scheduler = () => xr(re), ri(h, !0), P();
  }, E = (h, g, N) => {
    g.component = h;
    const M = h.vnode.props;
    h.vnode = g, h.next = null, Pf(h, g.props, M, N), Mf(h, g.children, N), An(), md(h), Mn();
  }, se = (h, g, N, M, I, te, de, R, x = !1) => {
    const P = h && h.children, re = h ? h.shapeFlag : 0, X = g.children, { patchFlag: ee, shapeFlag: fe } = g;
    if (ee > 0) {
      if (ee & 128) {
        B(
          P,
          X,
          N,
          M,
          I,
          te,
          de,
          R,
          x
        );
        return;
      } else if (ee & 256) {
        pe(
          P,
          X,
          N,
          M,
          I,
          te,
          de,
          R,
          x
        );
        return;
      }
    }
    fe & 8 ? (re & 16 && ke(P, I, te), X !== P && l(N, X)) : re & 16 ? fe & 16 ? B(
      P,
      X,
      N,
      M,
      I,
      te,
      de,
      R,
      x
    ) : ke(P, I, te, !0) : (re & 8 && l(N, ""), fe & 16 && q(
      X,
      N,
      M,
      I,
      te,
      de,
      R,
      x
    ));
  }, pe = (h, g, N, M, I, te, de, R, x) => {
    h = h || ui, g = g || ui;
    const P = h.length, re = g.length, X = Math.min(P, re);
    let ee;
    for (ee = 0; ee < X; ee++) {
      const fe = g[ee] = x ? wn(g[ee]) : rn(g[ee]);
      w(
        h[ee],
        fe,
        N,
        null,
        I,
        te,
        de,
        R,
        x
      );
    }
    P > re ? ke(
      h,
      I,
      te,
      !0,
      !1,
      X
    ) : q(
      g,
      N,
      M,
      I,
      te,
      de,
      R,
      x,
      X
    );
  }, B = (h, g, N, M, I, te, de, R, x) => {
    let P = 0;
    const re = g.length;
    let X = h.length - 1, ee = re - 1;
    for (; P <= X && P <= ee; ) {
      const fe = h[P], be = g[P] = x ? wn(g[P]) : rn(g[P]);
      if (di(fe, be))
        w(
          fe,
          be,
          N,
          null,
          I,
          te,
          de,
          R,
          x
        );
      else
        break;
      P++;
    }
    for (; P <= X && P <= ee; ) {
      const fe = h[X], be = g[ee] = x ? wn(g[ee]) : rn(g[ee]);
      if (di(fe, be))
        w(
          fe,
          be,
          N,
          null,
          I,
          te,
          de,
          R,
          x
        );
      else
        break;
      X--, ee--;
    }
    if (P > X) {
      if (P <= ee) {
        const fe = ee + 1, be = fe < re ? g[fe].el : M;
        for (; P <= ee; )
          w(
            null,
            g[P] = x ? wn(g[P]) : rn(g[P]),
            N,
            be,
            I,
            te,
            de,
            R,
            x
          ), P++;
      }
    } else if (P > ee)
      for (; P <= X; )
        W(h[P], I, te, !0), P++;
    else {
      const fe = P, be = P, ye = /* @__PURE__ */ new Map();
      for (P = be; P <= ee; P++) {
        const xt = g[P] = x ? wn(g[P]) : rn(g[P]);
        xt.key != null && ye.set(xt.key, P);
      }
      let Pe, We = 0;
      const et = ee - be + 1;
      let Ut = !1, Qt = 0;
      const hn = new Array(et);
      for (P = 0; P < et; P++) hn[P] = 0;
      for (P = fe; P <= X; P++) {
        const xt = h[P];
        if (We >= et) {
          W(xt, I, te, !0);
          continue;
        }
        let en;
        if (xt.key != null)
          en = ye.get(xt.key);
        else
          for (Pe = be; Pe <= ee; Pe++)
            if (hn[Pe - be] === 0 && di(xt, g[Pe])) {
              en = Pe;
              break;
            }
        en === void 0 ? W(xt, I, te, !0) : (hn[en - be] = P + 1, en >= Qt ? Qt = en : Ut = !0, w(
          xt,
          g[en],
          N,
          null,
          I,
          te,
          de,
          R,
          x
        ), We++);
      }
      const xs = Ut ? Lf(hn) : ui;
      for (Pe = xs.length - 1, P = et - 1; P >= 0; P--) {
        const xt = be + P, en = g[xt], ws = g[xt + 1], Ss = xt + 1 < re ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          ws.el || ra(ws)
        ) : M;
        hn[P] === 0 ? w(
          null,
          en,
          N,
          Ss,
          I,
          te,
          de,
          R,
          x
        ) : Ut && (Pe < 0 || P !== xs[Pe] ? D(en, N, Ss, 2) : Pe--);
      }
    }
  }, D = (h, g, N, M, I = null) => {
    const { el: te, type: de, transition: R, children: x, shapeFlag: P } = h;
    if (P & 6) {
      D(h.component.subTree, g, N, M);
      return;
    }
    if (P & 128) {
      h.suspense.move(g, N, M);
      return;
    }
    if (P & 64) {
      de.move(h, g, N, Oe);
      return;
    }
    if (de === ve) {
      i(te, g, N);
      for (let X = 0; X < x.length; X++)
        D(x[X], g, N, M);
      i(h.anchor, g, N);
      return;
    }
    if (de === Kr) {
      U(h, g, N);
      return;
    }
    if (M !== 2 && P & 1 && R)
      if (M === 0)
        R.persisted && !te[St] ? i(te, g, N) : (R.beforeEnter(te), i(te, g, N), ct(() => R.enter(te), I));
      else {
        const { leave: X, delayLeave: ee, afterLeave: fe } = R, be = () => {
          h.ctx.isUnmounted ? a(te) : i(te, g, N);
        }, ye = () => {
          const Pe = te._isLeaving || !!te[St];
          te._isLeaving && te[St](
            !0
            /* cancelled */
          ), R.persisted && !Pe ? be() : X(te, () => {
            be(), fe && fe();
          });
        };
        ee ? ee(te, be, ye) : ye();
      }
    else
      i(te, g, N);
  }, W = (h, g, N, M = !1, I = !1) => {
    const {
      type: te,
      props: de,
      ref: R,
      children: x,
      dynamicChildren: P,
      shapeFlag: re,
      patchFlag: X,
      dirs: ee,
      cacheIndex: fe,
      memo: be
    } = h;
    if ((X === -2 || P && P.hasOnce) && (I = !1), R != null && (An(), ia(R, null, N, h, !0), Mn()), fe != null && (!h.ctx || h.ctx === g) && (g.renderCache[fe] = void 0), re & 256 && g.ctx.deactivate(h))
      return;
    const ye = re & 1 && ee, Pe = !Ti(h);
    let We;
    if (Pe && (We = de && de.onVnodeBeforeUnmount) && tn(We, g, h), re & 6)
      he(h.component, N, M);
    else {
      if (re & 128) {
        h.suspense.unmount(N, M);
        return;
      }
      ye && ai(h, null, g, "beforeUnmount"), re & 64 ? h.type.remove(
        h,
        g,
        N,
        Oe,
        M
      ) : P && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !P.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (te !== ve || X > 0 && X & 64) ? ke(
        P,
        g,
        N,
        !1,
        !0
      ) : (te === ve && X & 384 || !I && re & 16) && ke(x, g, N), M && ae(h);
    }
    const et = be != null && fe == null;
    (Pe && (We = de && de.onVnodeUnmounted) || ye || et) && ct(() => {
      We && tn(We, g, h), ye && ai(h, null, g, "unmounted"), et && (h.el = null);
    }, N);
  }, ae = (h) => {
    const { type: g, el: N, anchor: M, transition: I } = h, te = g === ve;
    if (te && !I) {
      le(N, M);
      return;
    }
    if (g === Kr) {
      H(h), I && !I.persisted && I.afterLeave && I.afterLeave();
      return;
    }
    const de = te ? ha(h) : h, R = () => {
      te ? u(N) && le(N, M) : a(N), I && !I.persisted && I.afterLeave && I.afterLeave();
    };
    if (de && de.shapeFlag & 1 && I && !I.persisted) {
      const { leave: x, delayLeave: P } = I, re = de.el, X = () => x(re, R);
      P ? P(re, R, X) : X();
    } else
      R();
  }, le = (h, g) => {
    let N;
    for (; h !== g; )
      N = p(h), a(h), h = N;
    a(g);
  }, he = (h, g, N) => {
    const { bum: M, scope: I, job: te, subTree: de, um: R, m: x, a: P } = h;
    Rs(x), Rs(P), M && Dr(M), I.stop(), te ? (te.flags |= 8, W(de, h, g, N)) : de && (de.transition = h.vnode.transition, W(de, h, g, N)), R && ct(R, g);
    const re = () => {
      h.isUnmounted = !0;
    };
    re.flags = 16, ct(re, g);
  }, ke = (h, g, N, M = !1, I = !1, te = 0) => {
    for (let de = te; de < h.length; de++)
      W(h[de], g, N, M, I);
  }, Ie = (h) => {
    if (h.shapeFlag & 6)
      return Ie(h.component.subTree);
    if (h.shapeFlag & 128)
      return h.suspense.next();
    const g = p(h.anchor || h.el), N = g && g[cf];
    return N ? p(N) : g;
  }, _e = (h, g, N) => {
    const M = h && g._vnode ? void 0 : h && h.component ? h.component.uid : Bf();
    rf(() => {
      h == null ? g._vnode && W(g._vnode, null, null, !0) : w(
        g._vnode || null,
        h,
        g,
        null,
        null,
        null,
        N
      ), g._vnode = h;
    }, M);
  }, Oe = {
    p: w,
    um: W,
    m: D,
    r: ae,
    mt: S,
    mc: q,
    pc: se,
    pbc: Y,
    n: Ie,
    o: e
  };
  return {
    render: _e,
    hydrate: void 0,
    createApp: bf(_e)
  };
}
function Wr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ri({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function zf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Nd(e, t, n = !1) {
  const i = e.children, a = t.children;
  if (xe(i) && xe(a))
    for (let r = 0; r < i.length; r++) {
      const o = i[r];
      let s = a[r];
      s.shapeFlag & 1 && !s.dynamicChildren && ((s.patchFlag <= 0 || s.patchFlag === 32) && (s = a[r] = wn(a[r]), s.el = o.el), !n && s.patchFlag !== -2 && Nd(o, s)), s.type === _r && (s.patchFlag === -1 && (s = a[r] = wn(s)), s.el = o.el), s.type === at && !s.el && (s.el = o.el);
    }
}
function Lf(e) {
  const t = e.slice(), n = [0];
  let i, a, r, o, s;
  const c = e.length;
  for (i = 0; i < c; i++) {
    const f = e[i];
    if (f !== 0) {
      if (a = n[n.length - 1], e[a] < f) {
        t[i] = a, n.push(i);
        continue;
      }
      for (r = 0, o = n.length - 1; r < o; )
        s = r + o >> 1, e[n[s]] < f ? r = s + 1 : o = s;
      f < e[n[r]] && (r > 0 && (t[i] = n[r - 1]), n[r] = i);
    }
  }
  for (r = n.length, o = n[r - 1]; r-- > 0; )
    n[r] = o, o = t[o];
  return n;
}
function Od(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Od(t);
}
function Rs(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function ra(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return ra(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? ra(n.activeBranch) : null;
}
const zd = (e) => e.__isSuspense, Rf = /* @__PURE__ */ Symbol("_deferredEnter");
function Df(e, t) {
  t && t.pendingBranch ? xe(e) ? t.effects.push(...e) : t.effects.push(e) : af(e);
}
const ve = /* @__PURE__ */ Symbol.for("v-fgt"), _r = /* @__PURE__ */ Symbol.for("v-txt"), at = /* @__PURE__ */ Symbol.for("v-cmt"), Kr = /* @__PURE__ */ Symbol.for("v-stc"), Pn = [];
let Et = null;
function _(e = !1) {
  Pn.push(Et = e ? null : []);
}
function Qo() {
  Pn.pop(), Et = Pn[Pn.length - 1] || null;
}
let ka = 1;
function Qa(e, t = !1) {
  ka += e, e < 0 && Et && t && (Et.hasOnce = !0);
}
function Ld(e) {
  return e.dynamicChildren = ka > 0 ? Et || ui : null, Qo(), ka > 0 && Et && Et.push(e), e;
}
function A(e, t, n, i, a, r) {
  return Ld(
    d(
      e,
      t,
      n,
      i,
      a,
      r,
      !0
    )
  );
}
function $e(e, t, n, i, a) {
  return Ld(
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
function Di(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function di(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Rd = ({ key: e }) => e ?? null, Ha = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Fe(e) || /* @__PURE__ */ lt(e) || De(e) ? { i: vt, r: e, k: t, f: !!n } : e : null);
function d(e, t = null, n = null, i = 0, a = null, r = e === ve ? 0 : 1, o = !1, s = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Rd(t),
    ref: t && Ha(t),
    scopeId: kd,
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
    shapeFlag: r,
    patchFlag: i,
    dynamicProps: a,
    dynamicChildren: null,
    appContext: null,
    ctx: vt
  };
  return s ? (er(c, n), r & 128 && e.normalize(c)) : n && (c.shapeFlag |= Fe(n) ? 8 : 16), ka > 0 && // avoid a block node from tracking itself
  !o && // has current parent block
  Et && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Et.push(c), c;
}
const b = Uf;
function Uf(e, t = null, n = null, i = 0, a = null, r = !1) {
  if ((!e || e === hf) && (e = at), Di(e)) {
    const s = ei(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && er(s, n), ka > 0 && !r && Et && (s.shapeFlag & 6 ? Et[Et.indexOf(e)] = s : Et.push(s)), s.patchFlag = -2, s;
  }
  if (Gf(e) && (e = e.__vccOpts), t) {
    t = Vf(t);
    let { class: s, style: c } = t;
    s && !Fe(s) && (t.class = me(s)), Ve(c) && (/* @__PURE__ */ Jo(c) && !xe(c) && (c = Qe({}, c)), t.style = hr(c));
  }
  const o = Fe(e) ? 1 : zd(e) ? 128 : wr(e) ? 64 : Ve(e) ? 4 : De(e) ? 2 : 0;
  return d(
    e,
    t,
    n,
    i,
    a,
    o,
    r,
    !0
  );
}
function Vf(e) {
  return e ? /* @__PURE__ */ Jo(e) ? Qe({}, e) : Pd(e) ? Qe({}, e[jd] || e) : e : null;
}
function ei(e, t, n = !1, i = !1) {
  const { props: a, ref: r, patchFlag: o, children: s, transition: c } = e, f = t ? jf(a || {}, t) : a, l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Rd(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? xe(r) ? r.concat(Ha(t)) : [r, Ha(t)] : Ha(t)
    ) : r,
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
    patchFlag: t && e.type !== ve ? o === -1 ? 16 : o | 16 : o,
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
    ssContent: e.ssContent && ei(e.ssContent),
    ssFallback: e.ssFallback && ei(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && i && In(
    l,
    c.clone(l)
  ), l;
}
function Ce(e = " ", t = 0) {
  return b(_r, null, e, t);
}
function Z(e = "", t = !1) {
  return t ? (_(), $e(at, null, e)) : b(at, null, e);
}
function rn(e) {
  return e == null || typeof e == "boolean" ? b(at) : xe(e) ? b(
    ve,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Di(e) ? wn(e) : b(_r, null, String(e));
}
function wn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : ei(e);
}
function er(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (xe(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const a = t.default;
      a && (a._c && (a._d = !1), er(e, a()), a._c && (a._d = !0));
      return;
    } else {
      n = 32;
      const a = t._;
      !a && !Pd(t) ? t._ctx = vt : a === 3 && vt && (vt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (De(t)) {
    if (i & 65) {
      er(e, { default: t });
      return;
    }
    t = { default: t, _ctx: vt }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [Ce(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function jf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const a in i)
      if (a === "class")
        t.class !== i.class && (t.class = me([t.class, i.class]));
      else if (a === "style")
        t.style = hr([t.style, i.style]);
      else if (fr(a)) {
        const r = t[a], o = i[a];
        o && r !== o && !(xe(r) && r.includes(o)) ? t[a] = r ? [].concat(r, o) : o : o == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !pr(a) && (t[a] = o);
      } else a !== "" && (t[a] = i[a]);
  }
  return t;
}
function tn(e, t, n, i = null) {
  Zt(e, t, 7, [
    n,
    i
  ]);
}
const Hf = /* @__PURE__ */ Sd();
let Dd = 0;
function Bf() {
  return Dd;
}
function Ff(e, t, n) {
  const i = e.type, a = (t ? t.appContext : e.appContext) || Hf, r = {
    uid: Dd++,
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
    scope: new ql(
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
    propsOptions: Ef(i, a),
    emitsOptions: wf(i, a),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: He,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: He,
    data: He,
    props: He,
    attrs: He,
    slots: He,
    refs: He,
    setupState: He,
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = xf.bind(null, r), e.ce && e.ce(r), r;
}
let It = null;
const es = () => It || vt;
let tr, va;
{
  const e = gr(), t = (n, i) => {
    let a;
    return (a = e[n]) || (a = e[n] = []), a.push(i), (r) => {
      a.length > 1 ? a.forEach((o) => o(r)) : a[0](r);
    };
  };
  tr = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => It = n
  ), va = t(
    "__VUE_SSR_SETTERS__",
    (n) => ba = n
  );
}
const ts = (e) => {
  const t = It;
  return tr(e), e.scope.on(), () => {
    e.scope.off(), tr(t);
  };
}, Ds = () => {
  It && It.scope.off(), tr(null);
};
function Ud(e) {
  return e.vnode.shapeFlag & 4;
}
let ba = !1;
function Jf(e, t = !1, n = !1) {
  t && va(t);
  const { props: i, children: a } = e.vnode, r = Ud(e);
  $f(e, i, r, t), Af(e, a, n || t);
  const o = r ? Wf(e, t) : void 0;
  return t && va(!1), o;
}
function Wf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, kf);
  const { setup: i } = n;
  if (i) {
    An();
    const a = e.setupContext = i.length > 1 ? qf(e) : null, r = ts(e), o = Ia(
      i,
      e,
      0,
      [
        e.props,
        a
      ]
    ), s = Vl(o);
    if (Mn(), r(), (s || e.sp) && !Ti(e) && pf(e), s) {
      if (o.then(Ds, Ds), t)
        return o.then((c) => {
          va(!0);
          try {
            Us(e, c, t);
          } finally {
            va(!1);
          }
        }).catch((c) => {
          br(c, e, 0, void 0, !0), e.ssrRender = (f, l) => l("<!---->");
        });
      e.asyncDep = o;
    } else
      Us(e, o);
  } else
    Vd(e);
}
function Us(e, t, n) {
  De(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Ve(t) && (e.setupState = ud(t)), Vd(e);
}
function Vd(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || pi);
}
const jd = /* @__PURE__ */ Symbol(), Kf = {
  get(e, t) {
    return it(e, "get", ""), t === jd ? e : e[t];
  }
};
function qf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Kf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function ns(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ud(Ku(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in aa)
        return aa[n](e);
    },
    has(t, n) {
      return n in t || n in aa;
    }
  })) : e.proxy;
}
function Gf(e) {
  return De(e) && "__vccOpts" in e;
}
const ce = (e, t) => /* @__PURE__ */ Zu(e, t, ba);
function Hd(e, t, n) {
  try {
    Qa(-1);
    const i = arguments.length;
    return i === 2 ? Ve(t) && !xe(t) ? Di(t) ? b(e, null, [t]) : b(e, t) : b(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && Di(n) && (n = [n]), b(e, t, n));
  } finally {
    Qa(1);
  }
}
const Yf = "3.5.47";
/**
* @vue/runtime-dom v3.5.47
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ko;
const Vs = typeof window < "u" && window.trustedTypes;
if (Vs)
  try {
    ko = /* @__PURE__ */ Vs.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Bd = ko ? (e) => ko.createHTML(e) : (e) => e, Xf = "http://www.w3.org/2000/svg", Zf = "http://www.w3.org/1998/Math/MathML", bn = typeof document < "u" ? document : null, js = bn && /* @__PURE__ */ bn.createElement("template"), Qf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const a = t === "svg" ? bn.createElementNS(Xf, e) : t === "mathml" ? bn.createElementNS(Zf, e) : n ? bn.createElement(e, { is: n }) : bn.createElement(e);
    return e === "select" && i && i.multiple != null && a.setAttribute("multiple", i.multiple), a;
  },
  createText: (e) => bn.createTextNode(e),
  createComment: (e) => bn.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => bn.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, i, a, r) {
    const o = n ? n.previousSibling : t.lastChild;
    if (a && (a === r || a.nextSibling))
      for (; t.insertBefore(a.cloneNode(!0), n), !(a === r || !(a = a.nextSibling)); )
        ;
    else {
      js.innerHTML = Bd(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const s = js.content;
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
      o ? o.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, zn = "transition", qi = "animation", Ui = /* @__PURE__ */ Symbol("_vtc"), Fd = {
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
}, Jd = /* @__PURE__ */ Qe(
  {},
  bd,
  Fd
), ep = (e) => (e.displayName = "Transition", e.props = Jd, e), is = /* @__PURE__ */ ep(
  (e, { slots: t }) => Hd(ff, Wd(e), t)
), oi = (e, t = []) => {
  xe(e) ? e.forEach((n) => n(...t)) : e && e(...t);
}, Hs = (e) => e ? xe(e) ? e.some((t) => t.length > 1) : e.length > 1 : !1;
function Wd(e) {
  const t = {};
  for (const G in e)
    G in Fd || (t[G] = e[G]);
  if (e.css === !1)
    return t;
  const {
    name: n = "v",
    type: i,
    duration: a,
    enterFromClass: r = `${n}-enter-from`,
    enterActiveClass: o = `${n}-enter-active`,
    enterToClass: s = `${n}-enter-to`,
    appearFromClass: c = r,
    appearActiveClass: f = o,
    appearToClass: l = s,
    leaveFromClass: u = `${n}-leave-from`,
    leaveActiveClass: p = `${n}-leave-active`,
    leaveToClass: y = `${n}-leave-to`
  } = e, $ = tp(a), w = $ && $[0], C = $ && $[1], {
    onBeforeEnter: z,
    onEnter: T,
    onEnterCancelled: U,
    onLeave: H,
    onLeaveCancelled: j,
    onBeforeAppear: O = z,
    onAppear: L = T,
    onAppearCancelled: q = U
  } = t, J = (G, Q, S, k) => {
    G._enterResolve = void 0, G._enterCancelled = k, Dn(G, Q ? l : s), Dn(G, Q ? f : o), S && S();
  }, Y = (G, Q) => {
    G._leaveResolve = void 0, G._isLeaving = !1, Dn(G, u), Dn(G, y), Dn(G, p), Q && Q();
  }, K = (G) => (Q, S) => {
    const k = G ? L : T, v = () => {
      Q._enterResolve === v && J(Q, G, S);
    };
    Q._enterResolve = v, oi(k, [Q, v]), Bs(() => {
      Dn(Q, G ? c : r), Q._enterResolve === v && (nn(Q, G ? l : s), Hs(k) || Fs(Q, i, w, v));
    });
  };
  return Qe(t, {
    onBeforeEnter(G) {
      oi(z, [G]), nn(G, r), nn(G, o);
    },
    onBeforeAppear(G) {
      oi(O, [G]), nn(G, c), nn(G, f);
    },
    onEnter: K(!1),
    onAppear: K(!0),
    onLeave(G, Q) {
      G._isLeaving = !0;
      const S = () => {
        G._leaveResolve === S && Y(G, Q);
      };
      G._leaveResolve = S, nn(G, u), G._enterCancelled ? (nn(G, p), vo(G)) : (vo(G), nn(G, p)), Bs(() => {
        G._leaveResolve === S && (Dn(G, u), nn(G, y), Hs(H) || Fs(G, i, C, S));
      }), oi(H, [G, S]);
    },
    onEnterCancelled(G) {
      J(G, !1, void 0, !0), oi(U, [G]);
    },
    onAppearCancelled(G) {
      J(G, !0, void 0, !0), oi(q, [G]);
    },
    onLeaveCancelled(G) {
      Y(G), oi(j, [G]);
    }
  });
}
function tp(e) {
  if (e == null)
    return null;
  if (Ve(e))
    return [qr(e.enter), qr(e.leave)];
  {
    const t = qr(e);
    return [t, t];
  }
}
function qr(e) {
  return bu(e);
}
function nn(e, t) {
  t.split(/\s+/).forEach((n) => n && e.classList.add(n)), (e[Ui] || (e[Ui] = /* @__PURE__ */ new Set())).add(t);
}
function Dn(e, t) {
  t.split(/\s+/).forEach((i) => i && e.classList.remove(i));
  const n = e[Ui];
  n && (n.delete(t), n.size || (e[Ui] = void 0));
}
function Bs(e) {
  requestAnimationFrame(() => {
    requestAnimationFrame(e);
  });
}
let np = 0;
function Fs(e, t, n, i) {
  const a = e._endId = ++np, r = () => {
    a === e._endId && i();
  };
  if (n != null)
    return setTimeout(r, n);
  const { type: o, timeout: s, propCount: c } = Kd(e, t);
  if (!o)
    return i();
  const f = o + "end";
  let l = 0;
  const u = () => {
    e.removeEventListener(f, p), r();
  }, p = (y) => {
    y.target === e && ++l >= c && u();
  };
  setTimeout(() => {
    l < c && u();
  }, s + 1), e.addEventListener(f, p);
}
function Kd(e, t) {
  const n = window.getComputedStyle(e), i = ($) => (n[$] || "").split(", "), a = i(`${zn}Delay`), r = i(`${zn}Duration`), o = Js(a, r), s = i(`${qi}Delay`), c = i(`${qi}Duration`), f = Js(s, c);
  let l = null, u = 0, p = 0;
  t === zn ? o > 0 && (l = zn, u = o, p = r.length) : t === qi ? f > 0 && (l = qi, u = f, p = c.length) : (u = Math.max(o, f), l = u > 0 ? o > f ? zn : qi : null, p = l ? l === zn ? r.length : c.length : 0);
  const y = l === zn && /\b(?:transform|all)(?:,|$)/.test(
    i(`${zn}Property`).toString()
  );
  return {
    type: l,
    timeout: u,
    propCount: p,
    hasTransform: y
  };
}
function Js(e, t) {
  for (; e.length < t.length; )
    e = e.concat(e);
  return Math.max(...t.map((n, i) => Ws(n) + Ws(e[i])));
}
function Ws(e) {
  return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function vo(e) {
  return (e ? e.ownerDocument : document).body.offsetHeight;
}
function ip(e, t, n) {
  const i = e[Ui];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Ks = /* @__PURE__ */ Symbol("_vod"), qd = /* @__PURE__ */ Symbol("_vsh"), ap = /* @__PURE__ */ Symbol(""), rp = /(?:^|;)\s*display\s*:/;
function op(e, t, n) {
  const i = e.style, a = Fe(n);
  let r = !1;
  if (n && !a) {
    if (t)
      if (Fe(t))
        for (const o of t.split(";")) {
          const s = o.slice(0, o.indexOf(":")).trim();
          n[s] == null && Qi(i, s, "");
        }
      else
        for (const o in t)
          n[o] == null && Qi(i, o, "");
    for (const o in n) {
      o === "display" && (r = !0);
      const s = n[o];
      s != null ? lp(
        e,
        o,
        !Fe(t) && t ? t[o] : void 0,
        s
      ) || Qi(i, o, s) : Qi(i, o, "");
    }
  } else if (a) {
    if (t !== n) {
      const o = i[ap];
      o && (n += ";" + o), i.cssText = n, r = rp.test(n);
    }
  } else t && e.removeAttribute("style");
  Ks in e && ((!a || t !== n) && (e[Ks] = r ? i.display : ""), e[qd] && (i.display = "none"));
}
const Da = /\s*!important$/;
function Qi(e, t, n) {
  if (xe(n))
    n.forEach((i) => Qi(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    Da.test(n) ? e.setProperty(t, n.replace(Da, ""), "important") : e.setProperty(t, n);
  else {
    const i = sp(e, t);
    Da.test(n) ? e.setProperty(
      ni(i),
      n.replace(Da, ""),
      "important"
    ) : e[i] = n;
  }
}
const qs = ["Webkit", "Moz", "ms"], Gr = {};
function sp(e, t) {
  const n = Gr[t];
  if (n)
    return n;
  let i = Kt(t);
  if (i !== "filter" && i in e)
    return Gr[t] = i;
  i = Bl(i);
  for (let a = 0; a < qs.length; a++) {
    const r = qs[a] + i;
    if (r in e)
      return Gr[t] = r;
  }
  return t;
}
function lp(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Fe(i) && n === i;
}
const Gs = "http://www.w3.org/1999/xlink";
function Ys(e, t, n, i, a, r = Cu(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Gs, t.slice(6, t.length)) : e.setAttributeNS(Gs, t, n) : n == null || r && !Jl(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : Yt(n) ? String(n) : n
  );
}
function Xs(e, t, n, i, a) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Bd(n) : n);
    return;
  }
  const r = e.tagName;
  if (t === "value" && r !== "PROGRESS" && // custom elements may use _value internally
  !r.includes("-")) {
    const s = r === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (s !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let o = !1;
  if (n === "" || n == null) {
    const s = typeof e[t];
    s === "boolean" ? n = Jl(n) : n == null && s === "string" ? (n = "", o = !0) : s === "number" && (n = 0, o = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  o && e.removeAttribute(a || t);
}
function dp(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function cp(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const Zs = /* @__PURE__ */ Symbol("_vei");
function up(e, t, n, i, a = null) {
  const r = e[Zs] || (e[Zs] = {}), o = r[t];
  if (i && o)
    o.value = i;
  else {
    const [s, c] = mp(t);
    if (i) {
      const f = r[t] = kp(
        i,
        a
      );
      dp(e, s, f, c);
    } else o && (cp(e, s, o, c), r[t] = void 0);
  }
}
const fp = /(Once|Passive|Capture)$/, pp = /^on:?(?:Once|Passive|Capture)$/;
function mp(e) {
  let t, n;
  for (; (n = e.match(fp)) && !pp.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : ni(e.slice(2)), t];
}
let Yr = 0;
const gp = /* @__PURE__ */ Promise.resolve(), hp = () => Yr || (gp.then(() => Yr = 0), Yr = Date.now());
function kp(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const a = n.value;
    if (xe(a)) {
      const r = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        r.call(i), i._stopped = !0;
      };
      const o = a.slice(), s = [i];
      for (let c = 0; c < o.length && !i._stopped; c++) {
        const f = o[c];
        f && Zt(
          f,
          t,
          5,
          s
        );
      }
    } else
      Zt(
        a,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = hp(), n;
}
const Qs = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, vp = (e, t, n, i, a, r) => {
  const o = a === "svg";
  t === "class" ? ip(e, i, o) : t === "style" ? op(e, n, i) : fr(t) ? pr(t) || up(e, t, n, i, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : bp(e, t, i, o)) ? (Xs(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Ys(e, t, i, o, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (yp(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Fe(i))) ? Xs(e, Kt(t), i, r, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), Ys(e, t, i, o));
};
function bp(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Qs(t) && De(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const a = e.tagName;
    if (a === "IMG" || a === "VIDEO" || a === "CANVAS" || a === "SOURCE")
      return !1;
  }
  return Qs(t) && Fe(n) ? !1 : t in e;
}
function yp(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = Kt(t);
  return Array.isArray(n) ? n.some((a) => Kt(a) === i) : Object.keys(n).some((a) => Kt(a) === i);
}
const Gd = /* @__PURE__ */ new WeakMap(), Yd = /* @__PURE__ */ new WeakMap(), nr = /* @__PURE__ */ Symbol("_moveCb"), el = /* @__PURE__ */ Symbol("_enterCb"), bo = /* @__PURE__ */ new WeakMap(), xp = (e) => (delete e.props.mode, e), wp = /* @__PURE__ */ xp({
  name: "TransitionGroup",
  props: /* @__PURE__ */ Qe({}, Jd, {
    tag: String,
    moveClass: String
  }),
  setup(e, { slots: t }) {
    const n = es(), i = vd();
    let a, r, o, s;
    const c = () => (s === void 0 && (s = a.length > 0 && Tp(
      a[0].el,
      n.vnode.el,
      tl(e)
    )), s);
    return gf(() => {
      if (bo.delete(n), !c()) {
        a = [], o = void 0;
        return;
      }
      const f = tl(e);
      a.forEach(_p);
      const l = o && Ep(o, n.vnode.el);
      o = void 0, a.forEach((p) => Cp(p, l));
      const u = a.filter(Ip);
      vo(n.vnode.el), u.forEach((p) => {
        const y = p.el, $ = y.style;
        nn(y, f), $.transform = $.webkitTransform = $.transitionDuration = "";
        const w = y[nr] = (C) => {
          C && C.target !== y || (!C || C.propertyName.endsWith("transform")) && (y.removeEventListener("transitionend", w), y[nr] = null, Dn(y, f));
        };
        y.addEventListener("transitionend", w);
      }), a = [];
    }), () => {
      const f = /* @__PURE__ */ Ee(e), l = Wd(f);
      let u = f.tag || ve;
      if (a = [], s = void 0, r)
        for (let p = 0; p < r.length; p++) {
          const y = r[p];
          y.el && y.el instanceof Element && // Hidden v-show nodes have no previous layout box to animate from.
          !y.el[qd] && (a.push(y), In(
            y,
            ga(
              y,
              l,
              i,
              n
            )
          ), Gd.set(y, Cr(y.el)));
        }
      r = t.default ? Ko(t.default()) : [];
      for (let p = 0; p < r.length; p++) {
        const y = r[p];
        y.key != null && In(
          y,
          ga(y, l, i, n)
        );
      }
      return a.length && (o = $p(n), bo.set(n, c)), b(u, null, r);
    };
  }
}), Sp = wp;
function _p(e) {
  const t = e.el;
  t[nr] && t[nr](), t[el] && t[el]();
}
function tl(e) {
  return e.moveClass || `${e.name || "v"}-move`;
}
function Cp(e, t) {
  Yd.set(e, Cr(e.el, t));
}
function Ip(e) {
  const t = Gd.get(e), n = Yd.get(e), i = t.left - n.left, a = t.top - n.top;
  if (i || a) {
    const r = e.el, o = r.style, s = r.getBoundingClientRect();
    let c = 1, f = 1;
    return r.offsetWidth && (c = s.width / r.offsetWidth), r.offsetHeight && (f = s.height / r.offsetHeight), (!Number.isFinite(c) || c === 0) && (c = 1), (!Number.isFinite(f) || f === 0) && (f = 1), Math.abs(c - 1) < 0.01 && (c = 1), Math.abs(f - 1) < 0.01 && (f = 1), o.transform = o.webkitTransform = `translate(${i / c}px,${a / f}px)`, o.transitionDuration = "0s", e;
  }
}
function Cr(e, t) {
  const n = e.getBoundingClientRect();
  return {
    left: n.left - (t ? t.left : 0),
    top: n.top - (t ? t.top : 0)
  };
}
function $p(e) {
  let t;
  for (let n = e.parent; n; n = n.parent) {
    const i = bo.get(n);
    if (i) {
      const a = Pp(n.vnode.el, e.vnode.el);
      a && (t || (t = [])).push(
        Qe(Cr(a), { item: a, willMove: i })
      );
    }
  }
  return t;
}
function Pp(e, t) {
  const n = e.nodeType === 1 ? e : e.parentNode;
  for (; t && t.parentNode !== n; )
    t = t.parentNode;
  if (t && t.nodeType === 1)
    return t;
}
function Ep(e, t) {
  const n = e.find((i) => i.willMove() && i.item.contains(t));
  return n && Cr(n.item, n);
}
function Tp(e, t, n) {
  const i = e.cloneNode(), a = e[Ui];
  a && a.forEach((s) => {
    s.split(/\s+/).forEach((c) => c && i.classList.remove(c));
  }), n.split(/\s+/).forEach((s) => s && i.classList.add(s)), i.style.display = "none";
  const r = t.nodeType === 1 ? t : t.parentNode;
  r.appendChild(i);
  const { hasTransform: o } = Kd(i);
  return r.removeChild(i), o;
}
const Ap = ["ctrl", "shift", "alt", "meta"], Mp = {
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
  exact: (e, t) => Ap.some((n) => e[`${n}Key`] && !t.includes(n))
}, Ge = (e, t) => {
  if (!e) return e;
  const n = e._withMods || (e._withMods = {}), i = t.join(".");
  return n[i] || (n[i] = ((a, ...r) => {
    for (let o = 0; o < t.length; o++) {
      const s = Mp[t[o]];
      if (s && s(a, t)) return;
    }
    return e(a, ...r);
  }));
}, Np = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Gn = (e, t) => {
  const n = e._withKeys || (e._withKeys = {}), i = t.join("."), a = n[i];
  if (a) return a;
  const r = t.some((o) => o === "left" || o === "right");
  return n[i] = ((o) => {
    if (!("key" in o))
      return r ? e(o) : void 0;
    const s = ni(o.key);
    if (t.some(
      (c) => c === s || Np[c] === s
    ))
      return e(o);
  });
}, Op = /* @__PURE__ */ Qe({ patchProp: vp }, Qf);
let nl;
function zp() {
  return nl || (nl = Nf(Op));
}
const Xd = ((...e) => {
  const t = zp().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const a = Rp(i);
    if (!a) return;
    const r = t._component;
    !De(r) && !r.render && !r.template && (r.template = a.innerHTML), a.nodeType === 1 && (a.textContent = "");
    const o = n(a, !1, Lp(a));
    return a instanceof Element && (a.removeAttribute("v-cloak"), a.setAttribute("data-v-app", "")), o;
  }, t;
});
function Lp(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Rp(e) {
  return Fe(e) ? document.querySelector(e) : e;
}
function oa(e, t) {
  if (!t) return [];
  const n = [];
  for (let i = e.indexOf(t); i >= 0; i = e.indexOf(t, i + 1)) n.push(i);
  return n;
}
function Ba(e, t) {
  return (e.slice(0, t).match(/\n[\t ]*\n/g) ?? []).length;
}
function $a(e, t, n) {
  if (!Number.isInteger(t) || !Number.isInteger(n) || t < 0 || n <= t || n > e.length) throw new Error("选句范围无效");
  const i = e.slice(t, n);
  return {
    exact: i,
    prefix: e.slice(Math.max(0, t - 32), t),
    suffix: e.slice(n, n + 32),
    occurrenceIndex: oa(e, i).indexOf(t),
    paragraphIndex: Ba(e, t)
  };
}
const st = (e) => e.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function as(e, t) {
  const n = new Uint32Array(t.length + 1);
  for (const i of e) {
    let a = 0;
    for (let r = 1; r <= t.length; r++) {
      const o = n[r];
      n[r] = i === t[r - 1] ? a + 1 : Math.max(n[r], n[r - 1]), a = o;
    }
  }
  return n[t.length];
}
function Zd(e, t) {
  if (e === t) return e ? 1 : 0;
  if (e.length < 2 || t.length < 2) return 0;
  const n = /* @__PURE__ */ new Map();
  for (let a = 1; a < e.length; a++) {
    const r = e.slice(a - 1, a + 1);
    n.set(r, (n.get(r) ?? 0) + 1);
  }
  let i = 0;
  for (let a = 1; a < t.length; a++) {
    const r = t.slice(a - 1, a + 1), o = n.get(r) ?? 0;
    o > 0 && (i++, n.set(r, o - 1));
  }
  return 2 * i / (e.length + t.length - 2);
}
function ir(e, t) {
  return e = st(e), t = st(t), !e || !t ? 0 : (Zd(e, t) + 2 * as(e, t) / (e.length + t.length)) / 2;
}
function il(e, t) {
  if (e = st(e), t = st(t), !e || !t) return 0;
  const n = Zd(e, t), i = as(e, t), a = (n + 2 * i / (e.length + t.length)) / 2;
  return e.length >= 3 && t.length <= e.length * 2.5 && i / e.length >= 0.9 ? Math.max(a, 0.75 + n * 0.15) : a;
}
const Dp = /不得不|不禁|不由|不断|不停|不止|不觉|不仅|不但|不料|不愧|不凡|不错|不甘|不舍/g;
function ya(e) {
  return /没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|\b(?:not|no|never|neither|without|hardly|barely)\b|n['’]t\b/i.test(e.replace(Dp, (t) => " ".repeat(t.length)));
}
function Xr(e, t) {
  const n = e.slice(0, t).split(/[。！？!?；;，,\n.]/u).at(-1) ?? "", i = n.match(/\S+/g) ?? [];
  return ya(/[a-z]/i.test(n) ? i.slice(-3).join(" ") : n.slice(-8));
}
function ar(e, t) {
  const n = e.toLowerCase(), i = t.toLowerCase();
  return oa(n, i).filter((a) => !/^[a-z0-9]/i.test(i) || !/[\p{L}\p{N}_]/u.test(n[a - 1] ?? "") && !/[\p{L}\p{N}_]/u.test(n[a + i.length] ?? ""));
}
function Up(e, t) {
  const n = [e.text, ...e.aliases ?? []].map((i) => i.trim()).filter(Boolean);
  if (e.role === "subject")
    for (const i of t.characters ?? []) {
      const a = [i.name, ...i.aliases].filter(Boolean);
      a.some((r) => n.some((o) => st(o) === st(r))) && n.push(...a);
    }
  return e.negated && n.push(...n.map((i) => i.replace(/^(?:没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|(?:not|no|never|without)\s+)/i, "").trim()).filter(Boolean)), [...new Set(n)];
}
function Vp(e, t, n, i) {
  var l;
  let a = !1;
  for (const u of t)
    for (const p of ar(n, u)) {
      if (Xr(i, p) === !!e.negated) return { unit: e, score: 1 };
      a = !0;
    }
  if (a) return { unit: e, score: 0, reason: "negated" };
  if (e.role === "subject") return { unit: e, score: 0, reason: "missing" };
  for (const u of t) {
    const p = u.replace(/微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然|十分|非常|有些|稍微/g, "");
    if (p === u || st(p).length < 2) continue;
    const y = ar(n, p);
    if (y.some(($) => Xr(i, $) === !!e.negated)) return { unit: e, score: 0.85 };
    if (y.length) return { unit: e, score: 0, reason: "negated" };
  }
  let r = 0, o = !1;
  const s = Array.from({ length: n.length }, (u, p) => st(n[p])), c = /* @__PURE__ */ new Map(), f = s.join("");
  for (const u of f) c.set(u, (c.get(u) ?? 0) + 1);
  for (const u of t) {
    const p = st(u);
    if (p.length < 3) continue;
    const y = u.replace(/^(?:微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然)+/g, ""), $ = e.role === "action" ? ((l = y.match(/^[a-z]+/i)) == null ? void 0 : l[0].toLowerCase()) ?? st(y).slice(0, 2) : "";
    if ($ && !f.includes($)) continue;
    const w = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
    for (const T of p) w.set(T, (w.get(T) ?? 0) + 1);
    let z = 0;
    for (const [T, U] of w) z += Math.min(U, c.get(T) ?? 0);
    if (!(z / p.length < 0.7)) {
      for (let T = 1; T < p.length; T++) {
        const U = p.slice(T - 1, T + 1);
        C.set(U, (C.get(U) ?? 0) + 1);
      }
      for (let T = 0; T < n.length; T++) {
        const U = new Uint32Array(p.length + 1), H = /* @__PURE__ */ new Map();
        let j = 0, O = "";
        for (let L = 1; L <= Math.min(p.length * 2 + 2, n.length - T); L++) {
          const q = n[T + L - 1];
          if (/[。！？!?；;\n]/u.test(q)) break;
          const J = s[T + L - 1];
          for (const S of J) {
            if (O.length) {
              const v = O.at(-1) + S, E = H.get(v) ?? 0;
              E < (C.get(v) ?? 0) && j++, H.set(v, E + 1);
            }
            O += S;
            let k = 0;
            for (let v = 1; v <= p.length; v++) {
              const E = U[v];
              U[v] = S === p[v - 1] ? k + 1 : Math.max(U[v], U[v - 1]), k = E;
            }
          }
          if (O.length < Math.max(2, p.length - 2) || $ && !O.includes($)) continue;
          const Y = U[p.length] / p.length, K = (Y + 2 * j / (p.length + O.length - 2)) / 2;
          if (Y < 0.7 || K < 0.66) continue;
          const G = Math.min(0.9, K), Q = (Xr(i, T) || ya(i.slice(T, T + L))) !== !!e.negated;
          (G > r || G === r && o && !Q) && (r = G, o = Q);
        }
      }
    }
  }
  return o ? { unit: e, score: 0, reason: "negated" } : { unit: e, score: r, reason: r ? "changed" : "missing" };
}
function jp(e, t, n) {
  const i = (e.semanticUnits ?? []).filter((s) => s.weight > 0 && Number.isFinite(s.weight) && s.text.trim()).map((s) => ({ unit: s, terms: Up(s, n) })), a = i.filter(({ unit: s }) => ["subject", "object"].includes(s.role) && !s.negated).flatMap(({ terms: s }) => s);
  a.push(...(n.characters ?? []).flatMap((s) => [s.name, ...s.aliases]));
  let r = t;
  const o = new Set(a.filter((s) => s.length > 1 && ya(s)));
  if (o.size) {
    const s = new Int32Array(t.length + 1), c = t.split("");
    for (const l of o) for (const u of ar(t, l))
      s[u] = s[u] + 1, s[u + l.length] = s[u + l.length] - 1;
    let f = 0;
    for (let l = 0; l < c.length; l++)
      f += s[l], f && (c[l] = " ");
    r = c.join("");
  }
  return { units: i, polarityText: r };
}
function al(e, t, n, i) {
  const a = t.slice(n, i), r = e.polarityText.slice(n, i);
  return e.units.map(({ unit: o, terms: s }) => Vp(o, s, a, r));
}
function Hp(e, t, n) {
  const i = e.semanticDismissedQuote === t;
  if (t === e.exact) return { semanticStatus: "intact", retentionScore: 1, driftedUnits: [], driftDismissed: i };
  const a = n();
  if (!a.length) {
    const u = st(e.exact), p = st(t), y = u ? as(u, p) / u.length : 0, $ = ya(e.exact) !== ya(t), w = y === 1 ? Math.max(0.7, ir(u, p)) : ir(u, p) * y ** 2, C = $ ? 0 : w, z = $ || C < 0.55;
    return {
      semanticStatus: z ? "drifted" : "preserved",
      retentionScore: C,
      driftDismissed: i,
      driftedUnits: z ? [{ role: "state", text: e.exact, weight: 1, score: C, reason: $ ? "negated" : "changed" }] : []
    };
  }
  const r = a.reduce((u, p) => u + p.unit.weight, 0), o = Math.min(1, a.reduce((u, p) => u + p.score * p.unit.weight / r, 0)), s = a.filter((u) => u.unit.role === "subject").sort((u, p) => p.unit.weight - u.unit.weight)[0], c = a.some((u) => u.score < 0.5 && (u.unit.weight / r >= 0.2 || u === s)), f = a.some((u) => u.reason === "negated" && (u.unit.weight / r >= 0.2 || ["subject", "action", "state"].includes(u.unit.role)));
  return {
    semanticStatus: o < 0.65 || c || f ? "drifted" : "preserved",
    retentionScore: o,
    driftDismissed: i,
    driftedUnits: a.filter((u) => u.score < 0.65).map((u) => ({ ...u.unit, score: u.score, reason: u.reason ?? "missing" }))
  };
}
function rl(e, t) {
  if (!t) return [];
  let n = new Uint32Array(e.length + 1), i = Uint32Array.from({ length: e.length + 1 }, (r, o) => o);
  for (let r = 1; r <= t.length; r++) {
    const o = new Uint32Array(e.length + 1), s = new Uint32Array(e.length + 1);
    o[0] = r;
    for (let c = 1; c <= e.length; c++) {
      const f = n[c - 1] + (t[r - 1] === e[c - 1] ? 0 : 1), l = n[c] + 1, u = o[c - 1] + 1;
      o[c] = Math.min(f, l, u), s[c] = o[c] === f ? i[c - 1] : o[c] === l ? i[c] : s[c - 1];
    }
    n = o, i = s;
  }
  const a = [];
  for (let r = 1; r <= e.length; r++) {
    const o = 1 - n[r] / t.length;
    o >= 0.8 && r > i[r] && a.push({ start: i[r], end: r, score: o });
  }
  return a;
}
function Fa(e) {
  return (e.match(/\n[\t ]*\n/g) ?? []).length;
}
function Zr(e, t, n, i) {
  const a = [];
  return t.prefix && a.push(ir(t.prefix, e.slice(Math.max(0, n - t.prefix.length), n))), t.suffix && a.push(ir(t.suffix, e.slice(i, i + t.suffix.length))), a.length ? a.reduce((r, o) => r + o, 0) / a.length : 0;
}
function Bp(e, t, n, i) {
  const a = t.exact.at(-1);
  if (!a || !/[。！？!?；;，,.]/.test(a) || e[i - 1] === a) return i;
  const r = e.lastIndexOf(a, i - 1);
  return r >= n && i - r <= 3 && /^[\s。！？!?；;，,.]*$/u.test(e.slice(r + 1, i)) ? r + 1 : i;
}
function ol(e, t) {
  e.sort((i, a) => a.score - i.score || i.start - a.start);
  const n = e[0];
  if (!(!n || e.some((i) => (i.end <= n.start || i.start >= n.end) && n.score - i.score < t)))
    return n;
}
function Fp(e, t, n) {
  const i = st(t.exact), a = new Set(i), r = /* @__PURE__ */ new Set();
  for (let H = 1; H < i.length; H++) r.add(i.slice(H - 1, H + 1));
  const o = [...e.matchAll(/[^。！？!?；;，,.\n]+[。！？!?；;，,.]?/g)], s = [0], c = [0], f = [0], l = [], u = [...e.matchAll(/\n[\t ]*\n/g)].map((H) => H.index);
  let p = 0;
  for (const H of o) {
    for (; p < u.length && u[p] < H.index; ) p++;
    l.push(p);
    const j = st(H[0]);
    let O = 0, L = 0;
    for (let q = 0; q < j.length; q++)
      a.has(j[q]) && O++, q && r.has(j.slice(q - 1, q + 1)) && L++;
    s.push(s.at(-1) + j.length), c.push(c.at(-1) + O), f.push(f.at(-1) + L);
  }
  const y = n.units.map(({ terms: H }) => {
    const j = new Uint32Array(e.length + 1);
    for (const J of H) for (const Y of ar(e, J)) j[Y] = j[Y] + 1;
    const O = [0];
    let L = 0, q = 0;
    for (const J of o) {
      for (; L < J.index + J[0].length; ) q += j[L++];
      O.push(q);
    }
    return O;
  }), $ = n.units.reduce((H, { unit: j }) => H + j.weight, 0), w = Fa(t.exact), C = Math.max(64, t.exact.length * 2 + 24), z = [0, 0.5, 0.75, 1, 1.25, 1.6, 2], T = z.map(() => 0), U = [];
  for (let H = 0; H < o.length; H++) {
    const j = o[H].index, O = /* @__PURE__ */ new Set();
    for (let L = 0; L < z.length; L++) {
      let q = Math.max(H, T[L]);
      for (; q + 1 < o.length && s[q + 1] - s[H] < i.length * z[L] && l[q + 1] - l[H] <= w && o[q + 1].index + o[q + 1][0].length - j <= C; ) q++;
      if (T[L] = q, O.has(q)) continue;
      O.add(q);
      const J = o[q].index + o[q][0].length;
      if (J - j > C || l[q] - l[H] > w) continue;
      const Y = s[q + 1] - s[H], K = f[q + 1] - f[H];
      let G = 0;
      for (let E = 0; E < y.length; E++) y[E][q + 1] > y[E][H] && (G += n.units[E].unit.weight);
      if (!K && !G) continue;
      const Q = Math.min(1, 2 * K / Math.max(1, i.length + Y - 2)), S = (c[q + 1] - c[H]) / Math.max(1, i.length + Y), k = $ ? G / $ / (1 + Math.abs(Y - i.length) / Math.max(1, i.length) * 0.25) : 0, v = Math.max(Q + S * 0.15, k);
      U.length === 24 && v < U.at(-1).score || (U.push({ start: j, end: J, score: v }), U.sort((E, se) => se.score - E.score || E.start - se.start), U.length > 24 && U.pop());
    }
  }
  return U;
}
function Vi(e, t, n = {}) {
  const i = { status: "orphaned" }, a = Fa(t.exact);
  let r;
  const o = () => r ?? (r = jp(t, e, n)), s = (U, H, j, O, L) => {
    const q = e.slice(H, j);
    return {
      status: U,
      start: H,
      end: j,
      paragraphIndex: Ba(e, H),
      matchedText: q,
      confidence: O,
      ...Hp(t, q, () => L ?? al(o(), e, H, j))
    };
  }, c = oa(e, t.exact), f = t.prefix.length + t.suffix.length;
  let l;
  if (c.length) {
    const U = c.map((L) => ({ start: L, score: (t.prefix && e.slice(0, L).endsWith(t.prefix) ? t.prefix.length : 0) + (t.suffix && e.slice(L + t.exact.length).startsWith(t.suffix) ? t.suffix.length : 0) })), H = Math.max(...U.map((L) => L.score)), j = U.filter((L) => L.score === H), O = j.length === 1 ? j[0] : j.find((L) => L.start === c[t.occurrenceIndex]);
    if (O && H === f) return s("exact", O.start, O.start + t.exact.length, 1);
    O && H > 0 && (l = O);
  }
  if (t.prefix && t.suffix && e.includes(t.prefix + t.suffix) || !t.prefix && t.suffix && e.startsWith(t.suffix) || t.prefix && !t.suffix && e.endsWith(t.prefix)) return i;
  if (t.prefix && t.suffix) {
    const U = [], H = oa(e, t.suffix);
    for (const j of oa(e, t.prefix)) {
      const O = j + t.prefix.length;
      for (const L of H)
        if (L > O && U.push([O, L]), U.length > 1) return i;
    }
    if (U.length === 1) {
      const [j, O] = U[0];
      return Fa(e.slice(j, O)) <= a ? s("context", j, O, 0.98) : i;
    }
  }
  const u = rl(e, t.prefix), p = rl(e, t.suffix), y = [], $ = t.prefix ? u : [{ start: 0, end: 0, score: 1 }], w = t.suffix ? p : [{ start: e.length, end: e.length, score: 1 }];
  for (const U of $) for (const H of w) {
    const j = U.end, O = Bp(e, t, j, H.start), L = O - j;
    if (L <= 0 || L > Math.max(256, t.exact.length * 3 + 32) || Fa(e.slice(j, O)) > a || /[。！？!?；;]/u.test(t.exact.at(-1) ?? "") && !/[。！？!?；;]/u.test(e[O - 1] ?? "") || st(e.slice(j, O)).length < Math.max(1, Math.floor(st(t.exact).length / 4))) continue;
    const q = il(t.exact, e.slice(j, O));
    (!t.prefix || !t.suffix) && q < 0.5 || y.push({ start: j, end: O, score: (U.score + H.score) / 2 * 0.95 + q * 0.05 });
  }
  if (y.length) {
    const U = ol(y, 0.04);
    return U ? s("context", U.start, U.end, U.score) : i;
  }
  const C = l && c.length === 1 && Ba(e, l.start) === t.paragraphIndex;
  if (l && (C || Zr(e, t, l.start, l.start + t.exact.length) >= 0.8))
    return s("exact", l.start, l.start + t.exact.length, 0.92);
  const z = [];
  for (const U of Fp(e, t, o())) {
    const H = e.slice(U.start, U.end), j = il(t.exact, H), O = al(o(), e, U.start, U.end), L = O.reduce((S, k) => S + k.unit.weight, 0), q = L ? O.reduce((S, k) => S + k.score * k.unit.weight / L, 0) : 0, J = O.filter((S) => S.score >= 0.8), Y = J.length >= 2 && new Set(J.map((S) => S.unit.role)).size >= 2 && q >= 0.8 && !O.some((S) => S.unit.role === "subject" && S.score === 0);
    if (j < 0.64 && !Y) continue;
    const K = Zr(e, t, U.start, U.end);
    if (f && c.some((S) => S >= U.start && S + t.exact.length <= U.end && Zr(e, t, S, S + t.exact.length) < 0.8)) continue;
    const Q = Math.max(j, Y ? q * 0.8 + j * 0.2 : 0) * 0.94 + K * 0.05 + 0.01 / (1 + Math.abs(Ba(e, U.start) - t.paragraphIndex));
    Q >= 0.68 && z.push({ ...U, score: Q, matches: O });
  }
  const T = ol(z, 0.06);
  return T ? s("fuzzy", T.start, T.end, T.score, T.matches) : i;
}
function rr(...e) {
  return e.map((t) => (t == null ? void 0 : t.trim().replace(/^[,，\s]+|[,，\s]+$/g, "").replace(/(?:[,，]\s*){2,}/g, ", ")) ?? "").filter(Boolean).join(", ");
}
function xi(e, t = []) {
  const n = [...e];
  for (const i of t) {
    const a = i.name.trim().toLocaleLowerCase(), r = n.filter((o) => o.id !== i.id && o.name.trim().toLocaleLowerCase() !== a);
    n.splice(0, n.length, ...r, i);
  }
  return n;
}
function ki(e, t, n) {
  const i = t.replace(/^@/, "").trim().toLocaleLowerCase();
  return (n ? e.find((a) => a.id === n) : void 0) ?? e.find((a) => [a.name, ...a.aliases].some((r) => r.toLocaleLowerCase() === i));
}
function sl(e, t) {
  var n, i, a, r;
  return t === "natural" ? ((n = e == null ? void 0 : e.natural) == null ? void 0 : n.trim()) || ((i = e == null ? void 0 : e.tags) == null ? void 0 : i.trim()) || "" : ((a = e == null ? void 0 : e.tags) == null ? void 0 : a.trim()) || ((r = e == null ? void 0 : e.natural) == null ? void 0 : r.trim()) || "";
}
function Qd(e, t, n = "tags") {
  const i = t == null ? void 0 : t.trim();
  return rr(sl(e.staticTraits, n), i || sl(e.defaultDynamic, n));
}
function ll(e, t, n) {
  var a;
  const i = ki(t, e.name, e.cardId);
  return i ? Qd(i, e.dynamicOverride, n) : ((a = e.dynamicOverride) == null ? void 0 : a.trim()) || e.name;
}
function dl(e, t, n, i = [], a = /* @__PURE__ */ new Set()) {
  const r = t.flatMap((s) => [s.name, ...s.aliases]).filter(Boolean).sort((s, c) => c.length - s.length);
  if (!r.length) return e;
  const o = new RegExp("@(" + r.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/[A-Za-z0-9_]$/.test(s) ? "(?![A-Za-z0-9_])" : "")).join("|") + ")", "gi");
  return e.replace(o, (s, c) => {
    const f = ki(t, c);
    if (a.has(f.id)) return n === "natural" ? f.name : "";
    a.add(f.id);
    const l = i.find((u) => {
      var p;
      return ((p = ki(t, u.name, u.cardId)) == null ? void 0 : p.id) === f.id;
    });
    return Qd(f, l == null ? void 0 : l.dynamicOverride, n);
  });
}
const ec = /* @__PURE__ */ new Set([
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
]), Jp = /* @__PURE__ */ new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
function tc(e) {
  return !!(Jp.has(e.tagName) || e.hasAttribute("data-inkframe-ignore") || e.classList.contains("ink-floor-card-host") || e.classList.contains("ink-orphaned-zone"));
}
function Wp(e) {
  if (/\S/.test(e.data)) return !1;
  const t = e.parentElement;
  if (!t) return !1;
  for (const n of Array.from(t.children))
    if (!tc(n) && ec.has(n.tagName))
      return !0;
  return !1;
}
function Ja(e) {
  let t = "";
  const n = [];
  let i = 0, a = !1;
  const r = () => {
    a && (a = !1, t.length && (t.endsWith(`

`) || (t += t.endsWith(`
`) ? `
` : `

`, i += 1)));
  }, o = (s, c) => {
    if (s.nodeType === 3) {
      const u = s;
      if (!u.data.length || Wp(u)) return;
      r();
      const p = t.length;
      t += u.data, n.push({
        node: u,
        start: p,
        end: t.length,
        paragraphIndex: i
      });
      return;
    }
    if (s.nodeType !== 1) return;
    const f = s;
    if (!c && tc(f)) return;
    if (!c && f.tagName === "BR") {
      r(), t += `
`;
      return;
    }
    const l = !c && ec.has(f.tagName);
    l && t.length > 0 && (a = !0);
    for (const u of Array.from(f.childNodes))
      o(u, !1);
    l && t.length > 0 && (a = !0);
  };
  return o(e, !0), { text: t, segments: n };
}
function rt() {
  var e, t;
  return (t = (e = window.SillyTavern) == null ? void 0 : e.getContext) == null ? void 0 : t.call(e);
}
function Dt() {
  const e = rt();
  if (!e) throw new Error("SillyTavern 尚未就绪");
  return e;
}
function kt(e = Dt()) {
  var n, i, a;
  const t = ((n = e.getCurrentChatId) == null ? void 0 : n.call(e)) ?? e.chatId ?? "";
  if (e.groupId) return `group:${e.groupId}:${t}`;
  if (e.characterId !== void 0 && e.characterId !== null && e.characterId !== "") {
    const r = Number(e.characterId);
    return `char:${(Number.isInteger(r) ? (a = (i = e.characters) == null ? void 0 : i[r]) == null ? void 0 : a.avatar : void 0) || String(e.characterId)}:${t}`;
  }
  return t;
}
function rs(e = Dt()) {
  var t;
  return { ...(t = e.getRequestHeaders) == null ? void 0 : t.call(e), "Content-Type": "application/json" };
}
function Kp(e = Dt()) {
  var r;
  const t = e, n = t.chatCompletionSettings;
  if (t.mainApi && t.mainApi !== "openai") throw new Error("跟随酒馆主 API 需要选择聊天补全 API");
  if (!n || typeof n.chat_completion_source != "string") throw new Error("无法读取酒馆主 API 连接，请切换到独立提示词渠道");
  const i = (o) => typeof n[o] == "string" ? n[o] : "", a = ((r = t.getChatCompletionModel) == null ? void 0 : r.call(t)) || i("openai_model");
  if (!a) throw new Error("酒馆主 API 尚未选择模型");
  return { source: n.chat_completion_source, model: a, reverseProxy: i("reverse_proxy"), proxyPassword: i("proxy_password"), customUrl: i("custom_url"), customIncludeHeaders: i("custom_include_headers"), customIncludeBody: i("custom_include_body"), customExcludeBody: i("custom_exclude_body") };
}
class Ye extends Error {
  constructor(n) {
    super(n.message ?? n.userMessage, { cause: n.cause });
    kn(this, "code");
    kn(this, "userMessage");
    kn(this, "httpStatus");
    kn(this, "retryAfterSec");
    kn(this, "rawDetail");
    this.name = "BackendError", this.code = n.code, this.userMessage = n.userMessage, this.httpStatus = n.httpStatus, this.retryAfterSec = n.retryAfterSec, this.rawDetail = n.rawDetail;
  }
}
const Un = {
  portrait: { width: 832, height: 1216 },
  landscape: { width: 1216, height: 832 },
  square: { width: 1024, height: 1024 }
}, os = [
  "nai-diffusion-5-full",
  "nai-diffusion-5-full-medium",
  "nai-diffusion-5-curated",
  "nai-diffusion-4-5-full",
  "nai-diffusion-4-5-curated"
], ss = "lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page";
function ls(e, t, n) {
  if (e !== "custom") return { ...Un[e] };
  const i = (a) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(a) ? a : 1024) / 64) * 64));
  return { width: i(t), height: i(n) };
}
function ds(e, t, n, i = [], a = []) {
  var $, w;
  const r = xi(i, a), o = t.backendType === "nai" && (($ = t.naiParams) == null ? void 0 : $.useCharCaptions), s = t.backendType === "nai" && ((w = t.naiParams) == null ? void 0 : w.model) === "nai-diffusion-5-full-medium", c = /* @__PURE__ */ new Set(), f = e.characters.filter((C) => {
    var T;
    const z = ((T = ki(r, C.name, C.cardId)) == null ? void 0 : T.id) ?? C.name.toLocaleLowerCase();
    return c.has(z) ? !1 : (c.add(z), !0);
  });
  o || c.clear();
  const l = dl(e.basePrompt, r, t.promptMode, f, c), u = f.map((C) => {
    var z;
    return { positive: ll(C, r, t.promptMode), negative: s ? "" : ((z = C.negative) == null ? void 0 : z.trim()) ?? "" };
  }), p = o ? [] : f.filter((C) => {
    var T;
    const z = ((T = ki(r, C.name, C.cardId)) == null ? void 0 : T.id) ?? C.name.toLocaleLowerCase();
    return c.has(z) ? !1 : (c.add(z), !0);
  }).map((C) => ll(C, r, t.promptMode)), y = e.nlPrompt === void 0 ? void 0 : dl(e.nlPrompt, r, "natural", f);
  return {
    positive: rr(n.positivePrefix, rr(l, ...p), n.positiveSuffix),
    nl: y,
    negative: s ? ss : e.negativeOverride !== void 0 ? e.negativeOverride : n.negativePrompt,
    charCaptions: o ? u.slice(0, t.naiParams.model.startsWith("nai-diffusion-5-") ? 22 : 6) : void 0
  };
}
var $t = Uint8Array, Pi = Uint16Array, qp = Int32Array, nc = new $t([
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
]), ic = new $t([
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
]), Gp = new $t([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), ac = function(e, t) {
  for (var n = new Pi(31), i = 0; i < 31; ++i)
    n[i] = t += 1 << e[i - 1];
  for (var a = new qp(n[30]), i = 1; i < 30; ++i)
    for (var r = n[i]; r < n[i + 1]; ++r)
      a[r] = r - n[i] << 5 | i;
  return { b: n, r: a };
}, rc = ac(nc, 2), oc = rc.b, Yp = rc.r;
oc[28] = 258, Yp[258] = 28;
var Xp = ac(ic, 0), Zp = Xp.b, yo = new Pi(32768);
for (var je = 0; je < 32768; ++je) {
  var Ln = (je & 43690) >> 1 | (je & 21845) << 1;
  Ln = (Ln & 52428) >> 2 | (Ln & 13107) << 2, Ln = (Ln & 61680) >> 4 | (Ln & 3855) << 4, yo[je] = ((Ln & 65280) >> 8 | (Ln & 255) << 8) >> 1;
}
var sa = (function(e, t, n) {
  for (var i = e.length, a = 0, r = new Pi(t); a < i; ++a)
    e[a] && ++r[e[a] - 1];
  var o = new Pi(t);
  for (a = 1; a < t; ++a)
    o[a] = o[a - 1] + r[a - 1] << 1;
  var s;
  if (n) {
    s = new Pi(1 << t);
    var c = 15 - t;
    for (a = 0; a < i; ++a)
      if (e[a])
        for (var f = a << 4 | e[a], l = t - e[a], u = o[e[a] - 1]++ << l, p = u | (1 << l) - 1; u <= p; ++u)
          s[yo[u] >> c] = f;
  } else
    for (s = new Pi(i), a = 0; a < i; ++a)
      e[a] && (s[a] = yo[o[e[a] - 1]++] >> 15 - e[a]);
  return s;
}), Pa = new $t(288);
for (var je = 0; je < 144; ++je)
  Pa[je] = 8;
for (var je = 144; je < 256; ++je)
  Pa[je] = 9;
for (var je = 256; je < 280; ++je)
  Pa[je] = 7;
for (var je = 280; je < 288; ++je)
  Pa[je] = 8;
var sc = new $t(32);
for (var je = 0; je < 32; ++je)
  sc[je] = 5;
var Qp = /* @__PURE__ */ sa(Pa, 9, 1), em = /* @__PURE__ */ sa(sc, 5, 1), Qr = function(e) {
  for (var t = e[0], n = 1; n < e.length; ++n)
    e[n] > t && (t = e[n]);
  return t;
}, Vt = function(e, t, n) {
  var i = t / 8 | 0;
  return (e[i] | e[i + 1] << 8) >> (t & 7) & n;
}, eo = function(e, t) {
  var n = t / 8 | 0;
  return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, tm = function(e) {
  return (e + 7) / 8 | 0;
}, cs = function(e, t, n) {
  return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new $t(e.subarray(t, n));
}, nm = [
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
], _t = function(e, t, n) {
  var i = new Error(t || nm[e]);
  if (i.code = e, Error.captureStackTrace && Error.captureStackTrace(i, _t), !n)
    throw i;
  return i;
}, im = function(e, t, n, i) {
  var a = e.length, r = i ? i.length : 0, o = a * 8, s = !n, c = t.i, f = s || c != 2, l = t.f || 0, u = t.p || 0, p = t.b || 0, y = t.l, $ = t.d, w = t.m, C = t.n;
  if (!a || l && !y)
    return s ? new $t(0) : n.subarray(0, t.b || 0);
  s && (n = new $t(a * 3));
  var z = function(h) {
    var g = n.length;
    if (h > g) {
      var N = new $t(Math.max(g * 2, h));
      N.set(n), n = N;
    }
  };
  do {
    if (!y) {
      l = Vt(e, u, 1);
      var T = Vt(e, u + 1, 3);
      if (u += 3, T)
        if (T == 1)
          y = Qp, $ = em, w = 9, C = 5;
        else if (T == 2) {
          var O = Vt(e, u, 31) + 257, L = Vt(e, u + 10, 15) + 4, q = O + Vt(e, u + 5, 31) + 1;
          u += 14;
          for (var J = new $t(q), Y = new $t(19), K = 0; K < L; ++K)
            Y[Gp[K]] = Vt(e, u + K * 3, 7);
          u += L * 3;
          for (var G = Qr(Y), Q = (1 << G) - 1, S = sa(Y, G, 1), K = 0; K < q; ) {
            var k = S[Vt(e, u, Q)];
            u += k & 15;
            var U = k >> 4;
            if (U < 16)
              J[K++] = U;
            else {
              var v = 0, E = 0;
              for (U == 16 ? (E = 3 + Vt(e, u, 3), u += 2, v = J[K - 1]) : U == 17 ? (E = 3 + Vt(e, u, 7), u += 3) : U == 18 && (E = 11 + Vt(e, u, 127), u += 7); E--; )
                J[K++] = v;
            }
          }
          var se = J.subarray(0, O), pe = J.subarray(O);
          w = Qr(se), C = Qr(pe), y = sa(se, w, 1), $ = sa(pe, C, 1);
        } else
          _t(1);
      else {
        var U = tm(u) + 4, H = e[U - 4] | e[U - 3] << 8, j = U + H;
        if (j > a) {
          _t(0);
          break;
        }
        f && z(p + H), n.set(e.subarray(U, Math.min(j, U + n.length - p)), p), t.b = p += H, t.p = u = j * 8, t.f = l;
        continue;
      }
      if (u > o) {
        _t(0);
        break;
      }
    }
    f && z(p + 131072);
    for (var B = (1 << w) - 1, D = (1 << C) - 1, W = u; ; W = u) {
      var v = y[eo(e, u) & B], ae = v >> 4;
      if (u += v & 15, u > o) {
        _t(0);
        break;
      }
      if (v || _t(2), ae < 256)
        n[p++] = ae;
      else if (ae == 256) {
        W = u, y = null;
        break;
      } else {
        var le = ae - 254;
        if (ae > 264) {
          var K = ae - 257, he = nc[K];
          le = Vt(e, u, (1 << he) - 1) + oc[K], u += he;
        }
        var ke = $[eo(e, u) & D], Ie = ke >> 4;
        ke || _t(3), u += ke & 15;
        var pe = Zp[Ie];
        if (Ie > 3) {
          var he = ic[Ie];
          pe += eo(e, u) & (1 << he) - 1, u += he;
        }
        if (u > o) {
          _t(0);
          break;
        }
        f && z(p + 131072);
        var _e = p + le;
        if (p < pe) {
          var Oe = r - pe, Xe = Math.min(pe, _e);
          for (Oe + p < 0 && _t(3); p < Xe; ++p)
            n[p] = i[Oe + p];
        }
        for (; p < _e; ++p)
          n[p] = n[p - pe];
      }
    }
    t.l = y, t.p = W, t.b = p, t.f = l, y && (l = 1, t.m = w, t.d = $, t.n = C);
  } while (!l && (f || p < n.length));
  return p != n.length && s ? cs(n, 0, p) : n.subarray(0, p);
}, am = /* @__PURE__ */ new $t(0), sn = function(e, t) {
  return e[t] | e[t + 1] << 8;
}, zt = function(e, t) {
  return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, la = function(e, t) {
  return zt(e, t) + zt(e, t + 4) * 4294967296;
};
function rm(e, t) {
  return im(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var xo = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), om = 0;
try {
  xo.decode(am, { stream: !0 }), om = 1;
} catch {
}
var sm = function(e) {
  for (var t = "", n = 0; ; ) {
    var i = e[n++], a = (i > 127) + (i > 223) + (i > 239);
    if (n + a > e.length)
      return { s: t, r: cs(e, n - 1) };
    a ? a == 3 ? (i = ((i & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023)) : a & 1 ? t += String.fromCharCode((i & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((i & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(i);
  }
};
function cl(e, t) {
  if (t) {
    for (var n = "", i = 0; i < e.length; i += 16384)
      n += String.fromCharCode.apply(null, e.subarray(i, i + 16384));
    return n;
  } else {
    if (xo)
      return xo.decode(e);
    var a = sm(e), r = a.s, n = a.r;
    return n.length && _t(8), r;
  }
}
var lm = function(e, t) {
  return t + 30 + sn(e, t + 26) + sn(e, t + 28);
}, dm = function(e, t, n) {
  return t ? cl(e) : n ? n(e) : cl(e, !0);
}, cm = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, um = function(e, t, n) {
  var i = sn(e, t + 28), a = sn(e, t + 30), r = dm(e.subarray(t + 46, t + 46 + i), sn(e, t + 8) & 2048, n), o = t + 46 + i, s = fm(e, o, a, zt(e, t + 20), zt(e, t + 24), zt(e, t + 42)), c = s[0], f = s[1], l = s[2];
  return [sn(e, t + 10), cm(zt(e, t + 12)), c, f, r, o + a + sn(e, t + 32), zt(e, t + 38), l];
}, fm = function(e, t, n, i, a, r) {
  var o = i == 4294967295, s = a == 4294967295, c = r == 4294967295, f = t + n, l = o + s + c;
  if (l) {
    for (; t + 4 < f; t += 4 + sn(e, t + 2))
      if (sn(e, t) == 1)
        return [
          o ? la(e, t + 4 + 8 * s) : i,
          s ? la(e, t + 4) : a,
          c ? la(e, t + 4 + 8 * (s + o)) : r,
          1
        ];
  }
  return [i, a, r, 0];
};
function pm(e, t) {
  for (var n = /* @__PURE__ */ Object.create(null), i = e.length, a = i - 22; zt(e, a) != 101010256; --a)
    (a < 0 || i - a > 65558) && _t(13);
  var r = sn(e, a + 8), o = zt(e, a + 16);
  if (zt(e, a - 20) == 117853008) {
    var s = la(e, a - 12);
    zt(e, s) == 101075792 && (r = zt(e, s + 32), o = la(e, s + 48));
  }
  if (!r)
    return n;
  for (var c = t, f = 0; f < r; ++f) {
    var l = um(e, o, c), u = l[0];
    l[1];
    var p = l[2], y = l[3], $ = l[4], w = l[5];
    l[6];
    var C = l[7], z = lm(e, C);
    o = w, (o > i || z + p > i || u == 8 && y > p * 1032) && _t(13), u ? u == 8 ? n[$] = rm(e.subarray(z, z + p), { out: new $t(y) }) : _t(14, "unknown compression type " + u) : n[$] = cs(e, z, z + p);
  }
  return n;
}
const mm = new TextDecoder();
function Re(e) {
  throw new Ye({ code: "INVALID_RESPONSE", userMessage: "生图服务未返回有效图片，请查看错误原文", rawDetail: e });
}
const Hn = (e, t, n) => String.fromCharCode(...e.subarray(t, t + n));
function gm(e) {
  let t = 4294967295;
  for (const n of e) {
    t ^= n;
    for (let i = 0; i < 8; i++) t = t >>> 1 ^ (t & 1 ? 3988292384 : 0);
  }
  return (t ^ 4294967295) >>> 0;
}
function ul(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (e[0] === 137 && Hn(e, 1, 7) === `PNG\r

`) {
    let n = 8, i = !1, a = !1;
    for (; n + 12 <= e.length; ) {
      const r = t.getUint32(n), o = Hn(e, n + 4, 4);
      if ((n + r + 12 > e.length || gm(e.subarray(n + 4, n + 8 + r)) !== t.getUint32(n + 8 + r)) && Re("PNG 数据损坏（区块长度或 CRC 错误）"), n === 8 && (o !== "IHDR" || r !== 13 || !t.getUint32(n + 8) || !t.getUint32(n + 12)) && Re("PNG 缺少有效 IHDR"), i || (i = o === "IDAT"), n += r + 12, o === "IEND") {
        a = r === 0 && n === e.length;
        break;
      }
    }
    return (!i || !a) && Re("PNG 数据不完整"), { bytes: e, mimeType: "image/png", extension: "png", format: "PNG" };
  }
  if (e[0] === 255 && e[1] === 216 && e[2] === 255) {
    let n = 2, i = !1, a = !1, r = !1;
    for (; n < e.length; ) {
      for (e[n++] !== 255 && Re("JPEG 区块标记损坏"); e[n] === 255; ) n++;
      const o = e[n++];
      if (o === 217) {
        r = n === e.length;
        break;
      }
      if (o === 1 || o !== void 0 && o >= 208 && o <= 215) continue;
      (o === void 0 || n + 2 > e.length) && Re("JPEG 数据不完整");
      const s = t.getUint16(n);
      if ((s < 2 || n + s > e.length) && Re("JPEG 区块长度错误"), o >= 192 && o <= 207 && ![196, 200, 204].includes(o) && ((s < 8 || !t.getUint16(n + 3) || !t.getUint16(n + 5)) && Re("JPEG 帧尺寸无效"), i = !0), n += s, o === 218)
        for ((!i || s < 6) && Re("JPEG 扫描区块无效"), a = !0; n < e.length; ) {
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
    return (!i || !a || !r) && Re("JPEG 数据不完整"), { bytes: e, mimeType: "image/jpeg", extension: "jpg", format: "JPEG" };
  }
  if (Hn(e, 0, 4) === "RIFF" && Hn(e, 8, 4) === "WEBP") {
    (e.length < 20 || t.getUint32(4, !0) + 8 !== e.length) && Re("WebP 数据损坏");
    let n = 12, i = !1;
    for (; n + 8 <= e.length; ) {
      const a = Hn(e, n, 4), r = t.getUint32(n + 4, !0);
      (a === "ANIM" || a === "ANMF" || a === "VP8X" && e[n + 8] & 2) && Re("不支持动态 WebP"), (r === 0 || n + 8 + r > e.length) && Re("WebP 区块损坏"), a === "VP8 " && (r < 10 || Hn(e, n + 11, 3) !== "*") && Re("WebP VP8 帧损坏"), a === "VP8L" && (r < 5 || e[n + 8] !== 47) && Re("WebP VP8L 帧损坏"), i || (i = a === "VP8 " || a === "VP8L"), n += 8 + r + r % 2;
    }
    return (!i || n !== e.length) && Re("WebP 缺少有效图像区块"), { bytes: e, mimeType: "image/webp", extension: "webp", format: "WebP" };
  }
}
async function Jn(e, t = {}, n = 0) {
  var i;
  if ((i = t.signal) == null || i.throwIfAborted(), n > 6 && Re("图片响应嵌套层数过多"), e instanceof ArrayBuffer && (e = new Uint8Array(e)), e instanceof Uint8Array) {
    const a = ul(e);
    if (a) return a;
    if (e[0] === 80 && e[1] === 75 && [3, 5, 6].includes(e[2] ?? -1)) {
      let r;
      try {
        r = pm(e);
      } catch (o) {
        Re(`ZIP / ZIP64 解包失败：${String(o)}`);
      }
      for (const o of Object.values(r)) {
        const s = ul(o);
        if (s) return { ...s, format: `ZIP/${s.format}` };
      }
      Re("ZIP 中没有有效图片");
    }
    e = mm.decode(e);
  }
  if (typeof e == "string") {
    const a = e.trim();
    if ((/^<(!doctype|html|head|body)\b/i.test(a) || /^</.test(a)) && Re(a), /^[\[{]/.test(a) || a.startsWith('"')) {
      let s;
      try {
        s = JSON.parse(a);
      } catch {
        Re(a);
      }
      const c = await Jn(s, t, n + 1);
      return { ...c, format: `JSON/${c.format}` };
    }
    if (/^https?:\/\//i.test(a)) {
      const s = await (t.fetcher ?? fetch)(a, { signal: t.signal });
      s.ok || Re(`图片 URL HTTP ${s.status}: ${await s.text()}`);
      const c = await Jn(await s.arrayBuffer(), t, n + 1);
      return { ...c, format: `URL/${c.format}` };
    }
    const r = /^data:image\/(?:png|jpe?g|webp);base64,([\s\S]+)$/i.exec(a), o = ((r == null ? void 0 : r[1]) ?? a).replace(/\s/g, "");
    if (o.length >= 8 && o.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(o)) {
      let s;
      try {
        s = Uint8Array.from(atob(o), (f) => f.charCodeAt(0));
      } catch {
        Re(a);
      }
      s[0] === 137 || s[0] === 255 || Hn(s, 0, 4) === "RIFF" || Hn(s, 0, 2) === "PK" || Re(a);
      const c = await Jn(s, t, n + 1);
      return { ...c, format: `${r ? "DataURL" : "Base64"}/${c.format}` };
    }
    Re(a || "响应为空");
  }
  if (typeof e == "object" && e !== null) {
    if (Array.isArray(e))
      return e.length || Re("图片数组为空"), Jn(e[0], t, n + 1);
    const a = e;
    (a.error || a.errors || a.message && !a.image && !a.data && !a.images && !a.base64 && !a.b64_json && !a.url) && Re(JSON.stringify(a));
    for (const r of ["b64_json", "base64", "image", "url", "data", "images"])
      if (a[r] !== void 0) return Jn(a[r], t, n + 1);
    Re(JSON.stringify(a));
  }
  Re("无法识别生图响应");
}
function lc(e) {
  const t = new URL(e.endpoint);
  if (!["https:", "http:"].includes(t.protocol)) throw new Ye({ code: "CONFIG_ERROR", userMessage: "NAI 地址必须为 HTTP(S) URL" });
  const n = t.pathname.replace(/\/+$/, "");
  return e.autoAppendPath && !n.endsWith("/ai/generate-image") && (t.pathname = n + "/ai/generate-image"), t.toString();
}
function hm(e) {
  return Number.isFinite(e) ? Math.trunc(Math.abs(e)) >>> 0 : 0;
}
function dc() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0];
}
function km(e) {
  const t = e.profile.naiParams;
  if (e.connection.type !== "nai" || !t || !os.includes(t.model)) throw new Ye({ code: "CONFIG_ERROR", userMessage: "仅支持清单中的 NAI V4.5 / V5 模型" });
  const n = t.model.startsWith("nai-diffusion-5-"), i = t.model === "nai-diffusion-5-full-medium", a = (t.useCharCaptions ? e.prompt.charCaptions ?? [] : []).slice(0, n ? 22 : 6), r = i ? ss : e.prompt.negative, o = hm(e.seed), s = [{ x: 0.5, y: 0.5 }];
  return { input: e.prompt.positive, model: t.model, action: "generate", parameters: {
    params_version: n ? 4 : 3,
    width: e.dimensions.width,
    height: e.dimensions.height,
    seed: o,
    extra_noise_seed: o,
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
    negative_prompt: r,
    ucPreset: i ? 2 : 0,
    qualityToggle: !1,
    v4_prompt: { caption: { base_caption: e.prompt.positive, char_captions: a.map((c) => ({ char_caption: c.positive, centers: s })) }, use_coords: !1, use_order: !0 },
    v4_negative_prompt: { caption: { base_caption: r, char_captions: a.map((c) => ({ char_caption: i ? "" : c.negative, centers: s })) }, legacy_uc: !1 }
  } };
}
function Ir(e, t = 12e4) {
  const n = new AbortController();
  let i = !1;
  const a = () => n.abort(e == null ? void 0 : e.reason);
  e != null && e.aborted ? a() : e == null || e.addEventListener("abort", a, { once: !0 });
  const r = setTimeout(() => {
    i = !0, n.abort();
  }, t > 0 ? t : 12e4);
  return { signal: n.signal, isTimedOut: () => i, dispose: () => {
    clearTimeout(r), e == null || e.removeEventListener("abort", a);
  } };
}
function vm(e) {
  const t = e.trim();
  if (!t || !t.startsWith("{")) return "";
  try {
    const n = JSON.parse(t), i = n.detail && typeof n.detail == "object" ? n.detail : void 0, a = n.error && typeof n.error == "object" ? n.error : void 0, r = (i == null ? void 0 : i.message) ?? n.message ?? (a == null ? void 0 : a.message) ?? (typeof n.detail == "string" ? n.detail : void 0);
    return typeof r == "string" && r.trim() ? r.trim().slice(0, 180) : "";
  } catch {
    return "";
  }
}
async function ln(e, t) {
  var i, a, r;
  (i = t.signal) == null || i.throwIfAborted();
  let n;
  try {
    n = await fetch(e, t);
  } catch (o) {
    throw (a = t.signal) != null && a.aborted ? o : new Ye({ code: "CORS", userMessage: "连接失败：请检查地址、网络与 CORS；直连服务需启用 CORS 或使用反向代理 / ST 代理", rawDetail: String(o), cause: o });
  }
  if ((r = t.signal) == null || r.throwIfAborted(), !n.ok) {
    const o = await n.text(), s = n.headers.get("Retry-After"), c = s === null ? void 0 : /^\d+(?:\.\d+)?$/.test(s) ? Number(s) : Math.max(0, Math.ceil((Date.parse(s) - Date.now()) / 1e3)), f = vm(o);
    throw new Ye({
      code: n.status === 429 ? "RATE_LIMIT" : [401, 403].includes(n.status) ? "AUTH" : "HTTP_ERROR",
      httpStatus: n.status,
      retryAfterSec: Number.isFinite(c) ? c : void 0,
      userMessage: n.status === 429 ? `请求过于频繁${c !== void 0 ? `，请等待 ${c} 秒后手动重试` : "，请稍后手动重试"}` : [401, 403].includes(n.status) ? "鉴权失败，请检查 API Key 与访问权限" : `服务返回 HTTP ${n.status}${f ? `：${f}` : ""}`,
      rawDetail: o
    });
  }
  return n;
}
function $r(e, t) {
  return t.signal.aborted ? new Ye({ code: t.isTimedOut() ? "TIMEOUT" : "CANCELLED", userMessage: t.isTimedOut() ? "请求超时，未自动重试" : "任务已取消", cause: e }) : e instanceof Ye ? e : new Ye({ code: "INVALID_RESPONSE", userMessage: "服务响应处理失败", rawDetail: String(e), cause: e });
}
async function cc(e) {
  var a;
  const t = km(e), n = lc(e.connection), i = Ir(e.signal, e.connection.timeoutMs);
  try {
    (a = e.onPayloadReady) == null || a.call(e, t, n);
    const r = await ln(n, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.secret}` }, body: JSON.stringify(t), signal: i.signal }), o = await Jn(await r.arrayBuffer(), { signal: i.signal, fetcher: ln });
    return i.signal.throwIfAborted(), { ...o, responseFormat: o.format, seed: t.parameters.seed, ...e.dimensions, payloadSent: t, endpoint: n };
  } catch (r) {
    throw $r(r, i);
  } finally {
    i.dispose();
  }
}
function bt(e) {
  if (typeof e != "string" || !e || e !== e.trim() || e.startsWith("//") || /[\\?#\x00-\x1f]/.test(e) || /^(?:data:|blob:|https?:)/i.test(e)) return !1;
  let t;
  try {
    t = decodeURIComponent(e);
  } catch {
    return !1;
  }
  return t.split("/").some((n) => n === ".." || n === ".") || /[\\?#\x00-\x1f]/.test(t) ? !1 : /^\/?(?:user\/)?images\/.+\.(?:png|jpe?g|webp)$/i.test(t);
}
function bm(e) {
  const t = [];
  for (let n = 0; n < e.length; n += 32768) t.push(String.fromCharCode(...e.subarray(n, n + 32768)));
  return btoa(t.join(""));
}
async function us(e, t = {}) {
  var r, o;
  if ((r = t.signal) == null || r.throwIfAborted(), !e.bytes.length) throw new Error("不能上传空图片");
  const i = await (await ln("/api/images/upload", {
    method: "POST",
    headers: { ...t.headers ?? rs(), "Content-Type": "application/json" },
    signal: t.signal,
    body: JSON.stringify({ image: bm(e.bytes), format: e.extension, filename: t.filename ?? `inkframe-${crypto.randomUUID()}.${e.extension}`, ch_name: t.characterName ?? "Inkframe" })
  })).json();
  (o = t.signal) == null || o.throwIfAborted();
  const a = i && typeof i == "object" && "path" in i ? i.path : void 0;
  if (typeof a != "string" || !bt(a)) throw new Ye({ code: "INVALID_RESPONSE", userMessage: "图片上传成功响应中缺少有效服务端路径", rawDetail: JSON.stringify(i) });
  return a;
}
function dn(e) {
  return String(e.swipe_id ?? 0);
}
function uc(e, t = !1) {
  var a;
  const n = (a = e.extra) == null ? void 0 : a.inkframe;
  if (n !== void 0) {
    const r = n;
    if (!r || r.version !== 1 || !r.bySwipe || typeof r.bySwipe != "object" || Array.isArray(r.bySwipe)) throw new Error("消息 Inkframe 数据格式无效");
    return r;
  }
  if (!t) return;
  const i = { version: 1, bySwipe: /* @__PURE__ */ Object.create(null) };
  return e.extra ?? (e.extra = {}), e.extra.inkframe = i, i;
}
function cn(e, t = dn(e), n = !1) {
  const i = uc(e, n);
  if (!i) return;
  if (Object.hasOwn(i.bySwipe, t)) {
    const r = i.bySwipe[t];
    if (!r || !Array.isArray(r.annotations)) throw new Error("消息 swipe 标注桶格式无效");
    return r;
  }
  if (!n) return;
  const a = { annotations: [] };
  return Object.defineProperty(i.bySwipe, t, { value: a, enumerable: !0, configurable: !0, writable: !0 }), a;
}
function fl(e, t) {
  const n = e.bySwipe;
  let i = Object.hasOwn(n, String(t));
  delete n[String(t)];
  const a = Object.keys(n).filter((r) => /^(?:0|[1-9]\d*)$/.test(r) && Number.isSafeInteger(Number(r)) && Number(r) > t).sort((r, o) => Number(r) - Number(o));
  for (const r of a) {
    const o = n[r];
    delete n[r], Object.defineProperty(n, String(Number(r) - 1), { value: o, enumerable: !0, configurable: !0, writable: !0 }), i = !0;
  }
  return i;
}
function ym(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return !1;
  const t = e;
  return t.version === 1 && !!t.bySwipe && typeof t.bySwipe == "object" && !Array.isArray(t.bySwipe);
}
function xm(e, t) {
  var r;
  if (!Number.isSafeInteger(t) || t < 0) return !1;
  const n = /* @__PURE__ */ new Set();
  let i = !1;
  const a = uc(e);
  if (a && (n.add(a), i = fl(a, t) || i), Array.isArray(e.swipe_info))
    for (const o of e.swipe_info) {
      const s = (r = o == null ? void 0 : o.extra) == null ? void 0 : r.inkframe;
      ym(s) && !n.has(s) && (n.add(s), i = fl(s, t) || i);
    }
  return i;
}
function fc(e, t, n = dn(e)) {
  const i = cn(e, n, !0);
  if (i.annotations.some((a) => a.id === t.id)) throw new Error("标注 id 已存在");
  for (const a of t.candidates) if (!bt(a.path)) throw new Error("候选图片必须使用酒馆服务端相对路径");
  i.annotations.push(t);
}
function wm(e, t, n = dn(e)) {
  const i = cn(e, n);
  if (!i) return !1;
  const a = i.annotations.findIndex((r) => r.id === t);
  return a < 0 ? !1 : (i.annotations.splice(a, 1), !0);
}
function Sm(e, t) {
  if (!bt(t.path)) throw new Error("候选图片必须先保存到酒馆服务端，禁止 Base64");
  e.candidates.some((n) => n.id === t.id) || (e.candidates.push(t), !e.selectedCandidateId && !e.manuallyHidden && (e.selectedCandidateId = t.id));
}
function _m(e, t) {
  if (t !== null && !e.candidates.some((n) => n.id === t)) throw new Error("候选图片不存在");
  e.selectedCandidateId = t, e.manuallyHidden = t === null;
}
async function Cm(e = Dt()) {
  if (e.saveChatConditional) await e.saveChatConditional();
  else if (e.saveChat) await e.saveChat();
  else throw new Error("酒馆未提供聊天保存接口");
}
const to = "阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。同次输出顺带拆解原句的加权 semanticUnits（含同义 aliases 与否定 negated），供本地语义锚定使用。", Im = [
  { id: "nai-columns", name: "NAI V4.5/V5 分栏预设", builtin: !0, targetHint: "nai", systemRules: "为 NovelAI V4.5/V5 编写英文 Danbooru 标签。basePrompt 只写公共场景、构图与光线。每个角色单独放入 characters，使用 characterRef 引用名录角色；dynamicOverride 写本次服装、表情和动作，非空时会完全替换默认动态。不得猜测画幅。V4.5 最多 6 个角色，V5 最多 22 个角色。", extraRules: "", contextTemplate: to },
  { id: "anima-hybrid", name: "ComfyUI Anima 混合预设", builtin: !0, targetHint: "anima", systemRules: "为 Anima 生成英文标签 basePrompt 与补充镜头关系的英文自然语言 nlPrompt。角色放入 characters，使用 characterRef；dynamicOverride 描述本次动态并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: to },
  { id: "moss-natural", name: "ComfyUI Moss 自然语言预设", builtin: !0, targetHint: "moss", systemRules: "为 Moss 编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，并完全替换默认动态。不要重复静态外貌，不得猜测画幅。", extraRules: "", contextTemplate: to }
], $m = [
  { id: "default-style", name: "默认画风", builtin: !0, positivePrefix: "very aesthetic, masterpiece", positiveSuffix: "no text", negativePrompt: ss }
], Pm = [
  { id: "llm-default", name: "独立提示词 API", mode: "custom", baseUrl: "", model: "", stream: !0, temperature: 0.7, maxTokens: 2048, timeoutMs: 12e4 }
], Em = [
  { id: "nai-official", type: "nai", name: "NovelAI 官方", endpoint: "https://image.novelai.net", autoAppendPath: !0, timeoutMs: 12e4 },
  { id: "comfy-default", type: "comfyui", name: "ComfyUI", channel: "st_proxy", endpoint: "http://127.0.0.1:8188", timeoutMs: 12e4 }
], Tm = [
  { id: "nai-5", name: "NAI V5", backendType: "nai", connectionId: "nai-official", promptMode: "tags", llmPresetId: "nai-columns", defaultStylePresetId: "default-style", defaultSize: "portrait", naiParams: { model: "nai-diffusion-5-full", steps: 23, scale: 5, cfgRescale: 0, sampler: "k_euler_ancestral", noiseSchedule: "karras", useCharCaptions: !0 } },
  { id: "comfy-anima", name: "ComfyUI Anima", backendType: "comfyui", connectionId: "comfy-default", promptMode: "hybrid", llmPresetId: "anima-hybrid", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } },
  { id: "comfy-moss", name: "ComfyUI Moss", backendType: "comfyui", connectionId: "comfy-default", promptMode: "natural", llmPresetId: "moss-natural", defaultStylePresetId: "default-style", defaultSize: "portrait", comfyParams: { workflowJson: "" } }
];
function or() {
  return JSON.parse(JSON.stringify({ version: 1, theme: "auto", showFloatingBall: !1, activeLlmConnectionId: "llm-default", activeProfileId: "nai-5", contextPreviousMessages: 1, autoSelectOnAssistantMessage: !1, autoSelectMaxSentences: 2, autoGenerateAfterPrompt: !1, imageHistoryLimit: 500, llmConnections: Pm, imageConnections: Em, profiles: Tm, llmPresets: Im, stylePresets: $m, globalCharacters: [] }));
}
const pc = "inkframe_secrets_v1", wi = "(?:x[_-]?api[_-]?key|api[_-]?key|x[_-]?auth[_-]?token|authorization|proxy[_-]?password|password|secrets?|token|access[_-]?token|refresh[_-]?token|auth[_-]?value|cookie|set[_-]?cookie)", Am = new RegExp(`^${wi}$`, "i"), Mm = new RegExp(`(?:^|[^A-Za-z0-9_-])${wi}["']?\\s*:`, "i"), Nm = new RegExp(`(["'])(${wi})\\1(\\s*:\\s*)(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|[^,\\s}\\]]+)`, "gi"), Om = new RegExp(`(\\\\"${wi}\\\\"\\s*:\\s*\\\\")[\\s\\S]*?(?=\\\\")`, "gi"), zm = new RegExp(`((?:^|[^A-Za-z0-9_-])${wi}\\s*:[ \\t]*)([^\\r\\n<>]+)`, "gi"), Lm = new RegExp(`([?&](?:${wi}|key)=)[^&#\\s"'<>]*`, "gi"), Rm = new RegExp(`https?:\\/\\/[^/@\\s]+@|[?&](?:${wi}|key)=`, "i"), Dm = /\bBearer\s+[^\s"'<>;,}]+|\b(?:sk|pst)-[A-Za-z0-9_.-]+/i;
function Ea() {
  const e = localStorage.getItem(pc);
  if (e === null) return {};
  const t = JSON.parse(e);
  if (!t || typeof t != "object" || Array.isArray(t) || Object.values(t).some((n) => typeof n != "string")) throw new Error("本地密钥库格式无效");
  return t;
}
function xa(e) {
  return Ea()[e] ?? "";
}
function mc(e, t) {
  const n = Ea();
  t.trim() ? Object.defineProperty(n, e, { value: t.trim(), enumerable: !0, configurable: !0, writable: !0 }) : delete n[e], localStorage.setItem(pc, JSON.stringify(n));
}
function gc(e) {
  mc(e, "");
}
function hc(e) {
  return Am.test(e);
}
function vi(e) {
  const t = e.replace(/\\u([a-f0-9]{4})/gi, (n, i) => String.fromCharCode(parseInt(i, 16))).replace(/\\(["'])/g, "$1");
  return Mm.test(t) || Rm.test(t) || Dm.test(t);
}
function fs(e) {
  const t = Object.values(Ea()).filter(Boolean).sort((r, o) => o.length - r.length), n = /* @__PURE__ */ new WeakSet(), i = (r) => {
    if (t.includes(r)) return "***";
    if (/^\s*[[{"]/.test(r)) {
      let o;
      try {
        o = JSON.parse(r);
      } catch {
      }
      if (o !== null && typeof o == "object") return JSON.stringify(a(o));
      if (typeof o == "string") return JSON.stringify(i(o));
    }
    for (const o of t)
      o.length >= 6 && (r = r.split(o).join("***"));
    return r.replace(Om, "$1***").replace(Nm, (o, s, c, f) => `${s}${c}${s}${f}"***"`).replace(zm, "$1***").replace(/\bBearer\s+[^\s"'<>;,}]+/gi, "Bearer ***").replace(/\b(?:sk|pst)-[A-Za-z0-9_.-]+/g, "***").replace(/(https?:\/\/)[^/@\s]+@/gi, "$1***@").replace(Lm, "$1***");
  }, a = (r) => {
    if (typeof r == "string") return i(r);
    if (!r || typeof r != "object") return r;
    if (n.has(r)) return "[Circular]";
    n.add(r);
    const o = Array.isArray(r) ? r.map(a) : Object.fromEntries(Object.entries(r).map(([s, c]) => [s, hc(s) ? "***" : a(c)]));
    return n.delete(r), o;
  };
  return a(e);
}
const ps = {
  llm: "llm:",
  nai: "nai:",
  comfyui: "comfy:"
};
function ci(e) {
  return `${ps.llm}${e}`;
}
function Wn(e) {
  return `${ps.nai}${e}`;
}
function Kn(e) {
  return `${ps.comfyui}${e}`;
}
function Pr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error(`${t} 必须为对象`);
  return e;
}
function Ht(e, t, n) {
  const i = Pr(e, n);
  return Object.fromEntries(t.filter((a) => i[a] !== void 0).map((a) => [a, i[a]]));
}
function ot(e, t) {
  if (typeof e != "string") throw new Error(`${t} 必须为字符串`);
}
function Vn(e, t) {
  if (typeof e != "boolean") throw new Error(`${t} 必须为布尔值`);
}
function wt(e, t, n) {
  if (!t.includes(e)) throw new Error(`${n} 取值无效`);
}
function Nt(e, t, n, i, a = !1) {
  if (typeof e != "number" || !Number.isFinite(e) || e < t || e > n || a && !Number.isInteger(e)) throw new Error(`${i} 超出范围`);
}
function Bn(e, t, n) {
  if (!Array.isArray(e)) throw new Error(`${t} 必须为数组`);
  const i = /* @__PURE__ */ new Set();
  return e.map((a) => {
    const r = n(a);
    if (ot(r.id, `${t}.id`), ot(r.name, `${t}.name`), !r.id || i.has(r.id)) throw new Error(`${t} 存在空或重复 id`);
    return i.add(r.id), r;
  });
}
function kc(e, t) {
  const n = e[t];
  if (n === void 0 || typeof n == "string" && !n.trim()) {
    delete e[t];
    return;
  }
  if (typeof n != "string" || !bt(n)) throw new Error(`${t} 必须为有效的服务端图片路径`);
}
function ms(e) {
  const t = Ht(e, ["id", "name", "avatarImage", "aliases", "briefNote", "staticTraits", "defaultDynamic"], "角色卡");
  if (kc(t, "avatarImage"), Mi(t.avatarImage), !Array.isArray(t.aliases) || t.aliases.some((n) => typeof n != "string")) throw new Error("角色 aliases 必须为字符串数组");
  if (t.briefNote !== void 0 && ot(t.briefNote, "briefNote"), t.staticTraits = Ht(t.staticTraits, ["tags", "natural"], "staticTraits"), ot(t.staticTraits.tags, "staticTraits.tags"), ot(t.staticTraits.natural, "staticTraits.natural"), t.defaultDynamic !== void 0) {
    t.defaultDynamic = Ht(t.defaultDynamic, ["tags", "natural"], "defaultDynamic");
    for (const [n, i] of Object.entries(t.defaultDynamic)) ot(i, `defaultDynamic.${n}`);
  }
  return t;
}
function Ta(e) {
  const t = { ...or(), ...Pr(e, "配置") };
  wt(t.version, [1], "version"), wt(t.theme, ["auto", "dark", "light"], "theme");
  for (const n of ["showFloatingBall", "autoSelectOnAssistantMessage", "autoGenerateAfterPrompt"]) Vn(t[n], n);
  for (const n of ["activeLlmConnectionId", "activeProfileId"]) ot(t[n], n);
  return Nt(t.contextPreviousMessages, 0, 5, "前文楼数", !0), Nt(t.autoSelectMaxSentences, 1, 5, "自动选句数量", !0), Nt(t.imageHistoryLimit, 50, 5e3, "imageHistoryLimit", !0), t.llmConnections = Bn(t.llmConnections, "LLM 连接", (n) => {
    const i = Ht(n, ["id", "name", "mode", "baseUrl", "model", "stream", "temperature", "maxTokens", "timeoutMs"], "LLM 连接");
    if (wt(i.mode, ["custom", "st_main"], "LLM mode"), ot(i.baseUrl, "baseUrl"), ot(i.model, "model"), Vn(i.stream, "stream"), vi(i.baseUrl)) throw new Error("LLM 连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return Nt(i.temperature, 0, 2, "temperature"), Nt(i.maxTokens, 1, 1e6, "maxTokens", !0), Nt(i.timeoutMs, 1, 36e5, "timeoutMs", !0), i;
  }), t.imageConnections = Bn(t.imageConnections, "生图连接", (n) => {
    const i = Ht(n, ["id", "name", "type", "endpoint", "autoAppendPath", "channel", "authHeaderName", "timeoutMs"], "生图连接");
    if (wt(i.type, ["nai", "comfyui"], "backend"), ot(i.endpoint, "endpoint"), Nt(i.timeoutMs, 1, 36e5, "timeoutMs", !0), vi(i.endpoint)) throw new Error("生图连接地址不得包含密钥或凭据，请在本机密钥栏单独填写");
    return i.type === "nai" ? (Vn(i.autoAppendPath, "autoAppendPath"), delete i.channel, delete i.authHeaderName) : (wt(i.channel, ["st_proxy", "direct"], "ComfyUI channel"), i.authHeaderName !== void 0 && ot(i.authHeaderName, "authHeaderName"), delete i.autoAppendPath), i;
  }), t.profiles = Bn(t.profiles, "模型方案", (n) => {
    const i = Ht(n, ["id", "name", "backendType", "connectionId", "promptMode", "llmPresetId", "defaultStylePresetId", "defaultSize", "defaultCustomWidth", "defaultCustomHeight", "naiParams", "comfyParams"], "方案");
    wt(i.backendType, ["nai", "comfyui"], "backendType"), wt(i.promptMode, ["tags", "hybrid", "natural"], "promptMode"), wt(i.defaultSize, ["portrait", "landscape", "square", "custom"], "defaultSize");
    for (const a of ["connectionId", "llmPresetId", "defaultStylePresetId"]) ot(i[a], a);
    for (const a of ["defaultCustomWidth", "defaultCustomHeight"]) i[a] !== void 0 && Nt(i[a], 64, 2048, a, !0);
    if (i.backendType === "nai") {
      const a = Ht(i.naiParams, ["model", "steps", "scale", "cfgRescale", "sampler", "noiseSchedule", "useCharCaptions", "varietyBoost", "seed"], "NAI 参数");
      wt(a.model, os, "NAI 模型"), wt(a.sampler, ["k_euler", "k_euler_ancestral", "k_dpmpp_2s_ancestral", "k_dpmpp_2m", "k_dpmpp_2m_sde", "k_dpmpp_sde", "ddim"], "sampler"), wt(a.noiseSchedule, ["karras", "exponential", "polyexponential"], "noiseSchedule"), Nt(a.steps, 1, 50, "steps", !0), Nt(a.scale, 0, 100, "scale"), Nt(a.cfgRescale, 0, 1, "cfgRescale"), Vn(a.useCharCaptions, "useCharCaptions"), a.seed !== void 0 && Nt(a.seed, 0, Number.MAX_SAFE_INTEGER - 1, "seed", !0), a.varietyBoost !== void 0 && Vn(a.varietyBoost, "varietyBoost"), i.naiParams = a, delete i.comfyParams;
    } else {
      i.comfyParams = Ht(i.comfyParams, ["workflowJson"], "ComfyUI 参数");
      const a = i.comfyParams.workflowJson;
      ot(a, "workflowJson"), Mi(a), delete i.naiParams;
    }
    return i;
  }), t.llmPresets = Bn(t.llmPresets, "LLM 预设", (n) => {
    const i = Ht(n, ["id", "name", "note", "builtin", "targetHint", "systemRules", "extraRules", "contextTemplate"], "LLM 预设");
    i.note !== void 0 && (ot(i.note, "note"), Mi(i.note)), wt(i.targetHint, ["nai", "anima", "moss", "custom"], "targetHint");
    for (const a of ["systemRules", "extraRules", "contextTemplate"]) ot(i[a], a);
    return i.builtin !== void 0 && Vn(i.builtin, "builtin"), i;
  }), t.stylePresets = Bn(t.stylePresets, "画风预设", (n) => {
    const i = Ht(n, ["id", "name", "coverImage", "builtin", "positivePrefix", "positiveSuffix", "negativePrompt"], "画风预设");
    kc(i, "coverImage"), Mi(i.coverImage);
    for (const a of ["positivePrefix", "positiveSuffix", "negativePrompt"]) ot(i[a], a);
    return i.builtin !== void 0 && Vn(i.builtin, "builtin"), i;
  }), t.globalCharacters = Bn(t.globalCharacters, "角色卡", ms), Ht(t, Object.keys(or()), "配置");
}
const V = /* @__PURE__ */ dt(or()), bi = /* @__PURE__ */ ge(""), Ne = /* @__PURE__ */ dt({ version: 1, characters: [] });
function Um(e = rt()) {
  const t = Ta((e == null ? void 0 : e.extensionSettings.inkframe) ?? or()), n = JSON.parse(JSON.stringify(V));
  return yc(n, t), Object.assign(V, t), bc(e), V;
}
function vc(e = Dt()) {
  var n;
  const t = Ta(V);
  e.extensionSettings.inkframe = t, Er(t), (n = e.saveSettingsDebounced) == null || n.call(e);
}
function bc(e = rt()) {
  var i;
  try {
    bi.value = e ? kt(e) : "";
  } catch {
    bi.value = "";
  }
  const t = Pr(((i = e == null ? void 0 : e.chatMetadata) == null ? void 0 : i.inkframe) ?? { version: 1, characters: [] }, "聊天配置");
  wt(t.version, [1], "聊天 version");
  const n = { version: 1, characters: Bn(t.characters, "聊天角色", ms) };
  for (const a of ["autoSelectOverride", "autoGenerateOverride"]) t[a] !== void 0 && (Vn(t[a], a), n[a] = t[a]);
  return delete Ne.autoSelectOverride, delete Ne.autoGenerateOverride, Object.assign(Ne, n), Ne;
}
async function Vm(e = Dt()) {
  var t;
  if (!e.chatMetadata) throw new Error("当前没有可保存的聊天元数据");
  e.chatMetadata.inkframe = { version: 1, characters: Bn(Ne.characters, "聊天角色", ms), ...Ne.autoSelectOverride !== void 0 ? { autoSelectOverride: Ne.autoSelectOverride } : {}, ...Ne.autoGenerateOverride !== void 0 ? { autoGenerateOverride: Ne.autoGenerateOverride } : {} }, await ((t = e.saveMetadata) == null ? void 0 : t.call(e));
}
function Mi(e) {
  if (typeof e == "string" && vi(e)) throw new Error("配置含密钥字段或敏感请求头；请在本机密钥栏单独填写");
  if (!(!e || typeof e != "object"))
    for (const [t, n] of Object.entries(e)) {
      if (hc(t)) throw new Error("导入配置含密钥字段；请在本机密钥栏单独填写");
      Mi(n);
    }
}
function pl(e = V) {
  return JSON.stringify(Ta(e), null, 2);
}
const jm = [
  "version",
  "llmConnections",
  "imageConnections",
  "profiles",
  "llmPresets",
  "stylePresets",
  "globalCharacters"
];
function ml(e) {
  const t = e.trim().replace(/\/+$/, "");
  try {
    const n = new URL(t);
    return `${n.origin.toLowerCase()}${n.pathname.replace(/\/+$/, "")}`;
  } catch {
    return t.toLowerCase();
  }
}
const fi = "inkframe_endpoints_v1";
function wo(e) {
  const t = {};
  for (const n of e.llmConnections)
    t[ci(n.id)] = `llm|${n.mode}|${ml(n.baseUrl)}`;
  for (const n of e.imageConnections) {
    const i = n.type === "nai" ? Wn(n.id) : Kn(n.id), a = n.type === "comfyui" ? `|${n.channel}|${n.authHeaderName ?? ""}` : "";
    t[i] = `${n.type}${a}|${ml(n.endpoint)}`;
  }
  return t;
}
function Hm() {
  try {
    const e = localStorage.getItem(fi);
    if (!e) return {};
    const t = JSON.parse(e);
    return !t || typeof t != "object" || Array.isArray(t) ? {} : t;
  } catch {
    return {};
  }
}
function Er(e) {
  const t = Ea(), n = Object.keys(t);
  if (!n.length) {
    localStorage.getItem(fi) !== null && localStorage.removeItem(fi);
    return;
  }
  const i = wo(e), a = {};
  for (const r of n)
    i[r] && (a[r] = i[r]);
  Object.keys(a).length ? localStorage.setItem(fi, JSON.stringify(a)) : localStorage.removeItem(fi);
}
function yc(e, t) {
  const n = Ea(), i = Object.keys(n);
  if (!i.length) {
    localStorage.getItem(fi) !== null && localStorage.removeItem(fi);
    return;
  }
  const a = Hm(), r = wo(e), o = wo(t);
  for (const s of i) {
    const c = a[s] ?? r[s];
    c && (!o[s] || o[s] !== c) && gc(s);
  }
  Er(t);
}
function no(e, t) {
  mc(e, t), Er(V);
}
function gl(e) {
  gc(e), Er(V);
}
function Bm(e, t = Dt()) {
  const n = JSON.parse(e), i = Pr(n, "导入配置");
  for (const o of jm)
    if (!Object.hasOwn(i, o))
      throw new Error("不是完整的 Inkframe 全局配置文件；单条预设请前往「预设库」导入");
  Mi(n);
  const a = Ta(n), r = JSON.parse(JSON.stringify(V));
  return yc(r, a), Object.assign(V, a), vc(t), V;
}
const Gi = 20, Fm = 18, Jm = 24, Wm = [
  "ink-floor-card-host",
  "ink-card-host",
  "ink-orphaned-zone",
  "ink-sel-overlay",
  "ink-sel-handle"
];
function xc(e) {
  if (e.hasAttribute("data-inkframe-ignore")) return !0;
  for (const t of Wm)
    if (e.classList.contains(t)) return !0;
  return !1;
}
function So(e) {
  if (e.parentNode) return e.parentNode;
  if ("host" in e) {
    const t = e.host;
    if (t instanceof Node) return t;
  }
  return null;
}
function hl(e, t) {
  if (t.contains(e)) return !0;
  let n = e;
  for (; n; ) {
    if (n === t) return !0;
    n = So(n);
  }
  return !1;
}
function _o(e, t) {
  if (!(e instanceof Node)) return !1;
  let n = e.nodeType === 3 ? e.parentElement ?? So(e) : e;
  for (; n && n !== t; ) {
    if (n instanceof Element && xc(n)) return !0;
    n = So(n);
  }
  return !1;
}
function Km(e, t) {
  if (typeof e.composedPath == "function")
    for (const n of e.composedPath()) {
      if (n === t) break;
      if (n instanceof Element && xc(n)) return !0;
    }
  return _o(e.target, t);
}
function kl(e, t, n) {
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
      for (let r = n; r < a; r++) {
        const o = i.childNodes[r];
        for (const s of e)
          if (s.node === o || o.nodeType === 1 && o.contains(s.node))
            return s.start;
      }
    for (let r = e.length - 1; r >= 0; r--) {
      const o = e[r];
      if (i.contains(o.node)) return o.end;
    }
  }
  return null;
}
function vl(e, t, n) {
  const i = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, a = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return i * i + a * a * 16;
}
function Co(e) {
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
function qm(e, t, n, i) {
  let a = null, r = 1 / 0;
  const o = e.createRange();
  for (const l of t) {
    if (!l.node.data.length) continue;
    o.setStart(l.node, 0), o.setEnd(l.node, l.node.data.length);
    const u = Co(o);
    for (const p of u) {
      const y = vl(p, n, i);
      y < r && (r = y, a = l);
    }
  }
  if (!a) return null;
  const s = a.node.data.length;
  let c = a.start, f = 1 / 0;
  for (let l = 0; l < s; l++) {
    o.setStart(a.node, l), o.setEnd(a.node, l + 1);
    const u = Co(o);
    for (const p of u) {
      const y = vl(p, n, i);
      if (y < f) {
        f = y;
        const $ = p.left + p.width / 2;
        c = a.start + (n >= $ ? l + 1 : l);
      }
    }
  }
  return f < 1 / 0 ? c : null;
}
function wc(e, t, n, i, a = {}) {
  if (!t.length) return null;
  const r = t[0].start, o = t[t.length - 1].end, s = e.ownerDocument, c = s, f = a.allowFallbackOnIgnored === !0;
  let l = !1;
  if (typeof c.caretPositionFromPoint == "function") {
    const p = c.caretPositionFromPoint(n, i);
    if (p != null && p.offsetNode && hl(p.offsetNode, e))
      if (_o(p.offsetNode, e))
        l = !0;
      else {
        const y = kl(t, p.offsetNode, p.offset);
        if (y !== null) return Math.max(r, Math.min(o, y));
      }
  }
  if (typeof c.caretRangeFromPoint == "function") {
    const p = c.caretRangeFromPoint(n, i);
    if (p != null && p.startContainer && hl(p.startContainer, e))
      if (_o(p.startContainer, e))
        l = !0;
      else {
        const y = kl(t, p.startContainer, p.startOffset);
        if (y !== null) return Math.max(r, Math.min(o, y));
      }
  }
  if (l && !f) return null;
  const u = qm(s, t, n, i);
  return u === null ? null : Math.max(r, Math.min(o, u));
}
function Sc(e, t, n) {
  if (n > t) {
    let i = n, a = !1;
    for (const r of e)
      r.start < n && r.end > t && (i = Math.min(i, Math.max(t, r.start)), a = !0);
    return { offset: i, blocked: a };
  }
  if (n < t) {
    let i = n, a = !1;
    for (const r of e)
      r.start < t && r.end > n && (i = Math.max(i, Math.min(t, r.end)), a = !0);
    return { offset: i, blocked: a };
  }
  return { offset: n, blocked: !1 };
}
function Gm(e, t, n, i) {
  if (i <= n || !t.length) return [];
  const a = [], r = e.createRange();
  for (const o of t) {
    if (o.end <= n) continue;
    if (o.start >= i) break;
    const s = Math.max(0, n - o.start), c = Math.min(o.node.data.length, i - o.start);
    c <= s || (r.setStart(o.node, s), r.setEnd(o.node, c), a.push(...Co(r)));
  }
  return a;
}
function bl(e, t) {
  const n = e.createElement("div");
  n.className = `ink-sel-handle ink-sel-handle--${t}`, n.dataset.inkHandle = t, n.setAttribute("data-inkframe-ignore", "true"), n.setAttribute("role", "slider"), n.setAttribute("aria-label", t === "start" ? "调整选区起点" : "调整选区终点"), n.hidden = !0;
  const i = e.createElement("span");
  i.className = "ink-sel-handle-pin";
  const a = e.createElement("span");
  return a.className = "ink-sel-handle-drop", n.append(i, a), n;
}
function Ym(e) {
  const { root: t, fullText: n, segments: i, saved: a } = e, r = t.ownerDocument, o = r.defaultView ?? window, s = r.createElement("div");
  s.className = "ink-sel-overlay", s.setAttribute("data-inkframe-ignore", "true"), s.setAttribute("aria-hidden", "true");
  const c = r.createElement("div");
  c.className = "ink-hl-layer ink-hl-layer--saved";
  const f = r.createElement("div");
  f.className = "ink-hl-layer ink-hl-layer--pending";
  const l = r.createElement("div");
  l.className = "ink-sel-handles";
  const u = bl(r, "start"), p = bl(r, "end");
  l.append(u, p), s.append(c, f, l), t.append(s);
  let y = { saved: a, pending: [], activeSelectionId: null, preview: null }, $ = Gi, w, C = !1;
  const z = (ae, le, he) => e.pointToOffset ? e.pointToOffset(ae, le, he) : wc(t, i, ae, le, he);
  function T(ae, le, he) {
    const ke = Gm(r, i, ae, le);
    return ke.length ? ke : i.some((_e) => _e.start < le && _e.end > ae) && he.width === 0 && he.height === 0 ? [{
      left: he.left,
      top: he.top,
      right: he.left,
      bottom: he.top + Gi,
      width: 0,
      height: Gi
    }] : [];
  }
  function U(ae, le, he, ke, Ie) {
    for (const _e of le) {
      const Oe = r.createElement("div");
      Oe.className = ke, Oe.style.left = `${_e.left - he.left}px`, Oe.style.top = `${_e.top - he.top}px`, Oe.style.width = `${_e.width}px`, Oe.style.height = `${_e.height}px`;
      for (const [Xe, h] of Object.entries(Ie))
        Oe.setAttribute(Xe, h);
      ae.append(Oe);
    }
  }
  function H(ae, le) {
    if (!ae.length) {
      u.hidden = !0, p.hidden = !0;
      return;
    }
    const he = ae[0], ke = ae[ae.length - 1], Ie = he.height > 0 ? he.height : Gi, _e = ke.height > 0 ? ke.height : Gi;
    $ = Math.round((Ie + _e) / 2), u.hidden = !1, u.style.left = `${he.left - le.left}px`, u.style.top = `${he.bottom - le.top}px`, u.style.setProperty("--ink-handle-line-h", `${Ie}px`), p.hidden = !1, p.style.left = `${ke.right - le.left}px`, p.style.top = `${ke.bottom - le.top}px`, p.style.setProperty("--ink-handle-line-h", `${_e}px`);
  }
  function j(ae) {
    if (C) return;
    const le = t.getBoundingClientRect();
    c.replaceChildren();
    for (const ke of ae.saved) {
      const Ie = T(ke.start, ke.end, le);
      U(c, Ie, le, "ink-hl-rect ink-hl-rect--saved", {
        "data-ink-ann-id": ke.id,
        "data-ink-start": String(ke.start),
        "data-ink-end": String(ke.end)
      });
    }
    f.replaceChildren();
    let he = [];
    for (const ke of ae.pending) {
      const Ie = ae.activeSelectionId === ke.id, _e = T(ke.start, ke.end, le);
      Ie && (he = _e), U(
        f,
        _e,
        le,
        Ie ? "ink-hl-rect ink-hl-rect--pending ink-hl-rect--active" : "ink-hl-rect ink-hl-rect--pending",
        {
          "data-ink-sel-id": ke.id,
          "data-ink-start": String(ke.start),
          "data-ink-end": String(ke.end)
        }
      );
    }
    if (ae.preview && ae.preview.end > ae.preview.start) {
      const ke = T(ae.preview.start, ae.preview.end, le);
      U(f, ke, le, "ink-hl-rect ink-hl-rect--pending ink-hl-rect--active", {
        "data-ink-preview": "true",
        "data-ink-start": String(ae.preview.start),
        "data-ink-end": String(ae.preview.end)
      }), H([], le);
      return;
    }
    H(he, le);
  }
  function O() {
    C || w !== void 0 || (w = o.requestAnimationFrame(() => {
      w = void 0, j(y);
    }));
  }
  let L = null;
  function q(ae, le) {
    if (!L) return;
    const he = L.isTouch ? e.touchHandleYOffset ?? Math.max(Fm, Math.min(Jm, Math.round($))) : 0, ke = z(ae, le - he, { allowFallbackOnIgnored: !0 });
    if (ke === null) return;
    const { offset: Ie, blocked: _e } = Sc(y.saved, L.fixedOffset, ke);
    if (_e ? L.notifiedBlocked || (L.notifiedBlocked = !0, e.onBlockedBySaved()) : L.notifiedBlocked = !1, Ie === L.fixedOffset) return;
    let Oe, Xe;
    Ie < L.fixedOffset ? (Oe = Ie, Xe = L.fixedOffset, L.side = "start") : (Oe = L.fixedOffset, Xe = Ie, L.side = "end"), n.slice(Oe, Xe).trim() && e.onHandleChange(L.selectionId, Oe, Xe);
  }
  function J(ae, le) {
    u.classList.toggle("ink-sel-handle--dragging", ae && le === "start"), p.classList.toggle("ink-sel-handle--dragging", ae && le === "end");
  }
  function Y() {
    if (!L) return;
    const ae = L.selectionId;
    L = null, J(!1), e.onHandleCommit(ae);
  }
  function K(ae, le, he) {
    const ke = e.getActiveRange();
    ke && (L = {
      selectionId: ke.id,
      side: ae,
      fixedOffset: ae === "start" ? ke.end : ke.start,
      touchId: he,
      isTouch: le,
      notifiedBlocked: !1
    }, J(!0, ae));
  }
  const G = (ae) => (le) => {
    if (le.touches.length !== 1) return;
    le.preventDefault(), le.stopPropagation();
    const he = le.touches[0];
    K(ae, !0, he.identifier);
  }, Q = (ae) => (le) => {
    le.button === 0 && (le.preventDefault(), le.stopPropagation(), K(ae, !1, null));
  }, S = (ae) => {
    if (!L || !L.isTouch) return;
    const le = Array.from(ae.touches).find((he) => he.identifier === L.touchId);
    le && (ae.preventDefault(), q(le.clientX, le.clientY), L && J(!0, L.side));
  }, k = (ae) => {
    !L || !L.isTouch || Array.from(ae.changedTouches).some((le) => le.identifier === L.touchId) && (ae.preventDefault(), Y());
  }, v = (ae) => {
    !L || L.isTouch || (ae.preventDefault(), q(ae.clientX, ae.clientY), L && J(!0, L.side));
  }, E = () => {
    !L || L.isTouch || Y();
  }, se = G("start"), pe = G("end"), B = Q("start"), D = Q("end");
  u.addEventListener("touchstart", se, { passive: !1 }), p.addEventListener("touchstart", pe, { passive: !1 }), u.addEventListener("mousedown", B), p.addEventListener("mousedown", D), r.addEventListener("touchmove", S, { passive: !1 }), r.addEventListener("touchend", k, { passive: !1 }), r.addEventListener("touchcancel", k, { passive: !1 }), r.addEventListener("mousemove", v), r.addEventListener("mouseup", E), o.addEventListener("resize", O), r.addEventListener("scroll", O, !0);
  let W;
  return typeof ResizeObserver == "function" && (W = new ResizeObserver(() => O()), W.observe(t)), {
    element: s,
    startHandle: u,
    endHandle: p,
    render(ae) {
      y = ae, j(ae);
    },
    sync() {
      j(y);
    },
    isHandleTarget(ae) {
      return ae instanceof Node && (u.contains(ae) || p.contains(ae));
    },
    dispose() {
      C = !0, L = null, w !== void 0 && (o.cancelAnimationFrame(w), w = void 0), W == null || W.disconnect(), o.removeEventListener("resize", O), r.removeEventListener("scroll", O, !0), u.removeEventListener("touchstart", se), p.removeEventListener("touchstart", pe), u.removeEventListener("mousedown", B), p.removeEventListener("mousedown", D), r.removeEventListener("touchmove", S), r.removeEventListener("touchend", k), r.removeEventListener("touchcancel", k), r.removeEventListener("mousemove", v), r.removeEventListener("mouseup", E), s.remove();
    }
  };
}
function Xm(e) {
  let t = null, n = null, i = null, a = !1;
  const r = e.root.ownerDocument, o = (l) => {
    if (l.button !== 0 || e.isIgnoredTarget(l)) return;
    const u = e.pointToOffset(l.clientX, l.clientY);
    if (u === null) return;
    l.preventDefault();
    const p = e.findSavedAt(u);
    if (p) {
      i = p, t = n = null;
      return;
    }
    i = null, t = n = u, e.preview(null);
  }, s = (l) => {
    if (t === null) return;
    const u = e.pointToOffset(l.clientX, l.clientY, { allowFallbackOnIgnored: !0 });
    if (u === null) return;
    n = u;
    const p = Math.min(t, n), y = Math.max(t, n);
    y > p ? e.preview(p, y) : e.preview(null);
  }, c = () => {
    if (t === null || n === null) return;
    const l = Math.min(t, n), u = Math.max(t, n);
    if (t = n = null, e.preview(null), u > l)
      e.addRange(l, u, { mergeAdjacent: !1, activate: !0 }), a = !0;
    else {
      const p = e.findPendingAt(l);
      p && (e.activateSelection(p.id), a = !0);
    }
  }, f = (l) => {
    if (e.isIgnoredTarget(l)) return;
    if (a) {
      a = !1;
      return;
    }
    if (i) {
      const $ = i;
      i = null, e.selectExisting($);
      return;
    }
    const u = e.pointToOffset(l.clientX, l.clientY);
    if (u === null) return;
    const p = e.findSavedAt(u);
    if (p) {
      e.selectExisting(p);
      return;
    }
    const y = e.findPendingAt(u);
    y && e.activateSelection(y.id);
  };
  return e.root.addEventListener("mousedown", o), e.root.addEventListener("click", f), r.addEventListener("mousemove", s), r.addEventListener("mouseup", c), () => {
    t = n = null, i = null, e.root.removeEventListener("mousedown", o), e.root.removeEventListener("click", f), r.removeEventListener("mousemove", s), r.removeEventListener("mouseup", c);
  };
}
const Zm = 300, Qm = 10;
function eg(e, t = {}) {
  const n = t.longPressMs ?? Zm;
  let i, a;
  const r = () => {
    a !== void 0 && (clearTimeout(a), a = void 0);
  }, o = (u) => {
    e.isIgnoredTarget(u) || u.preventDefault();
  }, s = (u) => {
    if (e.isIgnoredTarget(u) || (r(), i = void 0, u.touches.length !== 1)) return;
    const p = u.touches[0], y = e.pointToOffset(p.clientX, p.clientY);
    y !== null && (i = {
      id: p.identifier,
      startX: p.clientX,
      startY: p.clientY,
      startOffset: y,
      moved: !1,
      long: !1,
      selectionId: null,
      anchorStart: y,
      anchorEnd: y,
      notifiedBlocked: !1
    }, a = setTimeout(() => {
      var z;
      if (a = void 0, !i || i.moved) return;
      i.long = !0;
      const $ = e.findSavedAt(i.startOffset);
      if ($) {
        e.selectExisting($);
        return;
      }
      const w = e.findWordRange(i.startOffset);
      if (!w) return;
      const C = e.addRange(w.start, w.end, { mergeAdjacent: !1, activate: !0 });
      C && ((z = navigator.vibrate) == null || z.call(navigator, 15), i.selectionId = C.id, i.anchorStart = C.start, i.anchorEnd = C.end);
    }, n));
  }, c = (u) => {
    if (!i) return;
    const p = Array.from(u.touches).find((H) => H.identifier === i.id);
    if (!i.long) {
      (!p || u.touches.length !== 1 || Math.hypot(p.clientX - i.startX, p.clientY - i.startY) > Qm) && (i.moved = !0, r());
      return;
    }
    if (!p || u.touches.length !== 1 || (u.preventDefault(), !i.selectionId)) return;
    const y = e.pointToOffset(p.clientX, p.clientY, { allowFallbackOnIgnored: !0 });
    if (y === null) return;
    const $ = y >= i.anchorStart ? i.anchorStart : i.anchorEnd, w = y >= i.anchorStart ? Math.max(i.anchorEnd, y) : y, { offset: C, blocked: z } = e.clampAgainstSaved($, w);
    z ? i.notifiedBlocked || (i.notifiedBlocked = !0, e.notify("不能越过已有标注。")) : i.notifiedBlocked = !1;
    const T = Math.min($, C), U = Math.max($, C);
    U > T && e.updateRange(i.selectionId, T, U, { commit: !1 });
  }, f = (u) => {
    r();
    const p = i;
    if (i = void 0, !p || !Array.from(u.changedTouches).some((C) => C.identifier === p.id)) return;
    if (p.long) {
      u.preventDefault(), p.selectionId && e.commitSelection(p.selectionId);
      return;
    }
    if (p.moved) return;
    u.preventDefault();
    const y = e.findSavedAt(p.startOffset);
    if (y) {
      e.selectExisting(y);
      return;
    }
    const $ = e.findPendingAt(p.startOffset);
    if ($) {
      e.activateSelection($.id);
      return;
    }
    const w = e.findSentenceRange(p.startOffset);
    w && e.addRange(w.start, w.end, { mergeAdjacent: !0, activate: !0 });
  }, l = () => {
    r();
    const u = i;
    i = void 0, u != null && u.long && u.selectionId && e.commitSelection(u.selectionId);
  };
  return e.root.addEventListener("contextmenu", o), e.root.addEventListener("selectstart", o), e.root.addEventListener("touchstart", s, { passive: !0 }), e.root.addEventListener("touchmove", c, { passive: !1 }), e.root.addEventListener("touchend", f, { passive: !1 }), e.root.addEventListener("touchcancel", l), () => {
    r(), i = void 0, e.root.removeEventListener("contextmenu", o), e.root.removeEventListener("selectstart", o), e.root.removeEventListener("touchstart", s), e.root.removeEventListener("touchmove", c), e.root.removeEventListener("touchend", f), e.root.removeEventListener("touchcancel", l);
  };
}
const Se = /* @__PURE__ */ dt({
  active: !1,
  chatId: "",
  messageId: null,
  swipeId: "",
  inputMode: "desktop",
  selections: [],
  activeSelectionId: null,
  rangeAnchorToken: null
});
let we;
const wa = (e, t) => e.start < t.end && t.start < e.end, yl = /[.!?。！？]/u, tg = /[”’"'」』）)\]】]/u, io = /[\p{Script=Latin}\p{N}_]/u, xl = /[\p{Script=Latin}\p{N}_'’-]/u, ao = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
function Tr(e, t) {
  return !e.length || t <= 0 ? 0 : t >= e.length ? e.length - 1 : e[t] === `
` && t > 0 && e[t - 1] !== `
` ? t - 1 : t;
}
function ng(e, t) {
  if (!e.length) return null;
  const n = Tr(e, t);
  let i = n;
  for (; i > 0 && e[i - 1] !== `
`; ) i--;
  let a = n;
  for (; a < e.length && e[a] !== `
`; ) a++;
  if (!e.slice(i, a).trim()) return null;
  const r = [];
  let o = i, s = i;
  const c = (u, p) => {
    let y = u, $ = p;
    for (; y < $ && /\s/.test(e[y]); ) y++;
    for (; $ > y && /\s/.test(e[$ - 1]); ) $--;
    $ > y && r.push({ start: y, end: $ });
  };
  for (; s < a; )
    if (yl.test(e[s])) {
      for (; s < a && yl.test(e[s]); ) s++;
      for (; s < a && tg.test(e[s]); ) s++;
      c(o, s), o = s;
    } else
      s++;
  if (o < a && c(o, a), !r.length) return null;
  for (const u of r)
    if (n >= u.start && n < u.end) return u;
  let f = r[0], l = 1 / 0;
  for (const u of r) {
    const p = n < u.start ? u.start - n : n - (u.end - 1);
    p < l && (l = p, f = u);
  }
  return f;
}
function ig(e, t, n = []) {
  if (!e.length) return null;
  let i = Tr(e, t), a = i;
  for (; a > 0 && e[a - 1] !== `
`; ) a--;
  let r = i;
  for (; r < e.length && e[r] !== `
`; ) r++;
  if (/\s/.test(e[i]))
    if (i > a && !/\s/.test(e[i - 1]))
      i = i - 1;
    else {
      let f = i;
      for (; f < r && /\s/.test(e[f]); ) f++;
      if (f < r)
        i = f;
      else {
        let l = i;
        for (; l > a && /\s/.test(e[l - 1]); ) l--;
        if (l > a) i = l - 1;
        else return null;
      }
    }
  let o = a, s = r;
  for (const f of n) {
    if (i >= f.start && i < f.end) return null;
    f.end <= i && f.end > o && (o = f.end), f.start > i && f.start < s && (s = f.start);
  }
  if (o >= s) return null;
  const c = e[i];
  if (io.test(c)) {
    let f = i, l = i + 1;
    for (; f > o && xl.test(e[f - 1]); ) f--;
    for (; l < s && xl.test(e[l]); ) l++;
    for (; f < i && !io.test(e[f]); ) f++;
    for (; l > i + 1 && !io.test(e[l - 1]); ) l--;
    return { start: f, end: l };
  }
  if (ao.test(c)) {
    let f = i, l = i + 1;
    for (; f > o && ao.test(e[f - 1]); ) f--;
    for (; l < s && ao.test(e[l]); ) l++;
    if (typeof Intl < "u" && typeof Intl.Segmenter == "function") {
      const $ = new Intl.Segmenter("zh", { granularity: "word" }), w = e.slice(f, l), C = i - f;
      for (const z of $.segment(w)) {
        const T = z.index, U = z.index + z.segment.length;
        if (C >= T && C < U) {
          const H = U - T;
          if (H >= 2 && H <= 4)
            return { start: f + T, end: f + U };
          if (H > 4) {
            const j = Math.max(T, Math.min(C - 1, U - 3)), O = Math.min(U, j + 3);
            return { start: f + j, end: f + O };
          }
          break;
        }
      }
    }
    if (l - f <= 3) return { start: f, end: l };
    const p = i === l - 1 ? l - 2 : i, y = Math.min(l, p + 2);
    return { start: p, end: y };
  }
  return { start: i, end: Math.min(s, i + 1) };
}
function un() {
  we && we.overlay.render({
    saved: we.saved,
    pending: Se.selections,
    activeSelectionId: Se.activeSelectionId ?? null,
    preview: we.previewRange
  });
}
function ag(e, t) {
  var i;
  const n = Tr(e.fullText, t);
  return (i = e.saved.find((a) => n >= a.start && n < a.end)) == null ? void 0 : i.id;
}
function rg(e, t) {
  const n = Tr(e.fullText, t);
  return Se.selections.find((i) => n >= i.start && n < i.end);
}
function og(e, t, n = {}) {
  var f, l, u;
  if (!we || !Number.isInteger(e) || !Number.isInteger(t)) return;
  let i = Math.min(e, t), a = Math.max(e, t);
  if (i < 0 || a > we.fullText.length || a <= i || !we.fullText.slice(i, a).trim()) return;
  const r = n.mergeAdjacent === !0, o = /* @__PURE__ */ new Set();
  let s = !0;
  for (; s; ) {
    s = !1;
    for (const p of Se.selections) {
      if (o.has(p)) continue;
      const y = r && (p.end <= i && !we.fullText.slice(p.end, i).trim() || a <= p.start && !we.fullText.slice(a, p.start).trim());
      (wa({ start: i, end: a }, p) || y) && (i = Math.min(i, p.start), a = Math.max(a, p.end), o.add(p), s = !0);
    }
  }
  if (we.saved.some((p) => wa({ start: i, end: a }, p))) {
    (l = (f = we.callbacks).onNotice) == null || l.call(f, "这段文字已有标注，请选择其他片段。");
    return;
  }
  const c = {
    id: ((u = [...o][0]) == null ? void 0 : u.id) ?? crypto.randomUUID(),
    start: i,
    end: a,
    anchor: $a(we.fullText, i, a),
    preview: we.fullText.slice(i, a)
  };
  return Se.selections = [
    ...Se.selections.filter((p) => !o.has(p)),
    c
  ].sort((p, y) => p.start - y.start), n.activate !== !1 && (Se.activeSelectionId = c.id), un(), c;
}
function wl(e, t, n, i = {}) {
  if (!we || !Number.isInteger(t) || !Number.isInteger(n)) return;
  const a = Se.selections.find((s) => s.id === e);
  if (!a) return;
  const r = Math.max(0, Math.min(t, n)), o = Math.min(we.fullText.length, Math.max(t, n));
  if (!(o <= r || !we.fullText.slice(r, o).trim()) && !we.saved.some((s) => wa({ start: r, end: o }, s)))
    return a.start = r, a.end = o, a.preview = we.fullText.slice(r, o), a.anchor = $a(we.fullText, r, o), Se.activeSelectionId = a.id, i.commit ? Io(a.id) : (un(), a);
}
function Io(e) {
  if (!we) return;
  const t = Se.selections.find((o) => o.id === e);
  if (!t) {
    un();
    return;
  }
  let n = t.start, i = t.end;
  const a = /* @__PURE__ */ new Set([t]);
  let r = !0;
  for (; r; ) {
    r = !1;
    for (const o of Se.selections)
      a.has(o) || wa({ start: n, end: i }, o) && (n = Math.min(n, o.start), i = Math.max(i, o.end), a.add(o), r = !0);
  }
  if (a.size > 1 && !we.saved.some((o) => wa({ start: n, end: i }, o))) {
    const o = {
      id: t.id,
      start: n,
      end: i,
      anchor: $a(we.fullText, n, i),
      preview: we.fullText.slice(n, i)
    };
    return Se.selections = [
      ...Se.selections.filter((s) => !a.has(s)),
      o
    ].sort((s, c) => s.start - c.start), Se.activeSelectionId = o.id, un(), o;
  }
  return Se.selections = [...Se.selections].sort((o, s) => o.start - s.start), Se.activeSelectionId = t.id, un(), t;
}
function _c(e) {
  e === null ? Se.activeSelectionId = null : Se.selections.some((t) => t.id === e) && (Se.activeSelectionId = e), un();
}
function sg(e) {
  Se.selections = Se.selections.filter((t) => t.id !== e), Se.activeSelectionId === e && (Se.activeSelectionId = null), un();
}
function lg() {
  Se.selections = [], Se.activeSelectionId = null, Se.rangeAnchorToken = null, we && (we.previewRange = null), un();
}
function dg(e, t, n, i = {}) {
  var O, L, q;
  _n();
  const a = Dt(), r = (O = a.chat) == null ? void 0 : O[e];
  if (!r) throw new Error("消息不存在");
  const o = t.matches(".mes_text") ? t : t.querySelector(".mes_text");
  if (!o) throw new Error("消息正文容器不存在");
  const s = kt(a), c = dn(r);
  if (i.chatId !== void 0 && i.chatId !== s || i.swipeId !== void 0 && i.swipeId !== c)
    return;
  const { text: f, segments: l } = Ja(o), u = r.mes, p = xi(V.globalCharacters, Ne.characters), y = [];
  for (const J of ((L = cn(r, c)) == null ? void 0 : L.annotations) ?? []) {
    const Y = Vi(f, J.anchor, { characters: p }), K = Y.status === "orphaned" ? Vi(u, J.anchor, { characters: p }) : Y;
    if (K.status === "orphaned") continue;
    const G = Math.max(0, Math.min(f.length, K.start)), Q = Math.max(G, Math.min(f.length, K.end));
    Q > G && y.push({ start: G, end: Q, id: J.id });
  }
  const $ = o.getAttribute("style"), w = o.classList.contains("ink-annotating");
  o.classList.add("ink-annotating"), o.style.setProperty("user-select", "none"), o.style.setProperty("-webkit-user-select", "none"), o.style.setProperty("-webkit-touch-callout", "none");
  const C = (J, Y, K) => i.pointToOffset ? i.pointToOffset(J, Y, K) : wc(o, l, J, Y, K), z = Ym({
    root: o,
    fullText: f,
    segments: l,
    saved: y,
    pointToOffset: C,
    touchHandleYOffset: i.touchHandleYOffset,
    getActiveRange: () => {
      const J = Se.activeSelectionId;
      return J ? Se.selections.find((Y) => Y.id === J) ?? null : null;
    },
    onHandleChange: (J, Y, K) => {
      wl(J, Y, K, { commit: !1 });
    },
    onHandleCommit: (J) => {
      Io(J);
    },
    onBlockedBySaved: () => {
      var J;
      (J = n.onNotice) == null || J.call(n, "不能越过已有标注。");
    }
  }), T = i.inputMode ?? ((q = window.matchMedia) != null && q.call(window, "(pointer: coarse)").matches ? "mobile" : "desktop");
  we = {
    root: o,
    fullText: f,
    expectedMessageText: u,
    segments: l,
    saved: y,
    callbacks: n,
    overlay: z,
    previewRange: null,
    cleanup: () => {
    },
    style: $,
    hadClass: w
  }, Object.assign(Se, {
    active: !0,
    chatId: s,
    messageId: e,
    swipeId: c,
    inputMode: T,
    selections: [],
    activeSelectionId: null,
    rangeAnchorToken: null
  }), un();
  const U = {
    root: o,
    fullText: f,
    segments: l,
    pointToOffset: C,
    isIgnoredTarget: (J) => z.isHandleTarget(J.target) || Km(J, o),
    findSavedAt: (J) => we ? ag(we, J) : void 0,
    findPendingAt: (J) => we ? rg(we, J) : void 0,
    findSentenceRange: (J) => ng(f, J),
    findWordRange: (J) => ig(f, J, y),
    clampAgainstSaved: (J, Y) => Sc(y, J, Y),
    preview: (J, Y) => {
      we && (J === null || Y === null || Y === void 0 || Y <= J ? we.previewRange = null : we.previewRange = { start: J, end: Y }, un());
    },
    addRange: (J, Y, K) => og(J, Y, K),
    updateRange: (J, Y, K, G) => wl(J, Y, K, G),
    commitSelection: (J) => {
      Io(J);
    },
    selectExisting: (J) => {
      var Y;
      (Y = n.onSelectExisting) == null || Y.call(n, J);
    },
    activateSelection: (J) => {
      _c(J);
    },
    notify: (J) => {
      var Y;
      (Y = n.onNotice) == null || Y.call(n, J);
    }
  }, H = T === "mobile" ? eg(U, { longPressMs: i.longPressMs }) : Xm(U), j = (J) => {
    J.key === "Escape" && !J.isComposing && (J.preventDefault(), _n());
  };
  o.ownerDocument.addEventListener("keydown", j), we.cleanup = () => {
    H(), o.ownerDocument.removeEventListener("keydown", j);
  };
}
function _n() {
  const e = we;
  e && (e.cleanup(), e.overlay.dispose(), e.hadClass || e.root.classList.remove("ink-annotating"), e.root.className || e.root.removeAttribute("class"), e.style === null ? e.root.removeAttribute("style") : e.root.setAttribute("style", e.style)), we = void 0, Object.assign(Se, {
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
async function cg() {
  if (!we || Se.messageId === null) return;
  const e = we.callbacks.onConfirm, t = {
    chatId: Se.chatId,
    messageId: Se.messageId,
    swipeId: Se.swipeId,
    expectedMessageText: we.expectedMessageText,
    domText: we.fullText,
    selections: Se.selections.map((n) => ({
      ...n,
      anchor: { ...n.anchor }
    }))
  };
  _n(), t.selections.length && await e(t);
}
const Je = /* @__PURE__ */ dt(/* @__PURE__ */ new Map());
function yt(e) {
  return JSON.stringify([e.chatId, e.messageId, e.swipeId, e.annotationId]);
}
function sr(e, t, n, i = {}) {
  const a = yt(e), r = Je.get(a);
  if (r && r.phase !== "error") return;
  const o = {
    key: a,
    target: { ...e },
    phase: t,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: n,
    ...i.reusePending ? { pendingCandidate: r == null ? void 0 : r.pendingCandidate, pendingDraft: r == null ? void 0 : r.pendingDraft, pendingAnchorSync: r == null ? void 0 : r.pendingAnchorSync } : {}
  };
  return Je.set(a, o), o;
}
function ji(e, t) {
  var n;
  return ((n = Je.get(yt(e))) == null ? void 0 : n.runToken) === t;
}
function ug(e, t, n, i) {
  const a = yt(e), r = Je.get(a);
  if (!r || r.runToken !== t) return;
  const o = {
    key: a,
    target: { ...e },
    phase: n,
    runToken: crypto.randomUUID(),
    startedAt: Date.now(),
    cancel: i,
    pendingCandidate: r.pendingCandidate,
    pendingDraft: r.pendingDraft,
    pendingAnchorSync: r.pendingAnchorSync
  };
  return Je.set(a, o), o;
}
function Wt(e, t, n) {
  const i = Je.get(yt(e));
  return !i || i.runToken !== t ? !1 : (Object.assign(i, n), !0);
}
function fg(e) {
  const t = yt(e), n = Je.get(t);
  n && (n.pendingCandidate = void 0, n.pendingDraft = void 0, n.pendingAnchorSync = void 0, n.phase === "error" && n.failedPhase === "saving" && Je.delete(t));
}
function Lt(e, t) {
  return ji(e, t) ? Je.delete(yt(e)) : !1;
}
function Si(e) {
  var n;
  const t = Je.get(yt(e));
  t && (Je.delete(t.key), (n = t.cancel) == null || n.call(t));
}
function $o(e) {
  for (const t of [...Je.values()]) (e === void 0 || t.target.chatId === e) && Si(t.target);
}
const pg = ':host,:host([data-theme="dark"]),[data-theme=dark]{--ink-color-scheme: dark;--ink-bg-base: #16171c;--ink-bg-elevated: #1e2028;--ink-bg-subtle: #252832;--ink-bg-hover: #2c303d;--ink-bg-active: #343949;--ink-bg-glass: rgba(24, 26, 34, .86);--ink-bg-scrim: rgba(11, 12, 16, .72);--ink-text-primary: #ece8e1;--ink-text-secondary: #9b9892;--ink-text-muted: #6e6c67;--ink-text-inverse: #171614;--ink-accent: #d4a359;--ink-accent-hover: #e0b26c;--ink-accent-active: #be8e46;--ink-accent-soft: rgba(212, 163, 89, .14);--ink-accent-soft-hover: rgba(212, 163, 89, .22);--ink-accent-border: rgba(212, 163, 89, .36);--ink-success: #79b48a;--ink-success-soft: rgba(121, 180, 138, .14);--ink-success-border: rgba(121, 180, 138, .34);--ink-warning: #d8a256;--ink-warning-soft: rgba(216, 162, 86, .14);--ink-warning-border: rgba(216, 162, 86, .34);--ink-danger: #d4726a;--ink-danger-hover: #e0837b;--ink-danger-active: #bf615a;--ink-danger-soft: rgba(212, 114, 106, .14);--ink-danger-border: rgba(212, 114, 106, .36);--ink-info: #7ea3c4;--ink-info-soft: rgba(126, 163, 196, .14);--ink-info-border: rgba(126, 163, 196, .34);--ink-border: rgba(255, 255, 255, .08);--ink-border-strong: rgba(255, 255, 255, .16);--ink-border-subtle: rgba(255, 255, 255, .045);--ink-focus-ring: 0 0 0 2px rgba(212, 163, 89, .38);--ink-shadow-sm: 0 2px 8px rgba(0, 0, 0, .24), 0 1px 2px rgba(0, 0, 0, .18);--ink-shadow-md: 0 10px 28px rgba(0, 0, 0, .36), 0 2px 6px rgba(0, 0, 0, .22);--ink-shadow-lg: 0 22px 58px rgba(0, 0, 0, .5), 0 4px 16px rgba(0, 0, 0, .28);--ink-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;--ink-font-serif: Georgia, "Songti SC", "Noto Serif SC", STSong, serif;--ink-font-mono: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;--ink-text-xs: 12px;--ink-text-sm: 13px;--ink-text-base: 14px;--ink-text-md: 15px;--ink-text-lg: 17px;--ink-text-xl: 20px;--ink-space-1: 4px;--ink-space-2: 8px;--ink-space-3: 12px;--ink-space-4: 16px;--ink-space-5: 20px;--ink-space-6: 24px;--ink-radius-xs: 4px;--ink-radius-sm: 7px;--ink-radius-md: 10px;--ink-radius-lg: 14px;--ink-radius-xl: 18px;--ink-radius-pill: 9999px;--ink-ease: cubic-bezier(.22, 1, .36, 1);--ink-duration-fast: .15s;--ink-duration-normal: .19s;--ink-duration-slow: .22s;--ink-touch-min: 44px;--ink-safe-bottom: env(safe-area-inset-bottom, 0px);--ink-z-dropdown: 100;--ink-z-modal: 25000;--ink-z-confirm: 26000;--ink-z-toast: 27000}:host([data-theme="light"]),[data-theme=light]{--ink-color-scheme: light;--ink-bg-base: #faf8f4;--ink-bg-elevated: #f2ede4;--ink-bg-subtle: #ebe4d8;--ink-bg-hover: #e3dacb;--ink-bg-active: #d9cebc;--ink-bg-glass: rgba(250, 248, 244, .88);--ink-bg-scrim: rgba(34, 29, 25, .42);--ink-text-primary: #2b2623;--ink-text-secondary: #686058;--ink-text-muted: #938a80;--ink-text-inverse: #faf8f4;--ink-accent: #9c6e2c;--ink-accent-hover: #875d22;--ink-accent-active: #724d1a;--ink-accent-soft: rgba(156, 110, 44, .11);--ink-accent-soft-hover: rgba(156, 110, 44, .18);--ink-accent-border: rgba(156, 110, 44, .34);--ink-success: #3e7a52;--ink-success-soft: rgba(62, 122, 82, .11);--ink-success-border: rgba(62, 122, 82, .28);--ink-warning: #a66c1f;--ink-warning-soft: rgba(166, 108, 31, .11);--ink-warning-border: rgba(166, 108, 31, .28);--ink-danger: #b54842;--ink-danger-hover: #9f3c37;--ink-danger-active: #8b332e;--ink-danger-soft: rgba(181, 72, 66, .1);--ink-danger-border: rgba(181, 72, 66, .28);--ink-info: #3d5a6c;--ink-info-soft: rgba(61, 90, 108, .11);--ink-info-border: rgba(61, 90, 108, .28);--ink-border: rgba(43, 38, 35, .1);--ink-border-strong: rgba(43, 38, 35, .19);--ink-border-subtle: rgba(43, 38, 35, .06);--ink-focus-ring: 0 0 0 2px rgba(156, 110, 44, .3);--ink-shadow-sm: 0 2px 8px rgba(43, 38, 35, .06), 0 1px 2px rgba(43, 38, 35, .04);--ink-shadow-md: 0 10px 28px rgba(43, 38, 35, .1), 0 2px 6px rgba(43, 38, 35, .06);--ink-shadow-lg: 0 24px 60px rgba(43, 38, 35, .16), 0 6px 16px rgba(43, 38, 35, .08)}:host{all:initial;display:block;color-scheme:var(--ink-color-scheme);font-family:var(--ink-font-sans);font-size:var(--ink-text-base);line-height:1.5;color:var(--ink-text-primary);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}*,*:before,*:after{box-sizing:border-box}button,input,textarea{font-family:inherit;font-size:inherit;color:inherit}@media(prefers-reduced-motion:reduce){:host,:host([data-theme="dark"]),:host([data-theme="light"]),[data-theme=dark],[data-theme=light]{--ink-duration-fast: .01ms;--ink-duration-normal: .01ms;--ink-duration-slow: .01ms}*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}', mg = '::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--ink-border-strong);border-radius:var(--ink-radius-pill)}::-webkit-scrollbar-thumb:hover{background:var(--ink-text-muted)}.ink-icon{display:inline-block;flex-shrink:0;vertical-align:middle;pointer-events:none}@keyframes ink-spin{to{transform:rotate(360deg)}}.ink-spinner{display:inline-block;width:14px;height:14px;border-radius:50%;border:1.75px solid currentColor;border-right-color:transparent;animation:ink-spin .68s linear infinite;flex-shrink:0}.ink-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;border-radius:var(--ink-radius-sm);font-weight:500;letter-spacing:.01em;line-height:1;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;text-decoration:none;background:transparent;color:var(--ink-text-primary);transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-btn:active:not(:disabled){transform:translateY(.5px)}.ink-btn:disabled{opacity:.46;cursor:not-allowed}.ink-btn--sm{height:30px;padding:0 11px;font-size:var(--ink-text-xs);border-radius:var(--ink-radius-sm)}.ink-btn--md{height:36px;padding:0 15px;font-size:var(--ink-text-sm);border-radius:var(--ink-radius-sm)}.ink-btn--icon.ink-btn--sm{width:30px;padding:0}.ink-btn--icon.ink-btn--md{width:36px;padding:0}.ink-btn--primary{background:var(--ink-accent);color:var(--ink-text-inverse);border-color:transparent;box-shadow:0 1px 2px #00000029}.ink-btn--primary:hover:not(:disabled){background:var(--ink-accent-hover)}.ink-btn--primary:active:not(:disabled){background:var(--ink-accent-active)}.ink-btn--secondary{background:var(--ink-bg-subtle);color:var(--ink-text-primary);border-color:var(--ink-border)}.ink-btn--secondary:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-btn--secondary:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--ghost{background:transparent;color:var(--ink-text-secondary);border-color:transparent}.ink-btn--ghost:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-btn--ghost:active:not(:disabled){background:var(--ink-bg-active)}.ink-btn--danger{background:var(--ink-danger-soft);color:var(--ink-danger);border-color:var(--ink-danger-border)}.ink-btn--danger:hover:not(:disabled){background:var(--ink-danger);color:#fff;border-color:var(--ink-danger)}.ink-btn--danger:active:not(:disabled){background:var(--ink-danger-active)}.ink-btn--capsule{border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border-color:var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-sm)}.ink-btn--capsule:hover:not(:disabled){background:var(--ink-bg-hover);border-color:var(--ink-accent-border)}.ink-btn--loading{cursor:progress}.ink-field{display:flex;flex-direction:column;gap:6px;width:100%}.ink-field-label{display:inline-flex;align-items:center;gap:6px;font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);letter-spacing:.02em}.ink-field-footer{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;min-height:16px}.ink-field-hint{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.45}.ink-field-error{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.45}.ink-field-count{margin-left:auto;flex-shrink:0;font-size:11px;font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-input-wrap{display:flex;align-items:center;gap:8px;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-input-wrap--sm{min-height:32px}.ink-input-wrap--md{min-height:38px}.ink-input-wrap:hover:not(.ink-input-wrap--disabled){border-color:var(--ink-border-strong)}.ink-input-wrap:focus-within:not(.ink-input-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-input-wrap--error,.ink-input-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-input-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-input{flex:1;min-width:0;width:100%;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.45;padding:6px 0}.ink-input::placeholder{color:var(--ink-text-muted)}.ink-input:disabled{cursor:not-allowed}.ink-input-affix{display:inline-flex;align-items:center;color:var(--ink-text-muted);flex-shrink:0}.ink-input-toggle{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:-4px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-input-toggle:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-input-toggle:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap{display:flex;width:100%;background:var(--ink-bg-subtle);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-textarea-wrap:hover:not(.ink-textarea-wrap--disabled){border-color:var(--ink-border-strong)}.ink-textarea-wrap:focus-within:not(.ink-textarea-wrap--disabled){border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-textarea-wrap--error,.ink-textarea-wrap--error:focus-within{border-color:var(--ink-danger-border);box-shadow:0 0 0 2px var(--ink-danger-soft)}.ink-textarea-wrap--disabled{opacity:.52;cursor:not-allowed}.ink-textarea{width:100%;min-width:0;border:none;outline:none;background:transparent;color:var(--ink-text-primary);font-size:var(--ink-text-sm);line-height:1.55;padding:9px 11px}.ink-textarea::placeholder{color:var(--ink-text-muted)}.ink-textarea--mono{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);line-height:1.6}.ink-textarea--resize-none{resize:none}.ink-textarea--resize-vertical{resize:vertical}.ink-select{position:relative;width:100%}.ink-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;background:var(--ink-bg-subtle);color:var(--ink-text-primary);border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);padding:0 11px;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-select-trigger--sm{min-height:32px;font-size:var(--ink-text-xs)}.ink-select-trigger--md{min-height:38px;font-size:var(--ink-text-sm)}.ink-select-trigger:hover:not(:disabled){border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-select-trigger:focus-visible,.ink-select-trigger--open{outline:none;border-color:var(--ink-accent-border);background:var(--ink-bg-elevated);box-shadow:var(--ink-focus-ring)}.ink-select-trigger--error{border-color:var(--ink-danger-border)}.ink-select-trigger:disabled{opacity:.5;cursor:not-allowed}.ink-select-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-thumb{width:24px;height:24px;border-radius:5px;object-fit:cover;object-position:center 20%;flex-shrink:0;border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-select-trigger--sm .ink-select-thumb{width:20px;height:20px;border-radius:4px}.ink-select-placeholder{color:var(--ink-text-muted)}.ink-select-chevron{color:var(--ink-text-muted);transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-select-trigger--open .ink-select-chevron{transform:rotate(180deg);color:var(--ink-accent)}.ink-select-menu{position:absolute;top:calc(100% + 5px);left:0;right:0;z-index:var(--ink-z-dropdown);max-height:272px;overflow-y:auto;padding:5px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-md);box-shadow:var(--ink-shadow-md)}.ink-select-group-label{padding:7px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-text-muted);-webkit-user-select:none;user-select:none}.ink-select-group-label:not(:first-child){margin-top:4px;padding-top:9px;border-top:1px solid var(--ink-border-subtle)}.ink-select-option{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 9px;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-primary);text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-select-option--active:not(.ink-select-option--disabled),.ink-select-option:hover:not(.ink-select-option--disabled){background:var(--ink-bg-hover)}.ink-select-option--selected{background:var(--ink-accent-soft)}.ink-select-option--selected:hover:not(.ink-select-option--disabled),.ink-select-option--selected.ink-select-option--active:not(.ink-select-option--disabled){background:var(--ink-accent-soft-hover)}.ink-select-option--disabled{opacity:.42;cursor:not-allowed}.ink-select-option-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-select-option-label{font-size:var(--ink-text-sm);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option--selected .ink-select-option-label{color:var(--ink-accent);font-weight:500}.ink-select-option-subtitle{font-size:var(--ink-text-xs);color:var(--ink-text-muted);line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-select-option-check{color:var(--ink-accent);flex-shrink:0}.ink-select-empty{padding:14px 10px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-dropdown-enter-active,.ink-dropdown-leave-active{transition:opacity var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease);transform-origin:top center}.ink-dropdown-enter-from,.ink-dropdown-leave-to{opacity:0;transform:translateY(-4px) scale(.985)}.ink-switch{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;width:100%;cursor:pointer;-webkit-user-select:none;user-select:none}.ink-switch--disabled{opacity:.48;cursor:not-allowed}.ink-switch-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-switch-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);line-height:1.4}.ink-switch-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-switch-control{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;cursor:inherit;flex-shrink:0;margin-top:1px}.ink-switch-control:focus-visible .ink-switch-track{box-shadow:var(--ink-focus-ring)}.ink-switch-track{position:relative;display:inline-flex;align-items:center;width:40px;height:22px;padding:2px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-strong);transition:background-color var(--ink-duration-normal) var(--ink-ease),border-color var(--ink-duration-normal) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-switch-track--checked{background:var(--ink-accent);border-color:var(--ink-accent)}.ink-switch-thumb{width:16px;height:16px;border-radius:50%;background:var(--ink-text-secondary);box-shadow:0 1px 3px #00000047;transform:translate(0);transition:transform var(--ink-duration-normal) var(--ink-ease),background-color var(--ink-duration-normal) var(--ink-ease)}.ink-switch-track--checked .ink-switch-thumb{transform:translate(18px);background:var(--ink-text-inverse)}.ink-modal-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-modal);display:flex;align-items:center;justify-content:center;padding:24px;background:var(--ink-bg-scrim);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.ink-modal{position:relative;display:flex;flex-direction:column;width:100%;max-height:min(86vh,820px);background:var(--ink-bg-base);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl);box-shadow:var(--ink-shadow-lg);overflow:hidden;outline:none}.ink-modal--sm{max-width:440px}.ink-modal--md{max-width:620px}.ink-modal--lg{max-width:860px}.ink-modal--xl{max-width:1040px}.ink-modal-handle{display:none}.ink-modal-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px 16px;border-bottom:1px solid var(--ink-border);flex-shrink:0}.ink-modal-heading{display:flex;flex-direction:column;gap:4px;min-width:0}.ink-modal-title{margin:0;font-size:var(--ink-text-lg);font-weight:600;letter-spacing:-.01em;color:var(--ink-text-primary);line-height:1.3}.ink-modal-subtitle{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-modal-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;margin:-4px -6px 0 0;border:none;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-modal-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-modal-close:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-modal-body{flex:1;min-height:0;overflow-y:auto;padding:20px 24px}.ink-modal-footer{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 24px 18px;border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated);flex-shrink:0}.ink-modal-enter-active,.ink-modal-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-active .ink-modal,.ink-modal-leave-active .ink-modal,.ink-modal-enter-active .ink-confirm,.ink-modal-leave-active .ink-confirm{transition:transform var(--ink-duration-slow) var(--ink-ease),opacity var(--ink-duration-normal) var(--ink-ease)}.ink-modal-enter-from,.ink-modal-leave-to{opacity:0}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal,.ink-modal-enter-from .ink-confirm,.ink-modal-leave-to .ink-confirm{opacity:0;transform:translateY(10px) scale(.985)}.ink-confirm-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:var(--ink-z-confirm);display:flex;align-items:center;justify-content:center;padding:20px;background:var(--ink-bg-scrim);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}.ink-confirm{width:100%;max-width:400px;padding:22px 24px 20px;background:var(--ink-bg-elevated);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-lg);box-shadow:var(--ink-shadow-lg);outline:none}.ink-confirm-header{display:flex;align-items:center;gap:12px;margin-bottom:10px}.ink-confirm-badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);color:var(--ink-accent);flex-shrink:0}.ink-confirm-badge--danger{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-confirm-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-confirm-message{margin:0 0 20px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.6;white-space:pre-wrap}.ink-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px}.ink-toast-region{position:fixed;z-index:var(--ink-z-toast);display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 28px))}.ink-toast-region--top-right{top:18px;right:18px;align-items:flex-end}.ink-toast-region--bottom-center{bottom:calc(20px + var(--ink-safe-bottom));left:50%;transform:translate(-50%);align-items:center}.ink-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;min-width:220px;max-width:100%;padding:10px 12px 10px 14px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);color:var(--ink-text-primary);border:1px solid var(--ink-border-strong);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--ink-shadow-md)}.ink-toast--info{border-color:var(--ink-info-border)}.ink-toast--success{border-color:var(--ink-success-border)}.ink-toast--warning{border-color:var(--ink-warning-border)}.ink-toast--error{border-color:var(--ink-danger-border)}.ink-toast-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.ink-toast--info .ink-toast-icon{color:var(--ink-info)}.ink-toast--success .ink-toast-icon{color:var(--ink-success)}.ink-toast--warning .ink-toast-icon{color:var(--ink-warning)}.ink-toast--error .ink-toast-icon{color:var(--ink-danger)}.ink-toast-message{flex:1;min-width:0;font-size:var(--ink-text-sm);line-height:1.4;word-break:break-word}.ink-toast-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-toast-close:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-toast-enter-active,.ink-toast-leave-active{transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-toast-enter-from,.ink-toast-leave-to{opacity:0;transform:translateY(-6px) scale(.96)}.ink-tabs{position:relative;display:flex}.ink-tabs--horizontal{flex-direction:row;align-items:center;gap:4px;border-bottom:1px solid var(--ink-border);overflow-x:auto;scrollbar-width:none}.ink-tabs--horizontal::-webkit-scrollbar{display:none}.ink-tabs--vertical{flex-direction:column;align-items:stretch;gap:3px}.ink-tab{position:relative;display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-sm);font-weight:500;white-space:nowrap;cursor:pointer;transition:color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab{padding:10px 14px;border-radius:var(--ink-radius-sm) var(--ink-radius-sm) 0 0}.ink-tabs--vertical .ink-tab{justify-content:flex-start;padding:9px 13px;border-radius:var(--ink-radius-sm);text-align:left}.ink-tab:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-tab--active{color:var(--ink-text-primary)}.ink-tabs--vertical .ink-tab--active{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-tab--disabled{opacity:.42;cursor:not-allowed}.ink-tab:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-tabs--horizontal .ink-tab:after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:var(--ink-accent);transform:scaleX(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--horizontal .ink-tab--active:after{transform:scaleX(1);opacity:1}.ink-tabs--vertical .ink-tab:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:2.5px;border-radius:0 2px 2px 0;background:var(--ink-accent);transform:scaleY(0);opacity:0;transition:transform var(--ink-duration-normal) var(--ink-ease),opacity var(--ink-duration-fast) var(--ink-ease)}.ink-tabs--vertical .ink-tab--active:before{transform:scaleY(1);opacity:1}.ink-tab-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.ink-tab-badge{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:11px;font-family:var(--ink-font-mono);line-height:1}.ink-tab--active .ink-tab-badge{background:var(--ink-accent-soft);color:var(--ink-accent)}.ink-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 24px;border:1px dashed var(--ink-border-strong);border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated)}.ink-empty--compact{padding:26px 18px}.ink-empty-medallion{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;margin-bottom:14px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-empty--compact .ink-empty-medallion{width:40px;height:40px;margin-bottom:10px}.ink-empty-title{margin:0 0 6px;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-empty-desc{margin:0;max-width:360px;font-size:var(--ink-text-sm);color:var(--ink-text-secondary);line-height:1.55}.ink-empty-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:18px}@media(max-width:768px){.ink-modal-backdrop{align-items:flex-end;padding:0}.ink-modal{max-width:100%;width:100%;height:auto;max-height:90vh;max-height:90dvh;border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0;border-bottom:none}.ink-modal-handle{display:block;width:38px;height:4px;margin:10px auto 2px;border-radius:var(--ink-radius-pill);background:var(--ink-border-strong);flex-shrink:0}.ink-modal-header{padding:12px 18px 14px}.ink-modal-body{padding:16px 18px}.ink-modal-footer{padding:12px 18px calc(14px + var(--ink-safe-bottom))}.ink-modal-enter-from .ink-modal,.ink-modal-leave-to .ink-modal{opacity:1;transform:translateY(100%)}.ink-toast-region--top-right{top:calc(12px + env(safe-area-inset-top,0px));right:auto;bottom:auto;left:50%;transform:translate(-50%);align-items:center}.ink-btn--md,.ink-select-trigger--md,.ink-input-wrap--md,.ink-modal-close{min-height:var(--ink-touch-min)}.ink-btn--icon.ink-btn--md,.ink-modal-close{min-width:var(--ink-touch-min)}.ink-select-option{min-height:var(--ink-touch-min)}}@media(pointer:coarse){.ink-btn,.ink-select-trigger,.ink-select-option,.ink-modal-close,.ink-input-toggle,.ink-toast-close,.ink-tab{min-height:var(--ink-touch-min)}.ink-btn--icon,.ink-modal-close,.ink-input-toggle,.ink-toast-close{min-width:var(--ink-touch-min)}}', gg = "@keyframes ink-shimmer{0%{background-position:-180% 0}to{background-position:180% 0}}@keyframes ink-card-flash{0%{box-shadow:0 0 #d4a3598c}50%{box-shadow:0 0 0 4px #d4a35947}to{box-shadow:0 0 #d4a35900}}@keyframes ink-cta-pulse{0%,to{box-shadow:0 1px 3px #0000002e,0 0 #d4a35947}50%{box-shadow:0 2px 10px #d4a35942,0 0 0 3px #d4a3591f}}.ink-ann-bar{position:relative;display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(12px + var(--ink-safe-bottom));border-radius:var(--ink-radius-xl);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary)}.ink-ann-bar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-ann-bar-status{display:inline-flex;align-items:center;gap:8px;min-width:0}.ink-ann-bar-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);font-size:var(--ink-text-xs);font-weight:600;letter-spacing:.01em}.ink-ann-bar-hint{font-size:var(--ink-text-xs);color:var(--ink-text-secondary)}.ink-ann-bar-anchor-tip{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:var(--ink-text-xs);line-height:1.35}.ink-ann-bar-anchor-clear{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border:none;border-radius:var(--ink-radius-pill);background:transparent;color:inherit;font-size:11px;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:2px;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-ann-bar-anchor-clear:hover{opacity:.8}.ink-ann-bar-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow-y:auto;padding:2px 0}.ink-ann-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 6px 4px 9px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);color:var(--ink-text-primary);cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),background-color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip:hover{border-color:var(--ink-border-strong);background:var(--ink-bg-hover)}.ink-ann-chip--active{border-color:var(--ink-accent-border);background:var(--ink-accent-soft)}.ink-ann-chip-idx{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:50%;background:var(--ink-accent-soft);color:var(--ink-accent);font-size:10px;font-family:var(--ink-font-mono);font-weight:600;flex-shrink:0}.ink-ann-chip-text{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--ink-font-serif);color:var(--ink-text-primary)}.ink-ann-chip-remove{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-ann-chip-remove:hover{background:var(--ink-danger-soft);color:var(--ink-danger)}.ink-ann-chip-remove:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-ann-bar-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-ann-bar-secondary{display:inline-flex;align-items:center;gap:6px}.ink-ann-bar-cta{border-radius:var(--ink-radius-pill);padding-left:16px;padding-right:16px}.ink-ann-bar-cta--ready{animation:ink-cta-pulse 2.4s var(--ink-ease) infinite}.ink-ann-bar-cta--ready:hover:not(:disabled){transform:translateY(-1px)}.ink-card{position:relative;width:100%;max-width:680px;margin:0 auto;border-radius:12px;color:var(--ink-text-primary);transition:box-shadow var(--ink-duration-normal) var(--ink-ease)}.ink-card--flash{animation:ink-card-flash 1.1s var(--ink-ease) 1}.ink-card-orphan-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-warning);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);color:var(--ink-text-secondary);font-size:11px;font-weight:500;white-space:nowrap;flex-shrink:0}.ink-card-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-card-quote{display:flex;align-items:baseline;gap:8px;min-width:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-card-quote-mark{width:2px;align-self:stretch;min-height:13px;border-radius:2px;background:var(--ink-accent);opacity:.72;flex-shrink:0}.ink-card-quote-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-card-error{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 14px;margin-bottom:8px;border-radius:11px;background:var(--ink-danger-soft);border:1px solid var(--ink-danger-border);color:var(--ink-text-primary)}.ink-card-error-body{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1}.ink-card-error-icon{color:var(--ink-danger);margin-top:2px;flex-shrink:0}.ink-card-error-content{display:flex;flex-direction:column;gap:3px;min-width:0}.ink-card-error-title{font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-danger)}.ink-card-error-message{font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.5;word-break:break-word}.ink-card-error-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-drift-banner{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 12px;padding:10px 13px;margin-bottom:8px;border-radius:11px;background:var(--ink-warning-soft);border:1px solid var(--ink-warning-border);color:var(--ink-text-primary)}.ink-card-drift-body{display:flex;align-items:flex-start;gap:8px;min-width:0;flex:1}.ink-card-drift-icon{color:var(--ink-warning);margin-top:2px;flex-shrink:0}.ink-card-drift-content{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}.ink-card-drift-title{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-primary);line-height:1.45}.ink-card-drift-tags{display:flex;flex-wrap:wrap;gap:5px;min-width:0}.ink-card-drift-tag{display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);font-size:11px;line-height:1.4;color:var(--ink-text-secondary)}.ink-card-drift-tag--negated{border-color:var(--ink-danger-border)}.ink-card-drift-tag-role{font-weight:600;color:var(--ink-warning);flex-shrink:0}.ink-card-drift-tag-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px;color:var(--ink-text-primary)}.ink-card-drift-tag-flag{padding:0 5px;border-radius:var(--ink-radius-pill);background:var(--ink-danger-soft);color:var(--ink-danger);font-size:10px;font-weight:600;flex-shrink:0}.ink-card-drift-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}.ink-card-skeleton{position:relative;display:flex;flex-direction:column;justify-content:space-between;width:100%;max-height:460px;min-height:180px;padding:14px 16px;border-radius:12px;border:1px solid var(--ink-border);background:linear-gradient(110deg,var(--ink-bg-elevated) 24%,var(--ink-bg-subtle) 45%,var(--ink-bg-elevated) 66%);background-size:260% 100%;animation:ink-shimmer 2.1s linear infinite;overflow:hidden;box-shadow:var(--ink-shadow-sm)}.ink-card-skeleton-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.ink-card-skeleton-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;margin:auto 0;padding:16px 0;text-align:center}.ink-card-skeleton-orb{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent)}.ink-card-skeleton-status{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary);letter-spacing:.01em}.ink-card-skeleton-meta{font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-muted)}.ink-card-skeleton-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px}.ink-card-draft{display:flex;flex-direction:column;gap:10px;padding:13px 15px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border);box-shadow:var(--ink-shadow-sm)}.ink-card-draft-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.ink-card-draft-meta{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-draft-summary{margin:0;font-size:var(--ink-text-xs);font-family:var(--ink-font-mono);color:var(--ink-text-secondary);line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.ink-card-draft-summary--empty{font-family:var(--ink-font-sans);font-style:italic;color:var(--ink-text-muted)}.ink-card-draft-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}.ink-card-gallery{position:relative;display:flex;justify-content:center;width:100%;border-radius:12px;overflow:hidden;background:var(--ink-bg-elevated);box-shadow:var(--ink-shadow-md)}.ink-card-gallery-figure{position:relative;margin:0;width:100%;display:flex;justify-content:center;align-items:center;background:var(--ink-bg-base)}.ink-card-gallery-img{display:block;width:100%;height:auto;max-height:74vh;object-fit:contain;border-radius:12px;cursor:pointer;user-select:none;-webkit-user-select:none}.ink-card-quote-overlay{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:2}.ink-card-quote-pill{display:inline-flex;align-items:center;gap:6px;max-width:min(82%,440px);padding:4px 10px;border-radius:var(--ink-radius-pill);background:#1011167a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);color:#f2eee8e6;font-family:var(--ink-font-serif);font-size:11px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-card-counter-pill{position:absolute;right:10px;bottom:10px;z-index:2;padding:3px 9px;border-radius:var(--ink-radius-pill);background:#1011168a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:#f2eee8eb;font-family:var(--ink-font-mono);font-size:11px;line-height:1.35;pointer-events:none;transition:opacity var(--ink-duration-fast) var(--ink-ease)}.ink-card-busy-pill{position:absolute;top:42px;left:50%;transform:translate(-50%);z-index:4;display:inline-flex;align-items:center;gap:8px;padding:6px 10px 6px 12px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-accent-border);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);color:var(--ink-text-primary);font-size:var(--ink-text-xs);white-space:nowrap}.ink-card-toolbar{position:absolute;left:50%;bottom:12px;transform:translate(-50%,6px);z-index:3;display:inline-flex;align-items:center;gap:2px;max-width:calc(100% - 20px);padding:4px 6px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-glass);border:1px solid var(--ink-border-strong);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--ink-shadow-md);opacity:0;pointer-events:none;transition:opacity var(--ink-duration-normal) var(--ink-ease),transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-gallery:hover .ink-card-toolbar,.ink-card-gallery:focus-within .ink-card-toolbar,.ink-card-gallery--controls-visible .ink-card-toolbar{opacity:1;pointer-events:auto;transform:translate(-50%)}.ink-card-gallery:hover .ink-card-counter-pill,.ink-card-gallery--controls-visible .ink-card-counter-pill{opacity:.35}.ink-card-tool-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--ink-text-primary);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-tool-btn:hover:not(:disabled){background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-card-tool-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-card-tool-btn:disabled{opacity:.38;cursor:not-allowed}.ink-card-tool-sep{width:1px;height:16px;margin:0 3px;background:var(--ink-border-strong);flex-shrink:0}.ink-card-tool-count{padding:0 5px;font-family:var(--ink-font-mono);font-size:11px;color:var(--ink-text-secondary);white-space:nowrap;-webkit-user-select:none;user-select:none}.ink-card-hidden{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 13px;border-radius:10px;background:var(--ink-bg-elevated);border:1px dashed var(--ink-border-strong);flex-wrap:wrap}.ink-card-hidden-info{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.ink-card-hidden-meta{font-size:var(--ink-text-xs);color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-card-hidden-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-card-editor{margin-top:8px;padding:15px 16px;border-radius:12px;background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong);box-shadow:var(--ink-shadow-sm);display:flex;flex-direction:column;gap:14px}.ink-card-editor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ink-card-size-group{display:flex;flex-direction:column;gap:6px}.ink-card-size-pills{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);width:fit-content;max-width:100%;flex-wrap:wrap}.ink-card-size-pill{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;border:none;border-radius:5px;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-size-pill:hover{color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-card-size-pill--active{background:var(--ink-accent);color:var(--ink-text-inverse)}.ink-card-size-pill--active:hover{background:var(--ink-accent-hover);color:var(--ink-text-inverse)}.ink-card-custom-dims{display:grid;grid-template-columns:repeat(2,minmax(0,140px));gap:10px;margin-top:4px}.ink-card-chars{display:flex;flex-direction:column;gap:8px}.ink-card-char-row{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border)}.ink-card-char-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ink-card-char-name{display:inline-flex;align-items:center;gap:5px;font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-card-char-note{font-size:11px;color:var(--ink-text-muted)}.ink-card-preview-box{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base);overflow:hidden}.ink-card-preview-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 12px;border:none;background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;text-align:left;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-card-preview-toggle:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-card-preview-toggle-left{display:inline-flex;align-items:center;gap:7px}.ink-card-preview-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-card-preview-chevron--open{transform:rotate(180deg)}.ink-card-preview-body{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-card-preview-section{display:flex;flex-direction:column;gap:4px}.ink-card-preview-label{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-text-muted)}.ink-card-preview-code{margin:0;padding:8px 10px;border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);border:1px solid var(--ink-border-subtle);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word}.ink-card-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--ink-border-subtle)}.ink-card-editor-footer-group{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-lightbox-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) + 40);display:flex;flex-direction:column;background:#0c0d12eb;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#ece8e1;outline:none}.ink-lightbox-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.08);background:#121319b8;flex-shrink:0}.ink-lightbox-title-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.ink-lightbox-counter{padding:3px 9px;border-radius:var(--ink-radius-pill);background:#d4a35929;border:1px solid rgba(212,163,89,.36);color:#e0b26c;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);flex-shrink:0}.ink-lightbox-quote{font-family:var(--ink-font-serif);font-size:var(--ink-text-sm);color:#ece8e1d6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ink-lightbox-top-actions{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}.ink-lightbox-icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;min-width:36px;padding:0 11px;border:1px solid rgba(255,255,255,.14);border-radius:var(--ink-radius-pill);background:#ffffff0f;color:#ece8e1;font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-icon-btn:hover:not(:disabled){background:#ffffff24;border-color:#d4a35973;color:#fff}.ink-lightbox-icon-btn--active{background:#d4a35938;border-color:#d4a35985;color:#e0b26c}.ink-lightbox-icon-btn--starred{background:#d4a3593d;border-color:#d4a35994;color:#e6b86a}.ink-lightbox-icon-btn--danger:hover:not(:disabled){background:#d4726a3d;border-color:#d4726a8a;color:#f0958e}.ink-lightbox-icon-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-main{position:relative;flex:1;min-height:0;display:flex;overflow:hidden}.ink-lightbox-stage{position:relative;flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;padding:20px 56px calc(20px + var(--ink-safe-bottom));touch-action:pan-y}.ink-lightbox-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 24px 64px #0000009e;user-select:none;-webkit-user-select:none}.ink-lightbox-broken{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:32px 40px;border-radius:var(--ink-radius-lg);border:1px dashed rgba(255,255,255,.18);background:#ffffff0a;color:#ece8e1ad;font-size:var(--ink-text-sm)}.ink-lightbox-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#16171cb8;color:#ece8e1;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-nav:hover{background:#d4a3593d;border-color:#d4a3598f;color:#fff}.ink-lightbox-nav:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-lightbox-nav--prev{left:14px}.ink-lightbox-nav--next{right:14px}.ink-lightbox-drawer{width:380px;max-width:100%;height:100%;display:flex;flex-direction:column;background:var(--ink-bg-base);color:var(--ink-text-primary);border-left:1px solid var(--ink-border-strong);flex-shrink:0}.ink-lightbox-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--ink-border)}.ink-lightbox-drawer-title{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary)}.ink-lightbox-drawer-body{flex:1;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px}.ink-lightbox-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ink-lightbox-meta-cell{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border)}.ink-lightbox-meta-label{font-size:10.5px;color:var(--ink-text-muted);letter-spacing:.03em}.ink-lightbox-meta-value{font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-lightbox-seed-row{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}.ink-lightbox-mini-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:none;border-radius:var(--ink-radius-xs);background:transparent;color:var(--ink-text-muted);cursor:pointer;flex-shrink:0;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-lightbox-mini-btn:hover{background:var(--ink-bg-hover);color:var(--ink-accent)}.ink-lightbox-params-section{display:flex;flex-direction:column;gap:6px}.ink-lightbox-param-chips{display:flex;flex-wrap:wrap;gap:5px}.ink-param-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:var(--ink-radius-pill);background:var(--ink-bg-elevated);border:1px solid var(--ink-border);font-size:11px;line-height:1.4}.ink-param-chip-k{color:var(--ink-text-muted)}.ink-param-chip-v{font-family:var(--ink-font-mono);color:var(--ink-text-primary)}.ink-lightbox-workflow-head{display:flex;align-items:center;gap:4px;padding-right:6px}.ink-lightbox-workflow-head .ink-card-preview-toggle{flex:1;min-width:0}.ink-lightbox-workflow-copy{flex-shrink:0}.ink-lightbox-workflow-code{max-height:240px;overflow:auto}.ink-lightbox-bind-section{display:flex;flex-direction:column;gap:8px}.ink-lightbox-bind-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-lightbox-bind-panel{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-lightbox-bind-panel-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px}.ink-lightbox-quote-block{display:flex;flex-direction:column;gap:4px}.ink-lightbox-quote-body{margin:0;padding:7px 10px;border-left:2.5px solid var(--ink-accent);border-radius:0 var(--ink-radius-xs) var(--ink-radius-xs) 0;background:var(--ink-bg-elevated);font-family:var(--ink-font-serif);font-size:var(--ink-text-xs);color:var(--ink-text-primary);line-height:1.55}.ink-lightbox-drawer-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px calc(12px + var(--ink-safe-bottom));border-top:1px solid var(--ink-border);background:var(--ink-bg-elevated)}@media(max-width:768px){.ink-card-drift-banner{flex-direction:column;align-items:stretch}.ink-card-drift-actions{justify-content:flex-end}.ink-card-editor-grid{grid-template-columns:1fr}.ink-card-custom-dims{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-lightbox-main{flex-direction:column}.ink-lightbox-stage{padding:14px 12px}.ink-lightbox-nav--prev{left:8px}.ink-lightbox-nav--next{right:8px}.ink-lightbox-drawer{width:100%;height:56vh;max-height:60dvh;border-left:none;border-top:1px solid var(--ink-border-strong);border-radius:var(--ink-radius-xl) var(--ink-radius-xl) 0 0}}@media(pointer:coarse),(max-width:768px){.ink-ann-chip-remove{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min);margin:-10px -6px -10px -2px}.ink-ann-bar-anchor-clear{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-tool-btn{min-width:var(--ink-touch-min);min-height:var(--ink-touch-min)}.ink-card-size-pill{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}.ink-card-preview-toggle{min-height:var(--ink-touch-min)}.ink-lightbox-icon-btn{min-height:var(--ink-touch-min);min-width:var(--ink-touch-min)}}@media(prefers-reduced-motion:reduce){.ink-card-skeleton,.ink-card--flash,.ink-ann-bar-cta--ready{animation:none!important}}", hg = ".ink-annotating{position:relative;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.ink-sel-overlay{position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:20}.ink-hl-layer,.ink-sel-handles{position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none}.ink-sel-handles{z-index:2}.ink-hl-rect{position:absolute;pointer-events:none;border-radius:3px;box-sizing:border-box}.ink-hl-rect--saved{background-color:#9b98922e;border-bottom:1.5px dashed rgba(155,152,146,.62)}.ink-hl-rect--pending{background-color:#d4a3593d;border-bottom:1.5px solid rgba(212,163,89,.68)}.ink-hl-rect--active{background-color:#d4a3595c;border-bottom:2px solid #d4a359}.ink-sel-handle{position:absolute;width:44px;height:44px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:ew-resize;box-sizing:border-box;z-index:3}.ink-sel-handle[hidden]{display:none!important}.ink-sel-handle--start{margin-left:-34px}.ink-sel-handle--end{margin-left:-10px}.ink-sel-handle-pin{position:absolute;bottom:44px;width:2px;height:var(--ink-handle-line-h, 20px);background-color:#d4a359;border-radius:1px;pointer-events:none}.ink-sel-handle--start .ink-sel-handle-pin{right:9px}.ink-sel-handle--end .ink-sel-handle-pin{left:9px}.ink-sel-handle-drop{position:absolute;top:2px;width:18px;height:18px;background-color:#d4a359;border:2px solid #fffdf9;box-shadow:0 2px 6px #00000057;box-sizing:border-box;pointer-events:none;transition:transform .12s cubic-bezier(.22,1,.36,1),box-shadow .12s cubic-bezier(.22,1,.36,1)}.ink-sel-handle--start .ink-sel-handle-drop{right:9px;border-radius:50% 0 50% 50%}.ink-sel-handle--end .ink-sel-handle-drop{left:9px;border-radius:0 50% 50%}.ink-sel-handle--dragging .ink-sel-handle-drop{transform:scale(1.16);box-shadow:0 0 0 4px #d4a35952,0 3px 10px #0006}.ink-floor-actions{display:inline-flex;align-items:center;gap:2px}.ink-floor-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:6px;background:transparent;color:inherit;opacity:.72;cursor:pointer;transition:opacity .15s cubic-bezier(.22,1,.36,1),background-color .15s cubic-bezier(.22,1,.36,1),color .15s cubic-bezier(.22,1,.36,1)}.ink-floor-btn:hover{opacity:1;background-color:#d4a35924;color:#d4a359}.ink-floor-btn.ink-floor-btn--active{opacity:1;background-color:#d4a35933;color:#d4a359}.ink-floor-btn svg{width:15px;height:15px;display:block;pointer-events:none}.ink-card-host,.ink-bar-host{display:block;margin:10px 0}@media(pointer:coarse),(max-width:768px){.ink-floor-btn{min-width:44px;min-height:44px}}@media(prefers-reduced-motion:reduce){.ink-sel-handle-drop,.ink-floor-btn{transition:none!important}}", Po = "inkframe-host-styles", Eo = [
  { id: "tokens", css: pg },
  { id: "components", css: `${mg}
${gg}` }
];
let Ua = null;
const Sl = /* @__PURE__ */ new Map();
function Cc() {
  var e;
  return typeof CSSStyleSheet < "u" && typeof ((e = CSSStyleSheet.prototype) == null ? void 0 : e.replaceSync) == "function";
}
function Ic(e) {
  const t = new CSSStyleSheet();
  return t.replaceSync(e), t;
}
function kg() {
  if (!Cc()) return null;
  if (!Ua)
    try {
      Ua = Eo.map((e) => Ic(e.css));
    } catch {
      return Ua = null, null;
    }
  return Ua;
}
function vg(e) {
  if (!Cc()) return null;
  const t = Sl.get(e);
  if (t) return t;
  try {
    const n = Ic(e);
    return Sl.set(e, n), n;
  } catch {
    return null;
  }
}
function _l(e, t, n) {
  if (e.querySelector(`style[data-inkframe-style="${t}"]`)) return;
  const a = (e.ownerDocument ?? document).createElement("style");
  a.setAttribute("data-inkframe-style", t), a.textContent = n, e.prepend(a);
}
function bg(e, t) {
  const n = t ? (Array.isArray(t) ? t : [t]).filter((r) => r.length > 0) : [], i = kg();
  if (i !== null && "adoptedStyleSheets" in e && Array.isArray(e.adoptedStyleSheets))
    try {
      const r = [...i];
      for (const c of n) {
        const f = vg(c);
        f && r.push(f);
      }
      const o = Array.from(e.adoptedStyleSheets);
      let s = !1;
      for (const c of r)
        o.includes(c) || (o.push(c), s = !0);
      return s && (e.adoptedStyleSheets = o), "adopted";
    } catch {
    }
  for (let r = Eo.length - 1; r >= 0; r -= 1) {
    const o = Eo[r];
    o && _l(e, o.id, o.css);
  }
  return n.forEach((r, o) => {
    _l(e, `extra-${o}`, r);
  }), "fallback";
}
function gs(e = document) {
  const t = e.getElementById(Po);
  if (t && t.tagName === "STYLE")
    return t;
  const n = e.createElement("style");
  return n.id = Po, n.textContent = hg, (e.head ?? e.documentElement).appendChild(n), n;
}
function yg(e = document) {
  var t;
  (t = e.getElementById(Po)) == null || t.remove();
}
function xg(e) {
  if (!e) return null;
  const t = e.trim().toLowerCase();
  if (!t || t === "transparent" || t === "none") return null;
  const n = t.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (!n) return null;
  const i = Number(n[1]), a = Number(n[2]), r = Number(n[3]);
  let o = 1;
  return n[4] !== void 0 && (o = n[4].endsWith("%") ? Number(n[4].slice(0, -1)) / 100 : Number(n[4])), Number.isNaN(i) || Number.isNaN(a) || Number.isNaN(r) || Number.isNaN(o) || o <= 0.05 ? null : { r: i, g: a, b: r, a: o };
}
function wg({ r: e, g: t, b: n }) {
  return (0.299 * e + 0.587 * t + 0.114 * n) / 255;
}
function Sg(e, t) {
  const n = [
    e.querySelector("#chat"),
    e.body,
    e.documentElement
  ];
  for (const i of n)
    if (i)
      try {
        const a = t.getComputedStyle(i).backgroundColor, r = xg(a);
        if (r)
          return wg(r) >= 0.55 ? "light" : "dark";
      } catch {
      }
  return null;
}
function Ar(e, t) {
  if (e === "dark" || e === "light") return e;
  const n = (t == null ? void 0 : t.doc) ?? (typeof document < "u" ? document : void 0), i = (t == null ? void 0 : t.win) ?? (typeof window < "u" ? window : void 0);
  if (n && i) {
    const a = Sg(n, i);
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
const Mr = /* @__PURE__ */ ge("auto"), hs = /* @__PURE__ */ ge("dark"), lr = /* @__PURE__ */ new Set();
function Nr(e, t) {
  e.setAttribute("data-theme", t);
}
function dr(e, t) {
  Mr.value = e;
  const n = Ar(e, t);
  hs.value = n;
  for (const i of lr)
    Nr(i, n);
  return n;
}
function _g(e) {
  const t = Ar(Mr.value, e);
  hs.value = t;
  for (const n of lr)
    Nr(n, t);
  return t;
}
function Cg(e, t) {
  const n = Ar(Mr.value, t);
  return hs.value = n, Nr(e, n), lr.add(e), () => {
    lr.delete(e);
  };
}
function Ig(e) {
  const t = typeof document < "u" ? document : void 0, n = typeof window < "u" ? window : void 0, i = [], a = () => {
    Mr.value === "auto" && _g({ doc: t, win: n });
  };
  if (n && typeof n.matchMedia == "function")
    try {
      const r = n.matchMedia("(prefers-color-scheme: light)");
      typeof r.addEventListener == "function" && (r.addEventListener("change", a), i.push(() => r.removeEventListener("change", a)));
    } catch {
    }
  if (t && typeof MutationObserver < "u") {
    const r = new MutationObserver(a), o = {
      attributes: !0,
      attributeFilter: ["class", "style", "data-theme"]
    };
    t.documentElement && r.observe(t.documentElement, o), t.body && r.observe(t.body, o);
    const s = t.querySelector("#chat");
    s && r.observe(s, o), i.push(() => r.disconnect());
  }
  return () => {
    for (const r of i) r();
  };
}
const $g = 229;
function Aa(e) {
  return !!(e.isComposing || e.key === "Process" || e.keyCode === $g);
}
function Pg(e) {
  if (!e || typeof e != "object") return !1;
  const t = e, n = typeof t.tagName == "string" ? t.tagName.toUpperCase() : "";
  if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || t.isContentEditable) return !0;
  if (typeof t.getAttribute == "function") {
    const i = t.getAttribute("contenteditable");
    if (i !== null && i !== "false") return !0;
  }
  return !1;
}
function Sa(e, t) {
  var n, i;
  return (t == null ? void 0 : t.stopPropagation) !== !1 && e.stopPropagation(), Aa(e) ? !1 : (e.key === "Enter" ? (n = t == null ? void 0 : t.onEnter) == null || n.call(t, e) : e.key === "Escape" && ((i = t == null ? void 0 : t.onEscape) == null || i.call(t, e)), !0);
}
function Eg(e) {
  const t = (n) => {
    const i = n, r = (typeof i.composedPath == "function" ? i.composedPath() : [])[0] ?? i.target;
    Pg(r) && i.stopPropagation();
  };
  return e.addEventListener("keydown", t), e.addEventListener("keyup", t), e.addEventListener("keypress", t), () => {
    e.removeEventListener("keydown", t), e.removeEventListener("keyup", t), e.removeEventListener("keypress", t);
  };
}
function $c(e = {}) {
  var s;
  const t = ((s = e.env) == null ? void 0 : s.doc) ?? document, n = e.host ?? t.createElement(e.tagName ?? "div");
  e.id && (n.id = e.id), e.className && (n.className = e.className);
  const i = n.shadowRoot ?? n.attachShadow({ mode: "open" });
  bg(i, e.extraCss);
  let a = i.querySelector("[data-inkframe-mount]");
  a || (a = t.createElement("div"), a.setAttribute("data-inkframe-mount", "true"), i.appendChild(a));
  let r = null;
  e.theme && e.theme !== "auto" ? Nr(n, Ar(e.theme, e.env)) : r = Cg(n, e.env);
  const o = e.guardInputs === !1 ? null : Eg(i);
  return {
    host: n,
    shadowRoot: i,
    mountTarget: a,
    dispose() {
      r == null || r(), o == null || o();
    }
  };
}
const Cl = "http://www.w3.org/2000/svg", To = /* @__PURE__ */ new WeakMap();
function Tg(e, t) {
  const n = e.createElementNS(Cl, "svg");
  n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "1.65"), n.setAttribute("stroke-linecap", "round"), n.setAttribute("stroke-linejoin", "round"), n.setAttribute("aria-hidden", "true");
  for (const i of t) {
    const a = e.createElementNS(Cl, "path");
    a.setAttribute("d", i), n.appendChild(a);
  }
  return n;
}
const Ag = [
  "m9 11-6 6v3h9l3-3",
  "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"
], Mg = [
  "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  "M20 3v4",
  "M22 5h-4",
  "M4 17v2",
  "M5 18H3"
];
function Ng(e) {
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
function Il(e, t, n, i, a) {
  const r = e.createElement("button");
  return r.type = "button", r.className = "ink-floor-btn", r.title = n, r.setAttribute("aria-label", n), r.setAttribute("data-inkframe-action", t), r.setAttribute("data-inkframe-ignore", "true"), r.appendChild(Tg(e, i)), r.addEventListener("click", (o) => {
    o.stopPropagation();
    const s = To.get(a);
    s && (t === "annotate" ? s.handlers.onAnnotate(s.messageId, s.mesEl) : s.handlers.onAutoSelect(s.messageId, s.mesEl));
  }), r;
}
function Og(e, t, n) {
  const i = e.ownerDocument ?? document;
  gs(i);
  const { container: a, prepend: r } = Ng(e), o = e.querySelector(
    '.ink-floor-actions[data-inkframe-ignore="true"]'
  );
  if (o)
    return To.set(o, { messageId: t, mesEl: e, handlers: n }), o.parentElement !== a && (r ? a.prepend(o) : a.appendChild(o)), o;
  const s = i.createElement("span");
  s.className = "ink-floor-actions", s.setAttribute("data-inkframe-ignore", "true"), To.set(s, { messageId: t, mesEl: e, handlers: n });
  const c = Il(
    i,
    "annotate",
    "标注选句配图",
    Ag,
    s
  ), f = Il(
    i,
    "auto-select",
    "AI 选句配图",
    Mg,
    s
  );
  return s.append(c, f), r ? a.prepend(s) : a.appendChild(s), s;
}
const zg = ["width", "height", "stroke-width", "role", "aria-label", "aria-hidden"], Lg = ["d", "fill"], Rg = ["cx", "cy", "r", "fill"], Dg = ["x", "y", "width", "height", "rx", "ry", "fill"], Ug = ["x1", "y1", "x2", "y2"], Vg = ["points"], jg = ["points", "fill"], Hg = {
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
}, ie = /* @__PURE__ */ Be({
  __name: "SvgIcon",
  props: {
    name: {},
    size: { default: 16 },
    strokeWidth: { default: 1.65 },
    ariaLabel: {}
  },
  setup(e) {
    const t = e, n = ce(() => Hg[t.name] ?? []), i = ce(
      () => typeof t.size == "number" ? `${t.size}px` : t.size
    );
    return (a, r) => (_(), A("svg", {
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
      (_(!0), A(ve, null, Le(n.value, (o, s) => (_(), A(ve, { key: s }, [
        o.tag === "path" ? (_(), A("path", {
          key: 0,
          d: o.d,
          fill: o.fill
        }, null, 8, Lg)) : o.tag === "circle" ? (_(), A("circle", {
          key: 1,
          cx: o.cx,
          cy: o.cy,
          r: o.r,
          fill: o.fill
        }, null, 8, Rg)) : o.tag === "rect" ? (_(), A("rect", {
          key: 2,
          x: o.x,
          y: o.y,
          width: o.width,
          height: o.height,
          rx: o.rx,
          ry: o.ry,
          fill: o.fill
        }, null, 8, Dg)) : o.tag === "line" ? (_(), A("line", {
          key: 3,
          x1: o.x1,
          y1: o.y1,
          x2: o.x2,
          y2: o.y2
        }, null, 8, Ug)) : o.tag === "polyline" ? (_(), A("polyline", {
          key: 4,
          points: o.points
        }, null, 8, Vg)) : o.tag === "polygon" ? (_(), A("polygon", {
          key: 5,
          points: o.points,
          fill: o.fill
        }, null, 8, jg)) : Z("", !0)
      ], 64))), 128))
    ], 8, zg));
  }
}), Bg = ["type", "disabled", "aria-busy", "aria-label", "title"], Fg = {
  key: 0,
  class: "ink-spinner",
  "aria-hidden": "true"
}, oe = /* @__PURE__ */ Be({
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
    function a(r) {
      if (n.disabled || n.loading) {
        r.preventDefault();
        return;
      }
      i("click", r);
    }
    return (r, o) => (_(), A("button", {
      type: e.type,
      class: me(["ink-btn", [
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
      e.loading ? (_(), A("span", Fg)) : Z("", !0),
      !e.loading || !e.iconOnly ? $n(r.$slots, "default", {}, void 0, void 0, 1) : Z("", !0)
    ], 10, Bg));
  }
}), Jg = { class: "ink-field" }, Wg = ["for"], Kg = ["id", "disabled", "aria-expanded", "aria-invalid", "aria-activedescendant"], qg = ["src"], Gg = {
  key: 0,
  class: "ink-select-empty"
}, Yg = {
  key: 0,
  class: "ink-select-group-label",
  role: "presentation"
}, Xg = ["id", "data-option-index", "disabled", "aria-selected", "aria-disabled", "onMouseenter", "onClick"], Zg = ["src", "onError"], Qg = { class: "ink-select-option-main" }, eh = { class: "ink-select-option-label" }, th = {
  key: 0,
  class: "ink-select-option-subtitle"
}, nh = {
  key: 1,
  class: "ink-field-footer"
}, ih = {
  key: 0,
  class: "ink-field-error"
}, ah = {
  key: 1,
  class: "ink-field-hint"
};
let rh = 1;
const Ze = /* @__PURE__ */ Be({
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
    const n = e, i = t, a = `ink-select-${rh++}`, r = ce(() => n.id ?? `${a}-trigger`), o = `${a}-listbox`, s = /* @__PURE__ */ ge(null), c = /* @__PURE__ */ ge(null), f = /* @__PURE__ */ ge(null), l = /* @__PURE__ */ ge(!1), u = /* @__PURE__ */ ge(-1), p = /* @__PURE__ */ dt({});
    function y(S) {
      return !!(S && !p[S]);
    }
    function $(S) {
      S && (p[S] = !0);
    }
    const w = ce(() => {
      const S = [], k = /* @__PURE__ */ new Map(), v = [];
      for (const E of n.options) {
        const se = E.group ?? null;
        let pe = k.get(se);
        pe || (pe = [], k.set(se, pe), v.push(se)), pe.push(E);
      }
      for (const E of v) {
        const se = k.get(E);
        se && S.push(...se);
      }
      return S;
    }), C = ce(() => {
      const S = [];
      let k;
      return w.value.forEach((v, E) => {
        const se = v.group ?? null;
        (se !== k || S.length === 0) && (k = se, S.push({ group: se, items: [] }));
        const pe = S[S.length - 1];
        pe == null || pe.items.push({ option: v, flatIndex: E });
      }), S;
    }), z = ce(
      () => w.value.find((S) => S.value === n.modelValue) ?? null
    );
    function T() {
      return w.value.findIndex((S) => !S.disabled);
    }
    function U() {
      var S;
      for (let k = w.value.length - 1; k >= 0; k -= 1)
        if (!((S = w.value[k]) != null && S.disabled)) return k;
      return -1;
    }
    function H(S, k) {
      var se;
      const v = w.value.length;
      if (v === 0) return -1;
      let E = S;
      for (let pe = 0; pe < v; pe += 1)
        if (E = (E + k + v) % v, !((se = w.value[E]) != null && se.disabled)) return E;
      return -1;
    }
    function j() {
      yr(() => {
        const S = f.value;
        if (!S || u.value < 0) return;
        const k = S.querySelector(
          `[data-option-index="${u.value}"]`
        );
        k && typeof k.scrollIntoView == "function" && k.scrollIntoView({ block: "nearest" });
      });
    }
    function O(S) {
      if (n.disabled) return;
      l.value = !0;
      const k = w.value.findIndex(
        (v) => v.value === n.modelValue && !v.disabled
      );
      k >= 0 ? u.value = k : S === -1 ? u.value = U() : u.value = T(), j();
    }
    function L(S = !1) {
      var k;
      l.value && (l.value = !1, u.value = -1, S && ((k = c.value) == null || k.focus()));
    }
    function q() {
      l.value ? L() : O();
    }
    function J(S) {
      S.disabled || (i("update:modelValue", S.value), i("change", S.value), L(!0));
    }
    function Y(S) {
      if (!n.disabled) {
        if (Aa(S)) {
          S.stopPropagation();
          return;
        }
        switch (S.key) {
          case "ArrowDown":
            S.preventDefault(), S.stopPropagation(), l.value ? (u.value = H(u.value, 1), j()) : O(1);
            break;
          case "ArrowUp":
            S.preventDefault(), S.stopPropagation(), l.value ? (u.value = H(
              u.value < 0 ? 0 : u.value,
              -1
            ), j()) : O(-1);
            break;
          case "Home":
            l.value && (S.preventDefault(), S.stopPropagation(), u.value = T(), j());
            break;
          case "End":
            l.value && (S.preventDefault(), S.stopPropagation(), u.value = U(), j());
            break;
          case "Enter":
          case " ":
            if (S.preventDefault(), S.stopPropagation(), !l.value)
              O();
            else if (u.value >= 0) {
              const k = w.value[u.value];
              k && !k.disabled && J(k);
            }
            break;
          case "Escape":
            l.value && (S.preventDefault(), S.stopPropagation(), L(!0));
            break;
          case "Tab":
            l.value && L(!1);
            break;
          default:
            Sa(S);
            break;
        }
      }
    }
    let K = null;
    function G(S) {
      const k = s.value;
      if (!k) return;
      const v = typeof S.composedPath == "function" ? S.composedPath() : [];
      if (v.length > 0) {
        if (v.includes(k)) return;
      } else if (S.target instanceof Node && k.contains(S.target))
        return;
      L(!1);
    }
    function Q() {
      K == null || K();
      const S = s.value, k = S == null ? void 0 : S.getRootNode(), v = /* @__PURE__ */ new Set();
      k && (k instanceof ShadowRoot || k instanceof Document) && v.add(k), typeof document < "u" && v.add(document);
      for (const E of v)
        E.addEventListener("pointerdown", G, !0), E.addEventListener("mousedown", G, !0);
      K = () => {
        for (const E of v)
          E.removeEventListener("pointerdown", G, !0), E.removeEventListener("mousedown", G, !0);
        K = null;
      };
    }
    return fn(l, (S) => {
      S ? Q() : K == null || K();
    }), ii(() => {
      K == null || K();
    }), (S, k) => {
      var v, E;
      return _(), A("div", Jg, [
        e.label ? (_(), A("label", {
          key: 0,
          for: r.value,
          class: "ink-field-label"
        }, F(e.label), 9, Wg)) : Z("", !0),
        d("div", {
          ref_key: "containerRef",
          ref: s,
          class: "ink-select",
          onKeydown: Y
        }, [
          d("button", {
            id: r.value,
            ref_key: "triggerRef",
            ref: c,
            type: "button",
            role: "combobox",
            class: me(["ink-select-trigger", [
              `ink-select-trigger--${e.size}`,
              {
                "ink-select-trigger--open": l.value,
                "ink-select-trigger--error": !!e.error
              }
            ]]),
            disabled: e.disabled,
            "aria-expanded": l.value ? "true" : "false",
            "aria-haspopup": "listbox",
            "aria-controls": o,
            "aria-invalid": e.error ? "true" : void 0,
            "aria-activedescendant": l.value && u.value >= 0 ? `${a}-opt-${u.value}` : void 0,
            onClick: q
          }, [
            y((v = z.value) == null ? void 0 : v.thumbnail) ? (_(), A("img", {
              key: 0,
              class: "ink-select-thumb",
              src: (E = z.value) == null ? void 0 : E.thumbnail,
              alt: "",
              onError: k[0] || (k[0] = (se) => {
                var pe;
                return $((pe = z.value) == null ? void 0 : pe.thumbnail);
              })
            }, null, 40, qg)) : Z("", !0),
            d("span", {
              class: me(["ink-select-value", { "ink-select-placeholder": !z.value }])
            }, F(z.value ? z.value.label : e.placeholder), 3),
            b(ie, {
              name: "chevron-down",
              size: 15,
              class: "ink-select-chevron"
            })
          ], 10, Kg),
          b(is, { name: "ink-dropdown" }, {
            default: ne(() => [
              l.value ? (_(), A("div", {
                key: 0,
                id: o,
                ref_key: "menuRef",
                ref: f,
                role: "listbox",
                class: "ink-select-menu"
              }, [
                w.value.length === 0 ? (_(), A("div", Gg, F(e.emptyText), 1)) : (_(!0), A(ve, { key: 1 }, Le(C.value, (se, pe) => (_(), A(ve, {
                  key: se.group ?? `ungrouped-${pe}`
                }, [
                  se.group ? (_(), A("div", Yg, F(se.group), 1)) : Z("", !0),
                  (_(!0), A(ve, null, Le(se.items, (B) => (_(), A("button", {
                    id: `${a}-opt-${B.flatIndex}`,
                    key: String(B.option.value),
                    type: "button",
                    role: "option",
                    class: me(["ink-select-option", {
                      "ink-select-option--selected": B.option.value === e.modelValue,
                      "ink-select-option--active": B.flatIndex === u.value,
                      "ink-select-option--disabled": !!B.option.disabled
                    }]),
                    "data-option-index": B.flatIndex,
                    disabled: B.option.disabled,
                    "aria-selected": B.option.value === e.modelValue ? "true" : "false",
                    "aria-disabled": B.option.disabled ? "true" : void 0,
                    onMouseenter: (D) => !B.option.disabled && (u.value = B.flatIndex),
                    onClick: (D) => J(B.option)
                  }, [
                    y(B.option.thumbnail) ? (_(), A("img", {
                      key: 0,
                      class: "ink-select-thumb",
                      src: B.option.thumbnail,
                      alt: "",
                      loading: "lazy",
                      onError: (D) => $(B.option.thumbnail)
                    }, null, 40, Zg)) : Z("", !0),
                    d("span", Qg, [
                      d("span", eh, F(B.option.label), 1),
                      B.option.subtitle ? (_(), A("span", th, F(B.option.subtitle), 1)) : Z("", !0)
                    ]),
                    B.option.value === e.modelValue ? (_(), $e(ie, {
                      key: 1,
                      name: "check",
                      size: 14,
                      class: "ink-select-option-check"
                    })) : Z("", !0)
                  ], 42, Xg))), 128))
                ], 64))), 128))
              ], 512)) : Z("", !0)
            ]),
            _: 1
          })
        ], 544),
        e.error || e.hint ? (_(), A("div", nh, [
          e.error ? (_(), A("span", ih, F(e.error), 1)) : e.hint ? (_(), A("span", ah, F(e.hint), 1)) : Z("", !0)
        ])) : Z("", !0)
      ]);
    };
  }
}), oh = {
  key: 0,
  class: "ink-switch-text"
}, sh = {
  key: 0,
  class: "ink-switch-label"
}, lh = {
  key: 1,
  class: "ink-switch-desc"
}, dh = ["id", "disabled", "aria-checked", "aria-label"], Ni = /* @__PURE__ */ Be({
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
      const o = !n.modelValue;
      i("update:modelValue", o), i("change", o);
    }
    function r(o) {
      n.disabled || (o.key === " " || o.key === "Enter") && (o.preventDefault(), o.stopPropagation(), a());
    }
    return (o, s) => (_(), A("div", {
      class: me(["ink-switch", { "ink-switch--disabled": e.disabled }]),
      onClick: a
    }, [
      e.label || e.description ? (_(), A("div", oh, [
        e.label ? (_(), A("span", sh, F(e.label), 1)) : Z("", !0),
        e.description ? (_(), A("span", lh, F(e.description), 1)) : Z("", !0)
      ])) : Z("", !0),
      d("button", {
        id: e.id,
        type: "button",
        role: "switch",
        class: "ink-switch-control",
        disabled: e.disabled,
        "aria-checked": e.modelValue ? "true" : "false",
        "aria-label": e.label ? void 0 : "切换开关",
        onClick: Ge(a, ["stop"]),
        onKeydown: r
      }, [
        d("span", {
          class: me(["ink-switch-track", { "ink-switch-track--checked": e.modelValue }])
        }, [...s[0] || (s[0] = [
          d("span", { class: "ink-switch-thumb" }, null, -1)
        ])], 2)
      ], 40, dh)
    ], 2));
  }
}), ch = { class: "ink-field" }, uh = ["for"], fh = {
  key: 0,
  class: "ink-input-affix"
}, ph = ["id", "type", "value", "placeholder", "disabled", "readonly", "maxlength", "min", "max", "step", "autocomplete", "aria-invalid"], mh = ["disabled", "aria-label", "title"], gh = {
  key: 2,
  class: "ink-input-affix"
}, hh = {
  key: 1,
  class: "ink-field-footer"
}, kh = {
  key: 0,
  class: "ink-field-error"
}, vh = {
  key: 1,
  class: "ink-field-hint"
}, bh = {
  key: 2,
  class: "ink-field-count"
}, Te = /* @__PURE__ */ Be({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, r = Wo(n, null), o = /* @__PURE__ */ ge(!1), s = ce(() => i.type === "password" ? o.value ? "text" : "password" : i.type), c = ce(() => String(i.modelValue ?? "")), f = ce(() => !i.showCount && i.maxlength === void 0 ? "" : i.maxlength !== void 0 ? `${c.value.length}/${i.maxlength}` : String(c.value.length));
    function l($) {
      const w = $.target;
      a("update:modelValue", w.value);
    }
    function u($) {
      Sa($, {
        onEnter: (w) => a("enter", w),
        onEscape: (w) => {
          a("escape", w), r == null || r();
        }
      });
    }
    function p($) {
      Sa($);
    }
    function y() {
      i.disabled || (o.value = !o.value);
    }
    return ($, w) => (_(), A("div", ch, [
      e.label ? (_(), A("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, F(e.label), 9, uh)) : Z("", !0),
      d("div", {
        class: me(["ink-input-wrap", [
          `ink-input-wrap--${e.size}`,
          {
            "ink-input-wrap--error": !!e.error,
            "ink-input-wrap--disabled": e.disabled
          }
        ]])
      }, [
        $.$slots.prefix ? (_(), A("span", fh, [
          $n($.$slots, "prefix")
        ])) : Z("", !0),
        d("input", {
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
          onInput: l,
          onKeydown: u,
          onKeyup: p,
          onKeypress: p,
          onFocus: w[0] || (w[0] = (C) => a("focus", C)),
          onBlur: w[1] || (w[1] = (C) => a("blur", C))
        }, null, 40, ph),
        e.type === "password" ? (_(), A("button", {
          key: 1,
          type: "button",
          class: "ink-input-toggle",
          disabled: e.disabled,
          "aria-label": o.value ? "隐藏密钥" : "显示密钥",
          title: o.value ? "隐藏" : "显示",
          onClick: y
        }, [
          b(ie, {
            name: o.value ? "eye-off" : "eye",
            size: 15
          }, null, 8, ["name"])
        ], 8, mh)) : Z("", !0),
        $.$slots.suffix ? (_(), A("span", gh, [
          $n($.$slots, "suffix")
        ])) : Z("", !0)
      ], 2),
      e.error || e.hint || f.value ? (_(), A("div", hh, [
        e.error ? (_(), A("span", kh, F(e.error), 1)) : e.hint ? (_(), A("span", vh, F(e.hint), 1)) : Z("", !0),
        f.value ? (_(), A("span", bh, F(f.value), 1)) : Z("", !0)
      ])) : Z("", !0)
    ]));
  }
}), yh = { class: "ink-field" }, xh = ["for"], wh = ["id", "value", "placeholder", "disabled", "readonly", "rows", "maxlength", "aria-invalid"], Sh = {
  key: 1,
  class: "ink-field-footer"
}, _h = {
  key: 0,
  class: "ink-field-error"
}, Ch = {
  key: 1,
  class: "ink-field-hint"
}, Ih = {
  key: 2,
  class: "ink-field-count"
}, nt = /* @__PURE__ */ Be({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, r = Wo(n, null), o = ce(() => {
      if (!i.showCount && i.maxlength === void 0) return "";
      const l = (i.modelValue ?? "").length;
      return i.maxlength !== void 0 ? `${l}/${i.maxlength}` : String(l);
    });
    function s(l) {
      const u = l.target;
      a("update:modelValue", u.value);
    }
    function c(l) {
      Sa(l, {
        onEscape: (u) => {
          a("escape", u), r == null || r();
        }
      });
    }
    function f(l) {
      Sa(l);
    }
    return (l, u) => (_(), A("div", yh, [
      e.label ? (_(), A("label", {
        key: 0,
        for: e.id,
        class: "ink-field-label"
      }, F(e.label), 9, xh)) : Z("", !0),
      d("div", {
        class: me(["ink-textarea-wrap", {
          "ink-textarea-wrap--error": !!e.error,
          "ink-textarea-wrap--disabled": e.disabled
        }])
      }, [
        d("textarea", {
          id: e.id,
          class: me(["ink-textarea", [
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
          onFocus: u[0] || (u[0] = (p) => a("focus", p)),
          onBlur: u[1] || (u[1] = (p) => a("blur", p))
        }, null, 42, wh)
      ], 2),
      e.error || e.hint || o.value ? (_(), A("div", Sh, [
        e.error ? (_(), A("span", _h, F(e.error), 1)) : e.hint ? (_(), A("span", Ch, F(e.hint), 1)) : Z("", !0),
        o.value ? (_(), A("span", Ih, F(o.value), 1)) : Z("", !0)
      ])) : Z("", !0)
    ]));
  }
});
let $h = 1;
const cr = [], Or = /* @__PURE__ */ ge(null);
let gi = null;
function Pc() {
  if (gi) return;
  const e = cr.shift() ?? null;
  gi = e, Or.value = e ? {
    id: e.id,
    title: e.title,
    message: e.message,
    confirmText: e.confirmText,
    cancelText: e.cancelText,
    danger: e.danger
  } : null;
}
const mt = /* @__PURE__ */ pa(Or);
function Va(e) {
  const t = gi;
  t && (gi = null, Or.value = null, t.resolve(e), Pc());
}
function Ph() {
  if (gi) {
    const e = gi;
    gi = null, Or.value = null, e.resolve(!1);
  }
  for (; cr.length > 0; ) {
    const e = cr.shift();
    e == null || e.resolve(!1);
  }
}
function _i() {
  function e(t) {
    const n = typeof t == "string" ? { title: "确认操作", message: t } : t;
    return new Promise((i) => {
      cr.push({
        id: $h++,
        title: n.title,
        message: n.message,
        confirmText: n.confirmText ?? (n.danger ? "确认删除" : "确认"),
        cancelText: n.cancelText ?? "取消",
        danger: !!n.danger,
        resolve: i
      }), Pc();
    });
  }
  return { confirm: e };
}
const Eh = ["aria-label"], Th = {
  key: 0,
  class: "ink-modal-header"
}, Ah = { class: "ink-modal-heading" }, Mh = {
  key: 0,
  class: "ink-modal-title"
}, Nh = {
  key: 1,
  class: "ink-modal-subtitle"
}, Oh = { class: "ink-modal-body" }, zh = {
  key: 1,
  class: "ink-modal-footer"
}, Lh = /* @__PURE__ */ Be({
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
    const n = Symbol.for("inkframe:modal-escape"), i = e, a = t, r = /* @__PURE__ */ ge(null);
    function o() {
      a("update:open", !1), a("close");
    }
    function s() {
      !i.open || !i.closeOnEsc || mt.value || o();
    }
    of(n, s);
    function c(p) {
      i.closeOnBackdrop && p.target === p.currentTarget && o();
    }
    function f(p) {
      !i.open || !i.closeOnEsc || p.key === "Escape" && (Aa(p) || mt.value || (p.preventDefault(), p.stopPropagation(), o()));
    }
    let l = null;
    function u() {
      var w;
      l == null || l();
      const p = (w = r.value) == null ? void 0 : w.getRootNode(), y = p instanceof ShadowRoot || p instanceof Document ? p : document, $ = (C) => f(C);
      y.addEventListener("keydown", $), l = () => {
        y.removeEventListener("keydown", $), l = null;
      };
    }
    return fn(
      () => i.open,
      (p) => {
        p ? yr(() => {
          var y;
          u(), (y = r.value) == null || y.focus({ preventScroll: !0 });
        }) : l == null || l();
      },
      { immediate: !0 }
    ), ii(() => {
      l == null || l();
    }), (p, y) => (_(), $e(is, { name: "ink-modal" }, {
      default: ne(() => [
        e.open ? (_(), A("div", {
          key: 0,
          class: "ink-modal-backdrop",
          onClick: c
        }, [
          d("div", {
            ref_key: "panelRef",
            ref: r,
            role: "dialog",
            "aria-modal": "true",
            "aria-label": e.title,
            tabindex: "-1",
            class: me(["ink-modal", `ink-modal--${e.width}`]),
            onKeydown: f
          }, [
            y[0] || (y[0] = d("div", {
              class: "ink-modal-handle",
              "aria-hidden": "true"
            }, null, -1)),
            p.$slots.header || e.title || e.showClose ? (_(), A("div", Th, [
              $n(p.$slots, "header", {}, () => [
                d("div", Ah, [
                  e.title ? (_(), A("h2", Mh, F(e.title), 1)) : Z("", !0),
                  e.subtitle ? (_(), A("p", Nh, F(e.subtitle), 1)) : Z("", !0)
                ])
              ]),
              e.showClose ? (_(), A("button", {
                key: 0,
                type: "button",
                class: "ink-modal-close",
                "aria-label": "关闭弹窗",
                onClick: o
              }, [
                b(ie, {
                  name: "close",
                  size: 17
                })
              ])) : Z("", !0)
            ])) : Z("", !0),
            d("div", Oh, [
              $n(p.$slots, "default")
            ]),
            p.$slots.footer ? (_(), A("div", zh, [
              $n(p.$slots, "footer")
            ])) : Z("", !0)
          ], 42, Eh)
        ])) : Z("", !0)
      ]),
      _: 3
    }));
  }
}), Rh = ["aria-label"], Dh = { class: "ink-confirm-header" }, Uh = { class: "ink-confirm-title" }, Vh = { class: "ink-confirm-message" }, jh = { class: "ink-confirm-actions" }, Hh = /* @__PURE__ */ Be({
  __name: "InkConfirm",
  setup(e) {
    const t = /* @__PURE__ */ ge(null);
    function n(o) {
      o.target === o.currentTarget && Va(!1);
    }
    function i(o) {
      mt.value && (Aa(o) || o.key === "Escape" && (o.preventDefault(), o.stopPropagation(), Va(!1)));
    }
    let a = null;
    function r() {
      var f;
      a == null || a();
      const o = (f = t.value) == null ? void 0 : f.getRootNode(), s = o instanceof ShadowRoot || o instanceof Document ? o : document, c = (l) => i(l);
      s.addEventListener("keydown", c), a = () => {
        s.removeEventListener("keydown", c), a = null;
      };
    }
    return fn(
      mt,
      (o) => {
        o ? yr(() => {
          var s;
          r(), (s = t.value) == null || s.focus({ preventScroll: !0 });
        }) : a == null || a();
      },
      { immediate: !0 }
    ), ii(() => {
      a == null || a();
    }), (o, s) => (_(), $e(is, { name: "ink-modal" }, {
      default: ne(() => [
        m(mt) ? (_(), A("div", {
          key: 0,
          class: "ink-confirm-backdrop",
          onClick: n
        }, [
          d("div", {
            ref_key: "dialogRef",
            ref: t,
            role: "alertdialog",
            "aria-modal": "true",
            "aria-label": m(mt).title,
            tabindex: "-1",
            class: "ink-confirm",
            onKeydown: i
          }, [
            d("div", Dh, [
              d("span", {
                class: me(["ink-confirm-badge", { "ink-confirm-badge--danger": m(mt).danger }])
              }, [
                b(ie, {
                  name: m(mt).danger ? "alert" : "info",
                  size: 18
                }, null, 8, ["name"])
              ], 2),
              d("h3", Uh, F(m(mt).title), 1)
            ]),
            d("p", Vh, F(m(mt).message), 1),
            d("div", jh, [
              b(oe, {
                variant: "ghost",
                onClick: s[0] || (s[0] = (c) => m(Va)(!1))
              }, {
                default: ne(() => [
                  Ce(F(m(mt).cancelText), 1)
                ]),
                _: 1
              }),
              b(oe, {
                variant: m(mt).danger ? "danger" : "primary",
                onClick: s[1] || (s[1] = (c) => m(Va)(!0))
              }, {
                default: ne(() => [
                  Ce(F(m(mt).confirmText), 1)
                ]),
                _: 1
              }, 8, ["variant"])
            ])
          ], 40, Rh)
        ])) : Z("", !0)
      ]),
      _: 1
    }));
  }
}), Bh = 5, Fh = 3200, Jh = 4500;
let Wh = 1;
const hi = /* @__PURE__ */ ge([]), _a = /* @__PURE__ */ new Map(), Ec = /* @__PURE__ */ pa(hi);
function ur(e) {
  const t = _a.get(e);
  t !== void 0 && (clearTimeout(t), _a.delete(e));
  const n = hi.value.findIndex((i) => i.id === e);
  n !== -1 && hi.value.splice(n, 1);
}
function Tc() {
  for (const e of _a.values())
    clearTimeout(e);
  _a.clear(), hi.value = [];
}
function Yi(e, t = "info") {
  const n = typeof e == "string" ? { message: e, type: t } : e, i = n.type ?? t, a = n.duration ?? (i === "error" ? Jh : Fh), r = Wh++, o = {
    id: r,
    message: n.message,
    type: i,
    duration: a
  };
  for (hi.value.push(o); hi.value.length > Bh; ) {
    const s = hi.value[0];
    if (!s) break;
    ur(s.id);
  }
  if (a > 0) {
    const s = setTimeout(() => {
      ur(r);
    }, a);
    _a.set(r, s);
  }
  return r;
}
function On() {
  return {
    toasts: Ec,
    show: (e) => Yi(e, "info"),
    info: (e, t) => Yi({ message: e, type: "info", duration: t }),
    success: (e, t) => Yi({ message: e, type: "success", duration: t }),
    warning: (e, t) => Yi({ message: e, type: "warning", duration: t }),
    error: (e, t) => Yi({ message: e, type: "error", duration: t }),
    dismiss: ur,
    clear: Tc
  };
}
const Kh = ["role"], qh = { class: "ink-toast-icon" }, Gh = { class: "ink-toast-message" }, Yh = ["onClick"], Xh = /* @__PURE__ */ Be({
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
    return (n, i) => (_(), A("div", {
      class: me(["ink-toast-region", `ink-toast-region--${e.position}`]),
      role: "region",
      "aria-label": "通知提示",
      "aria-live": "polite"
    }, [
      b(Sp, { name: "ink-toast" }, {
        default: ne(() => [
          (_(!0), A(ve, null, Le(m(Ec), (a) => (_(), A("div", {
            key: a.id,
            class: me(["ink-toast", `ink-toast--${a.type}`]),
            role: a.type === "error" ? "alert" : "status"
          }, [
            d("span", qh, [
              b(ie, {
                name: t[a.type],
                size: 15
              }, null, 8, ["name"])
            ]),
            d("span", Gh, F(a.message), 1),
            d("button", {
              type: "button",
              class: "ink-toast-close",
              "aria-label": "关闭通知",
              onClick: (r) => m(ur)(a.id)
            }, [
              b(ie, {
                name: "close",
                size: 13
              })
            ], 8, Yh)
          ], 10, Kh))), 128))
        ]),
        _: 1
      })
    ], 2));
  }
}), Zh = ["aria-orientation"], Qh = ["disabled", "aria-selected", "tabindex", "onClick", "onKeydown"], ek = { class: "ink-tab-label" }, tk = {
  key: 1,
  class: "ink-tab-badge"
}, Ac = /* @__PURE__ */ Be({
  __name: "InkTabs",
  props: {
    modelValue: {},
    tabs: {},
    orientation: { default: "horizontal" }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: t }) {
    const n = /* @__PURE__ */ ge([]), i = e, a = t;
    function r(s) {
      s.disabled || s.id === i.modelValue || (a("update:modelValue", s.id), a("change", s.id));
    }
    function o(s, c) {
      var y, $, w, C;
      const f = i.orientation === "vertical" ? "ArrowUp" : "ArrowLeft", l = i.orientation === "vertical" ? "ArrowDown" : "ArrowRight";
      let u = -1;
      const p = i.tabs.length;
      if (p !== 0) {
        if (s.key === l)
          for (let z = 1; z <= p; z += 1) {
            const T = (c + z) % p;
            if (!((y = i.tabs[T]) != null && y.disabled)) {
              u = T;
              break;
            }
          }
        else if (s.key === f)
          for (let z = 1; z <= p; z += 1) {
            const T = (c - z + p) % p;
            if (!(($ = i.tabs[T]) != null && $.disabled)) {
              u = T;
              break;
            }
          }
        else if (s.key === "Home")
          u = i.tabs.findIndex((z) => !z.disabled);
        else if (s.key === "End") {
          for (let z = p - 1; z >= 0; z -= 1)
            if (!((w = i.tabs[z]) != null && w.disabled)) {
              u = z;
              break;
            }
        }
        if (u !== -1) {
          s.preventDefault(), s.stopPropagation();
          const z = i.tabs[u];
          z && (r(z), (C = n.value[u]) == null || C.focus());
        }
      }
    }
    return (s, c) => (_(), A("div", {
      role: "tablist",
      class: me(["ink-tabs", `ink-tabs--${e.orientation}`]),
      "aria-orientation": e.orientation
    }, [
      (_(!0), A(ve, null, Le(e.tabs, (f, l) => (_(), A("button", {
        key: f.id,
        ref_for: !0,
        ref: (u) => {
          n.value[l] = u;
        },
        type: "button",
        role: "tab",
        class: me(["ink-tab", {
          "ink-tab--active": f.id === e.modelValue,
          "ink-tab--disabled": !!f.disabled
        }]),
        disabled: f.disabled,
        "aria-selected": f.id === e.modelValue ? "true" : "false",
        tabindex: f.id === e.modelValue ? 0 : -1,
        onClick: (u) => r(f),
        onKeydown: (u) => o(u, l)
      }, [
        f.icon ? (_(), $e(ie, {
          key: 0,
          name: f.icon,
          size: 15
        }, null, 8, ["name"])) : Z("", !0),
        d("span", ek, F(f.label), 1),
        f.badge !== void 0 && f.badge !== null && f.badge !== "" ? (_(), A("span", tk, F(f.badge), 1)) : Z("", !0)
      ], 42, Qh))), 128))
    ], 10, Zh));
  }
}), nk = {
  class: "ink-empty-medallion",
  "aria-hidden": "true"
}, ik = { class: "ink-empty-title" }, ak = {
  key: 0,
  class: "ink-empty-desc"
}, rk = {
  key: 1,
  class: "ink-empty-actions"
}, En = /* @__PURE__ */ Be({
  __name: "InkEmptyState",
  props: {
    icon: { default: "sparkles" },
    title: {},
    description: {},
    compact: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (t, n) => (_(), A("div", {
      class: me(["ink-empty", { "ink-empty--compact": e.compact }])
    }, [
      d("div", nk, [
        $n(t.$slots, "icon", {}, () => [
          b(ie, {
            name: e.icon,
            size: e.compact ? 18 : 22
          }, null, 8, ["name", "size"])
        ])
      ]),
      d("h3", ik, F(e.title), 1),
      e.description ? (_(), A("p", ak, F(e.description), 1)) : Z("", !0),
      t.$slots.default || t.$slots.secondary ? (_(), A("div", rk, [
        $n(t.$slots, "default"),
        $n(t.$slots, "secondary")
      ])) : Z("", !0)
    ], 2));
  }
}), ok = ["data-ink-card-id"], sk = {
  key: 0,
  class: "ink-card-error",
  role: "alert"
}, lk = { class: "ink-card-error-body" }, dk = { class: "ink-card-error-content" }, ck = { class: "ink-card-error-message" }, uk = { class: "ink-card-error-actions" }, fk = {
  key: 1,
  class: "ink-card-drift-banner",
  "data-ink-drift-banner": "",
  role: "status"
}, pk = { class: "ink-card-drift-body" }, mk = { class: "ink-card-drift-content" }, gk = {
  key: 0,
  class: "ink-card-drift-tags"
}, hk = { class: "ink-card-drift-tag-role" }, kk = ["title"], vk = {
  key: 0,
  class: "ink-card-drift-tag-flag"
}, bk = { class: "ink-card-drift-actions" }, yk = ["data-ink-phase"], xk = { class: "ink-card-skeleton-header" }, wk = { class: "ink-card-quote" }, Sk = ["title"], _k = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Ck = { class: "ink-card-skeleton-center" }, Ik = {
  class: "ink-card-skeleton-orb",
  "aria-hidden": "true"
}, $k = { class: "ink-card-skeleton-status" }, Pk = { class: "ink-card-skeleton-meta" }, Ek = { class: "ink-card-skeleton-footer" }, Tk = { class: "ink-card-gallery-figure" }, Ak = ["src", "alt"], Mk = { class: "ink-card-quote-overlay" }, Nk = ["title"], Ok = {
  key: 0,
  class: "ink-card-orphan-badge"
}, zk = {
  key: 0,
  class: "ink-card-busy-pill",
  role: "status",
  "aria-live": "polite"
}, Lk = {
  class: "ink-card-counter-pill",
  "data-ink-counter": ""
}, Rk = {
  class: "ink-card-toolbar",
  role: "toolbar",
  "aria-label": "插图操作栏"
}, Dk = { class: "ink-card-tool-count" }, Uk = ["disabled"], Vk = ["title", "aria-label"], jk = {
  key: 4,
  class: "ink-card-hidden",
  "data-ink-state": "hidden"
}, Hk = { class: "ink-card-hidden-info" }, Bk = { class: "ink-card-quote" }, Fk = ["title"], Jk = { class: "ink-card-hidden-meta" }, Wk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, Kk = { class: "ink-card-hidden-actions" }, qk = {
  key: 5,
  class: "ink-card-draft",
  "data-ink-state": "draft"
}, Gk = { class: "ink-card-draft-head" }, Yk = { class: "ink-card-quote" }, Xk = ["title"], Zk = { class: "ink-card-draft-meta" }, Qk = {
  key: 0,
  class: "ink-card-orphan-badge"
}, ev = { class: "ink-card-badge ink-card-badge--accent" }, tv = { class: "ink-card-badge" }, nv = { class: "ink-card-draft-actions" }, iv = {
  key: 6,
  class: "ink-card-editor",
  "aria-label": "插图提示词微调面板",
  "data-ink-editor": ""
}, av = { class: "ink-card-editor-grid" }, rv = { class: "ink-card-size-group" }, ov = { class: "ink-field-label" }, sv = {
  class: "ink-card-size-pills",
  role: "group",
  "aria-label": "固定画幅"
}, lv = ["data-ink-size", "aria-pressed", "onClick"], dv = {
  key: 0,
  class: "ink-card-custom-dims"
}, cv = {
  key: 1,
  class: "ink-card-chars"
}, uv = { class: "ink-card-char-head" }, fv = { class: "ink-card-char-name" }, pv = { class: "ink-card-char-note" }, mv = { class: "ink-card-preview-box" }, gv = ["aria-expanded"], hv = { class: "ink-card-preview-toggle-left" }, kv = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-preview": ""
}, vv = { class: "ink-card-preview-section" }, bv = { class: "ink-card-preview-code" }, yv = {
  key: 0,
  class: "ink-card-preview-section"
}, xv = { class: "ink-card-preview-code" }, wv = { class: "ink-card-preview-section" }, Sv = { class: "ink-card-preview-code" }, _v = {
  key: 1,
  class: "ink-card-preview-section"
}, Cv = { class: "ink-card-preview-label" }, Iv = { class: "ink-card-editor-footer" }, $v = { class: "ink-card-editor-footer-group" }, Pv = { class: "ink-card-editor-footer-group" }, Ev = /* @__PURE__ */ Be({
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
    }, r = ce(() => !!(n.driftInfo && !n.isOrphaned)), o = [
      { value: "portrait", label: "竖" },
      { value: "landscape", label: "横" },
      { value: "square", label: "方" },
      { value: "custom", label: "自定义" }
    ], { confirm: s } = _i(), c = /* @__PURE__ */ ge(!1), f = /* @__PURE__ */ ge(!1), l = /* @__PURE__ */ ge(!1), u = ce(
      () => n.profiles.find((M) => M.id === n.annotation.draft.profileId) ?? n.profiles[0]
    ), p = ce(
      () => {
        var M, I;
        return n.annotation.draft.stylePresetId ?? ((M = u.value) == null ? void 0 : M.defaultStylePresetId) ?? ((I = n.stylePresets[0]) == null ? void 0 : I.id) ?? "";
      }
    ), y = ce(
      () => n.stylePresets.find((M) => M.id === p.value) ?? n.stylePresets[0] ?? {
        id: "__fallback__",
        name: "默认画风",
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      }
    ), $ = ce(
      () => {
        var M, I;
        return ((M = u.value) == null ? void 0 : M.backendType) === "nai" && ((I = u.value.naiParams) == null ? void 0 : I.model) === "nai-diffusion-5-full-medium";
      }
    ), w = ce(
      () => {
        var M, I;
        return ((M = u.value) == null ? void 0 : M.promptMode) === "hybrid" || ((I = u.value) == null ? void 0 : I.backendType) === "comfyui" || n.annotation.draft.nlPrompt !== void 0;
      }
    ), C = ce(
      () => {
        var M, I;
        return ((M = u.value) == null ? void 0 : M.backendType) === "nai" && !!((I = u.value.naiParams) != null && I.useCharCaptions) && !$.value;
      }
    ), z = ce(
      () => {
        var M, I;
        return ls(
          n.annotation.draft.sizePreset,
          n.annotation.draft.customWidth ?? ((M = u.value) == null ? void 0 : M.defaultCustomWidth),
          n.annotation.draft.customHeight ?? ((I = u.value) == null ? void 0 : I.defaultCustomHeight)
        );
      }
    ), T = ce(() => ({
      aspectRatio: `${z.value.width} / ${z.value.height}`
    })), U = ce(() => {
      const M = o.find((I) => I.value === n.annotation.draft.sizePreset);
      return (M == null ? void 0 : M.label) ?? "竖";
    }), H = ce(() => {
      const M = n.annotation.selectedCandidateId;
      return M ? n.annotation.candidates.find((I) => I.id === M) ?? null : null;
    }), j = ce(() => H.value ? n.annotation.candidates.findIndex((M) => M.id === H.value.id) : -1), O = ce(() => n.annotation.candidates.length > 0), L = ce(
      () => n.annotation.selectedCandidateId === null && O.value
    ), q = ce(() => {
      var I;
      const M = (I = n.runtime) == null ? void 0 : I.phase;
      return M === "prompting" || M === "queued" || M === "generating" ? M : null;
    }), J = ce(() => q.value !== null), Y = ce(() => {
      var M;
      return ((M = n.runtime) == null ? void 0 : M.phase) === "error";
    }), K = ce(() => {
      var M;
      if (q.value === "prompting") return "正在生成提示词…";
      if (q.value === "queued") {
        const I = (M = n.runtime) == null ? void 0 : M.queuePosition;
        return I !== void 0 && I > 0 ? `排队第 ${I} 位` : "排队中…";
      }
      return q.value === "generating" ? "绘图中…" : "";
    }), G = ce(
      () => n.profiles.map((M) => {
        var I;
        return {
          value: M.id,
          label: M.name,
          subtitle: M.backendType === "nai" ? ((I = M.naiParams) == null ? void 0 : I.model) ?? "NovelAI" : `ComfyUI · ${M.promptMode}`,
          group: M.backendType === "nai" ? "NovelAI" : "ComfyUI"
        };
      })
    ), Q = ce(
      () => n.stylePresets.map((M) => ({
        value: M.id,
        label: M.name,
        thumbnail: M.coverImage
      }))
    ), S = ce(
      () => xi(n.globalCharacters, n.chatCharacters)
    ), k = ce(() => !c.value || !f.value || !u.value ? null : ds(
      n.annotation.draft,
      u.value,
      y.value,
      n.globalCharacters,
      n.chatCharacters
    ));
    function v(M) {
      return ki(S.value, M.name, M.cardId);
    }
    function E(M) {
      var te, de;
      const I = v(M);
      return I != null && I.defaultDynamic ? !!((te = I.defaultDynamic.tags) != null && te.trim() || (de = I.defaultDynamic.natural) != null && de.trim()) : !1;
    }
    function se(M) {
      const I = n.annotation.candidates;
      if (I.length <= 1 || j.value < 0) return;
      const te = (j.value + M + I.length) % I.length, de = I[te];
      de && i("select-candidate", de.id);
    }
    function pe() {
      const M = n.annotation.candidates[n.annotation.candidates.length - 1];
      M && i("select-candidate", M.id);
    }
    function B() {
      l.value = !1, i("select-candidate", null);
    }
    function D() {
      var I;
      const M = (I = n.runtime) == null ? void 0 : I.failedPhase;
      if (M === "prompting") {
        i("rerun-prompt", { retrySave: !0 });
        return;
      }
      if (M === "saving") {
        i("generate", { retrySave: !0 });
        return;
      }
      if (M === "generating") {
        i("generate");
        return;
      }
      !n.annotation.draft.basePrompt.trim() && !O.value ? i("rerun-prompt") : i("generate");
    }
    async function W() {
      await s({
        title: "删除标注",
        message: "仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。",
        confirmText: "确认删除",
        cancelText: "取消",
        danger: !0
      }) && i("delete");
    }
    function ae() {
      const M = H.value;
      if (!M || typeof document > "u") return;
      const I = document.createElement("a");
      I.href = M.path, I.download = M.path.split("/").pop() || `inkframe-${M.id}.png`, I.rel = "noopener", document.body.appendChild(I), I.click(), I.remove();
    }
    function le(M) {
      i("update-draft", { profileId: String(M) });
    }
    function he(M) {
      i("update-draft", { stylePresetId: String(M) });
    }
    function ke(M) {
      if (M === "custom") {
        i("update-draft", {
          sizePreset: "custom",
          customWidth: n.annotation.draft.customWidth ?? z.value.width,
          customHeight: n.annotation.draft.customHeight ?? z.value.height
        });
        return;
      }
      i("update-draft", { sizePreset: M });
    }
    function Ie(M) {
      const I = M.trim();
      if (!I) return;
      const te = Number(I);
      return Number.isFinite(te) && te > 0 ? Math.round(te) : void 0;
    }
    function _e(M) {
      i("update-draft", { customWidth: Ie(M) });
    }
    function Oe(M) {
      i("update-draft", { customHeight: Ie(M) });
    }
    function Xe(M) {
      i("update-draft", { basePrompt: M });
    }
    function h(M) {
      i("update-draft", { nlPrompt: M });
    }
    function g(M) {
      i("update-draft", { negativeOverride: M === "" ? void 0 : M });
    }
    function N(M, I, te) {
      const de = n.annotation.draft.characters.map(
        (R, x) => x === M ? {
          ...R,
          [I]: te
        } : { ...R }
      );
      i("update-draft", { characters: de });
    }
    return (M, I) => {
      var te, de, R;
      return _(), A("article", {
        class: me(["ink-card", { "ink-card--orphaned": e.isOrphaned }]),
        "data-ink-card-id": e.annotation.id
      }, [
        Y.value ? (_(), A("div", sk, [
          d("div", lk, [
            b(m(ie), {
              name: "alert",
              size: 16,
              class: "ink-card-error-icon"
            }),
            d("div", dk, [
              I[18] || (I[18] = d("span", { class: "ink-card-error-title" }, "生成遇到问题", -1)),
              d("span", ck, F(((te = e.runtime) == null ? void 0 : te.errorMessage) || "任务执行失败，请检查连接或稍后重试。"), 1)
            ])
          ]),
          d("div", uk, [
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "retry",
              onClick: D
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "refresh",
                  size: 13
                }),
                I[19] || (I[19] = d("span", null, "重试", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: I[0] || (I[0] = (x) => c.value = !c.value)
            }, {
              default: ne(() => [
                d("span", null, F(c.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            })
          ])
        ])) : Z("", !0),
        r.value ? (_(), A("div", fk, [
          d("div", pk, [
            b(m(ie), {
              name: "info",
              size: 15,
              class: "ink-card-drift-icon"
            }),
            d("div", mk, [
              I[20] || (I[20] = d("span", { class: "ink-card-drift-title" }, "正文核心语义已变动，原插画可能不再适用", -1)),
              e.driftInfo.driftedUnits.length > 0 ? (_(), A("div", gk, [
                (_(!0), A(ve, null, Le(e.driftInfo.driftedUnits, (x, P) => (_(), A("span", {
                  key: `${x.role}-${x.text}-${P}`,
                  class: me(["ink-card-drift-tag", { "ink-card-drift-tag--negated": x.reason === "negated" }])
                }, [
                  d("span", hk, F(a[x.role]), 1),
                  d("span", {
                    class: "ink-card-drift-tag-text",
                    title: x.text
                  }, F(x.text), 9, kk),
                  x.reason === "negated" ? (_(), A("span", vk, "极性反转")) : Z("", !0)
                ], 2))), 128))
              ])) : Z("", !0)
            ])
          ]),
          d("div", bk, [
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              disabled: J.value,
              "data-ink-action": "sync-and-rerun",
              onClick: I[1] || (I[1] = (x) => i("sync-and-rerun"))
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "refresh",
                  size: 13
                }),
                I[21] || (I[21] = d("span", null, "按新正文重写词", -1))
              ]),
              _: 1
            }, 8, ["disabled"]),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "dismiss-drift",
              onClick: I[2] || (I[2] = (x) => i("dismiss-drift"))
            }, {
              default: ne(() => [...I[22] || (I[22] = [
                d("span", null, "保持原图", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0),
        J.value && !H.value ? (_(), A("div", {
          key: 2,
          class: "ink-card-skeleton",
          style: hr(T.value),
          role: "status",
          "aria-live": "polite",
          "data-ink-phase": q.value
        }, [
          d("div", xk, [
            d("div", wk, [
              I[23] || (I[23] = d("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              d("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, F(e.annotation.anchor.exact), 9, Sk)
            ]),
            e.isOrphaned ? (_(), A("span", _k, "原文已变动（失锚）")) : Z("", !0)
          ]),
          d("div", Ck, [
            d("span", Ik, [
              b(m(ie), {
                name: q.value === "prompting" ? "sparkles" : "image",
                size: 18
              }, null, 8, ["name"])
            ]),
            d("span", $k, F(K.value), 1),
            d("span", Pk, F(((de = u.value) == null ? void 0 : de.name) || e.annotation.draft.profileId) + " · " + F(z.value.width) + "×" + F(z.value.height), 1)
          ]),
          d("div", Ek, [
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "cancel",
              onClick: I[3] || (I[3] = (x) => i("cancel"))
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "x-circle",
                  size: 13
                }),
                I[24] || (I[24] = d("span", null, "取消", -1))
              ]),
              _: 1
            })
          ])
        ], 12, yk)) : H.value ? (_(), A("div", {
          key: 3,
          class: me(["ink-card-gallery", { "ink-card-gallery--controls-visible": l.value }]),
          "data-ink-state": "ready"
        }, [
          d("figure", Tk, [
            d("img", {
              class: "ink-card-gallery-img",
              src: H.value.path,
              alt: e.annotation.anchor.exact,
              loading: "lazy",
              onClick: I[4] || (I[4] = (x) => l.value = !l.value)
            }, null, 8, Ak),
            d("div", Mk, [
              d("span", {
                class: "ink-card-quote-pill",
                title: e.annotation.anchor.exact
              }, F(e.annotation.anchor.exact), 9, Nk),
              e.isOrphaned ? (_(), A("span", Ok, "原文已变动（失锚）")) : Z("", !0)
            ]),
            J.value ? (_(), A("div", zk, [
              I[26] || (I[26] = d("span", {
                class: "ink-spinner",
                "aria-hidden": "true"
              }, null, -1)),
              d("span", null, F(K.value), 1),
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "cancel",
                onClick: I[5] || (I[5] = Ge((x) => i("cancel"), ["stop"]))
              }, {
                default: ne(() => [...I[25] || (I[25] = [
                  Ce(" 取消 ", -1)
                ])]),
                _: 1
              })
            ])) : Z("", !0),
            d("span", Lk, F(j.value + 1) + "/" + F(e.annotation.candidates.length), 1),
            d("div", Rk, [
              e.annotation.candidates.length > 1 ? (_(), A(ve, { key: 0 }, [
                d("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "prev-candidate",
                  title: "上一张候选",
                  "aria-label": "上一张候选",
                  onClick: I[6] || (I[6] = Ge((x) => se(-1), ["stop"]))
                }, [
                  b(m(ie), {
                    name: "chevron-left",
                    size: 15
                  })
                ]),
                d("span", Dk, F(j.value + 1) + "/" + F(e.annotation.candidates.length), 1),
                d("button", {
                  type: "button",
                  class: "ink-card-tool-btn",
                  "data-ink-action": "next-candidate",
                  title: "下一张候选",
                  "aria-label": "下一张候选",
                  onClick: I[7] || (I[7] = Ge((x) => se(1), ["stop"]))
                }, [
                  b(m(ie), {
                    name: "chevron-right",
                    size: 15
                  })
                ]),
                I[27] || (I[27] = d("span", {
                  class: "ink-card-tool-sep",
                  "aria-hidden": "true"
                }, null, -1))
              ], 64)) : Z("", !0),
              d("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "regenerate",
                title: "再画一张",
                "aria-label": "再画一张",
                disabled: J.value,
                onClick: I[8] || (I[8] = Ge((x) => i("generate"), ["stop"]))
              }, [
                b(m(ie), {
                  name: "refresh",
                  size: 15
                })
              ], 8, Uk),
              d("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "toggle-editor",
                title: c.value ? "收起微调" : "改词与换画风",
                "aria-label": c.value ? "收起微调" : "改词与换画风",
                onClick: I[9] || (I[9] = Ge((x) => c.value = !c.value, ["stop"]))
              }, [
                b(m(ie), {
                  name: "sliders",
                  size: 15
                })
              ], 8, Vk),
              d("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "hide-image",
                title: "隐藏图片（保留候选）",
                "aria-label": "隐藏图片",
                onClick: Ge(B, ["stop"])
              }, [
                b(m(ie), {
                  name: "eye-off",
                  size: 15
                })
              ]),
              d("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "open-lightbox",
                title: "全屏灯箱",
                "aria-label": "全屏灯箱",
                onClick: I[10] || (I[10] = Ge((x) => i("open-lightbox", H.value.id), ["stop"]))
              }, [
                b(m(ie), {
                  name: "expand",
                  size: 15
                })
              ]),
              d("button", {
                type: "button",
                class: "ink-card-tool-btn",
                "data-ink-action": "download",
                title: "下载原图",
                "aria-label": "下载原图",
                onClick: Ge(ae, ["stop"])
              }, [
                b(m(ie), {
                  name: "download",
                  size: 15
                })
              ])
            ])
          ])
        ], 2)) : L.value ? (_(), A("div", jk, [
          d("div", Hk, [
            d("div", Bk, [
              I[28] || (I[28] = d("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              d("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, F(e.annotation.anchor.exact), 9, Fk)
            ]),
            d("span", Jk, " 已隐藏 · " + F(e.annotation.candidates.length) + " 张候选 ", 1),
            e.isOrphaned ? (_(), A("span", Wk, "原文已变动（失锚）")) : Z("", !0)
          ]),
          d("div", Kk, [
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "show-image",
              onClick: pe
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "eye",
                  size: 13
                }),
                I[29] || (I[29] = d("span", null, "显示图片", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: I[11] || (I[11] = (x) => c.value = !c.value)
            }, {
              default: ne(() => [
                d("span", null, F(c.value ? "收起草稿" : "展开草稿"), 1)
              ]),
              _: 1
            })
          ])
        ])) : (_(), A("div", qk, [
          d("div", Gk, [
            d("div", Yk, [
              I[30] || (I[30] = d("span", {
                class: "ink-card-quote-mark",
                "aria-hidden": "true"
              }, null, -1)),
              d("span", {
                class: "ink-card-quote-text",
                title: e.annotation.anchor.exact
              }, F(e.annotation.anchor.exact), 9, Xk)
            ]),
            d("div", Zk, [
              e.isOrphaned ? (_(), A("span", Qk, "原文已变动（失锚）")) : Z("", !0),
              d("span", ev, F(((R = u.value) == null ? void 0 : R.name) || e.annotation.draft.profileId), 1),
              d("span", tv, F(U.value) + " " + F(z.value.width) + "×" + F(z.value.height), 1)
            ])
          ]),
          d("p", {
            class: me(["ink-card-draft-summary", { "ink-card-draft-summary--empty": !e.annotation.draft.basePrompt.trim() }])
          }, F(e.annotation.draft.basePrompt.trim() || "提示词草稿为空，可点击「展开微调」手写或重写提示词。"), 3),
          d("div", nv, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-editor",
              onClick: I[12] || (I[12] = (x) => c.value = !c.value)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "sliders",
                  size: 13
                }),
                d("span", null, F(c.value ? "收起微调" : "展开微调"), 1)
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "generate",
              onClick: I[13] || (I[13] = (x) => i("generate"))
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "sparkles",
                  size: 13
                }),
                I[31] || (I[31] = d("span", null, "生成插图", -1))
              ]),
              _: 1
            })
          ])
        ])),
        c.value ? (_(), A("section", iv, [
          d("div", av, [
            b(m(Ze), {
              label: "模型方案",
              size: "sm",
              "model-value": e.annotation.draft.profileId,
              options: G.value,
              "onUpdate:modelValue": le
            }, null, 8, ["model-value", "options"]),
            b(m(Ze), {
              label: "画风预设",
              size: "sm",
              "model-value": p.value,
              options: Q.value,
              "onUpdate:modelValue": he
            }, null, 8, ["model-value", "options"])
          ]),
          d("div", rv, [
            d("span", ov, " 固定画幅（" + F(z.value.width) + " × " + F(z.value.height) + "） ", 1),
            d("div", sv, [
              (_(), A(ve, null, Le(o, (x) => d("button", {
                key: x.value,
                type: "button",
                class: me(["ink-card-size-pill", {
                  "ink-card-size-pill--active": e.annotation.draft.sizePreset === x.value
                }]),
                "data-ink-size": x.value,
                "aria-pressed": e.annotation.draft.sizePreset === x.value ? "true" : "false",
                onClick: (P) => ke(x.value)
              }, F(x.label), 11, lv)), 64))
            ]),
            e.annotation.draft.sizePreset === "custom" ? (_(), A("div", dv, [
              b(m(Te), {
                type: "number",
                size: "sm",
                label: "宽度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customWidth ?? z.value.width,
                "onUpdate:modelValue": _e
              }, null, 8, ["model-value"]),
              b(m(Te), {
                type: "number",
                size: "sm",
                label: "高度 (px)",
                min: 64,
                max: 2048,
                step: 64,
                "model-value": e.annotation.draft.customHeight ?? z.value.height,
                "onUpdate:modelValue": Oe
              }, null, 8, ["model-value"])
            ])) : Z("", !0)
          ]),
          b(m(nt), {
            label: "主提示词",
            rows: 3,
            monospace: "",
            placeholder: "场景、构图、光线与主体...",
            "model-value": e.annotation.draft.basePrompt,
            "onUpdate:modelValue": Xe
          }, null, 8, ["model-value"]),
          w.value ? (_(), $e(m(nt), {
            key: 0,
            label: "自然语言描述",
            rows: 2,
            placeholder: "补充自然语言画面描述...",
            "model-value": e.annotation.draft.nlPrompt ?? "",
            "onUpdate:modelValue": h
          }, null, 8, ["model-value"])) : Z("", !0),
          b(m(nt), {
            label: "负面词覆盖",
            rows: 2,
            monospace: "",
            disabled: $.value,
            hint: $.value ? "性能版已锁定官方 Heavy UC" : "留空沿用画风负面词",
            placeholder: "留空则沿用画风预设负面词...",
            "model-value": e.annotation.draft.negativeOverride ?? "",
            "onUpdate:modelValue": g
          }, null, 8, ["disabled", "hint", "model-value"]),
          e.annotation.draft.characters.length > 0 ? (_(), A("div", cv, [
            I[32] || (I[32] = d("span", { class: "ink-field-label" }, "角色动态（固定外貌自动保留）", -1)),
            (_(!0), A(ve, null, Le(e.annotation.draft.characters, (x, P) => (_(), A("div", {
              key: `${x.cardId ?? x.name}-${P}`,
              class: "ink-card-char-row"
            }, [
              d("div", uv, [
                d("span", fv, [
                  b(m(ie), {
                    name: "user",
                    size: 13
                  }),
                  d("span", null, "@" + F(x.name), 1)
                ]),
                d("span", pv, F(E(x) ? "留空回退默认常服" : "描述服装与动作"), 1)
              ]),
              b(m(Te), {
                size: "sm",
                placeholder: "服装、表情、姿态...",
                "model-value": x.dynamicOverride ?? "",
                "onUpdate:modelValue": (re) => N(P, "dynamicOverride", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"]),
              C.value ? (_(), $e(m(Te), {
                key: 0,
                size: "sm",
                placeholder: "单角色负面词（可选）",
                "model-value": x.negative ?? "",
                "onUpdate:modelValue": (re) => N(P, "negative", re)
              }, null, 8, ["model-value", "onUpdate:modelValue"])) : Z("", !0)
            ]))), 128))
          ])) : Z("", !0),
          d("div", mv, [
            d("button", {
              type: "button",
              class: "ink-card-preview-toggle",
              "data-ink-action": "toggle-preview",
              "aria-expanded": f.value ? "true" : "false",
              onClick: I[14] || (I[14] = (x) => f.value = !f.value)
            }, [
              d("span", hv, [
                b(m(ie), {
                  name: "layers",
                  size: 14
                }),
                I[33] || (I[33] = d("span", null, "最终展开预览（实际发给生图模型）", -1))
              ]),
              b(m(ie), {
                name: "chevron-down",
                size: 14,
                class: me(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": f.value }])
              }, null, 8, ["class"])
            ], 8, gv),
            f.value && k.value ? (_(), A("div", kv, [
              d("div", vv, [
                I[34] || (I[34] = d("span", { class: "ink-card-preview-label" }, "Positive", -1)),
                d("pre", bv, F(k.value.positive || "（空）"), 1)
              ]),
              k.value.nl !== void 0 && k.value.nl !== "" ? (_(), A("div", yv, [
                I[35] || (I[35] = d("span", { class: "ink-card-preview-label" }, "NL", -1)),
                d("pre", xv, F(k.value.nl), 1)
              ])) : Z("", !0),
              d("div", wv, [
                I[36] || (I[36] = d("span", { class: "ink-card-preview-label" }, "Negative", -1)),
                d("pre", Sv, F(k.value.negative || "（空）"), 1)
              ]),
              k.value.charCaptions && k.value.charCaptions.length > 0 ? (_(), A("div", _v, [
                d("span", Cv, " 角色分栏 (charCaptions · " + F(k.value.charCaptions.length) + ") ", 1),
                (_(!0), A(ve, null, Le(k.value.charCaptions, (x, P) => (_(), A("pre", {
                  key: P,
                  class: "ink-card-preview-code"
                }, "#" + F(P + 1) + " + " + F(x.positive || "（空）") + F(x.negative ? `
    - ${x.negative}` : ""), 1))), 128))
              ])) : Z("", !0)
            ])) : Z("", !0)
          ]),
          d("div", Iv, [
            d("div", $v, [
              b(m(oe), {
                variant: "secondary",
                size: "sm",
                disabled: J.value,
                "data-ink-action": "rerun-prompt",
                onClick: I[15] || (I[15] = (x) => i("rerun-prompt"))
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "refresh",
                    size: 13
                  }),
                  I[37] || (I[37] = d("span", null, "重写提示词", -1))
                ]),
                _: 1
              }, 8, ["disabled"]),
              b(m(oe), {
                variant: "danger",
                size: "sm",
                "data-ink-action": "delete",
                onClick: W
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "trash",
                    size: 13
                  }),
                  I[38] || (I[38] = d("span", null, "删除标注", -1))
                ]),
                _: 1
              })
            ]),
            d("div", Pv, [
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                onClick: I[16] || (I[16] = (x) => c.value = !1)
              }, {
                default: ne(() => [...I[39] || (I[39] = [
                  Ce(" 收起 ", -1)
                ])]),
                _: 1
              }),
              b(m(oe), {
                variant: "primary",
                size: "sm",
                disabled: J.value,
                "data-ink-action": "editor-generate",
                onClick: I[17] || (I[17] = (x) => i("generate"))
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "sparkles",
                    size: 13
                  }),
                  I[40] || (I[40] = d("span", null, "生成插图", -1))
                ]),
                _: 1
              }, 8, ["disabled"])
            ])
          ])
        ])) : Z("", !0)
      ], 10, ok);
    };
  }
}), Ae = /* @__PURE__ */ dt([]), pn = /* @__PURE__ */ ge(!1), Nn = /* @__PURE__ */ ge(!1), Hi = /* @__PURE__ */ ge(null);
let Xn = 0, gt, Oi, Fn, $i, Ao = Promise.resolve();
const da = /* @__PURE__ */ new Set(), Mc = (e) => JSON.parse(JSON.stringify(e)), ks = (e) => e.sort((t, n) => n.createdAt - t.createdAt || (t.id < n.id ? -1 : t.id > n.id ? 1 : 0)), Nc = () => new DOMException("图片历史会话已重置", "AbortError");
function Tn(e) {
  if (e !== Xn) throw Nc();
}
function Oc(e) {
  Hi.value = e instanceof Error ? e.message : String(e);
}
const $l = "inkframe_history_scope_v1";
function Mo() {
  var t, n;
  const e = (t = rt()) == null ? void 0 : t.accountStorage;
  if (e && typeof e.getItem == "function" && typeof e.setItem == "function") {
    let i = ((n = e.getItem($l)) == null ? void 0 : n.trim()) ?? "";
    return i || (i = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, e.setItem($l, i)), `inkframe-history:${encodeURIComponent(i)}`;
  }
  return "inkframe-history";
}
function zc() {
  typeof indexedDB < "u" && Oi !== void 0 && Oi !== Mo() && Hc();
}
function Lc(e) {
  Tn(e);
  const t = Mo();
  return Oi !== t && (gt == null || gt.close(), gt = void 0, Fn = void 0, Oi = t), gt ? Promise.resolve(gt) : Fn || (Fn = new Promise((n, i) => {
    let a = !1;
    const r = indexedDB.open(t, 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("images", { keyPath: "id" }).createIndex("createdAt", "createdAt");
    }, r.onerror = () => i(r.error ?? new Error("无法打开图片历史数据库")), r.onblocked = () => {
      a = !0, i(new Error("图片历史数据库被其他连接占用"));
    }, r.onsuccess = () => {
      if (a || e !== Xn || Oi !== t || Mo() !== t) {
        r.result.close(), i(Nc());
        return;
      }
      const o = r.result;
      gt = o, o.onversionchange = () => {
        o.close(), gt === o && (gt = void 0, Fn = void 0);
      }, n(gt);
    };
  }), Fn);
}
function Rc(e, t, n) {
  return new Promise((i, a) => {
    const r = e.transaction("images", t);
    da.add(r), r.oncomplete = () => {
      da.delete(r), i(c());
    };
    let o;
    r.onabort = () => {
      da.delete(r), a(o ?? r.error ?? new Error("图片历史事务已中止"));
    };
    const s = (f) => {
      o = f, r.abort();
    };
    let c;
    try {
      c = n(r.objectStore("images"), s);
    } catch (f) {
      s(f);
    }
  });
}
function Bi(e = {}) {
  if (zc(), $i) return $i;
  if (!e.force && pn.value) return Promise.resolve(Ae);
  const t = Xn;
  return Nn.value = !0, Hi.value = null, $i = (async () => {
    try {
      let n = [...Ae];
      if (typeof indexedDB < "u") {
        const i = await Lc(t);
        Tn(t), n = await Rc(i, "readonly", (a) => {
          const r = a.getAll();
          return () => r.result;
        });
      }
      return Tn(t), Ae.splice(0, Ae.length, ...ks(n)), pn.value = !0, Ae;
    } catch (n) {
      throw t === Xn && (Oc(n), Fn = void 0), n;
    }
  })().finally(() => {
    t === Xn && (Nn.value = !1, $i = void 0);
  }), $i;
}
function Ma(e) {
  zc();
  const t = Xn, n = Ao.then(async () => {
    Tn(t), await Bi(), Tn(t);
    try {
      const i = await e(t);
      return Tn(t), Hi.value = null, i;
    } catch (i) {
      throw t === Xn && Oc(i), i;
    }
  });
  return Ao = n.then(() => {
  }, () => {
  }), n;
}
function Tv(e) {
  if (!Number.isInteger(e) || e < 0) throw new Error("图片历史上限必须为非负整数");
}
function Dc(e, t) {
  return Tv(t), ks([...e]).reverse().filter((n) => !n.starred).slice(0, Math.max(0, e.length - t)).map((n) => n.id);
}
async function Na(e, t) {
  Tn(e);
  const n = (a, r) => {
    const o = t(a), s = new Map(o.puts.map((l) => [l.id, Mc(l)])), c = new Set(o.deletes);
    for (const l of s.values()) r == null || r.put(l);
    for (const l of c) r == null || r.delete(l);
    const f = new Map(a.map((l) => [l.id, l]));
    for (const [l, u] of s) f.set(l, u);
    for (const l of c) f.delete(l);
    return { entries: [...f.values()], result: o.result };
  };
  let i;
  if (typeof indexedDB < "u") {
    const a = await Lc(e);
    Tn(e), i = await Rc(a, "readwrite", (r, o) => {
      const s = r.getAll();
      let c;
      return s.onsuccess = () => {
        try {
          c = n(s.result, r);
        } catch (f) {
          o(f);
        }
      }, () => c;
    });
  } else
    i = n([...Ae]);
  return Tn(e), Ae.splice(0, Ae.length, ...ks(i.entries)), i.result;
}
function Uc(e, t) {
  if (!bt(e.path)) return Promise.reject(new Error("图片历史必须使用有效的服务端图片路径"));
  const n = Mc(e);
  return Ma((i) => Na(i, (a) => {
    const r = a.find((c) => c.id === n.id), o = { ...n, starred: n.starred ?? (r == null ? void 0 : r.starred) ?? !1 }, s = [...a.filter((c) => c.id !== o.id), o];
    return { puts: [o], deletes: Dc(s, t ?? V.imageHistoryLimit), result: o };
  }));
}
function Vc(e) {
  return Ma((t) => Na(t, (n) => {
    const i = n.find((r) => r.id === e), a = i && { ...i, starred: !i.starred };
    return { puts: a ? [a] : [], deletes: [], result: (a == null ? void 0 : a.starred) ?? !1 };
  }));
}
function jc(e) {
  const t = new Set(e);
  return Ma((n) => Na(n, (i) => {
    const a = i.filter((r) => t.has(r.id)).map((r) => r.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
async function Av(e) {
  return await jc([e]) > 0;
}
function Pl(e = {}) {
  const t = e.keepStarred;
  return Ma((n) => Na(n, (i) => {
    const a = i.filter((r) => !t || !r.starred).map((r) => r.id);
    return { puts: [], deletes: a, result: a.length };
  }));
}
function Mv(e) {
  return Ma((t) => Na(t, (n) => {
    const i = Dc(n, e);
    return { puts: [], deletes: i, result: i.length };
  }));
}
function Hc(e = {}) {
  Xn++;
  for (const t of da) t.abort();
  da.clear(), e.closeDb !== !1 && (gt == null || gt.close(), gt = void 0, Oi = void 0), Fn = void 0, $i = void 0, Ao = Promise.resolve(), Ae.splice(0), pn.value = !1, Nn.value = !1, Hi.value = null;
}
const ue = /* @__PURE__ */ dt({
  open: !1,
  mode: "annotation",
  target: null,
  annotation: null,
  candidateId: null,
  historyEntries: [],
  historyEntryId: null
});
function Nv(e, t, n) {
  const i = e.candidates;
  if (i.length === 0) return;
  const a = t ?? e.selectedCandidateId, r = (a && i.some((o) => o.id === a) ? a : null) ?? i[0].id;
  ue.mode = "annotation", ue.historyEntries = [], ue.historyEntryId = null, ue.target = n ? { ...n } : null, ue.annotation = e, ue.candidateId = r, ue.open = !0;
}
function Bc() {
  if (!pn.value)
    return ue.historyEntries;
  const e = new Map(
    Ae.map((n) => [n.id, n])
  ), t = [];
  for (const n of ue.historyEntries) {
    const i = e.get(n.id);
    i && t.push(i);
  }
  return t;
}
function Fc() {
  if (!ue.open || ue.mode !== "history" || !pn.value) return;
  const e = new Map(
    Ae.map((r) => [r.id, r])
  ), t = ue.historyEntries, n = ue.historyEntryId, i = n ? t.findIndex((r) => r.id === n) : -1, a = [];
  for (const r of t) {
    const o = e.get(r.id);
    o && a.push(o);
  }
  if (a.length === 0) {
    Jt();
    return;
  }
  if (ue.historyEntries = a, !n || !e.has(n)) {
    let r = null;
    if (i >= 0) {
      for (let o = i + 1; o < t.length; o += 1) {
        const s = t[o].id;
        if (e.has(s)) {
          r = s;
          break;
        }
      }
      if (!r)
        for (let o = i - 1; o >= 0; o -= 1) {
          const s = t[o].id;
          if (e.has(s)) {
            r = s;
            break;
          }
        }
    }
    ue.historyEntryId = r ?? a[0].id;
  }
}
function Ov(e, t) {
  let n;
  if (pn.value) {
    const a = new Map(
      Ae.map((r) => [r.id, r])
    );
    n = [];
    for (const r of e) {
      const o = a.get(r.id);
      o && n.push(o);
    }
  } else
    n = [...e];
  if (n.length === 0) return;
  const i = n.some((a) => a.id === t) ? t : n[0].id;
  ue.mode = "history", ue.target = null, ue.annotation = null, ue.candidateId = null, ue.historyEntries = n, ue.historyEntryId = i, ue.open = !0;
}
function Jt() {
  ue.open = !1, ue.mode = "annotation", ue.target = null, ue.annotation = null, ue.candidateId = null, ue.historyEntries = [], ue.historyEntryId = null;
}
function zv(e) {
  if (!ue.open || ue.mode !== "history") return;
  const t = ue.historyEntries.findIndex((i) => i.id === e);
  if (t < 0) return;
  const n = ue.historyEntryId === e;
  if (ue.historyEntries.splice(t, 1), ue.historyEntries.length === 0) {
    Jt();
    return;
  }
  if (n) {
    const i = Math.min(t, ue.historyEntries.length - 1);
    ue.historyEntryId = ue.historyEntries[i].id;
  }
}
function Lv(e, t) {
  if (!ue.open || ue.mode !== "annotation") return !1;
  const n = ue.target;
  if (!n || n.chatId !== e.chatId || n.messageId !== e.messageId || n.swipeId !== e.swipeId || n.annotationId !== e.annotationId)
    return !1;
  if (t.candidates.length === 0)
    return Jt(), !0;
  if (ue.annotation = t, !(ue.candidateId !== null && t.candidates.some((a) => a.id === ue.candidateId))) {
    const a = t.selectedCandidateId;
    ue.candidateId = (a && t.candidates.some((r) => r.id === a) ? a : null) ?? t.candidates[0].id;
  }
  return !0;
}
function si(e) {
  var i;
  if (!ue.open || ue.mode !== "annotation") return !1;
  const t = e.chatId !== void 0 || e.messageId !== void 0 || e.swipeId !== void 0, n = ue.target;
  return n ? e.chatId !== void 0 && n.chatId !== e.chatId || e.messageId !== void 0 && n.messageId !== e.messageId || e.swipeId !== void 0 && n.swipeId !== e.swipeId || e.annotationId !== void 0 && n.annotationId !== e.annotationId ? !1 : (Jt(), !0) : t || e.annotationId !== void 0 && ((i = ue.annotation) == null ? void 0 : i.id) !== e.annotationId ? !1 : (Jt(), !0);
}
function Xi(e) {
  var r;
  if (ue.mode === "history") {
    Fc();
    const o = Bc();
    if (o.length <= 1) return;
    const s = o.findIndex((l) => l.id === ue.historyEntryId), f = ((s >= 0 ? s : 0) + e + o.length) % o.length;
    ue.historyEntryId = o[f].id;
    return;
  }
  const t = (r = ue.annotation) == null ? void 0 : r.candidates;
  if (!t || t.length <= 1) return;
  const n = t.findIndex((o) => o.id === ue.candidateId), a = ((n >= 0 ? n : 0) + e + t.length) % t.length;
  ue.candidateId = t[a].id;
}
fn(
  () => [pn.value, ...Ae],
  () => {
    Fc();
  }
);
const Rv = /* @__PURE__ */ new Set([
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
function ro(e) {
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
function Dv(e) {
  const t = [];
  for (const n of Array.from(e.children))
    n instanceof HTMLElement && (n.hasAttribute("data-inkframe-ignore") || Rv.has(n.tagName.toUpperCase()) && t.push(n));
  return t;
}
function El(e, t, n) {
  n.parentNode === e && n.previousSibling === t || e.insertBefore(n, t.nextSibling);
}
function Uv(e, t, n) {
  n.parentNode === e && n.nextSibling === t || e.insertBefore(n, t);
}
function Jc(e) {
  for (const t of Array.from(e.children))
    if (t instanceof HTMLElement && t.classList.contains("ink-orphaned-zone") && t.getAttribute("data-inkframe-ignore") === "true")
      return t;
  return null;
}
function Tl(e) {
  var t;
  e && ((t = Jc(e)) == null || t.remove());
}
function Al(e, t) {
  const n = e.querySelectorAll("[data-inkframe-card-id]");
  for (const i of n)
    t.has(i) || i.remove();
}
function Vv(e) {
  const t = /* @__PURE__ */ new Map();
  let n = null;
  function i(l) {
    l.flashTimer !== null && (clearTimeout(l.flashTimer), l.flashTimer = null), l.app.unmount(), l.hostHandle.dispose(), l.hostHandle.host.remove();
  }
  function a(l) {
    for (const p of l.cards.values())
      i(p);
    l.cards.clear();
    const u = l.mesEl.querySelector(".mes_text") ?? l.mesEl;
    Tl(u), t.delete(l.messageId);
  }
  function r(l) {
    const u = t.get(l);
    if (!u) {
      n !== null && si({ chatId: n, messageId: l });
      return;
    }
    si({
      chatId: u.chatId,
      messageId: u.messageId,
      swipeId: u.swipeId
    }), a(u);
  }
  function o() {
    for (const l of [...t.keys()])
      r(l);
    si({}), n = null;
  }
  function s(l, u, p, y, $, w, C) {
    const z = $c({
      className: "ink-card-host",
      env: { doc: l, win: l.defaultView ?? void 0 }
    });
    z.host.setAttribute("data-inkframe-ignore", "true"), z.host.setAttribute("data-inkframe-card-id", $.id);
    const T = /* @__PURE__ */ dt({
      annotation: ro($),
      isOrphaned: w,
      driftInfo: C,
      chatId: u,
      messageId: p,
      swipeId: y
    }), H = Xd(/* @__PURE__ */ Be({
      name: "InkframeFloorCardWrapper",
      setup() {
        return () => {
          const j = yt({
            chatId: T.chatId,
            messageId: T.messageId,
            swipeId: T.swipeId,
            annotationId: T.annotation.id
          });
          return Hd(Ev, {
            annotation: T.annotation,
            runtime: Je.get(j),
            isOrphaned: T.isOrphaned,
            driftInfo: T.driftInfo,
            profiles: V.profiles,
            stylePresets: V.stylePresets,
            globalCharacters: V.globalCharacters,
            chatCharacters: Ne.characters,
            onGenerate: (O) => {
              e.onGenerateImage(
                T.messageId,
                T.swipeId,
                T.annotation.id,
                O
              );
            },
            onRerunPrompt: (O) => {
              e.onRerunPrompt(
                T.messageId,
                T.swipeId,
                T.annotation.id,
                O
              );
            },
            onSyncAndRerun: () => {
              var q;
              const O = t.get(T.messageId), L = O ? Ja(
                O.mesEl.querySelector(".mes_text") ?? O.mesEl
              ).text : void 0;
              (q = e.onSyncAndRerunPrompt) == null || q.call(
                e,
                T.messageId,
                T.swipeId,
                T.annotation.id,
                L !== void 0 ? { domText: L } : void 0
              );
            },
            onDismissDrift: () => {
              var q;
              const O = t.get(T.messageId), L = O ? Ja(
                O.mesEl.querySelector(".mes_text") ?? O.mesEl
              ).text : void 0;
              (q = e.onDismissDrift) == null || q.call(
                e,
                T.messageId,
                T.swipeId,
                T.annotation.id,
                L !== void 0 ? { domText: L } : void 0
              );
            },
            onCancel: () => {
              e.onCancelTask(
                T.messageId,
                T.swipeId,
                T.annotation.id
              );
            },
            onUpdateDraft: (O) => {
              e.onUpdateDraft(
                T.messageId,
                T.swipeId,
                T.annotation.id,
                O
              );
            },
            onDelete: () => {
              si({
                chatId: T.chatId,
                messageId: T.messageId,
                swipeId: T.swipeId,
                annotationId: T.annotation.id
              }), e.onDeleteAnnotation(
                T.messageId,
                T.swipeId,
                T.annotation.id
              );
            },
            onSelectCandidate: (O) => {
              e.onSelectCandidate(
                T.messageId,
                T.swipeId,
                T.annotation.id,
                O
              );
            },
            onOpenLightbox: (O) => {
              var Y;
              const L = {
                chatId: T.chatId,
                messageId: T.messageId,
                swipeId: T.swipeId,
                annotationId: T.annotation.id
              }, q = ue.open, J = ue.annotation;
              e.onOpenLightbox(T.annotation, O, L), ue.open && ue.target === null && (!q || ue.annotation !== J) && ((Y = ue.annotation) == null ? void 0 : Y.id) === L.annotationId && (ue.target = L);
            }
          });
        };
      }
    }));
    return H.mount(z.mountTarget), {
      annotationId: $.id,
      hostHandle: z,
      app: H,
      state: T,
      flashTimer: null
    };
  }
  function c(l, u, p, y) {
    const $ = l.ownerDocument ?? document;
    gs($), Og(l, p, {
      onAnnotate: (v, E) => e.onEnterAnnotation(v, E),
      onAutoSelect: (v) => {
        e.onAutoSelectMessage(v);
      }
    }), n !== null && n !== u && o(), n = u;
    const w = dn(y), C = cn(y, w), z = l.querySelector(".mes_text") ?? l, T = t.get(p);
    if (T && (T.chatId !== u || T.swipeId !== w ? r(p) : T.mesEl !== l && a(T)), !C || C.annotations.length === 0) {
      r(p), si({ chatId: u, messageId: p, swipeId: w }), Tl(z), Al(z, /* @__PURE__ */ new Set());
      return;
    }
    let U = t.get(p);
    U || (U = {
      chatId: u,
      messageId: p,
      swipeId: w,
      mesEl: l,
      cards: /* @__PURE__ */ new Map()
    }, t.set(p, U));
    const H = new Set(C.annotations.map((v) => v.id));
    for (const [v, E] of [...U.cards.entries()])
      H.has(v) || (i(E), U.cards.delete(v), si({
        chatId: U.chatId,
        messageId: U.messageId,
        swipeId: U.swipeId,
        annotationId: v
      }));
    ue.open && ue.target && ue.target.chatId === u && ue.target.messageId === p && ue.target.swipeId === w && !H.has(ue.target.annotationId) && si(ue.target);
    const j = Dv(z), O = Ja(z).text, L = y.mes ?? "", q = xi(V.globalCharacters, Ne.characters), J = /* @__PURE__ */ new Map(), Y = [], K = [];
    for (const v of C.annotations) {
      let E = Vi(O, v.anchor, { characters: q });
      if (E.status === "orphaned" && L !== O && (E = Vi(L, v.anchor, { characters: q })), E.status === "orphaned")
        K.push(v);
      else {
        const se = E.semanticStatus === "drifted" && !E.driftDismissed ? {
          matchedText: E.matchedText,
          retentionScore: E.retentionScore,
          driftedUnits: E.driftedUnits.map((pe) => ({
            ...pe,
            ...pe.aliases ? { aliases: [...pe.aliases] } : {}
          }))
        } : null;
        if (j.length > 0) {
          const pe = Math.max(0, Math.min(E.paragraphIndex, j.length - 1));
          let B = J.get(pe);
          B || (B = [], J.set(pe, B)), B.push({ annotation: v, start: E.start, driftInfo: se });
        } else
          Y.push({ annotation: v, start: E.start, driftInfo: se });
      }
    }
    const G = (v, E) => v.start - E.start || v.annotation.createdAt - E.annotation.createdAt;
    for (const v of J.values())
      v.sort(G);
    Y.sort(G);
    const Q = (v, E, se) => {
      const pe = {
        chatId: u,
        messageId: p,
        swipeId: w,
        annotationId: v.id
      };
      Lv(pe, ro(v));
      const B = U.cards.get(v.id);
      if (B)
        return B.state.annotation = ro(v), B.state.isOrphaned = E, B.state.driftInfo = se, B;
      const D = s(
        $,
        u,
        p,
        w,
        v,
        E,
        se
      );
      return U.cards.set(v.id, D), D;
    };
    for (let v = 0; v < j.length; v += 1) {
      const E = J.get(v);
      if (!E || E.length === 0) continue;
      let se = j[v];
      for (const pe of E) {
        const B = Q(pe.annotation, !1, pe.driftInfo);
        El(z, se, B.hostHandle.host), se = B.hostHandle.host;
      }
    }
    let S = Jc(z);
    if (K.length > 0 ? S ? z.lastElementChild !== S && z.appendChild(S) : (S = $.createElement("div"), S.className = "ink-orphaned-zone", S.setAttribute("data-inkframe-ignore", "true"), z.appendChild(S)) : S && (S.remove(), S = null), Y.length > 0) {
      let v = S;
      for (let E = Y.length - 1; E >= 0; E -= 1) {
        const se = Y[E], pe = Q(se.annotation, !1, se.driftInfo);
        Uv(z, v, pe.hostHandle.host), v = pe.hostHandle.host;
      }
    }
    if (S && K.length > 0) {
      let v = null;
      for (const E of K) {
        const se = Q(E, !0, null);
        v === null ? (se.hostHandle.host.parentNode !== S || S.firstChild !== se.hostHandle.host) && S.insertBefore(se.hostHandle.host, S.firstChild) : El(S, v, se.hostHandle.host), v = se.hostHandle.host;
      }
    }
    const k = new Set(
      Array.from(U.cards.values(), (v) => v.hostHandle.host)
    );
    Al(z, k);
  }
  function f(l) {
    for (const u of t.values()) {
      const p = u.cards.get(l);
      if (!p) continue;
      const y = p.hostHandle.host;
      typeof y.scrollIntoView == "function" && y.scrollIntoView({ behavior: "smooth", block: "center" });
      const $ = p.hostHandle.shadowRoot.querySelector(".ink-card");
      return $ && ($.classList.remove("ink-card--flash"), $.classList.add("ink-card--flash"), p.flashTimer !== null && clearTimeout(p.flashTimer), p.flashTimer = setTimeout(() => {
        $.classList.remove("ink-card--flash"), p.flashTimer = null;
      }, 1200)), !0;
    }
    return !1;
  }
  return {
    hydrateMessage: c,
    scrollToAnnotation: f,
    disposeMessage: r,
    disposeAll: o
  };
}
function Wc(e = "manual") {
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
function Kc(e) {
  const t = [], n = e.replace(/<think\b[^>]*>([\s\S]*?)<\/think\s*>/gi, (i, a) => (t.push(a), ""));
  if (/<\/?think\b/i.test(n)) throw new Error("思考块未闭合，无法解析提示词");
  return { text: n.trim(), thinkContent: t.join(`

`) };
}
const No = (e) => typeof e == "object" && e !== null && !Array.isArray(e);
function Oo(e, t) {
  if (Object.keys(e).some((n) => !t.includes(n))) throw new Error("提示词 JSON 含未约定字段");
}
function oo(e, t) {
  if (e !== void 0 && typeof e != "string") throw new Error(`${t} 必须为字符串`);
  return e;
}
function jv(e) {
  if (e === void 0) return;
  if (!Array.isArray(e)) throw new Error("semanticUnits 必须为数组");
  const t = ["subject", "action", "object", "state", "setting"];
  return e.map((n) => {
    if (!No(n)) throw new Error("semanticUnits 单元必须为对象");
    if (Oo(n, ["role", "text", "weight", "aliases", "negated"]), !t.includes(n.role)) throw new Error("semanticUnits role 无效");
    if (typeof n.text != "string" || !n.text.trim()) throw new Error("semanticUnits text 不能为空");
    if (typeof n.weight != "number" || !Number.isFinite(n.weight)) throw new Error("semanticUnits weight 必须为有限数值");
    if (n.aliases !== void 0 && (!Array.isArray(n.aliases) || n.aliases.some((a) => typeof a != "string"))) throw new Error("semanticUnits aliases 必须为字符串数组");
    if (n.negated !== void 0 && typeof n.negated != "boolean") throw new Error("semanticUnits negated 必须为布尔值");
    const i = { role: n.role, text: n.text.trim(), weight: Math.max(0.1, Math.min(1, n.weight)) };
    return n.aliases !== void 0 && (i.aliases = [...new Set(n.aliases.map((a) => a.trim()).filter((a) => a && a !== i.text))]), n.negated !== void 0 && (i.negated = n.negated), i;
  });
}
function Hv(e, t = { mode: "manual", selectionCount: 1 }) {
  const n = typeof t == "number" ? { mode: "manual", selectionCount: t } : t, i = Kc(e), a = i.text.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, "$1").trim();
  let r;
  try {
    r = JSON.parse(a);
  } catch {
    throw new Error("提示词响应不是有效 JSON 数组");
  }
  if (!Array.isArray(r)) throw new Error("提示词响应必须是 JSON 数组");
  const o = n.selectionCount ?? 1;
  if (n.mode === "manual" && r.length !== o) throw new Error("返回数量与选句数量不一致");
  if (n.mode === "auto" && r.length > (n.maxSelections ?? 2)) throw new Error("自动选句超过数量上限");
  const s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), f = r.map((l) => {
    if (!No(l)) throw new Error("提示词条目必须为对象");
    if (Oo(l, [n.mode === "manual" ? "index" : "quote", "basePrompt", "nlPrompt", "characters", "semanticUnits"]), typeof l.basePrompt != "string" || !l.basePrompt.trim()) throw new Error("basePrompt 不能为空");
    if (!Array.isArray(l.characters)) throw new Error("characters 必须为数组");
    const u = { basePrompt: l.basePrompt.trim(), nlPrompt: oo(l.nlPrompt, "nlPrompt"), characters: l.characters.map((p) => {
      if (!No(p)) throw new Error("角色槽必须为对象");
      if (Oo(p, ["characterRef", "dynamicOverride", "negative"]), typeof p.characterRef != "string" || !/^@\S/.test(p.characterRef.trim())) throw new Error("角色必须使用 @角色名 引用");
      return { name: p.characterRef.trim().slice(1), dynamicOverride: oo(p.dynamicOverride, "dynamicOverride"), negative: oo(p.negative, "negative") };
    }) };
    if (l.semanticUnits !== void 0 && (u.semanticUnits = jv(l.semanticUnits)), n.mode === "manual") {
      if (!Number.isInteger(l.index) || l.index < 1 || l.index > o || s.has(l.index)) throw new Error("选句编号缺失、重复或越界");
      u.index = l.index, s.add(u.index);
    } else {
      if (typeof l.quote != "string" || !l.quote.trim() || c.has(l.quote) || n.sourceText !== void 0 && !n.sourceText.includes(l.quote)) throw new Error("自动选句 quote 必须为本楼不重复的原文摘录");
      u.quote = l.quote, c.add(u.quote);
    }
    return u;
  });
  return n.mode === "manual" && f.sort((l, u) => l.index - u.index), { items: f, thinkContent: i.thinkContent, cleanedText: a };
}
function Bv(e) {
  var o;
  const t = e.mode ?? "manual", n = Math.max(0, Math.min(5, Math.floor(e.contextPreviousMessages ?? 1))), i = n ? (e.previousMessages ?? []).slice(-n).map((s, c) => `[前文 ${c + 1}] ${typeof s == "string" ? s : `${s.name ?? ""}: ${s.mes}`}`).join(`
`) : "", a = (e.characters ?? []).map((s) => {
    var c, f, l, u;
    return { name: s.name, aliases: s.aliases, briefNote: s.briefNote ?? "", hasDefaultDynamic: !!((f = (c = s.defaultDynamic) == null ? void 0 : c.tags) != null && f.trim() || (u = (l = s.defaultDynamic) == null ? void 0 : l.natural) != null && u.trim()) };
  }), r = t === "auto" ? `从本楼正文选择 0..${Math.max(1, Math.min(5, e.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。` : (e.selections ?? []).map((s, c) => `[${c + 1}] ${s}`).join(`
`);
  if (t === "manual" && !((o = e.selections) != null && o.length)) throw new Error("手动模式至少需要一条选句");
  return [
    { role: "system", content: [e.preset.systemRules, e.preset.extraRules, e.preset.contextTemplate, Wc(t)].map((s) => s.trim()).filter(Boolean).join(`

`) },
    { role: "user", content: [i && `前文（仅供理解，不可选句）：
${i}`, `角色名录：
${JSON.stringify(a)}`, `本楼正文：
${e.text}`, `选句任务：
${r}`].filter(Boolean).join(`

`) }
  ];
}
function qc() {
  const e = new Uint32Array(2);
  let t;
  do
    crypto.getRandomValues(e), t = (e[0] & 2097151) * 4294967296 + e[1];
  while (t >= Number.MAX_SAFE_INTEGER);
  return t;
}
function Ft(e) {
  throw new Ye({ code: "WORKFLOW_ERROR", userMessage: e });
}
const ut = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Gc(e, t, n, i) {
  (!Number.isSafeInteger(i) || i < 0 || i >= Number.MAX_SAFE_INTEGER) && Ft("seed 必须是有效的非负安全整数"), [n.width, n.height].every((l) => Number.isInteger(l) && l > 0) || Ft("画幅宽高必须为正整数");
  let a = !1, r = !1, o = "";
  for (let l = 0; l < e.length; l++) {
    const u = e[l];
    if (!a && u === "%") {
      const p = /^(%width%|%height%|%seed%)/.exec(e.slice(l));
      if (p) {
        o += JSON.stringify(p[0]), l += p[0].length - 1;
        continue;
      }
    }
    o += u, u === '"' && !r && (a = !a), r = u === "\\" && !r;
  }
  let s;
  try {
    s = JSON.parse(o);
  } catch {
    Ft("工作流不是有效 JSON，请导出 ComfyUI API 格式");
  }
  (!ut(s) || !Object.keys(s).length || Object.values(s).some((l) => !ut(l) || typeof l.class_type != "string" || !ut(l.inputs))) && Ft("工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）"), !e.includes("%prompt%") && !e.includes("%nl%") && Ft("工作流至少需要 %prompt% 或 %nl% 占位符");
  const c = {
    "%prompt%": e.includes("%nl%") ? t.positive : rr(t.positive, t.nl),
    "%nl%": t.nl ?? "",
    "%negative_prompt%": t.negative,
    "%width%": n.width,
    "%height%": n.height,
    "%seed%": i
  }, f = (l) => typeof l == "string" ? Object.hasOwn(c, l) ? c[l] : l.replace(/%[a-z_]+%/gi, (u) => (Object.hasOwn(c, u) || Ft(`未知工作流占位符：${u}`), String(c[u]))) : Array.isArray(l) ? l.map(f) : ut(l) ? Object.fromEntries(Object.entries(l).map(([u, p]) => [u, f(p)])) : l;
  return f(s);
}
function Zi(e, t) {
  return e.endpoint.replace(/\/+$/, "") + t;
}
function Fv(e, t = 500) {
  return new Promise((n, i) => {
    e.throwIfAborted();
    const a = () => {
      clearTimeout(r), i(e.reason);
    }, r = setTimeout(() => {
      e.removeEventListener("abort", a), n();
    }, t);
    e.addEventListener("abort", a, { once: !0 });
  });
}
async function Yc(e) {
  var $, w;
  if (e.connection.type !== "comfyui" || !e.profile.comfyParams) throw new Ye({ code: "CONFIG_ERROR", userMessage: "缺少 ComfyUI 连接或工作流" });
  const t = e.connection, n = Gc(e.profile.comfyParams.workflowJson, e.prompt, e.dimensions, e.seed), i = Ir(e.signal, t.timeoutMs), a = { ...($ = e.getStHeaders) == null ? void 0 : $.call(e), "Content-Type": "application/json" }, r = { "Content-Type": "application/json" };
  t.authHeaderName && e.secret && (r[t.authHeaderName] = e.secret);
  const o = t.channel === "st_proxy" ? "/api/sd/comfy/generate" : Zi(t, "/prompt"), s = crypto.randomUUID(), c = t.channel === "st_proxy" ? { url: t.endpoint, prompt: JSON.stringify({ prompt: n }) } : { prompt: n, client_id: s };
  let f, l = !1, u;
  const p = async () => {
    let C;
    try {
      C = await (await ln(Zi(t, "/queue"), { headers: r })).json();
    } catch {
    }
    const z = (j) => {
      if (!Array.isArray(j)) return;
      const O = j.find((L) => Array.isArray(L) && typeof L[1] == "string" && (f ? L[1] === f : ut(L[3]) && L[3].client_id === s));
      return Array.isArray(O) ? O[1] : void 0;
    }, T = ut(C) ? z(C.queue_running) : void 0, U = ut(C) ? z(C.queue_pending) : void 0, H = T ?? U ?? f;
    H && await ln(Zi(t, T ? "/interrupt" : "/queue"), {
      method: "POST",
      headers: r,
      body: JSON.stringify(T ? { prompt_id: H } : { delete: [H] })
    });
  }, y = () => {
    t.channel !== "direct" || !l || (u = p().catch((C) => console.warn("Inkframe ComfyUI 取消请求失败", C instanceof Ye ? C.code : "NETWORK")));
  };
  i.signal.addEventListener("abort", y, { once: !0 });
  try {
    (w = e.onPayloadReady) == null || w.call(e, c, o), l = !0;
    const C = await ln(o, { method: "POST", headers: t.channel === "st_proxy" ? a : r, body: JSON.stringify(c), signal: i.signal });
    let z;
    if (t.channel === "st_proxy") {
      const T = await C.json();
      z = await Jn(ut(T) && typeof T.data == "string" ? T.data : T, { signal: i.signal });
    } else {
      const T = await C.json();
      for ((!ut(T) || typeof T.prompt_id != "string") && Ft(`ComfyUI 未返回 prompt_id：${JSON.stringify(T)}`), f = T.prompt_id; ; ) {
        i.signal.throwIfAborted();
        const H = await (await ln(Zi(t, `/history/${encodeURIComponent(f)}`), { headers: r, signal: i.signal })).json();
        ut(H) || Ft("ComfyUI history 格式无效");
        const j = H[f];
        if (ut(j)) {
          ut(j.status) && j.status.status_str === "error" && Ft(`ComfyUI 执行失败：${JSON.stringify(j.status)}`), ut(j.outputs) || Ft("ComfyUI 输出缺失");
          const L = Object.values(j.outputs).flatMap((Y) => ut(Y) && Array.isArray(Y.images) ? Y.images : [])[0];
          (!ut(L) || typeof L.filename != "string") && Ft("ComfyUI 未返回有效图片文件");
          const q = new URLSearchParams({ filename: L.filename, subfolder: typeof L.subfolder == "string" ? L.subfolder : "", type: typeof L.type == "string" ? L.type : "output" }), J = await ln(Zi(t, `/view?${q}`), { headers: r, signal: i.signal });
          z = await Jn(await J.arrayBuffer(), { signal: i.signal });
          break;
        }
        await Fv(i.signal);
      }
    }
    return i.signal.throwIfAborted(), { ...z, responseFormat: z.format, seed: e.seed, ...e.dimensions, payloadSent: c, endpoint: o };
  } catch (C) {
    throw $r(C, i);
  } finally {
    i.signal.removeEventListener("abort", y), i.dispose(), await u;
  }
}
const Jv = () => new Ye({ code: "CANCELLED", userMessage: "任务已取消" });
class Ml {
  constructor(t, n = 1) {
    kn(this, "concurrency");
    kn(this, "pending", []);
    kn(this, "active", 0);
    this.concurrency = t === "nai" ? 1 : Math.max(1, Math.floor(n) || 1);
  }
  enqueue(t, n = {}) {
    var f, l;
    const i = new AbortController();
    let a, r;
    const o = new Promise((u, p) => {
      a = u, r = p;
    }), s = {
      controller: i,
      runToken: crypto.randomUUID(),
      position: 0,
      notify: n.onPosition,
      reject: r,
      running: !1,
      cancelled: !1,
      finished: !1,
      cleanup: () => {
        var u;
        return (u = n.signal) == null ? void 0 : u.removeEventListener("abort", c);
      },
      execute: async () => {
        try {
          i.signal.throwIfAborted();
          const u = await t(i.signal, s.runToken);
          s.cancelled || a(u);
        } catch (u) {
          s.cancelled || r(u);
        } finally {
          s.finished = !0, s.cleanup();
        }
      }
    }, c = () => {
      var u;
      s.cancelled || s.finished || (s.cancelled = !0, i.abort(), s.reject(Jv()), s.cleanup(), s.running || (this.pending = this.pending.filter((p) => p !== s)), s.position = -1, (u = s.notify) == null || u.call(s, -1), this.updatePositions());
    };
    return (f = n.signal) == null || f.addEventListener("abort", c, { once: !0 }), (l = n.signal) != null && l.aborted ? c() : (this.pending.push(s), this.updatePositions(), this.drain()), { promise: o, cancel: c, runToken: s.runToken, get queuePosition() {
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
const Xc = { nai: new Ml("nai"), comfyui: new Ml("comfyui") }, tt = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function qe(e) {
  throw new Ye({ code: "INVALID_RESPONSE", userMessage: "提示词 API 响应无效，请查看错误原文", rawDetail: e });
}
function Zc(e) {
  const t = e.connection;
  if (t.mode === "st_main") {
    const i = e.mainConfig ?? Kp();
    return {
      chat_completion_source: i.source,
      model: i.model,
      reverse_proxy: i.reverseProxy ?? "",
      proxy_password: i.proxyPassword ?? "",
      ...i.source === "custom" ? { custom_url: i.customUrl ?? "", custom_include_headers: i.customIncludeHeaders ?? "", custom_include_body: i.customIncludeBody ?? "", custom_exclude_body: i.customExcludeBody ?? "" } : {}
    };
  }
  if (!t.baseUrl.trim()) throw new Ye({ code: "CONFIG_ERROR", userMessage: "请先填写提示词 API 地址" });
  const n = new URL(t.baseUrl);
  if (!["http:", "https:"].includes(n.protocol)) throw new Ye({ code: "CONFIG_ERROR", userMessage: "提示词 API 地址必须是 HTTP(S) URL" });
  return { chat_completion_source: "openai", model: t.model, reverse_proxy: t.baseUrl.replace(/\/+$/, ""), proxy_password: e.secret ?? "" };
}
function Rn(e, t) {
  return e == null ? "" : (typeof e != "string" && qe(t), e);
}
function Qc(e, t) {
  (!tt(e) || e.error != null || e.type === "error") && qe(t);
  const n = { text: "", reasoning: "", finished: !1 }, i = (a, r = !1) => {
    Array.isArray(a) || qe(t);
    for (const o of a)
      if (tt(o) || qe(t), r) {
        const s = Rn(o.text, t);
        o.thought ? n.reasoning += s : n.text += s;
      } else o.type === "thinking" ? n.reasoning += Rn(o.thinking, t) : o.type === "text" && (n.text += Rn(o.text, t));
  };
  if (Array.isArray(e.content))
    i(e.content);
  else if (tt(e.responseContent) && Array.isArray(e.responseContent.parts))
    i(e.responseContent.parts, !0);
  else if (Array.isArray(e.candidates) && e.candidates.length) {
    const a = e.candidates[0];
    tt(a) || qe(t), a.content !== void 0 && (tt(a.content) || qe(t), i(a.content.parts, !0)), n.finished = typeof a.finishReason == "string" && !!a.finishReason;
  } else if (Array.isArray(e.choices) && e.choices.length) {
    const a = e.choices[0];
    tt(a) || qe(t);
    const r = tt(a.delta) ? a.delta : tt(a.message) ? a.message : void 0;
    n.text = Rn((r == null ? void 0 : r.content) ?? a.text, t), n.reasoning = Rn((r == null ? void 0 : r.reasoning_content) ?? (r == null ? void 0 : r.reasoning), t), n.finished = a.finish_reason !== void 0 && a.finish_reason !== null;
  } else e.type === "content_block_delta" ? (tt(e.delta) || qe(t), n.text = Rn(e.delta.text, t), n.reasoning = Rn(e.delta.thinking, t), n.finished = e.delta.stop_reason != null) : e.type === "message_stop" || e.type === "message-end" || e.type === "stream-end" ? n.finished = !0 : e.type === "message_delta" ? (tt(e.delta) || qe(t), n.finished = e.delta.stop_reason != null) : tt(e.delta) && tt(e.delta.message) && tt(e.delta.message.content) ? (n.text = Rn(e.delta.message.content.text, t), n.finished = e.delta.finish_reason != null) : tt(e.message) && Array.isArray(e.message.content) ? i(e.message.content) : !["message_start", "content_block_start", "content_block_stop", "ping", "message-start", "content-start", "content-end"].includes(String(e.type)) && !e.usage && qe(t);
  return n;
}
function Wv(e, t) {
  const { text: n, reasoning: i } = Qc(e, t);
  return n.trim() || qe(t), i ? `<think>${i}</think>
${n}` : n;
}
async function Kv(e, t) {
  e.body || qe("流式响应缺少 body");
  const n = e.body.getReader(), i = new TextDecoder();
  let a = "", r = "", o = "", s = "", c = !1, f = !1;
  const l = (p) => {
    const y = p.split(/\r?\n/).filter((C) => C.startsWith("data:")).map((C) => C.slice(5).replace(/^ /, "")).join(`
`);
    if (!y) return;
    if (y.trim() === "[DONE]") {
      c = !0;
      return;
    }
    let $;
    try {
      $ = JSON.parse(y);
    } catch {
      qe(y);
    }
    const w = Qc($, y);
    o += w.text, s += w.reasoning, f || (f = w.finished);
  }, u = () => {
    n.cancel().catch((p) => console.warn("Inkframe LLM 流取消失败", String(p)));
  };
  t == null || t.addEventListener("abort", u, { once: !0 });
  try {
    for (t == null || t.throwIfAborted(); !c; ) {
      const p = await n.read();
      t == null || t.throwIfAborted();
      const y = i.decode(p.value, { stream: !p.done });
      r += y, a += y;
      let $;
      for (; ($ = /\r?\n\r?\n/.exec(a)) && (l(a.slice(0, $.index)), a = a.slice($.index + $[0].length), !c); )
        ;
      if (p.done) {
        a.trim() && l(a);
        break;
      }
    }
    return !c && !f && qe(`流式响应意外中断：${r}`), o.trim() || qe(r || "提示词 API 返回空内容"), c && await n.cancel(), { text: s ? `<think>${s}</think>
${o}` : o, rawResponse: r };
  } finally {
    t == null || t.removeEventListener("abort", u), n.releaseLock();
  }
}
async function qv(e) {
  var o, s, c;
  const t = "/api/backends/chat-completions/generate", n = e.connection, i = Zc(e);
  if (!i.model) throw new Ye({ code: "CONFIG_ERROR", userMessage: "请先选择提示词模型" });
  if (!e.messages.length) throw new Ye({ code: "CONFIG_ERROR", userMessage: "提示词请求不能为空" });
  const a = { ...i, messages: e.messages, stream: n.stream, temperature: n.temperature, max_tokens: n.maxTokens }, r = Ir(e.signal, n.timeoutMs || 12e4);
  try {
    (o = e.onPayloadReady) == null || o.call(e, a, t);
    const f = await ln(t, { method: "POST", headers: { ...e.headers ?? rs(), "Content-Type": "application/json" }, body: JSON.stringify(a), signal: r.signal });
    let l;
    if ((s = f.headers.get("content-type")) != null && s.includes("text/event-stream") || n.stream && !((c = f.headers.get("content-type")) != null && c.includes("application/json")))
      l = await Kv(f, r.signal);
    else {
      const u = await f.text();
      let p;
      try {
        p = JSON.parse(u);
      } catch {
        qe(u);
      }
      l = { text: Wv(p, u), rawResponse: u };
    }
    return r.signal.throwIfAborted(), { ...l, payloadSent: a, httpStatus: f.status };
  } catch (f) {
    throw $r(f, r);
  } finally {
    r.dispose();
  }
}
async function eu(e) {
  const t = Ir(e.signal, e.connection.timeoutMs || 12e4);
  try {
    const i = await (await ln("/api/backends/chat-completions/status", { method: "POST", headers: { ...e.headers ?? rs(), "Content-Type": "application/json" }, body: JSON.stringify(Zc(e)), signal: t.signal })).text();
    let a;
    try {
      a = JSON.parse(i);
    } catch {
      qe(i);
    }
    tt(a) && a.error && qe(i);
    const r = Array.isArray(a) ? a : tt(a) ? a.data ?? a.models : void 0;
    Array.isArray(r) || qe(i);
    const o = r.map((s) => typeof s == "string" ? s : tt(s) && typeof s.id == "string" ? s.id : void 0);
    return o.some((s) => s === void 0) && qe(i), t.signal.throwIfAborted(), [...new Set(o)];
  } catch (n) {
    throw $r(n, t);
  } finally {
    t.dispose();
  }
}
async function Gv(e) {
  return { ok: !0, models: await eu(e) };
}
const pt = /* @__PURE__ */ dt([]);
function vs(e) {
  const t = fs({ ...e, id: e.id ?? crypto.randomUUID(), timestamp: e.timestamp ?? Date.now() });
  return pt.push(t), pt.length > 80 && pt.splice(0, pt.length - 80), t.id;
}
function Pt(e, t) {
  const n = pt.find((i) => i.id === e);
  n && Object.assign(n, fs(t));
}
function Yv() {
  pt.splice(0);
}
function Xv(e) {
  const t = e === void 0 ? pt : pt.find((n) => n.id === e);
  if (t === void 0) throw new Error("调试日志不存在");
  return JSON.stringify(fs(t), null, 2);
}
const zo = /* @__PURE__ */ new Set();
function Zv(e) {
  return zo.add(e), () => {
    zo.delete(e);
  };
}
function Gt(e) {
  for (const t of zo) t(e);
}
function mn(e, t = {}) {
  var o;
  const n = Dt(), i = (o = n.chat) == null ? void 0 : o[e];
  if (!i) return;
  const a = kt(n), r = dn(i);
  if (!(t.chatId !== void 0 && t.chatId !== a || t.swipeId !== void 0 && t.swipeId !== r))
    return { context: n, message: i, messageId: e, chatId: a, swipeId: r, text: i.mes };
}
function ti(e) {
  var n;
  const t = rt();
  return !!t && kt(t) === e.chatId && ((n = t.chat) == null ? void 0 : n[e.messageId]) === e.message && dn(e.message) === e.swipeId && e.message.mes === e.text;
}
function yi(e, t) {
  return { chatId: e.chatId, messageId: e.messageId, swipeId: e.swipeId, annotationId: t };
}
function Rt(e, t) {
  var n;
  return (n = cn(e.message, e.swipeId)) == null ? void 0 : n.annotations.find((i) => i.id === t);
}
const Nl = () => ({ characters: xi(V.globalCharacters, Ne.characters) });
function zr(e, t, n) {
  if (n !== void 0) {
    const i = Vi(n, t, Nl());
    if (i.status !== "orphaned" || n === e.text) return { range: i, sourceText: n };
  }
  return { range: Vi(e.text, t, Nl()), sourceText: e.text };
}
function qn(e, t, n) {
  return ti(e) && ji(t, n) ? Rt(e, t.annotationId) : void 0;
}
let Ol = Promise.resolve();
function gn(e, t, n) {
  t(), Gt(e.messageId);
  const i = Ol.then(async () => {
    try {
      await Cm(e.context);
    } catch (a) {
      throw n == null || n(), Gt(e.messageId), a;
    }
  });
  return Ol = i.then(() => {
  }, () => {
  }), i;
}
function Oa(e = V.activeProfileId) {
  const t = V.profiles.find((n) => n.id === e);
  if (!t) throw new Error("请先选择有效的模型方案");
  return t;
}
function tu(e, t, n, i, a) {
  var o, s;
  const r = {
    profileId: e.id,
    profileName: e.name,
    stylePresetId: t.id,
    stylePresetName: t.name,
    backendType: e.backendType,
    modelOrWorkflow: e.backendType === "nai" ? ((o = e.naiParams) == null ? void 0 : o.model) ?? "" : ((s = e.comfyParams) == null ? void 0 : s.workflowJson) ?? "",
    promptMode: e.promptMode,
    sizePreset: n.sizePreset,
    width: i.width,
    height: i.height,
    seed: i.seed,
    durationMs: a
  };
  if (e.backendType === "nai" && e.naiParams) {
    const { model: c, steps: f, scale: l, cfgRescale: u, sampler: p, noiseSchedule: y, useCharCaptions: $, varietyBoost: w } = e.naiParams, C = c === "nai-diffusion-5-full-medium";
    r.naiParams = {
      model: c,
      steps: C ? 14 : f,
      scale: l,
      cfgRescale: C ? 0 : u,
      sampler: C ? "k_euler_ancestral" : p,
      noiseSchedule: c.startsWith("nai-diffusion-5-") ? "karras" : y,
      useCharCaptions: $,
      varietyBoost: w
    };
  }
  return r;
}
function nu(e, t, n, i) {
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
function iu(e, t) {
  var i;
  const n = xi(V.globalCharacters, Ne.characters);
  Object.assign(e.draft, {
    basePrompt: t.basePrompt,
    nlPrompt: t.nlPrompt,
    characters: t.characters.map((a) => {
      var r;
      return { ...a, cardId: (r = ki(n, a.name)) == null ? void 0 : r.id };
    })
  }), (i = t.semanticUnits) != null && i.length && (e.anchor.semanticUnits = t.semanticUnits.map((a) => ({ ...a, ...a.aliases ? { aliases: [...a.aliases] } : {} })), delete e.anchor.semanticDismissedQuote);
}
const ca = () => Ne.autoGenerateOverride ?? V.autoGenerateAfterPrompt, so = () => Ne.autoSelectOverride ?? V.autoSelectOnAssistantMessage;
function Fi(e) {
  return {
    errorSummary: e instanceof Error ? e.message : String(e),
    ...e instanceof Ye && e.httpStatus !== void 0 ? { httpStatus: e.httpStatus } : {},
    errorRaw: e instanceof Ye ? e.rawDetail ?? e.message : String(e)
  };
}
async function au(e, t, n, i, a) {
  var u, p;
  const r = V.llmConnections.find((y) => y.id === V.activeLlmConnectionId);
  if (!r) throw new Error("请先配置提示词连接");
  const o = V.llmPresets.find((y) => y.id === t.llmPresetId);
  if (!o) throw new Error("提示词预设不存在");
  const s = Bv({
    preset: o,
    text: e.text,
    ...i,
    previousMessages: (u = e.context.chat) == null ? void 0 : u.slice(0, e.messageId),
    contextPreviousMessages: V.contextPreviousMessages,
    characters: xi(V.globalCharacters, Ne.characters)
  });
  let c = { url: r.baseUrl, model: r.model, stream: r.stream, messages: s };
  const f = Date.now(), l = vs({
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
    const y = await qv({
      connection: JSON.parse(JSON.stringify(r)),
      secret: xa(ci(r.id)),
      signal: n.signal,
      messages: s,
      onPayloadReady: (w, C) => {
        const z = w;
        c = { ...c, url: z.custom_url || z.reverse_proxy || C, model: z.model ?? r.model }, Pt(l, { llmDetail: c });
      }
    });
    c = { ...c, rawResponse: y.rawResponse }, Pt(l, { httpStatus: y.httpStatus, llmDetail: c }), c = { ...c, thinkContent: Kc(y.text).thinkContent }, Pt(l, { llmDetail: c });
    const $ = Hv(y.text, { ...i, selectionCount: (p = i.selections) == null ? void 0 : p.length, sourceText: e.text });
    return c = { ...c, parsedDraft: $.items }, Pt(l, {
      status: n.signal.aborted || !ti(e) ? "cancelled" : "success",
      durationMs: Date.now() - f,
      llmDetail: c
    }), $.items;
  } catch (y) {
    const { errorRaw: $, ...w } = Fi(y);
    throw Pt(l, {
      status: n.signal.aborted || !ti(e) ? "cancelled" : "error",
      durationMs: Date.now() - f,
      ...w,
      llmDetail: { ...c, errorRaw: $ }
    }), y;
  }
}
async function bs(e, t, n, i = {}) {
  const a = new AbortController(), r = [], o = () => {
    r.every((c) => !ji(c.target, c.runToken)) && a.abort(), Gt(e.messageId);
  };
  for (const c of t) {
    const f = yi(e, c.id), l = sr(f, "prompting", o, { reusePending: i.retrySave });
    l && r.push({ target: f, runToken: l.runToken, annotation: c, pendingDraft: i.retrySave ? l.pendingDraft : void 0 });
  }
  if (!r.length) return [];
  n || Gt(e.messageId);
  const s = [];
  try {
    if (await (n == null ? void 0 : n()), !ti(e) || a.signal.aborted) return [];
    const c = r.filter((y) => qn(e, y.target, y.runToken));
    if (!c.length) return [];
    let f;
    i.retrySave && c.every((y) => y.pendingDraft) ? f = c.map((y) => y.pendingDraft) : f = await au(
      e,
      Oa(c[0].annotation.draft.profileId),
      a,
      { mode: "manual", selections: c.map((y) => y.annotation.anchor.exact) },
      c.map((y) => y.annotation.id)
    );
    const l = c.filter((y) => qn(e, y.target, y.runToken));
    if (!l.length) return [];
    const u = /* @__PURE__ */ new Map();
    await gn(e, () => {
      var y;
      for (let $ = 0; $ < c.length; $++) {
        const w = c[$], C = qn(e, w.target, w.runToken);
        if (C) {
          const z = {
            draft: JSON.parse(JSON.stringify(C.draft)),
            writtenBasePrompt: "",
            writtenNlPrompt: void 0,
            writtenCharacters: [],
            semanticUnits: C.anchor.semanticUnits,
            semanticDismissedQuote: C.anchor.semanticDismissedQuote,
            writtenUnits: void 0
          };
          iu(C, f[$]), z.writtenBasePrompt = C.draft.basePrompt, z.writtenNlPrompt = C.draft.nlPrompt, z.writtenCharacters = C.draft.characters, (y = f[$].semanticUnits) != null && y.length && (z.writtenUnits = C.anchor.semanticUnits), u.set(C.id, z), Wt(w.target, w.runToken, { pendingDraft: f[$] });
        }
      }
    }, () => {
      for (let y = 0; y < c.length; y++) {
        const $ = c[y], w = Rt(e, $.target.annotationId), C = u.get($.target.annotationId);
        w && C && (w.draft.basePrompt === C.writtenBasePrompt && (w.draft.basePrompt = C.draft.basePrompt), w.draft.nlPrompt === C.writtenNlPrompt && (C.draft.nlPrompt === void 0 ? delete w.draft.nlPrompt : w.draft.nlPrompt = C.draft.nlPrompt), w.draft.characters === C.writtenCharacters && (w.draft.characters = C.draft.characters), C.writtenUnits && (w.anchor.semanticUnits === C.writtenUnits && (C.semanticUnits === void 0 ? delete w.anchor.semanticUnits : w.anchor.semanticUnits = C.semanticUnits), w.anchor.semanticDismissedQuote === void 0 && C.semanticDismissedQuote !== void 0 && (w.anchor.semanticDismissedQuote = C.semanticDismissedQuote)));
      }
    });
    const p = [];
    for (const y of l) {
      Wt(y.target, y.runToken, { pendingDraft: void 0 });
      const $ = qn(e, y.target, y.runToken);
      $ && (s.push($), ca() ? p.push(ys(
        e.messageId,
        e.swipeId,
        $.id,
        { trigger: "auto", expectedRunToken: y.runToken }
      )) : Lt(y.target, y.runToken));
    }
    await Promise.all(p);
  } catch (c) {
    for (const f of r) qn(e, f.target, f.runToken) && (a.signal.aborted ? Lt(f.target, f.runToken) : Wt(f.target, f.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Fi(c).errorSummary }));
  } finally {
    for (const c of r) (!ti(e) || !Rt(e, c.target.annotationId)) && Lt(c.target, c.runToken);
    Gt(e.messageId);
  }
  return s;
}
async function Qv(e, t, n = {}) {
  var l;
  const i = mn(e, n);
  if (!i) return [];
  if (n.expectedMessageText !== void 0 && i.message.mes !== n.expectedMessageText) throw new Error("消息正文已修改，请重新选择标注片段");
  if (!t.length) return [];
  const a = Oa(), r = (u) => zr(i, u, n.domText).range, o = ((l = cn(i.message, i.swipeId)) == null ? void 0 : l.annotations) ?? [], s = new Set(o.map((u) => u.id)), c = [];
  for (const u of o) {
    const p = r(u.anchor);
    p.status !== "orphaned" && c.push(p);
  }
  const f = t.filter((u) => {
    if (s.has(u.id)) return !1;
    const p = r(u.anchor);
    return p.status === "orphaned" || c.some((y) => p.start < y.end && y.start < p.end) ? !1 : (s.add(u.id), c.push(p), !0);
  }).map((u) => nu(u.id, u.anchor, "manual", a));
  return f.length ? bs(i, f, () => gn(i, () => {
    for (const u of f) fc(i.message, u, i.swipeId);
  })) : [];
}
async function eb(e, t, n, i = {}) {
  var s;
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  if (!a || !r) return;
  const o = (s = Je.get(yt(yi(a, n)))) == null ? void 0 : s.pendingAnchorSync;
  o ? await ru(e, t, n, o) : await bs(a, [r], void 0, i);
}
async function ru(e, t, n, i = {}) {
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  if (!a || !r) return;
  const o = yi(a, n), s = Je.get(yt(o));
  if (s && s.phase !== "error") return;
  const { range: c, sourceText: f } = zr(a, r.anchor, i.domText);
  if (c.status === "orphaned") throw new Error("原句已失锚，请重新选择正文");
  const l = r.anchor;
  let u;
  await bs(a, [r], async () => {
    const p = Je.get(yt(o)).runToken;
    Wt(o, p, { pendingAnchorSync: { ...i } }), await gn(a, () => {
      r.anchor = $a(f, c.start, c.end), u = r.anchor;
    }, () => {
      r.anchor === u && (r.anchor = l);
    }), Wt(o, p, { pendingAnchorSync: void 0 });
  });
}
async function tb(e, t, n, i = {}) {
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  if (!a || !r) return;
  const { range: o } = zr(a, r.anchor, i.domText);
  if (o.status === "orphaned") throw new Error("原句已失锚，请重新选择正文");
  const s = r.anchor, c = s.semanticDismissedQuote;
  await gn(a, () => {
    s.semanticDismissedQuote = o.matchedText;
  }, () => {
    s.semanticDismissedQuote === o.matchedText && (c === void 0 ? delete s.semanticDismissedQuote : s.semanticDismissedQuote = c);
  });
}
function Wa(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
  return `${e.length}:${(t >>> 0).toString(16)}`;
}
async function ou(e, t = {}) {
  var p, y, $;
  const n = mn(e, t), i = t.source ?? "manual";
  if (!n || !n.text.trim() || i === "auto" && !so()) return [];
  const a = Wa(n.text);
  if (i === "auto" && ((p = cn(n.message, n.swipeId)) == null ? void 0 : p.autoPlannedHash) === a) return [];
  const r = new AbortController(), o = yi(n, "$auto-select"), s = sr(o, "prompting", () => r.abort());
  if (!s) return [];
  const c = () => ti(n) && ji(o, s.runToken) && !r.signal.aborted && (i !== "auto" || so()), f = i === "auto" ? fn(so, (w) => {
    !w && ji(o, s.runToken) && Si(o);
  }, { flush: "sync" }) : void 0, l = [], u = [];
  Gt(e);
  try {
    const w = Oa(), C = await au(
      n,
      w,
      r,
      { mode: "auto", maxSelections: Math.max(1, Math.min(5, t.maxSelections ?? V.autoSelectMaxSentences)) },
      []
    );
    if (!c()) return [];
    const z = [];
    for (const U of ((y = cn(n.message, n.swipeId)) == null ? void 0 : y.annotations) ?? []) {
      const H = zr(n, U.anchor).range;
      H.status !== "orphaned" && z.push(H);
    }
    for (const U of C) {
      const H = U.quote;
      let j = n.text.indexOf(H);
      for (; j >= 0 && z.some((L) => j < L.end && j + H.length > L.start); ) j = n.text.indexOf(H, j + 1);
      if (j < 0) continue;
      const O = nu(crypto.randomUUID(), $a(n.text, j, j + H.length), i, w);
      iu(O, U), l.push(O), z.push({ start: j, end: j + H.length });
    }
    for (const U of l) {
      const H = yi(n, U.id), j = sr(H, "prompting");
      j && u.push({ target: H, runToken: j.runToken });
    }
    if (await gn(n, () => {
      for (const U of l) fc(n.message, U, n.swipeId);
      i === "auto" && (cn(n.message, n.swipeId, !0).autoPlannedHash = a);
    }), !c()) return [];
    Lt(o, s.runToken);
    const T = [];
    for (const U of u)
      qn(n, U.target, U.runToken) && (ca() ? T.push(ys(
        e,
        n.swipeId,
        U.target.annotationId,
        { trigger: "auto", expectedRunToken: U.runToken }
      )) : Lt(U.target, U.runToken));
    await Promise.all(T);
  } catch (w) {
    c() && Wt(o, s.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Fi(w).errorSummary });
    for (const C of u) qn(n, C.target, C.runToken) && Wt(C.target, C.runToken, { phase: "error", failedPhase: "prompting", errorMessage: Fi(w).errorSummary });
    return [];
  } finally {
    f == null || f(), Lt(o, s.runToken);
    for (const w of u)
      (!ti(n) || (($ = Je.get(yt(w.target))) == null ? void 0 : $.phase) !== "error") && Lt(w.target, w.runToken);
    Gt(e);
  }
  return l;
}
async function ys(e, t, n, i = {}) {
  var C, z, T, U;
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  if (!a || !r) return;
  const o = yi(a, n), s = new AbortController();
  if (i.trigger === "auto" && !ca()) {
    i.expectedRunToken && Lt(o, i.expectedRunToken);
    return;
  }
  if (i.expectedRunToken && ((C = Je.get(yt(o))) == null ? void 0 : C.phase) !== "prompting") return;
  const c = i.expectedRunToken ? ug(o, i.expectedRunToken, "queued", () => s.abort()) : sr(o, "queued", () => s.abort(), { reusePending: i.retrySave });
  if (!c) return;
  const f = () => !s.signal.aborted && !!qn(a, o, c.runToken) && (i.trigger !== "auto" || ca()), l = i.trigger === "auto" ? fn(ca, (H) => {
    !H && ji(o, c.runToken) && Si(o);
  }, { flush: "sync" }) : void 0, u = Date.now();
  let p, y, $ = "generating";
  const w = async (H) => {
    var q;
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    const j = Rt(a, n), O = j.selectedCandidateId;
    await gn(a, () => {
      Sm(j, H), $ = "saving", Wt(o, c.runToken, { pendingCandidate: H });
    }, () => {
      j.candidates = j.candidates.filter((J) => J.id !== H.id), j.selectedCandidateId === H.id && (j.selectedCandidateId = O);
    }), Wt(o, c.runToken, { pendingCandidate: void 0 });
    const L = H.paramsSnapshot;
    try {
      await Uc({
        ...H,
        source: "floor",
        ...o,
        quote: r.anchor.exact,
        profileName: (L == null ? void 0 : L.profileName) ?? ((q = V.profiles.find((J) => J.id === H.profileId)) == null ? void 0 : q.name) ?? H.profileId,
        stylePresetId: L == null ? void 0 : L.stylePresetId,
        stylePresetName: L == null ? void 0 : L.stylePresetName,
        durationMs: L == null ? void 0 : L.durationMs
      });
    } catch {
    }
  };
  Gt(e);
  try {
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    if (i.retrySave && c.pendingCandidate) {
      await w(c.pendingCandidate), Lt(o, c.runToken);
      return;
    }
    const H = JSON.parse(JSON.stringify(r.draft)), j = JSON.parse(JSON.stringify(Oa(H.profileId))), O = V.imageConnections.find((v) => v.id === j.connectionId && v.type === j.backendType);
    if (!O) throw new Error("生图连接不存在或后端类型不匹配");
    const L = V.stylePresets.find((v) => v.id === (H.stylePresetId ?? j.defaultStylePresetId));
    if (!L) throw new Error("画风预设不存在");
    const q = JSON.parse(JSON.stringify(L)), J = ds(H, j, q, V.globalCharacters, Ne.characters), Y = ls(H.sizePreset, H.customWidth, H.customHeight), K = j.backendType === "nai" ? ((z = j.naiParams) == null ? void 0 : z.seed) ?? dc() : qc(), G = j.backendType === "nai" ? ((T = j.naiParams) == null ? void 0 : T.model) ?? "" : ((U = j.comfyParams) == null ? void 0 : U.workflowJson) ?? "";
    if (y = {
      backendType: j.backendType,
      endpoint: O.endpoint,
      channel: O.type === "comfyui" ? O.channel : void 0,
      modelOrWorkflow: G,
      payload: null
    }, p = vs({
      kind: "image",
      status: "running",
      chatId: a.chatId,
      messageId: e,
      swipeId: t,
      annotationIds: [n],
      imageDetail: y
    }), !f()) throw new DOMException("任务已失效", "AbortError");
    const S = await Xc[j.backendType].enqueue((v) => {
      if (!f()) throw new DOMException("任务已失效", "AbortError");
      const E = {
        profile: j,
        connection: JSON.parse(JSON.stringify(O)),
        secret: xa(j.backendType === "nai" ? Wn(O.id) : Kn(O.id)),
        prompt: J,
        dimensions: Y,
        seed: K,
        signal: v,
        onPayloadReady: (se, pe) => {
          y = { ...y, payload: se, endpoint: pe }, Pt(p, { imageDetail: y });
        }
      };
      return j.backendType === "nai" ? cc(E) : Yc(E);
    }, { signal: s.signal, onPosition: (v) => {
      v >= 0 && Wt(o, c.runToken, { phase: v === 0 ? "generating" : "queued", queuePosition: v || void 0 }) && Gt(e);
    } }).promise;
    if (y = { ...y, endpoint: S.endpoint, payload: S.payloadSent, responseFormat: S.responseFormat }, Pt(p, { imageDetail: y }), !f()) throw new DOMException("任务已失效", "AbortError");
    const k = await us(S, { signal: s.signal });
    if (!f()) throw new DOMException("任务已失效", "AbortError");
    await w({
      id: crypto.randomUUID(),
      path: k,
      createdAt: Date.now(),
      profileId: j.id,
      backendType: j.backendType,
      modelOrWorkflow: G,
      seed: S.seed,
      width: S.width,
      height: S.height,
      finalPromptSnapshot: J,
      paramsSnapshot: tu(j, q, H, S, Date.now() - u)
    }), Lt(o, c.runToken), Pt(p, { status: "success", durationMs: Date.now() - u, imageDetail: { ...y, savedPath: k } });
  } catch (H) {
    const j = !f(), { errorRaw: O, ...L } = Fi(H);
    p && Pt(p, {
      status: j ? "cancelled" : "error",
      durationMs: Date.now() - u,
      ...L,
      imageDetail: { ...y, errorRaw: O }
    }), j ? Lt(o, c.runToken) : Wt(o, c.runToken, { phase: "error", failedPhase: $, errorMessage: L.errorSummary });
  } finally {
    l == null || l(), (!ti(a) || !Rt(a, n)) && Lt(o, c.runToken), Gt(e);
  }
}
async function nb(e, t = {}) {
  var C, z, T, U, H, j, O, L;
  (C = t.signal) == null || C.throwIfAborted();
  const n = JSON.parse(JSON.stringify(Oa(t.profileId))), i = JSON.parse(JSON.stringify(e)), a = V.imageConnections.find((q) => q.id === n.connectionId && q.type === n.backendType);
  if (!a) throw new Error("生图连接不存在或后端类型不匹配");
  const r = JSON.parse(JSON.stringify(a)), o = xa(n.backendType === "nai" ? Wn(r.id) : Kn(r.id)), s = "A single anime girl portrait, upper body, looking at the viewer, clean simple background.", c = {
    profileId: n.id,
    stylePresetId: i.id,
    sizePreset: n.defaultSize,
    customWidth: n.defaultCustomWidth,
    customHeight: n.defaultCustomHeight,
    basePrompt: n.promptMode === "natural" ? s : "1girl, upper body, looking at viewer, simple background",
    ...n.promptMode === "hybrid" ? { nlPrompt: s } : {},
    characters: []
  }, f = ds(c, n, i), l = ls(c.sizePreset, c.customWidth, c.customHeight), u = n.backendType === "nai" ? ((z = n.naiParams) == null ? void 0 : z.seed) ?? dc() : qc(), p = n.backendType === "nai" ? ((T = n.naiParams) == null ? void 0 : T.model) ?? "" : ((U = n.comfyParams) == null ? void 0 : U.workflowJson) ?? "";
  let y = {
    backendType: n.backendType,
    endpoint: r.endpoint,
    channel: r.type === "comfyui" ? r.channel : void 0,
    modelOrWorkflow: p,
    payload: null
  };
  const $ = Date.now(), w = vs({ kind: "image", status: "running", imageDetail: y });
  try {
    const q = await Xc[n.backendType].enqueue((G) => {
      const Q = {
        profile: n,
        connection: r,
        secret: o,
        prompt: f,
        dimensions: l,
        seed: u,
        signal: G,
        onPayloadReady: (S, k) => {
          y = { ...y, payload: S, endpoint: k }, Pt(w, { imageDetail: y });
        }
      };
      return n.backendType === "nai" ? cc(Q) : Yc(Q);
    }, { signal: t.signal }).promise;
    y = { ...y, endpoint: q.endpoint, payload: q.payloadSent, responseFormat: q.responseFormat }, Pt(w, { imageDetail: y }), (H = t.signal) == null || H.throwIfAborted();
    const J = await us(q, { signal: t.signal });
    if ((j = t.signal) == null || j.throwIfAborted(), !bt(J)) throw new Error("图片上传返回了无效的服务端图片路径");
    const Y = tu(n, i, c, q, Date.now() - $);
    let K = {
      id: crypto.randomUUID(),
      path: J,
      createdAt: Date.now(),
      source: "style-preview",
      starred: !1,
      ...Y,
      finalPromptSnapshot: f,
      paramsSnapshot: Y
    };
    try {
      K = await Uc(K);
    } catch {
    }
    return (O = t.signal) == null || O.throwIfAborted(), Pt(w, { status: "success", durationMs: Date.now() - $, imageDetail: { ...y, savedPath: J } }), { path: J, entry: K };
  } catch (q) {
    const { errorRaw: J, ...Y } = Fi(q);
    throw Pt(w, {
      status: (L = t.signal) != null && L.aborted ? "cancelled" : "error",
      durationMs: Date.now() - $,
      ...Y,
      imageDetail: { ...y, errorRaw: J }
    }), q;
  }
}
async function ib(e, t, n, i) {
  var o;
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  if (a && r) {
    const s = yi(a, n);
    ((o = Je.get(yt(s))) == null ? void 0 : o.phase) === "prompting" && Si(s), fg(s), await gn(a, () => {
      Object.assign(r.draft, i, i.characters === void 0 ? {} : { characters: i.characters.map((c) => ({ ...c })) });
      for (const c of ["negativeOverride", "stylePresetId", "nlPrompt", "customWidth", "customHeight"])
        Object.hasOwn(i, c) && i[c] === void 0 && delete r.draft[c];
    });
  }
}
function su(e, t, n) {
  Si({ chatId: kt(), messageId: e, swipeId: t, annotationId: n }), Gt(e);
}
async function ab(e, t, n) {
  su(e, t, n);
  const i = mn(e, { swipeId: t });
  i && Rt(i, n) && await gn(i, () => {
    wm(i.message, n, t);
  });
}
async function rb(e, t, n, i) {
  const a = mn(e, { swipeId: t }), r = a && Rt(a, n);
  a && r && await gn(a, () => _m(r, i));
}
async function ob(e) {
  const t = mn(e.messageId);
  if (t) {
    for (const n of [...Je.values()]) n.target.chatId === t.chatId && n.target.messageId === e.messageId && Si(n.target);
    await gn(t, () => {
      xm(t.message, e.swipeId);
    });
  }
}
function sb(e) {
  return {
    onEnterAnnotation: (t, n) => dg(t, n, {
      onConfirm: async (i) => {
        await Qv(i.messageId, i.selections, i);
      },
      onSelectExisting: (i) => {
        var a;
        return (a = e.onSelectExisting) == null ? void 0 : a.call(e, t, i);
      },
      onNotice: e.onNotice
    }),
    onAutoSelectMessage: async (t) => {
      await ou(t, { source: "manual" });
    },
    onGenerateImage: ys,
    onRerunPrompt: eb,
    onCancelTask: su,
    onSyncAndRerunPrompt: ru,
    onDismissDrift: tb,
    onUpdateDraft: ib,
    onDeleteAnnotation: ab,
    onSelectCandidate: rb,
    onOpenLightbox: e.onOpenLightbox
  };
}
const ua = /* @__PURE__ */ new Set();
let Bt, zi, Li;
function zl() {
  Li === void 0 && (Li = requestAnimationFrame(() => {
    if (Li = void 0, zi) for (const e of ua) e(zi);
  }));
}
const Ll = "[data-inkframe-ignore], [data-inkframe-host], #inkframe-app-host";
function lb(e) {
  const t = e.target instanceof Element ? e.target : e.target.parentElement;
  if (t != null && t.closest(Ll) || e.type === "attributes" && (t != null && t.classList.contains("ink-annotating")) && e.attributeName !== "mesid" && e.attributeName !== "swipeid")
    return !0;
  if (e.type === "childList") {
    const n = e.addedNodes ? Array.from(e.addedNodes) : [], i = e.removedNodes ? Array.from(e.removedNodes) : [], a = [...n, ...i];
    if (a.length > 0 && a.every((r) => r instanceof Element && r.matches(Ll)))
      return !0;
  }
  return !1;
}
function db(e) {
  const t = document.querySelector("#chat");
  if (!t) throw new Error("酒馆 #chat 尚未挂载");
  return zi && zi !== t && (Bt == null || Bt.disconnect(), Bt = void 0), zi = t, ua.add(e), Bt || (Bt = new MutationObserver((n) => {
    n.some((a) => !lb(a)) && zl();
  }), Bt.observe(t, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ["mesid", "swipeid"] })), zl(), () => {
    ua.delete(e), ua.size || cb();
  };
}
function cb() {
  Bt == null || Bt.disconnect(), Bt = void 0, zi = void 0, Li !== void 0 && cancelAnimationFrame(Li), Li = void 0, ua.clear();
}
function ub(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const { messageId: t, swipeId: n, newSwipeId: i } = e, a = (r) => typeof r == "number" && Number.isSafeInteger(r) && r >= 0;
  return a(t) && a(n) && a(i) ? { messageId: t, swipeId: n, newSwipeId: i } : void 0;
}
function lu(e, t, n = Dt()) {
  var r, o;
  const i = n.eventSource;
  if (!i) throw new Error("酒馆事件总线尚未就绪");
  const a = ((r = n.event_types) == null ? void 0 : r[e]) ?? ((o = n.eventTypes) == null ? void 0 : o[e]) ?? e;
  if (!i.off && !i.removeListener) throw new Error("酒馆事件总线缺少取消订阅接口");
  return i.on(a, t), () => {
    i.off ? i.off(a, t) : i.removeListener(a, t);
  };
}
function fb(e, t = Dt()) {
  const n = [];
  try {
    for (const [i, a] of Object.entries(e)) n.push(lu(i, a, t));
  } catch (i) {
    for (const a of n) a();
    throw i;
  }
  return () => {
    for (const i of n.splice(0)) i();
  };
}
function pb() {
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
const mb = {
  key: 0,
  class: "ink-ann-bar",
  role: "region",
  "aria-label": "句子标注待确认栏"
}, gb = { class: "ink-ann-bar-top" }, hb = { class: "ink-ann-bar-status" }, kb = { class: "ink-ann-bar-badge" }, vb = {
  key: 0,
  class: "ink-ann-bar-hint"
}, bb = {
  key: 0,
  class: "ink-ann-bar-anchor-tip",
  role: "status",
  "aria-live": "polite"
}, yb = {
  key: 0,
  class: "ink-ann-bar-chips",
  role: "list"
}, xb = ["data-ink-chip-id", "onClick"], wb = { class: "ink-ann-chip-idx" }, Sb = ["title"], _b = ["data-ink-remove-id", "aria-label", "onClick"], Cb = { class: "ink-ann-bar-actions" }, Ib = { class: "ink-ann-bar-secondary" }, $b = /* @__PURE__ */ Be({
  __name: "AnnotationBar",
  props: {
    session: {}
  },
  emits: ["select", "remove", "clear", "confirm", "cancel", "clearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = e, i = t, a = ce(() => n.session.selections.length), r = ce(() => a.value > 0), o = ce(() => n.session.rangeAnchorToken != null), s = ce(
      () => n.session.inputMode === "mobile" ? "轻点选句、长按划词，拖动水滴手柄可微调范围" : "按住左键拖选片段，拖动手柄可微调范围"
    );
    return (c, f) => e.session.active ? (_(), A("div", mb, [
      d("div", gb, [
        d("div", hb, [
          d("span", kb, [
            b(m(ie), {
              name: "highlighter",
              size: 13
            }),
            d("span", null, "已选 " + F(a.value) + " 处", 1)
          ]),
          !r.value && !o.value ? (_(), A("span", vb, F(s.value), 1)) : Z("", !0)
        ]),
        o.value ? (_(), A("div", bb, [
          f[4] || (f[4] = d("span", null, "已选起点，请轻点结束位置", -1)),
          d("button", {
            type: "button",
            class: "ink-ann-bar-anchor-clear",
            "data-ink-action": "clear-range-anchor",
            onClick: f[0] || (f[0] = (l) => i("clearRangeAnchor"))
          }, " 取消起点 ")
        ])) : Z("", !0)
      ]),
      r.value ? (_(), A("div", yb, [
        (_(!0), A(ve, null, Le(e.session.selections, (l, u) => (_(), A("div", {
          key: l.id,
          class: me(["ink-ann-chip", { "ink-ann-chip--active": e.session.activeSelectionId === l.id }]),
          "data-ink-chip-id": l.id,
          role: "listitem",
          onClick: (p) => i("select", l.id)
        }, [
          d("span", wb, F(u + 1), 1),
          d("span", {
            class: "ink-ann-chip-text",
            title: l.anchor.exact
          }, F(l.preview || l.anchor.exact), 9, Sb),
          d("button", {
            type: "button",
            class: "ink-ann-chip-remove",
            "data-ink-remove-id": l.id,
            "aria-label": `移除第 ${u + 1} 处选句`,
            title: "移除此句",
            onClick: Ge((p) => i("remove", l.id), ["stop"])
          }, [
            b(m(ie), {
              name: "close",
              size: 12
            })
          ], 8, _b)
        ], 10, xb))), 128))
      ])) : Z("", !0),
      d("div", Cb, [
        d("div", Ib, [
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            disabled: !r.value,
            "data-ink-action": "clear",
            onClick: f[1] || (f[1] = (l) => i("clear"))
          }, {
            default: ne(() => [...f[5] || (f[5] = [
              Ce(" 清空 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "cancel",
            onClick: f[2] || (f[2] = (l) => i("cancel"))
          }, {
            default: ne(() => [...f[6] || (f[6] = [
              Ce(" 取消 ", -1)
            ])]),
            _: 1
          })
        ]),
        b(m(oe), {
          variant: "primary",
          size: "sm",
          class: me(["ink-ann-bar-cta", { "ink-ann-bar-cta--ready": r.value }]),
          disabled: !r.value,
          "data-ink-action": "confirm",
          onClick: f[3] || (f[3] = (l) => i("confirm"))
        }, {
          default: ne(() => [
            b(m(ie), {
              name: "sparkles",
              size: 14
            }),
            d("span", null, "生成提示词 (" + F(a.value) + ")", 1)
          ]),
          _: 1
        }, 8, ["class", "disabled"])
      ])
    ])) : Z("", !0);
  }
}), Pb = ".ink-app-settings-modal .ink-modal{height:min(84vh,780px)}.ink-app-settings-modal .ink-modal-header{padding:16px 24px 14px}.ink-app-settings-modal .ink-modal-body{padding:0;overflow:hidden;display:flex;flex-direction:column}.ink-settings-brand{display:flex;align-items:center;gap:12px;min-width:0}.ink-settings-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:var(--ink-radius-md);background:var(--ink-accent-soft);border:1px solid var(--ink-accent-border);color:var(--ink-accent);flex-shrink:0}.ink-settings-brand-text{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-brand-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;letter-spacing:.01em;color:var(--ink-text-primary);line-height:1.25}.ink-settings-brand-sub{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.3}.ink-settings-shell{display:flex;flex:1;min-height:0;overflow:hidden}.ink-settings-nav{display:flex;flex-direction:column;justify-content:space-between;width:212px;flex-shrink:0;padding:16px 12px;border-right:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow-y:auto}.ink-settings-nav-summary{margin-top:20px;padding:12px 10px 4px;border-top:1px solid var(--ink-border);display:flex;flex-direction:column;gap:8px}.ink-settings-nav-meta{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-settings-nav-meta-label{font-size:11px;letter-spacing:.04em;color:var(--ink-text-muted)}.ink-settings-nav-meta-value{font-size:var(--ink-text-xs);font-weight:500;color:var(--ink-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ink-settings-content{flex:1;min-width:0;min-height:0;overflow-y:auto;padding:24px 28px 32px;background:var(--ink-bg-base)}.ink-page{display:flex;flex-direction:column;gap:24px}.ink-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid var(--ink-border)}.ink-page-heading{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-page-title{margin:0;font-family:var(--ink-font-serif);font-size:var(--ink-text-lg);font-weight:600;color:var(--ink-text-primary);line-height:1.3}.ink-page-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-page-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-section{display:flex;flex-direction:column;gap:14px;padding-top:20px;border-top:1px solid var(--ink-border)}.ink-section:first-of-type,.ink-section--flush{padding-top:0;border-top:none}.ink-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-section-heading{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-section-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary);line-height:1.35;display:inline-flex;align-items:center;gap:8px}.ink-section-desc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-list-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 12px;border-bottom:1px solid var(--ink-border-subtle);transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-list-row:last-child{border-bottom:none}.ink-list-row:hover{background:var(--ink-bg-elevated)}.ink-list-row--editing{background:var(--ink-accent-soft)}.ink-list-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.ink-list-title-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ink-list-title{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);line-height:1.35}.ink-list-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.45}.ink-list-mono{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted);word-break:break-all}.ink-list-actions{display:flex;align-items:center;gap:4px;flex-shrink:0;flex-wrap:wrap}.ink-editor{display:flex;flex-direction:column;gap:16px;padding:18px 20px;border-radius:var(--ink-radius-lg);background:var(--ink-bg-elevated);border:1px solid var(--ink-border-strong)}.ink-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--ink-border)}.ink-editor-title{margin:0;font-size:var(--ink-text-md);font-weight:600;color:var(--ink-text-primary)}.ink-editor-grid{display:grid;gap:14px}.ink-editor-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}.ink-editor-grid--3{grid-template-columns:repeat(3,minmax(0,1fr))}.ink-editor-subblock{display:flex;flex-direction:column;gap:12px;padding-top:14px;border-top:1px solid var(--ink-border)}.ink-editor-subhead{display:flex;flex-direction:column;gap:3px}.ink-editor-subtitle{margin:0;font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);display:inline-flex;align-items:center;gap:8px}.ink-editor-subdesc{margin:0;font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-editor-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--ink-border);flex-wrap:wrap}.ink-inline-row{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.ink-inline-grow{flex:1;min-width:180px}.ink-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--ink-radius-pill);font-size:11px;font-weight:500;line-height:1.5;white-space:nowrap;border:1px solid transparent}.ink-badge--accent{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-badge--success{background:var(--ink-success-soft);border-color:var(--ink-success-border);color:var(--ink-success)}.ink-badge--warning{background:var(--ink-warning-soft);border-color:var(--ink-warning-border);color:var(--ink-warning)}.ink-badge--danger{background:var(--ink-danger-soft);border-color:var(--ink-danger-border);color:var(--ink-danger)}.ink-badge--info{background:var(--ink-info-soft);border-color:var(--ink-info-border);color:var(--ink-info)}.ink-badge--muted{background:var(--ink-bg-subtle);border-color:var(--ink-border);color:var(--ink-text-secondary)}.ink-badge--mono{font-family:var(--ink-font-mono)}.ink-segmented{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:var(--ink-radius-md);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);flex-wrap:wrap}.ink-segmented-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;padding:5px 12px;border:1px solid transparent;border-radius:var(--ink-radius-sm);background:transparent;color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-segmented-btn:hover:not(:disabled){color:var(--ink-text-primary);background:var(--ink-bg-hover)}.ink-segmented-btn--active{background:var(--ink-bg-base);color:var(--ink-accent);border-color:var(--ink-accent-border)}.ink-segmented-btn:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-callout{display:flex;align-items:flex-start;gap:10px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:2.5px solid var(--ink-border-strong);background:var(--ink-bg-subtle);font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.55}.ink-callout-icon{margin-top:2px;flex-shrink:0}.ink-callout-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ink-callout-title{font-weight:600;color:var(--ink-text-primary)}.ink-callout--info{border-left-color:var(--ink-info);background:var(--ink-info-soft)}.ink-callout--info .ink-callout-icon{color:var(--ink-info)}.ink-callout--accent{border-left-color:var(--ink-accent);background:var(--ink-accent-soft)}.ink-callout--accent .ink-callout-icon{color:var(--ink-accent)}.ink-callout--warning{border-left-color:var(--ink-warning);background:var(--ink-warning-soft)}.ink-callout--warning .ink-callout-icon{color:var(--ink-warning)}.ink-callout--danger{border-left-color:var(--ink-danger);background:var(--ink-danger-soft);color:var(--ink-text-primary)}.ink-callout--danger .ink-callout-icon,.ink-callout--danger .ink-callout-title{color:var(--ink-danger)}.ink-endpoint-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);border:1px solid var(--ink-border);font-size:var(--ink-text-xs);flex-wrap:wrap}.ink-endpoint-preview-label{color:var(--ink-text-muted);flex-shrink:0}.ink-endpoint-preview-url{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-accent);word-break:break-all}.ink-endpoint-preview-err{color:var(--ink-danger)}.ink-placeholder-strip{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.ink-placeholder-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:var(--ink-radius-pill);font-family:var(--ink-font-mono);font-size:11px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted)}.ink-placeholder-chip--found{border-color:var(--ink-success-border);background:var(--ink-success-soft);color:var(--ink-success)}.ink-placeholder-chip--required-missing{border-color:var(--ink-warning-border);background:var(--ink-warning-soft);color:var(--ink-warning)}.ink-collapse{border-top:1px solid var(--ink-border);padding-top:12px}.ink-collapse-trigger{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:1px solid var(--ink-border);border-radius:var(--ink-radius-sm);background:var(--ink-bg-subtle);color:var(--ink-text-primary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease)}.ink-collapse-trigger:hover{background:var(--ink-bg-hover);border-color:var(--ink-border-strong)}.ink-collapse-trigger:focus-visible{outline:none;box-shadow:var(--ink-focus-ring)}.ink-collapse-chevron{transition:transform var(--ink-duration-normal) var(--ink-ease);color:var(--ink-text-muted)}.ink-collapse-chevron--open{transform:rotate(180deg);color:var(--ink-accent)}.ink-collapse-body{margin-top:10px;display:flex;flex-direction:column;gap:10px}.ink-code-block{margin:0;padding:11px 13px;border-radius:var(--ink-radius-sm);background:var(--ink-bg-base);border:1px solid var(--ink-border);font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:280px;overflow-y:auto}.ink-think-block{display:flex;flex-direction:column;gap:6px;padding:11px 14px;border-radius:var(--ink-radius-sm);border-left:3px solid var(--ink-accent);background:var(--ink-accent-soft)}.ink-think-label{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--ink-accent)}.ink-think-text{margin:0;font-family:var(--ink-font-mono);font-size:11.5px;line-height:1.55;color:var(--ink-text-primary);white-space:pre-wrap;word-break:break-word;max-height:220px;overflow-y:auto}.ink-filter-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ink-filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ink-filter-pill{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:5px 12px;border-radius:var(--ink-radius-pill);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-secondary);font-size:var(--ink-text-xs);font-weight:500;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease)}.ink-filter-pill:hover{background:var(--ink-bg-hover);color:var(--ink-text-primary)}.ink-filter-pill--active{background:var(--ink-accent-soft);border-color:var(--ink-accent-border);color:var(--ink-accent)}.ink-filter-count{font-family:var(--ink-font-mono);font-size:11px;opacity:.85}.ink-log-list{display:flex;flex-direction:column;border-top:1px solid var(--ink-border);border-bottom:1px solid var(--ink-border)}.ink-log-item{border-bottom:1px solid var(--ink-border-subtle)}.ink-log-item:last-child{border-bottom:none}.ink-log-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px 10px;border:none;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease)}.ink-log-summary:hover{background:var(--ink-bg-elevated)}.ink-log-summary-main{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}.ink-log-summary-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.ink-log-time{font-family:var(--ink-font-mono);font-size:11.5px;color:var(--ink-text-muted)}.ink-log-error-line{font-size:var(--ink-text-xs);color:var(--ink-danger);line-height:1.4;word-break:break-word}.ink-log-summary-right{display:flex;align-items:center;gap:6px;flex-shrink:0}.ink-log-detail{padding:14px 16px 18px;background:var(--ink-bg-elevated);border-top:1px solid var(--ink-border-subtle);display:flex;flex-direction:column;gap:12px}.ink-kv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ink-kv-item{display:flex;flex-direction:column;gap:2px;min-width:0}.ink-kv-label{font-size:11px;color:var(--ink-text-muted)}.ink-kv-value{font-family:var(--ink-font-mono);font-size:12px;color:var(--ink-text-primary);word-break:break-all}.ink-detail-block{display:flex;flex-direction:column;gap:5px}.ink-detail-label{font-size:11.5px;font-weight:600;color:var(--ink-text-secondary)}.ink-setting-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--ink-border-subtle);flex-wrap:wrap}.ink-setting-row:last-child{border-bottom:none}.ink-setting-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.ink-setting-label{font-size:var(--ink-text-sm);font-weight:500;color:var(--ink-text-primary)}.ink-setting-desc{font-size:var(--ink-text-xs);color:var(--ink-text-secondary);line-height:1.5}.ink-range-wrap{display:flex;align-items:center;gap:12px;min-width:200px}.ink-range{flex:1;accent-color:var(--ink-accent);cursor:pointer}.ink-range-value{min-width:44px;text-align:right;font-family:var(--ink-font-mono);font-size:var(--ink-text-xs);font-weight:600;color:var(--ink-accent)}.ink-sr-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}.ink-style-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(216px,1fr));gap:14px}.ink-style-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-style-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-style-card--editing{border-color:var(--ink-accent-border);box-shadow:0 0 0 1px var(--ink-accent-border)}.ink-style-cover{position:relative;width:100%;aspect-ratio:4 / 3;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-style-cover:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-style-cover-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-style-card:hover .ink-style-cover-img{transform:scale(1.025)}.ink-style-cover-placeholder{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);background:radial-gradient(circle at 26% 24%,var(--ink-accent-soft) 0%,transparent 62%),linear-gradient(145deg,var(--ink-bg-subtle) 0%,var(--ink-bg-elevated) 100%)}.ink-style-cover-placeholder .ink-icon{color:var(--ink-accent);opacity:.72}.ink-style-builtin-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#10111694;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500;line-height:1.4}.ink-style-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px 9px 12px;border-top:1px solid var(--ink-border-subtle)}.ink-style-card-name{font-size:var(--ink-text-sm);font-weight:600;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-style-card-actions{display:inline-flex;align-items:center;gap:2px;flex-shrink:0}.ink-char-avatar{width:40px;height:40px;border-radius:10px;border:1px solid var(--ink-border);background:var(--ink-bg-subtle);color:var(--ink-text-muted);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}.ink-char-avatar img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-field{display:flex;flex-direction:column;gap:8px}.ink-media-editor-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.ink-media-thumb{border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-subtle);overflow:hidden;flex-shrink:0}.ink-media-thumb--cover{width:120px;height:90px}.ink-media-thumb--avatar{width:64px;height:64px;border-radius:var(--ink-radius-md)}.ink-media-thumb img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-media-thumb-empty{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--ink-text-muted);font-size:11px;background:radial-gradient(circle at 30% 30%,var(--ink-accent-soft) 0%,transparent 65%),var(--ink-bg-subtle)}.ink-media-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:180px}.ink-history-picker{padding:10px;border-radius:var(--ink-radius-sm);border:1px solid var(--ink-border);background:var(--ink-bg-base)}.ink-history-picker-empty{padding:14px 8px;text-align:center;font-size:var(--ink-text-xs);color:var(--ink-text-muted)}.ink-history-picker-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;max-height:196px;overflow-y:auto}.ink-history-picker-item{position:relative;aspect-ratio:1 / 1;padding:0;border:1.5px solid var(--ink-border);border-radius:var(--ink-radius-xs);background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer;transition:border-color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-history-picker-item:hover{border-color:var(--ink-accent);transform:scale(1.03)}.ink-history-picker-item--selected{border-color:var(--ink-accent);box-shadow:0 0 0 1px var(--ink-accent)}.ink-history-picker-item img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}.ink-gallery-toolbar{display:flex;flex-direction:column;gap:10px}.ink-gallery-toolbar-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ink-gallery-search{flex:1;min-width:200px;max-width:320px}.ink-gallery-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ink-gallery-loading{display:flex;align-items:center;justify-content:center;gap:10px;padding:40px 16px;color:var(--ink-text-secondary);font-size:var(--ink-text-sm)}.ink-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}.ink-gallery-card{display:flex;flex-direction:column;border-radius:var(--ink-radius-md);border:1px solid var(--ink-border);background:var(--ink-bg-elevated);overflow:hidden;transition:border-color var(--ink-duration-fast) var(--ink-ease),box-shadow var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-card:hover{border-color:var(--ink-border-strong);box-shadow:var(--ink-shadow-sm)}.ink-gallery-media{position:relative;width:100%;aspect-ratio:3 / 4;background:var(--ink-bg-subtle);overflow:hidden;cursor:pointer}.ink-gallery-media:focus-visible{outline:none;box-shadow:inset var(--ink-focus-ring)}.ink-gallery-img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:transform var(--ink-duration-normal) var(--ink-ease)}.ink-gallery-card:hover .ink-gallery-img{transform:scale(1.03)}.ink-gallery-broken{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;color:var(--ink-text-muted);font-size:var(--ink-text-xs);text-align:center;background:var(--ink-bg-subtle)}.ink-gallery-source-badge{position:absolute;top:8px;left:8px;padding:2px 7px;border-radius:var(--ink-radius-pill);background:#1011168f;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.14);color:#f2eee8e6;font-size:10.5px;font-weight:500}.ink-gallery-star-btn{position:absolute;top:7px;right:7px;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:#10111685;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#f2eee8d9;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color var(--ink-duration-fast) var(--ink-ease),border-color var(--ink-duration-fast) var(--ink-ease),color var(--ink-duration-fast) var(--ink-ease),transform var(--ink-duration-fast) var(--ink-ease)}.ink-gallery-star-btn:hover{background:#101116c7;color:#e6b86a;transform:scale(1.06)}.ink-gallery-star-btn--active{background:#d4a3593d;border-color:#d4a35999;color:#e6b86a}.ink-gallery-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-top:1px solid var(--ink-border-subtle)}.ink-gallery-title{font-size:11.5px;font-weight:500;color:var(--ink-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}.ink-gallery-time{font-family:var(--ink-font-mono);font-size:10.5px;color:var(--ink-text-muted);white-space:nowrap;flex-shrink:0}.ink-app-ann-bar-dock{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:calc(var(--ink-z-modal) - 50);display:flex;align-items:flex-end;justify-content:center;padding:0 14px calc(14px + var(--ink-safe-bottom));pointer-events:none;box-sizing:border-box}.ink-app-ann-bar-dock>*{pointer-events:auto;width:min(640px,100%)}@media(max-width:768px){.ink-app-settings-modal .ink-modal{height:90vh;height:90dvh;max-height:90dvh}.ink-app-settings-modal .ink-modal-header{padding:12px 16px}.ink-settings-shell{flex-direction:column}.ink-settings-nav{position:sticky;top:0;z-index:10;width:100%;padding:4px 10px 0;border-right:none;border-bottom:1px solid var(--ink-border);overflow-x:auto;overflow-y:hidden}.ink-settings-nav .ink-tabs{flex-direction:row;align-items:center;border-bottom:none}.ink-settings-nav .ink-tab{min-height:var(--ink-touch-min);padding:10px 13px}.ink-settings-nav-summary{display:none}.ink-settings-content{padding:16px 16px calc(24px + var(--ink-safe-bottom))}.ink-editor{padding:14px}.ink-editor-grid--2,.ink-editor-grid--3{grid-template-columns:1fr}.ink-list-row{flex-direction:column;align-items:stretch}.ink-list-actions{justify-content:flex-end}.ink-segmented-btn,.ink-filter-pill,.ink-collapse-trigger,.ink-log-summary{min-height:var(--ink-touch-min)}.ink-style-grid{grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:10px}.ink-gallery-search{max-width:none;width:100%}.ink-gallery-filters{grid-template-columns:1fr}.ink-gallery-grid{grid-template-columns:repeat(auto-fill,minmax(144px,1fr));gap:10px}}", Eb = [
  { id: "connections", label: "API 连接", icon: "link" },
  { id: "profiles", label: "模型方案", icon: "layers" },
  { id: "presets", label: "预设库", icon: "palette" },
  { id: "characters", label: "角色卡", icon: "user" },
  { id: "gallery", label: "历史画廊", icon: "image" },
  { id: "debug", label: "调试日志", icon: "terminal" },
  { id: "settings", label: "通用设置", icon: "settings" }
], Ot = /* @__PURE__ */ dt({
  open: !1,
  activeTab: "connections"
});
function du(e) {
  Ot.open = !0;
}
function Lr() {
  Ot.open = !1;
}
function Tb(e) {
  if (Ot.open) {
    Lr();
    return;
  }
  du();
}
function Me(e) {
  var t, n;
  try {
    Ta(V);
  } catch (i) {
    return (t = e == null ? void 0 : e.error) == null || t.call(e, i instanceof Error ? i.message : String(i)), !1;
  }
  try {
    return vc(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") ? !0 : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
async function Ca(e) {
  var t, n;
  try {
    return await Vm(), !0;
  } catch (i) {
    const a = i instanceof Error ? i.message : String(i);
    return a.includes("SillyTavern 尚未就绪") || a.includes("当前没有可保存的聊天元数据") ? ((t = e == null ? void 0 : e.warning) == null || t.call(e, "当前未连接到聊天会话，本聊天覆盖仅暂存于内存"), !1) : ((n = e == null ? void 0 : e.error) == null || n.call(e, a), !1);
  }
}
function Ct(e) {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? `${e}-${crypto.randomUUID().slice(0, 8)}` : `${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
async function Zn(e) {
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
function Lo(e, t) {
  if (typeof document > "u" || typeof Blob > "u" || typeof URL > "u")
    return !1;
  try {
    const n = new Blob([t], { type: "application/json;charset=utf-8" }), i = URL.createObjectURL(n), a = document.createElement("a");
    return a.href = i, a.download = e, a.rel = "noopener", document.body.appendChild(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e3), !0;
  } catch {
    return !1;
  }
}
function Ab(e) {
  const t = e.type.toLowerCase();
  if (t === "image/png") return "png";
  if (t === "image/jpeg" || t === "image/jpg") return "jpg";
  if (t === "image/webp") return "webp";
  const n = e.name.toLowerCase();
  return n.endsWith(".png") ? "png" : n.endsWith(".jpg") || n.endsWith(".jpeg") ? "jpg" : n.endsWith(".webp") ? "webp" : null;
}
async function cu(e) {
  const t = Ab(e);
  if (!t)
    throw new Error("仅支持 PNG、JPG、WebP 图片");
  const n = await e.arrayBuffer(), i = new Uint8Array(n);
  if (i.length === 0)
    throw new Error("图片文件为空");
  return us({ bytes: i, extension: t });
}
const Mb = ["data-ink-lightbox-mode"], Nb = { class: "ink-lightbox-topbar" }, Ob = { class: "ink-lightbox-title-wrap" }, zb = {
  class: "ink-lightbox-counter",
  "data-ink-lightbox-counter": ""
}, Lb = ["title"], Rb = { class: "ink-lightbox-top-actions" }, Db = ["title", "aria-label"], Ub = ["aria-expanded"], Vb = { class: "ink-lightbox-main" }, jb = ["src", "alt"], Hb = {
  key: 2,
  class: "ink-lightbox-broken",
  "data-ink-lightbox-broken": ""
}, Bb = {
  key: 0,
  class: "ink-lightbox-drawer",
  "aria-label": "生成参数与提示词",
  "data-ink-lightbox-drawer": ""
}, Fb = { class: "ink-lightbox-drawer-head" }, Jb = { class: "ink-lightbox-drawer-body" }, Wb = { class: "ink-lightbox-meta-grid" }, Kb = { class: "ink-lightbox-meta-cell" }, qb = { class: "ink-lightbox-meta-value" }, Gb = { class: "ink-lightbox-meta-cell" }, Yb = ["title"], Xb = { class: "ink-lightbox-meta-cell" }, Zb = ["title"], Qb = { class: "ink-lightbox-meta-cell" }, e1 = ["title"], t1 = { class: "ink-lightbox-meta-cell" }, n1 = { class: "ink-lightbox-meta-value" }, i1 = { class: "ink-lightbox-meta-cell" }, a1 = { class: "ink-lightbox-seed-row" }, r1 = { class: "ink-lightbox-meta-value" }, o1 = {
  key: 0,
  class: "ink-lightbox-meta-cell"
}, s1 = { class: "ink-lightbox-meta-value" }, l1 = {
  key: 1,
  class: "ink-lightbox-meta-cell"
}, d1 = { class: "ink-lightbox-meta-value" }, c1 = {
  key: 0,
  class: "ink-lightbox-params-section",
  "data-ink-nai-params-snapshot": ""
}, u1 = { class: "ink-lightbox-param-chips" }, f1 = { class: "ink-param-chip" }, p1 = { class: "ink-param-chip-v" }, m1 = { class: "ink-param-chip" }, g1 = { class: "ink-param-chip-v" }, h1 = { class: "ink-param-chip" }, k1 = { class: "ink-param-chip-v" }, v1 = { class: "ink-param-chip" }, b1 = { class: "ink-param-chip-v" }, y1 = { class: "ink-param-chip" }, x1 = { class: "ink-param-chip-v" }, w1 = { class: "ink-param-chip" }, S1 = { class: "ink-param-chip-v" }, _1 = { class: "ink-param-chip" }, C1 = { class: "ink-param-chip-v" }, I1 = {
  key: 1,
  class: "ink-card-preview-box ink-lightbox-workflow-box",
  "data-ink-workflow-section": ""
}, $1 = { class: "ink-lightbox-workflow-head" }, P1 = ["aria-expanded"], E1 = {
  key: 0,
  class: "ink-card-preview-body",
  "data-ink-workflow-body": ""
}, T1 = { class: "ink-card-preview-code ink-lightbox-workflow-code" }, A1 = { class: "ink-lightbox-bind-section" }, M1 = { class: "ink-lightbox-bind-bar" }, N1 = {
  key: 0,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "style"
}, O1 = { class: "ink-lightbox-bind-panel-actions" }, z1 = {
  key: 1,
  class: "ink-lightbox-bind-panel",
  "data-ink-bind-panel": "char"
}, L1 = { class: "ink-lightbox-bind-panel-actions" }, R1 = {
  key: 2,
  class: "ink-lightbox-quote-block"
}, D1 = { class: "ink-lightbox-quote-body" }, U1 = { class: "ink-card-preview-section" }, V1 = { class: "ink-card-preview-code" }, j1 = {
  key: 3,
  class: "ink-card-preview-section"
}, H1 = { class: "ink-card-preview-code" }, B1 = { class: "ink-card-preview-section" }, F1 = { class: "ink-card-preview-code" }, J1 = {
  key: 4,
  class: "ink-card-preview-section"
}, W1 = { class: "ink-card-preview-label" }, K1 = { class: "ink-lightbox-drawer-foot" }, q1 = /* @__PURE__ */ Be({
  __name: "Lightbox",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = /* @__PURE__ */ ge(!1), a = /* @__PURE__ */ ge(!1), r = /* @__PURE__ */ ge(!1), o = /* @__PURE__ */ ge(null), s = /* @__PURE__ */ ge(null), c = /* @__PURE__ */ ge(""), f = /* @__PURE__ */ ge(""), l = ce(() => ue.mode === "history"), u = ce(
      () => l.value ? Bc() : []
    ), p = ce(
      () => {
        var h;
        return l.value ? u.value.length : ((h = ue.annotation) == null ? void 0 : h.candidates.length) ?? 0;
      }
    ), y = ce(() => {
      var N;
      if (p.value === 0) return -1;
      if (l.value) {
        const M = u.value.findIndex(
          (I) => I.id === ue.historyEntryId
        );
        return M >= 0 ? M : 0;
      }
      const g = (((N = ue.annotation) == null ? void 0 : N.candidates) ?? []).findIndex((M) => M.id === ue.candidateId);
      return g >= 0 ? g : 0;
    }), $ = ce(() => !l.value || y.value < 0 ? null : u.value[y.value] ?? null), w = ce(() => {
      var R, x, P, re;
      if (y.value < 0) return null;
      if (l.value) {
        const X = $.value;
        if (!X) return null;
        const ee = X.paramsSnapshot, fe = (ee == null ? void 0 : ee.profileName) || X.profileName || ((R = V.profiles.find((Pe) => Pe.id === X.profileId)) == null ? void 0 : R.name) || "未记录", be = (ee == null ? void 0 : ee.stylePresetId) ?? X.stylePresetId, ye = (ee == null ? void 0 : ee.stylePresetName) || X.stylePresetName || (be ? (x = V.stylePresets.find((Pe) => Pe.id === be)) == null ? void 0 : x.name : "") || "未记录";
        return {
          id: X.id,
          path: X.path,
          createdAt: X.createdAt,
          quote: X.quote ?? "",
          backendType: (ee == null ? void 0 : ee.backendType) ?? X.backendType,
          profileId: (ee == null ? void 0 : ee.profileId) ?? X.profileId,
          profileName: fe,
          stylePresetId: be,
          stylePresetName: ye,
          modelOrWorkflow: (ee == null ? void 0 : ee.modelOrWorkflow) ?? X.modelOrWorkflow,
          seed: (ee == null ? void 0 : ee.seed) ?? X.seed,
          width: (ee == null ? void 0 : ee.width) ?? X.width,
          height: (ee == null ? void 0 : ee.height) ?? X.height,
          durationMs: (ee == null ? void 0 : ee.durationMs) ?? X.durationMs,
          finalPromptSnapshot: X.finalPromptSnapshot,
          paramsSnapshot: ee,
          historyEntry: X
        };
      }
      const h = ue.annotation, g = h == null ? void 0 : h.candidates[y.value];
      if (!h || !g) return null;
      const N = g.paramsSnapshot, M = (N == null ? void 0 : N.profileId) ?? g.profileId, I = (N == null ? void 0 : N.profileName) || ((P = V.profiles.find((X) => X.id === M)) == null ? void 0 : P.name) || M || "未记录", te = N == null ? void 0 : N.stylePresetId, de = (N == null ? void 0 : N.stylePresetName) || (te ? (re = V.stylePresets.find((X) => X.id === te)) == null ? void 0 : re.name : "") || "未记录";
      return {
        id: g.id,
        path: g.path,
        createdAt: g.createdAt,
        quote: h.anchor.exact,
        backendType: (N == null ? void 0 : N.backendType) ?? g.backendType,
        profileId: M,
        profileName: I,
        stylePresetId: te,
        stylePresetName: de,
        modelOrWorkflow: (N == null ? void 0 : N.modelOrWorkflow) ?? g.modelOrWorkflow,
        seed: (N == null ? void 0 : N.seed) ?? g.seed,
        width: (N == null ? void 0 : N.width) ?? g.width,
        height: (N == null ? void 0 : N.height) ?? g.height,
        durationMs: N == null ? void 0 : N.durationMs,
        finalPromptSnapshot: g.finalPromptSnapshot,
        paramsSnapshot: N
      };
    }), C = ce(() => p.value > 1), z = ce(() => {
      const h = w.value;
      if (!h || h.backendType !== "comfyui") return null;
      const g = (h.modelOrWorkflow || "").trim();
      if (!g) return null;
      try {
        const N = JSON.parse(g);
        if (N && typeof N == "object" && !Array.isArray(N)) {
          const M = Object.keys(N).length;
          return {
            raw: g,
            formatted: JSON.stringify(N, null, 2),
            summary: M > 0 ? `ComfyUI 工作流（${M} 节点）` : "ComfyUI 工作流"
          };
        }
        return {
          raw: g,
          formatted: JSON.stringify(N, null, 2),
          summary: "ComfyUI 工作流"
        };
      } catch {
        return {
          raw: g,
          formatted: g,
          summary: g.length > 64 ? "ComfyUI 工作流" : g
        };
      }
    }), T = ce(() => {
      var g;
      const h = w.value;
      return h ? h.backendType === "comfyui" ? ((g = z.value) == null ? void 0 : g.summary) ?? "ComfyUI 工作流" : (h.modelOrWorkflow || "").trim() || "未记录" : "未记录";
    }), U = ce(() => {
      const h = w.value;
      return !h || !h.width || !h.height ? "未记录" : `${h.width} × ${h.height}`;
    }), H = ce(() => {
      var g;
      const h = (g = w.value) == null ? void 0 : g.seed;
      return h !== void 0 ? String(h) : "未记录";
    }), j = ce(() => {
      var g;
      const h = (g = w.value) == null ? void 0 : g.durationMs;
      return h === void 0 || !Number.isFinite(h) ? "" : h >= 1e3 ? `${(h / 1e3).toFixed(1)}s` : `${Math.round(h)}ms`;
    }), O = ce(() => {
      var M;
      const h = (M = w.value) == null ? void 0 : M.createdAt;
      if (!h) return "";
      const g = new Date(h);
      if (Number.isNaN(g.getTime())) return "";
      const N = (I) => String(I).padStart(2, "0");
      return `${g.getFullYear()}-${N(g.getMonth() + 1)}-${N(g.getDate())} ${N(g.getHours())}:${N(g.getMinutes())}`;
    }), L = ce(() => {
      var h, g;
      return ((g = (h = w.value) == null ? void 0 : h.paramsSnapshot) == null ? void 0 : g.naiParams) ?? null;
    }), q = ce(() => {
      if (bi.value) return bi.value;
      const h = rt();
      return h ? kt(h) : "";
    }), J = ce(() => {
      const h = $.value;
      if (!h || h.messageId === void 0 || !h.chatId) return !1;
      const g = q.value;
      return !!(g && g === h.chatId);
    }), Y = ce(
      () => V.stylePresets.map((h) => ({
        value: h.id,
        label: h.name,
        thumbnail: h.coverImage
      }))
    ), K = ce(() => [
      ...V.globalCharacters.map((h) => ({
        value: `global:${h.id}`,
        label: `@${h.name}`,
        thumbnail: h.avatarImage,
        group: "全局角色"
      })),
      ...Ne.characters.map((h) => ({
        value: `chat:${h.id}`,
        label: `@${h.name}`,
        thumbnail: h.avatarImage,
        group: "当前聊天"
      }))
    ]);
    function G() {
      return typeof window > "u" || typeof window.matchMedia != "function" ? !0 : !window.matchMedia("(max-width: 767px)").matches;
    }
    function Q(h) {
      const g = [];
      if (h.positive && g.push(`[Positive]
${h.positive}`), h.nl && g.push(`[NL]
${h.nl}`), h.negative && g.push(`[Negative]
${h.negative}`), h.charCaptions && h.charCaptions.length > 0) {
        const N = h.charCaptions.map((M, I) => {
          const te = M.negative ? `
  - ${M.negative}` : "";
          return `#${I + 1} + ${M.positive}${te}`;
        });
        g.push(`[CharCaptions]
${N.join(`
`)}`);
      }
      return g.join(`

`);
    }
    async function S() {
      const h = w.value;
      if (!h) return;
      const g = Q(h.finalPromptSnapshot);
      if (!g) {
        t.warning("没有可复制的提示词");
        return;
      }
      await Zn(g) ? t.success("已复制提示词") : t.error("复制失败");
    }
    async function k() {
      var N;
      const h = (N = w.value) == null ? void 0 : N.seed;
      if (h === void 0) return;
      await Zn(String(h)) ? t.success(`已复制 Seed：${h}`) : t.error("复制失败");
    }
    async function v() {
      const h = z.value;
      if (!h) return;
      await Zn(h.formatted) ? t.success("已复制工作流") : t.error("复制失败");
    }
    function E() {
      const h = w.value;
      if (!h || typeof document > "u") return;
      const g = document.createElement("a");
      g.href = h.path, g.download = h.path.split("/").pop() || `inkframe-${h.id}.png`, g.rel = "noopener", document.body.appendChild(g), g.click(), g.remove();
    }
    function se() {
      var g;
      if (s.value === "style") {
        s.value = null;
        return;
      }
      if (V.stylePresets.length === 0) {
        t.warning("请先创建画风预设");
        return;
      }
      const h = (g = w.value) == null ? void 0 : g.stylePresetId;
      c.value = (h && V.stylePresets.some((N) => N.id === h) ? h : null) ?? V.stylePresets[0].id, s.value = "style";
    }
    function pe() {
      const h = w.value;
      if (!h) return;
      if (!bt(h.path)) {
        t.error("当前图片路径无效，无法设为封面");
        return;
      }
      const g = V.stylePresets.find((M) => M.id === c.value);
      if (!g) {
        t.warning("请选择目标画风预设");
        return;
      }
      const N = g.coverImage;
      if (g.coverImage = h.path, !Me(t)) {
        g.coverImage = N;
        return;
      }
      s.value = null, t.success(`已设为「${g.name}」封面`);
    }
    function B() {
      if (s.value === "char") {
        s.value = null;
        return;
      }
      K.value.length !== 0 && (f.value = K.value[0].value, s.value = "char");
    }
    async function D() {
      const h = w.value;
      if (!h) return;
      if (!bt(h.path)) {
        t.error("当前图片路径无效，无法设为头像");
        return;
      }
      const g = f.value.indexOf(":"), N = g >= 0 ? f.value.slice(0, g) : "global", M = g >= 0 ? f.value.slice(g + 1) : f.value, te = (N === "chat" ? Ne.characters : V.globalCharacters).find((R) => R.id === M);
      if (!te) {
        t.warning("请选择目标角色卡");
        return;
      }
      const de = te.avatarImage;
      if (te.avatarImage = h.path, N === "chat") {
        if (!await Ca(t)) {
          te.avatarImage = de;
          return;
        }
      } else if (!Me(t)) {
        te.avatarImage = de;
        return;
      }
      s.value = null, t.success(`已设为「@${te.name}」头像`);
    }
    async function W() {
      const h = $.value;
      if (h)
        try {
          const g = await Vc(h.id), N = ue.historyEntries.find((M) => M.id === h.id);
          N && (N.starred = g);
        } catch (g) {
          t.error(g instanceof Error ? g.message : "操作失败");
        }
    }
    function ae() {
      var te;
      const h = $.value;
      if (!h || h.messageId === void 0 || typeof document > "u") return;
      const g = rt(), N = g ? kt(g) : "";
      if (!h.chatId || !N || N !== h.chatId) {
        t.info("当前聊天已切换，无法定位原楼层");
        return;
      }
      Jt(), Lr();
      let M = null;
      if (h.annotationId) {
        const de = document.querySelectorAll("[data-inkframe-card-id]");
        for (const R of de)
          if (R.getAttribute("data-inkframe-card-id") === h.annotationId) {
            M = R;
            break;
          }
      }
      if (M || (M = document.querySelector(`#chat .mes[mesid="${h.messageId}"]`)), !M) {
        t.info("当前页面未找到对应楼层");
        return;
      }
      typeof M.scrollIntoView == "function" && M.scrollIntoView({ behavior: "smooth", block: "center" });
      const I = (te = M.shadowRoot) == null ? void 0 : te.querySelector(".ink-card");
      I && (I.classList.remove("ink-card--flash"), I.classList.add("ink-card--flash"), setTimeout(() => I.classList.remove("ink-card--flash"), 1200));
    }
    async function le() {
      const h = $.value;
      if (!(!h || !await n({
        title: "删除历史记录",
        message: "仅移除这条画廊记录，不会删除原图文件。",
        confirmText: "确认删除",
        danger: !0
      })))
        try {
          await Av(h.id), zv(h.id), t.success("已删除记录");
        } catch (N) {
          t.error(N instanceof Error ? N.message : "删除失败");
        }
    }
    function he(h) {
      h.target === h.currentTarget && Jt();
    }
    function ke(h) {
      const g = h.touches[0];
      g && (o.value = { x: g.clientX, y: g.clientY });
    }
    function Ie(h) {
      if (!o.value || !C.value) {
        o.value = null;
        return;
      }
      const g = h.changedTouches[0];
      if (!g) {
        o.value = null;
        return;
      }
      const N = g.clientX - o.value.x, M = g.clientY - o.value.y;
      o.value = null, Math.abs(N) >= 48 && Math.abs(N) > Math.abs(M) * 1.2 && Xi(N < 0 ? 1 : -1);
    }
    function _e(h) {
      mt.value || ue.open && (Aa(h) || (h.key === "Escape" ? (h.preventDefault(), h.stopPropagation(), Jt()) : h.key === "ArrowLeft" ? (h.preventDefault(), h.stopPropagation(), Xi(-1)) : h.key === "ArrowRight" && (h.preventDefault(), h.stopPropagation(), Xi(1))));
    }
    function Oe() {
      typeof window < "u" && window.addEventListener("keydown", _e, !0);
    }
    function Xe() {
      typeof window < "u" && window.removeEventListener("keydown", _e, !0);
    }
    return fn(
      [() => ue.open, () => ue.mode],
      ([h, g]) => {
        s.value = null, a.value = !1, r.value = !1, h ? (i.value = g === "history" ? G() : !1, Oe()) : (i.value = !1, Xe());
      },
      { immediate: !0 }
    ), fn(
      () => {
        var h;
        return (h = w.value) == null ? void 0 : h.id;
      },
      () => {
        r.value = !1, a.value = !1, s.value = null;
      }
    ), ii(() => {
      Xe();
    }), (h, g) => m(ue).open && w.value ? (_(), A("div", {
      key: 0,
      class: "ink-lightbox-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "插图全屏灯箱",
      "data-ink-lightbox": "",
      "data-ink-lightbox-mode": m(ue).mode
    }, [
      d("header", Nb, [
        d("div", Ob, [
          d("span", zb, F(y.value + 1) + " / " + F(p.value), 1),
          w.value.quote ? (_(), A("span", {
            key: 0,
            class: "ink-lightbox-quote",
            title: w.value.quote
          }, F(w.value.quote), 9, Lb)) : Z("", !0)
        ]),
        d("div", Rb, [
          l.value && $.value ? (_(), A("button", {
            key: 0,
            type: "button",
            class: me(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--starred": $.value.starred }]),
            "data-ink-action": "toggle-star",
            title: $.value.starred ? "取消收藏" : "收藏",
            "aria-label": $.value.starred ? "取消收藏" : "收藏",
            onClick: W
          }, [
            b(m(ie), {
              name: $.value.starred ? "star-filled" : "star",
              size: 15
            }, null, 8, ["name"])
          ], 10, Db)) : Z("", !0),
          l.value && J.value ? (_(), A("button", {
            key: 1,
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "locate-floor",
            title: "定位原楼层",
            onClick: ae
          }, [
            b(m(ie), {
              name: "external-link",
              size: 14
            }),
            g[11] || (g[11] = d("span", null, "定位楼层", -1))
          ])) : Z("", !0),
          d("button", {
            type: "button",
            class: me(["ink-lightbox-icon-btn", { "ink-lightbox-icon-btn--active": i.value }]),
            "data-ink-action": "toggle-drawer",
            "aria-expanded": i.value ? "true" : "false",
            title: "参数与提示词",
            onClick: g[0] || (g[0] = (N) => i.value = !i.value)
          }, [
            b(m(ie), {
              name: "info",
              size: 15
            }),
            g[12] || (g[12] = d("span", null, "参数", -1))
          ], 10, Ub),
          d("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "download",
            title: "下载原图",
            "aria-label": "下载原图",
            onClick: E
          }, [
            b(m(ie), {
              name: "download",
              size: 15
            })
          ]),
          l.value ? (_(), A("button", {
            key: 2,
            type: "button",
            class: "ink-lightbox-icon-btn ink-lightbox-icon-btn--danger",
            "data-ink-action": "delete-history",
            title: "删除记录",
            "aria-label": "删除记录",
            onClick: le
          }, [
            b(m(ie), {
              name: "trash",
              size: 15
            })
          ])) : Z("", !0),
          d("button", {
            type: "button",
            class: "ink-lightbox-icon-btn",
            "data-ink-action": "close",
            title: "关闭 (Esc)",
            "aria-label": "关闭灯箱",
            onClick: g[1] || (g[1] = //@ts-ignore
            (...N) => m(Jt) && m(Jt)(...N))
          }, [
            b(m(ie), {
              name: "close",
              size: 16
            })
          ])
        ])
      ]),
      d("div", Vb, [
        d("div", {
          class: "ink-lightbox-stage",
          "data-ink-lightbox-stage": "",
          onClick: he,
          onTouchstartPassive: ke,
          onTouchendPassive: Ie
        }, [
          C.value ? (_(), A("button", {
            key: 0,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--prev",
            "data-ink-action": "prev",
            title: "上一张 (←)",
            "aria-label": "上一张",
            onClick: g[2] || (g[2] = Ge((N) => m(Xi)(-1), ["stop"]))
          }, [
            b(m(ie), {
              name: "chevron-left",
              size: 20
            })
          ])) : Z("", !0),
          r.value ? (_(), A("div", Hb, [
            b(m(ie), {
              name: "image",
              size: 32
            }),
            g[13] || (g[13] = d("span", null, "原图已移除或无法加载", -1))
          ])) : (_(), A("img", {
            key: 1,
            class: "ink-lightbox-img",
            src: w.value.path,
            alt: w.value.quote || "插图预览",
            onError: g[3] || (g[3] = (N) => r.value = !0)
          }, null, 40, jb)),
          C.value ? (_(), A("button", {
            key: 3,
            type: "button",
            class: "ink-lightbox-nav ink-lightbox-nav--next",
            "data-ink-action": "next",
            title: "下一张 (→)",
            "aria-label": "下一张",
            onClick: g[4] || (g[4] = Ge((N) => m(Xi)(1), ["stop"]))
          }, [
            b(m(ie), {
              name: "chevron-right",
              size: 20
            })
          ])) : Z("", !0)
        ], 32),
        i.value ? (_(), A("aside", Bb, [
          d("div", Fb, [
            g[14] || (g[14] = d("h3", { class: "ink-lightbox-drawer-title" }, "生成参数与提示词", -1)),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "收起参数栏",
              onClick: g[5] || (g[5] = (N) => i.value = !1)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          d("div", Jb, [
            d("div", Wb, [
              d("div", Kb, [
                g[15] || (g[15] = d("span", { class: "ink-lightbox-meta-label" }, "后端", -1)),
                d("span", qb, F(w.value.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
              ]),
              d("div", Gb, [
                g[16] || (g[16] = d("span", { class: "ink-lightbox-meta-label" }, "模型方案", -1)),
                d("span", {
                  class: "ink-lightbox-meta-value",
                  title: w.value.profileName
                }, F(w.value.profileName), 9, Yb)
              ]),
              d("div", Xb, [
                g[17] || (g[17] = d("span", { class: "ink-lightbox-meta-label" }, "模型 / 工作流", -1)),
                d("span", {
                  class: "ink-lightbox-meta-value",
                  title: T.value
                }, F(T.value), 9, Zb)
              ]),
              d("div", Qb, [
                g[18] || (g[18] = d("span", { class: "ink-lightbox-meta-label" }, "画风预设", -1)),
                d("span", {
                  class: "ink-lightbox-meta-value",
                  title: w.value.stylePresetName
                }, F(w.value.stylePresetName), 9, e1)
              ]),
              d("div", t1, [
                g[19] || (g[19] = d("span", { class: "ink-lightbox-meta-label" }, "尺寸", -1)),
                d("span", n1, F(U.value), 1)
              ]),
              d("div", i1, [
                g[20] || (g[20] = d("span", { class: "ink-lightbox-meta-label" }, "Seed", -1)),
                d("div", a1, [
                  d("span", r1, F(H.value), 1),
                  w.value.seed !== void 0 ? (_(), A("button", {
                    key: 0,
                    type: "button",
                    class: "ink-lightbox-mini-btn",
                    "data-ink-action": "copy-seed",
                    title: "复制 Seed",
                    "aria-label": "复制 Seed",
                    onClick: k
                  }, [
                    b(m(ie), {
                      name: "copy",
                      size: 12
                    })
                  ])) : Z("", !0)
                ])
              ]),
              j.value ? (_(), A("div", o1, [
                g[21] || (g[21] = d("span", { class: "ink-lightbox-meta-label" }, "耗时", -1)),
                d("span", s1, F(j.value), 1)
              ])) : Z("", !0),
              O.value ? (_(), A("div", l1, [
                g[22] || (g[22] = d("span", { class: "ink-lightbox-meta-label" }, "生成时间", -1)),
                d("span", d1, F(O.value), 1)
              ])) : Z("", !0)
            ]),
            L.value ? (_(), A("div", c1, [
              g[30] || (g[30] = d("span", { class: "ink-card-preview-label" }, "采样参数", -1)),
              d("div", u1, [
                d("span", f1, [
                  g[23] || (g[23] = d("span", { class: "ink-param-chip-k" }, "Steps", -1)),
                  d("span", p1, F(L.value.steps), 1)
                ]),
                d("span", m1, [
                  g[24] || (g[24] = d("span", { class: "ink-param-chip-k" }, "CFG", -1)),
                  d("span", g1, F(L.value.scale), 1)
                ]),
                d("span", h1, [
                  g[25] || (g[25] = d("span", { class: "ink-param-chip-k" }, "Rescale", -1)),
                  d("span", k1, F(L.value.cfgRescale), 1)
                ]),
                d("span", v1, [
                  g[26] || (g[26] = d("span", { class: "ink-param-chip-k" }, "Sampler", -1)),
                  d("span", b1, F(L.value.sampler), 1)
                ]),
                d("span", y1, [
                  g[27] || (g[27] = d("span", { class: "ink-param-chip-k" }, "Schedule", -1)),
                  d("span", x1, F(L.value.noiseSchedule), 1)
                ]),
                d("span", w1, [
                  g[28] || (g[28] = d("span", { class: "ink-param-chip-k" }, "角色分栏", -1)),
                  d("span", S1, F(L.value.useCharCaptions ? "开启" : "关闭"), 1)
                ]),
                d("span", _1, [
                  g[29] || (g[29] = d("span", { class: "ink-param-chip-k" }, "Variety+", -1)),
                  d("span", C1, F(L.value.varietyBoost ? "开启" : "关闭"), 1)
                ])
              ])
            ])) : Z("", !0),
            z.value ? (_(), A("div", I1, [
              d("div", $1, [
                d("button", {
                  type: "button",
                  class: "ink-card-preview-toggle",
                  "aria-expanded": a.value ? "true" : "false",
                  "data-ink-action": "toggle-workflow",
                  onClick: g[6] || (g[6] = (N) => a.value = !a.value)
                }, [
                  g[31] || (g[31] = d("span", { class: "ink-card-preview-toggle-left" }, [
                    d("span", null, "工作流 JSON")
                  ], -1)),
                  b(m(ie), {
                    name: "chevron-down",
                    size: 14,
                    class: me(["ink-card-preview-chevron", { "ink-card-preview-chevron--open": a.value }])
                  }, null, 8, ["class"])
                ], 8, P1),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  class: "ink-lightbox-workflow-copy",
                  "data-ink-action": "copy-workflow",
                  onClick: v
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "copy",
                      size: 12
                    }),
                    g[32] || (g[32] = d("span", null, "复制工作流", -1))
                  ]),
                  _: 1
                })
              ]),
              a.value ? (_(), A("div", E1, [
                d("pre", T1, F(z.value.formatted), 1)
              ])) : Z("", !0)
            ])) : Z("", !0),
            d("div", A1, [
              d("div", M1, [
                m(V).stylePresets.length > 0 ? (_(), $e(m(oe), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-style",
                  onClick: se
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "palette",
                      size: 13
                    }),
                    g[33] || (g[33] = d("span", null, "设为画风封面", -1))
                  ]),
                  _: 1
                })) : Z("", !0),
                K.value.length > 0 ? (_(), $e(m(oe), {
                  key: 1,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "open-bind-char",
                  onClick: B
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "user",
                      size: 13
                    }),
                    g[34] || (g[34] = d("span", null, "设为角色头像", -1))
                  ]),
                  _: 1
                })) : Z("", !0)
              ]),
              s.value === "style" ? (_(), A("div", N1, [
                b(m(Ze), {
                  modelValue: c.value,
                  "onUpdate:modelValue": g[7] || (g[7] = (N) => c.value = N),
                  size: "sm",
                  options: Y.value,
                  placeholder: "选择画风预设"
                }, null, 8, ["modelValue", "options"]),
                d("div", O1, [
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    onClick: g[8] || (g[8] = (N) => s.value = null)
                  }, {
                    default: ne(() => [...g[35] || (g[35] = [
                      Ce("取消", -1)
                    ])]),
                    _: 1
                  }),
                  b(m(oe), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-style",
                    onClick: pe
                  }, {
                    default: ne(() => [...g[36] || (g[36] = [
                      Ce(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : s.value === "char" ? (_(), A("div", z1, [
                b(m(Ze), {
                  modelValue: f.value,
                  "onUpdate:modelValue": g[9] || (g[9] = (N) => f.value = N),
                  size: "sm",
                  options: K.value,
                  placeholder: "选择角色卡"
                }, null, 8, ["modelValue", "options"]),
                d("div", L1, [
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    onClick: g[10] || (g[10] = (N) => s.value = null)
                  }, {
                    default: ne(() => [...g[37] || (g[37] = [
                      Ce("取消", -1)
                    ])]),
                    _: 1
                  }),
                  b(m(oe), {
                    variant: "primary",
                    size: "sm",
                    "data-ink-action": "confirm-bind-char",
                    onClick: D
                  }, {
                    default: ne(() => [...g[38] || (g[38] = [
                      Ce(" 确认 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ])) : Z("", !0)
            ]),
            w.value.quote ? (_(), A("div", R1, [
              g[39] || (g[39] = d("span", { class: "ink-card-preview-label" }, "触发原句", -1)),
              d("blockquote", D1, F(w.value.quote), 1)
            ])) : Z("", !0),
            d("div", U1, [
              g[40] || (g[40] = d("span", { class: "ink-card-preview-label" }, "Positive", -1)),
              d("pre", V1, F(w.value.finalPromptSnapshot.positive || "（空）"), 1)
            ]),
            w.value.finalPromptSnapshot.nl !== void 0 && w.value.finalPromptSnapshot.nl !== "" ? (_(), A("div", j1, [
              g[41] || (g[41] = d("span", { class: "ink-card-preview-label" }, "NL", -1)),
              d("pre", H1, F(w.value.finalPromptSnapshot.nl), 1)
            ])) : Z("", !0),
            d("div", B1, [
              g[42] || (g[42] = d("span", { class: "ink-card-preview-label" }, "Negative", -1)),
              d("pre", F1, F(w.value.finalPromptSnapshot.negative || "（空）"), 1)
            ]),
            w.value.finalPromptSnapshot.charCaptions && w.value.finalPromptSnapshot.charCaptions.length > 0 ? (_(), A("div", J1, [
              d("span", W1, " 角色分栏 (" + F(w.value.finalPromptSnapshot.charCaptions.length) + ") ", 1),
              (_(!0), A(ve, null, Le(w.value.finalPromptSnapshot.charCaptions, (N, M) => (_(), A("pre", {
                key: M,
                class: "ink-card-preview-code"
              }, "#" + F(M + 1) + " + " + F(N.positive || "（空）") + F(N.negative ? `
    - ${N.negative}` : ""), 1))), 128))
            ])) : Z("", !0)
          ]),
          d("div", K1, [
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "copy-prompt",
              onClick: S
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "copy",
                  size: 13
                }),
                g[43] || (g[43] = d("span", null, "复制提示词", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "drawer-download",
              onClick: E
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "download",
                  size: 13
                }),
                g[44] || (g[44] = d("span", null, "下载原图", -1))
              ]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ])
    ], 8, Mb)) : Z("", !0);
  }
}), G1 = {
  class: "ink-page",
  "data-ink-page": "characters"
}, Y1 = { class: "ink-page-header" }, X1 = { class: "ink-page-actions" }, Z1 = { class: "ink-section-head" }, Q1 = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "角色作用域"
}, ey = ["aria-selected"], ty = { class: "ink-filter-count" }, ny = ["aria-selected"], iy = { class: "ink-filter-count" }, ay = {
  key: 1,
  class: "ink-list"
}, ry = ["data-ink-char-id"], oy = {
  class: "ink-char-avatar",
  "data-ink-char-avatar": ""
}, sy = ["src", "alt", "onError"], ly = { class: "ink-list-main" }, dy = { class: "ink-list-title-line" }, cy = { class: "ink-list-title" }, uy = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, fy = { class: "ink-list-meta" }, py = { key: 0 }, my = { class: "ink-list-mono" }, gy = { class: "ink-list-actions" }, hy = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "character"
}, ky = { class: "ink-editor-head" }, vy = { class: "ink-editor-title" }, by = {
  class: "ink-media-field",
  "data-ink-char-avatar-editor": ""
}, yy = { class: "ink-media-editor-row" }, xy = { class: "ink-media-thumb ink-media-thumb--avatar" }, wy = ["src", "alt"], Sy = {
  key: 1,
  class: "ink-media-thumb-empty"
}, _y = { class: "ink-media-actions" }, Cy = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "char-avatar"
}, Iy = {
  key: 0,
  class: "ink-history-picker-empty"
}, $y = {
  key: 1,
  class: "ink-history-picker-empty"
}, Py = {
  key: 2,
  class: "ink-history-picker-grid"
}, Ey = ["data-ink-picker-entry-id", "onClick"], Ty = ["src", "alt"], Ay = { class: "ink-editor-grid ink-editor-grid--2" }, My = { class: "ink-editor-subblock" }, Ny = { class: "ink-editor-grid ink-editor-grid--2" }, Oy = { class: "ink-editor-subblock" }, zy = { class: "ink-editor-grid ink-editor-grid--2" }, Ly = { class: "ink-editor-foot" }, Ry = /* @__PURE__ */ Be({
  __name: "CharactersPage",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = /* @__PURE__ */ ge("global"), a = ce(
      () => i.value === "global" ? V.globalCharacters : Ne.characters
    ), r = /* @__PURE__ */ ge(null), o = /* @__PURE__ */ ge(null), s = /* @__PURE__ */ ge(!1), c = /* @__PURE__ */ ge(!1), f = /* @__PURE__ */ dt({});
    let l = 0, u = 0;
    function p() {
      return l += 1, l;
    }
    function y(Q) {
      return !!(Q && !f[Q]);
    }
    function $(Q) {
      Q && (f[Q] = !0);
    }
    function w(Q) {
      r.value && (Q && delete f[Q], r.value.avatarImage = Q);
    }
    function C() {
      p(), w(void 0);
    }
    function z(Q) {
      i.value = Q, r.value && r.value.scope !== Q && j();
    }
    function T(Q) {
      const S = /* @__PURE__ */ new Set(), k = [];
      for (const v of Q.split(/[,，]/)) {
        const E = v.trim();
        E && !S.has(E) && (S.add(E), k.push(E));
      }
      return k;
    }
    function U(Q) {
      var S, k, v, E;
      return !!((k = (S = Q.defaultDynamic) == null ? void 0 : S.tags) != null && k.trim() || (E = (v = Q.defaultDynamic) == null ? void 0 : v.natural) != null && E.trim());
    }
    function H() {
      const Q = rt();
      return Q ? kt(Q) : "";
    }
    function j() {
      p(), u = 0, s.value = !1, r.value = null, c.value = !1;
    }
    function O() {
      var Q;
      p(), u = 0, s.value = !1, c.value = !1, r.value = {
        id: Ct("char"),
        isNew: !0,
        scope: i.value,
        chatId: i.value === "chat" ? H() : void 0,
        metadataRef: i.value === "chat" ? (Q = rt()) == null ? void 0 : Q.chatMetadata : void 0,
        name: "",
        aliasesText: "",
        briefNote: "",
        staticTags: "",
        staticNatural: "",
        dynamicTags: "",
        dynamicNatural: ""
      };
    }
    function L(Q) {
      var S, k, v;
      p(), u = 0, s.value = !1, c.value = !1, r.value = {
        id: Q.id,
        isNew: !1,
        scope: i.value,
        chatId: i.value === "chat" ? H() : void 0,
        metadataRef: i.value === "chat" ? (S = rt()) == null ? void 0 : S.chatMetadata : void 0,
        name: Q.name,
        avatarImage: Q.avatarImage,
        aliasesText: Q.aliases.join(", "),
        briefNote: Q.briefNote ?? "",
        staticTags: Q.staticTraits.tags,
        staticNatural: Q.staticTraits.natural,
        dynamicTags: ((k = Q.defaultDynamic) == null ? void 0 : k.tags) ?? "",
        dynamicNatural: ((v = Q.defaultDynamic) == null ? void 0 : v.natural) ?? ""
      };
    }
    async function q(Q) {
      var se, pe, B;
      const S = Q.target, k = (se = S.files) == null ? void 0 : se[0];
      if (S.value = "", !k || !r.value) return;
      const v = r.value.id, E = p();
      u = E, s.value = !0;
      try {
        const D = await cu(k);
        ((pe = r.value) == null ? void 0 : pe.id) === v && E === l && (w(D), t.success("头像已上传"));
      } catch (D) {
        ((B = r.value) == null ? void 0 : B.id) === v && E === l && t.error(`上传失败：${D instanceof Error ? D.message : String(D)}`);
      } finally {
        u === E && (s.value = !1);
      }
    }
    function J() {
      c.value = !c.value, c.value && !pn.value && !Nn.value && Bi().catch(() => {
      });
    }
    function Y(Q) {
      if (!bt(Q)) {
        t.error("图片路径无效");
        return;
      }
      p(), w(Q), c.value = !1;
    }
    async function K() {
      var le;
      const Q = r.value;
      if (!Q) return;
      if (Q.scope === "chat" && (Q.chatId !== void 0 && H() !== Q.chatId || Q.metadataRef !== void 0 && ((le = rt()) == null ? void 0 : le.chatMetadata) !== /* @__PURE__ */ Ee(Q.metadataRef))) {
        j(), t.warning("当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑");
        return;
      }
      const S = Q.name.trim().replace(/^@+/, "");
      if (!S) {
        t.warning("请填写角色名称");
        return;
      }
      const k = Q.dynamicTags.trim(), v = Q.dynamicNatural.trim(), E = !!(k || v), se = Q.briefNote.trim(), pe = Q.avatarImage && bt(Q.avatarImage) ? Q.avatarImage : void 0, B = {
        id: Q.id,
        name: S,
        ...pe ? { avatarImage: pe } : {},
        aliases: T(Q.aliasesText),
        ...se ? { briefNote: se } : {},
        staticTraits: {
          tags: Q.staticTags.trim(),
          natural: Q.staticNatural.trim()
        },
        ...E ? {
          defaultDynamic: {
            ...k ? { tags: k } : {},
            ...v ? { natural: v } : {}
          }
        } : {}
      }, D = Q.scope === "global" ? V.globalCharacters : Ne.characters, W = D.findIndex((he) => he.id === B.id), ae = W >= 0 ? JSON.parse(JSON.stringify(D[W])) : null;
      if (W >= 0 ? D.splice(W, 1, B) : D.push(B), Q.scope === "global") {
        if (!Me(t)) {
          if (ae && W >= 0) D.splice(W, 1, ae);
          else if (W === -1) {
            const he = D.findIndex((ke) => ke.id === B.id);
            he >= 0 && D.splice(he, 1);
          }
          return;
        }
        t.success(`已保存「@${B.name}」`);
      } else
        await Ca(t) && t.success(`已保存「@${B.name}」`);
      j();
    }
    async function G(Q) {
      var E;
      if (!await n({
        title: "删除角色卡",
        message: `确定删除「@${Q.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const k = i.value === "global" ? V.globalCharacters : Ne.characters, v = k.findIndex((se) => se.id === Q.id);
      v >= 0 && k.splice(v, 1), ((E = r.value) == null ? void 0 : E.id) === Q.id && j(), i.value === "global" ? Me(t) && t.success(`已删除「@${Q.name}」`) : await Ca(t) && t.success(`已删除「@${Q.name}」`);
    }
    return ii(() => {
      p(), u = 0, s.value = !1;
    }), (Q, S) => (_(), A("div", G1, [
      d("header", Y1, [
        S[12] || (S[12] = d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "角色卡")
        ], -1)),
        d("div", X1, [
          b(m(oe), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-character",
            onClick: O
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              S[11] || (S[11] = d("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ])
      ]),
      d("div", Z1, [
        d("div", Q1, [
          d("button", {
            type: "button",
            role: "tab",
            class: me(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "global" }]),
            "aria-selected": i.value === "global" ? "true" : "false",
            "data-ink-char-scope": "global",
            onClick: S[0] || (S[0] = (k) => z("global"))
          }, [
            S[13] || (S[13] = d("span", null, "全局", -1)),
            d("span", ty, "(" + F(m(V).globalCharacters.length) + ")", 1)
          ], 10, ey),
          d("button", {
            type: "button",
            role: "tab",
            class: me(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
            "aria-selected": i.value === "chat" ? "true" : "false",
            "data-ink-char-scope": "chat",
            onClick: S[1] || (S[1] = (k) => z("chat"))
          }, [
            S[14] || (S[14] = d("span", null, "当前聊天", -1)),
            d("span", iy, "(" + F(m(Ne).characters.length) + ")", 1)
          ], 10, ny)
        ])
      ]),
      a.value.length === 0 && !r.value ? (_(), $e(m(En), {
        key: 0,
        icon: "user",
        title: i.value === "global" ? "暂无全局角色" : "当前聊天暂无角色覆盖",
        description: i.value === "global" ? "添加常驻角色的外貌特征，生图时用 @角色名 自动展开。" : "为当前聊天覆写角色造型或添加专属角色。"
      }, {
        default: ne(() => [
          b(m(oe), {
            variant: "primary",
            size: "sm",
            onClick: O
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              S[15] || (S[15] = d("span", null, "新建角色", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["title", "description"])) : a.value.length > 0 ? (_(), A("div", ay, [
        (_(!0), A(ve, null, Le(a.value, (k) => {
          var v;
          return _(), A("div", {
            key: k.id,
            class: me(["ink-list-row", { "ink-list-row--editing": ((v = r.value) == null ? void 0 : v.id) === k.id }]),
            "data-ink-char-id": k.id
          }, [
            d("div", oy, [
              y(k.avatarImage) ? (_(), A("img", {
                key: 0,
                src: k.avatarImage,
                alt: k.name,
                loading: "lazy",
                onError: (E) => $(k.avatarImage)
              }, null, 40, sy)) : (_(), $e(m(ie), {
                key: 1,
                name: "user",
                size: 18
              }))
            ]),
            d("div", ly, [
              d("div", dy, [
                d("span", cy, "@" + F(k.name), 1),
                (_(!0), A(ve, null, Le(k.aliases, (E) => (_(), A("span", {
                  key: E,
                  class: "ink-badge ink-badge--muted"
                }, F(E), 1))), 128)),
                U(k) ? (_(), A("span", uy, " 含默认常服 ")) : Z("", !0)
              ]),
              d("div", fy, [
                k.briefNote ? (_(), A("span", py, F(k.briefNote), 1)) : Z("", !0),
                d("span", my, F(k.staticTraits.tags || k.staticTraits.natural || "未填外貌词"), 1)
              ])
            ]),
            d("div", gy, [
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-character",
                onClick: (E) => L(k)
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "edit",
                    size: 13
                  }),
                  S[16] || (S[16] = d("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-character",
                onClick: (E) => G(k)
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "trash",
                    size: 13
                  }),
                  S[17] || (S[17] = d("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, ry);
        }), 128))
      ])) : Z("", !0),
      r.value ? (_(), A("div", hy, [
        d("div", ky, [
          d("h4", vy, F(r.value.isNew ? "新建" : "编辑") + F(r.value.scope === "global" ? "角色" : "当前聊天角色"), 1),
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: j
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        d("div", by, [
          S[21] || (S[21] = d("span", { class: "ink-field-label" }, "头像", -1)),
          d("div", yy, [
            d("div", xy, [
              y(r.value.avatarImage) ? (_(), A("img", {
                key: 0,
                src: r.value.avatarImage,
                alt: r.value.name || "角色头像",
                onError: S[2] || (S[2] = (k) => $(r.value.avatarImage))
              }, null, 40, wy)) : (_(), A("div", Sy, [
                b(m(ie), {
                  name: "user",
                  size: 20
                })
              ]))
            ]),
            d("div", _y, [
              b(m(oe), {
                variant: "secondary",
                size: "sm",
                loading: s.value,
                "data-ink-action": "upload-char-avatar",
                onClick: S[3] || (S[3] = (k) => {
                  var v;
                  return (v = o.value) == null ? void 0 : v.click();
                })
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "upload",
                    size: 13
                  }),
                  S[18] || (S[18] = d("span", null, "上传头像", -1))
                ]),
                _: 1
              }, 8, ["loading"]),
              d("input", {
                ref_key: "avatarUploadInput",
                ref: o,
                type: "file",
                accept: "image/png,image/jpeg,image/webp",
                class: "ink-sr-file-input",
                "data-ink-input": "char-avatar-file",
                onChange: q
              }, null, 544),
              b(m(oe), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "pick-char-avatar",
                onClick: J
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "image",
                    size: 13
                  }),
                  S[19] || (S[19] = d("span", null, "从画廊选择", -1))
                ]),
                _: 1
              }),
              r.value.avatarImage ? (_(), $e(m(oe), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "remove-char-avatar",
                onClick: C
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "trash",
                    size: 13
                  }),
                  S[20] || (S[20] = d("span", null, "移除头像", -1))
                ]),
                _: 1
              })) : Z("", !0)
            ])
          ]),
          c.value ? (_(), A("div", Cy, [
            m(Nn) ? (_(), A("div", Iy, "加载画廊中…")) : m(Ae).length === 0 ? (_(), A("div", $y, " 画廊暂无可用图片 ")) : (_(), A("div", Py, [
              (_(!0), A(ve, null, Le(m(Ae), (k) => (_(), A("button", {
                key: k.id,
                type: "button",
                class: me(["ink-history-picker-item", {
                  "ink-history-picker-item--selected": r.value.avatarImage === k.path
                }]),
                "data-ink-picker-entry-id": k.id,
                onClick: (v) => Y(k.path)
              }, [
                d("img", {
                  src: k.path,
                  alt: k.stylePresetName || "历史图",
                  loading: "lazy"
                }, null, 8, Ty)
              ], 10, Ey))), 128))
            ]))
          ])) : Z("", !0)
        ]),
        d("div", Ay, [
          b(m(Te), {
            modelValue: r.value.name,
            "onUpdate:modelValue": S[4] || (S[4] = (k) => r.value.name = k),
            label: "角色名",
            placeholder: "例如：白露",
            "data-ink-input": "char-name"
          }, null, 8, ["modelValue"]),
          b(m(Te), {
            modelValue: r.value.aliasesText,
            "onUpdate:modelValue": S[5] || (S[5] = (k) => r.value.aliasesText = k),
            label: "别名（逗号分隔）",
            placeholder: "例如：小白, 露露",
            "data-ink-input": "char-aliases"
          }, null, 8, ["modelValue"])
        ]),
        b(m(Te), {
          modelValue: r.value.briefNote,
          "onUpdate:modelValue": S[6] || (S[6] = (k) => r.value.briefNote = k),
          label: "身份备注（可选）",
          placeholder: "例如：书店店主，仅给写词 LLM 参考",
          "data-ink-input": "char-brief"
        }, null, 8, ["modelValue"]),
        d("div", My, [
          S[22] || (S[22] = d("h5", { class: "ink-editor-subtitle" }, "固定外貌", -1)),
          d("div", Ny, [
            b(m(nt), {
              modelValue: r.value.staticTags,
              "onUpdate:modelValue": S[7] || (S[7] = (k) => r.value.staticTags = k),
              label: "标签（NAI / Anima）",
              rows: 3,
              monospace: "",
              placeholder: "1girl, silver long hair, amber eyes",
              "data-ink-input": "char-static-tags"
            }, null, 8, ["modelValue"]),
            b(m(nt), {
              modelValue: r.value.staticNatural,
              "onUpdate:modelValue": S[8] || (S[8] = (k) => r.value.staticNatural = k),
              label: "自然语言（留空回退标签）",
              rows: 3,
              placeholder: "A young woman with long silver hair and amber eyes",
              "data-ink-input": "char-static-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        d("div", Oy, [
          S[23] || (S[23] = d("h5", { class: "ink-editor-subtitle" }, "默认常服（可选，剧情有换装时自动覆盖）", -1)),
          d("div", zy, [
            b(m(nt), {
              modelValue: r.value.dynamicTags,
              "onUpdate:modelValue": S[9] || (S[9] = (k) => r.value.dynamicTags = k),
              label: "标签",
              rows: 2,
              monospace: "",
              placeholder: "white knit sweater, pleated skirt",
              "data-ink-input": "char-dynamic-tags"
            }, null, 8, ["modelValue"]),
            b(m(nt), {
              modelValue: r.value.dynamicNatural,
              "onUpdate:modelValue": S[10] || (S[10] = (k) => r.value.dynamicNatural = k),
              label: "自然语言",
              rows: 2,
              placeholder: "wearing a white knit sweater and pleated skirt",
              "data-ink-input": "char-dynamic-natural"
            }, null, 8, ["modelValue"])
          ])
        ]),
        d("div", Ly, [
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            onClick: j
          }, {
            default: ne(() => [...S[24] || (S[24] = [
              Ce("取消", -1)
            ])]),
            _: 1
          }),
          b(m(oe), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "save-character",
            onClick: K
          }, {
            default: ne(() => [...S[25] || (S[25] = [
              Ce(" 保存 ", -1)
            ])]),
            _: 1
          })
        ])
      ])) : Z("", !0)
    ]));
  }
}), Dy = {
  class: "ink-page",
  "data-ink-page": "connections"
}, Uy = {
  class: "ink-section ink-section--flush",
  "data-ink-section": "llm"
}, Vy = { class: "ink-section-head" }, jy = { class: "ink-section-title" }, Hy = {
  key: 1,
  class: "ink-list"
}, By = ["data-ink-llm-id"], Fy = { class: "ink-list-main" }, Jy = { class: "ink-list-title-line" }, Wy = { class: "ink-list-title" }, Ky = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, qy = { class: "ink-badge ink-badge--muted" }, Gy = { class: "ink-list-meta" }, Yy = {
  key: 0,
  class: "ink-list-mono"
}, Xy = { key: 1 }, Zy = { class: "ink-list-actions" }, Qy = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "llm"
}, ex = { class: "ink-editor-head" }, tx = { class: "ink-editor-title" }, nx = { class: "ink-editor-grid ink-editor-grid--2" }, ix = { class: "ink-field" }, ax = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "LLM 接入模式"
}, rx = {
  key: 0,
  class: "ink-callout ink-callout--info"
}, ox = {
  key: 1,
  class: "ink-editor-grid ink-editor-grid--2"
}, sx = { class: "ink-inline-row" }, lx = { class: "ink-inline-grow" }, dx = { class: "ink-callout-body" }, cx = { class: "ink-editor-grid ink-editor-grid--3" }, ux = { class: "ink-editor-foot" }, fx = {
  class: "ink-section",
  "data-ink-section": "nai"
}, px = { class: "ink-section-head" }, mx = { class: "ink-section-title" }, gx = {
  key: 1,
  class: "ink-list"
}, hx = ["data-ink-nai-id"], kx = { class: "ink-list-main" }, vx = { class: "ink-list-title-line" }, bx = { class: "ink-list-title" }, yx = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, xx = { class: "ink-list-meta" }, wx = { class: "ink-list-mono" }, Sx = { class: "ink-list-actions" }, _x = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "nai"
}, Cx = { class: "ink-editor-head" }, Ix = { class: "ink-editor-title" }, $x = { class: "ink-editor-grid ink-editor-grid--2" }, Px = {
  class: "ink-endpoint-preview",
  "data-ink-nai-resolved": ""
}, Ex = { class: "ink-editor-grid ink-editor-grid--2" }, Tx = { class: "ink-callout ink-callout--warning" }, Ax = { class: "ink-editor-foot" }, Mx = {
  class: "ink-section",
  "data-ink-section": "comfyui"
}, Nx = { class: "ink-section-head" }, Ox = { class: "ink-section-title" }, zx = {
  key: 1,
  class: "ink-list"
}, Lx = ["data-ink-comfy-id"], Rx = { class: "ink-list-main" }, Dx = { class: "ink-list-title-line" }, Ux = { class: "ink-list-title" }, Vx = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, jx = { class: "ink-badge ink-badge--info" }, Hx = { class: "ink-list-meta" }, Bx = { class: "ink-list-mono" }, Fx = { class: "ink-list-actions" }, Jx = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "comfyui"
}, Wx = { class: "ink-editor-head" }, Kx = { class: "ink-editor-title" }, qx = { class: "ink-editor-grid ink-editor-grid--2" }, Gx = { class: "ink-field" }, Yx = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "ComfyUI 连接通道"
}, Xx = { class: "ink-callout-body" }, Zx = { key: 0 }, Qx = { key: 1 }, e0 = { class: "ink-editor-grid ink-editor-grid--2" }, t0 = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, n0 = { class: "ink-editor-foot" }, i0 = /* @__PURE__ */ Be({
  __name: "ConnectionsPage",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = /* @__PURE__ */ ge(0), a = ce(() => V.llmConnections), r = ce(
      () => V.imageConnections.filter((B) => B.type === "nai")
    ), o = ce(
      () => V.imageConnections.filter((B) => B.type === "comfyui")
    );
    function s(B) {
      i.value;
      try {
        return xa(B).length > 0;
      } catch {
        return !1;
      }
    }
    function c(B) {
      try {
        return xa(B);
      } catch {
        return "";
      }
    }
    function f(B) {
      var ae;
      const D = V.profiles.find((le) => le.id === V.activeProfileId);
      if (D && D.backendType === B && D.connectionId)
        return D.connectionId;
      const W = V.profiles.find((le) => le.backendType === B && le.connectionId);
      return W ? W.connectionId : ((ae = V.imageConnections.find((le) => le.type === B)) == null ? void 0 : ae.id) ?? "";
    }
    const l = /* @__PURE__ */ ge(null), u = /* @__PURE__ */ ge([]), p = /* @__PURE__ */ ge(!1), y = /* @__PURE__ */ ge(!1), $ = /* @__PURE__ */ ge(null), w = ce(
      () => u.value.map((B) => ({ value: B, label: B }))
    );
    function C() {
      u.value = [], $.value = null, l.value = {
        id: Ct("llm"),
        isNew: !0,
        name: `提示词渠道 ${V.llmConnections.length + 1}`,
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
    function z(B) {
      u.value = [], $.value = null, l.value = {
        id: B.id,
        isNew: !1,
        name: B.name,
        mode: B.mode,
        baseUrl: B.baseUrl,
        model: B.model,
        secret: c(ci(B.id)),
        stream: B.stream,
        temperature: String(B.temperature),
        maxTokens: String(B.maxTokens),
        timeoutSec: String(Math.max(1, Math.round(B.timeoutMs / 1e3)))
      };
    }
    function T() {
      l.value = null, u.value = [], $.value = null;
    }
    function U(B) {
      const D = Math.max(0, Math.min(2, Number(B.temperature) || 0)), W = Math.max(1, Math.min(1e6, Math.round(Number(B.maxTokens) || 2048))), ae = Math.max(1, Math.min(3600, Math.round(Number(B.timeoutSec) || 120)));
      return {
        id: B.id,
        name: B.name.trim() || "未命名 LLM 渠道",
        mode: B.mode,
        baseUrl: B.baseUrl.trim(),
        model: B.model.trim(),
        stream: B.stream,
        temperature: D,
        maxTokens: W,
        timeoutMs: ae * 1e3
      };
    }
    function H() {
      const B = l.value;
      if (!B) return;
      const D = U(B), W = V.llmConnections.findIndex((le) => le.id === D.id), ae = W >= 0 ? { ...V.llmConnections[W] } : null;
      if (W >= 0 ? V.llmConnections.splice(W, 1, D) : V.llmConnections.push(D), V.activeLlmConnectionId || (V.activeLlmConnectionId = D.id), !Me(t)) {
        if (ae && W >= 0)
          V.llmConnections.splice(W, 1, ae);
        else if (W === -1) {
          const le = V.llmConnections.findIndex((he) => he.id === D.id);
          le >= 0 && V.llmConnections.splice(le, 1);
        }
        return;
      }
      no(ci(D.id), B.secret), i.value += 1, t.success(`已保存提示词渠道「${D.name}」`), T();
    }
    function j(B) {
      V.activeLlmConnectionId = B.id, Me(t) && t.success(`已将「${B.name}」设为默认提示词 LLM`);
    }
    async function O(B) {
      var ae, le;
      if (!await n({
        title: "删除提示词 LLM 渠道",
        message: `确定删除「${B.name}」吗？同时会清理本机保存的对应 API 密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const W = V.llmConnections.findIndex((he) => he.id === B.id);
      W >= 0 && V.llmConnections.splice(W, 1), gl(ci(B.id)), i.value += 1, V.activeLlmConnectionId === B.id && (V.activeLlmConnectionId = ((ae = V.llmConnections[0]) == null ? void 0 : ae.id) ?? ""), ((le = l.value) == null ? void 0 : le.id) === B.id && T(), Me(t) && t.success(`已删除提示词渠道「${B.name}」并清理本机密钥`);
    }
    async function L() {
      const B = l.value;
      if (B) {
        p.value = !0, $.value = null;
        try {
          const D = await eu({
            connection: U(B),
            secret: B.secret.trim()
          });
          u.value = D, D.length > 0 && !B.model.trim() && (B.model = D[0]), t.success(`已拉取 ${D.length} 个可用模型`);
        } catch (D) {
          const W = D instanceof Error ? D.message : String(D);
          t.error(`拉取模型失败：${W}`);
        } finally {
          p.value = !1;
        }
      }
    }
    async function q() {
      const B = l.value;
      if (B) {
        y.value = !0, $.value = null;
        try {
          const D = await Gv({
            connection: U(B),
            secret: B.secret.trim()
          });
          u.value = D.models;
          const W = `连通正常（发现 ${D.models.length} 个模型）`;
          $.value = { ok: !0, message: W }, t.success(W);
        } catch (D) {
          const W = D instanceof Error ? D.message : String(D);
          $.value = { ok: !1, message: W }, t.error(`连通性测试失败：${W}`);
        } finally {
          y.value = !1;
        }
      }
    }
    const J = /* @__PURE__ */ ge(null), Y = ce(() => {
      const B = J.value;
      if (!B) return { ok: !0, text: "" };
      if (!B.endpoint.trim())
        return { ok: !1, text: "请输入 HTTP(S) 站点地址" };
      try {
        return { ok: !0, text: lc({
          id: B.id,
          type: "nai",
          name: B.name,
          endpoint: B.endpoint.trim(),
          autoAppendPath: B.autoAppendPath,
          timeoutMs: 12e4
        }) };
      } catch (D) {
        return { ok: !1, text: D instanceof Error ? D.message : "地址格式无效" };
      }
    });
    function K() {
      J.value = {
        id: Ct("nai"),
        isNew: !0,
        name: `NovelAI 站点 ${r.value.length + 1}`,
        endpoint: "https://image.novelai.net",
        autoAppendPath: !0,
        secret: "",
        timeoutSec: "120"
      };
    }
    function G(B) {
      J.value = {
        id: B.id,
        isNew: !1,
        name: B.name,
        endpoint: B.endpoint,
        autoAppendPath: B.autoAppendPath,
        secret: c(Wn(B.id)),
        timeoutSec: String(Math.max(1, Math.round(B.timeoutMs / 1e3)))
      };
    }
    function Q() {
      const B = J.value;
      if (!B) return;
      const D = Math.max(1, Math.min(3600, Math.round(Number(B.timeoutSec) || 120))), W = {
        id: B.id,
        type: "nai",
        name: B.name.trim() || "未命名 NovelAI 站点",
        endpoint: B.endpoint.trim(),
        autoAppendPath: B.autoAppendPath,
        timeoutMs: D * 1e3
      }, ae = V.imageConnections.findIndex((he) => he.id === W.id), le = ae >= 0 ? { ...V.imageConnections[ae] } : null;
      if (ae >= 0 ? V.imageConnections.splice(ae, 1, W) : V.imageConnections.push(W), !Me(t)) {
        if (le && ae >= 0)
          V.imageConnections.splice(ae, 1, le);
        else if (ae === -1) {
          const he = V.imageConnections.findIndex((ke) => ke.id === W.id);
          he >= 0 && V.imageConnections.splice(he, 1);
        }
        return;
      }
      no(Wn(W.id), B.secret), i.value += 1, t.success(`已保存 NovelAI 站点「${W.name}」`), J.value = null;
    }
    const S = /* @__PURE__ */ ge(null);
    function k() {
      S.value = {
        id: Ct("comfy"),
        isNew: !0,
        name: `ComfyUI 服务器 ${o.value.length + 1}`,
        channel: "st_proxy",
        endpoint: "http://127.0.0.1:8188",
        authHeaderName: "",
        secret: "",
        timeoutSec: "120"
      };
    }
    function v(B) {
      S.value = {
        id: B.id,
        isNew: !1,
        name: B.name,
        channel: B.channel,
        endpoint: B.endpoint,
        authHeaderName: B.authHeaderName ?? "",
        secret: c(Kn(B.id)),
        timeoutSec: String(Math.max(1, Math.round(B.timeoutMs / 1e3)))
      };
    }
    function E() {
      const B = S.value;
      if (!B) return;
      const D = Math.max(1, Math.min(3600, Math.round(Number(B.timeoutSec) || 120))), W = B.channel === "direct" ? B.authHeaderName.trim() : "", ae = {
        id: B.id,
        type: "comfyui",
        name: B.name.trim() || "未命名 ComfyUI 服务器",
        channel: B.channel,
        endpoint: B.endpoint.trim(),
        ...W ? { authHeaderName: W } : {},
        timeoutMs: D * 1e3
      }, le = V.imageConnections.findIndex((ke) => ke.id === ae.id), he = le >= 0 ? { ...V.imageConnections[le] } : null;
      if (le >= 0 ? V.imageConnections.splice(le, 1, ae) : V.imageConnections.push(ae), !Me(t)) {
        if (he && le >= 0)
          V.imageConnections.splice(le, 1, he);
        else if (le === -1) {
          const ke = V.imageConnections.findIndex((Ie) => Ie.id === ae.id);
          ke >= 0 && V.imageConnections.splice(ke, 1);
        }
        return;
      }
      no(Kn(ae.id), B.channel === "direct" ? B.secret : ""), i.value += 1, t.success(`已保存 ComfyUI 连接「${ae.name}」`), S.value = null;
    }
    function se(B) {
      const D = V.profiles.find((ae) => ae.id === V.activeProfileId), W = D && D.backendType === B.type ? D : V.profiles.find((ae) => ae.backendType === B.type);
      if (W)
        W.connectionId = B.id;
      else {
        const ae = V.imageConnections.findIndex((le) => le.id === B.id);
        if (ae > 0) {
          const [le] = V.imageConnections.splice(ae, 1);
          le && V.imageConnections.unshift(le);
        }
      }
      Me(t) && t.success(
        W ? `已将「${B.name}」设为默认，并绑定至方案「${W.name}」` : `已将「${B.name}」设为默认连接`
      );
    }
    async function pe(B) {
      var he, ke, Ie;
      const D = B.type === "nai" ? "NovelAI 站点" : "ComfyUI 服务器";
      if (!await n({
        title: `删除${D}`,
        message: `确定删除「${B.name}」吗？同时会清理本机保存的对应密钥。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const ae = V.imageConnections.findIndex((_e) => _e.id === B.id);
      ae >= 0 && V.imageConnections.splice(ae, 1), gl(B.type === "nai" ? Wn(B.id) : Kn(B.id)), i.value += 1;
      const le = ((he = V.imageConnections.find((_e) => _e.type === B.type)) == null ? void 0 : he.id) ?? "";
      for (const _e of V.profiles)
        _e.backendType === B.type && _e.connectionId === B.id && (_e.connectionId = le);
      B.type === "nai" && ((ke = J.value) == null ? void 0 : ke.id) === B.id && (J.value = null), B.type === "comfyui" && ((Ie = S.value) == null ? void 0 : Ie.id) === B.id && (S.value = null), Me(t) && t.success(`已删除「${B.name}」并清理本机密钥`);
    }
    return (B, D) => (_(), A("div", Dy, [
      D[58] || (D[58] = d("header", { class: "ink-page-header" }, [
        d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "API 连接")
        ])
      ], -1)),
      d("section", Uy, [
        d("div", Vy, [
          d("h3", jy, [
            b(m(ie), {
              name: "sparkles",
              size: 15
            }),
            D[27] || (D[27] = d("span", null, "提示词 LLM", -1))
          ]),
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-llm",
            onClick: C
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              D[28] || (D[28] = d("span", null, "新建渠道", -1))
            ]),
            _: 1
          })
        ]),
        a.value.length === 0 && !l.value ? (_(), $e(m(En), {
          key: 0,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词 LLM 渠道"
        }, {
          default: ne(() => [
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: C
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                D[29] || (D[29] = d("span", null, "新建渠道", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : a.value.length > 0 ? (_(), A("div", Hy, [
          (_(!0), A(ve, null, Le(a.value, (W) => {
            var ae;
            return _(), A("div", {
              key: W.id,
              class: me(["ink-list-row", { "ink-list-row--editing": ((ae = l.value) == null ? void 0 : ae.id) === W.id }]),
              "data-ink-llm-id": W.id
            }, [
              d("div", Fy, [
                d("div", Jy, [
                  d("span", Wy, F(W.name), 1),
                  m(V).activeLlmConnectionId === W.id ? (_(), A("span", Ky, " 当前默认 ")) : Z("", !0),
                  d("span", qy, F(W.mode === "st_main" ? "跟随酒馆主 API" : "自定义反代"), 1),
                  W.mode === "custom" ? (_(), A("span", {
                    key: 1,
                    class: me([
                      "ink-badge",
                      s(m(ci)(W.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, F(s(m(ci)(W.id)) ? "已存本机密钥" : "未填密钥"), 3)) : Z("", !0)
                ]),
                d("div", Gy, [
                  W.mode === "custom" ? (_(), A("span", Yy, F(W.baseUrl || "未填 Base URL"), 1)) : Z("", !0),
                  W.model ? (_(), A("span", Xy, "模型：" + F(W.model), 1)) : Z("", !0),
                  d("span", null, F(W.stream ? "流式收齐" : "非流式"), 1),
                  d("span", null, "超时 " + F(Math.round(W.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              d("div", Zy, [
                m(V).activeLlmConnectionId !== W.id ? (_(), $e(m(oe), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-llm",
                  onClick: (le) => j(W)
                }, {
                  default: ne(() => [...D[30] || (D[30] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Z("", !0),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm",
                  onClick: (le) => z(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "edit",
                      size: 13
                    }),
                    D[31] || (D[31] = d("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm",
                  onClick: (le) => O(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "trash",
                      size: 13
                    }),
                    D[32] || (D[32] = d("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, By);
          }), 128))
        ])) : Z("", !0),
        l.value ? (_(), A("div", Qy, [
          d("div", ex, [
            d("h4", tx, F(l.value.isNew ? "新建提示词 LLM 渠道" : "编辑提示词 LLM 渠道"), 1),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: T
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          d("div", nx, [
            b(m(Te), {
              modelValue: l.value.name,
              "onUpdate:modelValue": D[0] || (D[0] = (W) => l.value.name = W),
              label: "渠道名称",
              placeholder: "例如：DeepSeek / Claude 反代"
            }, null, 8, ["modelValue"]),
            d("div", ix, [
              D[33] || (D[33] = d("span", { class: "ink-field-label" }, "接入模式", -1)),
              d("div", ax, [
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": l.value.mode === "custom" }]),
                  "data-ink-llm-mode": "custom",
                  onClick: D[1] || (D[1] = (W) => l.value.mode = "custom")
                }, " 自定义 OpenAI 兼容反代 ", 2),
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": l.value.mode === "st_main" }]),
                  "data-ink-llm-mode": "st_main",
                  onClick: D[2] || (D[2] = (W) => l.value.mode = "st_main")
                }, " 跟随酒馆主 API ", 2)
              ])
            ])
          ]),
          l.value.mode === "st_main" ? (_(), A("div", rx, [
            b(m(ie), {
              name: "info",
              size: 15,
              class: "ink-callout-icon"
            }),
            D[34] || (D[34] = d("div", { class: "ink-callout-body" }, [
              d("span", null, "仅复用酒馆主 API 连接与鉴权，不携带主聊天记录。")
            ], -1))
          ])) : (_(), A("div", ox, [
            b(m(Te), {
              modelValue: l.value.baseUrl,
              "onUpdate:modelValue": D[3] || (D[3] = (W) => l.value.baseUrl = W),
              type: "url",
              label: "Base URL（OpenAI 兼容地址）",
              placeholder: "https://api.example.com/v1",
              "data-ink-input": "llm-base-url"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: l.value.secret,
              "onUpdate:modelValue": D[4] || (D[4] = (W) => l.value.secret = W),
              type: "password",
              label: "API Key（本机保存）",
              placeholder: "sk-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "llm-secret"
            }, null, 8, ["modelValue"])
          ])),
          d("div", sx, [
            d("div", lx, [
              b(m(Te), {
                modelValue: l.value.model,
                "onUpdate:modelValue": D[5] || (D[5] = (W) => l.value.model = W),
                label: "模型名称",
                placeholder: "例如：gpt-4o-mini / claude-sonnet-4-5",
                "data-ink-input": "llm-model"
              }, null, 8, ["modelValue"])
            ]),
            b(m(oe), {
              variant: "secondary",
              size: "md",
              loading: p.value,
              "data-ink-action": "fetch-llm-models",
              onClick: L
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "refresh",
                  size: 14
                }),
                D[35] || (D[35] = d("span", null, "拉取模型", -1))
              ]),
              _: 1
            }, 8, ["loading"]),
            b(m(oe), {
              variant: "secondary",
              size: "md",
              loading: y.value,
              "data-ink-action": "test-llm",
              onClick: q
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "check",
                  size: 14
                }),
                D[36] || (D[36] = d("span", null, "连通性测试", -1))
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          w.value.length > 0 ? (_(), $e(m(Ze), {
            key: 2,
            "model-value": l.value.model,
            options: w.value,
            label: "从已拉取列表快速选择模型",
            placeholder: "选择一个模型...",
            "onUpdate:modelValue": D[6] || (D[6] = (W) => {
              l.value && (l.value.model = String(W));
            })
          }, null, 8, ["model-value", "options"])) : Z("", !0),
          $.value ? (_(), A("div", {
            key: 3,
            class: me(["ink-callout", $.value.ok ? "ink-callout--accent" : "ink-callout--danger"]),
            "data-ink-llm-test-result": ""
          }, [
            b(m(ie), {
              name: $.value.ok ? "check" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            d("div", dx, [
              d("span", null, F($.value.message), 1)
            ])
          ], 2)) : Z("", !0),
          b(m(Ni), {
            modelValue: l.value.stream,
            "onUpdate:modelValue": D[7] || (D[7] = (W) => l.value.stream = W),
            label: "流式接收响应",
            description: "推荐开启，减少网关超时"
          }, null, 8, ["modelValue"]),
          d("div", cx, [
            b(m(Te), {
              modelValue: l.value.temperature,
              "onUpdate:modelValue": D[8] || (D[8] = (W) => l.value.temperature = W),
              type: "number",
              label: "温度 (Temperature)",
              min: 0,
              max: 2,
              step: "0.1"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: l.value.maxTokens,
              "onUpdate:modelValue": D[9] || (D[9] = (W) => l.value.maxTokens = W),
              type: "number",
              label: "最大输出 Token",
              min: 1,
              max: 1e6,
              step: "128"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: l.value.timeoutSec,
              "onUpdate:modelValue": D[10] || (D[10] = (W) => l.value.timeoutSec = W),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          d("div", ux, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: T
            }, {
              default: ne(() => [...D[37] || (D[37] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm",
              onClick: H
            }, {
              default: ne(() => [...D[38] || (D[38] = [
                Ce(" 保存渠道 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ]),
      d("section", fx, [
        d("div", px, [
          d("h3", mx, [
            b(m(ie), {
              name: "image",
              size: 15
            }),
            D[39] || (D[39] = d("span", null, "NovelAI", -1))
          ]),
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-nai",
            onClick: K
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              D[40] || (D[40] = d("span", null, "新建站点", -1))
            ]),
            _: 1
          })
        ]),
        r.value.length === 0 && !J.value ? (_(), $e(m(En), {
          key: 0,
          compact: "",
          icon: "image",
          title: "暂无 NovelAI 站点"
        }, {
          default: ne(() => [
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: K
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                D[41] || (D[41] = d("span", null, "新建站点", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : r.value.length > 0 ? (_(), A("div", gx, [
          (_(!0), A(ve, null, Le(r.value, (W) => {
            var ae;
            return _(), A("div", {
              key: W.id,
              class: me(["ink-list-row", { "ink-list-row--editing": ((ae = J.value) == null ? void 0 : ae.id) === W.id }]),
              "data-ink-nai-id": W.id
            }, [
              d("div", kx, [
                d("div", vx, [
                  d("span", bx, F(W.name), 1),
                  f("nai") === W.id ? (_(), A("span", yx, " 默认 ")) : Z("", !0),
                  d("span", {
                    class: me([
                      "ink-badge",
                      s(m(Wn)(W.id)) ? "ink-badge--success" : "ink-badge--warning"
                    ])
                  }, F(s(m(Wn)(W.id)) ? "已存本机密钥" : "未填密钥"), 3)
                ]),
                d("div", xx, [
                  d("span", wx, F(W.endpoint), 1),
                  d("span", null, F(W.autoAppendPath ? "自动补全路径" : "使用完整路径"), 1),
                  d("span", null, "超时 " + F(Math.round(W.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              d("div", Sx, [
                f("nai") !== W.id ? (_(), $e(m(oe), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-nai",
                  onClick: (le) => se(W)
                }, {
                  default: ne(() => [...D[42] || (D[42] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Z("", !0),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-nai",
                  onClick: (le) => G(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "edit",
                      size: 13
                    }),
                    D[43] || (D[43] = d("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-nai",
                  onClick: (le) => pe(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "trash",
                      size: 13
                    }),
                    D[44] || (D[44] = d("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, hx);
          }), 128))
        ])) : Z("", !0),
        J.value ? (_(), A("div", _x, [
          d("div", Cx, [
            d("h4", Ix, F(J.value.isNew ? "新建 NovelAI 站点" : "编辑 NovelAI 站点"), 1),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: D[11] || (D[11] = (W) => J.value = null)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          d("div", $x, [
            b(m(Te), {
              modelValue: J.value.name,
              "onUpdate:modelValue": D[12] || (D[12] = (W) => J.value.name = W),
              label: "站点名称",
              placeholder: "例如：NovelAI 官方 / 第三方反代站"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: J.value.endpoint,
              "onUpdate:modelValue": D[13] || (D[13] = (W) => J.value.endpoint = W),
              type: "url",
              label: "站点地址",
              placeholder: "https://image.novelai.net",
              "data-ink-input": "nai-endpoint"
            }, null, 8, ["modelValue"])
          ]),
          b(m(Ni), {
            modelValue: J.value.autoAppendPath,
            "onUpdate:modelValue": D[14] || (D[14] = (W) => J.value.autoAppendPath = W),
            label: "自动补全 /ai/generate-image"
          }, null, 8, ["modelValue"]),
          d("div", Px, [
            D[45] || (D[45] = d("span", { class: "ink-endpoint-preview-label" }, "实际请求地址预览", -1)),
            d("span", {
              class: me(
                Y.value.ok ? "ink-endpoint-preview-url" : "ink-endpoint-preview-err"
              )
            }, F(Y.value.text), 3)
          ]),
          d("div", Ex, [
            b(m(Te), {
              modelValue: J.value.secret,
              "onUpdate:modelValue": D[15] || (D[15] = (W) => J.value.secret = W),
              type: "password",
              label: "NovelAI API Key / Persistent Token",
              placeholder: "pst-...",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "nai-secret"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: J.value.timeoutSec,
              "onUpdate:modelValue": D[16] || (D[16] = (W) => J.value.timeoutSec = W),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          d("div", Tx, [
            b(m(ie), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            D[46] || (D[46] = d("div", { class: "ink-callout-body" }, [
              d("span", null, "第三方兼容站由浏览器直连，需目标站点开启 CORS 跨域或同源反代。")
            ], -1))
          ]),
          d("div", Ax, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: D[17] || (D[17] = (W) => J.value = null)
            }, {
              default: ne(() => [...D[47] || (D[47] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-nai",
              onClick: Q
            }, {
              default: ne(() => [...D[48] || (D[48] = [
                Ce(" 保存站点 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ]),
      d("section", Mx, [
        d("div", Nx, [
          d("h3", Ox, [
            b(m(ie), {
              name: "sliders",
              size: 15
            }),
            D[49] || (D[49] = d("span", null, "ComfyUI", -1))
          ]),
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "add-comfy",
            onClick: k
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              D[50] || (D[50] = d("span", null, "新建连接", -1))
            ]),
            _: 1
          })
        ]),
        o.value.length === 0 && !S.value ? (_(), $e(m(En), {
          key: 0,
          compact: "",
          icon: "sliders",
          title: "暂无 ComfyUI 连接"
        }, {
          default: ne(() => [
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: k
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                D[51] || (D[51] = d("span", null, "新建连接", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : o.value.length > 0 ? (_(), A("div", zx, [
          (_(!0), A(ve, null, Le(o.value, (W) => {
            var ae;
            return _(), A("div", {
              key: W.id,
              class: me(["ink-list-row", { "ink-list-row--editing": ((ae = S.value) == null ? void 0 : ae.id) === W.id }]),
              "data-ink-comfy-id": W.id
            }, [
              d("div", Rx, [
                d("div", Dx, [
                  d("span", Ux, F(W.name), 1),
                  f("comfyui") === W.id ? (_(), A("span", Vx, " 默认 ")) : Z("", !0),
                  d("span", jx, F(W.channel === "st_proxy" ? "酒馆代理（免 CORS）" : "浏览器直连"), 1),
                  W.channel === "direct" && W.authHeaderName ? (_(), A("span", {
                    key: 1,
                    class: me([
                      "ink-badge",
                      s(m(Kn)(W.id)) ? "ink-badge--success" : "ink-badge--muted"
                    ])
                  }, F(s(m(Kn)(W.id)) ? `鉴权头 ${W.authHeaderName}` : "未填鉴权值"), 3)) : Z("", !0)
                ]),
                d("div", Hx, [
                  d("span", Bx, F(W.endpoint), 1),
                  d("span", null, "超时 " + F(Math.round(W.timeoutMs / 1e3)) + "s", 1)
                ])
              ]),
              d("div", Fx, [
                f("comfyui") !== W.id ? (_(), $e(m(oe), {
                  key: 0,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "set-default-comfy",
                  onClick: (le) => se(W)
                }, {
                  default: ne(() => [...D[52] || (D[52] = [
                    Ce(" 设为默认 ", -1)
                  ])]),
                  _: 1
                }, 8, ["onClick"])) : Z("", !0),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-comfy",
                  onClick: (le) => v(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "edit",
                      size: 13
                    }),
                    D[53] || (D[53] = d("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-comfy",
                  onClick: (le) => pe(W)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "trash",
                      size: 13
                    }),
                    D[54] || (D[54] = d("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, Lx);
          }), 128))
        ])) : Z("", !0),
        S.value ? (_(), A("div", Jx, [
          d("div", Wx, [
            d("h4", Kx, F(S.value.isNew ? "新建 ComfyUI 服务器" : "编辑 ComfyUI 服务器"), 1),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: D[18] || (D[18] = (W) => S.value = null)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          d("div", qx, [
            b(m(Te), {
              modelValue: S.value.name,
              "onUpdate:modelValue": D[19] || (D[19] = (W) => S.value.name = W),
              label: "连接名称",
              placeholder: "例如：本机 ComfyUI / 远端租卡机"
            }, null, 8, ["modelValue"]),
            d("div", Gx, [
              D[55] || (D[55] = d("span", { class: "ink-field-label" }, "连接通道", -1)),
              d("div", Yx, [
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": S.value.channel === "st_proxy" }]),
                  "data-ink-comfy-channel": "st_proxy",
                  onClick: D[20] || (D[20] = (W) => S.value.channel = "st_proxy")
                }, " 酒馆代理（默认推荐） ", 2),
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": S.value.channel === "direct" }]),
                  "data-ink-comfy-channel": "direct",
                  onClick: D[21] || (D[21] = (W) => S.value.channel = "direct")
                }, " 浏览器直连 ", 2)
              ])
            ])
          ]),
          d("div", {
            class: me(["ink-callout", S.value.channel === "st_proxy" ? "ink-callout--info" : "ink-callout--warning"])
          }, [
            b(m(ie), {
              name: S.value.channel === "st_proxy" ? "info" : "alert",
              size: 15,
              class: "ink-callout-icon"
            }, null, 8, ["name"]),
            d("div", Xx, [
              S.value.channel === "st_proxy" ? (_(), A("span", Zx, " 经酒馆服务端代理转发，无需在 ComfyUI 开启跨域。 ")) : (_(), A("span", Qx, " 需 ComfyUI 开启 --enable-cors-header；取消时按 prompt_id 精准撤回，不误删他人任务。 "))
            ])
          ], 2),
          d("div", e0, [
            b(m(Te), {
              modelValue: S.value.endpoint,
              "onUpdate:modelValue": D[22] || (D[22] = (W) => S.value.endpoint = W),
              type: "url",
              label: "ComfyUI 服务器地址",
              placeholder: "http://127.0.0.1:8188",
              "data-ink-input": "comfy-endpoint"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: S.value.timeoutSec,
              "onUpdate:modelValue": D[23] || (D[23] = (W) => S.value.timeoutSec = W),
              type: "number",
              label: "超时时间（秒）",
              min: 1,
              max: 3600,
              step: "10"
            }, null, 8, ["modelValue"])
          ]),
          S.value.channel === "direct" ? (_(), A("div", t0, [
            b(m(Te), {
              modelValue: S.value.authHeaderName,
              "onUpdate:modelValue": D[24] || (D[24] = (W) => S.value.authHeaderName = W),
              label: "自定义鉴权请求头名称（可选）",
              placeholder: "例如：Authorization 或 X-API-Key",
              "data-ink-input": "comfy-auth-header"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: S.value.secret,
              "onUpdate:modelValue": D[25] || (D[25] = (W) => S.value.secret = W),
              type: "password",
              label: "本机鉴权值（可选）",
              placeholder: "Bearer xxx 或密钥值",
              autocomplete: "off",
              hint: "仅存本机浏览器，不随设置导出",
              "data-ink-input": "comfy-secret"
            }, null, 8, ["modelValue"])
          ])) : Z("", !0),
          d("div", n0, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: D[26] || (D[26] = (W) => S.value = null)
            }, {
              default: ne(() => [...D[56] || (D[56] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-comfy",
              onClick: E
            }, {
              default: ne(() => [...D[57] || (D[57] = [
                Ce(" 保存连接 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ])
    ]));
  }
}), a0 = {
  class: "ink-page",
  "data-ink-page": "debug"
}, r0 = { class: "ink-filter-bar" }, o0 = {
  class: "ink-filter-pills",
  role: "tablist",
  "aria-label": "日志类型筛选"
}, s0 = ["aria-selected", "data-ink-log-filter", "onClick"], l0 = { class: "ink-filter-count" }, d0 = {
  key: 1,
  class: "ink-log-list",
  "data-ink-log-list": ""
}, c0 = ["data-ink-log-id", "data-ink-log-kind", "data-ink-log-status"], u0 = ["aria-expanded", "onClick", "onKeydown"], f0 = { class: "ink-log-summary-main" }, p0 = { class: "ink-log-summary-top" }, m0 = { class: "ink-log-time" }, g0 = {
  key: 0,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, h0 = {
  key: 1,
  class: "ink-badge ink-badge--muted ink-badge--mono"
}, k0 = {
  key: 0,
  class: "ink-log-error-line"
}, v0 = {
  key: 0,
  class: "ink-log-detail",
  "data-ink-log-detail": ""
}, b0 = { class: "ink-kv-grid" }, y0 = { class: "ink-kv-item" }, x0 = { class: "ink-kv-value" }, w0 = { class: "ink-kv-item" }, S0 = { class: "ink-kv-value" }, _0 = { class: "ink-kv-item" }, C0 = { class: "ink-kv-value" }, I0 = {
  key: 0,
  class: "ink-think-block",
  "data-ink-think-block": ""
}, $0 = { class: "ink-think-label" }, P0 = { class: "ink-think-text" }, E0 = { class: "ink-detail-block" }, T0 = { class: "ink-code-block" }, A0 = {
  key: 1,
  class: "ink-detail-block"
}, M0 = { class: "ink-code-block" }, N0 = {
  key: 2,
  class: "ink-detail-block"
}, O0 = { class: "ink-code-block" }, z0 = {
  key: 3,
  class: "ink-detail-block"
}, L0 = { class: "ink-code-block" }, R0 = { class: "ink-kv-grid" }, D0 = { class: "ink-kv-item" }, U0 = { class: "ink-kv-value" }, V0 = { class: "ink-kv-item" }, j0 = { class: "ink-kv-value" }, H0 = { class: "ink-kv-item" }, B0 = { class: "ink-kv-value" }, F0 = {
  key: 0,
  class: "ink-kv-item"
}, J0 = { class: "ink-kv-value" }, W0 = {
  key: 1,
  class: "ink-kv-item"
}, K0 = { class: "ink-kv-value" }, q0 = {
  key: 0,
  class: "ink-detail-block"
}, G0 = { class: "ink-code-block" }, Y0 = {
  key: 1,
  class: "ink-detail-block"
}, X0 = { class: "ink-code-block" }, Z0 = /* @__PURE__ */ Be({
  __name: "DebugLogPage",
  setup(e) {
    const t = On(), n = /* @__PURE__ */ ge("all"), i = /* @__PURE__ */ dt({}), a = ce(() => {
      let $ = 0, w = 0, C = 0;
      for (const z of pt)
        z.kind === "llm" && ($ += 1), z.kind === "image" && (w += 1), z.status === "error" && (C += 1);
      return { all: pt.length, llm: $, image: w, error: C };
    }), r = ce(() => [
      { id: "all", label: "全部", count: a.value.all },
      { id: "llm", label: "LLM 写词", count: a.value.llm },
      { id: "image", label: "生图", count: a.value.image },
      { id: "error", label: "仅报错", count: a.value.error }
    ]), o = ce(() => {
      const $ = [...pt].reverse();
      return n.value === "all" ? $ : n.value === "llm" ? $.filter((w) => w.kind === "llm") : n.value === "image" ? $.filter((w) => w.kind === "image") : $.filter((w) => w.status === "error");
    });
    function s($) {
      i[$] = !i[$];
    }
    function c() {
      Yv();
      for (const $ of Object.keys(i))
        delete i[$];
      t.info("已清空调试日志");
    }
    async function f($) {
      try {
        const w = Xv($.id);
        await Zn(w) ? t.success("已复制脱敏诊断 JSON") : t.error("剪贴板不可用，复制失败");
      } catch (w) {
        t.error(w instanceof Error ? w.message : "导出诊断日志失败");
      }
    }
    function l($) {
      const w = new Date($), C = (z, T = 2) => String(z).padStart(T, "0");
      return `${C(w.getHours())}:${C(w.getMinutes())}:${C(w.getSeconds())}.${C(w.getMilliseconds(), 3)}`;
    }
    function u($) {
      if ($ === void 0) return "";
      if (typeof $ == "string") return $;
      try {
        return JSON.stringify($, null, 2);
      } catch {
        return String($);
      }
    }
    const p = {
      running: "进行中",
      success: "成功",
      cancelled: "已取消",
      error: "失败"
    }, y = {
      running: "ink-badge--info",
      success: "ink-badge--success",
      cancelled: "ink-badge--muted",
      error: "ink-badge--danger"
    };
    return ($, w) => (_(), A("div", a0, [
      w[18] || (w[18] = d("header", { class: "ink-page-header" }, [
        d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "调试日志")
        ])
      ], -1)),
      d("div", r0, [
        d("div", o0, [
          (_(!0), A(ve, null, Le(r.value, (C) => (_(), A("button", {
            key: C.id,
            type: "button",
            role: "tab",
            class: me(["ink-filter-pill", { "ink-filter-pill--active": n.value === C.id }]),
            "aria-selected": n.value === C.id ? "true" : "false",
            "data-ink-log-filter": C.id,
            onClick: (z) => n.value = C.id
          }, [
            d("span", null, F(C.label), 1),
            d("span", l0, F(C.count), 1)
          ], 10, s0))), 128))
        ]),
        b(m(oe), {
          variant: "ghost",
          size: "sm",
          disabled: m(pt).length === 0,
          "data-ink-action": "clear-logs",
          onClick: c
        }, {
          default: ne(() => [
            b(m(ie), {
              name: "trash",
              size: 13
            }),
            w[1] || (w[1] = d("span", null, "清空日志", -1))
          ]),
          _: 1
        }, 8, ["disabled"])
      ]),
      o.value.length === 0 ? (_(), $e(m(En), {
        key: 0,
        icon: "terminal",
        title: m(pt).length === 0 ? "暂无调用日志" : "当前筛选无日志"
      }, null, 8, ["title"])) : (_(), A("div", d0, [
        (_(!0), A(ve, null, Le(o.value, (C) => (_(), A("div", {
          key: C.id,
          class: "ink-log-item",
          "data-ink-log-id": C.id,
          "data-ink-log-kind": C.kind,
          "data-ink-log-status": C.status
        }, [
          d("div", {
            class: "ink-log-summary",
            role: "button",
            tabindex: "0",
            "aria-expanded": i[C.id] ? "true" : "false",
            "data-ink-action": "toggle-log",
            onClick: (z) => s(C.id),
            onKeydown: [
              Gn(Ge((z) => s(C.id), ["prevent"]), ["enter"]),
              Gn(Ge((z) => s(C.id), ["prevent"]), ["space"])
            ]
          }, [
            d("div", f0, [
              d("div", p0, [
                d("span", m0, F(l(C.timestamp)), 1),
                d("span", {
                  class: me(["ink-badge", C.kind === "llm" ? "ink-badge--accent" : "ink-badge--info"])
                }, F(C.kind === "llm" ? "LLM 写词" : "生图"), 3),
                d("span", {
                  class: me(["ink-badge", y[C.status]])
                }, F(p[C.status]), 3),
                C.messageId !== void 0 ? (_(), A("span", g0, " #" + F(C.messageId) + F(C.swipeId !== void 0 ? ` · swipe ${C.swipeId}` : ""), 1)) : Z("", !0),
                C.durationMs !== void 0 ? (_(), A("span", h0, F(C.durationMs) + "ms ", 1)) : Z("", !0),
                C.httpStatus !== void 0 ? (_(), A("span", {
                  key: 2,
                  class: me(["ink-badge ink-badge--mono", C.httpStatus >= 400 ? "ink-badge--danger" : "ink-badge--muted"])
                }, " HTTP " + F(C.httpStatus), 3)) : Z("", !0)
              ]),
              C.errorSummary ? (_(), A("div", k0, F(C.errorSummary), 1)) : Z("", !0)
            ]),
            d("div", {
              class: "ink-log-summary-right",
              onClick: w[0] || (w[0] = Ge(() => {
              }, ["stop"]))
            }, [
              b(m(oe), {
                variant: "secondary",
                size: "sm",
                "data-ink-action": "copy-log-json",
                onClick: (z) => f(C)
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "copy",
                    size: 13
                  }),
                  w[2] || (w[2] = d("span", null, "复制脱敏诊断 JSON", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(m(ie), {
                name: "chevron-down",
                size: 15,
                class: me(["ink-collapse-chevron", { "ink-collapse-chevron--open": i[C.id] }])
              }, null, 8, ["class"])
            ])
          ], 40, u0),
          i[C.id] ? (_(), A("div", v0, [
            C.kind === "llm" && C.llmDetail ? (_(), A(ve, { key: 0 }, [
              d("div", b0, [
                d("div", y0, [
                  w[3] || (w[3] = d("span", { class: "ink-kv-label" }, "请求 URL", -1)),
                  d("span", x0, F(C.llmDetail.url), 1)
                ]),
                d("div", w0, [
                  w[4] || (w[4] = d("span", { class: "ink-kv-label" }, "模型", -1)),
                  d("span", S0, F(C.llmDetail.model || "未记录"), 1)
                ]),
                d("div", _0, [
                  w[5] || (w[5] = d("span", { class: "ink-kv-label" }, "传输模式", -1)),
                  d("span", C0, F(C.llmDetail.stream ? "流式 (SSE)" : "非流式"), 1)
                ])
              ]),
              C.llmDetail.thinkContent ? (_(), A("div", I0, [
                d("span", $0, [
                  b(m(ie), {
                    name: "sparkles",
                    size: 13
                  }),
                  w[6] || (w[6] = d("span", null, "思考模型 <think> 原文（已自动剥离，不影响草稿解析）", -1))
                ]),
                d("pre", P0, F(C.llmDetail.thinkContent), 1)
              ])) : Z("", !0),
              d("div", E0, [
                w[7] || (w[7] = d("span", { class: "ink-detail-label" }, "发送消息 (messages)", -1)),
                d("pre", T0, F(u(C.llmDetail.messages)), 1)
              ]),
              C.llmDetail.rawResponse !== void 0 ? (_(), A("div", A0, [
                w[8] || (w[8] = d("span", { class: "ink-detail-label" }, "模型原始回复 (rawResponse)", -1)),
                d("pre", M0, F(C.llmDetail.rawResponse), 1)
              ])) : Z("", !0),
              C.llmDetail.parsedDraft !== void 0 ? (_(), A("div", N0, [
                w[9] || (w[9] = d("span", { class: "ink-detail-label" }, "解析后的结构化草稿 (parsedDraft)", -1)),
                d("pre", O0, F(u(C.llmDetail.parsedDraft)), 1)
              ])) : Z("", !0),
              C.llmDetail.errorRaw ? (_(), A("div", z0, [
                w[10] || (w[10] = d("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                d("pre", L0, F(C.llmDetail.errorRaw), 1)
              ])) : Z("", !0)
            ], 64)) : C.kind === "image" && C.imageDetail ? (_(), A(ve, { key: 1 }, [
              d("div", R0, [
                d("div", D0, [
                  w[11] || (w[11] = d("span", { class: "ink-kv-label" }, "后端", -1)),
                  d("span", U0, F(C.imageDetail.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1)
                ]),
                d("div", V0, [
                  w[12] || (w[12] = d("span", { class: "ink-kv-label" }, "地址与通道", -1)),
                  d("span", j0, [
                    Ce(F(C.imageDetail.endpoint) + " ", 1),
                    C.imageDetail.channel ? (_(), A(ve, { key: 0 }, [
                      Ce(" (" + F(C.imageDetail.channel === "st_proxy" ? "酒馆代理" : "浏览器直连") + ") ", 1)
                    ], 64)) : Z("", !0)
                  ])
                ]),
                d("div", H0, [
                  w[13] || (w[13] = d("span", { class: "ink-kv-label" }, "模型 / 工作流", -1)),
                  d("span", B0, F(C.imageDetail.modelOrWorkflow || "未记录"), 1)
                ]),
                C.imageDetail.responseFormat ? (_(), A("div", F0, [
                  w[14] || (w[14] = d("span", { class: "ink-kv-label" }, "响应格式", -1)),
                  d("span", J0, F(C.imageDetail.responseFormat), 1)
                ])) : Z("", !0),
                C.imageDetail.savedPath ? (_(), A("div", W0, [
                  w[15] || (w[15] = d("span", { class: "ink-kv-label" }, "落盘路径", -1)),
                  d("span", K0, F(C.imageDetail.savedPath), 1)
                ])) : Z("", !0)
              ]),
              C.imageDetail.payload !== void 0 ? (_(), A("div", q0, [
                w[16] || (w[16] = d("span", { class: "ink-detail-label" }, "实际发送 Payload（已脱敏）", -1)),
                d("pre", G0, F(u(C.imageDetail.payload)), 1)
              ])) : Z("", !0),
              C.imageDetail.errorRaw ? (_(), A("div", Y0, [
                w[17] || (w[17] = d("span", { class: "ink-detail-label" }, "报错原文 (errorRaw)", -1)),
                d("pre", X0, F(C.imageDetail.errorRaw), 1)
              ])) : Z("", !0)
            ], 64)) : Z("", !0)
          ])) : Z("", !0)
        ], 8, c0))), 128))
      ]))
    ]));
  }
}), Q0 = {
  class: "ink-page",
  "data-ink-page": "gallery"
}, ew = { class: "ink-page-header" }, tw = { class: "ink-page-actions" }, nw = {
  key: 0,
  class: "ink-filter-count"
}, iw = { class: "ink-gallery-toolbar" }, aw = { class: "ink-gallery-toolbar-top" }, rw = {
  class: "ink-segmented",
  role: "tablist",
  "aria-label": "画廊范围"
}, ow = ["aria-selected"], sw = { class: "ink-filter-count" }, lw = ["aria-selected"], dw = { class: "ink-filter-count" }, cw = ["aria-selected"], uw = { class: "ink-filter-count" }, fw = { class: "ink-gallery-search" }, pw = { class: "ink-gallery-filters" }, mw = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert"
}, gw = { class: "ink-callout-body" }, hw = {
  key: 1,
  class: "ink-gallery-loading",
  role: "status"
}, kw = {
  key: 3,
  class: "ink-gallery-grid",
  "data-ink-gallery-grid": ""
}, vw = ["data-ink-history-id"], bw = ["onClick", "onKeydown"], yw = ["src", "alt", "onError"], xw = {
  key: 1,
  class: "ink-gallery-broken",
  "data-ink-history-broken": ""
}, ww = {
  key: 2,
  class: "ink-gallery-source-badge"
}, Sw = ["aria-label", "title", "onClick"], _w = { class: "ink-gallery-foot" }, Cw = ["title"], Iw = { class: "ink-gallery-time" }, $w = /* @__PURE__ */ Be({
  __name: "GalleryPage",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = /* @__PURE__ */ ge("all"), a = /* @__PURE__ */ ge("__all__"), r = /* @__PURE__ */ ge("__all__"), o = /* @__PURE__ */ ge("__all__"), s = /* @__PURE__ */ ge(""), c = /* @__PURE__ */ dt({});
    Yo(() => {
      !pn.value && !Nn.value && Bi().catch(() => {
      });
    });
    const f = ce(() => {
      if (bi.value) return bi.value;
      const S = rt();
      return S ? kt(S) : "";
    }), l = ce(() => {
      var k, v;
      const S = /* @__PURE__ */ new Map();
      for (const E of V.stylePresets)
        S.set(E.id, { label: E.name, thumbnail: E.coverImage });
      for (const E of Ae) {
        const se = E.stylePresetId ?? ((k = E.paramsSnapshot) == null ? void 0 : k.stylePresetId);
        !se || S.has(se) || S.set(se, {
          label: E.stylePresetName ?? ((v = E.paramsSnapshot) == null ? void 0 : v.stylePresetName) ?? se
        });
      }
      return [
        { value: "__all__", label: "全部画风" },
        ...Array.from(S.entries()).map(([E, se]) => ({
          value: E,
          label: se.label,
          thumbnail: se.thumbnail
        }))
      ];
    }), u = ce(() => {
      const S = /* @__PURE__ */ new Map();
      for (const k of V.profiles)
        S.set(k.id, k.name);
      for (const k of Ae)
        !k.profileId || S.has(k.profileId) || S.set(k.profileId, k.profileName || k.profileId);
      return [
        { value: "__all__", label: "全部方案" },
        ...Array.from(S.entries()).map(([k, v]) => ({ value: k, label: v }))
      ];
    }), p = [
      { value: "__all__", label: "全部后端" },
      { value: "nai", label: "NovelAI" },
      { value: "comfyui", label: "ComfyUI" }
    ], y = ce(
      () => Ae.reduce((S, k) => S + (k.starred ? 1 : 0), 0)
    ), $ = ce(() => Ae.length - y.value), w = ce(() => {
      const S = f.value;
      return S ? Ae.reduce((k, v) => k + (v.chatId === S ? 1 : 0), 0) : 0;
    }), C = ce(() => {
      const S = new Set(Ae.map((k) => k.id));
      return Object.keys(c).filter((k) => c[k] && S.has(k));
    }), z = ce(() => {
      const S = s.value.trim().toLowerCase(), k = f.value;
      return Ae.filter((v) => {
        var E, se;
        return !(i.value === "starred" && !v.starred || i.value === "chat" && (!k || v.chatId !== k) || a.value !== "__all__" && (v.stylePresetId ?? ((E = v.paramsSnapshot) == null ? void 0 : E.stylePresetId) ?? "") !== a.value || r.value !== "__all__" && v.profileId !== r.value || o.value !== "__all__" && v.backendType !== o.value || S && ![
          v.finalPromptSnapshot.positive,
          v.finalPromptSnapshot.nl ?? "",
          v.finalPromptSnapshot.negative,
          v.quote ?? "",
          v.stylePresetName ?? ((se = v.paramsSnapshot) == null ? void 0 : se.stylePresetName) ?? "",
          v.profileName,
          v.seed !== void 0 ? String(v.seed) : ""
        ].join(`
`).toLowerCase().includes(S));
      });
    }), T = ce(
      () => i.value !== "all" || a.value !== "__all__" || r.value !== "__all__" || o.value !== "__all__" || s.value.trim().length > 0
    );
    function U() {
      i.value = "all", a.value = "__all__", r.value = "__all__", o.value = "__all__", s.value = "";
    }
    function H(S) {
      c[S] = !0;
    }
    function j(S) {
      Ov(z.value, S.id);
    }
    function O(S, k) {
      S.target === S.currentTarget && (S.preventDefault(), j(k));
    }
    async function L(S) {
      try {
        await Vc(S);
      } catch (k) {
        t.error(k instanceof Error ? k.message : "操作失败");
      }
    }
    async function q() {
      const S = C.value;
      if (!(S.length === 0 || !await n({
        title: "清理失效记录",
        message: `确定清理 ${S.length} 条加载失败的记录吗？仅清理画廊记录，不删除原图文件。`,
        confirmText: "确认清理",
        danger: !0
      })))
        try {
          const v = await jc(S);
          for (const E of S) delete c[E];
          t.success(`已清理 ${v} 条失效记录`);
        } catch (v) {
          t.error(v instanceof Error ? v.message : "清理失败");
        }
    }
    async function J() {
      if (!($.value === 0 || !await n({
        title: "清空未收藏记录",
        message: `将清理 ${$.value} 条未收藏记录，保留已收藏项。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const k = await Pl({ keepStarred: !0 });
          for (const v of Object.keys(c)) delete c[v];
          t.success(`已清理 ${k} 条未收藏记录`);
        } catch (k) {
          t.error(k instanceof Error ? k.message : "清空失败");
        }
    }
    async function Y() {
      if (!(Ae.length === 0 || !await n({
        title: "清空全部记录",
        message: `将清理全部 ${Ae.length} 条画廊记录（含已收藏）。仅清记录，不删原图。`,
        confirmText: "确认清空",
        danger: !0
      })))
        try {
          const k = await Pl({ keepStarred: !1 });
          for (const v of Object.keys(c)) delete c[v];
          t.success(`已清空 ${k} 条记录`);
        } catch (k) {
          t.error(k instanceof Error ? k.message : "清空失败");
        }
    }
    function K() {
      Bi({ force: !0 }).catch(() => {
      });
    }
    function G(S) {
      var k;
      return S.stylePresetName || ((k = S.paramsSnapshot) == null ? void 0 : k.stylePresetName) || S.profileName || (S.backendType === "nai" ? "NovelAI" : "ComfyUI");
    }
    function Q(S) {
      const k = Date.now() - S;
      if (k >= 0 && k < 6e4) return "刚刚";
      if (k >= 0 && k < 36e5) return `${Math.floor(k / 6e4)} 分钟前`;
      const v = new Date(S);
      if (Number.isNaN(v.getTime())) return "";
      const E = (pe) => String(pe).padStart(2, "0"), se = /* @__PURE__ */ new Date();
      return v.getFullYear() === se.getFullYear() && v.getMonth() === se.getMonth() && v.getDate() === se.getDate() ? `${E(v.getHours())}:${E(v.getMinutes())}` : `${E(v.getMonth() + 1)}-${E(v.getDate())} ${E(v.getHours())}:${E(v.getMinutes())}`;
    }
    return (S, k) => (_(), A("div", Q0, [
      d("header", ew, [
        k[12] || (k[12] = d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "历史画廊")
        ], -1)),
        d("div", tw, [
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            disabled: C.value.length === 0,
            "data-ink-action": "clean-broken",
            onClick: q
          }, {
            default: ne(() => [
              k[9] || (k[9] = d("span", null, "清理失效", -1)),
              C.value.length > 0 ? (_(), A("span", nw, " (" + F(C.value.length) + ") ", 1)) : Z("", !0)
            ]),
            _: 1
          }, 8, ["disabled"]),
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            disabled: $.value === 0,
            "data-ink-action": "clear-unstarred",
            onClick: J
          }, {
            default: ne(() => [...k[10] || (k[10] = [
              d("span", null, "清空未收藏", -1)
            ])]),
            _: 1
          }, 8, ["disabled"]),
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            disabled: m(Ae).length === 0,
            "data-ink-action": "clear-all",
            onClick: Y
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "trash",
                size: 13
              }),
              k[11] || (k[11] = d("span", null, "清空全部", -1))
            ]),
            _: 1
          }, 8, ["disabled"])
        ])
      ]),
      d("div", iw, [
        d("div", aw, [
          d("div", rw, [
            d("button", {
              type: "button",
              role: "tab",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "all" }]),
              "aria-selected": i.value === "all" ? "true" : "false",
              "data-ink-gallery-scope": "all",
              onClick: k[0] || (k[0] = (v) => i.value = "all")
            }, [
              k[13] || (k[13] = d("span", null, "全部", -1)),
              d("span", sw, "(" + F(m(Ae).length) + ")", 1)
            ], 10, ow),
            d("button", {
              type: "button",
              role: "tab",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "chat" }]),
              "aria-selected": i.value === "chat" ? "true" : "false",
              "data-ink-gallery-scope": "chat",
              onClick: k[1] || (k[1] = (v) => i.value = "chat")
            }, [
              k[14] || (k[14] = d("span", null, "当前聊天", -1)),
              d("span", dw, "(" + F(w.value) + ")", 1)
            ], 10, lw),
            d("button", {
              type: "button",
              role: "tab",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": i.value === "starred" }]),
              "aria-selected": i.value === "starred" ? "true" : "false",
              "data-ink-gallery-scope": "starred",
              onClick: k[2] || (k[2] = (v) => i.value = "starred")
            }, [
              k[15] || (k[15] = d("span", null, "已收藏", -1)),
              d("span", uw, "(" + F(y.value) + ")", 1)
            ], 10, cw)
          ]),
          d("div", fw, [
            b(m(Te), {
              modelValue: s.value,
              "onUpdate:modelValue": k[3] || (k[3] = (v) => s.value = v),
              size: "sm",
              placeholder: "搜索提示词、原句、画风、Seed...",
              "data-ink-input": "gallery-search"
            }, {
              prefix: ne(() => [
                b(m(ie), {
                  name: "search",
                  size: 13
                })
              ]),
              _: 1
            }, 8, ["modelValue"])
          ])
        ]),
        d("div", pw, [
          b(m(Ze), {
            modelValue: a.value,
            "onUpdate:modelValue": k[4] || (k[4] = (v) => a.value = v),
            size: "sm",
            options: l.value,
            "data-ink-filter": "gallery-style"
          }, null, 8, ["modelValue", "options"]),
          b(m(Ze), {
            modelValue: r.value,
            "onUpdate:modelValue": k[5] || (k[5] = (v) => r.value = v),
            size: "sm",
            options: u.value,
            "data-ink-filter": "gallery-profile"
          }, null, 8, ["modelValue", "options"]),
          b(m(Ze), {
            modelValue: o.value,
            "onUpdate:modelValue": k[6] || (k[6] = (v) => o.value = v),
            size: "sm",
            options: p,
            "data-ink-filter": "gallery-backend"
          }, null, 8, ["modelValue"])
        ])
      ]),
      m(Hi) ? (_(), A("div", mw, [
        b(m(ie), {
          name: "alert",
          size: 15,
          class: "ink-callout-icon"
        }),
        d("div", gw, [
          d("span", null, F(m(Hi)), 1)
        ]),
        b(m(oe), {
          variant: "secondary",
          size: "sm",
          "data-ink-action": "retry-load-history",
          onClick: K
        }, {
          default: ne(() => [...k[16] || (k[16] = [
            Ce(" 重试 ", -1)
          ])]),
          _: 1
        })
      ])) : Z("", !0),
      m(Nn) && m(Ae).length === 0 ? (_(), A("div", hw, [...k[17] || (k[17] = [
        d("span", {
          class: "ink-spinner",
          "aria-hidden": "true"
        }, null, -1),
        d("span", null, "加载中…", -1)
      ])])) : z.value.length === 0 ? (_(), $e(m(En), {
        key: 2,
        icon: "image",
        title: m(Ae).length === 0 ? "还没有生成记录" : "没有匹配的图片",
        description: m(Ae).length === 0 ? "生成插图或试画预览后会自动归档到这里。" : "调整筛选条件或关键词试试。"
      }, {
        default: ne(() => [
          T.value ? (_(), $e(m(oe), {
            key: 0,
            variant: "secondary",
            size: "sm",
            onClick: U
          }, {
            default: ne(() => [...k[18] || (k[18] = [
              Ce(" 重置筛选 ", -1)
            ])]),
            _: 1
          })) : Z("", !0)
        ]),
        _: 1
      }, 8, ["title", "description"])) : (_(), A("div", kw, [
        (_(!0), A(ve, null, Le(z.value, (v) => (_(), A("article", {
          key: v.id,
          class: "ink-gallery-card",
          "data-ink-history-id": v.id
        }, [
          d("div", {
            class: "ink-gallery-media",
            role: "button",
            tabindex: "0",
            "data-ink-action": "open-history-item",
            onClick: (E) => j(v),
            onKeydown: [
              Gn((E) => O(E, v), ["enter"]),
              Gn((E) => O(E, v), ["space"])
            ]
          }, [
            c[v.id] ? (_(), A("div", xw, [
              b(m(ie), {
                name: "image",
                size: 22
              }),
              k[19] || (k[19] = d("span", null, "原图已移除", -1))
            ])) : (_(), A("img", {
              key: 0,
              class: "ink-gallery-img",
              src: v.path,
              alt: v.quote || G(v),
              loading: "lazy",
              onError: (E) => H(v.id)
            }, null, 40, yw)),
            v.source === "style-preview" ? (_(), A("span", ww, " 试画 ")) : Z("", !0),
            d("button", {
              type: "button",
              class: me(["ink-gallery-star-btn", { "ink-gallery-star-btn--active": v.starred }]),
              "data-ink-action": "toggle-star",
              "aria-label": v.starred ? "取消收藏" : "收藏",
              title: v.starred ? "取消收藏" : "收藏",
              onClick: Ge((E) => L(v.id), ["stop"]),
              onKeydown: [
                k[7] || (k[7] = Gn(Ge(() => {
                }, ["stop"]), ["enter"])),
                k[8] || (k[8] = Gn(Ge(() => {
                }, ["stop"]), ["space"]))
              ]
            }, [
              b(m(ie), {
                name: v.starred ? "star-filled" : "star",
                size: 14
              }, null, 8, ["name"])
            ], 42, Sw)
          ], 40, bw),
          d("div", _w, [
            d("span", {
              class: "ink-gallery-title",
              title: G(v)
            }, F(G(v)), 9, Cw),
            d("span", Iw, F(Q(v.createdAt)), 1)
          ])
        ], 8, vw))), 128))
      ]))
    ]));
  }
}), Pw = {
  class: "ink-page",
  "data-ink-page": "presets"
}, Ew = {
  key: 0,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "llm"
}, Tw = { class: "ink-section-head" }, Aw = { class: "ink-page-actions" }, Mw = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "llm"
}, Nw = { class: "ink-editor-head" }, Ow = { class: "ink-editor-foot" }, zw = {
  key: 2,
  class: "ink-list"
}, Lw = ["data-ink-llm-preset-id"], Rw = { class: "ink-list-main" }, Dw = { class: "ink-list-title-line" }, Uw = { class: "ink-list-title" }, Vw = { class: "ink-badge ink-badge--info" }, jw = {
  key: 0,
  class: "ink-badge ink-badge--muted"
}, Hw = {
  key: 0,
  class: "ink-list-meta"
}, Bw = { class: "ink-list-actions" }, Fw = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "llm-preset"
}, Jw = { class: "ink-editor-head" }, Ww = { class: "ink-editor-title" }, Kw = { class: "ink-editor-grid ink-editor-grid--2" }, qw = { class: "ink-editor-foot" }, Gw = {
  class: "ink-collapse",
  "data-ink-protocol-section": ""
}, Yw = ["aria-expanded"], Xw = {
  key: 0,
  class: "ink-collapse-body"
}, Zw = { class: "ink-section-head" }, Qw = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "协议模式"
}, e2 = {
  class: "ink-code-block",
  "data-ink-protocol-preview": ""
}, t2 = {
  key: 1,
  class: "ink-section ink-section--flush",
  "data-ink-subtab": "style"
}, n2 = { class: "ink-section-head" }, i2 = { class: "ink-page-actions" }, a2 = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-panel": "style"
}, r2 = { class: "ink-editor-head" }, o2 = { class: "ink-editor-foot" }, s2 = {
  key: 2,
  class: "ink-style-grid",
  "data-ink-style-grid": ""
}, l2 = ["data-ink-style-preset-id"], d2 = ["aria-label", "onClick", "onKeydown"], c2 = ["src", "alt", "onError"], u2 = {
  key: 1,
  class: "ink-style-cover-placeholder",
  "data-ink-style-placeholder": ""
}, f2 = {
  key: 2,
  class: "ink-style-builtin-badge"
}, p2 = { class: "ink-style-card-foot" }, m2 = ["title"], g2 = { class: "ink-style-card-actions" }, h2 = {
  key: 3,
  class: "ink-editor",
  "data-ink-editor": "style-preset"
}, k2 = { class: "ink-editor-head" }, v2 = { class: "ink-editor-title" }, b2 = {
  class: "ink-media-field",
  "data-ink-style-cover-editor": ""
}, y2 = { class: "ink-media-editor-row" }, x2 = { class: "ink-media-thumb ink-media-thumb--cover" }, w2 = ["src", "alt"], S2 = {
  key: 1,
  class: "ink-media-thumb-empty"
}, _2 = { class: "ink-media-actions" }, C2 = {
  key: 0,
  class: "ink-history-picker",
  "data-ink-gallery-picker": "style-cover"
}, I2 = {
  key: 0,
  class: "ink-history-picker-empty"
}, $2 = {
  key: 1,
  class: "ink-history-picker-empty"
}, P2 = {
  key: 2,
  class: "ink-history-picker-grid"
}, E2 = ["data-ink-picker-entry-id", "onClick"], T2 = ["src", "alt"], A2 = { class: "ink-editor-foot" }, M2 = /* @__PURE__ */ Be({
  __name: "PresetsPage",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = /* @__PURE__ */ ge("llm"), a = ce(() => [
      { id: "llm", label: "提示词预设", icon: "sparkles", badge: V.llmPresets.length },
      { id: "style", label: "画风预设", icon: "palette", badge: V.stylePresets.length }
    ]), r = [
      { value: "nai", label: "NovelAI (V4.5 / V5)" },
      { value: "anima", label: "ComfyUI Anima（混合）" },
      { value: "moss", label: "ComfyUI Moss（自然语言）" },
      { value: "custom", label: "自定义 / 通用" }
    ], o = /* @__PURE__ */ ge(null), s = /* @__PURE__ */ ge(!1), c = /* @__PURE__ */ ge("manual"), f = /* @__PURE__ */ ge(!1), l = /* @__PURE__ */ ge(""), u = /* @__PURE__ */ ge(null), p = ce(
      () => Wc(c.value)
    );
    function y() {
      o.value = {
        id: Ct("llm-preset"),
        isNew: !0,
        name: `提示词预设 ${V.llmPresets.length + 1}`,
        note: "",
        targetHint: "custom",
        systemRules: "",
        extraRules: "",
        contextTemplate: "阅读本楼正文与前文，只为选定原句生成画面；角色用 @角色名 引用，不要复述静态外貌。"
      };
    }
    function $(R) {
      o.value = {
        id: R.id,
        isNew: !1,
        builtin: R.builtin,
        name: R.name,
        note: R.note ?? "",
        targetHint: R.targetHint,
        systemRules: R.systemRules,
        extraRules: R.extraRules,
        contextTemplate: R.contextTemplate
      };
    }
    function w(R) {
      var P;
      const x = {
        id: Ct("llm-preset"),
        name: `${R.name}（副本）`,
        ...(P = R.note) != null && P.trim() ? { note: R.note.trim() } : {},
        targetHint: R.targetHint,
        systemRules: R.systemRules,
        extraRules: R.extraRules,
        contextTemplate: R.contextTemplate
      };
      V.llmPresets.push(x), Me(t) && t.success(`已复制「${x.name}」`);
    }
    function C() {
      const R = o.value;
      if (!R) return;
      const x = R.note.trim(), P = {
        id: R.id,
        name: R.name.trim() || "未命名预设",
        ...x ? { note: x } : {},
        ...R.builtin ? { builtin: !0 } : {},
        targetHint: R.targetHint,
        systemRules: R.systemRules,
        extraRules: R.extraRules,
        contextTemplate: R.contextTemplate
      }, re = V.llmPresets.findIndex((ee) => ee.id === P.id), X = re >= 0 ? { ...V.llmPresets[re] } : null;
      if (re >= 0 ? V.llmPresets.splice(re, 1, P) : V.llmPresets.push(P), !Me(t)) {
        if (X && re >= 0)
          V.llmPresets.splice(re, 1, X);
        else if (re === -1) {
          const ee = V.llmPresets.findIndex((fe) => fe.id === P.id);
          ee >= 0 && V.llmPresets.splice(ee, 1);
        }
        return;
      }
      t.success(`已保存「${P.name}」`), o.value = null;
    }
    async function z(R) {
      var X, ee;
      if (!await n({
        title: "删除提示词预设",
        message: `确定删除「${R.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const P = V.llmPresets.findIndex((fe) => fe.id === R.id);
      P >= 0 && V.llmPresets.splice(P, 1);
      const re = ((X = V.llmPresets[0]) == null ? void 0 : X.id) ?? "";
      for (const fe of V.profiles)
        fe.llmPresetId === R.id && (fe.llmPresetId = re);
      ((ee = o.value) == null ? void 0 : ee.id) === R.id && (o.value = null), Me(t) && t.success(`已删除「${R.name}」`);
    }
    async function T(R) {
      const x = R || V.llmPresets, P = JSON.stringify(x, null, 2), re = R ? `inkframe-llm-preset-${R.id}.json` : "inkframe-llm-presets.json";
      Lo(re, P) ? t.success(R ? `已导出「${R.name}」` : "已导出全部提示词预设") : await Zn(P) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function U(R) {
      if (vi(R))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const x = JSON.parse(R), P = Array.isArray(x) ? x : [x];
      if (P.length === 0) throw new Error("导入内容为空");
      const re = new Set(V.llmPresets.map((X) => X.id));
      return P.map((X) => {
        if (!X || typeof X != "object" || Array.isArray(X))
          throw new Error("预设格式无效");
        const ee = X;
        if (typeof ee.name != "string" || typeof ee.systemRules != "string" || typeof ee.contextTemplate != "string")
          throw new Error("缺少必要字段");
        const fe = ee.targetHint, be = fe === "nai" || fe === "anima" || fe === "moss" || fe === "custom" ? fe : "custom";
        let ye = typeof ee.id == "string" && ee.id.trim() ? ee.id.trim() : Ct("llm-preset");
        re.has(ye) && (ye = Ct("llm-preset")), re.add(ye);
        const Pe = typeof ee.note == "string" ? ee.note.trim() : "";
        return {
          id: ye,
          name: ee.name.trim() || "导入预设",
          ...Pe ? { note: Pe } : {},
          targetHint: be,
          systemRules: ee.systemRules,
          extraRules: typeof ee.extraRules == "string" ? ee.extraRules : "",
          contextTemplate: ee.contextTemplate
        };
      });
    }
    function H(R) {
      const x = (R ?? l.value).trim();
      if (!x) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const P = U(x);
        V.llmPresets.push(...P), Me(t) && (t.success(`已导入 ${P.length} 套提示词预设`), l.value = "", f.value = !1);
      } catch (P) {
        t.error(`导入失败：${P instanceof Error ? P.message : String(P)}`);
      }
    }
    async function j(R) {
      var re;
      const x = R.target, P = (re = x.files) == null ? void 0 : re[0];
      if (x.value = "", !!P)
        try {
          H(await P.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    const O = /* @__PURE__ */ ge(null), L = /* @__PURE__ */ ge(!1), q = /* @__PURE__ */ ge(""), J = /* @__PURE__ */ ge(null), Y = /* @__PURE__ */ ge(null), K = /* @__PURE__ */ ge(!1), G = /* @__PURE__ */ ge(!1), Q = /* @__PURE__ */ ge(!1), S = /* @__PURE__ */ dt({});
    let k = null, v = 0, E = 0;
    function se() {
      return v += 1, v;
    }
    function pe(R) {
      return !!(R && !S[R]);
    }
    function B(R) {
      R && (S[R] = !0);
    }
    function D(R) {
      O.value && (R && delete S[R], O.value.coverImage = R);
    }
    function W() {
      se(), D(void 0);
    }
    function ae() {
      k && (k.abort(), k = null), Q.value = !1;
    }
    function le() {
      se(), E = 0, K.value = !1, ae(), G.value = !1, O.value = null;
    }
    function he() {
      se(), E = 0, K.value = !1, ae(), G.value = !1, O.value = {
        id: Ct("style"),
        isNew: !0,
        name: `画风 ${V.stylePresets.length + 1}`,
        positivePrefix: "",
        positiveSuffix: "",
        negativePrompt: ""
      };
    }
    function ke(R) {
      se(), E = 0, K.value = !1, ae(), G.value = !1, O.value = {
        id: R.id,
        isNew: !1,
        builtin: R.builtin,
        name: R.name,
        coverImage: R.coverImage,
        positivePrefix: R.positivePrefix,
        positiveSuffix: R.positiveSuffix,
        negativePrompt: R.negativePrompt
      };
    }
    function Ie(R) {
      const x = {
        id: Ct("style"),
        name: `${R.name}（副本）`,
        ...R.coverImage && bt(R.coverImage) ? { coverImage: R.coverImage } : {},
        positivePrefix: R.positivePrefix,
        positiveSuffix: R.positiveSuffix,
        negativePrompt: R.negativePrompt
      };
      V.stylePresets.push(x), Me(t) && t.success(`已复制「${x.name}」`);
    }
    function _e() {
      const R = O.value;
      if (!R) return;
      const x = R.coverImage && bt(R.coverImage) ? R.coverImage : void 0, P = {
        id: R.id,
        name: R.name.trim() || "未命名画风",
        ...x ? { coverImage: x } : {},
        ...R.builtin ? { builtin: !0 } : {},
        positivePrefix: R.positivePrefix,
        positiveSuffix: R.positiveSuffix,
        negativePrompt: R.negativePrompt
      }, re = V.stylePresets.findIndex((ee) => ee.id === P.id), X = re >= 0 ? { ...V.stylePresets[re] } : null;
      if (re >= 0 ? V.stylePresets.splice(re, 1, P) : V.stylePresets.push(P), !Me(t)) {
        if (X && re >= 0)
          V.stylePresets.splice(re, 1, X);
        else if (re === -1) {
          const ee = V.stylePresets.findIndex((fe) => fe.id === P.id);
          ee >= 0 && V.stylePresets.splice(ee, 1);
        }
        return;
      }
      t.success(`已保存「${P.name}」`), le();
    }
    async function Oe(R) {
      var X, ee;
      if (!await n({
        title: "删除画风预设",
        message: `确定删除「${R.name}」吗？`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const P = V.stylePresets.findIndex((fe) => fe.id === R.id);
      P >= 0 && V.stylePresets.splice(P, 1);
      const re = ((X = V.stylePresets[0]) == null ? void 0 : X.id) ?? "";
      for (const fe of V.profiles)
        fe.defaultStylePresetId === R.id && (fe.defaultStylePresetId = re);
      ((ee = O.value) == null ? void 0 : ee.id) === R.id && le(), Me(t) && t.success(`已删除「${R.name}」`);
    }
    async function Xe(R) {
      var ee, fe, be;
      const x = R.target, P = (ee = x.files) == null ? void 0 : ee[0];
      if (x.value = "", !P || !O.value) return;
      const re = O.value.id, X = se();
      E = X, K.value = !0;
      try {
        const ye = await cu(P);
        ((fe = O.value) == null ? void 0 : fe.id) === re && X === v && (D(ye), t.success("封面已上传"));
      } catch (ye) {
        ((be = O.value) == null ? void 0 : be.id) === re && X === v && t.error(`上传失败：${ye instanceof Error ? ye.message : String(ye)}`);
      } finally {
        E === X && (K.value = !1);
      }
    }
    function h() {
      G.value = !G.value, G.value && !pn.value && !Nn.value && Bi().catch(() => {
      });
    }
    function g(R) {
      if (!bt(R)) {
        t.error("图片路径无效");
        return;
      }
      se(), D(R), G.value = !1;
    }
    async function N() {
      var ee, fe, be;
      const R = O.value;
      if (!R || Q.value) return;
      const x = R.id, P = se(), re = {
        id: R.id,
        name: R.name.trim() || "画风试画",
        positivePrefix: R.positivePrefix,
        positiveSuffix: R.positiveSuffix,
        negativePrompt: R.negativePrompt
      }, X = new AbortController();
      k = X, Q.value = !0;
      try {
        const ye = await nb(re, {
          signal: X.signal
        });
        ((ee = O.value) == null ? void 0 : ee.id) === x && P === v && !X.signal.aborted && (D(ye.path), t.success("试画完成，已设为封面"));
      } catch (ye) {
        X.signal.aborted ? ((fe = O.value) == null ? void 0 : fe.id) === x && t.info("已取消试画") : ((be = O.value) == null ? void 0 : be.id) === x && P === v && t.error(`试画失败：${ye instanceof Error ? ye.message : String(ye)}`);
      } finally {
        k === X && (k = null, Q.value = !1);
      }
    }
    async function M(R) {
      const x = R || V.stylePresets, P = JSON.stringify(x, null, 2), re = R ? `inkframe-style-preset-${R.id}.json` : "inkframe-style-presets.json";
      Lo(re, P) ? t.success(R ? `已导出「${R.name}」` : "已导出全部画风预设") : await Zn(P) ? t.success("已复制到剪贴板") : t.error("导出失败");
    }
    function I(R) {
      if (vi(R))
        throw new Error("导入内容包含疑似密钥字段，已拦截");
      const x = JSON.parse(R), P = Array.isArray(x) ? x : [x];
      if (P.length === 0) throw new Error("导入内容为空");
      const re = new Set(V.stylePresets.map((X) => X.id));
      return P.map((X) => {
        if (!X || typeof X != "object" || Array.isArray(X))
          throw new Error("画风格式无效");
        const ee = X;
        if (typeof ee.name != "string" || typeof ee.positivePrefix != "string" || typeof ee.negativePrompt != "string")
          throw new Error("缺少必要字段");
        let fe = typeof ee.id == "string" && ee.id.trim() ? ee.id.trim() : Ct("style");
        re.has(fe) && (fe = Ct("style")), re.add(fe);
        const be = typeof ee.coverImage == "string" && bt(ee.coverImage) ? ee.coverImage : void 0;
        return {
          id: fe,
          name: ee.name.trim() || "导入画风",
          ...be ? { coverImage: be } : {},
          positivePrefix: ee.positivePrefix,
          positiveSuffix: typeof ee.positiveSuffix == "string" ? ee.positiveSuffix : "",
          negativePrompt: ee.negativePrompt
        };
      });
    }
    function te(R) {
      const x = (R ?? q.value).trim();
      if (!x) {
        t.warning("请先粘贴或选择 JSON");
        return;
      }
      try {
        const P = I(x);
        V.stylePresets.push(...P), Me(t) && (t.success(`已导入 ${P.length} 套画风预设`), q.value = "", L.value = !1);
      } catch (P) {
        t.error(`导入失败：${P instanceof Error ? P.message : String(P)}`);
      }
    }
    async function de(R) {
      var re;
      const x = R.target, P = (re = x.files) == null ? void 0 : re[0];
      if (x.value = "", !!P)
        try {
          te(await P.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return ii(() => {
      se(), E = 0, K.value = !1, ae();
    }), (R, x) => (_(), A("div", Pw, [
      x[65] || (x[65] = d("header", { class: "ink-page-header" }, [
        d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "预设库")
        ])
      ], -1)),
      b(m(Ac), {
        "model-value": i.value,
        tabs: a.value,
        orientation: "horizontal",
        "onUpdate:modelValue": x[0] || (x[0] = (P) => {
          i.value = P;
        })
      }, null, 8, ["model-value", "tabs"]),
      i.value === "llm" ? (_(), A("section", Ew, [
        d("div", Tw, [
          x[33] || (x[33] = d("h3", { class: "ink-section-title" }, "提示词预设", -1)),
          d("div", Aw, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-llm-import",
              onClick: x[1] || (x[1] = (P) => f.value = !f.value)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 13
                }),
                x[30] || (x[30] = d("span", null, "导入", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-llm-presets",
              onClick: x[2] || (x[2] = (P) => T())
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "download",
                  size: 13
                }),
                x[31] || (x[31] = d("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-llm-preset",
              onClick: y
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                x[32] || (x[32] = d("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ])
        ]),
        f.value ? (_(), A("div", Mw, [
          d("div", Nw, [
            x[35] || (x[35] = d("h4", { class: "ink-editor-title" }, "导入提示词预设", -1)),
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              onClick: x[3] || (x[3] = (P) => {
                var re;
                return (re = u.value) == null ? void 0 : re.click();
              })
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 13
                }),
                x[34] || (x[34] = d("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            d("input", {
              ref_key: "llmImportFileInput",
              ref: u,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: j
            }, null, 544)
          ]),
          b(m(nt), {
            modelValue: l.value,
            "onUpdate:modelValue": x[4] || (x[4] = (P) => l.value = P),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "我的预设", "targetHint": "nai", "systemRules": "...", "contextTemplate": "..."}'
          }, null, 8, ["modelValue"]),
          d("div", Ow, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: x[5] || (x[5] = (P) => f.value = !1)
            }, {
              default: ne(() => [...x[36] || (x[36] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: x[6] || (x[6] = (P) => H())
            }, {
              default: ne(() => [...x[37] || (x[37] = [
                Ce("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0),
        m(V).llmPresets.length === 0 && !o.value ? (_(), $e(m(En), {
          key: 1,
          compact: "",
          icon: "sparkles",
          title: "暂无提示词预设"
        }, {
          default: ne(() => [
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: y
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                x[38] || (x[38] = d("span", null, "新建预设", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : m(V).llmPresets.length > 0 ? (_(), A("div", zw, [
          (_(!0), A(ve, null, Le(m(V).llmPresets, (P) => {
            var re;
            return _(), A("div", {
              key: P.id,
              class: me(["ink-list-row", { "ink-list-row--editing": ((re = o.value) == null ? void 0 : re.id) === P.id }]),
              "data-ink-llm-preset-id": P.id
            }, [
              d("div", Rw, [
                d("div", Dw, [
                  d("span", Uw, F(P.name), 1),
                  d("span", Vw, F(P.targetHint), 1),
                  P.builtin ? (_(), A("span", jw, "内置")) : Z("", !0)
                ]),
                P.note ? (_(), A("div", Hw, [
                  d("span", null, F(P.note), 1)
                ])) : Z("", !0)
              ]),
              d("div", Bw, [
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "copy-llm-preset",
                  onClick: (X) => w(P)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "copy",
                      size: 13
                    }),
                    x[39] || (x[39] = d("span", null, "复制", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  onClick: (X) => T(P)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "download",
                      size: 13
                    }),
                    x[40] || (x[40] = d("span", null, "导出", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "edit-llm-preset",
                  onClick: (X) => $(P)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "edit",
                      size: 13
                    }),
                    x[41] || (x[41] = d("span", null, "编辑", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"]),
                b(m(oe), {
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "delete-llm-preset",
                  onClick: (X) => z(P)
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "trash",
                      size: 13
                    }),
                    x[42] || (x[42] = d("span", null, "删除", -1))
                  ]),
                  _: 1
                }, 8, ["onClick"])
              ])
            ], 10, Lw);
          }), 128))
        ])) : Z("", !0),
        o.value ? (_(), A("div", Fw, [
          d("div", Jw, [
            d("h4", Ww, F(o.value.isNew ? "新建提示词预设" : "编辑提示词预设"), 1),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: x[7] || (x[7] = (P) => o.value = null)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          d("div", Kw, [
            b(m(Te), {
              modelValue: o.value.name,
              "onUpdate:modelValue": x[8] || (x[8] = (P) => o.value.name = P),
              label: "预设名称",
              placeholder: "例如：NAI V5 精修"
            }, null, 8, ["modelValue"]),
            b(m(Ze), {
              "model-value": o.value.targetHint,
              options: r,
              label: "目标模型",
              "onUpdate:modelValue": x[9] || (x[9] = (P) => {
                o.value && (o.value.targetHint = P);
              })
            }, null, 8, ["model-value"])
          ]),
          b(m(Te), {
            modelValue: o.value.note,
            "onUpdate:modelValue": x[10] || (x[10] = (P) => o.value.note = P),
            label: "备注（可选）",
            placeholder: "一句话说明适用场景",
            "data-ink-input": "llm-preset-note"
          }, null, 8, ["modelValue"]),
          b(m(nt), {
            modelValue: o.value.systemRules,
            "onUpdate:modelValue": x[11] || (x[11] = (P) => o.value.systemRules = P),
            label: "系统规则",
            rows: 4,
            placeholder: "描述画面语法、构图与光线要求..."
          }, null, 8, ["modelValue"]),
          b(m(nt), {
            modelValue: o.value.extraRules,
            "onUpdate:modelValue": x[12] || (x[12] = (P) => o.value.extraRules = P),
            label: "补充规则（可选）",
            rows: 3,
            placeholder: "额外约束或风格偏好，留空忽略..."
          }, null, 8, ["modelValue"]),
          b(m(nt), {
            modelValue: o.value.contextTemplate,
            "onUpdate:modelValue": x[13] || (x[13] = (P) => o.value.contextTemplate = P),
            label: "上下文模板",
            rows: 3,
            placeholder: "说明如何结合正文、前文与 @角色名 引用..."
          }, null, 8, ["modelValue"]),
          d("div", qw, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: x[14] || (x[14] = (P) => o.value = null)
            }, {
              default: ne(() => [...x[43] || (x[43] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-llm-preset",
              onClick: C
            }, {
              default: ne(() => [...x[44] || (x[44] = [
                Ce(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0),
        d("div", Gw, [
          d("button", {
            type: "button",
            class: "ink-collapse-trigger",
            "aria-expanded": s.value ? "true" : "false",
            "data-ink-action": "toggle-protocol-preview",
            onClick: x[15] || (x[15] = (P) => s.value = !s.value)
          }, [
            x[45] || (x[45] = d("span", null, "输出协议预览（自动附加，只读）", -1)),
            b(m(ie), {
              name: "chevron-down",
              size: 15,
              class: me(["ink-collapse-chevron", { "ink-collapse-chevron--open": s.value }])
            }, null, 8, ["class"])
          ], 8, Yw),
          s.value ? (_(), A("div", Xw, [
            d("div", Zw, [
              d("div", Qw, [
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "manual" }]),
                  "data-ink-protocol-mode": "manual",
                  onClick: x[16] || (x[16] = (P) => c.value = "manual")
                }, " 手动标注 ", 2),
                d("button", {
                  type: "button",
                  class: me(["ink-segmented-btn", { "ink-segmented-btn--active": c.value === "auto" }]),
                  "data-ink-protocol-mode": "auto",
                  onClick: x[17] || (x[17] = (P) => c.value = "auto")
                }, " 自动选句 ", 2)
              ])
            ]),
            d("pre", e2, F(p.value), 1)
          ])) : Z("", !0)
        ])
      ])) : (_(), A("section", t2, [
        d("div", n2, [
          x[49] || (x[49] = d("h3", { class: "ink-section-title" }, "画风预设", -1)),
          d("div", i2, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "toggle-style-import",
              onClick: x[18] || (x[18] = (P) => L.value = !L.value)
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 13
                }),
                x[46] || (x[46] = d("span", null, "导入", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "data-ink-action": "export-all-style-presets",
              onClick: x[19] || (x[19] = (P) => M())
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "download",
                  size: 13
                }),
                x[47] || (x[47] = d("span", null, "导出全部", -1))
              ]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "add-style-preset",
              onClick: he
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                x[48] || (x[48] = d("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ])
        ]),
        L.value ? (_(), A("div", a2, [
          d("div", r2, [
            x[51] || (x[51] = d("h4", { class: "ink-editor-title" }, "导入画风预设", -1)),
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              onClick: x[20] || (x[20] = (P) => {
                var re;
                return (re = J.value) == null ? void 0 : re.click();
              })
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 13
                }),
                x[50] || (x[50] = d("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            d("input", {
              ref_key: "styleImportFileInput",
              ref: J,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: de
            }, null, 544)
          ]),
          b(m(nt), {
            modelValue: q.value,
            "onUpdate:modelValue": x[21] || (x[21] = (P) => q.value = P),
            label: "粘贴 JSON",
            monospace: "",
            rows: 5,
            placeholder: '{"name": "水彩插画", "positivePrefix": "...", "positiveSuffix": "", "negativePrompt": "..."}'
          }, null, 8, ["modelValue"]),
          d("div", o2, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: x[22] || (x[22] = (P) => L.value = !1)
            }, {
              default: ne(() => [...x[52] || (x[52] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: x[23] || (x[23] = (P) => te())
            }, {
              default: ne(() => [...x[53] || (x[53] = [
                Ce("确认导入", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0),
        m(V).stylePresets.length === 0 && !O.value ? (_(), $e(m(En), {
          key: 1,
          compact: "",
          icon: "palette",
          title: "暂无画风预设"
        }, {
          default: ne(() => [
            b(m(oe), {
              variant: "primary",
              size: "sm",
              onClick: he
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "plus",
                  size: 14
                }),
                x[54] || (x[54] = d("span", null, "新建画风", -1))
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : m(V).stylePresets.length > 0 ? (_(), A("div", s2, [
          (_(!0), A(ve, null, Le(m(V).stylePresets, (P) => {
            var re;
            return _(), A("article", {
              key: P.id,
              class: me(["ink-style-card", { "ink-style-card--editing": ((re = O.value) == null ? void 0 : re.id) === P.id }]),
              "data-ink-style-preset-id": P.id
            }, [
              d("div", {
                class: "ink-style-cover",
                role: "button",
                tabindex: "0",
                "aria-label": `编辑画风 ${P.name}`,
                onClick: (X) => ke(P),
                onKeydown: [
                  Gn(Ge((X) => ke(P), ["prevent"]), ["enter"]),
                  Gn(Ge((X) => ke(P), ["prevent"]), ["space"])
                ]
              }, [
                pe(P.coverImage) ? (_(), A("img", {
                  key: 0,
                  class: "ink-style-cover-img",
                  src: P.coverImage,
                  alt: P.name,
                  loading: "lazy",
                  onError: (X) => B(P.coverImage)
                }, null, 40, c2)) : (_(), A("div", u2, [
                  b(m(ie), {
                    name: "palette",
                    size: 24
                  }),
                  x[55] || (x[55] = d("span", null, "暂无预览", -1))
                ])),
                P.builtin ? (_(), A("span", f2, "内置")) : Z("", !0)
              ], 40, d2),
              d("div", p2, [
                d("span", {
                  class: "ink-style-card-name",
                  title: P.name
                }, F(P.name), 9, m2),
                d("div", g2, [
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "编辑",
                    "aria-label": "编辑画风",
                    "data-ink-action": "edit-style-preset",
                    onClick: (X) => ke(P)
                  }, {
                    default: ne(() => [
                      b(m(ie), {
                        name: "edit",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "复制",
                    "aria-label": "复制画风",
                    "data-ink-action": "copy-style-preset",
                    onClick: (X) => Ie(P)
                  }, {
                    default: ne(() => [
                      b(m(ie), {
                        name: "copy",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "导出",
                    "aria-label": "导出画风",
                    "data-ink-action": "export-style-preset",
                    onClick: (X) => M(P)
                  }, {
                    default: ne(() => [
                      b(m(ie), {
                        name: "download",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"]),
                  b(m(oe), {
                    variant: "ghost",
                    size: "sm",
                    "icon-only": "",
                    title: "删除",
                    "aria-label": "删除画风",
                    "data-ink-action": "delete-style-preset",
                    onClick: (X) => Oe(P)
                  }, {
                    default: ne(() => [
                      b(m(ie), {
                        name: "trash",
                        size: 13
                      })
                    ]),
                    _: 1
                  }, 8, ["onClick"])
                ])
              ])
            ], 10, l2);
          }), 128))
        ])) : Z("", !0),
        O.value ? (_(), A("div", h2, [
          d("div", k2, [
            d("h4", v2, F(O.value.isNew ? "新建画风预设" : "编辑画风预设"), 1),
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              "icon-only": "",
              "aria-label": "取消编辑",
              onClick: le
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "close",
                  size: 15
                })
              ]),
              _: 1
            })
          ]),
          b(m(Te), {
            modelValue: O.value.name,
            "onUpdate:modelValue": x[24] || (x[24] = (P) => O.value.name = P),
            label: "画风名称",
            placeholder: "例如：轻小说厚涂 / 暖调水彩"
          }, null, 8, ["modelValue"]),
          d("div", b2, [
            x[62] || (x[62] = d("span", { class: "ink-field-label" }, "封面预览", -1)),
            d("div", y2, [
              d("div", x2, [
                pe(O.value.coverImage) ? (_(), A("img", {
                  key: 0,
                  src: O.value.coverImage,
                  alt: O.value.name,
                  onError: x[25] || (x[25] = (P) => B(O.value.coverImage))
                }, null, 40, w2)) : (_(), A("div", S2, [
                  b(m(ie), {
                    name: "palette",
                    size: 20
                  }),
                  x[56] || (x[56] = d("span", null, "暂无预览", -1))
                ]))
              ]),
              d("div", _2, [
                b(m(oe), {
                  variant: "secondary",
                  size: "sm",
                  loading: K.value,
                  "data-ink-action": "upload-style-cover",
                  onClick: x[26] || (x[26] = (P) => {
                    var re;
                    return (re = Y.value) == null ? void 0 : re.click();
                  })
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "upload",
                      size: 13
                    }),
                    x[57] || (x[57] = d("span", null, "上传图片", -1))
                  ]),
                  _: 1
                }, 8, ["loading"]),
                d("input", {
                  ref_key: "coverUploadInput",
                  ref: Y,
                  type: "file",
                  accept: "image/png,image/jpeg,image/webp",
                  class: "ink-sr-file-input",
                  "data-ink-input": "style-cover-file",
                  onChange: Xe
                }, null, 544),
                b(m(oe), {
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "pick-style-cover",
                  onClick: h
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "image",
                      size: 13
                    }),
                    x[58] || (x[58] = d("span", null, "从画廊选择", -1))
                  ]),
                  _: 1
                }),
                Q.value ? (_(), $e(m(oe), {
                  key: 1,
                  variant: "danger",
                  size: "sm",
                  "data-ink-action": "cancel-style-preview",
                  onClick: ae
                }, {
                  default: ne(() => [...x[60] || (x[60] = [
                    d("span", {
                      class: "ink-spinner",
                      "aria-hidden": "true"
                    }, null, -1),
                    d("span", null, "取消试画", -1)
                  ])]),
                  _: 1
                })) : (_(), $e(m(oe), {
                  key: 0,
                  variant: "secondary",
                  size: "sm",
                  "data-ink-action": "preview-style-cover",
                  onClick: N
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "sparkles",
                      size: 13
                    }),
                    x[59] || (x[59] = d("span", null, "试画预览", -1))
                  ]),
                  _: 1
                })),
                O.value.coverImage ? (_(), $e(m(oe), {
                  key: 2,
                  variant: "ghost",
                  size: "sm",
                  "data-ink-action": "remove-style-cover",
                  onClick: W
                }, {
                  default: ne(() => [
                    b(m(ie), {
                      name: "trash",
                      size: 13
                    }),
                    x[61] || (x[61] = d("span", null, "移除封面", -1))
                  ]),
                  _: 1
                })) : Z("", !0)
              ])
            ]),
            G.value ? (_(), A("div", C2, [
              m(Nn) ? (_(), A("div", I2, "加载画廊中…")) : m(Ae).length === 0 ? (_(), A("div", $2, " 画廊暂无可用图片 ")) : (_(), A("div", P2, [
                (_(!0), A(ve, null, Le(m(Ae), (P) => (_(), A("button", {
                  key: P.id,
                  type: "button",
                  class: me(["ink-history-picker-item", {
                    "ink-history-picker-item--selected": O.value.coverImage === P.path
                  }]),
                  "data-ink-picker-entry-id": P.id,
                  onClick: (re) => g(P.path)
                }, [
                  d("img", {
                    src: P.path,
                    alt: P.stylePresetName || "历史图",
                    loading: "lazy"
                  }, null, 8, T2)
                ], 10, E2))), 128))
              ]))
            ])) : Z("", !0)
          ]),
          b(m(nt), {
            modelValue: O.value.positivePrefix,
            "onUpdate:modelValue": x[27] || (x[27] = (P) => O.value.positivePrefix = P),
            label: "正面前置词",
            rows: 3,
            monospace: "",
            placeholder: "画师串、画质词..."
          }, null, 8, ["modelValue"]),
          b(m(nt), {
            modelValue: O.value.positiveSuffix,
            "onUpdate:modelValue": x[28] || (x[28] = (P) => O.value.positiveSuffix = P),
            label: "正面后置词（可选）",
            rows: 2,
            monospace: "",
            placeholder: "补充光影、质感词..."
          }, null, 8, ["modelValue"]),
          b(m(nt), {
            modelValue: O.value.negativePrompt,
            "onUpdate:modelValue": x[29] || (x[29] = (P) => O.value.negativePrompt = P),
            label: "负面词",
            rows: 4,
            monospace: "",
            placeholder: "需要排除的画面元素..."
          }, null, 8, ["modelValue"]),
          d("div", A2, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: le
            }, {
              default: ne(() => [...x[63] || (x[63] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "save-style-preset",
              onClick: _e
            }, {
              default: ne(() => [...x[64] || (x[64] = [
                Ce(" 保存 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ]))
    ]));
  }
}), N2 = {
  class: "ink-page",
  "data-ink-page": "profiles"
}, O2 = { class: "ink-page-header" }, z2 = { class: "ink-page-actions" }, L2 = {
  key: 1,
  class: "ink-list"
}, R2 = ["data-ink-profile-id"], D2 = { class: "ink-list-main" }, U2 = { class: "ink-list-title-line" }, V2 = { class: "ink-list-title" }, j2 = {
  key: 0,
  class: "ink-badge ink-badge--accent"
}, H2 = { class: "ink-badge ink-badge--info" }, B2 = {
  key: 1,
  class: "ink-badge ink-badge--warning"
}, F2 = { class: "ink-list-meta" }, J2 = {
  key: 0,
  class: "ink-list-mono"
}, W2 = { class: "ink-list-actions" }, K2 = {
  key: 2,
  class: "ink-editor",
  "data-ink-editor": "profile"
}, q2 = { class: "ink-editor-head" }, G2 = { class: "ink-editor-title" }, Y2 = { class: "ink-editor-grid ink-editor-grid--2" }, X2 = { class: "ink-field" }, Z2 = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "生图后端"
}, Q2 = { class: "ink-editor-grid ink-editor-grid--2" }, eS = { class: "ink-editor-grid ink-editor-grid--2" }, tS = { class: "ink-editor-subblock" }, nS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "默认画幅"
}, iS = ["data-ink-size-btn", "onClick"], aS = { class: "ink-list-mono" }, rS = {
  key: 0,
  class: "ink-editor-grid ink-editor-grid--2"
}, oS = {
  key: 0,
  class: "ink-editor-subblock",
  "data-ink-nai-panel": ""
}, sS = { class: "ink-editor-subtitle" }, lS = {
  key: 0,
  class: "ink-badge ink-badge--warning",
  "data-ink-medium-badge": ""
}, dS = {
  key: 0,
  class: "ink-callout ink-callout--warning",
  "data-ink-medium-lock-notice": ""
}, cS = { class: "ink-editor-grid ink-editor-grid--3" }, uS = { class: "ink-editor-grid ink-editor-grid--2" }, fS = {
  key: 1,
  class: "ink-editor-subblock",
  "data-ink-comfy-panel": ""
}, pS = { class: "ink-section-head" }, mS = {
  class: "ink-placeholder-strip",
  "data-ink-placeholder-strip": ""
}, gS = ["data-ink-placeholder", "data-found"], hS = {
  key: 0,
  class: "ink-callout ink-callout--danger",
  role: "alert",
  "data-ink-secret-warning": ""
}, kS = { class: "ink-editor-foot" }, vS = /* @__PURE__ */ Be({
  __name: "ProfilesPage",
  setup(e) {
    const t = On(), { confirm: n } = _i(), i = {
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
    }, a = os.map((k) => ({
      value: k,
      label: i[k].label,
      subtitle: i[k].subtitle
    })), r = [
      { value: "k_euler_ancestral", label: "Euler Ancestral (k_euler_ancestral)" },
      { value: "k_euler", label: "Euler (k_euler)" },
      { value: "k_dpmpp_2s_ancestral", label: "DPM++ 2S Ancestral" },
      { value: "k_dpmpp_2m", label: "DPM++ 2M" },
      { value: "k_dpmpp_2m_sde", label: "DPM++ 2M SDE" },
      { value: "k_dpmpp_sde", label: "DPM++ SDE" },
      { value: "ddim", label: "DDIM" }
    ], o = [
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
        dimText: `${Un.portrait.width}×${Un.portrait.height}`
      },
      {
        value: "landscape",
        label: "横图",
        dimText: `${Un.landscape.width}×${Un.landscape.height}`
      },
      {
        value: "square",
        label: "方图",
        dimText: `${Un.square.width}×${Un.square.height}`
      },
      { value: "custom", label: "自定义", dimText: "手填宽高" }
    ], f = [
      { token: "%prompt%", desc: "主词" },
      { token: "%nl%", desc: "自然语言段" },
      { token: "%negative_prompt%", desc: "负面词" },
      { token: "%width%", desc: "宽度" },
      { token: "%height%", desc: "高度" },
      { token: "%seed%", desc: "随机种子" }
    ], l = /* @__PURE__ */ ge(null), u = /* @__PURE__ */ ge(null), p = ce(
      () => {
        var k;
        return !!((k = l.value) != null && k.naiModel.startsWith("nai-diffusion-5-"));
      }
    ), y = ce(
      () => {
        var k;
        return ((k = l.value) == null ? void 0 : k.naiModel) === "nai-diffusion-5-full-medium";
      }
    ), $ = ce(() => {
      var v;
      const k = (v = l.value) == null ? void 0 : v.backendType;
      return k ? V.imageConnections.filter((E) => E.type === k).map((E) => ({
        value: E.id,
        label: E.name,
        subtitle: E.endpoint
      })) : [];
    }), w = ce(
      () => V.llmPresets.map((k) => ({
        value: k.id,
        label: k.name,
        subtitle: `目标：${k.targetHint}`
      }))
    ), C = ce(
      () => V.stylePresets.map((k) => ({
        value: k.id,
        label: k.name,
        thumbnail: k.coverImage
      }))
    ), z = ce(() => {
      var v;
      const k = ((v = l.value) == null ? void 0 : v.workflowJson) ?? "";
      return k.trim().length > 0 && vi(k);
    }), T = ce(() => {
      var E;
      const k = ((E = l.value) == null ? void 0 : E.workflowJson) ?? "", v = k.includes("%prompt%") || k.includes("%nl%");
      return f.map((se) => ({
        ...se,
        found: k.includes(se.token),
        requiredMissing: k.trim().length > 0 && !v && (se.token === "%prompt%" || se.token === "%nl%")
      }));
    }), U = ce(() => {
      var v;
      const k = ((v = l.value) == null ? void 0 : v.workflowJson) ?? "";
      if (!k.trim())
        return {
          status: "empty",
          message: "请粘贴或导入从 ComfyUI 导出的 API 格式 JSON（需含 %prompt% 或 %nl%）"
        };
      try {
        const E = Gc(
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
    function H(k) {
      var v;
      return ((v = V.imageConnections.find((E) => E.id === k)) == null ? void 0 : v.name) ?? "未绑定连接";
    }
    function j(k) {
      if (k.defaultSize === "custom")
        return `自定义 ${k.defaultCustomWidth ?? 1024}×${k.defaultCustomHeight ?? 1024}`;
      const v = Un[k.defaultSize];
      return `${k.defaultSize === "portrait" ? "竖图" : k.defaultSize === "landscape" ? "横图" : "方图"} ${v.width}×${v.height}`;
    }
    function O(k, v) {
      k.naiModel = v, v.startsWith("nai-diffusion-5-") && (k.naiNoiseSchedule = "karras"), v === "nai-diffusion-5-full-medium" && (k.naiSteps = "14", k.naiSampler = "k_euler_ancestral", k.naiCfgRescale = "0", k.naiNoiseSchedule = "karras");
    }
    function L(k) {
      const v = l.value;
      if (!v || v.backendType === k) return;
      v.backendType = k;
      const E = V.imageConnections.find((se) => se.type === k);
      v.connectionId = (E == null ? void 0 : E.id) ?? "", k === "nai" && (v.promptMode = "tags", O(v, v.naiModel));
    }
    function q() {
      var v, E;
      const k = V.imageConnections.find((se) => se.type === "nai");
      l.value = {
        id: Ct("profile"),
        isNew: !0,
        name: `模型方案 ${V.profiles.length + 1}`,
        backendType: "nai",
        connectionId: (k == null ? void 0 : k.id) ?? "",
        promptMode: "tags",
        llmPresetId: ((v = V.llmPresets[0]) == null ? void 0 : v.id) ?? "",
        defaultStylePresetId: ((E = V.stylePresets[0]) == null ? void 0 : E.id) ?? "",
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
    function J(k) {
      var se;
      const v = k.naiParams, E = {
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
        naiModel: (v == null ? void 0 : v.model) ?? "nai-diffusion-5-full",
        naiSteps: String((v == null ? void 0 : v.steps) ?? 23),
        naiScale: String((v == null ? void 0 : v.scale) ?? 5),
        naiCfgRescale: String((v == null ? void 0 : v.cfgRescale) ?? 0),
        naiSampler: (v == null ? void 0 : v.sampler) ?? "k_euler_ancestral",
        naiNoiseSchedule: (v == null ? void 0 : v.noiseSchedule) ?? "karras",
        naiUseCharCaptions: (v == null ? void 0 : v.useCharCaptions) ?? !0,
        naiSeed: v == null ? void 0 : v.seed,
        naiVarietyBoost: v == null ? void 0 : v.varietyBoost,
        workflowJson: ((se = k.comfyParams) == null ? void 0 : se.workflowJson) ?? ""
      };
      O(E, E.naiModel), l.value = E;
    }
    function Y() {
      const k = l.value;
      if (!k) return;
      if (k.backendType === "comfyui" && z.value) {
        t.error("工作流包含疑似密钥或敏感请求头，请移除后再保存");
        return;
      }
      if (k.backendType === "comfyui" && U.value.status === "error") {
        t.error(U.value.message || "工作流格式有误，请修正后再保存");
        return;
      }
      const v = (ae) => Math.max(64, Math.min(2048, Math.round(Number(ae) || 1024))), E = (ae, le, he, ke, Ie = !1) => {
        const _e = ae.trim();
        if (!_e) return le;
        const Oe = Number(_e);
        if (!Number.isFinite(Oe)) return le;
        const Xe = Math.max(he, Math.min(ke, Oe));
        return Ie ? Math.round(Xe) : Xe;
      }, se = k.naiModel === "nai-diffusion-5-full-medium", pe = k.naiModel.startsWith("nai-diffusion-5-"), B = {
        id: k.id,
        name: k.name.trim() || "未命名方案",
        backendType: k.backendType,
        connectionId: k.connectionId,
        promptMode: k.promptMode,
        llmPresetId: k.llmPresetId,
        defaultStylePresetId: k.defaultStylePresetId,
        defaultSize: k.defaultSize,
        ...k.defaultSize === "custom" ? {
          defaultCustomWidth: v(k.defaultCustomWidth),
          defaultCustomHeight: v(k.defaultCustomHeight)
        } : {},
        ...k.backendType === "nai" ? {
          naiParams: {
            model: k.naiModel,
            steps: se ? 14 : E(k.naiSteps, 23, 1, 50, !0),
            scale: E(k.naiScale, 5, 0, 100),
            cfgRescale: se ? 0 : E(k.naiCfgRescale, 0, 0, 1),
            sampler: se ? "k_euler_ancestral" : k.naiSampler,
            noiseSchedule: pe ? "karras" : k.naiNoiseSchedule,
            useCharCaptions: k.naiUseCharCaptions,
            ...k.naiVarietyBoost !== void 0 ? { varietyBoost: k.naiVarietyBoost } : {},
            ...k.naiSeed !== void 0 ? { seed: k.naiSeed } : {}
          }
        } : {
          comfyParams: {
            workflowJson: k.workflowJson
          }
        }
      }, D = V.profiles.findIndex((ae) => ae.id === B.id), W = D >= 0 ? JSON.parse(JSON.stringify(V.profiles[D])) : null;
      if (D >= 0 ? V.profiles.splice(D, 1, B) : V.profiles.push(B), V.activeProfileId || (V.activeProfileId = B.id), !Me(t)) {
        if (W && D >= 0)
          V.profiles.splice(D, 1, W);
        else if (D === -1) {
          const ae = V.profiles.findIndex((le) => le.id === B.id);
          ae >= 0 && V.profiles.splice(ae, 1);
        }
        return;
      }
      t.success(`已保存模型方案「${B.name}」`), l.value = null;
    }
    function K(k) {
      V.activeProfileId = k.id, Me(t) && t.success(`已将「${k.name}」设为当前默认方案`);
    }
    async function G(k) {
      var se, pe;
      if (!await n({
        title: "删除模型方案",
        message: `确定删除方案「${k.name}」吗？已有插图记录不会受影响。`,
        confirmText: "确认删除",
        danger: !0
      })) return;
      const E = V.profiles.findIndex((B) => B.id === k.id);
      E >= 0 && V.profiles.splice(E, 1), V.activeProfileId === k.id && (V.activeProfileId = ((se = V.profiles[0]) == null ? void 0 : se.id) ?? ""), ((pe = l.value) == null ? void 0 : pe.id) === k.id && (l.value = null), Me(t) && t.success(`已删除模型方案「${k.name}」`);
    }
    function Q() {
      var k;
      (k = u.value) == null || k.click();
    }
    async function S(k) {
      var se;
      const v = k.target, E = (se = v.files) == null ? void 0 : se[0];
      if (v.value = "", !(!E || !l.value))
        try {
          const pe = await E.text();
          l.value.workflowJson = pe, vi(pe) ? t.warning("已导入工作流，但检测到疑似密钥字段，请清理后再保存") : t.success(`已导入工作流文件「${E.name}」`);
        } catch {
          t.error("读取工作流文件失败");
        }
    }
    return (k, v) => (_(), A("div", N2, [
      d("header", O2, [
        v[20] || (v[20] = d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "模型方案")
        ], -1)),
        d("div", z2, [
          b(m(oe), {
            variant: "primary",
            size: "sm",
            "data-ink-action": "add-profile",
            onClick: q
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              v[19] || (v[19] = d("span", null, "新建方案", -1))
            ]),
            _: 1
          })
        ])
      ]),
      m(V).profiles.length === 0 && !l.value ? (_(), $e(m(En), {
        key: 0,
        icon: "layers",
        title: "暂无模型方案"
      }, {
        default: ne(() => [
          b(m(oe), {
            variant: "primary",
            size: "sm",
            onClick: q
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "plus",
                size: 14
              }),
              v[21] || (v[21] = d("span", null, "新建第一个方案", -1))
            ]),
            _: 1
          })
        ]),
        _: 1
      })) : m(V).profiles.length > 0 ? (_(), A("div", L2, [
        (_(!0), A(ve, null, Le(m(V).profiles, (E) => {
          var se, pe;
          return _(), A("div", {
            key: E.id,
            class: me(["ink-list-row", { "ink-list-row--editing": ((se = l.value) == null ? void 0 : se.id) === E.id }]),
            "data-ink-profile-id": E.id
          }, [
            d("div", D2, [
              d("div", U2, [
                d("span", V2, F(E.name), 1),
                m(V).activeProfileId === E.id ? (_(), A("span", j2, " 当前默认 ")) : Z("", !0),
                d("span", H2, F(E.backendType === "nai" ? "NovelAI" : "ComfyUI"), 1),
                E.backendType === "nai" && ((pe = E.naiParams) == null ? void 0 : pe.model) === "nai-diffusion-5-full-medium" ? (_(), A("span", B2, " 性能版锁定参数 ")) : Z("", !0)
              ]),
              d("div", F2, [
                d("span", null, "连接：" + F(H(E.connectionId)), 1),
                E.backendType === "nai" && E.naiParams ? (_(), A("span", J2, F(E.naiParams.model), 1)) : Z("", !0),
                d("span", null, "格式：" + F(E.promptMode), 1),
                d("span", null, "画幅：" + F(j(E)), 1)
              ])
            ]),
            d("div", W2, [
              m(V).activeProfileId !== E.id ? (_(), $e(m(oe), {
                key: 0,
                variant: "ghost",
                size: "sm",
                "data-ink-action": "set-default-profile",
                onClick: (B) => K(E)
              }, {
                default: ne(() => [...v[22] || (v[22] = [
                  Ce(" 设为默认 ", -1)
                ])]),
                _: 1
              }, 8, ["onClick"])) : Z("", !0),
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "edit-profile",
                onClick: (B) => J(E)
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "edit",
                    size: 13
                  }),
                  v[23] || (v[23] = d("span", null, "编辑", -1))
                ]),
                _: 1
              }, 8, ["onClick"]),
              b(m(oe), {
                variant: "ghost",
                size: "sm",
                "data-ink-action": "delete-profile",
                onClick: (B) => G(E)
              }, {
                default: ne(() => [
                  b(m(ie), {
                    name: "trash",
                    size: 13
                  }),
                  v[24] || (v[24] = d("span", null, "删除", -1))
                ]),
                _: 1
              }, 8, ["onClick"])
            ])
          ], 10, R2);
        }), 128))
      ])) : Z("", !0),
      l.value ? (_(), A("div", K2, [
        d("div", q2, [
          d("h4", G2, F(l.value.isNew ? "新建模型方案" : "编辑模型方案"), 1),
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            "icon-only": "",
            "aria-label": "取消编辑",
            onClick: v[0] || (v[0] = (E) => l.value = null)
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "close",
                size: 15
              })
            ]),
            _: 1
          })
        ]),
        d("div", Y2, [
          b(m(Te), {
            modelValue: l.value.name,
            "onUpdate:modelValue": v[1] || (v[1] = (E) => l.value.name = E),
            label: "方案名称",
            placeholder: "例如：NAI V5 / ComfyUI Anima",
            "data-ink-input": "profile-name"
          }, null, 8, ["modelValue"]),
          d("div", X2, [
            v[25] || (v[25] = d("span", { class: "ink-field-label" }, "生图后端", -1)),
            d("div", Z2, [
              d("button", {
                type: "button",
                class: me(["ink-segmented-btn", { "ink-segmented-btn--active": l.value.backendType === "nai" }]),
                "data-ink-backend-btn": "nai",
                onClick: v[2] || (v[2] = (E) => L("nai"))
              }, " NovelAI (V4.5/V5) ", 2),
              d("button", {
                type: "button",
                class: me(["ink-segmented-btn", { "ink-segmented-btn--active": l.value.backendType === "comfyui" }]),
                "data-ink-backend-btn": "comfyui",
                onClick: v[3] || (v[3] = (E) => L("comfyui"))
              }, " ComfyUI 工作流 ", 2)
            ])
          ])
        ]),
        d("div", Q2, [
          b(m(Ze), {
            "model-value": l.value.connectionId,
            options: $.value,
            label: "绑定生图连接",
            placeholder: "选择连接...",
            "empty-text": "请先在 API 连接库中添加对应后端连接",
            "onUpdate:modelValue": v[4] || (v[4] = (E) => {
              l.value && (l.value.connectionId = String(E));
            })
          }, null, 8, ["model-value", "options"]),
          b(m(Ze), {
            "model-value": l.value.promptMode,
            options: s,
            label: "提示词与角色展开格式",
            "onUpdate:modelValue": v[5] || (v[5] = (E) => {
              l.value && (l.value.promptMode = E);
            })
          }, null, 8, ["model-value"])
        ]),
        d("div", eS, [
          b(m(Ze), {
            "model-value": l.value.llmPresetId,
            options: w.value,
            label: "配套提示词 LLM 预设",
            placeholder: "选择 LLM 预设...",
            "onUpdate:modelValue": v[6] || (v[6] = (E) => {
              l.value && (l.value.llmPresetId = String(E));
            })
          }, null, 8, ["model-value", "options"]),
          b(m(Ze), {
            "model-value": l.value.defaultStylePresetId,
            options: C.value,
            label: "默认画风 / 正负面预设",
            placeholder: "选择画风预设...",
            "onUpdate:modelValue": v[7] || (v[7] = (E) => {
              l.value && (l.value.defaultStylePresetId = String(E));
            })
          }, null, 8, ["model-value", "options"])
        ]),
        d("div", tS, [
          v[26] || (v[26] = d("h5", { class: "ink-editor-subtitle" }, "默认画幅", -1)),
          d("div", nS, [
            (_(), A(ve, null, Le(c, (E) => d("button", {
              key: E.value,
              type: "button",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": l.value.defaultSize === E.value }]),
              "data-ink-size-btn": E.value,
              onClick: (se) => l.value.defaultSize = E.value
            }, [
              d("span", null, F(E.label), 1),
              d("span", aS, F(E.dimText), 1)
            ], 10, iS)), 64))
          ]),
          l.value.defaultSize === "custom" ? (_(), A("div", rS, [
            b(m(Te), {
              modelValue: l.value.defaultCustomWidth,
              "onUpdate:modelValue": v[8] || (v[8] = (E) => l.value.defaultCustomWidth = E),
              type: "number",
              label: "自定义宽度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: l.value.defaultCustomHeight,
              "onUpdate:modelValue": v[9] || (v[9] = (E) => l.value.defaultCustomHeight = E),
              type: "number",
              label: "自定义高度 (px)",
              min: 64,
              max: 2048,
              step: "64",
              hint: "64 ~ 2048，建议为 64 的倍数"
            }, null, 8, ["modelValue"])
          ])) : Z("", !0)
        ]),
        l.value.backendType === "nai" ? (_(), A("div", oS, [
          d("h5", sS, [
            v[27] || (v[27] = d("span", null, "NovelAI 参数", -1)),
            y.value ? (_(), A("span", lS, " 性能版锁定参数 ")) : Z("", !0)
          ]),
          b(m(Ze), {
            "model-value": l.value.naiModel,
            options: m(a),
            label: "模型",
            "data-ink-select": "nai-model",
            "onUpdate:modelValue": v[10] || (v[10] = (E) => {
              l.value && O(l.value, E);
            })
          }, null, 8, ["model-value", "options"]),
          y.value ? (_(), A("div", dS, [
            b(m(ie), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            v[28] || (v[28] = d("div", { class: "ink-callout-body" }, [
              d("span", null, "性能版已锁定 14 步、Euler Ancestral、Karras 与官方 Heavy UC。")
            ], -1))
          ])) : Z("", !0),
          d("div", cS, [
            b(m(Te), {
              modelValue: l.value.naiSteps,
              "onUpdate:modelValue": v[11] || (v[11] = (E) => l.value.naiSteps = E),
              type: "number",
              label: "采样步数 (Steps)",
              min: 1,
              max: 50,
              disabled: y.value,
              hint: y.value ? "性能版锁定 14 步" : "建议 23 ~ 28",
              "data-ink-input": "nai-steps"
            }, null, 8, ["modelValue", "disabled", "hint"]),
            b(m(Te), {
              modelValue: l.value.naiScale,
              "onUpdate:modelValue": v[12] || (v[12] = (E) => l.value.naiScale = E),
              type: "number",
              label: "提示词引导 (Scale)",
              min: 0,
              max: 100,
              step: "0.5",
              hint: "推荐 4.5 ~ 6",
              "data-ink-input": "nai-scale"
            }, null, 8, ["modelValue"]),
            b(m(Te), {
              modelValue: l.value.naiCfgRescale,
              "onUpdate:modelValue": v[13] || (v[13] = (E) => l.value.naiCfgRescale = E),
              type: "number",
              label: "CFG Rescale",
              min: 0,
              max: 1,
              step: "0.05",
              disabled: y.value,
              hint: y.value ? "性能版锁定 0" : "0 ~ 1",
              "data-ink-input": "nai-cfg-rescale"
            }, null, 8, ["modelValue", "disabled", "hint"])
          ]),
          d("div", uS, [
            b(m(Ze), {
              "model-value": l.value.naiSampler,
              options: r,
              label: "采样器 (Sampler)",
              disabled: y.value,
              hint: y.value ? "性能版锁定 k_euler_ancestral" : void 0,
              "data-ink-select": "nai-sampler",
              "onUpdate:modelValue": v[14] || (v[14] = (E) => {
                l.value && (l.value.naiSampler = E);
              })
            }, null, 8, ["model-value", "disabled", "hint"]),
            b(m(Ze), {
              "model-value": l.value.naiNoiseSchedule,
              options: o,
              label: "噪声调度 (Noise Schedule)",
              disabled: p.value,
              hint: p.value ? "V5 模型固定使用 karras 防止 400 报错" : "V4.5 可选",
              "data-ink-select": "nai-schedule",
              "onUpdate:modelValue": v[15] || (v[15] = (E) => {
                l.value && (l.value.naiNoiseSchedule = E);
              })
            }, null, 8, ["model-value", "disabled", "hint"])
          ]),
          b(m(Ni), {
            modelValue: l.value.naiUseCharCaptions,
            "onUpdate:modelValue": v[16] || (v[16] = (E) => l.value.naiUseCharCaptions = E),
            label: "多角色分栏",
            description: "按角色独立定位构图"
          }, null, 8, ["modelValue"])
        ])) : (_(), A("div", fS, [
          d("div", pS, [
            v[30] || (v[30] = d("h5", { class: "ink-editor-subtitle" }, "ComfyUI API 工作流", -1)),
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              "data-ink-action": "import-workflow-json",
              onClick: Q
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 14
                }),
                v[29] || (v[29] = d("span", null, "导入 JSON", -1))
              ]),
              _: 1
            }),
            d("input", {
              ref_key: "workflowFileInput",
              ref: u,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: S
            }, null, 544)
          ]),
          d("div", mS, [
            (_(!0), A(ve, null, Le(T.value, (E) => (_(), A("span", {
              key: E.token,
              class: me(["ink-placeholder-chip", {
                "ink-placeholder-chip--found": E.found,
                "ink-placeholder-chip--required-missing": E.requiredMissing
              }]),
              "data-ink-placeholder": E.token,
              "data-found": E.found ? "true" : "false"
            }, [
              b(m(ie), {
                name: E.found ? "check" : "info",
                size: 11
              }, null, 8, ["name"]),
              d("span", null, F(E.token), 1),
              d("span", null, "· " + F(E.desc), 1)
            ], 10, gS))), 128))
          ]),
          z.value ? (_(), A("div", hS, [
            b(m(ie), {
              name: "alert",
              size: 15,
              class: "ink-callout-icon"
            }),
            v[31] || (v[31] = d("div", { class: "ink-callout-body" }, [
              d("span", null, "检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。")
            ], -1))
          ])) : Z("", !0),
          b(m(nt), {
            modelValue: l.value.workflowJson,
            "onUpdate:modelValue": v[17] || (v[17] = (E) => l.value.workflowJson = E),
            label: "API 格式工作流内容",
            placeholder: '{"3": {"class_type": "KSampler", "inputs": {"seed": "%seed%"}}}',
            monospace: "",
            rows: 10,
            error: U.value.status === "error" ? U.value.message : void 0,
            hint: U.value.status !== "error" ? U.value.message : void 0,
            "data-ink-input": "comfy-workflow"
          }, null, 8, ["modelValue", "error", "hint"])
        ])),
        d("div", kS, [
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            onClick: v[18] || (v[18] = (E) => l.value = null)
          }, {
            default: ne(() => [...v[32] || (v[32] = [
              Ce("取消", -1)
            ])]),
            _: 1
          }),
          b(m(oe), {
            variant: "primary",
            size: "sm",
            disabled: l.value.backendType === "comfyui" && (z.value || U.value.status === "error"),
            "data-ink-action": "save-profile",
            onClick: Y
          }, {
            default: ne(() => [...v[33] || (v[33] = [
              Ce(" 保存方案 ", -1)
            ])]),
            _: 1
          }, 8, ["disabled"])
        ])
      ])) : Z("", !0)
    ]));
  }
}), bS = {
  class: "ink-page",
  "data-ink-page": "settings"
}, yS = { class: "ink-section ink-section--flush" }, xS = { class: "ink-editor-grid ink-editor-grid--2" }, wS = { class: "ink-section" }, SS = { class: "ink-setting-row" }, _S = { class: "ink-setting-row" }, CS = { class: "ink-range-wrap" }, IS = ["value"], $S = { class: "ink-range-value" }, PS = { class: "ink-setting-row" }, ES = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动选句"
}, TS = ["data-ink-auto-select-override", "onClick"], AS = { class: "ink-setting-row" }, MS = { class: "ink-setting-row" }, NS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "当前聊天自动生图"
}, OS = ["data-ink-auto-generate-override", "onClick"], zS = { class: "ink-section" }, LS = { class: "ink-setting-row" }, RS = { class: "ink-range-wrap" }, DS = ["value"], US = { class: "ink-range-value" }, VS = { class: "ink-setting-row" }, jS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "画廊缓存上限"
}, HS = ["data-ink-history-limit", "onClick"], BS = { class: "ink-section" }, FS = { class: "ink-setting-row" }, JS = {
  class: "ink-segmented",
  role: "radiogroup",
  "aria-label": "界面主题"
}, WS = ["data-ink-theme-btn", "onClick"], KS = { class: "ink-setting-row" }, qS = { class: "ink-section" }, GS = { class: "ink-page-actions" }, YS = {
  key: 0,
  class: "ink-editor",
  "data-ink-import-settings-panel": ""
}, XS = { class: "ink-editor-head" }, ZS = { class: "ink-editor-foot" }, QS = /* @__PURE__ */ Be({
  __name: "SettingsPage",
  setup(e) {
    const t = On(), n = /* @__PURE__ */ ge(!1), i = /* @__PURE__ */ ge(""), a = /* @__PURE__ */ ge(null), r = ce(
      () => V.llmConnections.map((Y) => ({
        value: Y.id,
        label: Y.name,
        subtitle: Y.mode === "st_main" ? "跟随酒馆主 API" : Y.model || Y.baseUrl
      }))
    ), o = ce(
      () => V.profiles.map((Y) => ({
        value: Y.id,
        label: Y.name,
        subtitle: Y.backendType === "nai" ? "NovelAI" : "ComfyUI"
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
    function l(Y) {
      return Y === !0 ? "on" : Y === !1 ? "off" : "inherit";
    }
    function u(Y) {
      V.activeLlmConnectionId = String(Y), Me(t);
    }
    function p(Y) {
      V.activeProfileId = String(Y), Me(t);
    }
    function y(Y) {
      V.autoSelectOnAssistantMessage = Y, Me(t);
    }
    function $(Y) {
      const K = Math.max(1, Math.min(5, Number(Y.target.value) || 2));
      V.autoSelectMaxSentences = K, Me(t);
    }
    async function w(Y) {
      Y === "inherit" ? delete Ne.autoSelectOverride : Ne.autoSelectOverride = Y === "on", await Ca(t);
    }
    function C(Y) {
      V.autoGenerateAfterPrompt = Y, Me(t);
    }
    async function z(Y) {
      Y === "inherit" ? delete Ne.autoGenerateOverride : Ne.autoGenerateOverride = Y === "on", await Ca(t);
    }
    function T(Y) {
      const K = Math.max(0, Math.min(5, Number(Y.target.value) || 0));
      V.contextPreviousMessages = K, Me(t);
    }
    async function U(Y) {
      const K = V.imageHistoryLimit;
      if (V.imageHistoryLimit = Y, !Me(t)) {
        V.imageHistoryLimit = K;
        return;
      }
      try {
        await Mv(V.imageHistoryLimit);
      } catch (G) {
        t.error(G instanceof Error ? G.message : "更新画廊缓存失败");
      }
    }
    function H(Y) {
      V.theme = Y, dr(Y), Me(t);
    }
    function j(Y) {
      V.showFloatingBall = Y, Me(t);
    }
    async function O() {
      try {
        const Y = pl();
        Lo("inkframe-settings.json", Y) ? t.success("已导出配置（不含密钥）") : await Zn(Y) ? t.success("已复制配置 JSON（不含密钥）") : t.error("导出失败");
      } catch (Y) {
        t.error(`导出失败：${Y instanceof Error ? Y.message : String(Y)}`);
      }
    }
    async function L() {
      try {
        const Y = pl();
        await Zn(Y) ? t.success("已复制配置 JSON（不含密钥）") : t.error("复制失败");
      } catch (Y) {
        t.error(`导出失败：${Y instanceof Error ? Y.message : String(Y)}`);
      }
    }
    function q(Y) {
      const K = Y.trim();
      if (!K) {
        t.warning("请先粘贴或选择配置 JSON");
        return;
      }
      try {
        const Q = rt() ?? { extensionSettings: {} };
        Bm(K, Q), dr(V.theme), t.success("已导入配置"), i.value = "", n.value = !1;
      } catch (G) {
        t.error(`导入配置失败：${G instanceof Error ? G.message : String(G)}`);
      }
    }
    async function J(Y) {
      var Q;
      const K = Y.target, G = (Q = K.files) == null ? void 0 : Q[0];
      if (K.value = "", !!G)
        try {
          q(await G.text());
        } catch {
          t.error("读取文件失败");
        }
    }
    return (Y, K) => (_(), A("div", bS, [
      K[22] || (K[22] = d("header", { class: "ink-page-header" }, [
        d("div", { class: "ink-page-heading" }, [
          d("h2", { class: "ink-page-title" }, "通用设置")
        ])
      ], -1)),
      d("section", yS, [
        K[5] || (K[5] = d("h3", { class: "ink-section-title" }, "默认配置", -1)),
        d("div", xS, [
          b(m(Ze), {
            "model-value": m(V).activeLlmConnectionId,
            options: r.value,
            label: "提示词 LLM",
            placeholder: "选择渠道...",
            "data-ink-select": "default-llm",
            "onUpdate:modelValue": u
          }, null, 8, ["model-value", "options"]),
          b(m(Ze), {
            "model-value": m(V).activeProfileId,
            options: o.value,
            label: "模型方案",
            placeholder: "选择方案...",
            "data-ink-select": "default-profile",
            "onUpdate:modelValue": p
          }, null, 8, ["model-value", "options"])
        ])
      ]),
      d("section", wS, [
        K[9] || (K[9] = d("h3", { class: "ink-section-title" }, "自动化", -1)),
        d("div", SS, [
          b(m(Ni), {
            "model-value": m(V).autoSelectOnAssistantMessage,
            label: "回复后自动选句写词",
            "data-ink-switch": "auto-select-global",
            "onUpdate:modelValue": y
          }, null, 8, ["model-value"])
        ]),
        d("div", _S, [
          K[6] || (K[6] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "单楼选句上限")
          ], -1)),
          d("div", CS, [
            d("input", {
              type: "range",
              class: "ink-range",
              min: "1",
              max: "5",
              step: "1",
              value: m(V).autoSelectMaxSentences,
              "aria-label": "单楼选句上限",
              "data-ink-range": "auto-select-max",
              onInput: $
            }, null, 40, IS),
            d("span", $S, F(m(V).autoSelectMaxSentences) + " 句", 1)
          ])
        ]),
        d("div", PS, [
          K[7] || (K[7] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "当前聊天 · 自动选句")
          ], -1)),
          d("div", ES, [
            (_(), A(ve, null, Le(s, (G) => d("button", {
              key: G.value,
              type: "button",
              class: me(["ink-segmented-btn", {
                "ink-segmented-btn--active": l(m(Ne).autoSelectOverride) === G.value
              }]),
              "data-ink-auto-select-override": G.value,
              onClick: (Q) => w(G.value)
            }, F(G.label), 11, TS)), 64))
          ])
        ]),
        d("div", AS, [
          b(m(Ni), {
            "model-value": m(V).autoGenerateAfterPrompt,
            label: "写词后自动生图",
            description: "关闭时停留在草稿态",
            "data-ink-switch": "auto-generate-global",
            "onUpdate:modelValue": C
          }, null, 8, ["model-value"])
        ]),
        d("div", MS, [
          K[8] || (K[8] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "当前聊天 · 自动生图")
          ], -1)),
          d("div", NS, [
            (_(), A(ve, null, Le(s, (G) => d("button", {
              key: G.value,
              type: "button",
              class: me(["ink-segmented-btn", {
                "ink-segmented-btn--active": l(m(Ne).autoGenerateOverride) === G.value
              }]),
              "data-ink-auto-generate-override": G.value,
              onClick: (Q) => z(G.value)
            }, F(G.label), 11, OS)), 64))
          ])
        ])
      ]),
      d("section", zS, [
        d("div", LS, [
          K[10] || (K[10] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "前文上下文楼数"),
            d("span", { class: "ink-setting-desc" }, "0 为仅看本楼")
          ], -1)),
          d("div", RS, [
            d("input", {
              type: "range",
              class: "ink-range",
              min: "0",
              max: "5",
              step: "1",
              value: m(V).contextPreviousMessages,
              "aria-label": "前文上下文楼数",
              "data-ink-range": "context-messages",
              onInput: T
            }, null, 40, DS),
            d("span", US, F(m(V).contextPreviousMessages) + " 楼", 1)
          ])
        ]),
        d("div", VS, [
          K[11] || (K[11] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "画廊缓存上限"),
            d("span", { class: "ink-setting-desc" }, "超出时优先淘汰未收藏")
          ], -1)),
          d("div", jS, [
            (_(), A(ve, null, Le(f, (G) => d("button", {
              key: G,
              type: "button",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": m(V).imageHistoryLimit === G }]),
              "data-ink-history-limit": G,
              onClick: (Q) => U(G)
            }, F(G) + " 张 ", 11, HS)), 64))
          ])
        ])
      ]),
      d("section", BS, [
        K[13] || (K[13] = d("h3", { class: "ink-section-title" }, "外观", -1)),
        d("div", FS, [
          K[12] || (K[12] = d("div", { class: "ink-setting-info" }, [
            d("span", { class: "ink-setting-label" }, "界面主题")
          ], -1)),
          d("div", JS, [
            (_(), A(ve, null, Le(c, (G) => d("button", {
              key: G.value,
              type: "button",
              class: me(["ink-segmented-btn", { "ink-segmented-btn--active": m(V).theme === G.value }]),
              "data-ink-theme-btn": G.value,
              onClick: (Q) => H(G.value)
            }, F(G.label), 11, WS)), 64))
          ])
        ]),
        d("div", KS, [
          b(m(Ni), {
            "model-value": m(V).showFloatingBall,
            label: "显示悬浮球",
            "data-ink-switch": "floating-ball",
            "onUpdate:modelValue": j
          }, null, 8, ["model-value"])
        ])
      ]),
      d("section", qS, [
        K[21] || (K[21] = d("div", { class: "ink-section-head" }, [
          d("h3", { class: "ink-section-title" }, "配置备份"),
          d("span", { class: "ink-field-hint" }, "不含本机密钥")
        ], -1)),
        d("div", GS, [
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "export-settings",
            onClick: O
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "download",
                size: 14
              }),
              K[14] || (K[14] = d("span", null, "导出 JSON", -1))
            ]),
            _: 1
          }),
          b(m(oe), {
            variant: "ghost",
            size: "sm",
            "data-ink-action": "copy-settings-json",
            onClick: L
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "copy",
                size: 14
              }),
              K[15] || (K[15] = d("span", null, "复制 JSON", -1))
            ]),
            _: 1
          }),
          b(m(oe), {
            variant: "secondary",
            size: "sm",
            "data-ink-action": "toggle-import-settings",
            onClick: K[0] || (K[0] = (G) => n.value = !n.value)
          }, {
            default: ne(() => [
              b(m(ie), {
                name: "upload",
                size: 14
              }),
              K[16] || (K[16] = d("span", null, "导入 JSON", -1))
            ]),
            _: 1
          })
        ]),
        n.value ? (_(), A("div", YS, [
          d("div", XS, [
            K[18] || (K[18] = d("h4", { class: "ink-editor-title" }, "导入配置", -1)),
            b(m(oe), {
              variant: "secondary",
              size: "sm",
              onClick: K[1] || (K[1] = (G) => {
                var Q;
                return (Q = a.value) == null ? void 0 : Q.click();
              })
            }, {
              default: ne(() => [
                b(m(ie), {
                  name: "upload",
                  size: 13
                }),
                K[17] || (K[17] = d("span", null, "选择 JSON", -1))
              ]),
              _: 1
            }),
            d("input", {
              ref_key: "importFileInput",
              ref: a,
              type: "file",
              accept: ".json,application/json",
              class: "ink-sr-file-input",
              onChange: J
            }, null, 544)
          ]),
          b(m(nt), {
            modelValue: i.value,
            "onUpdate:modelValue": K[2] || (K[2] = (G) => i.value = G),
            label: "粘贴配置 JSON",
            monospace: "",
            rows: 6,
            placeholder: '{"version": 1, ...}',
            "data-ink-input": "import-settings-json"
          }, null, 8, ["modelValue"]),
          d("div", ZS, [
            b(m(oe), {
              variant: "ghost",
              size: "sm",
              onClick: K[3] || (K[3] = (G) => n.value = !1)
            }, {
              default: ne(() => [...K[19] || (K[19] = [
                Ce("取消", -1)
              ])]),
              _: 1
            }),
            b(m(oe), {
              variant: "primary",
              size: "sm",
              "data-ink-action": "confirm-import-settings",
              onClick: K[4] || (K[4] = (G) => q(i.value))
            }, {
              default: ne(() => [...K[20] || (K[20] = [
                Ce(" 确认导入 ", -1)
              ])]),
              _: 1
            })
          ])
        ])) : Z("", !0)
      ])
    ]));
  }
}), e_ = {
  class: "ink-app-root",
  "data-ink-app-root": ""
}, t_ = { class: "ink-app-settings-modal" }, n_ = { class: "ink-settings-brand" }, i_ = {
  class: "ink-settings-brand-mark",
  "aria-hidden": "true"
}, a_ = { class: "ink-settings-shell" }, r_ = {
  class: "ink-settings-nav",
  "aria-label": "设置中心导航"
}, o_ = { class: "ink-settings-nav-summary" }, s_ = { class: "ink-settings-nav-meta" }, l_ = ["title"], d_ = { class: "ink-settings-nav-meta" }, c_ = ["title"], u_ = {
  class: "ink-settings-content",
  "data-ink-settings-content": ""
}, f_ = {
  key: 0,
  class: "ink-app-ann-bar-dock",
  "data-ink-app-annotation-dock": ""
}, p_ = /* @__PURE__ */ Be({
  __name: "App",
  props: {
    annotationSession: {}
  },
  emits: ["annotationSelect", "annotationRemove", "annotationClear", "annotationConfirm", "annotationCancel", "annotationClearRangeAnchor"],
  setup(e, { emit: t }) {
    const n = t, i = /* @__PURE__ */ ge(!1);
    let a = null;
    function r() {
      typeof window > "u" || typeof window.matchMedia != "function" || (i.value = window.matchMedia("(max-width: 768px)").matches);
    }
    Yo(() => {
      var z;
      typeof window < "u" && typeof window.matchMedia == "function" && (a = window.matchMedia("(max-width: 768px)"), i.value = a.matches, (z = a.addEventListener) == null || z.call(a, "change", r));
    }), ii(() => {
      var z;
      (z = a == null ? void 0 : a.removeEventListener) == null || z.call(a, "change", r);
    });
    const o = ce(
      () => Eb.map((z) => ({
        id: z.id,
        label: z.label,
        icon: z.icon,
        badge: z.id === "debug" && pt.length > 0 ? pt.length : void 0
      }))
    ), s = ce(
      () => {
        var z;
        return ((z = V.profiles.find((T) => T.id === V.activeProfileId)) == null ? void 0 : z.name) ?? "未选择";
      }
    ), c = ce(
      () => {
        var z;
        return ((z = V.llmConnections.find((T) => T.id === V.activeLlmConnectionId)) == null ? void 0 : z.name) ?? "未配置";
      }
    );
    function f(z) {
      z || Lr();
    }
    function l(z) {
      Ot.activeTab = z;
    }
    function u(z) {
      n("annotationSelect", z);
    }
    function p(z) {
      n("annotationRemove", z);
    }
    function y() {
      n("annotationClear");
    }
    function $() {
      n("annotationConfirm");
    }
    function w() {
      n("annotationCancel");
    }
    function C() {
      n("annotationClearRangeAnchor");
    }
    return (z, T) => (_(), A("div", e_, [
      d("div", t_, [
        b(m(Lh), {
          open: m(Ot).open,
          title: "Inkframe 设置中心",
          width: "xl",
          "onUpdate:open": f
        }, {
          header: ne(() => [
            d("div", n_, [
              d("span", i_, [
                b(m(ie), {
                  name: "highlighter",
                  size: 17
                })
              ]),
              T[0] || (T[0] = d("div", { class: "ink-settings-brand-text" }, [
                d("h2", { class: "ink-settings-brand-title" }, "Inkframe")
              ], -1))
            ])
          ]),
          default: ne(() => [
            d("div", a_, [
              d("nav", r_, [
                b(m(Ac), {
                  "model-value": m(Ot).activeTab,
                  tabs: o.value,
                  orientation: i.value ? "horizontal" : "vertical",
                  "onUpdate:modelValue": l
                }, null, 8, ["model-value", "tabs", "orientation"]),
                d("div", o_, [
                  d("div", s_, [
                    T[1] || (T[1] = d("span", { class: "ink-settings-nav-meta-label" }, "当前方案", -1)),
                    d("span", {
                      class: "ink-settings-nav-meta-value",
                      title: s.value
                    }, F(s.value), 9, l_)
                  ]),
                  d("div", d_, [
                    T[2] || (T[2] = d("span", { class: "ink-settings-nav-meta-label" }, "提示词 LLM", -1)),
                    d("span", {
                      class: "ink-settings-nav-meta-value",
                      title: c.value
                    }, F(c.value), 9, c_)
                  ])
                ])
              ]),
              d("main", u_, [
                m(Ot).activeTab === "connections" ? (_(), $e(i0, { key: 0 })) : m(Ot).activeTab === "profiles" ? (_(), $e(vS, { key: 1 })) : m(Ot).activeTab === "presets" ? (_(), $e(M2, { key: 2 })) : m(Ot).activeTab === "characters" ? (_(), $e(Ry, { key: 3 })) : m(Ot).activeTab === "gallery" ? (_(), $e($w, { key: 4 })) : m(Ot).activeTab === "debug" ? (_(), $e(Z0, { key: 5 })) : (_(), $e(QS, { key: 6 }))
              ])
            ])
          ]),
          _: 1
        }, 8, ["open"])
      ]),
      e.annotationSession && e.annotationSession.active ? (_(), A("div", f_, [
        b($b, {
          session: e.annotationSession,
          onSelect: u,
          onRemove: p,
          onClear: y,
          onConfirm: $,
          onCancel: w,
          onClearRangeAnchor: C
        }, null, 8, ["session"])
      ])) : Z("", !0),
      b(q1),
      b(m(Hh)),
      b(m(Xh))
    ]));
  }
});
let Ei, ht;
const ja = On(), lo = (e) => e instanceof Error ? e.message : String(e);
function co(e) {
  const t = e && typeof e == "object" ? e.messageId : e;
  return typeof t == "number" && Number.isSafeInteger(t) && t >= 0 ? t : void 0;
}
function Rl(e, t, n) {
  const i = document.createElement("button");
  return i.id = e, i.type = "button", i.className = "ink-floor-btn", i.title = t, i.setAttribute("aria-label", t), i.setAttribute("aria-haspopup", "dialog"), i.style.cssText = "flex-shrink:0;touch-action:manipulation;align-self:center", i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>', i.onclick = n, i;
}
function m_(e = {}) {
  if (Ei) return;
  ht == null || ht();
  let t = e.context ?? Dt();
  const n = [];
  Ei = n;
  try {
    let i = function(T) {
      var H, j, O;
      const U = /* @__PURE__ */ new Map();
      for (const L of document.querySelectorAll("#chat .mes[mesid]")) {
        const q = L.getAttribute("mesid");
        if (!/^\d+$/.test(q)) continue;
        const J = Number(q);
        (H = t.chat) != null && H[J] ? U.set(J, L) : (j = L.querySelector(".ink-floor-actions")) == null || j.remove();
      }
      for (const [L, q] of c)
        U.get(L) !== q && (s.disposeMessage(L), (O = q.querySelector(".ink-floor-actions")) == null || O.remove(), c.delete(L));
      for (const [L, q] of U)
        T !== void 0 && T !== L || (s.hydrateMessage(q, kt(t), L, t.chat[L]), c.set(L, q));
    }, a = function(T) {
      const U = co(T);
      (U === void 0 || Se.messageId === U) && _n(), i(U);
    }, r = function(T) {
      const U = kt(t);
      for (const H of [...Je.values()])
        H.target.chatId === U && (T === void 0 || H.target.messageId === T) && Si(H.target);
    }, o = function(T) {
      const U = co(T);
      r(U), a(T);
    };
    if (Um(t), Bi().catch(() => {
    }), gs(), n.push(() => yg()), dr(V.theme), n.push(Ig(), fn(() => V.theme, (T) => dr(T))), e.autoMount !== !1) {
      const T = $c({ id: "inkframe-app-host", extraCss: [Pb] });
      document.body.append(T.host);
      const U = Xd(p_, {
        annotationSession: Se,
        onAnnotationSelect: _c,
        onAnnotationRemove: sg,
        onAnnotationClear: lg,
        onAnnotationConfirm: () => void cg().catch((O) => ja.error(lo(O))),
        onAnnotationCancel: _n,
        onAnnotationClearRangeAnchor: () => {
          Se.rangeAnchorToken = null;
        }
      });
      n.push(() => {
        U.unmount(), T.dispose(), T.host.remove();
      }), U.mount(T.mountTarget);
      const H = document.querySelector("#extensionsMenu");
      if (H && !document.getElementById("inkframe-ext-menu-item")) {
        const O = Rl("inkframe-ext-menu-item", "Inkframe", () => du());
        O.append(document.createTextNode("Inkframe")), O.style.cssText += ";width:100%;justify-content:flex-start;gap:8px;padding:0 12px", H.append(O), n.push(() => {
          O.onclick = null, O.remove();
        });
      }
      let j;
      n.push(fn(() => V.showFloatingBall, (O) => {
        if (!O) {
          j == null || j.remove(), j = void 0;
          return;
        }
        j || (j = Rl("inkframe-floating-ball", "Inkframe 设置", () => Tb()), j.style.cssText += ";position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;border-radius:50%;background:var(--SmartThemeBlurTintColor,#1e2028);color:var(--SmartThemeBodyColor,#ece8e1)", document.body.append(j));
      }, { immediate: !0 })), n.push(() => {
        j && (j.onclick = null, j.remove());
      });
    }
    const s = Vv(sb({
      onOpenLightbox: Nv,
      onSelectExisting: (T, U) => {
        s.scrollToAnnotation(U);
      },
      onNotice: (T) => {
        ja.info(T);
      }
    })), c = /* @__PURE__ */ new Map();
    n.push(() => {
      var T;
      s.disposeAll();
      for (const U of c.values()) (T = U.querySelector(".ink-floor-actions")) == null || T.remove();
      c.clear();
    }), n.push(Zv(i)), n.push(db(() => i()));
    const f = pb();
    let l = !1, u = !1, p, y;
    const $ = (T) => `${dn(T)}:${Wa(T.mes)}`, w = () => {
      f.reset(), l = !1, u = !1, y = void 0, p = void 0;
    }, C = () => {
      var U, H;
      const T = (rt() ?? t).streamingProcessor;
      return !!(T && (T.isStopped || (H = (U = T.abortController) == null ? void 0 : U.signal) != null && H.aborted));
    }, z = () => {
      var O, L;
      if (!l || !u || !y) return;
      if (C()) {
        w();
        return;
      }
      const T = y, U = (O = t.chat) == null ? void 0 : O[T.id];
      if (!U || U !== T.message || kt(t) !== T.chatId || dn(U) !== T.swipeId || U.mes !== T.text) return;
      l = !1, y = void 0;
      const H = JSON.stringify([T.chatId, T.id, T.swipeId, Wa(T.text)]);
      f.complete(H, {
        isUser: U.is_user,
        isSystem: U.is_system,
        alreadyPlanned: ((L = cn(U)) == null ? void 0 : L.autoPlannedHash) === Wa(U.mes)
      }) && (Ne.autoSelectOverride ?? V.autoSelectOnAssistantMessage) && ou(T.id, { source: "auto" }).catch((q) => ja.error(lo(q)));
    };
    n.push(fb({
      CHAT_CHANGED: () => {
        _n(), $o(), t = rt() ?? t, bc(t), w(), s.disposeAll(), i();
      },
      MESSAGE_SWIPED: o,
      MESSAGE_UPDATED: o,
      MESSAGE_EDITED: o,
      MESSAGE_RENDERED: a,
      CHARACTER_MESSAGE_RENDERED: a,
      USER_MESSAGE_RENDERED: a,
      MESSAGE_DELETED: () => {
        _n(), $o(kt(t)), i();
      },
      MESSAGE_SWIPE_DELETED: (T) => {
        const U = ub(T);
        U && (Se.messageId === U.messageId && _n(), ob(U).catch((H) => ja.error(lo(H))));
      },
      GENERATION_STARTED: (T, U, H) => {
        var J;
        const j = typeof T == "string" ? T : void 0, O = j === "quiet" || !!(U != null && U.quiet);
        if (!!H || O || j === "dry-run" || j === "impersonate") {
          l || f.start({ type: j, dryRun: !!H, quiet: O });
          return;
        }
        f.start({ type: j, dryRun: !1, quiet: !1 }), l = !0, u = !1, y = void 0;
        const q = (J = t.chat) == null ? void 0 : J.at(-1);
        p = q ? { message: q, version: $(q) } : void 0;
      },
      GENERATION_STOPPED: () => {
        f.stop(), l = !1, y = void 0;
      },
      MESSAGE_RECEIVED: (T, U) => {
        var O, L;
        if (C()) {
          w();
          return;
        }
        const H = co(T), j = H === void 0 || (O = t.chat) == null ? void 0 : O[H];
        !l || H === void 0 || H !== (((L = t.chat) == null ? void 0 : L.length) ?? 0) - 1 || !j || j.is_user || j.is_system || !j.mes.trim() || U === "first_message" || (p == null ? void 0 : p.message) === j && p.version === $(j) || (y = { id: H, message: j, chatId: kt(t), swipeId: dn(j), text: j.mes }, u && queueMicrotask(z));
      },
      // stopGeneration() hides the Stop button (ENDED) before emitting STOPPED.
      // Let that synchronous cancellation win before dispatching a paid request.
      GENERATION_ENDED: () => {
        l && (u = !0, y && queueMicrotask(z));
      }
    }, t)), n.push(w), i();
  } catch (i) {
    throw g_(), i;
  }
}
function g_() {
  ht == null || ht(), Jt(), bi.value = "", _n(), $o(), Hc({ closeDb: !0 });
  for (const e of (Ei == null ? void 0 : Ei.splice(0).reverse()) ?? []) e();
  Ei = void 0, Lr(), Ph(), Tc();
}
function h_() {
  if (!rt() && !document.querySelector("#chat")) return;
  let t, n, i = 0;
  ht = () => {
    clearTimeout(t), n == null || n(), document.removeEventListener("DOMContentLoaded", a), ht = void 0;
  };
  function a() {
    const r = rt();
    if (r != null && r.eventSource && document.querySelector("#chat") && document.body) {
      ht == null || ht(), m_({ context: r });
      return;
    }
    !n && (r != null && r.eventSource) && (n = lu("APP_READY", a, r)), clearTimeout(t), ++i < 120 ? t = setTimeout(a, 250) : ht == null || ht();
  }
  document.addEventListener("DOMContentLoaded", a, { once: !0 }), a();
}
typeof window < "u" && typeof document < "u" && h_();
export {
  g_ as disposeInkframe,
  m_ as initInkframe
};
