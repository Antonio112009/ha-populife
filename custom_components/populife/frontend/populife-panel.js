var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=/* @__PURE__ */ new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:ee,getOwnPropertySymbols:te,getPrototypeOf:ne}=Object,f=globalThis,re=f.trustedTypes,ie=re?re.emptyScript:``,ae=f.reactiveElementPolyfillSupport,p=(e,t)=>e,m={toAttribute(e,t){switch(t){case Boolean:e=e?ie:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:m,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),f.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var h=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(p(`elementProperties`)))return;let e=ne(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(p(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(p(`properties`))){let e=this.properties,t=[...ee(e),...te(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?m:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?m:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};h.elementStyles=[],h.shadowRootOptions={mode:`open`},h[p(`elementProperties`)]=/* @__PURE__ */ new Map,h[p(`finalized`)]=/* @__PURE__ */ new Map,ae?.({ReactiveElement:h}),(f.reactiveElementVersions??=[]).push(`2.1.2`);var g=globalThis,ce=e=>e,_=g.trustedTypes,le=_?_.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,v=`$lit$`,y=`lit$${Math.random().toFixed(9).slice(2)}$`,b=`?`+y,ue=`<${b}>`,x=document,S=()=>x.createComment(``),C=e=>e===null||typeof e!=`object`&&typeof e!=`function`,w=Array.isArray,de=e=>w(e)||typeof e?.[Symbol.iterator]==`function`,T=`[ 	
\f\r]`,E=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,fe=/-->/g,pe=/>/g,D=RegExp(`>|${T}(?:([^\\s"'>=/]+)(${T}*=${T}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),me=/'/g,he=/"/g,ge=/^(?:script|style|textarea|title)$/i,_e=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),O=_e(1),ve=_e(2),k=Symbol.for(`lit-noChange`),A=Symbol.for(`lit-nothing`),ye=/* @__PURE__ */ new WeakMap,j=x.createTreeWalker(x,129);function be(e,t){if(!w(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return le===void 0?t:le.createHTML(t)}var xe=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=E;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===E?c[1]===`!--`?o=fe:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=D):(ge.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=D):o=pe:o===D?c[0]===`>`?(o=i??E,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?D:c[3]===`"`?he:me):o===he||o===me?o=D:o===fe||o===pe?o=E:(o=D,i=void 0);let d=o===D&&e[t+1].startsWith(`/>`)?` `:``;a+=o===E?n+ue:l>=0?(r.push(s),n.slice(0,l)+v+n.slice(l)+y+d):n+y+(l===-2?t:d)}return[be(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},M=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=xe(t,n);if(this.el=e.createElement(l,r),j.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=j.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(v)){let t=u[o++],n=i.getAttribute(e).split(y),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ce:r[1]===`?`?I:r[1]===`@`?we:F}),i.removeAttribute(e)}else e.startsWith(y)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(ge.test(i.tagName)){let e=i.textContent.split(y),t=e.length-1;if(t>0){i.textContent=_?_.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],S()),j.nextNode(),c.push({type:2,index:++a});i.append(e[t],S())}}}else if(i.nodeType===8){if(i.data===b)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(y,e+1))!==-1;)c.push({type:7,index:a}),e+=y.length-1}}a++}}static createElement(e,t){let n=x.createElement(`template`);return n.innerHTML=e,n}};function N(e,t,n=e,r){if(t===k)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=C(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=N(e,i._$AS(e,t.values),i,r)),t}var Se=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??x).importNode(t,!0);j.currentNode=r;let i=j.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new P(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Te(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=j.nextNode(),a++)}return j.currentNode=x,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},P=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=N(this,e,t),C(e)?e===A||e==null||e===``?(this._$AH!==A&&this._$AR(),this._$AH=A):e!==this._$AH&&e!==k&&this._(e):e._$litType$===void 0?e.nodeType===void 0?de(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==A&&C(this._$AH)?this._$AA.nextSibling.data=e:this.T(x.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=M.createElement(be(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Se(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=ye.get(e.strings);return t===void 0&&ye.set(e.strings,t=new M(e)),t}k(t){w(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(S()),this.O(S()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ce(e).nextSibling;ce(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},F=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=A,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=A}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=N(this,e,t,0),a=!C(e)||e!==this._$AH&&e!==k,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=N(this,r[n+o],t,o),s===k&&(s=this._$AH[o]),a||=!C(s)||s!==this._$AH[o],s===A?e=A:e!==A&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ce=class extends F{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===A?void 0:e}},I=class extends F{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==A)}},we=class extends F{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=N(this,e,t,0)??A)===k)return;let n=this._$AH,r=e===A&&n!==A||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==A&&(n===A||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Te=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){N(this,e)}},Ee={M:v,P:y,A:b,C:1,L:xe,R:Se,D:de,V:N,I:P,H:F,N:I,U:we,B:Ce,F:Te},De=g.litHtmlPolyfillSupport;De?.(M,P),(g.litHtmlVersions??=[]).push(`3.3.3`);var Oe=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new P(t.insertBefore(S(),e),e,void 0,n??{})}return i._$AI(e),i},L=globalThis,R=class extends h{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Oe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};R._$litElement$=!0,R.finalized=!0,L.litElementHydrateSupport?.({LitElement:R});var ke=L.litElementPolyfillSupport;ke?.({LitElement:R}),(L.litElementVersions??=[]).push(`4.2.2`);var Ae=e=>(...t)=>({_$litDirective$:e,values:t}),je=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},{I:Me}=Ee,Ne={},Pe=(e,t=Ne)=>e._$AH=t,Fe=Ae(class extends je{constructor(){super(...arguments),this.key=A}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(Pe(e),this.key=t),n}}),z={title:`Safe`,management:`Administration`,connectivity:`Connectivity`,safe_management:`Safes`,connectivity_intro:`Home Assistant selects the Bluetooth route automatically. A safe can be seen by several adapters; it is not permanently paired with a proxy.`,connectivity_failed:`Could not load Bluetooth connectivity. Refresh to try again.`,adapters:`Bluetooth adapters`,safe_routes:`Safe coverage`,registered_adapters:`Registered adapters`,active_adapters:`Connection-capable`,reachable_safes:`Safes reachable via BLE`,no_adapters:`No Bluetooth adapters registered with Home Assistant.`,proxy:`Remote proxy`,adapter_usb:`USB adapter`,adapter_uart:`Built-in adapter`,adapter_unknown:`Adapter`,connectable:`GATT capable`,passive_only:`Advertisement only`,scanning:`Scanning`,not_scanning:`Paused or quiet`,free_slots:`{free} of {total} slots free`,slots_unknown:`Slot data unavailable`,no_sightings:`No configured safes in this adapter's cache`,cached_sightings:`Cached sightings`,preferred_advertisement:`HA's preferred advertisement`,slot_allocated:`Slot reported allocated`,path_unknown:`No reported allocated slot`,reachable:`Connectable sighting`,no_route:`No connectable sighting`,last_ble_contact:`Last successful BLE connection`,not_connected_session:`No connection yet this session`,connectivity_hint:`Cached signals and slot reports can lag. Neither proves the safe unlocked. Check the safe's reported bolt position.`,updated:`Snapshot: {when}`,setup_proxy:`Set up an ESPHome Bluetooth proxy`,manage_adapters:`Manage HA Bluetooth adapters`,no_detected:`No cached sightings`,my_safes:`My safes`,unassigned:`Unassigned location`,no_assigned_safes:`You have not been assigned any safes. Ask your administrator.`,state_unconfirmed_hint:`The current state is not confirmed. Wait for a new report.`,read_only:`View only`,admin_required:`Only Home Assistant administrators can access this page.`,load_error:`Could not load safes. Try again.`,reported_state:`State reported by safe`,loading:`Loading…`,no_safes:`No Populife safe is set up yet.`,no_access:`You may not operate this safe. An admin can allow you under Settings → Devices & services → Populife → Configure.`,locked:`Locked`,unlocked:`Unlocked`,locking:`Locking…`,unlocking:`Unlocking…`,unknown:`Unknown`,unavailable:`Out of range`,lock:`Lock`,unlock:`Unlock`,confirm_unlock:`Unlock {name}?`,confirm_unlock_text:`Send an unlock command to this safe? Its reported position will be checked.`,cancel:`Cancel`,battery:`Battery`,signal:`Signal`,clock:`Clock`,clock_ok:`In sync`,clock_off:`{seconds} s off`,sync_clock:`Sync clock`,sync_all:`Sync all clocks`,sync_running:`Syncing…`,sync_done:`Synced`,sync_failed:`Sync failed`,sync_unavailable:`Clock sync unavailable`,sync_summary:`Clocks synced: {done} of {total}`,sync_waiting:`Waiting`,refresh:`Refresh`,last_unlock:`Last opened`,last_unlock_by:`by {user}`,never:`Not yet`,passcodes:`Passcodes`,passcodes_admin_only:`Managing passcodes needs the safe's admin key. Use Reconfigure to add it.`,add_passcode:`Add passcode`,no_passcodes:`No passcodes yet.`,unnamed:`Unnamed`,permanent:`Permanent`,temporary:`Temporary`,status_active:`Active`,status_upcoming:`Starts {when}`,status_expired:`Expired`,status_permanent:`Always`,until:`until {when}`,show_code:`Show code`,hide_code:`Hide code`,copy:`Copy`,copied:`Copied`,share:`Share`,share_text:`Your code for {safe}: {code}{window}`,share_window:` (valid {start} to {end})`,delete:`Delete`,confirm_delete:`Delete {name}'s passcode?`,confirm_delete_text:`It stops opening the safe right away.`,not_on_safe:`Not reported by the safe`,name:`Name`,name_hint:`Who it is for, e.g. Mom, or Guest this weekend`,code:`Code`,generate:`Generate`,type:`Type`,valid_from:`Valid from`,valid_until:`Valid until`,add:`Add`,adding:`Adding…`,added:`Passcode for {name} added`,error_empty:`Enter a code or generate one.`,error_digits:`Use digits only.`,error_length:`Use 4 to 9 digits.`,error_conflict:`Clashes with another code: one starts with the other.`,error_missing_end:`Pick when the code stops working.`,error_end_before_start:`The end must be after the start.`,clock_note:`The safe's clock is synced before a temporary code is written.`,activity:`Activity`,activity_empty:`Nothing in the last 7 days.`,filter_all:`All`,filter_unlocks:`Openings`,filter_failed:`Failed`,filter_alarms:`Alarms`,method_app:`App`,method_keypad:`Keypad`,method_fingerprint:`Fingerprint`,method_card:`Card`,method_key:`Mechanical key`,method_gateway:`Gateway`,method_remote:`Remote`,method_failed:`Failed attempt`,method_alarm:`Alarm`,method_other:`Other`,action_unlock:`Opened`,action_lock:`Locked`,action_other:`Event`,fingerprints:`Fingerprints`,fingerprints_note:`Fingerprints are enrolled at the safe itself; the sensor has to scan the finger.`,no_fingerprints:`No fingerprints enrolled.`,hold_to_unlock:`Hold to unlock`,tap_to_lock:`Tap to lock`,via_ha:`via Home Assistant`,signal_excellent:`Excellent signal`,signal_good:`Good signal`,signal_weak:`Weak signal`,auto_lock_after:`Auto-locks after {seconds} s`,auto_lock_off:`Auto-lock off`,preset_24h:`24 hours`,preset_today:`Today`,preset_weekend:`This weekend`,preset_week:`A week`,preset_custom:`Custom`,summary_permanent:`{who} can open the safe with {code} at any time.`,summary_temporary:`{who} can open the safe with {code} from {start} to {end}.`,summary_from_now:`{who} can open the safe with {code} from now until {end}.`,whoever:`Whoever has it`,new_code:`New code`,success:`Passcode added`,done:`Done`,used:`used {when}`,today:`Today`,yesterday:`Yesterday`,ends:`ends {when}`,starts:`starts {when}`,auto_lock:`Auto-lock`,off:`Off`,seconds:`{seconds} s`,signal_short_excellent:`Excellent`,signal_short_good:`Good`,signal_short_weak:`Weak`,clock_drift_short:`{seconds} s off`,week_summary:`Last 7 days`,hold_hint_open:`The safe is open`,slot:`Slot {slot}`,starts_label:`Starts working`,stops_label:`Stops working`,start_now:`Right away`,start_at:`At a set time`,works_for:`Works for {duration}`,error_end_in_past:`That time has already passed.`,tap_to_copy:`Tap to copy`,code_copied:`Code copied`,failed:`Failed: {error}`},Ie={en:z,ru:{title:`Сейф`,management:`Управление`,connectivity:`Подключения`,safe_management:`Сейфы`,connectivity_intro:`Home Assistant сам выбирает Bluetooth-маршрут. Один сейф могут видеть несколько адаптеров; постоянной привязки к прокси нет.`,connectivity_failed:`Не удалось загрузить Bluetooth-подключения. Попробуйте обновить.`,adapters:`Bluetooth-адаптеры`,safe_routes:`Покрытие сейфов`,registered_adapters:`Адаптеры в HA`,active_adapters:`Поддерживают соединение`,reachable_safes:`Сейфы доступны по BLE`,no_adapters:`В Home Assistant нет Bluetooth-адаптеров.`,proxy:`Удалённый прокси`,adapter_usb:`USB-адаптер`,adapter_uart:`Встроенный адаптер`,adapter_unknown:`Адаптер`,connectable:`Поддерживает GATT`,passive_only:`Только обнаружение`,scanning:`Сканирует`,not_scanning:`Пауза или нет сигнала`,free_slots:`Свободно слотов: {free} из {total}`,slots_unknown:`Нет данных о слотах`,no_sightings:`Нет настроенных сейфов в кэше адаптера`,cached_sightings:`Обнаружено (кэш)`,preferred_advertisement:`Предпочтительный сигнал HA`,slot_allocated:`Сообщено о выделении слота`,path_unknown:`Нет данных о выделенном слоте`,reachable:`Есть сигнал для соединения`,no_route:`Нет сигнала для соединения`,last_ble_contact:`Последнее успешное BLE-соединение`,not_connected_session:`Нет соединений с начала сеанса`,connectivity_hint:`Сигналы и данные слотов могут запаздывать. Они не подтверждают открытие сейфа. Проверяйте состояние ригеля.`,updated:`Снимок: {when}`,setup_proxy:`Установка ESPHome Bluetooth Proxy`,manage_adapters:`Управление адаптерами HA`,no_detected:`Нет обнаружений в кэше`,my_safes:`Мои сейфы`,unassigned:`Без локации`,no_assigned_safes:`Вам не назначен ни один сейф. Обратитесь к администратору.`,state_unconfirmed_hint:`Состояние не подтверждено. Дождитесь новых данных.`,read_only:`Только просмотр`,admin_required:`Эта страница доступна только администраторам Home Assistant.`,load_error:`Не удалось загрузить сейфы. Попробуйте ещё раз.`,reported_state:`Состояние по данным сейфа`,loading:`Загрузка…`,no_safes:`Сейф Populife ещё не настроен.`,no_access:`Вам нельзя управлять этим сейфом. Администратор может разрешить это в Настройки → Устройства и службы → Populife → Настроить.`,locked:`Заперт`,unlocked:`Открыт`,locking:`Запирается…`,unlocking:`Открывается…`,unknown:`Неизвестно`,unavailable:`Вне зоны`,lock:`Запереть`,unlock:`Открыть`,confirm_unlock:`Открыть {name}?`,confirm_unlock_text:`Сейф откроется сразу.`,cancel:`Отмена`,battery:`Батарея`,signal:`Сигнал`,clock:`Часы`,clock_ok:`Точно`,clock_off:`сбиты на {seconds} с`,sync_clock:`Синхронизировать`,sync_all:`Синхронизировать все часы`,sync_running:`Синхронизация…`,sync_done:`Часы сверены`,sync_failed:`Ошибка синхронизации`,sync_unavailable:`Синхронизация недоступна`,sync_summary:`Часы сверены: {done} из {total}`,sync_waiting:`В очереди`,refresh:`Обновить`,last_unlock:`Последнее открытие`,last_unlock_by:`{user}`,never:`Ещё не открывали`,passcodes:`Коды`,passcodes_admin_only:`Для управления кодами нужен admin-ключ сейфа. Добавьте его через «Перенастроить».`,add_passcode:`Добавить код`,no_passcodes:`Кодов пока нет.`,unnamed:`Без имени`,permanent:`Постоянный`,temporary:`Временный`,status_active:`Действует`,status_upcoming:`С {when}`,status_expired:`Истёк`,status_permanent:`Всегда`,until:`до {when}`,show_code:`Показать код`,hide_code:`Скрыть код`,copy:`Копировать`,copied:`Скопировано`,share:`Поделиться`,share_text:`Ваш код для {safe}: {code}{window}`,share_window:` (действует с {start} до {end})`,delete:`Удалить`,confirm_delete:`Удалить код «{name}»?`,confirm_delete_text:`Он сразу перестанет открывать сейф.`,not_on_safe:`Сейф его не сообщил`,name:`Имя`,name_hint:`Для кого код, например «Мама» или «Гость на выходные»`,code:`Код`,generate:`Сгенерировать`,type:`Тип`,valid_from:`Действует с`,valid_until:`Действует до`,add:`Добавить`,adding:`Добавляю…`,added:`Код «{name}» добавлен`,error_empty:`Введите код или сгенерируйте.`,error_digits:`Только цифры.`,error_length:`От 4 до 9 цифр.`,error_conflict:`Пересекается с другим кодом: один начинается с другого.`,error_missing_end:`Укажите, когда код перестанет работать.`,error_end_before_start:`Конец должен быть позже начала.`,clock_note:`Перед записью временного кода часы сейфа синхронизируются.`,activity:`Журнал`,activity_empty:`За последние 7 дней ничего не было.`,filter_all:`Все`,filter_unlocks:`Открытия`,filter_failed:`Неудачные`,filter_alarms:`Тревоги`,method_app:`Приложение`,method_keypad:`Клавиатура`,method_fingerprint:`Отпечаток`,method_card:`Карта`,method_key:`Ключ`,method_gateway:`Шлюз`,method_remote:`Пульт`,method_failed:`Неудачная попытка`,method_alarm:`Тревога`,method_other:`Другое`,action_unlock:`Открыт`,action_lock:`Заперт`,action_other:`Событие`,fingerprints:`Отпечатки`,fingerprints_note:`Отпечатки записываются только у сейфа: датчик должен отсканировать палец.`,no_fingerprints:`Отпечатков нет.`,hold_to_unlock:`Удерживайте, чтобы открыть`,tap_to_lock:`Нажмите, чтобы запереть`,via_ha:`через Home Assistant`,signal_excellent:`Отличный сигнал`,signal_good:`Хороший сигнал`,signal_weak:`Слабый сигнал`,auto_lock_after:`Автоблокировка через {seconds} с`,auto_lock_off:`Автоблокировка выкл.`,preset_24h:`24 часа`,preset_today:`Сегодня`,preset_weekend:`Выходные`,preset_week:`Неделя`,preset_custom:`Своё`,summary_permanent:`{who} сможет открывать сейф кодом {code} в любое время.`,summary_temporary:`{who} сможет открывать сейф кодом {code} с {start} до {end}.`,summary_from_now:`{who} сможет открывать сейф кодом {code} с этой минуты до {end}.`,whoever:`Тот, у кого есть код`,new_code:`Другой код`,success:`Код добавлен`,done:`Готово`,used:`использован {when}`,today:`Сегодня`,yesterday:`Вчера`,ends:`закончится {when}`,starts:`начнётся {when}`,auto_lock:`Автоблокировка`,off:`Выкл.`,seconds:`{seconds} с`,signal_short_excellent:`Отличный`,signal_short_good:`Хороший`,signal_short_weak:`Слабый`,clock_drift_short:`сбиты на {seconds} с`,week_summary:`За 7 дней`,hold_hint_open:`Сейф открыт`,slot:`Слот {slot}`,starts_label:`Начинает работать`,stops_label:`Перестаёт работать`,start_now:`Сразу`,start_at:`С даты и времени`,works_for:`Будет работать {duration}`,error_end_in_past:`Это время уже прошло.`,tap_to_copy:`Нажмите, чтобы скопировать`,code_copied:`Код скопирован`,failed:`Ошибка: {error}`}};function B(e){let t=Ie[e.split(`-`)[0]??`en`]??z;return(e,n)=>t[e].replace(/\{(\w+)\}/g,(e,t)=>n&&t in n?String(n[t]):e)}function V(e){let t=`method_${e}`;return t in z?t:`method_other`}function Le(e){let t=`action_${e}`;return t in z?t:`action_other`}var H=o`
  :host {
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif));
  }
  .card {
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border-radius: var(--ha-card-border-radius, 12px);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
    box-shadow: var(--ha-card-box-shadow, none);
    padding: 20px;
  }
  h2 {
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: -0.015em;
    margin: 0;
  }
  .card-header {
    align-items: center;
    display: flex;
    gap: 8px;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  .muted {
    color: var(--secondary-text-color);
  }
  .small {
    font-size: 0.85rem;
  }
  button {
    align-items: center;
    background: none;
    border: 1px solid var(--divider-color);
    border-radius: 12px;
    color: var(--primary-text-color);
    cursor: pointer;
    display: inline-flex;
    font: inherit;
    gap: 6px;
    min-height: 36px;
    padding: 0 14px;
  }
  button:hover:not([disabled]) {
    background: color-mix(in srgb, var(--primary-color) 10%, transparent);
  }
  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  button[disabled] {
    cursor: default;
    opacity: 0.5;
  }
  button.primary {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  button.primary:hover:not([disabled]) {
    background: color-mix(in srgb, var(--primary-color) 85%, black);
  }
  button.danger {
    border-color: var(--error-color);
    color: var(--error-color);
  }
  button.icon {
    border: none;
    border-radius: 50%;
    justify-content: center;
    min-height: 40px;
    min-width: 40px;
    padding: 0;
  }
  ha-icon {
    --mdc-icon-size: 20px;
  }
  input,
  select {
    background: var(--input-fill-color, var(--secondary-background-color));
    border: 1px solid var(--input-idle-line-color, var(--divider-color));
    border-radius: 8px;
    box-sizing: border-box;
    color: var(--primary-text-color);
    font: inherit;
    min-height: 40px;
    padding: 0 12px;
    width: 100%;
  }
  input:focus,
  select:focus {
    border-color: var(--primary-color);
    outline: none;
  }
  label {
    display: grid;
    font-size: 0.85rem;
    gap: 4px;
  }
  .chip {
    border-radius: 12px;
    display: inline-flex;
    font-size: 0.78rem;
    gap: 4px;
    padding: 2px 8px;
    white-space: nowrap;
  }
  .chip.ok {
    background: color-mix(in srgb, var(--success-color, #43a047) 18%, transparent);
    color: var(--success-color, #43a047);
  }
  .chip.warn {
    background: color-mix(in srgb, var(--warning-color, #ffa600) 18%, transparent);
    color: var(--warning-color, #ffa600);
  }
  .chip.bad {
    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
    color: var(--error-color, #db4437);
  }
  .chip.neutral {
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
  }
  .error {
    color: var(--error-color);
    font-size: 0.8rem;
  }
`,Re=class extends R{constructor(...e){super(...e),this.resolve=null}static{this.properties={heading:{},text:{},confirmLabel:{attribute:!1},cancelLabel:{attribute:!1},danger:{type:Boolean}}}ask(){return this.shadowRoot?.querySelector(`dialog`)?.showModal(),new Promise(e=>{this.resolve=e})}close(e){this.shadowRoot?.querySelector(`dialog`)?.close(),this.resolve?.(e),this.resolve=null}render(){return O`
      <dialog
        aria-labelledby="heading"
        @cancel=${e=>{e.preventDefault(),this.close(!1)}}
      >
        <h2 id="heading">${this.heading}</h2>
        <p class="muted">${this.text}</p>
        <div class="actions">
          <button
            @click=${()=>{this.close(!1)}}
          >
            ${this.cancelLabel}
          </button>
          <button
            class=${this.danger?`danger`:`primary`}
            @click=${()=>{this.close(!0)}}
          >
            ${this.confirmLabel}
          </button>
        </div>
      </dialog>
    `}static{this.styles=[H,o`
      dialog {
        background: var(--card-background-color, #fff);
        border: none;
        border-radius: var(--ha-dialog-border-radius, 24px);
        color: var(--primary-text-color);
        max-width: min(420px, calc(100vw - 32px));
        padding: 24px;
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 0.45);
      }
      .actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        margin-top: 16px;
      }
    `]}};customElements.get(`populife-confirm`)||customElements.define(`populife-confirm`,Re);var U=52,ze=2*Math.PI*U,Be=class extends R{static{this.properties={icon:{},label:{},hint:{},hold:{type:Boolean},duration:{type:Number},disabled:{type:Boolean,reflect:!0},busy:{type:Boolean},_progress:{state:!0}}}constructor(){super(),this.started=null,this.frame=null,this.icon=``,this.label=``,this.hint=``,this.hold=!1,this.duration=1e3,this.disabled=!1,this.busy=!1,this._progress=0}disconnectedCallback(){super.disconnectedCallback(),this.cancel()}start(e){if(this.disabled||this.busy||this.started!==null)return;if(e.preventDefault(),!this.hold){this.fire();return}this.started=performance.now();let t=e=>{this.started!==null&&(this._progress=Math.min((e-this.started)/this.duration,1),this._progress>=1?(this.started=null,this.fire(),this.resetSoon()):this.frame=requestAnimationFrame(t))};this.frame=requestAnimationFrame(t)}cancel(){this.frame!==null&&cancelAnimationFrame(this.frame),this.frame=null,this.started!==null&&(this.started=null,this._progress=0)}resetSoon(){setTimeout(()=>this._progress=0,400)}fire(){this.dispatchEvent(new CustomEvent(`activate`,{bubbles:!0,composed:!0}))}onKeyDown(e){(e.key===` `||e.key===`Enter`)&&!e.repeat&&this.start(e)}onKeyUp(e){(e.key===` `||e.key===`Enter`)&&this.cancel()}render(){let e=ze*(1-this._progress);return O`
      <button
        aria-label=${this.hint?`${this.label}: ${this.hint}`:this.label}
        ?disabled=${this.disabled}
        aria-busy=${this.busy}
        @pointerdown=${e=>{this.start(e)}}
        @pointerup=${()=>{this.cancel()}}
        @pointerleave=${()=>{this.cancel()}}
        @pointercancel=${()=>{this.cancel()}}
        @keydown=${e=>{this.onKeyDown(e)}}
        @keyup=${e=>{this.onKeyUp(e)}}
        @contextmenu=${e=>{e.preventDefault()}}
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle class="track" cx="60" cy="60" r=${U}></circle>
          ${this.hold?ve`<circle
                class="ring"
                cx="60"
                cy="60"
                r=${U}
                stroke-dasharray=${ze}
                stroke-dashoffset=${e}
              ></circle>`:A}
        </svg>
        <span class="face">
          <ha-icon icon=${this.busy?`mdi:dots-horizontal`:this.icon}></ha-icon>
          <span class="label">${this.label}</span>
        </span>
      </button>
      ${this.hint?O`<div class="hint">${this.hint}</div>`:A}
    `}static{this.styles=o`
    :host {
      --hold-color: var(--primary-color);
      align-items: center;
      display: inline-flex;
      flex-direction: column;
      gap: 6px;
      user-select: none;
      -webkit-user-select: none;
    }
    button {
      background: none;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      height: 112px;
      padding: 0;
      position: relative;
      touch-action: none;
      width: 112px;
      -webkit-tap-highlight-color: transparent;
    }
    button:focus-visible {
      outline: 2px solid var(--hold-color);
      outline-offset: 4px;
    }
    button[disabled] {
      cursor: default;
      opacity: 0.45;
    }
    svg {
      inset: 0;
      position: absolute;
      transform: rotate(-90deg);
    }
    circle {
      fill: none;
      stroke-width: 6;
    }
    .track {
      stroke: color-mix(in srgb, var(--hold-color) 22%, transparent);
    }
    .ring {
      stroke: var(--hold-color);
      stroke-linecap: round;
    }
    .face {
      align-items: center;
      background: linear-gradient(
        145deg,
        color-mix(in srgb, var(--hold-color) 75%, #fff) 0%,
        var(--hold-color) 55%,
        color-mix(in srgb, var(--hold-color) 85%, #000) 100%
      );
      border-radius: 50%;
      box-shadow: 0 6px 18px color-mix(in srgb, var(--hold-color) 40%, transparent);
      color: var(--text-primary-color, #fff);
      display: flex;
      flex-direction: column;
      gap: 2px;
      inset: 10px;
      justify-content: center;
      position: absolute;
      transition:
        transform 0.15s ease,
        box-shadow 0.15s ease;
    }
    button:hover:not([disabled]) .face {
      box-shadow: 0 8px 24px color-mix(in srgb, var(--hold-color) 50%, transparent);
    }
    button:active:not([disabled]) .face {
      transform: scale(0.96);
    }
    .face ha-icon {
      --mdc-icon-size: 30px;
    }
    .label {
      font: inherit;
      font-size: 0.85rem;
      font-weight: 500;
    }
    .hint {
      color: var(--secondary-text-color);
      font-size: 0.75rem;
      text-align: center;
    }
  `}};customElements.get(`populife-hold-button`)||customElements.define(`populife-hold-button`,Be);function Ve(e,t){for(let n of t)if(n!==e&&(e.startsWith(n)||n.startsWith(e)))return n;return null}function He(e,t){return e===``?`empty`:/^\d+$/.test(e)?e.length<4||e.length>9?`length`:Ve(e,t)===null?null:`conflict`:`digits`}function Ue(e,t,n=/* @__PURE__ */ new Date){if(t===``)return`missing_end`;let r=new Date(t);return r<=n?`end_in_past`:e!==``&&r<=new Date(e)?`end_before_start`:null}function We(e,t){let n=Math.max(Math.round(e/6e4),1),r=[[Math.floor(n/1440),`day`],[Math.floor(n%1440/60),`hour`],[n%60,`minute`]],i=r.findIndex(([e])=>e>0);return r.slice(i,i+2).filter(([e])=>e>0).map(([e,n])=>new Intl.NumberFormat(t,{style:`unit`,unit:n,unitDisplay:`long`}).format(e)).join(` `)}function Ge(e,t){return e.end===null?`permanent`:new Date(e.end)<=t?`expired`:e.start!==null&&new Date(e.start)>t?`upcoming`:`active`}function Ke(e){return`•`.repeat(Math.max(e.length-2,0))+e.slice(-2)}function W(e){let t=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}T${t(e.getHours())}:${t(e.getMinutes())}`}var G={app:`mdi:cellphone-key`,keypad:`mdi:dialpad`,fingerprint:`mdi:fingerprint`,card:`mdi:card-account-details-outline`,key:`mdi:key-variant`,gateway:`mdi:router-wireless`,remote:`mdi:remote`,failed:`mdi:alert-circle-outline`,alarm:`mdi:alarm-light-outline`,other:`mdi:information-outline`};function K(e,t){switch(t){case`all`:return!0;case`unlocks`:return e.action===`unlock`;case`failed`:return e.method===`failed`;case`alarms`:return e.method===`alarm`}}var q=e=>typeof e==`string`?e:null;function qe(e,t){let n=[],r={};for(let i of e[t]??[]){i.a&&(r=i.a);let e=q(r.event_type),t=Date.parse(i.s);e===null||Number.isNaN(t)||n.push({when:new Date(q(r.time)??t),method:e,action:q(r.action)??`other`,user:q(r.user),credential:q(r.credential),via:q(r.via)})}return n.sort((e,t)=>t.when.getTime()-e.when.getTime())}function J(e,t,n){let r=Math.round((e.getTime()-t.getTime())/1e3),i=new Intl.RelativeTimeFormat(n,{numeric:`auto`});for(let[e,t]of[[`day`,86400],[`hour`,3600],[`minute`,60]])if(Math.abs(r)>=t)return i.format(Math.round(r/t),e);return i.format(r,`second`)}function Y(e,t){return new Intl.DateTimeFormat(t,{dateStyle:`medium`,timeStyle:`short`}).format(typeof e==`string`?new Date(e):e)}var Je=[`24h`,`today`,`weekend`,`week`,`custom`];function Ye(e,t){let n=new Date(t);n.setSeconds(0,0);let r=new Date(n);switch(e){case`custom`:return null;case`24h`:r.setDate(r.getDate()+1);break;case`today`:r.setHours(23,59,0,0);break;case`week`:r.setDate(r.getDate()+7);break;case`weekend`:{let e=n.getDay(),t=e===6?0:e===0?-1:6-e;e!==6&&e!==0&&(n.setDate(n.getDate()+t),n.setHours(0,0,0,0)),r.setTime(n.getTime()),r.setDate(r.getDate()+ +(n.getDay()===6)),r.setHours(23,59,0,0);break}}return{start:W(n),end:W(r)}}function Xe(e){return e<20?`bad`:e<40?`warn`:`ok`}function Ze(e){return e>=-65?`excellent`:e>=-80?`good`:`weak`}function Qe(e,t){if(e===null)return null;let n=t.find(t=>t.user===e&&t.action===`unlock`&&t.method===`keypad`);return n?n.when:null}function $e(e){let t=e.trim().split(/\s+/).filter(Boolean);return(t.length>1?[t[0],t[1]]:[e.trim()]).map(e=>e?Array.from(e)[0]:``).join(``).toUpperCase().slice(0,2)}function et(e){let t=0;for(let n of e)t=(t*31+(n.codePointAt(0)??0))%360;return t}function tt(e,t){if(e.end===null)return null;let n=new Date(e.end).getTime(),r=e.start?new Date(e.start).getTime():n;return n<=r?+(t.getTime()>=n):Math.min(Math.max((t.getTime()-r)/(n-r),0),1)}function nt(e){let t=[];for(let n of e){let e=new Date(n.when);e.setHours(0,0,0,0);let r=e.toISOString(),i=t.at(-1);i?.key===r?i.operations.push(n):t.push({key:r,day:e,operations:[n]})}return t}function rt(e,t){let n=new Date(t);n.setHours(0,0,0,0);let r=Math.round((n.getTime()-e.getTime())/864e5);return r===0?`today`:r===1?`yesterday`:null}function it(e){return{all:e.length,unlocks:e.filter(e=>K(e,`unlocks`)).length,failed:e.filter(e=>K(e,`failed`)).length,alarms:e.filter(e=>K(e,`alarms`)).length}}async function at(e,t=document.body){if(window.isSecureContext&&`clipboard`in navigator)try{await navigator.clipboard.writeText(e);return}catch{}let n=document.createElement(`textarea`);n.value=e,n.readOnly=!0,n.style.cssText=`position:fixed;top:0;left:0;opacity:0;pointer-events:none`,t.appendChild(n),n.select();try{if(!document.execCommand(`copy`))throw Error(`Copying is not allowed here`)}finally{n.remove()}}var ot=class extends R{static{this.properties={hass:{attribute:!1},safe:{attribute:!1},knownCodes:{attribute:!1},_name:{state:!0},_code:{state:!0},_temporary:{state:!0},_preset:{state:!0},_start:{state:!0},_startNow:{state:!0},_copied:{state:!0},_end:{state:!0},_busy:{state:!0},_touched:{state:!0},_added:{state:!0}}}constructor(){super(),this.onSubmit=null,this.onShare=null,this.generation=0,this.knownCodes=[],this.reset()}reset(){this.generation++,this._name=``,this._code=``,this._temporary=!1,this._startNow=!0,this._copied=null,this.applyPreset(`24h`),this._busy=!1,this._touched=!1,this._added=null}applyPreset(e){this._preset=e;let t=/* @__PURE__ */ new Date,n=Ye(e,t);n?(this._start=n.start,this._end=n.end):this._startNow=this._start===``||new Date(this._start).getTime()<=t.getTime()+6e4}get start(){return this._preset===`custom`&&this._startNow?``:this._start}open(){this.reset(),this.shadowRoot?.querySelector(`dialog`)?.showModal(),this.generate(),this.updateComplete.then(()=>{this.shadowRoot?.querySelector(`#name`)?.focus()})}close(){this.shadowRoot?.querySelector(`dialog`)?.close()}get language(){return this.hass.locale?.language??this.hass.language}get t(){return B(this.language)}get codeProblem(){let e=He(this._code,this.knownCodes);return e===null?null:`error_${e}`}get windowProblem(){if(!this._temporary)return null;let e=Ue(this.start,this._end);return e===null?null:`error_${e}`}async generate(){let e=++this.generation;try{let{code:t}=await this.hass.callWS({type:`populife/generate`,entry_id:this.safe.entry_id});this.isConnected&&e===this.generation&&(this._code=t)}catch{this.dispatchEvent(new CustomEvent(`hass-notification`,{detail:{message:this.t(`load_error`)},bubbles:!0,composed:!0}))}}draft(){return{name:this._name.trim(),code:this._code,start:this._temporary&&this.start!==``?this.start:null,end:this._temporary?this._end:null}}async submit(e){if(e.preventDefault(),this._touched=!0,this.codeProblem!==null||this.windowProblem!==null||this.onSubmit===null)return;this._busy=!0;let t=this.draft(),n=this.generation;try{await this.onSubmit(t),n===this.generation&&(this._added=t)}catch{}finally{n===this.generation&&(this._busy=!1)}}summary(e){let t=this.t,n=e.name||t(`whoever`),r=(n,r)=>{let[i=``,a=``]=t(n,{...r,code:`\0`}).split(`\0`);return O`${i}<b class="mono">${e.code}</b>${a}`},i=e.end;return i===null?r(`summary_permanent`,{who:n}):e.start===null||new Date(e.start).getTime()<=Date.now()+6e4?r(`summary_from_now`,{who:n,end:Y(i,this.language)}):r(`summary_temporary`,{who:n,start:Y(e.start,this.language),end:Y(i,this.language)})}render(){return O`<dialog
      aria-labelledby="heading"
      @close=${()=>{this.reset()}}
    >
      ${this._added?this.renderAdded(this._added):this.renderForm()}
    </dialog>`}renderForm(){let e=this.t,t=this._touched||this._code!==``?this.codeProblem:null,n=this._touched?this.windowProblem:null;return O`
      <form @submit=${e=>void this.submit(e)}>
        <h2 id="heading">${e(`add_passcode`)}</h2>
        <label>
          ${e(`name`)}
          <input
            id="name"
            .value=${this._name}
            placeholder=${e(`name_hint`)}
            maxlength="60"
            autocomplete="off"
            @input=${e=>this._name=e.target.value}
          />
        </label>
        <label>
          ${e(`code`)}
          <div class="code-row">
            <input
              class="code"
              inputmode="numeric"
              autocomplete="off"
              maxlength="9"
              .value=${this._code}
              aria-invalid=${t!==null}
              @input=${e=>this._code=e.target.value.trim()}
            />
            <button
              type="button"
              class="icon"
              title=${e(`new_code`)}
              aria-label=${e(`new_code`)}
              @click=${()=>void this.generate()}
            >
              <ha-icon icon="mdi:dice-multiple"></ha-icon>
            </button>
          </div>
          ${t?O`<span class="error">${e(t)}</span>`:A}
        </label>
        <div class="segmented" role="radiogroup" aria-label=${e(`type`)}>
          ${[!1,!0].map(t=>O`<button
                type="button"
                role="radio"
                aria-checked=${this._temporary===t}
                class=${this._temporary===t?`selected`:``}
                @click=${()=>this._temporary=t}
              >
                <ha-icon icon=${t?`mdi:timer-sand`:`mdi:infinity`}></ha-icon>
                ${e(t?`temporary`:`permanent`)}
              </button>`)}
        </div>
        ${this._temporary?this.renderWindow(n):A}
        ${t===null&&this.windowProblem===null&&this._code?O`<p class="summary">${this.summary(this.draft())}</p>`:A}
        <div class="actions">
          <button
            type="button"
            @click=${()=>{this.close()}}
          >
            ${e(`cancel`)}
          </button>
          <button type="submit" class="primary" ?disabled=${this._busy}>
            ${this._busy?e(`adding`):e(`add`)}
          </button>
        </div>
      </form>
    `}renderWindow(e){let t=this.t,n=this.windowProblem===null,r=this.start===``?/* @__PURE__ */ new Date:new Date(this.start),i=n?We(new Date(this._end).getTime()-r.getTime(),this.language):null;return O`
      <div class="presets" role="radiogroup">
        ${Je.map(e=>O`<button
              type="button"
              role="radio"
              aria-checked=${this._preset===e}
              class=${this._preset===e?`selected`:``}
              @click=${()=>{this.applyPreset(e)}}
            >
              ${t(`preset_${e}`)}
            </button>`)}
      </div>
      ${this._preset===`custom`?this.renderCustom(e):A}
      ${i?O`<div class="duration">
              <ha-icon icon="mdi:timer-outline"></ha-icon>${t(`works_for`,{duration:i})}
            </div>`:A}
      ${e?O`<span class="error">${t(e)}</span>`:A}
      <p class="muted small">${t(`clock_note`)}</p>
    `}renderCustom(e){let t=this.t;return O`<div class="window">
      <div class="field">
        <span class="field-label">
          <ha-icon icon="mdi:play-circle-outline"></ha-icon>${t(`starts_label`)}
        </span>
        <div class="mini-segmented" role="radiogroup" aria-label=${t(`starts_label`)}>
          ${[!0,!1].map(e=>O`<button
                type="button"
                role="radio"
                aria-checked=${this._startNow===e}
                class=${this._startNow===e?`selected`:``}
                @click=${()=>{this._startNow=e,!e&&(this._start===``||new Date(this._start)</* @__PURE__ */ new Date)&&(this._start=W(/* @__PURE__ */ new Date))}}
              >
                ${t(e?`start_now`:`start_at`)}
              </button>`)}
        </div>
        ${this._startNow?A:this.renderDateTime(`start`,this._start,e=>this._start=e,!1)}
      </div>
      <div class="field">
        <span class="field-label">
          <ha-icon icon="mdi:stop-circle-outline"></ha-icon>${t(`stops_label`)}
        </span>
        ${this.renderDateTime(`end`,this._end,e=>this._end=e,e!==null)}
      </div>
    </div>`}renderDateTime(e,t,n,r){let i=this.t,a=t.slice(0,10),o=t.slice(11,16)||`12:00`;return O`<div class="date-time">
      <input
        id=${`${e}-date`}
        type="date"
        aria-label=${i(e===`start`?`valid_from`:`valid_until`)}
        min=${W(/* @__PURE__ */ new Date).slice(0,10)}
        .value=${a}
        aria-invalid=${r}
        @input=${e=>{let t=e.target.value;n(t?`${t}T${o}`:``)}}
      />
      <input
        id=${`${e}-time`}
        type="time"
        aria-label=${i(e===`start`?`valid_from`:`valid_until`)}
        .value=${o}
        aria-invalid=${r}
        @input=${e=>{let t=e.target.value;t&&n(`${a||W(/* @__PURE__ */ new Date).slice(0,10)}T${t}`)}}
      />
    </div>`}async copy(e,t){let n=this.shadowRoot?.querySelector(`dialog`)??document.body,r=!1;if(t===`message`)r=await this.onShare?.(e,!1,n)??!1;else try{await at(e.code,n),r=!0}catch{}r&&(this._copied=t,clearTimeout(this.copiedTimer),this.copiedTimer=setTimeout(()=>this._copied=null,1500))}renderAdded(e){let t=this.t;return O`
      <div class="added">
        <div class="tick"><ha-icon icon="mdi:check"></ha-icon></div>
        <h2 id="heading">${t(`success`)}</h2>
        <button
          class="big-code mono ${this._copied===`code`?`copied`:``}"
          title=${t(`tap_to_copy`)}
          @click=${()=>void this.copy(e,`code`)}
        >
          ${e.code}
          <ha-icon icon=${this._copied===`code`?`mdi:check`:`mdi:content-copy`}></ha-icon>
        </button>
        <span class="muted small">
          ${this._copied===`code`?t(`code_copied`):t(`tap_to_copy`)}
        </span>
        <p class="summary">${this.summary(e)}</p>
        <div class="share">
          <button
            class=${this._copied===`message`?`copied`:``}
            @click=${()=>void this.copy(e,`message`)}
          >
            <ha-icon
              icon=${this._copied===`message`?`mdi:check`:`mdi:content-copy`}
            ></ha-icon>
            ${this._copied===`message`?t(`copied`):t(`copy`)}
          </button>
          <button
            @click=${()=>void this.onShare?.(e,!0,this.shadowRoot?.querySelector(`dialog`)??document.body)}
          >
            <ha-icon icon="mdi:share-variant-outline"></ha-icon>${t(`share`)}
          </button>
        </div>
        <div class="actions">
          <button
            class="primary"
            @click=${()=>{this.close()}}
          >
            ${t(`done`)}
          </button>
        </div>
      </div>
    `}static{this.styles=[H,o`
      dialog {
        background: var(--card-background-color, #fff);
        border: none;
        border-radius: var(--ha-dialog-border-radius, 24px);
        box-sizing: border-box;
        color: var(--primary-text-color);
        max-height: calc(100dvh - 32px);
        max-width: calc(100vw - 32px);
        overflow-y: auto;
        padding: 24px;
        width: 460px;
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 0.45);
      }
      form,
      .added {
        display: grid;
        gap: 16px;
      }
      .mono {
        font-family: var(--ha-font-family-code, monospace);
      }
      .code-row {
        display: flex;
        gap: 8px;
      }
      .code {
        font-family: var(--ha-font-family-code, monospace);
        font-size: 1.6rem;
        letter-spacing: 0.3em;
        min-height: 52px;
        text-align: center;
      }
      .code-row button.icon {
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        min-height: 52px;
        min-width: 52px;
      }
      .segmented {
        border: 1px solid var(--divider-color);
        border-radius: 20px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        overflow: hidden;
      }
      .segmented button {
        border: none;
        border-radius: 0;
        justify-content: center;
      }
      .segmented button.selected,
      .presets button.selected {
        background: color-mix(in srgb, var(--primary-color) 18%, transparent);
        border-color: transparent;
        color: var(--primary-color);
        font-weight: 500;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .presets button {
        font-size: 0.85rem;
        min-height: 32px;
        padding: 0 12px;
      }
      .window {
        background: var(--secondary-background-color);
        border-radius: 16px;
        display: grid;
        gap: 14px;
        padding: 14px;
      }
      .field {
        display: grid;
        gap: 8px;
      }
      .field-label {
        align-items: center;
        color: var(--secondary-text-color);
        display: flex;
        font-size: 0.8rem;
        font-weight: 500;
        gap: 6px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .field-label ha-icon {
        --mdc-icon-size: 18px;
        color: var(--primary-color);
      }
      .mini-segmented {
        background: var(--card-background-color, #fff);
        border-radius: 12px;
        display: grid;
        gap: 4px;
        grid-template-columns: 1fr 1fr;
        padding: 4px;
      }
      .mini-segmented button {
        border: none;
        border-radius: 9px;
        font-size: 0.9rem;
        justify-content: center;
        min-height: 36px;
      }
      .mini-segmented button.selected {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        font-weight: 500;
      }
      .date-time {
        display: grid;
        gap: 8px;
        grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
      }
      .date-time input {
        background: var(--card-background-color, #fff);
      }
      .duration {
        align-items: center;
        color: var(--primary-color);
        display: flex;
        font-weight: 500;
        gap: 6px;
      }
      .duration ha-icon {
        --mdc-icon-size: 18px;
      }
      [aria-invalid="true"] {
        border-color: var(--error-color);
      }
      .summary {
        background: color-mix(in srgb, var(--primary-color) 8%, transparent);
        border-radius: 12px;
        line-height: 1.4;
        margin: 0;
        padding: 10px 12px;
      }
      .actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
      .added {
        justify-items: center;
        text-align: center;
      }
      .added .actions {
        justify-self: stretch;
      }
      .tick {
        align-items: center;
        background: color-mix(in srgb, var(--success-color, #43a047) 18%, transparent);
        border-radius: 50%;
        color: var(--success-color, #43a047);
        display: flex;
        height: 56px;
        justify-content: center;
        width: 56px;
      }
      .tick ha-icon {
        --mdc-icon-size: 32px;
      }
      button.big-code {
        background: color-mix(in srgb, var(--primary-color) 8%, transparent);
        border: 1px dashed color-mix(in srgb, var(--primary-color) 40%, transparent);
        border-radius: 16px;
        color: var(--primary-text-color);
        font-size: 2.4rem;
        font-weight: 500;
        gap: 12px;
        letter-spacing: 0.25em;
        padding: 6px 18px 6px 24px;
      }
      button.big-code ha-icon {
        --mdc-icon-size: 22px;
        color: var(--primary-color);
      }
      button.big-code.copied,
      .share button.copied {
        border-color: var(--success-color, #43a047);
        color: var(--success-color, #43a047);
      }
      button.big-code.copied ha-icon {
        color: var(--success-color, #43a047);
      }
      .added > .muted {
        margin-top: -10px;
      }
      .share {
        display: flex;
        gap: 8px;
      }
    `]}};customElements.get(`populife-passcode-dialog`)||customElements.define(`populife-passcode-dialog`,ot);var st=[`all`,`unlocks`,`failed`,`alarms`],ct=class extends R{static{this.properties={syncBusy:{type:Boolean},clockStatus:{attribute:!1},hass:{attribute:!1},safe:{attribute:!1},narrow:{type:Boolean},_list:{state:!0},_operations:{state:!0},_filter:{state:!0},_revealed:{state:!0},_copied:{state:!0},_busy:{state:!0},_confirm:{state:!0}}}constructor(){super(),this.watched=``,this._list=null,this._operations=null,this._filter=`all`,this._revealed=/* @__PURE__ */ new Set,this._copied=null,this._busy=null,this._confirm={heading:``,text:``,label:``,danger:!1}}get t(){return B(this.hass.locale?.language??this.hass.language)}get language(){return this.hass.locale?.language??this.hass.language}entity(e){let t=this.safe.entities[e];return t?this.hass.states[t]:void 0}willUpdate(e){e.has(`safe`)&&(this._list=null,this._revealed=/* @__PURE__ */ new Set,this._copied=null,this._operations=null,this.watched=``)}updated(e){if(!e.has(`hass`)&&!e.has(`safe`))return;let t=[this.entity(`passcodes`),this.entity(`operation`)].map(e=>e?.last_updated??``).join(`|`);t!==this.watched&&(this.watched=t,this.loadPasscodes(),this.loadActivity())}canManage(){return this.hass.user?.is_admin===!0&&this.safe.can_operate}async loadPasscodes(){if(!this.canManage())return;let e=this.safe.entry_id;try{let t=await this.hass.callWS({type:`populife/passcodes`,entry_id:e});this.isConnected&&this.canManage()&&this.safe.entry_id===e&&(this._list=t)}catch(e){this.toast(this.t(`failed`,{error:Z(e)}))}}async loadActivity(){let e=this.safe.entities.operation;if(!e){this._operations=[];return}let t=/* @__PURE__ */ new Date(Date.now()-6048e5);try{let n=await this.hass.callWS({type:`history/history_during_period`,start_time:t.toISOString(),entity_ids:[e],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});this._operations=qe(n,e)}catch{this._operations=[]}}toast(e){this.dispatchEvent(new CustomEvent(`hass-notification`,{detail:{message:e},bubbles:!0,composed:!0}))}async run(e,t){this._busy=e;try{return await t(),!0}catch(e){return this.toast(this.t(`failed`,{error:Z(e)})),!1}finally{this._busy=null}}async confirm(e,t,n,r){this._confirm={heading:e,text:t,label:n,danger:r},await this.updateComplete;let i=this.shadowRoot?.querySelector(`populife-confirm`);return i?i.ask():!1}async setLocked(e){let t=this.safe.entities.lock,n=this.entity(`lock`)?.state;!t||this._busy!==null||n!==`locked`&&n!==`unlocked`||await this.run(`lock`,()=>this.hass.callService(`lock`,e?`lock`:`unlock`,{entity_id:t}))}press(e){let t=this.safe.entities[e];return this.run(e,()=>this.hass.callService(`button`,`press`,{entity_id:t}))}async addPasscode(e){let t={type:`populife/add_passcode`,entry_id:this.safe.entry_id,code:e.code};e.name&&(t.name=e.name),e.end&&(t.end=e.end,e.start&&(t.start=e.start));try{await this.hass.callWS(t)}catch(e){throw this.toast(this.t(`failed`,{error:Z(e)})),e}await this.loadPasscodes()}async deletePasscode(e){let t=this.t,n=e.name??t(`unnamed`);await this.confirm(t(`confirm_delete`,{name:n}),t(`confirm_delete_text`),t(`delete`),!0)&&await this.run(`delete:${e.code}`,()=>this.hass.callWS({type:`populife/delete_passcode`,entry_id:this.safe.entry_id,code:e.code}))&&await this.loadPasscodes()}shareText(e){let t=this.t,n=e.end===null?``:t(`share_window`,{start:e.start?Y(e.start,this.language):`—`,end:Y(e.end,this.language)});return t(`share_text`,{safe:this.safe.title,code:e.code,window:n})}async share(e,t){let n=this.shareText(e);if(`share`in navigator)try{return await navigator.share({text:n}),!0}catch(e){if(e instanceof DOMException&&e.name===`AbortError`)return!1}return this.copy(n,this.t(`copied`),t)}async copy(e,t,n){try{return await at(e,n),this.toast(t),!0}catch(e){return this.toast(this.t(`failed`,{error:Z(e)})),!1}}async copyCode(e){await this.copy(e,this.t(`code_copied`))&&(this._copied=e,clearTimeout(this.copiedTimer),this.copiedTimer=setTimeout(()=>this._copied=null,1500))}toggleReveal(e){let t=new Set(this._revealed);t.delete(e)||t.add(e),this._revealed=t}render(){return this.hass.user?.is_admin?O`
      <div class="layout ${this.narrow?`narrow`:``}">
        ${this.renderHero()}
        ${this.safe.can_operate?O`${this.renderPasscodes()} ${this.renderActivity()} ${this.renderFingerprints()}`:O`<div class="card wide empty">
                <ha-icon icon="mdi:shield-lock-outline"></ha-icon>
                <p>${this.t(`no_access`)}</p>
              </div>`}
      </div>
      <populife-passcode-dialog
        .hass=${this.hass}
        .safe=${this.safe}
        .knownCodes=${this._list?.passcodes.map(e=>e.code)??[]}
        .onSubmit=${e=>this.addPasscode(e)}
        .onShare=${(e,t,n)=>{let r={...e,name:e.name||null,type:null,on_safe:!0};return t?this.share(r,n):this.copy(this.shareText(r),this.t(`copied`),n)}}
      ></populife-passcode-dialog>
      <populife-confirm
        .heading=${this._confirm.heading}
        .text=${this._confirm.text}
        .confirmLabel=${this._confirm.label}
        .cancelLabel=${this.t(`cancel`)}
        ?danger=${this._confirm.danger}
      ></populife-confirm>
    `:A}renderHero(){let e=this.t,t=this.entity(`lock`)?.state??`unavailable`,n=t===`locked`,r=t===`unlocked`,i=n||r,a=t!==`unavailable`,o=n?`locked`:r?`open`:`gone`,s=e(t===`locked`||t===`unlocked`||t===`locking`||t===`unlocking`?t:a?`unknown`:`unavailable`);return O`
      <section class="card wide hero tone-${o}">
        <div class="hero-main">
          <div class="hero-badge">
            <ha-icon
              icon=${n?`mdi:lock`:r?`mdi:lock-open-variant`:`mdi:lock-question`}
            ></ha-icon>
          </div>
          <div class="hero-text">
            <div class="eyebrow">
              <span>${this.safe.title}</span>
              ${this.safe.can_operate&&this.safe.entities.refresh?O`<button
                      class="icon ghost"
                      title=${e(`refresh`)}
                      aria-label=${e(`refresh`)}
                      ?disabled=${this._busy!==null}
                      @click=${()=>void this.press(`refresh`)}
                    >
                      <ha-icon icon="mdi:refresh"></ha-icon>
                    </button>`:A}
            </div>
            <div class="state" role="status">${s}</div>
            <div class="reported">${e(`reported_state`)}</div>
            <div class="last">${this.renderLastOpened()}</div>
          </div>
          ${this.safe.can_operate&&i?O`<populife-hold-button
                  class="action ${n?``:`attention`}"
                  icon=${n?`mdi:lock-open-variant`:`mdi:lock`}
                  label=${e(n?`unlock`:`lock`)}
                  hint=${e(n?`hold_to_unlock`:`tap_to_lock`)}
                  ?hold=${n}
                  ?disabled=${this._busy!==null}
                  ?busy=${this._busy===`lock`}
                  @activate=${()=>void this.setLocked(!n)}
                ></populife-hold-button>`:A}
        </div>
        <div class="stats">${this.renderStats()}</div>
      </section>
    `}renderLastOpened(){let e=this.t,t=this.entity(`last_unlock`)?.state;if(t===void 0||Number.isNaN(Date.parse(t)))return O`${e(`last_unlock`)}: ${e(`never`)}`;let n=this.entity(`last_unlocked_by`)?.state,r=this.entity(`last_unlock_method`)?.state,i=n&&n!==`unknown`&&n!==`unavailable`?n:null,a=r&&r in G?e(r===`app`&&i?`via_ha`:V(r)):null;return O`
      <ha-icon icon="mdi:history"></ha-icon>
      <span>${J(new Date(t),/* @__PURE__ */ new Date,this.language)}</span>
      ${i?O`${X(i,`xs`)}<b>${i}</b>`:A}
      ${a?O`<span class="dot">·</span><span>${a}</span>`:A}
    `}renderStats(){let e=this.t,t=[],n=Number(this.entity(`battery`)?.state);if(!Number.isNaN(n)){let r=Xe(n);t.push(O`<div class="stat ${r}">
          <div class="stat-icon">
            <ha-icon
              icon=${r===`bad`?`mdi:battery-alert-variant-outline`:`mdi:battery-high`}
            ></ha-icon>
          </div>
          <div class="stat-body">
            <div class="stat-label">${e(`battery`)}</div>
            <div class="stat-value">${n}%</div>
            <div class="meter">
              <span style="width:${Math.min(Math.max(n,0),100)}%"></span>
            </div>
          </div>
        </div>`)}let r=Number(this.entity(`signal`)?.state);if(!Number.isNaN(r)){let n=Ze(r),i=n===`excellent`?3:n===`good`?2:1;t.push(O`<div class="stat ${n===`weak`?`warn`:`info`}" title=${`${r} dBm`}>
          <div class="stat-icon"><ha-icon icon="mdi:bluetooth"></ha-icon></div>
          <div class="stat-body">
            <div class="stat-label">${e(`signal`)}</div>
            <div class="stat-value">${e(`signal_short_${n}`)}</div>
            <div class="bars" aria-hidden="true">
              ${[1,2,3].map(e=>O`<span class=${e<=i?`on`:``}></span>`)}
            </div>
          </div>
        </div>`)}let i=Number(this.entity(`clock_drift`)?.state),a=this.safe.can_operate&&this.safe.admin_key&&this.safe.entities.sync_clock;if(Number.isFinite(i)||a){let n=Math.abs(i)>=60;t.push(O`<div class="stat ${n?`warn`:`info`}">
          <div class="stat-icon"><ha-icon icon="mdi:clock-outline"></ha-icon></div>
          <div class="stat-body">
            <div class="stat-label">${e(`clock`)}</div>
            <div class="stat-value">
              ${Number.isFinite(i)?n?e(`clock_drift_short`,{seconds:Math.round(i)}):e(`clock_ok`):e(`unknown`)}
            </div>
            ${a?O`<button
                      class="link sync-clock"
                      ?disabled=${this._busy!==null||this.syncBusy}
                      @click=${()=>this.dispatchEvent(new CustomEvent(`sync-clock`))}
                    >
                      ${e(`sync_clock`)}
                    </button>
                    <div class="small" role="status">
                      ${this.clockStatus?e(this.clockStatus):A}
                    </div>`:A}
          </div>
        </div>`)}let o=Number(this.entity(`auto_lock`)?.state);return Number.isNaN(o)||t.push(O`<div class="stat info">
          <div class="stat-icon"><ha-icon icon="mdi:timer-lock-outline"></ha-icon></div>
          <div class="stat-body">
            <div class="stat-label">${e(`auto_lock`)}</div>
            <div class="stat-value">
              ${o>0?e(`seconds`,{seconds:o}):e(`off`)}
            </div>
          </div>
        </div>`),t}renderPasscodes(){let e=this.t;if(!this.safe.admin_key)return O`<section class="card">
        <div class="card-header"><h2>${e(`passcodes`)}</h2></div>
        <div class="empty inline">
          <ha-icon icon="mdi:key-alert-outline"></ha-icon>
          <p>${e(`passcodes_admin_only`)}</p>
        </div>
      </section>`;let t=this._list?.passcodes,n=/* @__PURE__ */ new Date;return O`
      <section class="card passcodes">
        <div class="card-header">
          <h2>
            ${e(`passcodes`)}
            ${t?.length?O`<span class="count">${t.length}</span>`:A}
          </h2>
          <button
            class="primary"
            @click=${()=>{this.shadowRoot?.querySelector(`populife-passcode-dialog`)?.open()}}
          >
            <ha-icon icon="mdi:plus"></ha-icon>${e(`add_passcode`)}
          </button>
        </div>
        ${t===void 0?O`<p class="muted">${e(`loading`)}</p>`:t.length===0?O`<div class="empty inline">
                  <ha-icon icon="mdi:dialpad"></ha-icon>
                  <p>${e(`no_passcodes`)}</p>
                </div>`:O`<ul class="list">
                  ${t.map(e=>this.renderPasscode(e,n))}
                </ul>`}
      </section>
    `}renderPasscode(e,t){let n=this.t,r=Ge(e,t),i=this._revealed.has(e.code),a=r===`active`?tt(e,t):null;return O`<li class="passcode ${r}">
      ${e.name?X(e.name):O`<div class="avatar unnamed"><ha-icon icon="mdi:dialpad"></ha-icon></div>`}
      <div class="grow">
        <div class="name-row">
          <span class="name">${e.name??n(`unnamed`)}</span>
          ${this.statusChip(e,r)}
        </div>
        <div class="small muted">
          <button
            class="code ${this._copied===e.code?`copied`:``}"
            title=${n(`tap_to_copy`)}
            aria-label=${`${n(`copy`)} ${n(`code`).toLowerCase()}`}
            @click=${()=>void this.copyCode(e.code)}
          >
            ${i?e.code:Ke(e.code)}
            <ha-icon
              icon=${this._copied===e.code?`mdi:check`:`mdi:content-copy`}
            ></ha-icon>
          </button>
          ${e.on_safe?A:O`<span class="chip neutral">${n(`not_on_safe`)}</span>`}
          ${this.renderLastUsed(e)}
        </div>
        ${a===null?A:O`<div class="timeleft" title=${Y(e.end??``,this.language)}>
                <div class="meter"><span style="width:${(1-a)*100}%"></span></div>
                <span class="small muted">
                  ${n(`ends`,{when:J(new Date(e.end??``),t,this.language)})}
                </span>
              </div>`}
      </div>
      <div class="row-actions">
        <button
          class="icon"
          title=${n(i?`hide_code`:`show_code`)}
          aria-label=${n(i?`hide_code`:`show_code`)}
          @click=${()=>{this.toggleReveal(e.code)}}
        >
          <ha-icon icon=${i?`mdi:eye-off-outline`:`mdi:eye-outline`}></ha-icon>
        </button>
        <button
          class="icon"
          title=${n(`share`)}
          aria-label=${n(`share`)}
          @click=${()=>void this.share(e)}
        >
          <ha-icon icon="mdi:share-variant-outline"></ha-icon>
        </button>
        <button
          class="icon delete"
          title=${n(`delete`)}
          aria-label=${n(`delete`)}
          ?disabled=${this._busy===`delete:${e.code}`}
          @click=${()=>void this.deletePasscode(e)}
        >
          <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>
      </div>
    </li>`}renderLastUsed(e){let t=Qe(e.name,this._operations??[]);return t?O`<span class="used"
          >${this.t(`used`,{when:J(t,/* @__PURE__ */ new Date,this.language)})}</span
        >`:A}statusChip(e,t){let n=this.t;switch(t){case`permanent`:return O`<span class="chip neutral">${n(`status_permanent`)}</span>`;case`expired`:return O`<span class="chip bad">${n(`status_expired`)}</span>`;case`upcoming`:return O`<span class="chip warn"
          >${n(`starts`,{when:J(new Date(e.start??``),/* @__PURE__ */ new Date,this.language)})}</span
        >`;case`active`:return O`<span class="chip ok">${n(`status_active`)}</span>`}}renderActivity(){let e=this.t,t=this._operations??[],n=it(t),r=t.filter(e=>K(e,this._filter)),i=/* @__PURE__ */ new Date;return O`
      <section class="card activity">
        <div class="card-header">
          <h2>${e(`activity`)}</h2>
          <span class="small muted">${e(`week_summary`)}</span>
        </div>
        <div class="filters" role="tablist">
          ${st.map(t=>O`<button
                role="tab"
                aria-selected=${this._filter===t}
                class="filter ${t} ${this._filter===t?`selected`:``} ${(t===`failed`||t===`alarms`)&&n[t]>0?`hot`:``}"
                @click=${()=>this._filter=t}
              >
                <span class="filter-count">${n[t]}</span>
                <span class="filter-label">${e(`filter_${t}`)}</span>
              </button>`)}
        </div>
        ${this._operations===null?O`<p class="muted">${e(`loading`)}</p>`:r.length===0?O`<div class="empty inline">
                  <ha-icon icon="mdi:calendar-check-outline"></ha-icon>
                  <p>${e(`activity_empty`)}</p>
                </div>`:nt(r).map(t=>O`<div class="day">
                      <div class="day-label">
                        ${(()=>{let n=rt(t.day,i);return n?e(n):new Intl.DateTimeFormat(this.language,{weekday:`long`,day:`numeric`,month:`long`}).format(t.day)})()}
                      </div>
                      <ul class="timeline">
                        ${t.operations.map(e=>this.renderOperation(e))}
                      </ul>
                    </div>`)}
      </section>
    `}renderOperation(e){let t=this.t,n=e.method===`failed`||e.method===`alarm`,r=new Intl.DateTimeFormat(this.language,{timeStyle:`short`}).format(e.when),i=[n?null:t(V(e.method))+(e.credential?` #${e.credential}`:``),e.via===`home_assistant`?t(`via_ha`):null,r].filter(Boolean);return O`<li class="op m-${e.method} ${n?`alert`:``}">
      <div class="op-icon">
        <ha-icon icon=${G[e.method]??G.other}></ha-icon>
      </div>
      <div class="grow">
        <div class="op-title">${t(n?V(e.method):Le(e.action))}</div>
        <div class="small muted">${i.join(` · `)}</div>
      </div>
      ${e.user?O`<div class="who">${X(e.user,`sm`)}<span>${e.user}</span></div>`:A}
    </li>`}renderFingerprints(){let e=this.t;if(!this.safe.admin_key)return A;let t=this._list?.fingerprints??[];return O`
      <section class="card fingerprints">
        <div class="card-header">
          <h2>
            ${e(`fingerprints`)}
            ${t.length?O`<span class="count">${t.length}</span>`:A}
          </h2>
        </div>
        ${t.length===0?O`<div class="empty inline">
                <ha-icon icon="mdi:fingerprint-off"></ha-icon>
                <p>${e(`no_fingerprints`)}</p>
              </div>`:O`<ul class="fp-grid">
                ${t.map(t=>O`<li>
                      <ha-icon icon="mdi:fingerprint"></ha-icon>
                      <div>
                        <div class="name">${e(`slot`,{slot:t.slot})}</div>
                        <div class="small muted">
                          ${t.end?e(`until`,{when:Y(t.end,this.language)}):e(`status_permanent`)}
                        </div>
                      </div>
                    </li>`)}
              </ul>`}
        <p class="muted small note">
          <ha-icon icon="mdi:information-outline"></ha-icon>${e(`fingerprints_note`)}
        </p>
      </section>
    `}static{this.styles=[H,o`
      :host {
        --m-app: #009688;
        --m-keypad: #3f51b5;
        --m-fingerprint: #9c27b0;
        --m-card: #ff9800;
        --m-key: #795548;
        --m-gateway: #607d8b;
        --m-remote: #00bcd4;
        --m-failed: var(--error-color, #db4437);
        --m-alarm: var(--error-color, #db4437);
        --m-other: var(--secondary-text-color);
        --radius: var(--ha-card-border-radius, 16px);
      }
      .layout {
        display: grid;
        gap: 16px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin: 0 auto;
        max-width: 1200px;
        padding: 24px;
      }
      .layout.narrow {
        grid-template-columns: minmax(0, 1fr);
        padding: 8px;
      }
      .wide {
        grid-column: 1 / -1;
      }
      .card {
        animation: rise 0.35s ease both;
        border-radius: var(--radius);
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
      }
      h2 {
        align-items: center;
        display: flex;
        gap: 8px;
      }
      .count {
        background: var(--secondary-background-color);
        border-radius: 10px;
        color: var(--secondary-text-color);
        font-size: 0.75rem;
        font-weight: 500;
        padding: 1px 8px;
      }

      /* Hero */
      .hero {
        --tone: var(--secondary-text-color);
        background:
          radial-gradient(
            120% 140% at 0% 0%,
            color-mix(in srgb, var(--tone) 16%, transparent) 0%,
            transparent 55%
          ),
          var(--ha-card-background, var(--card-background-color, #fff));
        overflow: hidden;
        padding: clamp(18px, 3vw, 30px);
      }
      .tone-locked {
        --tone: var(--state-lock-locked-color, var(--success-color, #43a047));
      }
      .tone-open {
        --tone: var(--state-lock-unlocked-color, var(--error-color, #db4437));
      }
      .tone-gone {
        --tone: var(--disabled-text-color, var(--secondary-text-color));
      }
      .hero-main {
        align-items: center;
        display: flex;
        flex-wrap: wrap;
        gap: 16px 20px;
      }
      .hero-badge {
        align-items: center;
        background: color-mix(in srgb, var(--tone) 18%, transparent);
        border-radius: 26px;
        color: var(--tone);
        display: flex;
        flex: none;
        height: 84px;
        justify-content: center;
        width: 84px;
      }
      .hero-badge ha-icon {
        --mdc-icon-size: 40px;
      }
      .hero-text {
        display: grid;
        flex: 1 1 240px;
        gap: 4px;
        min-width: 0;
      }
      .eyebrow {
        align-items: center;
        color: var(--secondary-text-color);
        display: flex;
        font-size: 0.8rem;
        font-weight: 500;
        gap: 4px;
        justify-content: space-between;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .eyebrow span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ghost {
        color: var(--secondary-text-color);
        min-height: 32px;
        min-width: 32px;
      }
      .state {
        color: var(--tone);
        font-size: clamp(1.8rem, 4vw, 2.6rem);
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1.1;
      }
      .reported {
        font-size: 0.76rem;
        color: var(--secondary-text-color);
      }
      .last {
        align-items: center;
        color: var(--secondary-text-color);
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .last ha-icon {
        --mdc-icon-size: 16px;
      }
      .last b {
        color: var(--primary-text-color);
        font-weight: 500;
      }
      .dot {
        opacity: 0.6;
      }
      .action {
        --hold-color: var(--primary-color);
        margin: 0 auto;
      }
      .action.attention {
        --hold-color: var(--tone);
        animation: pulse 2.2s ease-in-out infinite;
        border-radius: 50%;
      }
      @keyframes pulse {
        50% {
          filter: drop-shadow(0 0 12px color-mix(in srgb, var(--tone) 55%, transparent));
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .card,
        .action.attention {
          animation: none;
        }
      }
      .stats {
        display: grid;
        gap: 10px;
        grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
        margin-top: 22px;
      }
      .stat {
        --c: var(--primary-color);
        align-items: center;
        background: color-mix(
          in srgb,
          var(--c) 9%,
          var(--ha-card-background, var(--card-background-color, #fff))
        );
        border: 1px solid color-mix(in srgb, var(--c) 14%, transparent);
        border-radius: 16px;
        display: flex;
        gap: 12px;
        padding: 12px 14px;
      }
      .stat.ok {
        --c: var(--success-color, #43a047);
      }
      .stat.warn {
        --c: var(--warning-color, #ffa600);
      }
      .stat.bad {
        --c: var(--error-color, #db4437);
      }
      .stat-icon {
        align-items: center;
        background: color-mix(in srgb, var(--c) 20%, transparent);
        border-radius: 50%;
        color: color-mix(in srgb, var(--c) 65%, var(--primary-text-color));
        display: flex;
        flex: none;
        height: 36px;
        justify-content: center;
        width: 36px;
      }
      .stat-body {
        display: grid;
        gap: 2px;
        min-width: 0;
      }
      .stat-label {
        color: var(--secondary-text-color);
        font-size: 0.72rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .stat-value {
        font-size: 1.05rem;
        font-weight: 600;
      }
      .meter {
        background: color-mix(in srgb, var(--c, var(--primary-color)) 18%, transparent);
        border-radius: 3px;
        height: 4px;
        overflow: hidden;
        width: 100%;
      }
      .meter span {
        background: var(--c, var(--primary-color));
        border-radius: 3px;
        display: block;
        height: 100%;
      }
      .bars {
        align-items: flex-end;
        display: flex;
        gap: 2px;
        height: 10px;
      }
      .bars span {
        background: color-mix(in srgb, var(--c) 25%, transparent);
        border-radius: 1px;
        width: 4px;
      }
      .bars span:nth-child(1) {
        height: 4px;
      }
      .bars span:nth-child(2) {
        height: 7px;
      }
      .bars span:nth-child(3) {
        height: 10px;
      }
      .bars span.on {
        background: var(--c);
      }
      button.link {
        border: none;
        color: var(--c);
        font-size: 0.8rem;
        font-weight: 600;
        justify-content: flex-start;
        min-height: 0;
        padding: 0;
      }
      .stat:has(.sync-clock) {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 4px 12px;
      }
      .stat:has(.sync-clock) .stat-body {
        display: contents;
      }
      .stat:has(.sync-clock) .stat-icon {
        grid-row: 1 / 3;
      }
      .stat:has(.sync-clock) .stat-value {
        overflow-wrap: anywhere;
      }
      button.sync-clock,
      .sync-clock + [role="status"] {
        grid-column: 1 / -1;
        overflow-wrap: anywhere;
        text-align: center;
        min-width: 0;
      }
      .sync-clock + [role="status"]:empty {
        display: none;
      }
      button.sync-clock {
        background: color-mix(in srgb, var(--c) 12%, transparent);
        border-radius: 10px;
        min-height: 40px;
        justify-content: center;
        margin-top: 4px;
      }
      button.link:hover:not([disabled]) {
        background: none;
        text-decoration: underline;
      }

      /* Lists */
      .list {
        display: grid;
        gap: 4px;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .list li {
        align-items: center;
        border-radius: 12px;
        display: flex;
        gap: 12px;
        min-height: 60px;
        padding: 8px;
        transition: background 0.15s ease;
      }
      .list li:hover {
        background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
      }
      .grow {
        display: grid;
        flex: 1;
        gap: 3px;
        grid-template-columns: minmax(0, 1fr);
        min-width: 0;
      }
      .name-row {
        align-items: center;
        display: flex;
        gap: 8px;
        min-width: 0;
      }
      .name {
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .grow .small {
        align-items: center;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        flex: none;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      button.code {
        background: var(--secondary-background-color);
        border: none;
        border-radius: 6px;
        color: var(--primary-text-color);
        font-family: var(--ha-font-family-code, monospace);
        font-size: inherit;
        gap: 4px;
        letter-spacing: 0.15em;
        min-height: 0;
        padding: 1px 4px 1px 6px;
        transition:
          background 0.15s ease,
          color 0.15s ease;
      }
      button.code ha-icon {
        --mdc-icon-size: 13px;
        opacity: 0.45;
        transition: opacity 0.15s ease;
      }
      button.code:hover ha-icon,
      button.code:focus-visible ha-icon {
        opacity: 1;
      }
      button.code:hover:not([disabled]) {
        background: color-mix(in srgb, var(--primary-color) 14%, var(--secondary-background-color));
      }
      button.code.copied {
        background: color-mix(in srgb, var(--success-color, #43a047) 18%, transparent);
        color: var(--success-color, #43a047);
      }
      button.code.copied ha-icon {
        opacity: 1;
      }
      .passcode.expired .name,
      .passcode.expired .code,
      .passcode.expired .avatar {
        opacity: 0.5;
      }
      .timeleft {
        align-items: center;
        display: flex;
        gap: 8px;
        margin-top: 2px;
      }
      .timeleft .meter {
        --c: var(--success-color, #43a047);
        flex: 0 1 120px;
      }
      .row-actions {
        display: flex;
        flex: none;
      }
      .narrow .row-actions button.icon {
        min-height: 36px;
        min-width: 36px;
      }
      .delete:hover:not([disabled]) {
        color: var(--error-color);
      }
      .used {
        color: var(--secondary-text-color);
      }

      /* Avatars */
      .avatar {
        align-items: center;
        background: hsl(var(--hue) 70% 50% / 0.2);
        border-radius: 50%;
        /* Mixed with the text colour, so it reads on light and dark themes alike. */
        color: color-mix(in srgb, hsl(var(--hue) 65% 48%) 70%, var(--primary-text-color));
        display: flex;
        flex: none;
        font-size: 0.9rem;
        font-weight: 600;
        height: 40px;
        justify-content: center;
        width: 40px;
      }
      .avatar.unnamed {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .avatar.sm {
        font-size: 0.7rem;
        height: 24px;
        width: 24px;
      }
      .avatar.xs {
        font-size: 0.6rem;
        height: 18px;
        width: 18px;
      }

      /* Activity */
      .filters {
        display: grid;
        gap: 8px;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        margin-bottom: 8px;
      }
      .filter {
        --c: var(--primary-color);
        align-items: flex-start;
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        flex-direction: column;
        transition:
          background 0.15s ease,
          border-color 0.15s ease;
        gap: 0;
        justify-content: center;
        min-height: 56px;
        padding: 6px 12px;
      }
      .filter.failed,
      .filter.alarms {
        --c: var(--error-color, #db4437);
      }
      .filter-count {
        font-size: 1.3rem;
        font-weight: 600;
        line-height: 1.2;
      }
      .filter-label {
        color: var(--secondary-text-color);
        text-align: start;
        font-size: 0.75rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        width: 100%;
      }
      .filter.selected {
        background: color-mix(in srgb, var(--c) 12%, transparent);
        border-color: color-mix(in srgb, var(--c) 45%, transparent);
      }
      .filter.hot .filter-count,
      .filter.selected .filter-count {
        color: var(--c);
      }
      .day-label {
        color: var(--secondary-text-color);
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        margin: 14px 0 4px 4px;
        text-transform: uppercase;
      }
      .timeline {
        list-style: none;
        margin: 0;
        padding: 0;
        position: relative;
      }
      .timeline::before {
        background: var(--divider-color);
        bottom: 24px;
        content: "";
        left: 21px;
        position: absolute;
        top: 24px;
        width: 2px;
      }
      .op {
        align-items: center;
        border-radius: 12px;
        display: flex;
        gap: 12px;
        padding: 6px 4px;
        position: relative;
      }
      .op-icon {
        --c: var(--m-other);
        align-items: center;
        background: color-mix(in srgb, var(--c) 16%, var(--card-background-color, #fff));
        border: 2px solid var(--card-background-color, #fff);
        border-radius: 50%;
        color: var(--c);
        display: flex;
        flex: none;
        height: 36px;
        justify-content: center;
        width: 36px;
        z-index: 1;
      }
      .m-app .op-icon {
        --c: var(--m-app);
      }
      .m-keypad .op-icon {
        --c: var(--m-keypad);
      }
      .m-fingerprint .op-icon {
        --c: var(--m-fingerprint);
      }
      .m-card .op-icon {
        --c: var(--m-card);
      }
      .m-key .op-icon {
        --c: var(--m-key);
      }
      .m-gateway .op-icon {
        --c: var(--m-gateway);
      }
      .m-remote .op-icon {
        --c: var(--m-remote);
      }
      .m-failed .op-icon,
      .m-alarm .op-icon {
        --c: var(--m-failed);
      }
      .op.alert .op-title {
        color: var(--error-color);
      }
      .op-title {
        font-weight: 500;
      }
      .who {
        align-items: center;
        background: var(--secondary-background-color);
        border-radius: 14px;
        display: flex;
        flex: none;
        font-size: 0.8rem;
        font-weight: 500;
        gap: 6px;
        max-width: 45%;
        padding: 3px 10px 3px 3px;
      }
      .who span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* Fingerprints */
      .fp-grid {
        display: grid;
        gap: 8px;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .fp-grid li {
        align-items: center;
        background: color-mix(
          in srgb,
          var(--m-fingerprint) 8%,
          var(--ha-card-background, var(--card-background-color, #fff))
        );
        border: 1px solid color-mix(in srgb, var(--m-fingerprint) 16%, transparent);
        border-radius: 16px;
        display: flex;
        gap: 10px;
        padding: 10px 12px;
      }
      .fp-grid ha-icon {
        color: color-mix(in srgb, var(--m-fingerprint) 65%, var(--primary-text-color));
      }
      .note {
        align-items: flex-start;
        display: flex;
        gap: 6px;
        margin-bottom: 0;
      }
      .note ha-icon {
        --mdc-icon-size: 16px;
        flex: none;
      }

      /* Empty states */
      .empty {
        align-items: center;
        color: var(--secondary-text-color);
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 24px;
        text-align: center;
      }
      .empty ha-icon {
        --mdc-icon-size: 40px;
        opacity: 0.5;
      }
      .empty p {
        margin: 0;
        max-width: 420px;
      }
      .empty.inline {
        padding: 16px 8px;
      }
    `]}};function X(e,t=``){return O`<div class="avatar ${t}" style="--hue:${et(e)}" aria-hidden="true">
    ${$e(e)}
  </div>`}function Z(e){return typeof e==`object`&&e&&`message`in e?String(e.message):String(e)}customElements.get(`populife-safe`)||customElements.define(`populife-safe`,ct);function Q(e,t){let n=/* @__PURE__ */ new Map;for(let r of e){let e=r.location?.trim()||``,i=r.area?.trim()||``,a=JSON.stringify([e,i]),o=[e,i].filter(Boolean).join(` / `)||t,s=n.get(a);s||(s={label:o,safes:[]},n.set(a,s)),s.safes.push(r)}return[...n.values()].map(e=>({...e,safes:[...e.safes].sort((e,t)=>e.title.localeCompare(t.title))})).sort((e,t)=>e.label.localeCompare(t.label))}var lt=class extends R{static{this.properties={hass:{attribute:!1},narrow:{type:Boolean},_safes:{state:!0},_loading:{state:!0},_error:{state:!0},_busy:{state:!0},_failures:{state:!0},_confirm:{state:!0}}}constructor(){super(),this.generation=0,this.narrow=!1,this._safes=null,this._loading=!1,this._error=!1,this._busy=/* @__PURE__ */ new Set,this._failures={},this._confirm=null}connectedCallback(){super.connectedCallback(),this.refreshTimer=setInterval(()=>{this.hass&&!this._loading&&this.load(this.hass)},3e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.refreshTimer),this.generation++}willUpdate(e){if(!e.has(`hass`))return;let t=e.get(`hass`);this.hass?.user&&(!t||t.user?.id!==this.hass.user.id)?(this._safes=null,this._failures={},this._busy=/* @__PURE__ */ new Set,this._confirm=null,this.load(this.hass)):this.hass?.user||(this.generation++,this._safes=null,this._loading=!1)}async load(e){let t=++this.generation;this._loading=!0,this._error=!1;try{let{safes:n}=await e.callWS({type:`populife/accessible_safes`});t===this.generation&&this.isConnected&&(this._safes=n)}catch{t===this.generation&&(this._safes=null,this._error=!0)}finally{t===this.generation&&(this._loading=!1)}}get t(){return B(this.hass?.locale?.language??this.hass?.language??`en`)}state(e){return e.entities.lock?this.hass?.states[e.entities.lock]?.state??`unavailable`:`unavailable`}async operate(e,t){let n=this.hass,r=this._safes?.find(t=>t.entry_id===e),i=t===`unlock`?`locked`:`unlocked`;if(!n||!r?.can_operate||!r.entities.lock||this._busy.has(e)||this.state(r)!==i||this._confirm!==null)return;let a=n.user?.id;if(t===`unlock`){this._confirm=e,await this.updateComplete;let t=await this.shadowRoot?.querySelector(`populife-confirm`)?.ask();if(this._confirm=null,!t)return}let o=this._safes?.find(t=>t.entry_id===e);if(o?.can_operate&&o.entities.lock&&this.hass?.user?.id===a&&this.state(o)===i&&!this._busy.has(e)){this._busy=/* @__PURE__ */ new Set([...this._busy,e]),this._failures={...this._failures,[e]:``};try{await n.callService(`lock`,t,{entity_id:o.entities.lock})}catch(t){let n=typeof t==`object`&&t&&`message`in t?String(t.message):String(t);this._failures={...this._failures,[e]:this.t(`failed`,{error:n})},this.hass&&this.load(this.hass)}finally{let t=new Set(this._busy);t.delete(e),this._busy=t}}}renderSafe(e){let t=this.state(e),n=t===`locked`||t===`unlocked`,r=n||t===`locking`||t===`unlocking`||t===`unavailable`?this.t(t):this.t(`unknown`),i=t===`locked`?`secure`:t===`unlocked`?`attention`:`neutral`,a=this._busy.has(e.entry_id),o=e.entities.battery?this.hass?.states[e.entities.battery]?.state:void 0;return O`<section class="card safe" data-tone=${i} data-entry=${e.entry_id}>
      <div class="safe-head">
        <div class="safe-icon">
          <ha-icon
            icon=${t===`locked`?`mdi:lock-outline`:t===`unlocked`?`mdi:lock-open-variant-outline`:`mdi:lock-question`}
          ></ha-icon>
        </div>
        <div class="identity">
          <h2>${e.title}</h2>
          <div class="status" role="status">${r}</div>
          <div class="small muted">${this.t(`reported_state`)}</div>
        </div>
      </div>
      ${o!==void 0&&o!==`unknown`&&o!==`unavailable`?O`<div class="battery muted"><ha-icon icon="mdi:battery-high"></ha-icon> ${this.t(`battery`)} <b>${o}%</b></div>`:A}
      ${e.can_operate&&n?O`<button
              class="primary action"
              ?disabled=${a||this._confirm!==null}
              @click=${()=>void this.operate(e.entry_id,t===`locked`?`unlock`:`lock`)}
            >
              <ha-icon
                icon=${t===`locked`?`mdi:lock-open-variant-outline`:`mdi:lock-outline`}
              ></ha-icon>
              ${a?this.t(`loading`):this.t(t===`locked`?`unlock`:`lock`)}
            </button>`:O`<p class="small muted unavailable">
              ${n?this.t(`read_only`):this.t(`state_unconfirmed_hint`)}
            </p>`}
      ${this._failures[e.entry_id]?O`<p class="error" role="alert">${this._failures[e.entry_id]}</p>`:A}
    </section>`}render(){if(!this.hass?.user)return A;let e=this.t,t=this._safes??[],n=t.find(e=>e.entry_id===this._confirm);return O`
      <header class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title"><ha-icon icon="mdi:safe-square-outline"></ha-icon> ${e(`my_safes`)}</div>
        <button
          class="icon"
          title=${e(`refresh`)}
          aria-label=${e(`refresh`)}
          ?disabled=${this._loading}
          @click=${()=>{this.hass&&this.load(this.hass)}}
        >
          <ha-icon icon="mdi:refresh"></ha-icon>
        </button>
      </header>
      <main>
        ${this._error?O`<p role="alert">${e(`load_error`)}</p>`:this._safes===null?O`<p role="status">${e(`loading`)}</p>`:t.length===0?O`<div class="card empty">
                    <ha-icon icon="mdi:safe-square-outline"></ha-icon>
                    <p>${e(`no_assigned_safes`)}</p>
                  </div>`:Q(t,e(`unassigned`)).map(e=>O` <section class="group">
                        <h2 class="group-title">${e.label}</h2>
                        <div class="grid">${e.safes.map(e=>this.renderSafe(e))}</div>
                      </section>`)}
      </main>
      <populife-confirm
        .heading=${e(`confirm_unlock`,{name:n?.title??``})}
        .text=${e(`confirm_unlock_text`)}
        .confirmLabel=${e(`unlock`)}
        .cancelLabel=${e(`cancel`)}
        ?danger=${!0}
      ></populife-confirm>
    `}static{this.styles=[H,o`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--primary-background-color);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0 16px;
        height: var(--header-height, 56px);
        border-bottom: 1px solid var(--divider-color);
        background: var(--card-background-color);
      }
      .title {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.25rem;
        font-weight: 650;
      }
      main {
        max-width: 1180px;
        margin: auto;
        padding: 24px;
      }
      .group + .group {
        margin-top: 28px;
      }
      .group-title {
        font-size: 1rem;
        margin: 0 0 12px;
        color: var(--secondary-text-color);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr));
        gap: 14px;
      }
      .safe {
        min-width: 0;
        display: grid;
        gap: 16px;
      }
      .safe-head {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .safe-icon {
        width: 62px;
        height: 62px;
        flex: none;
        border-radius: 19px;
        display: grid;
        place-items: center;
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .safe-icon ha-icon {
        --mdc-icon-size: 32px;
      }
      [data-tone="secure"] .safe-icon {
        color: var(--success-color, #1b865c);
        background: color-mix(in srgb, var(--success-color, #1b865c) 15%, transparent);
      }
      [data-tone="attention"] .safe-icon {
        color: var(--warning-color, #a96300);
        background: color-mix(in srgb, var(--warning-color, #a96300) 15%, transparent);
      }
      .identity {
        min-width: 0;
      }
      .identity h2 {
        font-size: 0.88rem;
        overflow-wrap: anywhere;
        color: var(--secondary-text-color);
      }
      .status {
        font-size: 1.6rem;
        font-weight: 650;
        letter-spacing: -0.025em;
      }
      .battery {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.9rem;
      }
      .battery b {
        margin-left: auto;
        color: var(--primary-text-color);
      }
      .action {
        justify-content: center;
        min-height: 44px;
        width: 100%;
      }
      .empty {
        text-align: center;
        padding: 40px;
        color: var(--secondary-text-color);
      }
      .unavailable,
      .error {
        margin: 0;
      }
      @media (max-width: 600px) {
        main {
          padding: 14px;
        }
      }
    `]}};customElements.get(`populife-access-panel`)||customElements.define(`populife-access-panel`,lt);var ut=class extends R{static{this.properties={hass:{attribute:!1},_snapshot:{state:!0},_loading:{state:!0},_error:{state:!0}}}constructor(){super(),this.generation=0,this._snapshot=null,this._loading=!1,this._error=!1}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>void this.refresh(),15e3),this.hasUpdated&&this.hass?.user?.is_admin&&this.refresh()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.generation++,this._snapshot=null,this._loading=!1}willUpdate(e){if(!e.has(`hass`))return;let t=e.get(`hass`);(!this.hass?.user?.is_admin||t?.user?.id!==this.hass.user.id||!t.user.is_admin)&&(this.generation++,this._snapshot=null,this._loading=!1,this._error=!1,this.hass?.user?.is_admin&&this.refresh())}async refresh(){if(!this.isConnected||!this.hass?.user?.is_admin||this._loading)return;let e=++this.generation;this._loading=!0,this._error=!1;try{let t=await this.hass.callWS({type:`populife/connectivity`});e===this.generation&&(this._snapshot=t)}catch{e===this.generation&&(this._snapshot=null,this._error=!0)}finally{e===this.generation&&(this._loading=!1)}}render(){if(!this.hass?.user?.is_admin)return A;let e=this.hass.locale?.language??this.hass.language,t=B(e),n=this._snapshot,r=t=>new Date(t).toLocaleString(e),i=e=>n?.adapters.find(t=>t.source===e)?.name??e,a=e=>t(e.kind===`remote`?`proxy`:`adapter_${e.kind}`);return O`
      <div class="layout">
        <header class="heading">
          <div>
            <h1>${t(`connectivity`)}</h1>
            <p class="muted">${t(`connectivity_intro`)}</p>
          </div>
          <button ?disabled=${this._loading} @click=${()=>void this.refresh()}>
            <ha-icon icon="mdi:refresh"></ha-icon>${t(`refresh`)}
          </button>
        </header>
        ${this._error?O`<p class="card" role="alert">${t(`connectivity_failed`)}</p>`:n?O` <div class="metrics">
                    <div class="card metric">
                      <span class="muted">${t(`registered_adapters`)}</span>
                      <strong>${n.adapters.length}</strong>
                    </div>
                    <div class="card metric">
                      <span class="muted">${t(`active_adapters`)}</span>
                      <strong
                        >${n.adapters.filter(e=>e.connectable).length}</strong
                      >
                    </div>
                    <div class="card metric">
                      <span class="muted">${t(`reachable_safes`)}</span>
                      <strong
                        >${n.safes.filter(e=>e.reachable).length} /
                        ${n.safes.length}</strong
                      >
                    </div>
                  </div>
                  <h2>${t(`adapters`)}</h2>
                  ${n.adapters.length===0?O`<p class="card">${t(`no_adapters`)}</p>`:O`<div class="adapters">
                          ${n.adapters.map(e=>O` <section class="card adapter">
                                <div class="adapter-heading">
                                  <ha-icon
                                    icon=${e.kind===`remote`?`mdi:access-point`:`mdi:bluetooth`}
                                  ></ha-icon>
                                  <div>
                                    <h3>${e.name}</h3>
                                    <span class="muted small"
                                      >${a(e)} · ${e.source}</span
                                    >
                                  </div>
                                </div>
                                <div class="tags">
                                  <span class="tag ${e.connectable?`positive`:``}"
                                    >${t(e.connectable?`connectable`:`passive_only`)}</span
                                  >
                                  <span class="tag"
                                    >${t(e.scanning?`scanning`:`not_scanning`)}</span
                                  >
                                </div>
                                <p class="muted small">
                                  ${e.slots?t(`free_slots`,{free:e.slots.free,total:e.slots.total}):t(`slots_unknown`)}
                                </p>
                                <div class="adapter-safes">
                                  ${n.safes.filter(t=>t.sightings.some(t=>t.source===e.source)||t.allocated_sources.includes(e.source)).map(n=>O` <div class="detected">
                                          <div>
                                            <strong>${n.title}</strong
                                            ><span class="muted small location"
                                              >${[n.location,n.area].filter(Boolean).join(` / `)||t(`unassigned`)}</span
                                            >
                                          </div>
                                          <div class="route">
                                            ${n.sightings.filter(t=>t.source===e.source).map(e=>`${e.rssi} dBm`).join(``)||`—`}
                                            ${n.allocated_sources.includes(e.source)?O`<span class="tag positive">${t(`slot_allocated`)}</span>`:A}
                                          </div>
                                        </div>`)}
                                  ${n.safes.some(t=>t.sightings.some(t=>t.source===e.source)||t.allocated_sources.includes(e.source))?A:O`<p class="muted small">${t(`no_sightings`)}</p>`}
                                </div>
                              </section>`)}
                        </div>`}
                  <h2>${t(`safe_routes`)}</h2>
                  ${n.safes.length===0?O`<p class="card">${t(`no_safes`)}</p>`:A}
                  ${Q(n.safes,t(`unassigned`)).map(e=>O` <section class="card coverage">
                        <h3 class="muted">${e.label}</h3>
                        ${e.safes.map(e=>O` <div class="safe-route">
                              <div class="safe-heading">
                                <strong
                                  ><ha-icon icon="mdi:safe-square-outline"></ha-icon>
                                  ${e.title}</strong
                                >
                                <span class="tag ${e.reachable?`positive`:`caution`}"
                                  >${t(e.reachable?`reachable`:`no_route`)}</span
                                >
                              </div>
                              <dl>
                                <dt>${t(`cached_sightings`)}</dt>
                                <dd>
                                  ${e.sightings.length?e.sightings.map(e=>`${i(e.source)} (${e.rssi} dBm)`).join(` · `):t(`no_detected`)}
                                </dd>
                                <dt>${t(`preferred_advertisement`)}</dt>
                                <dd>
                                  ${e.preferred_source?i(e.preferred_source):`—`}
                                </dd>
                                <dt>${t(`slot_allocated`)}</dt>
                                <dd>
                                  ${e.allocated_sources.length?e.allocated_sources.map(i).join(`, `):t(`path_unknown`)}
                                </dd>
                                <dt>${t(`last_ble_contact`)}</dt>
                                <dd>
                                  ${e.last_ble_contact?r(e.last_ble_contact):t(`not_connected_session`)}
                                </dd>
                              </dl>
                            </div>`)}
                      </section>`)}
                  <footer class="muted small">
                    <p>${t(`connectivity_hint`)}</p>
                    <p>${t(`updated`,{when:r(n.updated_at)})}</p>
                  </footer>`:O`<p role="status">${t(`loading`)}</p>`}
        <div class="links">
          <a
            href="https://esphome.io/components/bluetooth_proxy/"
            target="_blank"
            rel="noopener noreferrer"
            >${t(`setup_proxy`)} ↗</a
          >
          <a
            href="https://www.home-assistant.io/integrations/bluetooth/#configuration-options"
            target="_blank"
            rel="noopener noreferrer"
            >${t(`manage_adapters`)} ↗</a
          >
        </div>
      </div>
    `}static{this.styles=[H,o`
      .layout {
        max-width: 1200px;
        margin: 0 auto;
        padding: 24px;
        display: grid;
        gap: 16px;
      }
      .heading,
      .adapter-heading,
      .safe-heading,
      .detected {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .heading h1 {
        font-size: 1.55rem;
        margin: 0;
      }
      .heading p {
        max-width: 72ch;
        margin: 6px 0 0;
      }
      .metrics,
      .adapters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
        gap: 12px;
      }
      .metric {
        display: grid;
        gap: 8px;
      }
      .metric strong {
        font-size: 1.85rem;
        font-variant-numeric: tabular-nums;
      }
      .adapter {
        min-width: 0;
      }
      .adapter-heading {
        justify-content: flex-start;
        overflow-wrap: anywhere;
      }
      .adapter-heading ha-icon {
        color: var(--primary-color);
        --mdc-icon-size: 30px;
      }
      h3 {
        font-size: 1rem;
        margin: 0 0 3px;
      }
      .tags,
      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
      }
      .tag {
        font-size: 0.75rem;
        border-radius: 20px;
        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        padding: 4px 9px;
        display: inline-block;
      }
      .positive {
        color: var(--success-color, #16794b);
        background: color-mix(in srgb, var(--success-color, #16794b) 14%, transparent);
      }
      .caution {
        color: var(--warning-color, #a45b00);
        background: color-mix(in srgb, var(--warning-color, #a45b00) 14%, transparent);
      }
      .detected,
      .safe-route {
        border-top: 1px solid var(--divider-color);
        padding: 12px 0;
      }
      .detected:last-child,
      .safe-route:last-child {
        padding-bottom: 0;
      }
      .location,
      .route .tag {
        display: block;
        margin-top: 3px;
      }
      .route {
        text-align: right;
        font-variant-numeric: tabular-nums;
        font-size: 0.85rem;
      }
      .coverage h3 {
        margin-bottom: 12px;
      }
      .safe-heading {
        flex-wrap: wrap;
      }
      .safe-heading ha-icon {
        vertical-align: middle;
      }
      dl {
        margin: 12px 0 0;
        display: grid;
        grid-template-columns: minmax(120px, 1fr) 2fr;
        gap: 7px 16px;
        font-size: 0.86rem;
        overflow-wrap: anywhere;
      }
      dt {
        color: var(--secondary-text-color);
      }
      dd {
        margin: 0;
      }
      footer p {
        margin: 4px 0;
      }
      .links {
        gap: 16px;
        margin-top: 0;
      }
      a {
        color: var(--primary-color);
      }
      @media (max-width: 550px) {
        .layout {
          padding: 16px;
        }
        .heading {
          align-items: flex-start;
        }
        dl {
          grid-template-columns: 1fr;
          gap: 3px;
        }
        dd {
          margin-bottom: 6px;
        }
      }
    `]}};customElements.get(`populife-connectivity`)||customElements.define(`populife-connectivity`,ut);var dt={title:`Diagnostics`,intro:`Local history of commands and integration failures. A confirmed command means the firmware reported the requested state, not independent physical proof.`,errors:`Recorded issues`,confirmed:`Firmware confirmed`,unavailable_safes:`Unavailable safes`,all_safes:`All safes`,issues:`Issues only`,all:`All records`,empty:`No matching records since this version was installed.`,failed:`Failed`,cancelled:`Cancelled`,no_data:`Could not load diagnostics. Refresh to try again.`,retention:`Retained locally: up to 100 motor records and 100 other issue groups per safe, for up to 30 days. Repeated system failures within five minutes are grouped. No PINs, keys, usernames or raw error messages.`,record_count:`{count} occurrences`,duration:`Duration`,expected:`Requested`,reported:`Reported`,cause:`Cause`,protocol_code:`Protocol code`,phases:{connect:`Connect`,send:`Command`,verify:`Verify bolt state`,authorize:`Authorize`,disconnect:`Disconnect`},operations:{lock:`Lock`,unlock:`Unlock`,refresh:`Refresh safe`,read_auto_lock:`Read auto-lock`,set_auto_lock:`Set auto-lock`,read_sound:`Read sound`,set_sound:`Set sound`,set_volume:`Set volume`,sync_clock:`Sync clock`,read_features:`Read features`,read_properties:`Read properties`,read_fingerprints:`Read fingerprints`,read_passcodes:`Read passcodes`,sync_log:`Sync activity log`,add_passcode:`Add passcode`,delete_passcode:`Delete passcode`,clear_passcodes:`Clear passcodes`,disconnect:`Disconnect`,access:`Access check`},reasons:{device_not_found:[`No connectable Bluetooth route`,`Check power, battery and the Connectivity tab.`],key_rejected:[`Bluetooth key rejected`,`Review the reauthentication request in Home Assistant.`],state_unconfirmed:[`Bolt state unconfirmed`,`Check the physical safe before trying again.`],state_mismatch:[`Reported bolt state differs from request`,`Check the physical safe and its mechanism before trying again.`],timeout:[`Bluetooth reply timed out`,`Check signal, proxy availability and free connection slots. If a motor command was sent, check the safe physically.`],link_lost:[`Bluetooth link lost`,`Check connectivity. If a motor command was sent, verify the physical bolt before trying again.`],bluetooth_error:[`Bluetooth transport failure`,`Check adapters, signal and connection slots. Verify any attempted motor action physically.`],lock_rejected:[`Safe rejected the command`,`Check the protocol code and safe firmware. Do not assume the operation succeeded.`],protocol_error:[`BLE protocol failure`,`Check the safe and capture a sanitized diagnostic report if it repeats.`],unsupported_feature:[`Feature not supported`,`This firmware may not support the requested setting.`],storage_full:[`Credential storage full`,`Review existing credential slots without sharing their values.`],credential_exists:[`Credential already exists`,`Check existing credential slots.`],credential_not_found:[`Credential not present`,`Refresh the credential list.`],cancelled:[`Operation cancelled`,`If the command was sent, inspect the physical safe before retrying.`],access_denied:[`Access denied`,`Review the safe's user assignments.`],unexpected_error:[`Unexpected integration error`,`Check the HA system log and report the issue without credentials.`]}},ft={title:`Диагностика`,intro:`Локальная история команд и сбоев интеграции. Подтверждение означает, что прошивка сообщила ожидаемое состояние, а не независимую физическую проверку.`,errors:`Зарегистрированные сбои`,confirmed:`Подтверждено прошивкой`,unavailable_safes:`Недоступные сейфы`,all_safes:`Все сейфы`,issues:`Только сбои`,all:`Все записи`,empty:`Нет подходящих записей с момента установки этой версии.`,failed:`Ошибка`,cancelled:`Отменено`,no_data:`Не удалось получить диагностику. Попробуйте обновить.`,retention:`Хранится локально: до 100 команд замка и 100 групп прочих сбоев на сейф, не более 30 дней. Повторяющиеся системные сбои за пять минут группируются. Без PIN-кодов, ключей, имён пользователей и исходного текста ошибок.`,record_count:`Повторов: {count}`,duration:`Длительность`,expected:`Запрошено`,reported:`Сообщено`,cause:`Причина`,protocol_code:`Код протокола`,phases:{connect:`Соединение`,send:`Команда`,verify:`Проверка ригеля`,authorize:`Проверка доступа`,disconnect:`Отключение`},operations:{lock:`Закрытие`,unlock:`Открытие`,refresh:`Обновление сейфа`,read_auto_lock:`Чтение автозакрытия`,set_auto_lock:`Настройка автозакрытия`,read_sound:`Чтение звука`,set_sound:`Настройка звука`,set_volume:`Настройка громкости`,sync_clock:`Синхронизация часов`,read_features:`Чтение функций`,read_properties:`Чтение свойств`,read_fingerprints:`Чтение отпечатков`,read_passcodes:`Чтение PIN-кодов`,sync_log:`Синхронизация истории`,add_passcode:`Добавление PIN-кода`,delete_passcode:`Удаление PIN-кода`,clear_passcodes:`Очистка PIN-кодов`,disconnect:`Отключение`,access:`Проверка доступа`},reasons:{device_not_found:[`Нет Bluetooth-маршрута`,`Проверьте питание, батарею и вкладку Подключения.`],key_rejected:[`Bluetooth-ключ отклонён`,`Проверьте запрос повторной авторизации в Home Assistant.`],state_unconfirmed:[`Состояние ригеля не подтверждено`,`Проверьте сейф физически, прежде чем повторять команду.`],state_mismatch:[`Состояние ригеля отличается от запрошенного`,`Проверьте физический сейф и механизм, прежде чем повторять команду.`],timeout:[`Истекло время ожидания ответа`,`Проверьте сигнал, прокси и свободные слоты. Если была отправлена команда мотору, проверьте сейф физически.`],link_lost:[`Bluetooth-соединение потеряно`,`Проверьте подключение. Если команда была отправлена, проверьте физический ригель.`],bluetooth_error:[`Ошибка Bluetooth-соединения`,`Проверьте адаптеры, сигнал и слоты. Проверьте физический результат команды.`],lock_rejected:[`Сейф отклонил команду`,`Проверьте код протокола и прошивку. Не считайте операцию успешной.`],protocol_error:[`Ошибка BLE-протокола`,`Проверьте сейф; при повторении соберите обезличенную диагностику.`],unsupported_feature:[`Функция не поддерживается`,`Возможно, прошивка не поддерживает эту настройку.`],storage_full:[`Хранилище ключей заполнено`,`Проверьте доступные слоты, не раскрывая значения кодов.`],credential_exists:[`Ключ уже существует`,`Проверьте существующие слоты.`],credential_not_found:[`Ключ не найден`,`Обновите список ключей.`],cancelled:[`Операция отменена`,`Если команда была отправлена, проверьте сейф физически.`],access_denied:[`Доступ запрещён`,`Проверьте назначение пользователей для сейфа.`],unexpected_error:[`Неожиданная ошибка интеграции`,`Проверьте системный журнал HA и сообщите об ошибке без ключей.`]}};function pt(e){return e.split(`-`)[0]===`ru`?ft:dt}var mt=class extends R{static{this.properties={hass:{attribute:!1},_safes:{state:!0},_loading:{state:!0},_error:{state:!0},_selected:{state:!0},_issues:{state:!0}}}constructor(){super(),this.generation=0,this._safes=null,this._loading=!1,this._error=!1,this._selected=``,this._issues=!0}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>void this.refresh(),15e3),this.hasUpdated&&this.hass?.user?.is_admin&&this.refresh()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.generation++,this._safes=null,this._loading=!1}willUpdate(e){if(!e.has(`hass`))return;let t=e.get(`hass`);(!this.hass?.user?.is_admin||t?.user?.id!==this.hass.user.id||!t.user.is_admin)&&(this.generation++,this._safes=null,this._loading=!1,this._error=!1,this._selected=``,this.hass?.user?.is_admin&&this.refresh())}async refresh(){if(!this.isConnected||!this.hass?.user?.is_admin||this._loading)return;let e=++this.generation;this._loading=!0,this._error=!1;try{let{safes:t}=await this.hass.callWS({type:`populife/health`});if(e!==this.generation)return;this._safes=t,t.some(e=>e.entry_id===this._selected)||(this._selected=``)}catch{e===this.generation&&(this._safes=null,this._error=!0)}finally{e===this.generation&&(this._loading=!1)}}render(){if(!this.hass?.user?.is_admin)return A;let e=this.hass.locale?.language??this.hass.language,t=B(e),n=pt(e),r=this._safes??[],i=r.filter(e=>!this._selected||e.entry_id===this._selected),a=i.flatMap(e=>e.records.map(t=>({safe:e,record:t}))).sort((e,t)=>t.record.time.localeCompare(e.record.time)),o=a.filter(({record:e})=>e.operation===`lock`||e.operation===`unlock`),s=a.filter(({record:e})=>e.outcome!==`confirmed`),c=e=>t(e===`locked`?`locked`:e===`unlocked`?`unlocked`:`unknown`),l=t=>new Date(t).toLocaleString(e),u=this._issues?s:a;function d(e){return e&&e in n.reasons?n.reasons[e]:n.reasons.unexpected_error}return O`
      <div class="layout">
        <header class="heading">
          <div>
            <h1>${n.title}</h1>
            <p class="muted">${n.intro}</p>
          </div>
          <button ?disabled=${this._loading} @click=${()=>void this.refresh()}>
            <ha-icon icon="mdi:refresh"></ha-icon>${t(`refresh`)}
          </button>
        </header>
        ${this._error?O`<p class="card" role="alert">${n.no_data}</p>`:this._safes===null?O`<p role="status">${t(`loading`)}</p>`:O`
                  <div class="filters">
                    <label
                      >${t(`title`)}
                      <select
                        aria-label=${t(`title`)}
                        .value=${this._selected}
                        @change=${e=>this._selected=e.target.value}
                      >
                        <option value="">${n.all_safes}</option>
                        ${r.map(e=>O`<option value=${e.entry_id} ?selected=${e.entry_id===this._selected}>${e.title} · ${[e.location,e.area].filter(Boolean).join(` / `)||t(`unassigned`)}</option>`)}
                      </select></label
                    >
                    <div class="toggle">
                      <button
                        aria-pressed=${String(this._issues)}
                        @click=${()=>this._issues=!0}
                      >
                        ${n.issues}
                      </button>
                      <button
                        aria-pressed=${String(!this._issues)}
                        @click=${()=>this._issues=!1}
                      >
                        ${n.all}
                      </button>
                    </div>
                  </div>
                  <div class="metrics">
                    <div class="card metric">
                      <span class="muted">${n.errors}</span
                      ><strong>${s.reduce((e,{record:t})=>e+t.count,0)}</strong>
                    </div>
                    <div class="card metric">
                      <span class="muted">${n.confirmed}</span
                      ><strong
                        >${o.filter(({record:e})=>e.outcome===`confirmed`).length} /
                        ${o.length}</strong
                      >
                    </div>
                    <div class="card metric">
                      <span class="muted">${n.unavailable_safes}</span
                      ><strong
                        >${i.filter(e=>!e.available).length} / ${i.length}</strong
                      >
                    </div>
                  </div>
                  <div class="safes">
                    ${i.map(e=>O`<section class="card safe-health">
                          <div class="line">
                            <strong
                              ><ha-icon icon="mdi:safe-square-outline"></ha-icon> ${e.title}</strong
                            ><span class="tag ${e.available?`ok`:`bad`}"
                              >${e.available?c(e.reported):t(`unavailable`)}</span
                            >
                          </div>
                          <p class="muted small">
                            ${[e.location,e.area].filter(Boolean).join(` / `)||t(`unassigned`)}
                          </p>
                          <dl>
                            <dt>${t(`battery`)}</dt>
                            <dd>${e.battery===null?`—`:`${e.battery}%`}</dd>
                            <dt>${t(`last_ble_contact`)}</dt>
                            <dd>
                              ${e.last_ble_contact?l(e.last_ble_contact):t(`not_connected_session`)}
                            </dd>
                          </dl>
                        </section>`)}
                  </div>
                  <section class="card history">
                    <h2>${this._issues?n.issues:n.all}</h2>
                    ${u.length?u.map(({safe:e,record:t})=>{let r=d(t.reason);return O`<article class="record">
                              <div class="line">
                                <div class="record-name">
                                  <strong
                                    >${n.operations[t.operation]??t.operation}</strong
                                  ><span class="muted small">${e.title} · ${l(t.time)}</span>
                                </div>
                                <span class="tag ${t.outcome===`confirmed`?`ok`:`bad`}"
                                  >${n[t.outcome]}</span
                                >
                              </div>
                              ${t.outcome===`confirmed`?A:O`<h3>${r[0]}</h3>
                                      <p class="muted small">${r[1]}</p>`}
                              <div class="details">
                                <span
                                  >${n.phases[t.phase]??t.phase}</span
                                >
                                <span>${n.duration}: ${(t.duration_ms/1e3).toFixed(2)} s</span>
                                ${t.expected?O`<span>${n.expected}: ${c(t.expected)}</span><span>${n.reported}: ${c(t.reported)}</span>`:A}
                                ${t.cause?O`<span>${n.cause}: ${d(t.cause)[0]}</span>`:A}
                                ${t.code===null?A:O`<span>${n.protocol_code}: 0x${t.code.toString(16).padStart(2,`0`)}</span>`}
                                ${t.count>1?O`<span>${n.record_count.replace(`{count}`,String(t.count))}</span>`:A}
                              </div>
                            </article>`}):O`<p class="muted" role="status">${n.empty}</p>`}
                  </section>
                  <p class="muted small">${n.retention}</p>
                `}
      </div>
    `}static{this.styles=[H,o`
      .layout {
        max-width: 1200px;
        margin: 0 auto;
        padding: 24px;
        display: grid;
        gap: 16px;
      }
      .heading,
      .line,
      .filters,
      .toggle {
        display: flex;
        gap: 12px;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
      }
      .heading h1 {
        margin: 0;
        font-size: 1.55rem;
      }
      .heading p {
        margin: 6px 0 0;
        max-width: 74ch;
      }
      .filters label {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .toggle button[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .metrics,
      .safes {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
        gap: 12px;
      }
      .metric {
        display: grid;
        gap: 8px;
      }
      .metric strong {
        font-size: 1.8rem;
        font-variant-numeric: tabular-nums;
      }
      .tag {
        padding: 4px 9px;
        border-radius: 20px;
        font-size: 0.75rem;
      }
      .ok {
        color: var(--success-color, #16794b);
        background: color-mix(in srgb, var(--success-color, #16794b) 14%, transparent);
      }
      .bad {
        color: var(--error-color, #b3261e);
        background: color-mix(in srgb, var(--error-color, #b3261e) 12%, transparent);
      }
      .safe-health p {
        margin: 6px 0;
      }
      ha-icon {
        vertical-align: middle;
      }
      dl {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px 12px;
        margin: 12px 0 0;
        font-size: 0.85rem;
      }
      dt {
        color: var(--secondary-text-color);
      }
      dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
      .history h2 {
        margin-bottom: 12px;
      }
      .record {
        padding: 16px 0;
        border-top: 1px solid var(--divider-color);
      }
      .record:last-child {
        padding-bottom: 0;
      }
      .record-name {
        display: grid;
        gap: 4px;
      }
      h3 {
        font-size: 1rem;
        margin: 10px 0 4px;
      }
      .record p {
        margin: 0 0 9px;
      }
      .details {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .details span {
        font-size: 0.78rem;
        background: color-mix(in srgb, var(--secondary-text-color) 9%, transparent);
        border-radius: 6px;
        padding: 5px 8px;
      }
      @media (max-width: 550px) {
        .layout {
          padding: 16px;
        }
        .heading {
          align-items: flex-start;
        }
        .filters select {
          max-width: 100%;
        }
      }
    `]}};customElements.get(`populife-health`)||customElements.define(`populife-health`,mt);function $(e){return e.admin_key&&e.can_operate?e.entities.sync_clock:void 0}var ht=class extends R{static{this.properties={hass:{attribute:!1},narrow:{type:Boolean},_safes:{state:!0},_selected:{state:!0},_loadError:{state:!0},_loading:{state:!0},_tab:{state:!0},clocks:{state:!0}}}get syncing(){return[...this.clocks.values()].some(e=>e===`sync_running`||e===`sync_waiting`)}async syncClocks(e){if(!this.hass?.user?.is_admin||this.syncing)return;let t=this.generation,n=e.filter($),r=new Map(this.clocks);for(let t of e)r.set(t.entry_id,$(t)?`sync_waiting`:`sync_unavailable`);this.clocks=r;let i=async()=>{for(;n.length;){let e=n.shift();if(!e||t!==this.generation||!this.hass?.user?.is_admin)return;let r=$(e);if(!r||!this.hass.states[r]||this.hass.states[r].state===`unavailable`){this.clocks=new Map(this.clocks).set(e.entry_id,`sync_unavailable`);continue}this.clocks=new Map(this.clocks).set(e.entry_id,`sync_running`);let i;try{await this.hass.callService(`button`,`press`,{entity_id:r}),i=`sync_done`}catch{i=`sync_failed`}if(t!==this.generation)return;this.clocks=new Map(this.clocks).set(e.entry_id,i)}};await Promise.all([i(),i()])}constructor(){super(),this.generation=0,this.clocks=/* @__PURE__ */ new Map,this.narrow=!1,this._safes=null,this._selected=null,this._loadError=!1,this._loading=!1,this._tab=`safes`}willUpdate(e){if(!e.has(`hass`))return;let t=e.get(`hass`);this.hass?.user?.is_admin?(t?.user?.id!==this.hass.user.id||!t.user.is_admin)&&(this.clocks=/* @__PURE__ */ new Map,this._safes=null,this._selected=null,this.loadSafes(this.hass)):(this.generation++,this.clocks=/* @__PURE__ */ new Map,this._safes=null,this._selected=null,this._tab=`safes`,this._loading=!1,this._loadError=!1)}async loadSafes(e){let t=++this.generation;this._loading=!0,this._loadError=!1;try{let{safes:n}=await e.callWS({type:`populife/safes`});if(t!==this.generation)return;this._safes=n,this._selected=n[0]?.entry_id??null}catch{t===this.generation&&(this._loadError=!0)}finally{t===this.generation&&(this._loading=!1)}}render(){if(!this.hass)return A;let e=B(this.hass.locale?.language??this.hass.language),t=this._safes??[],n=t=>{let n=this.clocks.get(t);return n?O`<small class=${n}>${e(n)}</small>`:A},r=[...this.clocks.values()].filter(e=>e===`sync_done`).length,i=t.find(e=>e.entry_id===this._selected);return O`
      <header class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title"><ha-icon icon="mdi:safe-square-outline"></ha-icon> Populife</div>
        <span class="admin"
          ><ha-icon icon="mdi:shield-account-outline"></ha-icon>${e(`management`)}</span
        >
        ${this.hass.user?.is_admin&&this._tab===`safes`&&t.length>1?O`<select
                aria-label=${e(`title`)}
                @change=${e=>this._selected=e.target.value}
              >
                ${Q(t,e(`unassigned`)).map(e=>O`<optgroup label=${e.label}>
                      ${e.safes.map(e=>O`<option value=${e.entry_id} ?selected=${e.entry_id===this._selected}>${e.title}</option>`)}
                    </optgroup>`)}
              </select>`:A}
      </header>
      ${this.hass.user?.is_admin?O`<nav aria-label=${e(`management`)}>
              <button
                aria-pressed=${String(this._tab===`safes`)}
                @click=${()=>this._tab=`safes`}
              >
                <ha-icon icon="mdi:safe-square-outline"></ha-icon>${e(`safe_management`)}
              </button>
              <button
                aria-pressed=${String(this._tab===`connectivity`)}
                @click=${()=>this._tab=`connectivity`}
              >
                <ha-icon icon="mdi:bluetooth-connect"></ha-icon>${e(`connectivity`)}
              </button>
              <button
                aria-pressed=${String(this._tab===`health`)}
                @click=${()=>this._tab=`health`}
              >
                <ha-icon icon="mdi:heart-pulse"></ha-icon
                >${pt(this.hass.locale?.language??this.hass.language).title}
              </button>
            </nav>`:A}
      ${this.hass.user?.is_admin&&this._tab===`connectivity`?O`<populife-connectivity .hass=${this.hass}></populife-connectivity>`:this.hass.user?.is_admin&&this._tab===`health`?O`<populife-health .hass=${this.hass}></populife-health>`:O`<main>
                ${this.hass.user?.is_admin&&this._tab===`safes`&&t.length>1?O`<div class="overview">
                        ${t.some($)?O`<div class="clock-actions">
                                <button
                                  class="primary sync-all"
                                  ?disabled=${this.syncing}
                                  @click=${()=>void this.syncClocks(t)}
                                >
                                  <ha-icon icon="mdi:clock-sync-outline"></ha-icon
                                  >${e(this.syncing?`sync_running`:`sync_all`)}
                                </button>
                                <span role="status" class="small muted"
                                  >${this.clocks.size===t.length?e(`sync_summary`,{done:r,total:this.clocks.size}):A}</span
                                >
                              </div>`:A}
                        ${Q(t,e(`unassigned`)).map(e=>O`<section>
                              <h2>${e.label}</h2>
                              <div class="safe-grid">
                                ${e.safes.map(e=>O`<button
                                      class="safe-choice"
                                      aria-pressed=${String(e.entry_id===this._selected)}
                                      @click=${()=>{this._selected=e.entry_id}}
                                    >
                                      <ha-icon icon="mdi:safe-square-outline"></ha-icon
                                      ><span>${e.title} ${n(e.entry_id)}</span>
                                    </button>`)}
                              </div>
                            </section>`)}
                      </div>`:A}
                ${this.hass.user?.is_admin?this._loadError?O`<div class="message" role="alert">
                          <p>${e(`load_error`)}</p>
                          <button
                            @click=${()=>{this.hass?.user?.is_admin&&this.loadSafes(this.hass)}}
                          >
                            ${e(`refresh`)}
                          </button>
                        </div>`:this._loading||this._safes===null?O`<p class="message muted" role="status">${e(`loading`)}</p>`:i===void 0?O`<p class="message muted">${e(`no_safes`)}</p>`:Fe(i.entry_id,O`<populife-safe
                                .hass=${this.hass}
                                .safe=${i}
                                .syncBusy=${this.syncing}
                                .clockStatus=${this.clocks.get(i.entry_id)}
                                @sync-clock=${()=>void this.syncClocks([i])}
                                ?narrow=${this.narrow}
                              ></populife-safe>`):O`<p class="message muted" role="alert">${e(`admin_required`)}</p>`}
              </main>`}
    `}static{this.styles=[H,o`
      :host {
        background: var(--primary-background-color);
        display: block;
        min-height: 100vh;
      }
      .toolbar {
        align-items: center;
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border-bottom: 1px solid var(--divider-color);
        color: var(--primary-text-color);
        display: flex;
        gap: 8px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        position: sticky;
        top: 0;
        z-index: 2;
      }
      .title {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 650;
        font-size: 1.2rem;
        margin-left: 8px;
      }
      .admin {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--secondary-text-color);
        font-size: 0.8rem;
      }
      @media (max-width: 480px) {
        .admin {
          display: none;
        }
      }
      .toolbar select {
        background: transparent;
        border-color: currentColor;
        color: inherit;
        max-width: 50%;
        width: auto;
      }
      nav {
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px 24px 0;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      nav button[aria-pressed="true"] {
        color: var(--primary-color);
        border-color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 10%, transparent);
      }
      .overview {
        max-width: 1200px;
        padding: 20px 24px 0;
        margin: auto;
        display: grid;
        gap: 16px;
      }
      .clock-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 16px;
      }
      .sync-all {
        min-height: 44px;
        justify-content: center;
      }
      @media (max-width: 480px) {
        .sync-all {
          width: 100%;
        }
      }
      .safe-choice span {
        overflow-wrap: anywhere;
      }
      .safe-choice small {
        display: block;
        margin-top: 3px;
        color: var(--secondary-text-color);
      }
      .safe-choice .sync_done {
        color: var(--success-color, #43a047);
      }
      .safe-choice .sync_failed {
        color: var(--error-color);
      }
      .overview h2 {
        font-size: 0.88rem;
        color: var(--secondary-text-color);
        margin: 0 0 8px;
      }
      .safe-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
        gap: 8px;
      }
      .safe-choice {
        justify-content: flex-start;
        background: var(--card-background-color);
        min-height: 48px;
        text-align: left;
      }
      .safe-choice[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .message {
        padding: 32px;
        text-align: center;
      }
    `]}};customElements.get(`populife-panel`)||customElements.define(`populife-panel`,ht);export{ht as PopulifePanel};