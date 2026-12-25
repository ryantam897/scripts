// Subscription Traffic Panel for Surge
// argument: subscription URL
const url = ($argument || "").trim();

function fmt(bytes) {
  const gb = bytes / 1073741824;
  if (gb >= 1024) return (gb / 1024).toFixed(2) + " TB";
  return gb.toFixed(1) + " GB";
}

function fail(msg) {
  $done({ title: "📊 订阅流量", content: msg, icon: "xmark.circle", "icon-color": "#FF3B30" });
}

if (!url) {
  fail("未配置订阅链接");
} else {
  $httpClient.head({ url, headers: { "User-Agent": "Clash/1.8" } }, (error, response) => {
    if (error) return fail("查询失败：" + error);
    const headers = (response && response.headers) || {};
    const info = headers["subscription-userinfo"] || headers["Subscription-Userinfo"];
    if (!info) return fail("订阅未返回流量信息");

    const get = (key) => {
      const m = info.match(new RegExp(key + "=(\\d+)", "i"));
      return m ? parseInt(m[1], 10) : 0;
    };
    const used = get("upload") + get("download");
    const total = get("total");
    if (!total) return fail("流量数据异常");

    const remain = Math.max(total - used, 0);
    const pct = Math.min(remain / total, 1);
    const remainGB = remain / 1073741824;
    const block = remainGB <= 0 ? "🟥" : remainGB < 50 ? "🟧" : "🟩";
    const width = 10;
    const filled = Math.round(pct * width);
    const bar = block.repeat(filled) + "⬜".repeat(width - filled);

    const content = "\n" + bar + "  " + (pct * 100).toFixed(1) + "%\n\n" + fmt(remain) + " / " + fmt(total);

    const color = remainGB <= 0 ? "#FF3B30" : remainGB < 50 ? "#FF9500" : "#34C759";
    $done({ title: "📊 订阅流量", content, icon: "chart.bar.fill", "icon-color": color });
  });
}
