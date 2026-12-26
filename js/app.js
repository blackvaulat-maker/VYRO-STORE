const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let P=[],cart=load("cart"),wish=load("wish"),img=0;
const get=id=>P.find(p=>p.id==id),lines=()=>cart.map(c=>({...c,p:get(c.id)}));
const used=(id,skip)=>cart.reduce((s,c,i)=>s+(c.id==id&&i!==skip?c.qty:0),0),count=()=>$("#count").textContent=cart.reduce((s,c)=>s+c.qty,0);
const toast=m=>{const t=$("#toast");t.textContent=m;t.className="on";setTimeout(()=>t.className="",2500)};
const price=p=>p.discount>0?`<p><b>₹${Core.price(p)}</b> <s>₹${p.originalPrice}</s> <span class="off">${p.discount}% off</span></p>`:`<p><b>₹${Core.price(p)}</b></p>`;
const heart=id=>`<button data-a="wish" data-id="${id}">${wish.includes(id)?"♥ Saved":"♡ Save"}</button>`;
const card=p=>`<article><a href="#/product/${p.id}"><img loading="lazy" width="400" height="500" src="${p.images[0]}" alt="${p.name}, front illustration"><h3>${p.name}</h3></a>${price(p)}${heart(p.id)}</article>`;
const grid=(a,empty="No products match. Change a filter or search.")=>a.length?`<div class="grid">${a.map(card).join("")}</div>`:`<p>${empty} <a href="#/shop">Shop all</a></p>`;
const titles={shop:"Shop All",men:"Men's Collection",women:"Women's Collection",unisex:"Unisex Collection",new:"New Arrivals",best:"Best Sellers",sale:"Sale"};
function listing(r,q){
 const base=P.filter(p=>r=="shop"||r=="sale"||p.gender.toLowerCase()==r||p.tags.includes(r));
 const uniq=f=>[...new Set(base.flatMap(f))];
 const sel=(k,label,o)=>`<label>${label}<select name="${k}"><option value="">All</option>${o.map(v=>`<option${q.get(k)==v?" selected":""}>${v}</option>`).join("")}</select></label>`;
 const has=(k,f)=>!q.get(k)||f(q.get(k)),s=(q.get("q")||"").toLowerCase();
 const a=base.filter(p=>(p.name+" "+p.category+" "+p.id+" "+p.tags).toLowerCase().includes(s)&&has("gender",v=>p.gender==v)&&has("cat",v=>p.category==v)&&has("size",v=>p.sizes.includes(v))&&has("colour",v=>p.colours.includes(v))&&has("max",v=>Core.price(p)<=v)&&has("off",v=>p.discount>=v));
 const o=q.get("sort");if(o)a.sort((x,y)=>o=="Newest"?y.added-x.added:(Core.price(x)-Core.price(y))*(o=="Price: low to high"?1:-1));
 return`<h1>${titles[r]}</h1><form id="filters"><label>Search<input name="q" type="search" value="${esc(q.get("q")||"")}"></label>${sel("gender","Gender",uniq(p=>p.gender))}${sel("cat","Category",uniq(p=>p.category))}${sel("size","Size",uniq(p=>p.sizes))}${sel("colour","Colour",uniq(p=>p.colours))}${sel("max","Price up to (₹)",[700,899,1100,1199])}${sel("off","Discount from (%)",[30,40,50,60,70])}${sel("sort","Sort by",["Price: low to high","Price: high to low","Newest"])}<button>Apply</button></form>${grid(a,r=="best"&&!base.length?"No best sellers have been marked yet.":undefined)}`}
function product(id){const p=get(id);if(!p)return"<h1>Product not found</h1><a href='#/shop'>Shop all</a>";
 const pick=(k,a)=>`<fieldset><legend>${k}</legend>${a.map(v=>`<label class="chip"><input type="radio" name="${k}" value="${v}"><span>${v}</span></label>`).join("")}</fieldset>`;
 return`<div class="pd"><div><div id="stage" data-id="${id}"><img id="main" src="${p.images[0]}" alt="${p.name}" data-a="zoom" width="400" height="500"></div><p>Tap to zoom, swipe to change view.</p><div class="thumbs">${p.images.map((s,i)=>`<button data-a="view" data-i="${i}"><img src="${s}" alt="View ${i+1}" width="64" height="80"></button>`).join("")}</div></div><div><h1>${p.name}</h1>${price(p)}<p>${p.id}. ${p.inStock?"Availability confirmed.":"Availability not confirmed yet."}</p><p>${p.description}</p><form id="buy" data-id="${id}">${pick("Size",p.sizes)}${pick("Colour",p.colours)}<label>Quantity<input name="qty" type="number" min="1" max="${CONFIG.maxQty}" value="1"></label><button type="submit" value="add" ${p.inStock?"":"disabled"}>Add to Cart</button> <button type="submit" value="now" ${p.inStock?"":"disabled"}>Buy Now</button> <button type="submit" value="wa">Order on WhatsApp</button></form>${heart(id)}</div></div>`}
const orderDirect=()=>{try{return JSON.parse(sessionStorage.getItem("vyro_direct_order")||"null")}catch{return null}};
const orderLines=()=>{const d=orderDirect();return d?[d]:lines()};
const summary=()=>{const t=Core.totals(lines());return`<p>Subtotal ₹${t.sub}<br>Delivery ₹${t.del}<br><b>Total ₹${t.total}</b></p>`};
const orderSummary=a=>{const t=Core.totals(a);return`<p>Subtotal ₹${t.sub}<br>Delivery ₹${t.del}<br><b>Total ₹${t.total}</b></p>`};
function cartView(){if(!cart.length)return"<h1>Your cart is empty</h1><a class='btn' href='#/shop'>Continue shopping</a>";
 const opt=(i,k,a,v)=>`<select data-i="${i}" data-k="${k}" aria-label="${k}">${a.map(o=>`<option${o==v?" selected":""}>${o}</option>`).join("")}</select>`;
 return`<h1>Cart</h1>${lines().map((l,i)=>`<div class="row"><img src="${l.p.images[0]}" alt="${l.p.name}" width="72" height="90"><div><a href="#/product/${l.id}">${l.p.name}</a><p>₹${Core.price(l.p)} each</p>${opt(i,"size",l.p.sizes,l.size)} ${opt(i,"colour",l.p.colours,l.colour)}<p><button data-a="qty" data-i="${i}" data-d="-1" aria-label="Decrease">−</button> ${l.qty} <button data-a="qty" data-i="${i}" data-d="1" aria-label="Increase">+</button> <button data-a="del" data-i="${i}">Remove</button></p></div></div>`).join("")}${summary()}<a class="btn" href="#/checkout">Checkout</a> <a href="#/shop">Continue shopping</a> <button data-a="clear">Clear cart</button>`}
const checkout=()=>{const a=orderLines();if(!a.length)return cartView();return`<h1>Delivery Details</h1>${orderSummary(a)}<p>${CONFIG.announcement}</p><form id="order" novalidate>${[["name","Full Name"],["phone","Mobile Number (10 digits)"],["address","House / Street / Full Address"],["landmark","Nearby Landmark (optional)"],["city","City"],["state","State"],["pin","PIN Code"]].map(([k,l])=>`<label>${l}<input name="${k}" ${k=="phone"?'type="tel" inputmode="numeric" maxlength="10"':k=="pin"?'inputmode="numeric" maxlength="6"':""}></label>`).join("")}<input type="hidden" name="location" id="delivery-location"><button type="button" data-a="location">📍 Share Delivery Location (Optional)</button><p id="location-status" aria-live="polite">GPS optional. Full address is still required.</p><p id="err" role="alert"></p><button>Continue to WhatsApp</button><p>Order is a request until you press Send and VYRO confirms it.</p></form>`};
const hello=()=>Core.wa("Hello VYRO Team! I have a question.");
const info={about:["About Us","VYRO is an online clothing store in India."],
contact:["Contact Us","WhatsApp: +"+CONFIG.whatsapp],
faq:["FAQ","<b>How do I order?</b> Add items, check out, then send the WhatsApp message.<br><b>How do I pay?</b> "+CONFIG.announcement],
shipping:["Shipping Information",`Delivery charge: ₹${CONFIG.delivery} per order. Confirm delivery area and time on WhatsApp.`],
returns:["Return and Exchange Policy",CONFIG.returns],
privacy:["Privacy Policy","Your cart and wishlist stay in this browser. Checkout details go into a WhatsApp message that you choose whether to send; this site does not store them. WhatsApp and the website host apply their own privacy policies. Fonts load from Google."],
terms:["Terms and Conditions","A WhatsApp message is an order request. An order is confirmed only when VYRO confirms price, availability, delivery and payment."]};
function home(){
 const picks=[...P].sort((a,b)=>b.added-a.added);
 const heroItems=P.filter(p=>p.category!=="Accessories"&&p.images&&p.images.length).slice(0,4);
 const slides=heroItems.map((p,i)=>`<a class="hero-slide" href="#/product/${p.id}" style="--slide:${i}"><img src="${p.images[0]}" alt="${esc(p.name)}" width="400" height="500"><span>${esc(p.name)} ↗</span></a>`).join("");
 const sec=(t,a)=>a.length?`<section class="home-section"><h2>${t}</h2>${grid(a)}</section>`:"";
 return`<section class="hero"><div><span class="hero-kicker">VYRO STREETWEAR</span><h1>${CONFIG.heroTitle}</h1><p>Style that speaks without saying a word.</p><a class="btn" href="#/shop">Explore Collection ↗</a></div><div class="hero-slider">${slides||`<img src="${CONFIG.heroImage}" alt="VYRO collection">`}</div></section><div class="banners"><a href="#/men">MEN'S COLLECTION <span>↗</span></a><a href="#/unisex">UNISEX COLLECTION <span>↗</span></a></div>${sec("Featured collection",picks.slice(0,8))}<a class="promo" href="#/shop"><span>THE VYRO COLLECTION</span><strong>Find your identity. ↗</strong><small>Explore all 164 styles</small></a>${sec("More styles",picks.slice(8,16))}<a class="btn home-all" href="#/shop">VIEW ALL PRODUCTS ↗</a><section class="brand-note"><span>OUR PHILOSOPHY</span><h2>Wear your identity.</h2><p>Everyday clothing and streetwear for men, women and everyone.</p></section><section class="help-section"><h2>Need help?</h2><p>Questions about products or availability?</p><a class="btn" target="_blank" rel="noopener" href="${hello()}">Chat with VYRO on WhatsApp</a></section>`
}
function render(){const[path,qs]=location.hash.slice(2).split("?"),[r,id]=path.split("/"),q=new URLSearchParams(qs);
 $("#app").innerHTML=!r?home():titles[r]?listing(r,q):r=="product"?product(id):r=="cart"?cartView():r=="checkout"?checkout():r=="wishlist"?`<h1>Wishlist</h1>${grid(P.filter(p=>wish.includes(p.id)),"Nothing saved yet.")}`:info[r]?`<h1>${info[r][0]}</h1><p>${info[r][1]}</p><a class="btn" target="_blank" rel="noopener" href="${hello()}">Chat on WhatsApp</a>`:"<h1>Page not found</h1><a href='#/'>Home</a>";
 count();const p=get(id),t=(p?.name||titles[r]||info[r]?.[0]||r||"Home")+" | VYRO";document.title=t;$('meta[name=description]').content=t+". "+CONFIG.tagline;$('meta[property="og:title"]').content=t;$('link[rel=canonical]').href=location.href.split("#")[0];
 $("#ld").textContent=p?JSON.stringify({"@context":"https://schema.org","@type":"Product",name:p.name,sku:id,offers:{"@type":"Offer",price:Core.price(p),priceCurrency:"INR"}}):"{}"}
const show=i=>{const a=get($("#stage").dataset.id).images;img=(i+a.length)%a.length;$("#main").src=a[img];$("#main").className=""};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const{a,i,id,d}=b.dataset;
 if(a=="location"){const status=$("#location-status"),field=$("#delivery-location");if(!navigator.geolocation){status.textContent="GPS unavailable. Enter your address manually.";return}status.textContent="Requesting location permission…";b.disabled=true;navigator.geolocation.getCurrentPosition(pos=>{field.value=pos.coords.latitude.toFixed(6)+","+pos.coords.longitude.toFixed(6);status.textContent="Location added.";b.disabled=false},()=>{status.textContent="Location not shared. Enter your address manually.";b.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:0});return}
 if(a=="menu")return $("nav").classList.toggle("open");
 if(a=="zoom")return b.classList.toggle("zoom");
 if(a=="view")return show(+i);
 if(a=="wish")wish=wish.includes(id)?wish.filter(x=>x!=id):[...wish,id];
 if(a=="del")cart.splice(i,1);
 if(a=="clear")cart=[];
 if(a=="qty"){const c=cart[i],n=c.qty+ +d;if(n>0&&used(c.id,+i)+n<=Core.limit(get(c.id)))c.qty=n;else toast("Quantity limit reached. Use Remove to delete.")}
 save("cart",cart);save("wish",wish);render()});
document.addEventListener("change",e=>{const{i,k}=e.target.dataset;if(k){cart[i][k]=e.target.value;save("cart",cart)}});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 if(f.id=="search")location.hash="#/shop?q="+encodeURIComponent(d.q);
 if(f.id=="filters")location.hash=location.hash.split("?")[0]+"?"+new URLSearchParams(d);
 if(f.id=="buy"){const p=get(f.dataset.id),qty=+d.qty;if(!d.Size||!d.Colour)return toast("Select a size and colour.");
  if(!Number.isInteger(qty)||qty<1||qty>CONFIG.maxQty)return toast("Choose a quantity from 1 to "+CONFIG.maxQty+".");
  const l={id:p.id,size:d.Size,colour:d.Colour,qty},v=(e.submitter&&e.submitter.value)||"add";
  if(v=="wa"){sessionStorage.setItem("vyro_direct_order",JSON.stringify({...l,p}));location.hash="#/checkout";return}
  if(!p.inStock||used(p.id)+qty>Core.limit(p))return toast("Stock not confirmed. Please use WhatsApp Order.");
  const old=cart.find(c=>c.id==l.id&&c.size==l.size&&c.colour==l.colour);old?old.qty+=qty:cart.push(l);save("cart",cart);
  if(v=="now")location.hash="#/checkout";else{toast("Added to cart");count()}}
 if(f.id=="order"){const a=orderLines(),bad=Core.check(d);if(bad.length||!a.length){$("#err").textContent="Please correct: "+bad.join(", ");return}window.open(Core.wa(Core.message(a,d)),"_blank");sessionStorage.removeItem("vyro_direct_order")}});
let x0;document.addEventListener("touchstart",e=>x0=e.touches[0].clientX);
document.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-x0;if(e.target.closest("#stage")&&Math.abs(dx)>50)show(img+(dx<0?1:-1))});
addEventListener("hashchange",()=>{img=0;$("nav").classList.remove("open");render();scrollTo(0,0)});
$(".bar").textContent=CONFIG.announcement;
$("#app").textContent="Loading products…";
fetch("data/products.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{P=a.filter(p=>Core.valid(p));cart=cart.filter(c=>get(c.id)&&Core.limit(get(c.id))>0);$("#wa").href=hello();render()}).catch(()=>$("#app").textContent="Products could not load. Run a local server, then reload.");
