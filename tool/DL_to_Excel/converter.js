    // 全域變數快取
    let parsedFiles = [];
    let parseTimeAccumulated = 0;
    let exportMode = 'merge'; // 'merge' | 'split'
    let allHeaders = []; // 基準檔案的 headers (第一個檔案)
    let selectedColumns = new Set(); // 追蹤被勾選的欄位狀態
    let selectedFileNames = new Set();
    let isLassoSelecting = false;
    let lassoMode = 'add';
    let lassoStart = null;
    let lassoTouchedHeaders = new Set();
    let lassoBox = null;

    // DOM Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const fileListWrapper = document.getElementById('file-list-wrapper');
    const fileList = document.getElementById('file-list');
    const clearFilesBtn = document.getElementById('clear-files-btn');
    const selectedFileCount = document.getElementById('selected-file-count');
    const totalFileCount = document.getElementById('total-file-count');
    const stepControl = document.getElementById('step-control');
    const nextStepBtn = document.getElementById('next-step-btn');
    const statusBar = document.getElementById('status-bar');
    const statusText = document.getElementById('status-text');
    const modeDesc = document.getElementById('mode-desc');
    const tabMerge = document.getElementById('tab-merge');
    const tabSplit = document.getElementById('tab-split');

    // Modal DOM Elements
    const modalBackdrop = document.getElementById('column-modal-backdrop');
    const columnsGrid = document.getElementById('columns-grid');
    const columnSearch = document.getElementById('column-search');
    const selectedCountSpan = document.getElementById('selected-count');
    const totalCountSpan = document.getElementById('total-count');
    const confirmExportBtn = document.getElementById('confirm-export-btn');

    // Result DOM Elements
    const stepUpload = document.getElementById('step-upload');
    const stepResult = document.getElementById('step-result');
    const resultDesc = document.getElementById('result-desc');
    const statFiles = document.getElementById('stat-files');
    const statRows = document.getElementById('stat-rows');
    const statTimeParse = document.getElementById('stat-time-parse');
    const statTimeExport = document.getElementById('stat-time-export');

    // 拖曳事件監聽
    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFiles(e.target.files);
      }
    });

    clearFilesBtn.addEventListener('click', () => {
      resetApp();
    });

    // 模式切換
    function setMode(mode) {
      exportMode = mode;
      if (mode === 'merge') {
        tabMerge.classList.add('active');
        tabSplit.classList.remove('active');
        modeDesc.textContent = "將所有檔案的資料合併為單一 Excel 表單。第一欄將自動插入 Source 欄位，記錄原始檔名。";
      } else {
        tabMerge.classList.remove('active');
        tabSplit.classList.add('active');
        modeDesc.textContent = "個別解析每個檔案，並產生各自的 Excel 表單（逐檔下載）。";
      }
      validateFilesStructure();
    }

    // 處理上傳檔案
    async function handleFiles(files) {
      updateStatus('loading', '正在讀取並解析檔案，請稍候...');
      
      const filePromises = [];
      const startTime = performance.now();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        filePromises.push(readFileAsync(file));
      }

      try {
        const results = await Promise.all(filePromises);
        const endTime = performance.now();
        
        parsedFiles = parsedFiles.concat(results);
        initializeFileSelections(results);
        parseTimeAccumulated += Math.round(endTime - startTime);

        renderFileList();
        validateFilesStructure();
      } catch (err) {
        console.error(err);
        updateStatus('error', `解析失敗：${err.message}`);
      }
    }

    // 異步讀取單檔
    function readFileAsync(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const fileContent = e.target.result;
            const parsed = parseSingleFile(fileContent, file.name);
            parsed.sizeBytes = file.size;
            resolve(parsed);
          } catch (err) {
            reject(new Error(`檔案 ${file.name} 解析錯誤: ${err.message}`));
          }
        };
        reader.onerror = () => reject(new Error(`無法讀取檔案 ${file.name}`));
        reader.readAsText(file);
      });
    }

    // 渲染已上傳檔案清單
    function renderFileList() {
      fileList.innerHTML = '';
      if (parsedFiles.length === 0) {
        fileListWrapper.style.display = 'none';
        stepControl.style.display = 'none';
        return;
      }

      parsedFiles.forEach(file => {
        const item = document.createElement('div');
        item.className = 'file-item';

        const leftWrap = document.createElement('div');
        leftWrap.style.display = 'flex';
        leftWrap.style.alignItems = 'center';
        leftWrap.style.gap = '8px';
        leftWrap.style.maxWidth = '70%';

        const fileCheck = document.createElement('input');
        fileCheck.type = 'checkbox';
        fileCheck.checked = selectedFileNames.has(file.fileName);
        fileCheck.style.accentColor = 'var(--accent-color)';
        fileCheck.addEventListener('change', (e) => {
          toggleFileSelection(file.fileName, e.target.checked);
        });
        
        const nameSpan = document.createElement('span');
        nameSpan.className = 'file-item-name';
        nameSpan.textContent = `📄 ${file.fileName}`;
        
        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'file-item-size';
        const sizeKB = (file.sizeBytes / 1024).toFixed(1);
        sizeSpan.textContent = `${sizeKB} KB (${file.rows.length} 列)`;
        
        leftWrap.appendChild(fileCheck);
        leftWrap.appendChild(nameSpan);
        item.appendChild(leftWrap);
        item.appendChild(sizeSpan);
        fileList.appendChild(item);
      });

      fileListWrapper.style.display = 'block';
      stepControl.style.display = 'flex';
      selectedFileCount.textContent = selectedFileNames.size;
      totalFileCount.textContent = parsedFiles.length;
    }

    function initializeFileSelections(files) {
      files.forEach(file => selectedFileNames.add(file.fileName));
      selectedFileCount.textContent = selectedFileNames.size;
      totalFileCount.textContent = parsedFiles.length;
    }

    function toggleFileSelection(fileName, checked) {
      if (checked) {
        selectedFileNames.add(fileName);
      } else {
        selectedFileNames.delete(fileName);
      }
      selectedFileCount.textContent = selectedFileNames.size;
      totalFileCount.textContent = parsedFiles.length;
    }

    function selectAllFiles(select) {
      if (select) {
        parsedFiles.forEach(file => selectedFileNames.add(file.fileName));
      } else {
        selectedFileNames.clear();
      }
      renderFileList();
    }

    function getSelectedFiles() {
      return parsedFiles.filter(file => selectedFileNames.has(file.fileName));
    }

    // 驗證檔案結構並執行防呆
    function validateFilesStructure() {
      if (parsedFiles.length === 0) {
        nextStepBtn.disabled = true;
        updateStatus('info', '請上傳 Datalog 檔案');
        return;
      }

      allHeaders = parsedFiles[0].headers;

      // 初始化選取的欄位狀態 (預設全選)
      if (selectedColumns.size === 0) {
        allHeaders.forEach(h => selectedColumns.add(h));
      }
      if (exportMode === 'merge') {
        selectedColumns.add('Source');
      } else {
        selectedColumns.delete('Source');
      }

      if (exportMode === 'merge') {
        const check = checkColumnsMatch(parsedFiles);
        if (!check.match) {
          nextStepBtn.disabled = true;
          updateStatus('error', `合併中斷：檔案欄位結構不一致！\n${check.details}`);
          return;
        }
      }

      nextStepBtn.disabled = false;
      updateStatus('success', `✔ ${parsedFiles.length} 個檔案載入成功，準備就緒！`);
    }

    // 更新狀態列
    function updateStatus(type, text) {
      statusBar.className = `status-bar ${type}`;
      let icon = '⚪';
      if (type === 'error') {
        icon = '❌';
      } else if (type === 'success') {
        icon = '💚';
      } else if (type === 'loading') {
        icon = '⏳';
      }
      statusBar.innerHTML = '';
      
      const iconSpan = document.createElement('span');
      iconSpan.textContent = icon + ' ';
      
      const textSpan = document.createElement('span');
      textSpan.id = 'status-text';
      textSpan.style.whiteSpace = 'pre-line';
      textSpan.textContent = text;
      
      statusBar.appendChild(iconSpan);
      statusBar.appendChild(textSpan);
    }

    // 顯示與設定 Modal 欄位選擇
    nextStepBtn.addEventListener('click', () => {
      openModal();
    });

    function openModal() {
      modalBackdrop.classList.add('active');
      columnSearch.value = '';
      renderColumnsGrid();
      updateSelectedCount();
      ensureLassoBox();
    }

    function closeModal() {
      endLassoSelection();
      modalBackdrop.classList.remove('active');
    }

    function ensureLassoBox() {
      if (!lassoBox) {
        lassoBox = document.createElement('div');
        lassoBox.className = 'lasso-box';
      }
      if (!columnsGrid.contains(lassoBox)) {
        columnsGrid.appendChild(lassoBox);
      }
    }

    function beginLassoSelection(e) {
      if (e.button !== 0) return;
      if (!columnsGrid.contains(e.target)) return;
      if (e.target.closest('input[type="checkbox"]')) return;
      e.preventDefault();

      isLassoSelecting = true;
      lassoMode = 'add';
      if (e.altKey) lassoMode = 'remove';
      lassoTouchedHeaders.clear();
      document.body.style.userSelect = 'none';
      ensureLassoBox();

      const gridRect = columnsGrid.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - gridRect.left, gridRect.width));
      const y = Math.max(0, Math.min(e.clientY - gridRect.top, gridRect.height));
      lassoStart = { x, y };
      updateLassoSelection(e);
    }

    function updateLassoSelection(e) {
      if (!isLassoSelecting || !lassoStart || !lassoBox) return;
      const gridRect = columnsGrid.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - gridRect.left, gridRect.width));
      const y = Math.max(0, Math.min(e.clientY - gridRect.top, gridRect.height));

      const left = Math.min(lassoStart.x, x);
      const top = Math.min(lassoStart.y, y);
      const width = Math.abs(x - lassoStart.x);
      const height = Math.abs(y - lassoStart.y);

      lassoBox.style.display = 'block';
      lassoBox.style.left = `${left}px`;
      lassoBox.style.top = `${top}px`;
      lassoBox.style.width = `${width}px`;
      lassoBox.style.height = `${height}px`;

      lassoTouchedHeaders.clear();
      columnsGrid.querySelectorAll('.column-checkbox-wrapper').forEach(wrapper => {
        wrapper.classList.remove('lasso-hit');
      });

      const hitRect = {
        left: gridRect.left + left,
        top: gridRect.top + top,
        right: gridRect.left + left + width,
        bottom: gridRect.top + top + height,
      };

      columnsGrid.querySelectorAll('.column-checkbox-wrapper:not(.disabled)').forEach(wrapper => {
        const rect = wrapper.getBoundingClientRect();
        const intersects = !(rect.right < hitRect.left || rect.left > hitRect.right || rect.bottom < hitRect.top || rect.top > hitRect.bottom);
        if (!intersects) return;
        wrapper.classList.add('lasso-hit');
        const checkbox = wrapper.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.value) {
          lassoTouchedHeaders.add(checkbox.value);
        }
      });
    }

    function endLassoSelection() {
      if (!isLassoSelecting) return;
      isLassoSelecting = false;
      document.body.style.userSelect = '';

      if (lassoTouchedHeaders.size > 0) {
        lassoTouchedHeaders.forEach(header => {
          if (header === 'Source' && exportMode === 'merge') return;
          if (lassoMode === 'remove') {
            selectedColumns.delete(header);
          } else {
            selectedColumns.add(header);
          }
        });
      }

      columnsGrid.querySelectorAll('.column-checkbox-wrapper').forEach(wrapper => {
        wrapper.classList.remove('lasso-hit');
      });
      if (lassoBox) {
        lassoBox.style.display = 'none';
      }
      lassoTouchedHeaders.clear();
      lassoStart = null;
      renderColumnsGrid(columnSearch.value);
      updateSelectedCount();
    }

    // 渲染 Modal 的欄位
    function renderColumnsGrid(filterText = '') {
      columnsGrid.innerHTML = '';
      
      const searchLower = filterText.toLowerCase().trim();
      
      // 合併模式時加入 Source 欄位
      if (exportMode === 'merge') {
        if ('source'.includes(searchLower)) {
          const wrapper = document.createElement('label');
          wrapper.className = 'column-checkbox-wrapper disabled';
          wrapper.title = '合併模式下必須包含 Source 來源檔名';
          // 確保 "Source" 欄位在 merge 模式下永遠存在於 selectedColumns 中
          selectedColumns.add('Source');
          
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.checked = true;
          checkbox.disabled = true;
          checkbox.id = 'col-source';
          
          const textSpan = document.createElement('span');
          textSpan.className = 'column-name';
          textSpan.style.fontWeight = '600';
          textSpan.textContent = 'Source (來源檔名)';
          
          wrapper.appendChild(checkbox);
          wrapper.appendChild(textSpan);
          columnsGrid.appendChild(wrapper);
        }
      }

      // 渲染基準 headers
      allHeaders.forEach(header => {
        if (searchLower && !header.toLowerCase().includes(searchLower)) {
          return;
        }
        
        const isChecked = selectedColumns.has(header);
        const wrapper = document.createElement('label');
        wrapper.className = 'column-checkbox-wrapper';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = isChecked;
        checkbox.value = header;
        checkbox.addEventListener('change', (e) => toggleColumn(e.target));
        
        const textSpan = document.createElement('span');
        textSpan.className = 'column-name';
        textSpan.title = header;
        textSpan.textContent = header;
        
        wrapper.appendChild(checkbox);
        wrapper.appendChild(textSpan);
        columnsGrid.appendChild(wrapper);
      });
    }

    // 搜尋欄位
    columnSearch.addEventListener('input', (e) => {
      renderColumnsGrid(e.target.value);
    });

    columnsGrid.addEventListener('pointerdown', beginLassoSelection);
    window.addEventListener('pointermove', updateLassoSelection);
    window.addEventListener('pointerup', endLassoSelection);
    window.addEventListener('pointercancel', endLassoSelection);

    // 處理欄位 checkbox 點擊切換
    function toggleColumn(checkbox) {
      const val = checkbox.value;
      if (checkbox.checked) {
        selectedColumns.add(val);
      } else {
        selectedColumns.delete(val);
      }
      updateSelectedCount();
    }

    // 取得選取的欄位（保持原始 header 順序）
    function getSelectedHeaders() {
      const selected = [];
      if (exportMode === 'merge' && selectedColumns.has('Source')) {
        selected.push('Source');
      }
      allHeaders.forEach(header => {
        if (selectedColumns.has(header)) {
          selected.push(header);
        }
      });
      return selected;
    }

    // 更新已選擇個數標籤
    function updateSelectedCount() {
      const totalCount = allHeaders.length + (exportMode === 'merge' ? 1 : 0);
      selectedCountSpan.textContent = selectedColumns.size;
      totalCountSpan.textContent = totalCount;
    }

    // 全選 / 取消全選
    function selectAllColumns(select) {
      const checkboxes = columnsGrid.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => {
        if (!cb.disabled) {
          cb.checked = select;
          if (select) {
            selectedColumns.add(cb.value);
          } else {
            selectedColumns.delete(cb.value);
          }
        }
      });
      updateSelectedCount();
    }

    function deriveSafeMergeFilename() {
      if (parsedFiles.length !== 1) return 'datalog_merged.xlsx';
      const sourceName = parsedFiles[0].fileName || 'datalog_merged.txt';
      const rawBase = sourceName.replace(/\.[^/.]+$/, '');
      const cleaned = rawBase
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
        .replace(/[\s.]+$/g, '')
        .replace(/\s+/g, '_')
        .slice(0, 120);

      if (!cleaned) return 'datalog_merged.xlsx';
      if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(cleaned)) {
        return `${cleaned}_file.xlsx`;
      }
      return `${cleaned}.xlsx`;
    }

    async function exportSplitAsIndividualFiles(selectedFiles, dataHeaders) {
      let totalRows = 0;
      selectedFiles.forEach(file => {
        const wsData = [dataHeaders];
        file.rows.forEach(row => {
          const rowArr = [];
          dataHeaders.forEach(h => {
            rowArr.push(row[h] !== undefined ? row[h] : "");
          });
          wsData.push(rowArr);
        });
        totalRows += wsData.length - 1;

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(wsData, { dense: true });
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        const fileNameNoExt = file.fileName.replace(/\.[^/.]+$/, "");
        XLSX.writeFile(wb, `${fileNameNoExt}.xlsx`);
      });
      return totalRows;
    }

    // 觸發 Excel 導出或 ZIP 下載
    confirmExportBtn.addEventListener('click', async () => {
      const selectedHeaders = getSelectedHeaders();
      const selectedFiles = getSelectedFiles();
      
      // 過濾出真正的 Datalog Headers (不含 Source)
      const dataHeaders = selectedHeaders.filter(h => h !== 'Source');
      
      if (selectedFiles.length === 0) {
        updateStatus('error', '請至少勾選一個檔案再匯出。');
        return;
      }

      if (dataHeaders.length === 0) {
        alert("請至少選擇一個資料欄位進行導出！");
        return;
      }

      closeModal();
      updateStatus('loading', '正在生成 Excel 資料檔，請稍候...');

      const startTime = performance.now();
      
      try {
        let totalRows = 0;
        let outputName = '';
        
        if (exportMode === 'merge') {
          // =================== 合併模式 ===================
          const wsData = [selectedHeaders];
          
          selectedFiles.forEach(file => {
            const fileNameNoExt = file.fileName.replace(/\.[^/.]+$/, "");
            file.rows.forEach(row => {
              const rowArr = [];
              selectedHeaders.forEach(col => {
                if (col === 'Source') {
                  rowArr.push(fileNameNoExt);
                } else {
                  rowArr.push(row[col] !== undefined ? row[col] : "");
                }
              });
              wsData.push(rowArr);
            });
          });

          totalRows = wsData.length - 1;
          
          const wb = XLSX.utils.book_new();
          const ws = XLSX.utils.aoa_to_sheet(wsData, { dense: true });
          
          XLSX.utils.book_append_sheet(wb, ws, "Merged Data");
          outputName = deriveSafeMergeFilename();
          XLSX.writeFile(wb, outputName);

        } else {
          // =================== 分開儲存模式（逐檔下載） ===================
          totalRows = await exportSplitAsIndividualFiles(selectedFiles, dataHeaders);
          outputName = `individual_xlsx_${selectedFiles.length}_files`;
        }

        const endTime = performance.now();
        const exportTime = Math.round(endTime - startTime);

        // 顯示統計結果
        showResult(totalRows, exportTime, outputName);

      } catch (err) {
        console.error(err);
        const message = String(err && err.message ? err.message : err);
        if (message.includes('Invalid string length') || message.includes('Invalid array length')) {
          updateStatus('error', '導出失敗：資料量過大（Invalid string/array length）。請減少勾選檔案數或欄位數後重試。');
        } else {
          updateStatus('error', `導出失敗：${message}`);
        }
      }
    });

    // 顯示統計結果卡片
    function showResult(totalRows, exportTime, outputName) {
      stepUpload.style.display = 'none';
      stepControl.style.display = 'none';
      stepResult.style.display = 'block';

      resultDesc.innerHTML = `成功將 <strong>${parsedFiles.length}</strong> 個 Datalog 檔案轉換完成！<br>已下載：<code style="background: rgba(255,255,255,0.1); padding: 0.2rem 0.4rem; border-radius: 4px;">${outputName}</code>`;
      statFiles.textContent = parsedFiles.length;
      statRows.textContent = totalRows;
      statTimeParse.textContent = `${parseTimeAccumulated}ms`;
      statTimeExport.textContent = `${exportTime}ms`;
    }

    // 重置應用程式
    function resetApp() {
      parsedFiles = [];
      parseTimeAccumulated = 0;
      fileInput.value = '';
      selectedColumns = new Set(); // 重置選取狀態
      selectedFileNames = new Set();
      
      stepUpload.style.display = 'block';
      fileListWrapper.style.display = 'none';
      stepControl.style.display = 'none';
      stepResult.style.display = 'none';
      selectedFileCount.textContent = '0';
      totalFileCount.textContent = '0';
      
      updateStatus('info', '請上傳 Datalog 檔案');
    }
