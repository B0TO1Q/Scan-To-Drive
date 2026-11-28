// QR STICKER DESIGNS for the console's "Print" buttons.
// Each design has a name, its print CSS, and how one sticker is laid out.
// To add a design, copy one block and change it. Sizes are in inches so they print true.
//
// In render(c, k):  c = the car   k.qr(url) = QR picture   k.carUrl / k.driveUrl = where the code goes
// k.home = short web address to type   k.title = "2026 Ford Bronco"   k.esc() = make text safe

const FALLBACK = (k, c) =>
  `<div class="fb">No camera? Go to <b>${k.esc(k.home)}</b> and enter stock <b>${k.esc(c.stock)}</b></div>`;

export const TEMPLATES = [
  {
    id: "drive",
    name: "Scan this to drive this car now",
    css: `
      .s{width:3.5in;height:5in;border:1px solid #1c1f24;border-radius:.1in;padding:.3in .28in .24in;display:flex;flex-direction:column;background:#fff}
      .h{font-weight:300;font-size:30px;line-height:1.05;letter-spacing:-.02em}
      .q{margin:.2in 0 .12in;width:2.3in;height:2.3in;align-self:center}
      .sub{font-size:13px;line-height:1.45;color:#4b5058;text-align:center}
      .car{margin-top:auto;padding-top:.12in;border-top:1px solid #e4e4e1;display:flex;justify-content:space-between;align-items:baseline;font-size:12px}
      .car b{font-size:13px;font-weight:600}
      .fb{font-size:9.5px;color:#6b707a;margin-top:6px;line-height:1.4}`,
    render: (c, k) => `<div class="s">
      <div class="h">Scan this to drive this car now.</div>
      <div class="q">${k.qr(k.driveUrl)}</div>
      <div class="sub">We'll bring it out front, warmed up and ready for you.</div>
      <div class="car"><b>${k.esc(k.title)}</b><span>Stock ${k.esc(c.stock)}</span></div>
      ${FALLBACK(k, c)}
    </div>`
  },
  {
    id: "window",
    name: "Big window card (5 x 7)",
    css: `
      .s{width:5in;height:7in;border:1px solid #1c1f24;border-radius:.12in;padding:.45in .42in .34in;display:flex;flex-direction:column;background:#fff}
      .h{font-weight:300;font-size:46px;line-height:1.02;letter-spacing:-.025em}
      .lead{font-size:15px;line-height:1.5;color:#4b5058;margin-top:.12in}
      .mid{display:flex;gap:.28in;align-items:center;margin:auto 0}
      .q{width:2.9in;height:2.9in;flex-shrink:0}
      ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.2in;font-size:15px;line-height:1.35}
      ol li{display:flex;gap:10px} ol li span{font-weight:600;color:#b8955e}
      .car{margin-top:auto;padding-top:.14in;border-top:1px solid #e4e4e1;display:flex;justify-content:space-between;font-size:14px}
      .car b{font-weight:600}
      .fb{font-size:11px;color:#6b707a;margin-top:6px}`,
    render: (c, k) => `<div class="s">
      <div class="h">Like this one?</div>
      <div class="lead">See the price, get your trade valued and take it for a drive, all from your phone.</div>
      <div class="mid">
        <div class="q">${k.qr(k.carUrl)}</div>
        <ol><li><span>1</span>Scan the code</li><li><span>2</span>Pick a time to drive</li><li><span>3</span>We bring it out front</li></ol>
      </div>
      <div class="car"><b>${k.esc(k.title)}</b><span>Stock ${k.esc(c.stock)}</span></div>
      ${FALLBACK(k, c)}
    </div>`
  },
  {
    id: "midnight",
    name: "Midnight (dark, for Lincoln)",
    css: `
      .s{width:3.5in;height:5in;background:#16181c;color:#eceae6;border-radius:.1in;padding:.32in .3in .26in;display:flex;flex-direction:column}
      .rule{width:.5in;height:1px;background:#b8955e;margin-bottom:.18in}
      .h{font-weight:300;font-size:26px;line-height:1.12;letter-spacing:-.015em}
      .tile{background:#fff;border-radius:.08in;padding:.12in;margin:.24in auto .16in;width:2.2in;height:2.2in}
      .tile svg{width:100%;height:100%}
      .sub{font-size:12px;color:#9da2aa;text-align:center;line-height:1.45}
      .car{margin-top:auto;display:flex;justify-content:space-between;font-size:12px;color:#c9c6bf;border-top:1px solid #343840;padding-top:.12in}
      .fb{font-size:9.5px;color:#7a7f87;margin-top:6px;line-height:1.4} .fb b{color:#eceae6}`,
    render: (c, k) => `<div class="s">
      <div class="rule"></div>
      <div class="h">Your private viewing starts here.</div>
      <div class="tile">${k.qr(k.carUrl)}</div>
      <div class="sub">Details, your trade value and a test drive, with a real person on hand.</div>
      <div class="car"><span>${k.esc(k.title)}</span><span>Stock ${k.esc(c.stock)}</span></div>
      ${FALLBACK(k, c)}
    </div>`
  },
  {
    id: "classic",
    name: "Classic",
    css: `
      .s{width:3in;border:1px solid #1c1f24;border-radius:.08in;padding:.22in .2in;text-align:center;background:#fff}
      .h{font-weight:300;font-size:21px;letter-spacing:-.01em;line-height:1.15}
      .q{width:2in;height:2in;margin:12px auto}
      .t{font-weight:500;font-size:13px;color:#6b707a}
      .sn{font-size:20px;font-weight:600;letter-spacing:.08em;margin-top:2px}
      .fb{font-size:10px;color:#6b707a;margin-top:10px;padding-top:8px;border-top:1px solid #e4e4e1;line-height:1.45}`,
    render: (c, k) => `<div class="s">
      <div class="h">Scan for details,<br>trade value and a test drive</div>
      <div class="q">${k.qr(k.carUrl)}</div>
      <div class="t">${k.esc(k.title)}</div>
      <div class="sn">${k.esc(c.stock)}</div>
      ${FALLBACK(k, c)}
    </div>`
  },
  {
    id: "mini",
    name: "Mini (corner of the window)",
    css: `
      .s{width:2in;border:1px solid #1c1f24;border-radius:.07in;padding:.14in;text-align:center;background:#fff}
      .q{width:1.55in;height:1.55in;margin:0 auto 6px}
      .h{font-size:14px;font-weight:600}
      .t{font-size:10px;color:#6b707a;margin-top:2px}`,
    render: (c, k) => `<div class="s">
      <div class="q">${k.qr(k.driveUrl)}</div>
      <div class="h">Scan to drive it now</div>
      <div class="t">Stock ${k.esc(c.stock)}</div>
    </div>`
  }
];
