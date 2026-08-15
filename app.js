const state = {
  sector: "banking",
  data: {
    price: 99.82,
    bvps: 78,
    roe: 20,
    payout: 45,
    eps: 15.6,
    growth: 11,
    exitPB: {bear:1.0, base:2.0, bull:3.0},
    roeScenario: {bear:15, base:20, bull:25}
  }
};

const $ = (id) => document.getElementById(id);
const fmt = (n,d=1) => Number.isFinite(n) ? n.toFixed(d) : "—";
const pct = (n,d=1) => Number.isFinite(n) ? `${n.toFixed(d)}%` : "—";
const money = (n,d=1) => Number.isFinite(n) ? `Rs ${n.toFixed(d)}` : "—";
const cagr = (initial, final, years) => initial>0 && final>0 ? (Math.pow(final/initial,1/years)-1)*100 : NaN;

const configs = {
  banking: {
    title:"Banking",
    fields:[
      ["price","Current price",99.82],
      ["bvps","Book value / share",78],
      ["roe","Normalized ROE (%)",20],
      ["payout","Dividend payout (%)",45],
      ["eps","Normalized EPS",15.6],
      ["exitBear","Bear exit P/B",1.0],
      ["exitBase","Base exit P/B",2.0],
      ["exitBull","Bull exit P/B",3.0],
      ["roeBear","Bear ROE (%)",15],
      ["roeBase","Base ROE (%)",20],
      ["roeBull","Bull ROE (%)",25]
    ],
    notes:[
      "Primary framework: P/B + sustainable ROE + book-value compounding + dividends.",
      "Sustainable book growth is approximated as ROE × retention ratio.",
      "Scenario exit P/B is explicit so the user can stress-test re-rating instead of assuming today's multiple forever."
    ]
  },
  oilgas: {
    title:"Oil & Gas",
    fields:[
      ["price","Current price",0],
      ["eps","Normalized EPS",0],
      ["growth","Normalized earnings growth (%)",7],
      ["yield","Dividend yield (%)",8],
      ["exitPEBear","Bear exit P/E",5],
      ["exitPEBase","Base exit P/E",7],
      ["exitPEBull","Bull exit P/E",9],
      ["growthBear","Bear growth (%)",3],
      ["growthBase","Base growth (%)",7],
      ["growthBull","Bull growth (%)",11]
    ],
    notes:[
      "Prototype framework: normalized earnings + dividend yield + explicit exit P/E.",
      "A production version should add reserves, production, realized prices, receivables/circular debt and DCF/NAV."
    ]
  },
  fertilizer: {
    title:"Fertilizer",
    fields:[
      ["price","Current price",0],
      ["eps","Normalized EPS",0],
      ["growth","Normalized earnings growth (%)",5],
      ["yield","Dividend yield (%)",10],
      ["exitPEBear","Bear exit P/E",7],
      ["exitPEBase","Base exit P/E",9],
      ["exitPEBull","Bull exit P/E",11],
      ["growthBear","Bear growth (%)",2],
      ["growthBase","Base growth (%)",5],
      ["growthBull","Bull growth (%)",8]
    ],
    notes:[
      "Prototype framework: normalized EPS + dividend yield + exit P/E.",
      "Production version should separately model urea prices, gas costs, utilization and temporary super-normal margins."
    ]
  },
  technology: {
    title:"Technology",
    fields:[
      ["price","Current price",0],
      ["eps","Normalized EPS",0],
      ["growth","Normalized EPS growth (%)",12],
      ["yield","Dividend yield (%)",2],
      ["exitPEBear","Bear exit P/E",8],
      ["exitPEBase","Base exit P/E",12],
      ["exitPEBull","Bull exit P/E",16],
      ["growthBear","Bear growth (%)",7],
      ["growthBase","Base growth (%)",12],
      ["growthBull","Bull growth (%)",18]
    ],
    notes:[
      "Prototype framework: P/E + growth + dividend yield.",
      "Production version should add EV/EBITDA, FCF, margins, export revenue and FX exposure."
    ]
  },
  cement: {
    title:"Cement",
    fields:[
      ["price","Current price",0],
      ["eps","Normalized EPS",0],
      ["growth","Normalized EPS growth (%)",5],
      ["yield","Dividend yield (%)",2],
      ["exitPEBear","Bear exit P/E",6],
      ["exitPEBase","Base exit P/E",8],
      ["exitPEBull","Bull exit P/E",10],
      ["growthBear","Bear growth (%)",0],
      ["growthBase","Base growth (%)",5],
      ["growthBull","Bull growth (%)",9]
    ],
    notes:[
      "Prototype framework: normalized earnings + exit P/E + dividends.",
      "Production version should use cycle-normalized margins, dispatch growth, coal/energy and debt/interest assumptions."
    ]
  },
  auto: {
    title:"Auto / Auto Parts",
    fields:[
      ["price","Current price",0],
      ["eps","Normalized EPS",0],
      ["growth","Normalized EPS growth (%)",5],
      ["yield","Dividend yield (%)",4],
      ["exitPEBear","Bear exit P/E",6],
      ["exitPEBase","Base exit P/E",8],
      ["exitPEBull","Bull exit P/E",10],
      ["growthBear","Bear growth (%)",0],
      ["growthBase","Base growth (%)",5],
      ["growthBull","Bull growth (%)",9]
    ],
    notes:[
      "Prototype framework: normalized earnings + cycle-aware growth + dividend yield.",
      "Production version should add vehicle volumes, market share, ASP, localization and FX/import exposure."
    ]
  }
};

function renderInputs(){
  const cfg = configs[state.sector];
  $("inputs").innerHTML = `<div class="field-grid">${
    cfg.fields.map(([key,label,val]) =>
      `<label>${label}<input type="number" step="0.01" id="f_${key}" value="${state.data[key] ?? val}"></label>`
    ).join("")
  }</div>`;
  cfg.fields.forEach(([key]) => {
    const el = $("f_"+key);
    el.addEventListener("input", ()=>{ state.data[key]=Number(el.value); calculate(); });
  });
  calculate();
}

function readFields(){
  const cfg = configs[state.sector];
  cfg.fields.forEach(([key]) => {
    state.data[key] = Number($("f_"+key).value);
  });
}

function calculate(){
  readFields();
  if(state.sector==="banking") calculateBanking(); else calculateGeneric();
}

function calculateBanking(){
  const d=state.data, price=d.price, bv=d.bvps, roe=d.roe/100, payout=d.payout/100;
  const pb=price/bv;
  const eps = d.eps || (roe*bv);
  const div=eps*payout;
  $("snapshot").innerHTML = [
    ["Price",money(price)],["BVPS",money(bv)],["P/B",fmt(pb,2)+"x"],["ROE",pct(roe*100)],
    ["EPS",money(eps)],["DPS",money(div)],["Dividend yield",pct(div/price*100)],["Retention",pct((1-payout)*100)]
  ].map(([k,v])=>`<div class="metric"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");

  const scenarios=[
    ["Bear",d.roeBear/100,d.exitBear,"bear"],
    ["Base",d.roeBase/100,d.exitBase,"base"],
    ["Bull",d.roeBull/100,d.exitBull,"bull"]
  ];

  $("scenarios").innerHTML=scenarios.map(([name,sroe,exitPB,cls])=>{
    const growth=sroe*(1-payout);
    const bv1=bv*(1+growth), bv5=bv*Math.pow(1+growth,5), bv10=bv*Math.pow(1+growth,10);
    const p1=bv1*exitPB, p5=bv5*exitPB, p10=bv10*exitPB;
    const annualDps1=bv1*sroe*payout;
    const annualDps5=bv5*sroe*payout;
    const annualDps10=bv10*sroe*payout;
    const div1=div+annualDps1;
    const div5=5*(div+annualDps5)/2;
    const div10=10*(div+annualDps10)/2;
    const r1=(p1+div1-price)/price*100;
    const r5=cagr(price,p5+div5,5);
    const r10=cagr(price,p10+div10,10);
    return `<tr>
      <td class="scen ${cls}">${name}</td>
      <td>ROE ${pct(sroe*100)} · P/B ${fmt(exitPB,2)}x · BV growth ${pct(growth*100)}</td>
      <td>${pct(r1)}</td><td>${pct(r5)}</td><td>${pct(r10)}</td>
      <td>${money(p10+div10)}</td>
    </tr>`;
  }).join("");

  const base = projectBank(20/100,2.0,payout,bv,price,10);
  let verdict="WAIT";
  if(Number.isFinite(base.cagr10)){
    if(base.cagr10>=18) verdict="ACCUMULATE";
    else if(base.cagr10>=12) verdict="WATCH / ACCUMULATE ON WEAKNESS";
    else verdict="WAIT";
  }
  $("verdict").innerHTML=`<div class="verdict-box">
    <div class="verdict-main"><div class="verdict-title">${verdict}</div>
      <div class="verdict-sub">Prototype decision based on the base-case 10-year model. This is a calculation, not a guarantee.</div>
      <ul>
        <li>Current P/B: <strong>${fmt(pb,2)}x</strong></li>
        <li>Base-case 10Y CAGR: <strong>${pct(base.cagr10)}</strong></li>
        <li>Base-case 10Y total value per Rs 100 invested: <strong>${money(base.total10)}</strong></li>
        <li>Target entry for 15% 10Y CAGR: <strong>${money(maxEntryBank(bv,20/100,2.0,payout,15,10))}</strong></li>
      </ul>
    </div>
    <div class="verdict-main"><div class="verdict-title">Bank model</div>
      <div class="verdict-sub">P/B × ROE is the central valuation relationship.</div>
      <ul><li>Book growth = ROE × retention</li><li>Future price = future BVPS × exit P/B</li><li>Return includes modeled cash dividends</li></ul>
    </div>
  </div>`;
  $("modelNotes").innerHTML = configs.banking.notes.map(x=>`<li>${x}</li>`).join("");
}

function projectBank(roe,exitPB,payout,bv,price,years){
  const g=roe*(1-payout);
  const b= bv*Math.pow(1+g,years);
  const p=b*exitPB;
  const dps= b*roe*payout;
  const total=p+dps*years/2;
  return {cagr10:cagr(price,total,years),total10:total};
}
function maxEntryBank(bv,roe,exitPB,payout,target,years){
  const g=roe*(1-payout);
  const futureBV=bv*Math.pow(1+g,years);
  const futureP=futureBV*exitPB;
  const finalDPS=futureBV*roe*payout;
  const cumulativeDiv=years*finalDPS/2;
  const total=futureP+cumulativeDiv;
  return total/Math.pow(1+target/100,years);
}

function calculateGeneric(){
  const d=state.data, price=d.price, eps=d.eps, yieldPct=d.yield/100;
  const pe=price>0&&eps>0?price/eps:NaN;
  $("snapshot").innerHTML = [
    ["Price",money(price)],["EPS",money(eps)],["P/E",Number.isFinite(pe)?fmt(pe,2)+"x":"—"],
    ["Dividend yield",pct(yieldPct*100)],["Growth",pct(d.growth)],
    ["5Y EPS",money(eps*Math.pow(1+d.growth/100,5))],
    ["10Y EPS",money(eps*Math.pow(1+d.growth/100,10))],["Framework",configs[state.sector].title]
  ].map(([k,v])=>`<div class="metric"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");

  const sc=[
    ["Bear",d.growthBear/100,d.exitPEBear,"bear"],
    ["Base",d.growthBase/100,d.exitPEBase,"base"],
    ["Bull",d.growthBull/100,d.exitPEBull,"bull"]
  ];
  $("scenarios").innerHTML=sc.map(([name,g,exitPE,cls])=>{
    const e1=eps*(1+g),e5=eps*Math.pow(1+g,5),e10=eps*Math.pow(1+g,10);
    const p1=e1*exitPE,p5=e5*exitPE,p10=e10*exitPE;
    const div1=p1*yieldPct,div5=p5*yieldPct*2.5,div10=p10*yieldPct*5;
    const r1=(p1+div1-price)/price*100;
    const r5=cagr(price,p5+div5,5),r10=cagr(price,p10+div10,10);
    return `<tr><td class="scen ${cls}">${name}</td><td>Growth ${pct(g*100)} · Exit P/E ${fmt(exitPE,1)}x</td><td>${pct(r1)}</td><td>${pct(r5)}</td><td>${pct(r10)}</td><td>${money(p10+div10)}</td></tr>`;
  }).join("");
  const baseR=(()=>{const g=d.growthBase/100;const p=eps*Math.pow(1+g,10)*d.exitPEBase;const total=p+p*yieldPct*5;return cagr(price,total,10)})();
  let verdict="WAIT";
  if(price<=0||eps<=0) verdict="INPUT PRICE & EPS";
  else if(baseR>=18) verdict="ACCUMULATE";
  else if(baseR>=12) verdict="WATCH / ACCUMULATE ON WEAKNESS";
  $("verdict").innerHTML=`<div class="verdict-box"><div class="verdict-main"><div class="verdict-title">${verdict}</div><div class="verdict-sub">Generic prototype model for ${configs[state.sector].title}.</div><ul><li>Base-case 10Y CAGR: <strong>${pct(baseR)}</strong></li><li>This is intentionally conservative until we connect sector-specific operating drivers.</li></ul></div><div class="verdict-main"><div class="verdict-title">Next upgrade</div><div class="verdict-sub">Add sector operating data and cash-flow / DCF modules.</div></div></div>`;
  $("modelNotes").innerHTML = configs[state.sector].notes.map(x=>`<li>${x}</li>`).join("");
}

$("sector").addEventListener("change", e=>{state.sector=e.target.value;renderInputs();});
$("ticker").addEventListener("input",()=>{});
$("resetBtn").addEventListener("click",()=>{state.sector="banking";$("sector").value="banking";$("ticker").value="FABL";renderInputs();});
$("stamp").textContent = "Prototype calculation engine";
renderInputs();
