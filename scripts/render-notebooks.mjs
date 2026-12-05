import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const notebooks = [
  ["tabular", "Phần 1 · Dữ liệu bảng (Coupon Recommendation)"],
  ["text", "Phần 2 · Dữ liệu văn bản (UIT-VSFC Sentiment)"],
  ["optional", "Phần 3 · Chuỗi thời gian (UCI Air Quality NO₂)"],
];
const text = (value = []) => (Array.isArray(value) ? value.join("") : value);
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function inlineMarkdown(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>'
    );
}

function markdown(source, headingIds = []) {
  const lines = text(source).replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inList = false;
  let headingIndex = 0;

  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Markdown table support
    if (
      line.trim().startsWith("|") &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])
    ) {
      closeList();
      const parseRow = (row) =>
        row
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 1; // skip separator
      const rows = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
        i += 1;
        rows.push(parseRow(lines[i]));
      }
      out.push(
        `<div class="rich"><table><thead><tr>${headers
          .map((h) => `<th>${inlineMarkdown(h)}</th>`)
          .join("")}</tr></thead><tbody>${rows
          .map(
            (r) =>
              `<tr>${r.map((c) => `<td>${inlineMarkdown(c)}</td>`).join("")}</tr>`
          )
          .join("")}</tbody></table></div>`
      );
      continue;
    }

    if (/^#{1,6}\s/.test(line)) {
      closeList();
      const m = line.match(/^(#+)\s+(.*)/);
      const id = headingIds[headingIndex++];
      out.push(
        `<h${m[1].length}${id ? ` id="${id}"` : ""}>${inlineMarkdown(m[2])}</h${m[1].length}>`
      );
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${inlineMarkdown(line.replace(/^[-*+]\s+/, ""))}</li>`);
      continue;
    }
    if (!line.trim()) {
      closeList();
      continue;
    }
    closeList();
    out.push(`<p>${inlineMarkdown(line)}</p>`);
  }
  closeList();
  return out.join("");
}

function slugify(value) {
  return (
    String(value)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}

function output(item) {
  if (item.output_type === "stream") {
    const lines = text(item.text).split(/\r?\n/);
    const captions = lines.filter((line) => /^\s*Caption:/i.test(line));
    const rest = lines
      .filter((line) => !/^\s*Caption:/i.test(line))
      .join("\n")
      .trim();
    return `${captions
      .map(
        (line) =>
          `<aside class="insight"><span>Nhận xét thực nghiệm</span><p>${esc(
            line.replace(/^\s*Caption:\s*/i, "")
          )}</p></aside>`
      )
      .join("")}${rest ? `<pre class="output">${esc(rest)}</pre>` : ""}`;
  }
  if (item.output_type === "error")
    return `<pre class="output error">${esc((item.traceback || []).join("\n"))}</pre>`;
  const data = item.data || {};
  if (data["image/png"])
    return `<figure class="plot-wrap"><img class="plot" src="data:image/png;base64,${data["image/png"]}" alt="Biểu đồ kết quả notebook" loading="lazy"></figure>`;
  if (data["image/jpeg"])
    return `<figure class="plot-wrap"><img class="plot" src="data:image/jpeg;base64,${data["image/jpeg"]}" alt="Biểu đồ kết quả notebook" loading="lazy"></figure>`;
  if (data["text/html"]) return `<div class="rich">${text(data["text/html"])}</div>`;
  if (data["text/plain"]) return `<pre class="output">${esc(text(data["text/plain"]))}</pre>`;
  return "";
}

function render(slug, title, cells) {
  let headingIndex = 0;
  const headingsByCell = new Map();
  const toc = [];
  cells.forEach((cell, cellIndex) => {
    if (cell.cell_type !== "markdown") return;
    const headings = [];
    text(cell.source)
      .split(/\r?\n/)
      .forEach((line) => {
        const match = line.match(/^(#{1,4})\s+(.*)/);
        if (!match) return;
        const clean = match[2].replace(/[*`]/g, "");
        const id = `${slugify(clean)}-${headingIndex++}`;
        headings.push(id);
        toc.push({ id, label: clean, level: match[1].length });
      });
    headingsByCell.set(cellIndex, headings);
  });

  const body = cells
    .map((cell, cellIndex) => {
      if (cell.cell_type === "markdown")
        return `<section class="markdown">${markdown(
          cell.source,
          headingsByCell.get(cellIndex)
        )}</section>`;
      if (cell.cell_type !== "code") return "";
      const outputs = (cell.outputs || []).map(output).join("");
      const emptyNotice =
        outputs || cell.execution_count !== null
          ? ""
          : `<div class="pending"><strong>Chưa có đầu ra lưu sẵn</strong><span>Chạy ô này trong Jupyter/Colab và lưu lại để hiển thị kết quả tại đây.</span></div>`;
      return `<section class="cell"><div class="input"><span>In [${cell.execution_count ?? " "}]</span><pre><code>${esc(
        text(cell.source)
      )}</code></pre></div><div class="outputs">${outputs || emptyNotice}</div></section>`;
    })
    .join("\n");

  const tocHtml = toc
    .filter((item) => item.level <= 3)
    .map(
      (item) =>
        `<a class="toc-level-${item.level}" href="#${item.id}">${esc(item.label)}</a>`
    )
    .join("");

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="description" content="Notebook đã thực thi: ${esc(title)}" />
  <title>${esc(title)} | Nhóm G5</title>
  <style>
    :root{--ink:#0f172a;--soft-ink:#334155;--muted:#64748b;--blue:#2546c7;--teal:#0f766e;--line:#e2e8f0;--paper:#fff;--bg:#f6f8fc;--soft:#e9effd;--shadow:0 10px 28px rgba(15,23,42,.06)}
    *{box-sizing:border-box}
    html{scroll-behavior:smooth;scroll-padding-top:86px}
    body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.68 "Inter",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
    .bar{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.92);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
    .bar>div{width:min(1440px,calc(100% - 36px));min-height:66px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:8px 0}
    .brand-group{display:flex;align-items:center;gap:12px;min-width:0}
    .brand{color:var(--ink);font-weight:800;text-decoration:none;white-space:nowrap}
    .brand:hover{color:var(--blue)}
    .doc-pill{padding:4px 10px;border-radius:999px;background:var(--soft);color:var(--blue);font-size:.8rem;font-weight:750;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .bar-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .bar a.btn,.bar button{font:inherit;font-size:.86rem;color:var(--blue);font-weight:700;text-decoration:none;border:1px solid #cbd7ee;background:#fff;border-radius:10px;padding:7px 12px;cursor:pointer;transition:.16s ease}
    .bar a.btn:hover,.bar button:hover{background:var(--soft);border-color:#9db4ea}
    .bar a.btn.primary{background:var(--teal);border-color:var(--teal);color:#fff}
    .bar a.btn.primary:hover{background:#0b5d57}
    .page{width:min(1440px,calc(100% - 36px));margin:auto;display:grid;grid-template-columns:255px minmax(0,1fr);gap:26px;padding:24px 0 70px}
    .toc{position:sticky;top:86px;align-self:start;max-height:calc(100vh - 106px);overflow:auto;padding:16px 12px;background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow)}
    .toc-title{margin:0 10px 10px;color:var(--muted);font-size:.72rem;font-weight:850;letter-spacing:.1em;text-transform:uppercase}
    .toc a{display:block;padding:6px 10px;border-radius:8px;color:var(--soft-ink);font-size:.85rem;line-height:1.4;text-decoration:none;transition:.14s ease}
    .toc a:hover{background:var(--soft);color:var(--blue)}
    .toc-level-1{font-weight:800;color:var(--ink)!important}
    .toc-level-3{padding-left:22px!important;color:var(--muted)!important;font-size:.82rem!important}
    .report{min-width:0}
    .markdown,.cell{margin:0 0 18px;background:var(--paper);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
    .markdown{padding:clamp(18px,3vw,30px)}
    .markdown h1{font-size:clamp(1.75rem,3.4vw,2.6rem);line-height:1.15;letter-spacing:-.03em;margin:0 0 14px}
    .markdown h2{margin:8px 0 12px;padding-bottom:9px;border-bottom:1px solid var(--line);font-size:clamp(1.25rem,2.2vw,1.65rem);letter-spacing:-.02em}
    .markdown h3{margin:18px 0 8px;font-size:1.08rem}
    .markdown p{margin:10px 0;color:var(--soft-ink)}
    .markdown li{margin:5px 0;color:var(--soft-ink)}
    .markdown code{background:#eef2f7;padding:2px 6px;border-radius:5px;font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-size:.88em}
    .cell{scroll-margin-top:86px;transition:border-color .16s ease}
    .cell:hover{border-color:#c6d4ee}
    .input{display:grid;grid-template-columns:66px minmax(0,1fr);background:#0f172a;color:#e2e8f0;border-bottom:1px solid #1e293b}
    .input span{padding:15px 8px;color:#93c5fd;font:12px "JetBrains Mono",ui-monospace,monospace;text-align:right;user-select:none}
    .input pre,.output{margin:0;padding:15px 18px;overflow:auto;font:12.5px/1.55 "JetBrains Mono",ui-monospace,SFMono-Regular,Consolas,monospace;tab-size:4}
    .input pre{max-height:440px}
    .input code{white-space:pre}
    .outputs{min-width:0}
    .outputs:empty{display:none}
    .output{white-space:pre-wrap;overflow-wrap:anywhere;color:#334155;background:#fafcff}
    .error{color:#b91c1c;background:#fef2f2}
    .plot-wrap{margin:0;padding:16px 14px;text-align:center;background:#fff}
    .plot{display:block;width:auto;max-width:min(100%,1060px);max-height:76vh;height:auto;object-fit:contain;margin:0 auto;border-radius:8px;cursor:zoom-in;transition:transform .16s ease}
    .plot:hover{transform:scale(1.006)}
    .rich{max-width:100%;max-height:560px;overflow:auto;padding:14px 18px}
    .rich table{width:max-content;min-width:65%;max-width:100%;border-collapse:separate;border-spacing:0;font-size:.87rem}
    .rich th,.rich td{padding:8px 12px;border:0;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}
    .rich th{position:sticky;top:0;background:#edf2fb!important;color:#334155;font-size:.74rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;z-index:1}
    .rich tbody tr:nth-child(even){background:#f8faff}
    .insight{margin:14px 18px;padding:14px 18px;border:1px solid #b9e2da;border-left:5px solid var(--teal);border-radius:12px;background:linear-gradient(110deg,#effaf7,#f9fffd)}
    .insight span{display:block;margin-bottom:4px;color:var(--teal);font-size:.7rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase}
    .insight p{margin:0;color:#134e4a;font-size:.94rem;font-weight:600;line-height:1.55}
    .pending{display:grid;gap:3px;margin:14px 18px;padding:14px 16px;border-radius:11px;background:#fff8e8;border:1px solid #f0d9a4;color:#765516;font-size:.88rem}
    .code-hidden .input{display:none}
    .lightbox{position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(15,23,42,.85);backdrop-filter:blur(6px);cursor:zoom-out}
    .lightbox.open{display:flex}
    .lightbox img{max-width:95vw;max-height:92vh;border-radius:10px;background:#fff;padding:8px;box-shadow:0 24px 60px rgba(0,0,0,.4)}
    footer{padding:18px 0;color:var(--muted);font-size:.84rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px}
    footer a{color:var(--blue);font-weight:700;text-decoration:none}
    @media(max-width:920px){.page{grid-template-columns:1fr;gap:14px;padding-top:16px}.toc{position:relative;top:auto;max-height:none;display:flex;gap:6px;overflow:auto;white-space:nowrap;padding:10px}.toc-title{display:none}.toc a{flex:0 0 auto}.toc-level-3{padding-left:10px!important}}
    @media(max-width:620px){.bar>div,.page{width:calc(100% - 20px)}.doc-pill{display:none}.input{grid-template-columns:44px minmax(0,1fr)}.input span{padding:13px 4px;font-size:10px}.input pre,.output{padding:12px;font-size:11px}.markdown{padding:18px}}
  </style>
</head>
<body class="code-hidden">
  <header class="bar">
    <div>
      <div class="brand-group">
        <a class="brand" href="./">&larr; Trang tổng quan bài</a>
        <span class="doc-pill">${esc(title)}</span>
      </div>
      <nav class="bar-actions" aria-label="Công cụ xem notebook">
        <button id="code-toggle" type="button" aria-expanded="false">Hiện mã nguồn</button>
        <a class="btn primary" href="../../G5-report.pdf" target="_blank" rel="noreferrer">Báo cáo PDF</a>
        <a class="btn" href="https://github.com/nguyenvanhau896/data-analysis-and-visualization/blob/main/notebooks/${slug}.ipynb" target="_blank" rel="noreferrer">Mở .ipynb</a>
        <a class="btn" href="../../">Trang chủ</a>
      </nav>
    </div>
  </header>

  <div class="page">
    <nav class="toc" aria-label="Mục lục notebook">
      <p class="toc-title">Mục lục notebook</p>
      ${tocHtml}
    </nav>
    <main class="report">
      ${body}
      <footer>
        <span>Kết xuất tự động từ <code>notebooks/${slug}.ipynb</code> &middot; Bấm vào biểu đồ để phóng to.</span>
        <a href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">Lên đầu trang &uarr;</a>
      </footer>
    </main>
  </div>

  <div class="lightbox" id="lightbox" role="dialog" aria-label="Phóng to biểu đồ"><img id="lightbox-img" alt="Biểu đồ phóng to" /></div>
  <script>
    const toggle = document.getElementById('code-toggle');
    toggle.addEventListener('click', () => {
      const hidden = document.body.classList.toggle('code-hidden');
      toggle.textContent = hidden ? 'Hiện mã nguồn' : 'Ẩn mã nguồn';
      toggle.setAttribute('aria-expanded', String(!hidden));
    });
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    document.querySelectorAll('.plot').forEach((img) => {
      img.addEventListener('click', () => { lbImg.src = img.src; lb.classList.add('open'); });
    });
    lb.addEventListener('click', () => lb.classList.remove('open'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open'); });
  </script>
</body>
</html>`;
}

for (const [slug, title] of notebooks) {
  const notebook = JSON.parse(
    await readFile(resolve(root, "notebooks", `${slug}.ipynb`), "utf8")
  );
  const target = resolve(root, "docs", "assignments", slug, `${slug}-notebook.html`);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, render(slug, title, notebook.cells), "utf8");
  console.log(`Rendered ${slug}`);
}
