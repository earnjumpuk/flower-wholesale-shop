// ตรรกะร่วมของหน้าเว็บ — ต้องตรงกับกฎใน .claude/agents/price-calculator.md
window.SHOP = (() => {
  const VAT = 0.07, FREE_SHIP_MIN = 3000, SHIP_FEE = 80;
  const products = (window.INVENTORY && window.INVENTORY.products) || [];
  const bySku = Object.fromEntries(products.map(p => [p.sku, p]));

  // ราคาต่อหน่วยตามจำนวน (ขั้นบันไดสูงสุดที่ถึง)
  function unitPrice(p, qty) {
    let price = p.price;
    for (const t of (p.tiers || [])) if (qty >= t.min && t.price < price) price = t.price;
    return price;
  }
  // ขั้นราคาถัดไปที่ยังไม่ถึง
  function nextTier(p, qty) {
    return (p.tiers || []).filter(t => qty < t.min).sort((a, b) => a.min - b.min)[0] || null;
  }
  function status(p) {
    if (p.stock <= 0) return "out";
    if (p.stock < (p.min != null ? p.min : 30)) return "low"; // ข้อมูลสาธารณะไม่มี min ใช้ 30 แทน
    return "ok";
  }
  // lines: [{sku, qty}]
  function quote(lines) {
    const rows = lines.filter(l => bySku[l.sku] && l.qty > 0).map(l => {
      const p = bySku[l.sku], u = unitPrice(p, l.qty);
      return {p, qty: l.qty, unit: u, total: u * l.qty, profit: (u - p.cost) * l.qty};
    });
    const subtotal = rows.reduce((s, r) => s + r.total, 0);
    const vat = Math.round(subtotal * VAT * 100) / 100;
    const ship = subtotal === 0 || subtotal >= FREE_SHIP_MIN ? 0 : SHIP_FEE;
    return {rows, subtotal, vat, ship, grand: subtotal + vat + ship, profit: rows.reduce((s, r) => s + r.profit, 0)};
  }
  const baht = n => n.toLocaleString("th-TH", {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  return {products, bySku, unitPrice, nextTier, status, quote, baht, esc, VAT, FREE_SHIP_MIN, SHIP_FEE};
})();
