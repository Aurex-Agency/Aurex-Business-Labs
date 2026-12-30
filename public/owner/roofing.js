"use strict";
(() => {
  const $ = (id) => document.getElementById(id),
    val = (id) => $(id).value;
  let names = {};
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const today = () =>
    new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
      new Date(),
    );
  const daysAgo = (date, d) =>
    new Date(Date.parse(date) - d * 86400000).toISOString().slice(0, 10);
  const money = (d) =>
    d === null
      ? "N/A"
      : d.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        });
  const clock = (n) =>
    Math.floor(Math.round(n) / 60) +
    ":" +
    String(Math.round(n) % 60).padStart(2, "0");
  const pct = (n, d) => (d ? +((100 * n) / d).toFixed(1) + "%" : "N/A");
  const esc = (text) =>
    String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const name = (id) => names[id] || id || "No ad ID";
  const table = (cols, rows) =>
    rows.length
      ? "<table><thead><tr>" +
        cols.map((c) => "<th scope=col>" + c + "</th>").join("") +
        "</tr></thead><tbody>" +
        rows
          .map(
            (cells) =>
              "<tr>" +
              cells.map((c) => "<td>" + c + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>"
      : "<p>No sessions match this selection.</p>";
  let data,
    limit = 40,
    request = 0,
    period,
    importRows = [];
  function lock() {
    request++;
    data = null;
    names = {};
    importRows = [];
    $("app").hidden = $("logout").hidden = true;
    $("gate").hidden = false;
    for (const id of [
      "metrics",
      "curve",
      "markers",
      "sessions",
      "creatives",
      "funnel",
      "stamp",
      "feedback",
      "creative",
      "ad",
    ])
      $(id).replaceChildren();
    $("cost").reset();
    $("csv").value = "";
    $("upload").disabled = true;
  }
  async function api(action, fields = {}) {
    const r = await fetch(location.pathname, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...fields }),
    });
    if (r.status === 401) {
      lock();
      throw Error(action === "login" ? "Check the dashboard password." : "");
    }
    if (
      r.status === 413 &&
      action === "report" &&
      !data &&
      val("range") !== "1"
    ) {
      $("range").value = "1";
      await refresh();
      return null;
    }
    if (!r.ok)
      throw Error(
        {
          413: "Too many visits. Choose a shorter period.",
          429: "Try again in one minute.",
          400: "Check the selected dates and amounts.",
        }[r.status] || "The dashboard is unavailable. Please retry.",
      );
    return r.json();
  }
  async function refresh() {
    const current = ++request,
      to = val("through") || today(),
      days = Number(val("range")),
      from = daysAgo(to, days - 1);
    if (from < daysAgo(today(), 89)) {
      $("status").textContent = "Choose dates within the last 90 days.";
      if (period) {
        $("range").value = period.days;
        $("through").value = period.to;
      }
      return;
    }
    $("status").textContent = "Loading report…";
    try {
      const result = await api("report", { from, to });
      if (request !== current) return;
      period = { from, to, days };
      data = result;
      names = result.names || {};
      for (const v of data.visits) {
        const s = v.snapshot;
        v.unique = s.coverage.split("1").length - 1;
      }
      const ads = new Set([
        ...Object.keys(names),
        ...data.visits.map((v) => v.snapshot.ad),
        ...data.spend.map((r) => r.ad),
      ]);
      const chosen = val("ad"),
        previous = val("creative");
      $("ad").replaceChildren(
        new Option("All traffic", ""),
        new Option("No ad ID", "none"),
      );
      $("creative").replaceChildren();
      for (const id of ads)
        if (id) {
          $("ad").add(new Option(name(id), id));
          $("creative").add(new Option(name(id), id));
        }
      if (ads.has(chosen) || chosen === "none") $("ad").value = chosen;
      if (previous && ads.has(previous)) $("creative").value = previous;
      $("day").max = today();
      $("day").min = daysAgo(today(), 89);
      if (!val("day")) $("day").value = to;
      $("gate").hidden = true;
      $("app").hidden = $("logout").hidden = false;
      $("stamp").textContent =
        from +
        " to " +
        to +
        " · Updated " +
        fmt.format(Date.now()) +
        " CT · " +
        data.unmatched +
        " unlinked roofing payments across all traffic";
      $("status").textContent = "";
      render();
    } catch (e) {
      if (current === request || !data) $("status").textContent = e.message;
      if (period) {
        $("range").value = period.days;
        $("through").value = period.to;
      }
      if (!data && $("gate").hidden) lock();
    }
  }
  function subset() {
    const id = val("ad");
    return data.visits.filter((v) => !id || (v.snapshot.ad || "none") === id);
  }
  function totals(rows) {
    const started = rows.filter((v) => v.snapshot.plays);
    const avg = started.length
      ? clock(
          started.reduce((n, v) => n + v.snapshot.seconds, 0) / started.length,
        )
      : "N/A";
    const sold = rows.reduce((n, v) => n + v.orders, 0);
    return {
      visits: rows.length,
      starts: started.length,
      avg,
      half: started.filter((v) => v.unique >= 117).length,
      finish: started.filter((v) => v.snapshot.ended).length,
      clicks: rows.filter((v) => v.snapshot.checkout).length,
      buyers: rows.filter((v) => v.orders).length,
      sold,
      gross: money(sold * data.price),
    };
  }
  function render() {
    if (!data) return;
    const rows = subset(),
      t = totals(rows);
    $("metrics").innerHTML = [
      ["Landing sessions", t.visits, "Includes non-viewers"],
      ["Video starts", t.starts, pct(t.starts, t.visits) + " play rate"],
      ["Average watch", t.avg, "Per started session"],
      ["Checkout clicks", t.clicks, pct(t.clicks, t.visits) + " of visits"],
      ["Linked gross", t.gross, t.sold + " verified orders"],
    ]
      .map(
        ([title, number, note]) =>
          "<div class=metric><small>" +
          title +
          "</small><b>" +
          number +
          "</b><small>" +
          note +
          "</small></div>",
      )
      .join("");
    const chart = Array(233).fill(0);
    for (const v of rows)
      if (v.snapshot.plays)
        for (let i = 0; i < 233; i++)
          chart[i] += Number(v.snapshot.coverage[i]);
    const line = chart
      .map((n, i) => i * 3 + "," + (163 - (150 * n) / (t.starts || 1)))
      .join(" ");
    $("curve").innerHTML = t.starts
      ? '<svg aria-label="Video coverage, from start to finish" role="img" viewBox="0 0 696 195"><path d="M0 13H696M0 88H696M0 163H696" stroke="#dce1ef"/><polygon points="0,163 ' +
        line +
        ' 696,163" fill="#e6edff"/><polyline points="' +
        line +
        '" fill="none" stroke="#163fe0" stroke-width="3"/><g font-size="14" fill="#42516b"><text y="185">0:00</text><text x="338" y="185">1:56</text><text x="655" y="185">3:53</text></g></svg>'
      : "<p>No starts in this period yet.</p>";
    $("markers").innerHTML = [
      [3, "Hook"],
      [15, "Opening"],
      [30, "30 seconds"],
      [60, "First minute"],
      [114, "Price"],
      [181, "Campaigns"],
      [220, "Final price"],
      [224, "Call to action"],
      [233, "Completed"],
    ]
      .map(([n, title]) => {
        const c = n === 233 ? t.finish : chart[n - 1];
        return (
          "<div><small>" +
          clock(n) +
          " · " +
          title +
          "</small><b>" +
          pct(c, t.starts) +
          " · " +
          c +
          "</b></div>"
        );
      })
      .join("");
    $("funnel").innerHTML =
      [
        ["Landing session", t.visits],
        ["Video started", t.starts],
        ["Half watched", t.half],
        ["Completed", t.finish],
        ["Clicked checkout", t.clicks],
        ["Paying session", t.buyers],
      ]
        .map(
          ([label, n]) =>
            '<div class="stage"><span>' +
            label +
            "</span><b>" +
            n +
            " · " +
            pct(n, t.visits) +
            '</b></div><progress aria-label="' +
            label +
            '" value="' +
            n +
            '" max="' +
            (t.visits || 1) +
            '"></progress>',
        )
        .join("") +
      "<small>Buyers can skip the video or check out early.</small>";
    const ids = new Set([
      ...rows.map((v) => v.snapshot.ad),
      ...data.spend
        .map((r) => r.ad)
        .filter((a) => !val("ad") || val("ad") === a),
    ]);
    $("creatives").innerHTML = table(
      [
        "Creative",
        "Visits",
        "Starts",
        "Avg. watch",
        "50%",
        "Complete",
        "Checkout",
        "Paid visits",
        "Gross",
        "Spend",
        "Per start",
        "Per 50%",
        "Per finish",
        "Per buyer",
        "ROAS",
      ],
      Array.from(ids).map((id) => {
        const a = totals(rows.filter((v) => v.snapshot.ad === id));
        const costs = data.spend.filter((r) => r.ad === id);
        const total =
          costs.length === period.days
            ? costs.reduce((n, c) => n + c.cents, 0) / 100
            : null;
        const unit = (n) => money(total !== null && n ? total / n : null);
        return [
          esc(name(id)) + "<small>" + esc(id) + "</small>",
          a.visits,
          a.starts,
          a.avg,
          a.half,
          a.finish,
          a.clicks + " · " + pct(a.clicks, a.visits),
          a.buyers + " · " + pct(a.buyers, a.visits),
          a.gross,
          total === null
            ? id
              ? costs.length + "/" + period.days + " days"
              : "N/A"
            : money(total),
          unit(a.starts),
          unit(a.half),
          unit(a.finish),
          unit(a.buyers),
          total ? ((a.sold * data.price) / total).toFixed(2) + "×" : "N/A",
        ];
      }),
    );
    limit = 40;
    sessions();
  }
  function sessions() {
    if (!data) return;
    const rows = subset().filter(
      (v) =>
        ({
          all: true,
          played: v.snapshot.plays,
          finished: v.snapshot.ended,
          check: v.snapshot.checkout,
          paid: v.orders,
        })[val("filter")],
    );
    $("sessions").innerHTML = table(
      [
        "Session · CT",
        "Source / creative",
        "Device",
        "Watch time",
        "Unique coverage",
        "Last played",
        "Pauses",
        "Seeks",
        "Restarts",
        "Checkout",
        "Paid",
      ],
      rows.slice(0, limit).map((v) => {
        const s = v.snapshot;
        const bars = Array.from(
          s.coverage.matchAll(/1+/g),
          (m) =>
            '<rect x="' +
            m.index +
            '" width="' +
            m[0].length +
            '" height="9" fill="#163fe0"/>',
        ).join("");
        return [
          esc(v.id) + "<small>" + fmt.format(v.started) + "</small>",
          esc(name(s.ad)) + "<small>" + esc(s.source) + "</small>",
          esc(s.device) + "<small>" + esc(s.region || "Unknown") + "</small>",
          clock(s.seconds),
          pct(v.unique, 233) +
            '<svg aria-hidden="true" viewBox="0 0 233 9" preserveAspectRatio="none"><rect width="233" height="9" fill="#dfe4ec"/>' +
            bars +
            "</svg>",
          clock(s.last),
          s.pauses,
          s.seeks,
          s.replays,
          s.checkout ? "Yes" : "No",
          v.orders ? "Yes" : "No",
        ];
      }),
    );
    $("more").hidden = rows.length <= limit;
  }
  function parseCSV(text) {
    const rows = [];
    let row = [],
      field = "",
      quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (quoted && text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = !quoted;
      } else if (!quoted && (ch === "," || ch === "\n")) {
        row.push(field.trim());
        field = "";
        if (ch === "\n") {
          if (row.some(Boolean)) rows.push(row);
          row = [];
        }
      } else field += ch;
    }
    if (quoted) throw Error("Unclosed CSV field.");
    const cols = (rows.shift() || []).map((c) => c.toLowerCase());
    const day = cols.indexOf("day"),
      id = cols.indexOf("ad id"),
      amount = cols.indexOf("amount spent (usd)");
    if (Math.min(day, id, amount) < 0 || rows.length < 1 || rows.length > 1000)
      throw Error("Use 1 to 1,000 daily rows with the three listed headings.");
    const keys = new Set();
    return rows.map((r, i) => {
      const d = r[day],
        ad = r[id],
        cost = (r[amount] || "").replace(/^\$/, ""),
        key = d + "#" + ad;
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
        d > today() ||
        d < daysAgo(today(), 89) ||
        !/^\d{12,22}$/.test(ad) ||
        !/^([0-9]+|[0-9]{1,3}(,[0-9]{3})+)(\.\d{1,2})?$/.test(cost) ||
        keys.has(key)
      )
        throw Error(
          "Check row " +
            (i + 2) +
            ". Use unique ads per day, dates in the last 90 days and exact IDs.",
        );
      keys.add(key);
      return {
        day: d,
        ad,
        cents: Math.round(Number(cost.replaceAll(",", "")) * 100),
      };
    });
  }
  async function save(rows) {
    try {
      await api("spend", { rows });
      $("feedback").textContent = "Saved " + rows.length + " daily amounts.";
      $("csv").value = "";
      importRows = [];
      $("upload").disabled = true;
      await refresh();
    } catch (e) {
      $("feedback").textContent = e.message || "Sign in again.";
    }
  }
  $("csv").onchange = async () => {
    $("upload").disabled = true;
    importRows = [];
    try {
      const file = $("csv").files[0];
      if (!file || file.size > 5000000) throw Error("Choose a CSV under 5 MB.");
      importRows = parseCSV((await file.text()) + "\n");
      $("feedback").textContent =
        importRows.length +
        " daily amounts · " +
        money(importRows.reduce((n, c) => n + c.cents, 0) / 100) +
        ". Import to replace matching entries.";
      $("upload").disabled = false;
    } catch (e) {
      $("feedback").textContent = e.message;
    }
  };
  $("upload").onclick = () => save(importRows);
  $("cost").onsubmit = (e) => {
    e.preventDefault();
    save([
      {
        day: val("day"),
        ad: val("creative"),
        cents: Math.round(Number(val("amount")) * 100),
      },
    ]);
  };
  $("login").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api("login", { password: val("password") });
      await refresh();
    } catch (e) {
      $("status").textContent = e.message;
    } finally {
      $("password").value = "";
    }
  };
  $("logout").onclick = async () => {
    try {
      await api("logout");
      lock();
    } catch {
      $("status").textContent = "Could not sign out. Retry.";
    }
  };
  $("through").max = $("through").value = today();
  $("through").min = daysAgo(today(), 89);
  $("through").onchange = () => {
    if ($("through").reportValidity()) refresh();
  };
  $("refresh").onclick = $("range").onchange = refresh;
  $("ad").onchange = render;
  $("filter").onchange = () => {
    limit = 40;
    sessions();
  };
  $("more").onclick = () => {
    limit += 40;
    sessions();
  };
  window.addEventListener("pagehide", lock);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  refresh();
})();
