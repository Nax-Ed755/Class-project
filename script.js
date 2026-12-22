const $ = (id) => document.getElementById(id);
const ngn = (n) => "₦" + Math.round(n).toLocaleString("en-NG");

let cart = JSON.parse(localStorage.getItem("qs_cart")) || [];
let presets = JSON.parse(localStorage.getItem("qs_presets")) || [];
let ledger = JSON.parse(localStorage.getItem("qs_ledger")) || [];
let status = "DUE";
let logoBase64 = "";

const themeBtn = $("toggleTheme");
if (localStorage.getItem("qs_theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "☀️";
}

themeBtn.onclick = () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  themeBtn.textContent = dark ? "☀️" : "🌙";
  localStorage.setItem("qs_theme", dark ? "dark" : "light");
};

document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".pane").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    $(tab.dataset.target).classList.add("active");
  };
});

function toast(msg, el = "toast") {
  $(el).textContent = msg;
  setTimeout(() => ($(el).textContent = ""), 3200);
}

function getDraftItem() {
  const cost = parseFloat($("unitCost").value) || 0;
  const pack = parseFloat($("packCost").value) || 0;
  const margin = parseFloat($("marginPct").value) || 0;
  const qty = Math.max(1, parseInt($("itemQty").value) || 1);

  const base = cost + pack;
  const profit = base * (margin / 100);
  const sell = base + profit;

  $("unitPreview").textContent = ngn(sell * qty);
  $("profitPreview").textContent = ngn(profit * qty);
  return { cost, pack, margin, qty, sell, profit };
}

["unitCost", "packCost", "marginPct", "itemQty"].forEach((id) => {
  $(id).oninput = getDraftItem;
});

$("addCartBtn").onclick = () => {
  const name = $("itemName").value.trim() || "Item #" + (cart.length + 1);
  const d = getDraftItem();
  if (d.sell <= 0) return toast("Enter a unit cost first");

  cart.push({
    name: name,
    qty: d.qty,
    cost: d.cost,
    pack: d.pack,
    margin: d.margin,
    sell: d.sell,
    total: d.sell * d.qty,
    profit: d.profit * d.qty
  });

  $("itemName").value = "";
  $("itemQty").value = "1";
  $("unitCost").value = "";
  $("packCost").value = "";
  getDraftItem();
  syncCart();
};

function syncCart() {
  localStorage.setItem("qs_cart", JSON.stringify(cart));
  $("cartCount").textContent = cart.length;
  const list = $("cartList");

  if (!cart.length) {
    list.innerHTML = "<li class='muted'>No items added yet.</li>";
  } else {
    list.innerHTML = cart
      .map((item, i) =>
        '<li class="item-row">' +
          '<div>' +
            '<strong>' + item.qty + '× ' + item.name + '</strong>' +
            '<span>' + ngn(item.total) + ' • Profit: ' + ngn(item.profit) + '</span>' +
          '</div>' +
          '<div class="item-btns">' +
            '<button onclick="delCart(' + i + ')">×</button>' +
          '</div>' +
        '</li>'
      )
      .join("");
  }
  calcTotals();
}

window.delCart = (i) => {
  cart.splice(i, 1);
  syncCart();
};

$("clearCartBtn").onclick = () => {
  cart = [];
  syncCart();
};
function calcTotals() {
  const delivery = parseFloat($("deliveryFee").value) || 0;
  const addLevy = $("levyChk").checked;
  const depPaid = parseFloat($("depPaid").value) || 0;

  let items = cart;
  if (!cart.length) {
    const d = getDraftItem();
    if (d.sell > 0) {
      items = [{
        name: $("itemName").value.trim() || "Order Item",
        qty: d.qty,
        sell: d.sell,
        total: d.sell * d.qty,
        profit: d.profit * d.qty
      }];
    }
  }

  const sub = items.reduce((s, x) => s + x.total, 0);
  const profit = items.reduce((s, x) => s + x.profit, 0);
  const preLevy = sub + delivery;
  const levy = addLevy && preLevy >= 10000 ? 50 : 0;
  const grand = preLevy + levy;
  const bal = Math.max(0, grand - depPaid);

  $("subTotal").textContent = ngn(sub);
  $("netProfit").textContent = ngn(profit);
  $("grandTotal").textContent = ngn(grand);
  $("balDue").textContent = ngn(bal);

  return { items, sub, profit, delivery, levy, grand, depPaid, bal };
}

["deliveryFee", "levyChk", "depPaid"].forEach((id) => {
  $(id).oninput = calcTotals;
});

document.querySelectorAll(".pill").forEach((p) => {
  p.onclick = () => {
    document.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
    p.classList.add("active");
    status = p.dataset.st;
    $("depBox").style.display = status === "PART" ? "block" : "none";
  };
});

$("copyQuoteBtn").onclick = () => {
  const t = calcTotals();
  if (!t.items.length) return toast("Add an item first");

  const store = JSON.parse(localStorage.getItem("qs_store")) || {};
  const cname = $("custName").value.trim();
  const cphone = $("custPhone").value.trim();

  let msg = (store.bizName ? "*" + store.bizName.toUpperCase() + "*" : "*ORDER SLIP*") + " 🧾\n";
  if (cname) msg += "Issued To: " + cname + (cphone ? " (" + cphone + ")" : "") + "\n";
  msg += t.items.map((x) => "• " + x.qty + "× " + x.name + " — " + ngn(x.total)).join("\n") + "\n";
  msg += "• Delivery: " + ngn(t.delivery) + "\n";
  if (t.levy) msg += "• Bank Levy: " + ngn(t.levy) + "\n";

  if (status === "PART") {
    msg += "\n• Total Bill: " + ngn(t.grand) + "\n• Deposit Paid: " + ngn(t.depPaid) + "\n*BALANCE DUE: " + ngn(t.bal) + "*\n";
  } else if (status === "PAID") {
    msg += "\n*PAID IN FULL: " + ngn(t.grand) + "* ✅\n";
  } else {
    msg += "\n*TOTAL TO PAY: " + ngn(t.grand) + "*\n";
  }

  if (status !== "PAID" && store.bankName && store.acctNum) {
    msg += "\n*PAYMENT ACCOUNT* 🏦\n• " + store.bankName + "\n• " + store.acctNum + "\n• " + (store.acctName || "") + "\n";
  }
  if (store.policy) msg += "\n_" + store.policy + "_\n";
  msg += "\nKindly send receipt once payment is made.";

  navigator.clipboard.writeText(msg).then(() => toast("Quote copied for WhatsApp ✅"));
};

const THEMES = {
  emerald:  { bg1: "#064e3b", bg2: "#022c22", h1: "#047857", h2: "#064e3b", acc: "#047857", cut: "#043927" },
  blush:    { bg1: "#831843", bg2: "#500724", h1: "#be185d", h2: "#831843", acc: "#be185d", cut: "#6b1035" },
  cobalt:   { bg1: "#0369a1", bg2: "#0f172a", h1: "#0284c7", h2: "#0369a1", acc: "#0284c7", cut: "#0c4a6e" },
  sunset:   { bg1: "#9a3412", bg2: "#431407", h1: "#c2410c", h2: "#9a3412", acc: "#c2410c", cut: "#7c2d12" },
  thermal:  { bg1: "#27272a", bg2: "#18181b", h1: "#18181b", h2: "#27272a", acc: "#18181b", cut: "#202023" },
  navy:     { bg1: "#1e3a8a", bg2: "#0f172a", h1: "#1d4ed8", h2: "#1e3a8a", acc: "#1d4ed8", cut: "#172554" },
  noir:     { bg1: "#18181b", bg2: "#09090b", h1: "#27272a", h2: "#18181b", acc: "#b45309", cut: "#121215" },
  burgundy: { bg1: "#881337", bg2: "#4c0519", h1: "#be123c", h2: "#881337", acc: "#be123c", cut: "#6b0f2b" }
};

function nextRef() {
  const n = parseInt(localStorage.getItem("qs_seq")) || 1;
  localStorage.setItem("qs_seq", String(n + 1));
  return "QS-" + String(n).padStart(3, "0");
}

function loadImg(src) {
  return new Promise((res) => {
    if (!src) return res(null);
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}
$("receiptBtn").onclick = async () => {
  const t = calcTotals();
  if (!t.items.length) return toast("Add at least one item first");

  const paid = status === "PAID";
  const part = status === "PART";
  const store = JSON.parse(localStorage.getItem("qs_store")) || {};
  const th = THEMES[store.theme || "emerald"] || THEMES.emerald;
  const biz = store.bizName || store.acctName || "QUICKSLIP STORE";
  const cname = $("custName").value.trim();
  const cphone = $("custPhone").value.trim();
  const ref = nextRef();
  const date = new Date().toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

  if (paid) addLedger(ref, t.items, t.sub, t.profit);

  const logo = await loadImg(store.logo);
  const showBank = !paid && store.bankName && store.acctNum;
  const headH = logo ? 190 : 142;
  const custH = cname ? 44 : 0;
  const depH = part ? 70 : 0;
  const itemsH = t.items.length * 42;
  const bankH = showBank ? 155 : 15;
  const polH = store.policy ? 32 : 0;

  const w = 680;
  const h = 380 + headH + custH + depH + itemsH + bankH + polH;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, th.bg1);
  bg.addColorStop(1, th.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(251,191,36,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  const cx = 40, cy = 40, cw = w - 80, ch = h - 80;
  ctx.fillStyle = store.theme === "thermal" ? "#fafaf9" : "#ffffff";
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 22);
  ctx.fill();

  const hg = ctx.createLinearGradient(cx, cy, cx + cw, cy + headH);
  hg.addColorStop(0, th.h1);
  hg.addColorStop(1, th.h2);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, headH, [22, 22, 0, 0]);
  ctx.fill();

  let top = cy + 20;
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, top + 27, 27, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logo, w / 2 - 27, top, 54, 54);
    ctx.restore();
    top += 64;
  }

  const badgeColor = paid ? "#34d399" : (part ? "#38bdf8" : "#fbbf24");
  const badgeLabel = paid ? "✓ PAID IN FULL" : (part ? "🌗 DEPOSIT PAID" : "⏳ PAYMENT DUE");
  ctx.fillStyle = badgeColor;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 105, top, 210, 26, 13);
  ctx.fill();

  ctx.fillStyle = "#064e3b";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeLabel, w / 2, top + 17);

  top += 54;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 27px sans-serif";
  ctx.fillText(biz.toUpperCase().slice(0, 26), w / 2, top);

  top += 27;
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "14px sans-serif";
  ctx.fillText(date + "   •   Ref: " + ref, w / 2, top);

  let y = cy + headH + 34;
  if (cname) {
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.roundRect(cx + 30, y - 20, cw - 60, 32, 8);
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.font = "bold 13.5px sans-serif";
    const cText = "ISSUED TO: " + cname.toUpperCase() + (cphone ? " • " + cphone : "");
    ctx.fillText(cText.slice(0, 44), w / 2, y + 1);
    y += 40;
  }

  ctx.fillStyle = "#64748b";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText(paid ? "AMOUNT PAID" : (part ? "BALANCE REMAINING" : "TOTAL PAYABLE"), w / 2, y + 8);

  y += 58;
  ctx.fillStyle = part ? "#dc2626" : th.acc;
  ctx.font = "bold 48px sans-serif";
  ctx.fillText(ngn(part ? t.bal : t.grand), w / 2, y);

  y += 30;
  ctx.fillStyle = th.cut;
  ctx.beginPath();
  ctx.arc(cx, y, 15, 0, Math.PI * 2);
  ctx.arc(cx + cw, y, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(cx + 24, y);
  ctx.lineTo(cx + cw - 24, y);
  ctx.stroke();
  ctx.setLineDash([]);

  y += 36;
  ctx.textAlign = "left";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("ITEM", cx + 30, y);
  ctx.textAlign = "right";
  ctx.fillText("AMOUNT", cx + cw - 30, y);

  y += 30;
  t.items.forEach((item) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText((item.qty + "× " + item.name).slice(0, 30), cx + 30, y);

    ctx.textAlign = "right";
    ctx.fillStyle = th.acc;
    ctx.fillText(ngn(item.total), cx + cw - 30, y);
    y += 42;
  });

  ctx.strokeStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(cx + 30, y - 16);
  ctx.lineTo(cx + cw - 30, y - 16);
  ctx.stroke();

  y += 12;
  const row = (lbl, val, col) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "16px sans-serif";
    ctx.fillText(lbl, cx + 30, y);
    ctx.textAlign = "right";
    ctx.fillStyle = col || "#1e293b";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(val, cx + cw - 30, y);
    y += 32;
  };

  row("Delivery Fee", ngn(t.delivery));
  if (t.levy) row("Bank Transfer Levy", ngn(t.levy));
  if (part) {
    row("Order Total", ngn(t.grand), "#0f172a");
    row("Deposit Paid", "-" + ngn(t.depPaid), "#059669");
  }

  if (showBank) {
    y += 8;
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx + 28, y, cw - 56, 122, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = th.acc;
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("TRANSFER PAYMENT TO:", cx + 46, y + 28);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 23px sans-serif";
    ctx.fillText(store.acctNum + "  •  " + store.bankName.toUpperCase(), cx + 46, y + 62);

    ctx.fillStyle = "#475569";
    ctx.font = "16px sans-serif";
    ctx.fillText(store.acctName || biz, cx + 46, y + 92);
  }

  if (store.policy) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    ctx.font = "italic 13.5px sans-serif";
    ctx.fillText(store.policy.slice(0, 65), w / 2, cy + ch - 44);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("⚡ Generated with QuickSlip NG", w / 2, cy + ch - 18);

  cv.toBlob(async (blob) => {
    const file = new File([blob], "QuickSlip-" + ref + ".png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: biz + " (" + ref + ")" });
        return toast(paid ? "Paid receipt shared & logged ✅" : "Receipt shared 📲");
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.download = "QuickSlip-" + ref + ".png";
    a.href = URL.createObjectURL(blob);
    a.click();
    toast(paid ? "Paid receipt saved & logged ✅" : "Receipt downloaded ✨");
  }, "image/png");
};
function addLedger(ref, items, rev, prof) {
  const day = new Date().toISOString().slice(0, 10);
  const desc = items.map((i) => i.qty + "× " + i.name).join(", ");
  ledger.unshift({ ref: ref, day: day, desc: desc, rev: rev, prof: prof });
  localStorage.setItem("qs_ledger", JSON.stringify(ledger));
  drawLedger();
}

function drawLedger() {
  const today = new Date().toISOString().slice(0, 10);
  const mine = ledger.filter((x) => x.day === today);
  $("daySales").textContent = ngn(mine.reduce((s, x) => s + x.rev, 0));
  $("dayProfit").textContent = ngn(mine.reduce((s, x) => s + x.prof, 0));

  const list = $("ledgerList");
  list.innerHTML = ledger.length
    ? ledger.map((x, i) =>
        '<li class="item-row">' +
          '<div>' +
            '<strong>' + x.desc + ' (' + x.ref + ')</strong>' +
            '<span>' + x.day + ' • Sales: ' + ngn(x.rev) + ' • Profit: ' + ngn(x.prof) + '</span>' +
          '</div>' +
          '<div class="item-btns"><button onclick="delLedger(' + i + ')">×</button></div>' +
        '</li>'
      ).join("")
    : "<li class='muted'>No paid sales logged yet.</li>";
}

window.delLedger = (i) => {
  ledger.splice(i, 1);
  localStorage.setItem("qs_ledger", JSON.stringify(ledger));
  drawLedger();
};

$("clearLedgerBtn").onclick = () => {
  ledger = [];
  localStorage.removeItem("qs_ledger");
  drawLedger();
};

function drawPresets() {
  const list = $("presetList");
  list.innerHTML = presets.length
    ? presets.map((p, i) =>
        '<li class="item-row">' +
          '<div><strong>' + p.name + '</strong><span>Sell: ' + ngn(p.sell) + '</span></div>' +
          '<div class="item-btns">' +
            '<button onclick="usePreset(' + i + ')">+ Slip</button>' +
            '<button onclick="delPreset(' + i + ')">×</button>' +
          '</div>' +
        '</li>'
      ).join("")
    : "<li class='muted'>Save regular items for 1-tap reuse.</li>";
}

window.usePreset = (i) => {
  const p = presets[i];
  cart.push({ name: p.name, qty: 1, cost: p.cost, pack: p.pack, margin: p.margin, sell: p.sell, total: p.sell, profit: p.profit });
  syncCart();
  toast("Added " + p.name);
};

window.delPreset = (i) => {
  presets.splice(i, 1);
  localStorage.setItem("qs_presets", JSON.stringify(presets));
  drawPresets();
};

$("savePresetBtn").onclick = () => {
  const name = $("itemName").value.trim();
  const d = getDraftItem();
  if (!name || d.sell <= 0) return toast("Enter item name & cost first");
  presets.unshift({ name: name, cost: d.cost, pack: d.pack, margin: d.margin, sell: d.sell, profit: d.profit });
  localStorage.setItem("qs_presets", JSON.stringify(presets));
  drawPresets();
  toast("Saved to presets 💾");
};

$("clearPresetsBtn").onclick = () => {
  presets = [];
  localStorage.removeItem("qs_presets");
  drawPresets();
};

["posType", "posAmt", "posFee", "termFee"].forEach((id) => {
  $(id).oninput = () => {
    const amt = parseFloat($("posAmt").value) || 0;
    const fee = parseFloat($("posFee").value) || 0;
    const term = parseFloat($("termFee").value) || 0;
    $("posCollect").textContent = ngn(amt + fee);
    $("posDeduct").textContent = "-" + ngn(term);
    $("posNet").textContent = ngn(fee - term);
  };
});

function saveStore(msg) {
  const data = {
    theme: $("cardTheme").value,
    logo: logoBase64,
    bizName: $("bizName").value.trim(),
    bankName: $("bankName").value.trim(),
    acctNum: $("acctNum").value.trim(),
    acctName: $("acctName").value.trim(),
    policy: $("policyNote").value.trim()
  };
  try {
    localStorage.setItem("qs_store", JSON.stringify(data));
    if (msg) toast(msg, "storeToast");
  } catch (e) {
    alert("Logo file too large.");
  }
}

$("logoInput").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 200;
      const side = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200);
      logoBase64 = c.toDataURL("image/png", 0.85);
      $("logoImg").src = logoBase64;
      $("logoBox").style.display = "block";
      saveStore("Logo saved ✅");
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
};

$("dropLogoBtn").onclick = () => {
  logoBase64 = "";
  $("logoInput").value = "";
  $("logoBox").style.display = "none";
  saveStore("Logo removed");
};

$("cardTheme").onchange = () => saveStore("Theme updated 🎨");
$("saveStoreBtn").onclick = () => saveStore("Store & bank details saved ✅");

function loadStore() {
  const s = JSON.parse(localStorage.getItem("qs_store")) || {};
  $("cardTheme").value = s.theme || "emerald";
  $("bizName").value = s.bizName || "";
  $("bankName").value = s.bankName || "";
  $("acctNum").value = s.acctNum || "";
  $("acctName").value = s.acctName || "";
  $("policyNote").value = s.policy || "";
  if (s.logo) {
    logoBase64 = s.logo;
    $("logoImg").src = logoBase64;
    $("logoBox").style.display = "block";
  }
}

const modal = $("helpModal");
$("openHelp").onclick = () => (modal.style.display = "flex");
const closeHelp = () => {
  modal.style.display = "none";
  localStorage.setItem("qs_guide", "1");
};
$("closeHelp").onclick = closeHelp;
$("gotItBtn").onclick = closeHelp;
modal.onclick = (e) => { if (e.target === modal) closeHelp(); };
if (!localStorage.getItem("qs_guide")) modal.style.display = "flex";

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

getDraftItem();
syncCart();
drawPresets();
drawLedger();
loadStore();
