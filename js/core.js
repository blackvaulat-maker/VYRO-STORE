var Core={
 price:p=>Number.isFinite(Number(p.salePrice))?Number(p.salePrice):p.originalPrice*(100-p.discount)/100,
 valid(p){const f=this.price(p);return Number.isInteger(f)&&f>0&&f<=CONFIG.maxPrice&&(p.discount===0||(p.discount>=30&&p.discount<=70))},
 limit:p=>!p.inStock?0:p.stock==null?CONFIG.maxQty:p.stock,
 totals(l){const sub=l.reduce((s,x)=>s+this.price(x.p)*x.qty,0),del=l.length?CONFIG.delivery:0;return{sub,del,total:sub+del}},
 message(l,c){const t=this.totals(l);return["Hello VYRO Team!","I want to place an order.",
  ...(c?["","Customer Details:",`Name: ${c.name}`,`Phone: ${c.phone}`,`Address: ${c.address}, ${c.city}, ${c.state} - ${c.pin}`,`Landmark: ${c.landmark||"Not provided"}`,...(c.location?[`Map Location: https://www.google.com/maps?q=${c.location}`]:[])]:[]),"","Order Details:",
  ...l.map(x=>`Product: ${x.p.name}\nProduct ID: ${x.p.id}\nSize: ${x.size}\nColour: ${x.colour}\nQuantity: ${x.qty}\nUnit Price: ₹${this.price(x.p)}\nDiscount: ${x.p.discount}%\n`),
  `Subtotal: ₹${t.sub}`,`Delivery: ₹${t.del}`,`Total: ₹${t.total}`,"","Please confirm my order and payment details."].join("\n")},
 wa:t=>`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`,
 check:c=>[["name",/\S{2}/],["phone",/^[6-9]\d{9}$/],["address",/.{8}/],["city",/\S{2}/],["state",/\S{2}/],["pin",/^[1-9]\d{5}$/]].filter(([k,r])=>!r.test((c[k]||"").trim())).map(x=>x[0])
};
