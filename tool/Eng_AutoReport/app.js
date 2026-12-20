const $ = (id) => document.getElementById(id);

let pollingTimeoutId = null;
let currentRunId = null;
let lastDocxUrl = null;

// 取得 API 基礎網址
function getApiBase() {
  const configured = window.APP_CONFIG && window.APP_CONFIG.apiBase;
  if (configured) return configured.replace(/\/$/, "");
  if (window.location && window.location.origin && window.location.origin !== "null") {
    return window.location.origin.replace(/\/$/, "");
  }
  return "";
}

// 取得 Mask 版本列表
function getMaskVersions() {
  const rows = [...document.querySelectorAll("#maskTable tbody tr")];
  const result = [];
  for (const tr of rows) {
    const tds = tr.querySelectorAll("td");
    if (tds.length < 3) continue;
    const ver = tds[0].querySelector("input").value.trim();
    const desc = tds[1].querySelector("input").value.trim();
    const isCurrent = tds[2].querySelector("input").checked;
    if (ver || desc) result.push({ ver, desc, isCurrent });
  }
  return result;
}

// 取得批號記錄
function getLots() {
  const rows = [...document.querySelectorAll("#lotTable tbody tr")];
  const result = [];
  for (const tr of rows) {
    const inputs = tr.querySelectorAll("input");
    const row = {
      fab: inputs[0]?.value.trim() || "",
      lotNo: inputs[1]?.value.trim() || "",
      maskVer: inputs[2]?.value.trim() || "",
      route: inputs[3]?.value.trim() || "",
      wat: inputs[4]?.value.trim() || "",
      cp1: inputs[5]?.value.trim() || "",
    };
    if (Object.values(row).some((v) => v)) result.push(row);
  }
  return result;
}

// 新增 Mask 版本欄位列
function addMaskRow() {
  const tbody = document.querySelector("#maskTable tbody");
  if (!tbody) return;
  const row = document.createElement("tr");
  row.innerHTML = `
    <td><input type="text" value="" placeholder="版本號"></td>
    <td><input type="text" value="" placeholder="版本描述"></td>
    <td class="text-center"><input type="radio" name="maskCurrent"></td>
  `;
  tbody.appendChild(row);
}

const files = [...document.querySelectorAll('input[type=file]')];
const names = ['CP Summary', 'CZ Summary（選填）', 'Datasheet'];
const modal = document.querySelector('dialog');
let busy = false;
let hasCZ = false;
function render() {
  $('list').replaceChildren();
  files.forEach((input,i) => {
    const name = input.files[0]?.name;
    input.nextElementSibling.textContent = name || '尚未選擇';
    input.parentElement.classList.toggle('ready', !!name);
    const row = document.createElement('div');
    row.className = 'item' + (name ? ' done' : '');
    row.innerHTML = '<i></i><div><b></b><div class="sub"></div></div>';
    row.querySelector('i').textContent = name ? '✓' : i+1;
    row.querySelector('b').textContent = names[i];
    row.querySelector('.sub').textContent = name || '尚未選擇';
    $('list').append(row);
  });
  $('count').textContent = files.filter(f=>f.files.length).length + ' / 3';
  if (!busy) {
    const ready = files[0].files.length && files[2].files.length;
    $('badge').textContent = ready ? '已就緒' : '待選取檔案';
    $('msg').textContent = ready ? '可匯出報告。' : '請選取 CP Summary 和 Datasheet。';
  }
}
files.forEach(input=>{
  input.insertAdjacentHTML('afterend','<span></span><b>選擇檔案</b>');
  input.addEventListener('change',render);
});
document.querySelectorAll('#lotTable tbody tr').forEach(row=>{
  [...row.cells].forEach((cell,i)=>cell.dataset.key=$('lotTable').rows[0].cells[i].textContent);
});
function setStatus(msg,type) {
  busy = type === 'running';
  $('msg').textContent = msg;
  $('badge').textContent = {running:'處理中',completed:'已完成',failed:'失敗'}[type];
  $('exportBtn').textContent = busy ? '查看處理進度' : '匯出 Word';
}
function hideLoadingModal(){ modal.close(); }
function showLoadingModal(){
  if (!modal.open) modal.showModal();
}
$('close').onclick = hideLoadingModal;
function updateLoadingStep(logs) {
  const matches = [...logs.matchAll(/【Step\s+(\d+)\s*\/\s*3】/gi)];
  const current = matches.length ? Number(matches.at(-1)[1]) : 0;
  const stages = ['接收檔案','製作 CP Summary 圖表','統計 CZ Corner 特性','製作 Word 報告'];
  $('title').textContent = stages[current] + '…';
  $('ring').textContent = (current+1)+' / 4';
  $('detail').textContent = logs.match(/【[^】]+】[^\n]*/g)?.at(-1) || '等待伺服器回應';
  $('msg').textContent = $('title').textContent;
  $('steps').replaceChildren();
  stages.forEach((name,i)=>{
    const skip = i===2 && !hasCZ;
    const row = document.createElement('div');
    row.className = 'item ' + (skip ? '' : i===current ? 'active' : i<current ? 'done' : '');
    row.innerHTML = '<i></i>'+name+'<small></small>';
    row.firstChild.textContent = skip ? '–' : i<current ? '✓' : i+1;
    row.lastChild.textContent = skip ? '略過' : i<current ? '已完成' : i===current ? '處理中' : '等候中';
    $('steps').append(row);
  });
}

// 寫入日誌
function log(msg) {
  const logBox = $("logBox");
  if (!logBox) return;
  const ts = new Date().toLocaleTimeString();
  logBox.textContent += `[${ts}] ${msg}\n`;
  logBox.scrollTop = logBox.scrollHeight;
}

// 觸發後端生成任務
async function triggerGenerate() {
  if (!$("excelFile").files[0]) {
    alert("請選擇 CP Summary Excel (必填)！");
    return;
  }
  if (!$("pdfFile").files[0]) {
    alert("請選擇 Datasheet PDF (必填)！");
    return;
  }

  // 每次重新啟動生成時，將狀態重置
  lastDocxUrl = null;
  hasCZ = !!$("czExcelFile").files.length;
  $("logBox").textContent = "";
  updateLoadingStep("");
  showLoadingModal();
  setStatus("正在建立產生報告任務...", "running");
  log("發送產生報告請求至後端...");
  
  try {
    const apiBase = getApiBase();
    const fd = new FormData();
    fd.append("productNo", $("productNo").value.trim() || "PRODUCT");
    fd.append("productFunc", $("productFunc").value.trim());
    fd.append("manager", $("manager").value.trim());
    fd.append("author", $("author").value.trim());
    fd.append("maskVersions", JSON.stringify(getMaskVersions()));
    fd.append("lots", JSON.stringify(getLots()));
    fd.append("stations", JSON.stringify(["DS00", "S1P1", "DS05", "SFIN", "DS03", "SPRE"]));
    
    if ($("excelFile").files[0]) fd.append("excel", $("excelFile").files[0]);
    if ($("pdfFile").files[0]) fd.append("pdf", $("pdfFile").files[0]);
    if ($("czExcelFile")?.files[0]) fd.append("czExcel", $("czExcelFile").files[0]);
    if ($("coverFile")?.files[0]) fd.append("cover", $("coverFile").files[0]);
    
    const res = await fetch(`${apiBase}/api/reports/generate`, {
      method: "POST",
      body: fd
    });
    
    if (!res.ok) {
      const errDetail = await res.text();
      throw new Error(errDetail || `HTTP 錯誤 ${res.status}`);
    }
    
    const data = await res.json();
    if (data.ok && data.runId) {
      startPolling(data.runId);
    } else {
      throw new Error(data.error || "後端未返回正確的任務 ID");
    }
  } catch (err) {
    hideLoadingModal();
    setStatus(`任務建立失敗: ${err.message}`, "failed");
    log(`錯誤: ${err.message}`);
  }
}

// 開始輪詢後端任務狀態 (使用遞迴 setTimeout 防止 Race Condition)
function startPolling(runId) {
  if (pollingTimeoutId) clearTimeout(pollingTimeoutId);
  currentRunId = runId;
  
  setStatus("處理中，正在執行 Python Pipeline...", "running");
  log(`啟動非同步任務輪詢，Run ID: ${runId}`);
  showLoadingModal("初始化中…");
  
  async function poll() {
    if (currentRunId !== runId) return; // 若任務已改變則終止此輪詢
    
    let shouldContinue = true;
    try {
      const apiBase = getApiBase();
      const res = await fetch(`${apiBase}/api/reports/status/${runId}`);
      if (!res.ok) throw new Error(`HTTP 錯誤 ${res.status}`);
      
      const data = await res.json();
      
      // 即時更新日誌
      const logBox = $("logBox");
      if (logBox && data.logs) {
        logBox.textContent = data.logs;
        logBox.scrollTop = logBox.scrollHeight;
        updateLoadingStep(data.logs);
      }
      
      if (data.status === "completed") {
        shouldContinue = false;
        hideLoadingModal();
        setStatus("報告產生成功！", "completed");
        log("任務執行成功，開始下載 Word 報告...");
        
        lastDocxUrl = data.docxUrl;
        downloadDocx();
      } else if (data.status === "failed") {
        shouldContinue = false;
        hideLoadingModal();
        setStatus(`執行失敗: ${data.error || "未知錯誤"}`, "failed");
        log(`錯誤: ${data.error}`);
      }
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      log(`輪詢錯誤: ${msg}`);
      if (msg.includes("HTTP 錯誤 404")) {
        hideLoadingModal();
        setStatus("任務狀態遺失（服務重啟/重新部署）。請重新按『匯出Word』。", "failed");
        shouldContinue = false;
      } else {
        // 網路瞬斷或暫時性錯誤時，維持輪詢
        shouldContinue = true;
      }
    } finally {
      if (shouldContinue && currentRunId === runId) {
        pollingTimeoutId = setTimeout(poll, 1000);
      } else {
        pollingTimeoutId = null;
      }
    }
  }
  
  // 啟動第一次輪詢
  pollingTimeoutId = setTimeout(poll, 1000);
}

// 下載產出的 Word 檔
function downloadDocx() {
  if (!lastDocxUrl) {
    alert("報告尚未生成完成，或目前沒有可用下載。");
    return;
  }
  const apiBase = getApiBase();
  const downloadUrl = `${apiBase}${lastDocxUrl}`;
  const a = document.createElement("a");
  a.href = downloadUrl;
  a.download = `${$("productNo").value.trim() || "PRODUCT"}_工程報告.docx`;
  a.click();
}

const TEMPLATE_FOLDER_PATH = $('path').textContent;

async function copyTemplatePath() {
  try {
    await navigator.clipboard.writeText(TEMPLATE_FOLDER_PATH);
    alert("已複製範本路徑，請貼到檔案總管開啟。");
  } catch {
    alert(`請手動複製此路徑：\n${TEMPLATE_FOLDER_PATH}`);
  }
}

// 註冊事件監聽
$("addMaskBtn").addEventListener("click", addMaskRow);

$("exportBtn").addEventListener("click", () => {
  if (busy) showLoadingModal();
  else triggerGenerate();
});

$("copyTemplatePathBtn")?.addEventListener("click", copyTemplatePath);

render();

