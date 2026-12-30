/* =====================================================================
   APP.JS — BUKU BESAR DANA PEMBANGUNAN MASJID JAMI' NURUL HUDA
   Fitur: Dashboard Analitik, Chart.js Interaktif, CRUD localStorage,
          Filter/Cari/Sortir, Top Donatur, Rekap Mingguan, Audit Data,
          Export CSV/JSON, Upload Logo, Dark Mode & Cetak Laporan Resmi
   ===================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY_TX = "mjnh_ledger_transactions_v1";
  const STORAGE_KEY_META = "mjnh_ledger_meta_v1";
  const STORAGE_KEY_THEME = "mjnh_ledger_theme_v1";

  const MONTH_NAMES_ID = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  const MONTH_NAMES_FULL = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  // App State
  let transactions = [];
  let meta = { ...DEFAULT_META };
  let activeTab = "dashboard";
  let cashflowMode = "monthly"; // "monthly" | "cumulative"
  let currentPage = 1;
  let pageSize = 25;
  let density = "normal";
  let currentModalType = "income";
  let quoteIndex = 0;

  // Chart Instances
  let cashflowChart = null;
  let incomeDonutChart = null;
  let weeklyChart = null;
  let expenseDonutChart = null;

  // Default SVG Emblem markup (saved so user can restore)
  let defaultEmblemSvg = "";

  // DOM helper
  const $ = (id) => document.getElementById(id);

  /* -------------------------------------------------------------------
     FORMATTERS & HELPERS
     ------------------------------------------------------------------- */
  const formatRupiah = (n, withPrefix = true) => {
    const val = Math.round(Number(n) || 0);
    const formatted = Math.abs(val).toLocaleString("id-ID");
    if (!withPrefix) return (val < 0 ? "-" : "") + formatted;
    return (val < 0 ? "-Rp " : "Rp ") + formatted;
  };

  const formatCompact = (n) => {
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1e6) {
      const jt = abs / 1e6;
      return sign + (jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")) + " jt";
    }
    if (abs >= 1e3) return sign + Math.round(abs / 1e3) + " rb";
    return sign + abs;
  };

  const formatDateID = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "-";
    const [y, m, d] = iso.split("-").map(Number);
    return `${String(d).padStart(2, "0")} ${MONTH_NAMES_ID[m - 1]} ${y}`;
  };

  const formatDateFullID = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "-";
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${MONTH_NAMES_FULL[m - 1]} ${y}`;
  };

  const formatPeriodLabel = (ym) => {
    if (ym === "all") return "Seluruh Periode";
    if (/^\d{4}$/.test(ym)) return `Tahun ${ym}`;
    if (/^\d{4}-\d{2}$/.test(ym)) {
      const [y, m] = ym.split("-").map(Number);
      return `${MONTH_NAMES_FULL[m - 1]} ${y}`;
    }
    return ym;
  };

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const getCategoryClass = (cat) => {
    if (cat === "Kolektif Mingguan") return "cat-mingguan";
    if (cat === "Shodaqoh & Infaq") return "cat-shodaqoh";
    if (cat === "Donasi Awal") return "cat-donasi";
    if (cat === "Pembelian Tanah & Bangunan") return "cat-tanah";
    if (cat === "Operasional & ATK") return "cat-operasional";
    if (cat === "Pajak (PBB)") return "cat-pajak";
    return "cat-lain";
  };

  const showToast = (msg, isError = false) => {
    const container = $("toastContainer");
    const el = document.createElement("div");
    el.className = `toast${isError ? " error" : ""}`;
    el.innerHTML = `<span>${isError ? "⚠️" : "✨"}</span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(20px)";
      el.style.transition = "all 260ms ease";
      setTimeout(() => el.remove(), 280);
    }, 3200);
  };

  const getThemeColors = () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      dark,
      text: dark ? "#d8e2de" : "#3a4f47",
      muted: dark ? "#8aa098" : "#70827b",
      grid: dark ? "rgba(255,255,255,0.08)" : "rgba(6,44,34,0.08)",
      income: dark ? "#45d19e" : "#0d7a55",
      incomeFill: dark ? "rgba(69,209,158,0.22)" : "rgba(13,122,85,0.16)",
      expense: dark ? "#f27c7c" : "#c0392b",
      expenseFill: dark ? "rgba(242,124,124,0.22)" : "rgba(192,57,43,0.15)",
      gold: dark ? "#e5c65c" : "#c89d22",
      goldFill: dark ? "rgba(229,198,92,0.18)" : "rgba(212,175,55,0.18)",
      blue: dark ? "#6bb5ff" : "#1f6fb2",
      purple: dark ? "#c39cf2" : "#7a42ad"
    };
  };

  /* -------------------------------------------------------------------
     STORAGE LOAD / SAVE
     ------------------------------------------------------------------- */
  function loadState() {
    try {
      const rawTx = localStorage.getItem(STORAGE_KEY_TX);
      if (rawTx) {
        const parsed = JSON.parse(rawTx);
        transactions = Array.isArray(parsed) && parsed.length > 0
          ? parsed
          : structuredClone(INITIAL_TRANSACTIONS);
      } else {
        transactions = structuredClone(INITIAL_TRANSACTIONS);
      }
    } catch {
      transactions = structuredClone(INITIAL_TRANSACTIONS);
    }

    try {
      const rawMeta = localStorage.getItem(STORAGE_KEY_META);
      if (rawMeta) {
        meta = { ...DEFAULT_META, ...JSON.parse(rawMeta) };
      }
    } catch {
      meta = { ...DEFAULT_META };
    }

    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) || "light";
    applyTheme(savedTheme, false);
  }

  function saveTransactions() {
    try {
      localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
    } catch (e) {
      showToast("Gagal menyimpan ke penyimpanan lokal browser.", true);
    }
  }

  function saveMeta() {
    try {
      localStorage.setItem(STORAGE_KEY_META, JSON.stringify(meta));
    } catch {
      showToast("Gagal menyimpan pengaturan (logo mungkin terlalu besar).", true);
    }
  }

  /* -------------------------------------------------------------------
     THEME & LIVE HIJRI DATE
     ------------------------------------------------------------------- */
  function applyTheme(theme, rerenderCharts = true) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);

    const iconEl = $("themeIcon");
    const labelEl = $("themeLabel");
    if (theme === "dark") {
      iconEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
      labelEl.textContent = "Mode Terang";
    } else {
      iconEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      labelEl.textContent = "Mode Malam";
    }

    if (rerenderCharts) renderAllCharts();
  }

  function updateLiveDate() {
    const now = new Date();
    const masehi = new Intl.DateTimeFormat("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(now);

    let hijri = "";
    try {
      hijri = new Intl.DateTimeFormat("id-ID-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);
    } catch {
      hijri = "";
    }

    $("liveDateText").textContent = hijri ? `${masehi}  •  ${hijri}` : masehi;
    $("printDateLine").textContent = `Tangerang, ${formatDateFullID(now.toISOString().slice(0, 10))}`;
  }

  function rotateQuote() {
    const q = ISLAMIC_QUOTES[quoteIndex % ISLAMIC_QUOTES.length];
    $("quoteText").textContent = `"${q.text}"`;
    $("quoteSource").textContent = q.source;
    $("quoteArabic").textContent = q.arabic;
    quoteIndex++;
  }

  /* -------------------------------------------------------------------
     COMPUTED LEDGER WITH RUNNING BALANCE
     ------------------------------------------------------------------- */
  function getLedgerWithBalances() {
    const ordered = [...transactions].sort((a, b) => a.id - b.id);
    let running = 0;
    return ordered.map((tx, idx) => {
      const income = Number(tx.income) || 0;
      const expense = Number(tx.expense) || 0;
      running += income - expense;
      return {
        ...tx,
        rowNo: idx + 1,
        income,
        expense,
        runningBalance: running
      };
    });
  }

  function getSummaryStats(rows) {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const weeklyRows = [];
    const dates = [];

    rows.forEach((r) => {
      totalIncome += r.income;
      totalExpense += r.expense;
      if (r.income > 0) incomeCount++;
      if (r.expense > 0) expenseCount++;
      if (r.category === "Kolektif Mingguan" && r.income > 0) weeklyRows.push(r);
      if (r.date) dates.push(r.date);
    });

    dates.sort();
    const balance = totalIncome - totalExpense;
    const spentPct = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
    const remainPct = totalIncome > 0 ? (balance / totalIncome) * 100 : 0;

    return {
      totalIncome,
      totalExpense,
      balance,
      incomeCount,
      expenseCount,
      totalCount: rows.length,
      weeklyRows,
      spentPct,
      remainPct,
      minDate: dates[0] || null,
      maxDate: dates[dates.length - 1] || null
    };
  }

  /* -------------------------------------------------------------------
     META / BRAND RENDERING
     ------------------------------------------------------------------- */
  function renderBrandAndSettings() {
    $("headerMasjidName").textContent = meta.masjidName;
    $("headerSubtitle").textContent = meta.subtitle;
    $("headerAddress").textContent = meta.address;
    $("footerMasjidName").textContent = meta.masjidName;
    document.title = `${meta.subtitle} — ${meta.masjidName}`;

    // Emblem / Custom Logo
    const emblem = $("brandEmblem");
    const preview = $("settingsLogoPreview");
    const printLogo = $("printKopLogo");
    if (meta.customLogo) {
      const imgTag = `<img src="${meta.customLogo}" alt="Logo ${escapeHtml(meta.masjidName)}">`;
      emblem.innerHTML = imgTag;
      preview.innerHTML = imgTag;
      printLogo.innerHTML = imgTag;
    } else {
      emblem.innerHTML = defaultEmblemSvg;
      preview.innerHTML = defaultEmblemSvg.replace("<svg ", '<svg style="width:42px;height:42px;" ');
      printLogo.innerHTML = defaultEmblemSvg;
    }

    // Settings Form
    $("metaMasjidName").value = meta.masjidName;
    $("metaSubtitle").value = meta.subtitle;
    $("metaAddress").value = meta.address;
    $("metaKetua").value = meta.ketua || "";
    $("metaSekretaris").value = meta.sekretaris || "";
    $("metaBendahara").value = meta.bendahara || "";
  }

  /* -------------------------------------------------------------------
     POPULATE FILTER DROPDOWNS
     ------------------------------------------------------------------- */
  function populateFilterOptions(rows) {
    // Categories
    const catSel = $("filterCategory");
    const prevCat = catSel.value;
    const cats = [...new Set(rows.map((r) => r.category).filter(Boolean))].sort();
    catSel.innerHTML = `<option value="all">Semua Kategori</option>` +
      cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    if ([...catSel.options].some((o) => o.value === prevCat)) catSel.value = prevCat;

    // Periods (Years + YYYY-MM)
    const periodSel = $("filterPeriod");
    const printSel = $("printPeriodSelect");
    const prevPeriod = periodSel.value;
    const prevPrint = printSel.value;

    const years = [...new Set(rows.map((r) => r.date?.slice(0, 4)).filter(Boolean))].sort();
    const months = [...new Set(rows.map((r) => r.date?.slice(0, 7)).filter(Boolean))].sort();

    let opts = `<option value="all">Semua Periode</option>`;
    if (years.length) {
      opts += `<optgroup label="Per Tahun">` +
        years.map((y) => `<option value="${y}">Tahun ${y}</option>`).join("") +
        `</optgroup>`;
    }
    if (months.length) {
      opts += `<optgroup label="Per Bulan">` +
        months.map((ym) => `<option value="${ym}">${formatPeriodLabel(ym)}</option>`).join("") +
        `</optgroup>`;
    }

    periodSel.innerHTML = opts;
    printSel.innerHTML = opts;
    if ([...periodSel.options].some((o) => o.value === prevPeriod)) periodSel.value = prevPeriod;
    if ([...printSel.options].some((o) => o.value === prevPrint)) printSel.value = prevPrint;
  }

  /* -------------------------------------------------------------------
     RENDER DASHBOARD
     ------------------------------------------------------------------- */
  function renderDashboard(rows, stats) {
    $("navTxCount").textContent = stats.totalCount;
    $("navBalanceText").textContent = formatRupiah(stats.balance);

    $("kpiIncome").textContent = formatRupiah(stats.totalIncome);
    $("kpiIncomeMeta").textContent = `${stats.incomeCount} transaksi masuk`;

    $("kpiExpense").textContent = formatRupiah(stats.totalExpense);
    $("kpiExpenseMeta").textContent = `${stats.spentPct.toFixed(1).replace(".", ",")}% dari pemasukan (${stats.expenseCount} pos)`;
    $("kpiExpenseBar").style.width = `${Math.min(100, stats.spentPct)}%`;

    $("kpiBalance").textContent = formatRupiah(stats.balance);
    $("kpiBalanceMeta").textContent = `Sisa ${stats.remainPct.toFixed(1).replace(".", ",")}% tersedia di kas`;
    $("kpiBalanceBar").style.width = `${Math.max(0, Math.min(100, stats.remainPct))}%`;

    $("kpiCount").textContent = `${stats.totalCount} Transaksi`;
    $("kpiPeriodMeta").textContent = stats.minDate && stats.maxDate
      ? `${formatDateID(stats.minDate)} – ${formatDateID(stats.maxDate)}`
      : "-";
    $("kpiWeeksBadge").textContent = `${stats.weeklyRows.length} Minggu Kolektif`;

    // Income Breakdown List
    const incMap = {};
    rows.filter((r) => r.income > 0).forEach((r) => {
      incMap[r.category] = (incMap[r.category] || 0) + r.income;
    });
    const incColors = {
      "Kolektif Mingguan": "#1f6fb2",
      "Shodaqoh & Infaq": "#0d7a55",
      "Donasi Awal": "#d4af37",
      "Pemasukan Lainnya": "#7a42ad"
    };
    const incEntries = Object.entries(incMap).sort((a, b) => b[1] - a[1]);
    $("incomeBreakdownList").innerHTML = incEntries.map(([cat, val]) => {
      const pct = stats.totalIncome > 0 ? (val / stats.totalIncome) * 100 : 0;
      const color = incColors[cat] || "#1a8a66";
      return `
        <div class="breakdown-item">
          <div class="breakdown-row">
            <span class="breakdown-name"><span class="color-dot" style="background:${color}"></span>${escapeHtml(cat)}</span>
            <span class="breakdown-val">${formatRupiah(val)} <span style="font-weight:500;color:var(--text-muted);font-size:0.75rem;">(${pct.toFixed(1)}%)</span></span>
          </div>
          <div class="breakdown-bar"><span style="width:${pct}%;background:${color};"></span></div>
        </div>
      `;
    }).join("");

    // Expense Breakdown List (by detailed group)
    const expGroupMap = getExpenseGroupMap(rows);
    const expColors = ["#b43e3e", "#d97706", "#7a42ad", "#0f766e", "#64748b"];
    const expEntries = Object.entries(expGroupMap).sort((a, b) => b[1].total - a[1].total);
    $("expenseBreakdownList").innerHTML = expEntries.map(([grp, info], idx) => {
      const pct = stats.totalExpense > 0 ? (info.total / stats.totalExpense) * 100 : 0;
      const color = expColors[idx % expColors.length];
      return `
        <div class="breakdown-item">
          <div class="breakdown-row">
            <span class="breakdown-name">
              <span class="color-dot" style="background:${color}"></span>
              ${escapeHtml(grp)} <span style="color:var(--text-muted);font-weight:500;font-size:0.76rem;">(${info.count}x)</span>
            </span>
            <span class="breakdown-val">${formatRupiah(info.total)}</span>
          </div>
          <div class="breakdown-bar"><span style="width:${pct}%;background:${color};"></span></div>
        </div>
      `;
    }).join("") || `<div class="empty-state">Belum ada data pengeluaran.</div>`;

    $("statSpentPct").textContent = `${stats.spentPct.toFixed(1).replace(".", ",")}%`;
    $("statRemainPct").textContent = `${stats.remainPct.toFixed(1).replace(".", ",")}%`;

    // Weekly stats
    if (stats.weeklyRows.length) {
      const amounts = stats.weeklyRows.map((w) => w.income);
      const sum = amounts.reduce((a, b) => a + b, 0);
      const avg = sum / amounts.length;
      const maxRow = stats.weeklyRows.reduce((a, b) => (b.income > a.income ? b : a));
      const minRow = stats.weeklyRows.reduce((a, b) => (b.income < a.income ? b : a));
      $("statWeeklyAvg").textContent = formatRupiah(avg);
      $("statWeeklyMax").textContent = `${formatRupiah(maxRow.income)} (M${maxRow.week || "?"})`;
      $("statWeeklyMin").textContent = `${formatRupiah(minRow.income)} (M${minRow.week || "?"})`;
    }

    // Recent 6 transactions
    const latest = [...rows].reverse().slice(0, 6);
    $("recentTransactionsList").innerHTML = latest.map((r) => {
      const isIn = r.income > 0;
      return `
        <div class="recent-item">
          <div class="recent-left">
            <div class="recent-badge ${isIn ? "in" : "out"}">${isIn ? "↓" : "↑"}</div>
            <div style="min-width:0;">
              <div class="recent-desc" title="${escapeHtml(r.desc)}">${escapeHtml(r.desc)}</div>
              <div class="recent-sub">#${r.rowNo} • ${formatDateID(r.date)} • ${escapeHtml(r.category)}</div>
            </div>
          </div>
          <div class="recent-amount ${isIn ? "in" : "out"}">${isIn ? "+" : "-"}${formatRupiah(isIn ? r.income : r.expense)}</div>
        </div>
      `;
    }).join("");

    // Yearly Summary
    const yrMap = {};
    rows.forEach((r) => {
      const y = r.date?.slice(0, 4) || "Lainnya";
      if (!yrMap[y]) yrMap[y] = { income: 0, expense: 0, count: 0 };
      yrMap[y].income += r.income;
      yrMap[y].expense += r.expense;
      yrMap[y].count++;
    });
    $("yearlySummaryList").innerHTML = Object.entries(yrMap).sort().map(([y, v]) => {
      const net = v.income - v.expense;
      return `
        <div style="padding:12px 14px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-surface);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:0.95rem;">Tahun ${escapeHtml(y)}</strong>
            <span class="cat-pill cat-donasi">${v.count} mutasi</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.81rem;color:var(--income);font-weight:600;">
            <span>Pemasukan</span><span class="tabular">${formatRupiah(v.income)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.81rem;color:var(--expense);font-weight:600;">
            <span>Pengeluaran</span><span class="tabular">${formatRupiah(v.expense)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;border-top:1px dashed var(--border-color);margin-top:6px;padding-top:5px;font-weight:800;">
            <span>Selisih Arus</span><span class="tabular" style="color:${net >= 0 ? "var(--income)" : "var(--expense)"}">${net >= 0 ? "+" : ""}${formatRupiah(net)}</span>
          </div>
        </div>
      `;
    }).join("");
  }

  function getExpenseGroupMap(rows) {
    const map = {};
    rows.filter((r) => r.expense > 0).forEach((r) => {
      const grp = r.expenseGroup || inferExpenseGroup(r);
      if (!map[grp]) map[grp] = { total: 0, count: 0 };
      map[grp].total += r.expense;
      map[grp].count++;
    });
    return map;
  }

  function inferExpenseGroup(r) {
    const d = (r.desc || "").toLowerCase();
    if (d.includes("undan")) return "Pembayaran Tanah (Bpk. Undan)";
    if (d.includes("tuti")) return "Tanah + Bangunan (Ibu Tuti - Rohman)";
    if (d.includes("atk") || d.includes("copy") || d.includes("print") || d.includes("frint")) return "ATK, Print & Fotocopy";
    if (d.includes("pajak") || d.includes("pbb")) return "Pajak Bumi & Bangunan (PBB)";
    return r.category || "Pengeluaran Lainnya";
  }

  /* -------------------------------------------------------------------
     CHARTS (Chart.js)
     ------------------------------------------------------------------- */
  function renderAllCharts() {
    if (typeof Chart === "undefined") return;
    const rows = getLedgerWithBalances();
    const c = getThemeColors();

    Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';
    Chart.defaults.color = c.text;

    renderCashflowChart(rows, c);
    renderIncomeDonut(rows, c);
    renderWeeklyChart(rows, c);
    renderExpenseDonut(rows, c);
  }

  function renderCashflowChart(rows, c) {
    const canvas = $("cashflowChart");
    if (!canvas) return;
    if (cashflowChart) cashflowChart.destroy();

    const monthly = {};
    rows.forEach((r) => {
      const ym = r.date?.slice(0, 7);
      if (!ym) return;
      if (!monthly[ym]) monthly[ym] = { income: 0, expense: 0 };
      monthly[ym].income += r.income;
      monthly[ym].expense += r.expense;
    });

    const keys = Object.keys(monthly).sort();
    const labels = keys.map((ym) => {
      const [y, m] = ym.split("-").map(Number);
      return `${MONTH_NAMES_ID[m - 1]} ${String(y).slice(2)}`;
    });

    let cumInc = 0;
    let cumExp = 0;
    const incData = [];
    const expData = [];
    const balData = [];

    keys.forEach((k) => {
      cumInc += monthly[k].income;
      cumExp += monthly[k].expense;
      if (cashflowMode === "cumulative") {
        incData.push(cumInc);
        expData.push(cumExp);
      } else {
        incData.push(monthly[k].income);
        expData.push(monthly[k].expense);
      }
      balData.push(cumInc - cumExp);
    });

    const isCum = cashflowMode === "cumulative";

    cashflowChart = new Chart(canvas, {
      type: isCum ? "line" : "bar",
      data: {
        labels,
        datasets: [
          {
            label: isCum ? "Kumulatif Pemasukan" : "Pemasukan",
            data: incData,
            backgroundColor: isCum ? c.incomeFill : c.income,
            borderColor: c.income,
            borderWidth: isCum ? 2.5 : 0,
            borderRadius: isCum ? 0 : 6,
            fill: isCum,
            tension: 0.35
          },
          {
            label: isCum ? "Kumulatif Pengeluaran" : "Pengeluaran",
            data: expData,
            backgroundColor: isCum ? c.expenseFill : c.expense,
            borderColor: c.expense,
            borderWidth: isCum ? 2.5 : 0,
            borderRadius: isCum ? 0 : 6,
            fill: isCum,
            tension: 0.35
          },
          {
            type: "line",
            label: "Saldo Berjalan",
            data: balData,
            borderColor: c.gold,
            backgroundColor: c.goldFill,
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: c.gold,
            tension: 0.32,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { size: 11, weight: "600" } }
          },
          tooltip: {
            backgroundColor: "#062c22",
            titleColor: "#f0da8a",
            borderColor: "#d4af37",
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatRupiah(ctx.raw)}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } }
          },
          y: {
            grid: { color: c.grid },
            ticks: {
              font: { size: 11 },
              callback: (v) => formatCompact(v)
            }
          }
        }
      }
    });
  }

  function renderIncomeDonut(rows, c) {
    const canvas = $("incomeDonutChart");
    if (!canvas) return;
    if (incomeDonutChart) incomeDonutChart.destroy();

    const map = {};
    rows.filter((r) => r.income > 0).forEach((r) => {
      map[r.category] = (map[r.category] || 0) + r.income;
    });
    const colorMap = {
      "Kolektif Mingguan": c.blue,
      "Shodaqoh & Infaq": c.income,
      "Donasi Awal": c.gold,
      "Pemasukan Lainnya": c.purple
    };
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);

    incomeDonutChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: entries.map((e) => e[0]),
        datasets: [{
          data: entries.map((e) => e[1]),
          backgroundColor: entries.map((e) => colorMap[e[0]] || c.income),
          borderColor: c.dark ? "#0c241d" : "#fffdf8",
          borderWidth: 3,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#062c22",
            borderColor: "#d4af37",
            borderWidth: 1,
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total ? ((ctx.raw / total) * 100).toFixed(1) : 0;
                return ` ${ctx.label}: ${formatRupiah(ctx.raw)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  function renderWeeklyChart(rows, c) {
    const canvas = $("weeklyChart");
    if (!canvas) return;
    if (weeklyChart) weeklyChart.destroy();

    const weekly = rows
      .filter((r) => r.category === "Kolektif Mingguan" && r.income > 0)
      .sort((a, b) => (a.week || a.id) - (b.week || b.id));

    weeklyChart = new Chart(canvas, {
      type: "line",
      data: {
        labels: weekly.map((w, i) => `M${w.week || i + 1}`),
        datasets: [{
          label: "Kolektif Mingguan",
          data: weekly.map((w) => w.income),
          borderColor: c.income,
          backgroundColor: c.incomeFill,
          borderWidth: 2,
          pointRadius: 2.2,
          pointHoverRadius: 5,
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#062c22",
            titleColor: "#f0da8a",
            borderColor: "#d4af37",
            borderWidth: 1,
            callbacks: {
              title: (items) => {
                const w = weekly[items[0].dataIndex];
                return `Minggu ke-${w.week || items[0].dataIndex + 1} (${formatDateID(w.date)})`;
              },
              label: (ctx) => ` Terkumpul: ${formatRupiah(ctx.raw)}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 12, font: { size: 10.5 } }
          },
          y: {
            grid: { color: c.grid },
            ticks: { callback: (v) => formatCompact(v), font: { size: 10.5 } }
          }
        }
      }
    });
  }

  function renderExpenseDonut(rows, c) {
    const canvas = $("expenseDonutChart");
    if (!canvas) return;
    if (expenseDonutChart) expenseDonutChart.destroy();

    const map = getExpenseGroupMap(rows);
    const entries = Object.entries(map).sort((a, b) => b[1].total - a[1].total);
    const palette = ["#b43e3e", "#d97706", "#7a42ad", "#0f766e", "#64748b"];

    expenseDonutChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: entries.map((e) => e[0]),
        datasets: [{
          data: entries.map((e) => e[1].total),
          backgroundColor: entries.map((_, i) => palette[i % palette.length]),
          borderColor: c.dark ? "#0c241d" : "#fffdf8",
          borderWidth: 3,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#062c22",
            borderColor: "#d4af37",
            borderWidth: 1,
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total ? ((ctx.raw / total) * 100).toFixed(1) : 0;
                return ` ${ctx.label}: ${formatRupiah(ctx.raw)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  /* -------------------------------------------------------------------
     RENDER LEDGER TABLE
     ------------------------------------------------------------------- */
  function getFilteredLedger(allRows) {
    const q = $("searchInput").value.trim().toLowerCase();
    const type = $("filterType").value;
    const cat = $("filterCategory").value;
    const period = $("filterPeriod").value;
    const sortBy = $("sortBy").value;

    let filtered = allRows.filter((r) => {
      if (type === "income" && r.income <= 0) return false;
      if (type === "expense" && r.expense <= 0) return false;
      if (cat !== "all" && r.category !== cat) return false;
      if (period !== "all") {
        if (!r.date || !r.date.startsWith(period)) return false;
      }
      if (q) {
        const hay = `${r.rowNo} ${r.date} ${formatDateID(r.date)} ${r.desc} ${r.category} ${r.income} ${r.expense}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorters = {
      id_asc: (a, b) => a.rowNo - b.rowNo,
      id_desc: (a, b) => b.rowNo - a.rowNo,
      date_asc: (a, b) => (a.date || "").localeCompare(b.date || "") || a.rowNo - b.rowNo,
      date_desc: (a, b) => (b.date || "").localeCompare(a.date || "") || b.rowNo - a.rowNo,
      amount_desc: (a, b) => Math.max(b.income, b.expense) - Math.max(a.income, a.expense)
    };
    filtered.sort(sorters[sortBy] || sorters.id_asc);

    return filtered;
  }

  function renderLedger(allRows) {
    const auditRows = allRows.filter((r) => r.rawDate);
    $("auditCountBtn").textContent = auditRows.length;
    $("auditBannerCount").textContent = auditRows.length;
    $("auditInlineBanner").classList.toggle("hidden", auditRows.length === 0);

    const filtered = getFilteredLedger(allRows);
    let fInc = 0;
    let fExp = 0;
    filtered.forEach((r) => { fInc += r.income; fExp += r.expense; });
    const fNet = fInc - fExp;

    $("showingCount").textContent = filtered.length;
    $("filteredIncome").textContent = formatRupiah(fInc);
    $("filteredExpense").textContent = formatRupiah(fExp);
    $("filteredNet").textContent = formatRupiah(fNet);

    // Table density class
    $("ledgerTable").classList.toggle("compact", density === "compact");

    // Pagination
    const total = filtered.length;
    const perPage = pageSize === "all" ? Math.max(1, total) : Number(pageSize);
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * perPage;
    const pageRows = filtered.slice(start, start + perPage);

    const tbody = $("ledgerTableBody");
    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">Tidak ada transaksi yang cocok dengan filter pencarian.</div></td></tr>`;
    } else {
      tbody.innerHTML = pageRows.map((r) => {
        const auditIcon = r.rawDate
          ? `<span class="date-audit-badge" title="Di file Excel tertulis: ${escapeHtml(r.rawDate)}">!</span>`
          : "";
        return `
          <tr>
            <td class="no-cell">${r.rowNo}</td>
            <td class="date-cell">${formatDateID(r.date)}${auditIcon}</td>
            <td><strong>${escapeHtml(r.desc)}</strong></td>
            <td><span class="cat-pill ${getCategoryClass(r.category)}">${escapeHtml(r.category)}</span></td>
            <td class="num-cell in-cell">${r.income > 0 ? formatRupiah(r.income, false) : '<span style="color:var(--text-muted);font-weight:400;">—</span>'}</td>
            <td class="num-cell out-cell">${r.expense > 0 ? formatRupiah(r.expense, false) : '<span style="color:var(--text-muted);font-weight:400;">—</span>'}</td>
            <td class="num-cell bal-cell">${formatRupiah(r.runningBalance, false)}</td>
            <td class="text-center no-print">
              <div class="row-actions">
                <button type="button" class="row-btn" title="Edit transaksi" data-edit-id="${r.id}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button type="button" class="row-btn delete" title="Hapus transaksi" data-del-id="${r.id}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }

    // Footer totals (filtered if filtered, else grand total)
    const isFiltered = filtered.length !== allRows.length;
    $("ledgerFooterLabel").textContent = isFiltered
      ? `SUB TOTAL (${filtered.length} BARIS HASIL FILTER)`
      : `SUB TOTAL (SELURUH ${allRows.length} BARIS BUKU BESAR)`;
    $("ledgerFooterIncome").textContent = formatRupiah(fInc);
    $("ledgerFooterExpense").textContent = formatRupiah(fExp);
    $("ledgerFooterBalance").textContent = formatRupiah(fNet);

    // Pagination UI
    $("paginationInfo").textContent = total === 0
      ? "0 data"
      : `Menampilkan ${start + 1}–${Math.min(start + perPage, total)} dari ${total} data (Halaman ${currentPage}/${totalPages})`;

    const btns = [];
    if (totalPages > 1) {
      btns.push(`<button type="button" class="btn btn-outline btn-sm" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>← Prev</button>`);
      for (let p = 1; p <= totalPages; p++) {
        if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
          btns.push(`<button type="button" class="btn ${p === currentPage ? "btn-emerald" : "btn-outline"} btn-sm" data-page="${p}">${p}</button>`);
        } else if (Math.abs(p - currentPage) === 2) {
          btns.push(`<span style="padding:0 4px;color:var(--text-muted);">…</span>`);
        }
      }
      btns.push(`<button type="button" class="btn btn-outline btn-sm" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Next →</button>`);
    }
    $("pageButtons").innerHTML = btns.join("");
  }

  /* -------------------------------------------------------------------
     RENDER ANALYTICS TAB (DONORS, EXPENSE GROUPS, WEEKLY RECAP)
     ------------------------------------------------------------------- */
  function renderAnalytics(allRows, stats) {
    // Donor Leaderboard (exclude weekly collective)
    const dq = $("donorSearchInput").value.trim().toLowerCase();
    const donorMap = {};
    allRows.filter((r) => r.income > 0 && r.category !== "Kolektif Mingguan").forEach((r) => {
      const name = r.donorGroup || r.desc;
      if (!donorMap[name]) donorMap[name] = { total: 0, count: 0, lastDate: r.date };
      donorMap[name].total += r.income;
      donorMap[name].count++;
      if (r.date > donorMap[name].lastDate) donorMap[name].lastDate = r.date;
    });

    const donors = Object.entries(donorMap)
      .filter(([name]) => !dq || name.toLowerCase().includes(dq))
      .sort((a, b) => b[1].total - a[1].total);

    $("donorLeaderboard").innerHTML = donors.length
      ? donors.map(([name, info], idx) => {
          const rankClass = idx === 0 ? "top-1" : idx === 1 ? "top-2" : idx === 2 ? "top-3" : "";
          return `
            <div class="leader-item">
              <div class="leader-rank ${rankClass}">${idx + 1}</div>
              <div class="leader-info">
                <div class="leader-name" title="${escapeHtml(name)}">${escapeHtml(name)}</div>
                <div class="leader-meta">${info.count}x kontribusi • Terakhir ${formatDateID(info.lastDate)}</div>
              </div>
              <div class="leader-amount">${formatRupiah(info.total)}</div>
            </div>
          `;
        }).join("")
      : `<div class="empty-state">Tidak ditemukan donatur dengan kata kunci tersebut.</div>`;

    // Expense group detail list
    const expMap = getExpenseGroupMap(allRows);
    const palette = ["#b43e3e", "#d97706", "#7a42ad", "#0f766e", "#64748b"];
    $("expenseGroupDetailList").innerHTML = Object.entries(expMap)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([grp, info], idx) => {
        const pct = stats.totalExpense > 0 ? (info.total / stats.totalExpense) * 100 : 0;
        const color = palette[idx % palette.length];
        return `
          <div class="breakdown-item">
            <div class="breakdown-row">
              <span class="breakdown-name">
                <span class="color-dot" style="background:${color}"></span>
                ${escapeHtml(grp)} <span style="font-size:0.75rem;color:var(--text-muted);font-weight:500;">(${info.count} transaksi)</span>
              </span>
              <span class="breakdown-val">${formatRupiah(info.total)} <span style="font-weight:500;font-size:0.74rem;color:var(--text-muted);">(${pct.toFixed(1)}%)</span></span>
            </div>
            <div class="breakdown-bar"><span style="width:${pct}%;background:${color};"></span></div>
          </div>
        `;
      }).join("");

    // Weekly Recap Table
    const wq = $("weeklySearchInput").value.trim().toLowerCase();
    const avg = stats.weeklyRows.length
      ? stats.weeklyRows.reduce((s, w) => s + w.income, 0) / stats.weeklyRows.length
      : 0;

    const wFiltered = [...stats.weeklyRows]
      .sort((a, b) => (a.week || a.id) - (b.week || b.id))
      .filter((w) => !wq || `minggu ${w.week} ${w.desc} ${formatDateID(w.date)}`.toLowerCase().includes(wq));

    $("weeklyTableBody").innerHTML = wFiltered.map((w, i) => {
      const diff = avg > 0 ? ((w.income - avg) / avg) * 100 : 0;
      const above = diff >= 0;
      return `
        <tr>
          <td class="no-cell"><strong>${w.week || i + 1}</strong></td>
          <td class="date-cell">${formatDateID(w.date)}</td>
          <td>${escapeHtml(w.desc)}</td>
          <td class="num-cell in-cell">${formatRupiah(w.income)}</td>
          <td class="num-cell" style="color:${above ? "var(--income)" : "var(--text-muted)"};font-size:0.8rem;">
            ${above ? "▲ +" : "▼ "}${diff.toFixed(0)}%
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="5"><div class="empty-state">Tidak ada data minggu yang cocok.</div></td></tr>`;
  }

  /* -------------------------------------------------------------------
     FULL RENDER
     ------------------------------------------------------------------- */
  function renderAll() {
    const allRows = getLedgerWithBalances();
    const stats = getSummaryStats(allRows);
    populateFilterOptions(allRows);
    renderBrandAndSettings();
    renderDashboard(allRows, stats);
    renderLedger(allRows);
    renderAnalytics(allRows, stats);
    renderAllCharts();
  }

  /* -------------------------------------------------------------------
     TRANSACTION MODAL (ADD / EDIT / DELETE)
     ------------------------------------------------------------------- */
  function setModalType(type, preferredCategory = null) {
    currentModalType = type;
    const btnIn = $("typeBtnIncome");
    const btnEx = $("typeBtnExpense");
    btnIn.className = `type-option${type === "income" ? " active-income" : ""}`;
    btnEx.className = `type-option${type === "expense" ? " active-expense" : ""}`;

    const cats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    $("txCategory").innerHTML = cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    if (preferredCategory && cats.includes(preferredCategory)) {
      $("txCategory").value = preferredCategory;
    }
    toggleWeekField();
  }

  function toggleWeekField() {
    const show = currentModalType === "income" && $("txCategory").value === "Kolektif Mingguan";
    $("txWeekGroup").classList.toggle("hidden", !show);
  }

  function openAddModal() {
    $("txEditId").value = "";
    $("txModalTitle").textContent = "Catat Transaksi Baru";
    $("btnSaveTx").textContent = "Simpan Transaksi";
    $("txDate").value = new Date().toISOString().slice(0, 10);
    $("txDesc").value = "";
    $("txAmount").value = "";
    $("txWeek").value = "";
    $("txAmountPreview").textContent = "Rp 0";
    setModalType("income");
    $("txModalBackdrop").classList.remove("hidden");
  }

  function openEditModal(id) {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    $("txEditId").value = String(tx.id);
    $("txModalTitle").textContent = "Edit Transaksi";
    $("btnSaveTx").textContent = "Perbarui Transaksi";
    $("txDate").value = tx.date || "";
    $("txDesc").value = tx.desc || "";
    const isInc = (Number(tx.income) || 0) > 0;
    const amt = isInc ? tx.income : tx.expense;
    $("txAmount").value = amt;
    $("txAmountPreview").textContent = formatRupiah(amt);
    $("txWeek").value = tx.week || "";
    setModalType(isInc ? "income" : "expense", tx.category);
    $("txModalBackdrop").classList.remove("hidden");
  }

  function closeTxModal() {
    $("txModalBackdrop").classList.add("hidden");
  }

  function handleSaveTx(e) {
    e.preventDefault();
    const editId = $("txEditId").value ? Number($("txEditId").value) : null;
    const date = $("txDate").value;
    const desc = $("txDesc").value.trim();
    const category = $("txCategory").value;
    const amount = Number($("txAmount").value);
    const weekInput = $("txWeek").value ? Number($("txWeek").value) : null;

    if (!date || !desc || !(amount > 0)) {
      showToast("Mohon lengkapi tanggal, keterangan, dan nominal valid.", true);
      return;
    }

    const income = currentModalType === "income" ? Math.round(amount) : 0;
    const expense = currentModalType === "expense" ? Math.round(amount) : 0;
    let week = null;
    if (category === "Kolektif Mingguan") {
      if (weekInput) {
        week = weekInput;
      } else {
        const m = desc.match(/\((\d+)\)/);
        if (m) week = Number(m[1]);
        else {
          const maxW = Math.max(0, ...transactions.map((t) => t.week || 0));
          week = maxW + 1;
        }
      }
    }

    if (editId !== null) {
      const idx = transactions.findIndex((t) => t.id === editId);
      if (idx !== -1) {
        transactions[idx] = {
          ...transactions[idx],
          date,
          desc,
          category,
          income,
          expense,
          week,
          rawDate: undefined,
          donorGroup: income > 0 && category !== "Kolektif Mingguan" ? desc : undefined,
          expenseGroup: expense > 0 ? inferExpenseGroup({ desc, category }) : undefined
        };
        saveTransactions();
        showToast("Transaksi berhasil diperbarui.");
      }
    } else {
      const maxId = transactions.reduce((m, t) => Math.max(m, t.id), 0);
      transactions.push({
        id: maxId + 1,
        date,
        desc,
        category,
        income,
        expense,
        week,
        donorGroup: income > 0 && category !== "Kolektif Mingguan" ? desc : undefined,
        expenseGroup: expense > 0 ? inferExpenseGroup({ desc, category }) : undefined
      });
      saveTransactions();
      showToast("Transaksi baru berhasil dicatat ke buku besar!");
    }

    closeTxModal();
    renderAll();
  }

  function handleDeleteTx(id) {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    if (!confirm(`Hapus transaksi "${tx.desc}"? Saldo akan otomatis dihitung ulang.`)) return;
    transactions = transactions.filter((t) => t.id !== id);
    saveTransactions();
    renderAll();
    showToast("Transaksi dihapus & saldo diperbarui.");
  }

  /* -------------------------------------------------------------------
     AUDIT MODAL
     ------------------------------------------------------------------- */
  function openAuditModal() {
    const allRows = getLedgerWithBalances();
    const auditRows = allRows.filter((r) => r.rawDate);
    $("auditModalBody").innerHTML = auditRows.length
      ? auditRows.map((r) => `
          <tr>
            <td class="no-cell">${r.rowNo}</td>
            <td><code>${escapeHtml(r.rawDate)}</code></td>
            <td><strong>${formatDateID(r.date)}</strong></td>
            <td>${escapeHtml(r.desc)}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="4" class="empty-state">Semua format tanggal sudah bersih!</td></tr>`;
    $("auditModalBackdrop").classList.remove("hidden");
  }

  /* -------------------------------------------------------------------
     PRINT REPORT & EXPORT (CSV / JSON)
     ------------------------------------------------------------------- */
  function prepareAndPrintReport() {
    const period = $("printPeriodSelect").value || "all";
    const allRows = getLedgerWithBalances();
    const rows = period === "all"
      ? allRows
      : allRows.filter((r) => r.date && r.date.startsWith(period));

    let inc = 0;
    let exp = 0;
    rows.forEach((r) => { inc += r.income; exp += r.expense; });
    const bal = inc - exp;

    $("printTitle").textContent = meta.subtitle.toUpperCase();
    $("printMasjidName").textContent = meta.masjidName.toUpperCase();
    $("printAddress").textContent = meta.address;
    $("printPeriodLabel").textContent = `Periode Laporan: ${formatPeriodLabel(period)} (${rows.length} transaksi)`;

    $("printTotalIncome").textContent = formatRupiah(inc);
    $("printTotalExpense").textContent = formatRupiah(exp);
    $("printTotalBalance").textContent = formatRupiah(bal);

    $("printTableBody").innerHTML = rows.map((r) => `
      <tr>
        <td style="text-align:center;">${r.rowNo}</td>
        <td style="white-space:nowrap;">${formatDateID(r.date)}</td>
        <td>${escapeHtml(r.desc)}</td>
        <td style="text-align:right;white-space:nowrap;">${r.income > 0 ? formatRupiah(r.income, false) : ""}</td>
        <td style="text-align:right;white-space:nowrap;">${r.expense > 0 ? formatRupiah(r.expense, false) : ""}</td>
        <td style="text-align:right;white-space:nowrap;font-weight:bold;">${formatRupiah(r.runningBalance, false)}</td>
      </tr>
    `).join("");

    $("printFootIncome").textContent = formatRupiah(inc, false);
    $("printFootExpense").textContent = formatRupiah(exp, false);
    $("printFootBalance").textContent = formatRupiah(bal, false);

    $("printSigKetua").textContent = meta.ketua || "______________________";
    $("printSigSekretaris").textContent = meta.sekretaris || "______________________";
    $("printSigBendahara").textContent = meta.bendahara || "______________________";

    window.print();
  }

  function exportCsv() {
    const rows = getLedgerWithBalances();
    const header = ["No", "Tanggal", "Keterangan", "Kategori", "Pemasukan (Rp)", "Pengeluaran (Rp)", "Total Saldo (Rp)"];
    const lines = [
      header.join(","),
      ...rows.map((r) => [
        r.rowNo,
        r.date,
        `"${String(r.desc).replace(/"/g, '""')}"`,
        `"${String(r.category).replace(/"/g, '""')}"`,
        r.income,
        r.expense,
        r.runningBalance
      ].join(","))
    ];

    const stats = getSummaryStats(rows);
    lines.push(`"SUB TOTAL","","","",${stats.totalIncome},${stats.totalExpense},${stats.balance}`);

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, `Buku-Besar-MJNH-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast("File CSV berhasil diunduh (siap buka di Excel).");
  }

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      meta,
      transactions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadBlob(blob, `Backup-Buku-Besar-MJNH-${new Date().toISOString().slice(0, 10)}.json`);
    showToast("Backup JSON berhasil disimpan.");
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data.transactions) || data.transactions.length === 0) {
          throw new Error("Format JSON tidak valid");
        }
        transactions = data.transactions;
        if (data.meta) meta = { ...DEFAULT_META, ...data.meta };
        saveTransactions();
        saveMeta();
        renderAll();
        showToast(`Berhasil memulihkan ${transactions.length} transaksi!`);
      } catch {
        showToast("File JSON tidak valid atau rusak.", true);
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      showToast("Ukuran logo maksimal 1,5 MB.", true);
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      meta.customLogo = String(reader.result);
      saveMeta();
      renderBrandAndSettings();
      showToast("Logo masjid berhasil diperbarui!");
    };
    reader.readAsDataURL(file);
  }

  /* -------------------------------------------------------------------
     TAB SWITCHING
     ------------------------------------------------------------------- */
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const isAct = btn.dataset.tab === tabName;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    // Resize charts gracefully when switching back to dashboard/analytics
    setTimeout(() => {
      if (tabName === "dashboard") {
        cashflowChart?.resize();
        incomeDonutChart?.resize();
        weeklyChart?.resize();
      } else if (tabName === "analytics") {
        expenseDonutChart?.resize();
      }
    }, 60);
  }

  /* -------------------------------------------------------------------
     EVENT LISTENERS
     ------------------------------------------------------------------- */
  function bindEvents() {
    // Theme toggle
    $("btnToggleTheme").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(cur, true);
    });

    // Tabs
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("btnGoToLedger").addEventListener("click", () => switchTab("ledger"));

    // Modals
    $("btnOpenAddModal").addEventListener("click", openAddModal);
    $("btnAddFromLedger").addEventListener("click", openAddModal);
    $("btnCloseTxModal").addEventListener("click", closeTxModal);
    $("btnCancelTxModal").addEventListener("click", closeTxModal);
    $("txModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("txModalBackdrop")) closeTxModal();
    });

    $("typeBtnIncome").addEventListener("click", () => setModalType("income"));
    $("typeBtnExpense").addEventListener("click", () => setModalType("expense"));
    $("txCategory").addEventListener("change", toggleWeekField);
    $("txAmount").addEventListener("input", (e) => {
      $("txAmountPreview").textContent = formatRupiah(e.target.value || 0);
    });
    $("txForm").addEventListener("submit", handleSaveTx);

    // Audit modal
    $("btnShowAudit").addEventListener("click", openAuditModal);
    $("btnCloseAuditModal").addEventListener("click", () => $("auditModalBackdrop").classList.add("hidden"));
    $("btnOkAuditModal").addEventListener("click", () => $("auditModalBackdrop").classList.add("hidden"));
    $("auditModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("auditModalBackdrop")) $("auditModalBackdrop").classList.add("hidden");
    });

    // Cashflow mode toggle
    $("cashflowToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-mode]");
      if (!btn) return;
      cashflowMode = btn.dataset.mode;
      $("cashflowToggle").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      renderCashflowChart(getLedgerWithBalances(), getThemeColors());
    });

    // Ledger filters
    ["searchInput", "filterType", "filterCategory", "filterPeriod", "sortBy"].forEach((id) => {
      const el = $(id);
      el.addEventListener(id === "searchInput" ? "input" : "change", () => {
        currentPage = 1;
        renderLedger(getLedgerWithBalances());
      });
    });

    $("btnResetFilters").addEventListener("click", () => {
      $("searchInput").value = "";
      $("filterType").value = "all";
      $("filterCategory").value = "all";
      $("filterPeriod").value = "all";
      $("sortBy").value = "id_asc";
      currentPage = 1;
      renderLedger(getLedgerWithBalances());
    });

    $("densityToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-density]");
      if (!btn) return;
      density = btn.dataset.density;
      $("densityToggle").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      renderLedger(getLedgerWithBalances());
    });

    $("pageSizeSelect").addEventListener("change", (e) => {
      pageSize = e.target.value === "all" ? "all" : Number(e.target.value);
      currentPage = 1;
      renderLedger(getLedgerWithBalances());
    });

    // Pagination clicks
    $("pageButtons").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-page]");
      if (!btn || btn.disabled) return;
      currentPage = Number(btn.dataset.page);
      renderLedger(getLedgerWithBalances());
      document.querySelector(".table-wrap")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    // Row edit/delete delegation
    $("ledgerTableBody").addEventListener("click", (e) => {
      const editBtn = e.target.closest("button[data-edit-id]");
      if (editBtn) {
        openEditModal(Number(editBtn.dataset.editId));
        return;
      }
      const delBtn = e.target.closest("button[data-del-id]");
      if (delBtn) {
        handleDeleteTx(Number(delBtn.dataset.delId));
      }
    });

    // Analytics search
    $("donorSearchInput").addEventListener("input", () => {
      const rows = getLedgerWithBalances();
      renderAnalytics(rows, getSummaryStats(rows));
    });
    $("weeklySearchInput").addEventListener("input", () => {
      const rows = getLedgerWithBalances();
      renderAnalytics(rows, getSummaryStats(rows));
    });

    // Print & Exports
    $("btnPrintHero").addEventListener("click", prepareAndPrintReport);
    $("btnPrintReport").addEventListener("click", prepareAndPrintReport);
    $("btnExportCsv").addEventListener("click", exportCsv);
    $("btnExportCsvQuick").addEventListener("click", exportCsv);
    $("btnExportJson").addEventListener("click", exportJson);
    $("importJsonInput").addEventListener("change", handleImportJson);

    // Reset data
    $("btnResetData").addEventListener("click", () => {
      if (!confirm("Kembalikan seluruh data ke 136 transaksi asli Excel (PP-MJNH)? Perubahan lokal akan ditimpa.")) return;
      transactions = structuredClone(INITIAL_TRANSACTIONS);
      saveTransactions();
      renderAll();
      showToast("Data berhasil dikembalikan ke file Excel asli (136 transaksi).");
    });

    // Settings Form
    $("logoUploadInput").addEventListener("change", handleLogoUpload);
    $("btnClearLogo").addEventListener("click", () => {
      meta.customLogo = null;
      saveMeta();
      renderBrandAndSettings();
      showToast("Logo dikembalikan ke emblem default.");
    });

    $("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      meta.masjidName = $("metaMasjidName").value.trim() || DEFAULT_META.masjidName;
      meta.subtitle = $("metaSubtitle").value.trim() || DEFAULT_META.subtitle;
      meta.address = $("metaAddress").value.trim() || DEFAULT_META.address;
      meta.ketua = $("metaKetua").value.trim();
      meta.sekretaris = $("metaSekretaris").value.trim();
      meta.bendahara = $("metaBendahara").value.trim();
      saveMeta();
      renderBrandAndSettings();
      showToast("Pengaturan identitas masjid berhasil disimpan!");
    });

    // Escape closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeTxModal();
        $("auditModalBackdrop").classList.add("hidden");
      }
    });
  }

  /* -------------------------------------------------------------------
     INITIALIZE APP
     ------------------------------------------------------------------- */
  function init() {
    defaultEmblemSvg = $("brandEmblem").innerHTML;
    loadState();
    updateLiveDate();
    rotateQuote();
    setInterval(rotateQuote, 9000);
    bindEvents();
    renderAll();

    // Ensure Chart.js renders once deferred script finishes
    if (typeof Chart === "undefined") {
      window.addEventListener("load", () => renderAllCharts());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
