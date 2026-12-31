(function () {
  "use strict";

  var STORAGE_KEY = "datawhale-stage1-remote-docs-v1";
  var PAGE_INFO = {
    overview: { eyebrow: "学习地图", title: "先跑通本地，再延伸到远程 Linux" },
    setup: { eyebrow: "01 · 准备与选择", title: "记录基线，明确两条路线" },
    local: { eyebrow: "02 · 本地首个项目", title: "从空目录到可验收页面" },
    remote: { eyebrow: "03 · 远程 Linux", title: "SSH、密钥与 VS Code Remote-SSH" },
    jump: { eyebrow: "04 · 跳板机", title: "只在确实需要时加入受限网络分支" },
    troubleshoot: { eyebrow: "05 · 排错台", title: "从现象、证据到可验证修复" },
    evidence: { eyebrow: "06 · 试学记录", title: "把卡点变成可提交的产出" },
    delivery: { eyebrow: "07 · 发布与交付", title: "本地验收、GitHub Pages 与提交说明" },
    "appendix-1": { eyebrow: "附文1 · 技术文稿", title: "代码版本管理系统Git介绍与应用实例" },
    "appendix-2": { eyebrow: "附文2 · 技术文稿", title: "tabby和vscode配置跳板机登录" },
    "appendix-3": { eyebrow: "附文3 · 技术文稿", title: "VS Code缓存清理" },
    "appendix-4": { eyebrow: "附文4 · 技术文稿", title: "VS Code配置远程服务器插件" },
    "appendix-5": { eyebrow: "附文5 · 技术文稿", title: "常见服务器作业管理系统" }
  };
  var CATEGORY_LABELS = {
    local: "本地首个项目",
    remote: "远程 Linux",
    jump: "跳板机",
    publish: "发布与交付"
  };

  var navButtons = Array.prototype.slice.call(document.querySelectorAll(".nav-btn"));
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var sidebar = document.getElementById("sidebar");
  var sidebarOverlay = document.getElementById("sidebarOverlay");
  var menuBtn = document.getElementById("menuBtn");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var progressInputs = Array.prototype.slice.call(document.querySelectorAll("[data-progress]"));
  var state = { version: 1, initialized: true, progress: {}, records: [] };
  var editingId = null;
  var memoryOnly = false;

  function sampleRecords() {
    return [
      {
        id: "sample-local-path",
        sample: true,
        category: "local",
        title: "双击打开页面后样式没有加载",
        minutes: 6,
        env: "Windows 11 / 示例浏览器",
        command: "双击 index.html",
        observed: "示例：文字正常，但页面没有样式。",
        cause: "示例：HTML 中的相对路径与 CSS 文件实际位置不一致。",
        next: "核对目录树，并在浏览器开发者工具中确认请求路径。",
        suggestion: "在“本地预览”段落增加目录树和相对路径正反例。",
        evidence: "evidence/local-path.png",
        createdAt: "2026-12-22"
      },
      {
        id: "sample-remote-copy-id",
        sample: true,
        category: "remote",
        title: "Windows PowerShell 找不到 ssh-copy-id",
        minutes: 7,
        env: "Windows PowerShell / 示例 OpenSSH 版本",
        command: "ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host",
        observed: "示例：ssh-copy-id 不是可识别的命令。",
        cause: "示例：Windows 自带 OpenSSH 与 Linux/Git Bash 工具集不同。",
        next: "改用 Git Bash/WSL，或按服务器文档手工追加公钥。",
        suggestion: "在“配置免密登录”步骤增加 Windows 分支及工具差异说明。",
        evidence: "evidence/remote-copy-id.png",
        createdAt: "2026-12-22"
      },
      {
        id: "sample-jump-alias",
        sample: true,
        category: "jump",
        title: "跳板机能登录，目标机仍提示无法连接",
        minutes: 12,
        env: "Windows / SSH config / 示例内网",
        command: "ssh TargetMachine",
        observed: "示例：ProxyCommand 没有找到指定的跳板机别名。",
        cause: "示例：Host 名称与 ProxyCommand 中的别名大小写不一致。",
        next: "统一别名后使用 ssh -G 和 ssh -vvv 再次验证。",
        suggestion: "在跳板机配置段标注“两个名称必须完全一致”，并增加验证命令。",
        evidence: "evidence/jump-alias.png",
        createdAt: "2026-12-22"
      }
    ];
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      memoryOnly = false;
      return true;
    } catch (error) {
      memoryOnly = true;
      return false;
    }
  }

  function loadState() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      memoryOnly = true;
    }

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state.progress = parsed.progress && typeof parsed.progress === "object" ? parsed.progress : {};
          state.records = Array.isArray(parsed.records) ? parsed.records : [];
          state.initialized = true;
          return;
        }
      } catch (error) {
        memoryOnly = true;
      }
    }

    state.records = sampleRecords();
    persistState();
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarOverlay.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }

  function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarOverlay.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
  }

  function showPage(pageId, updateHash) {
    if (!PAGE_INFO[pageId]) pageId = "overview";
    pages.forEach(function (page) {
      var active = page.getAttribute("data-page") === pageId;
      page.classList.toggle("is-active", active);
    });
    navButtons.forEach(function (button) {
      var active = button.getAttribute("data-page") === pageId;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-current", active ? "page" : "false");
    });
    document.getElementById("pageEyebrow").textContent = PAGE_INFO[pageId].eyebrow;
    document.getElementById("pageTitle").textContent = PAGE_INFO[pageId].title;
    document.title = PAGE_INFO[pageId].title + " | Datawhale 试学演示";
    if (updateHash !== false && window.location.hash !== "#" + pageId) {
      window.location.hash = pageId;
    }
    closeSidebar();
    window.scrollTo({ top: 0, behavior: "auto" });
    updateReadingProgress();
  }

  function updateReadingProgress() {
    var root = document.documentElement;
    var max = root.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    document.getElementById("readingBar").style.width = (ratio * 100).toFixed(1) + "%";
  }

  function updateProgressUi() {
    var done = 0;
    progressInputs.forEach(function (input) {
      var key = input.getAttribute("data-progress");
      var checked = Boolean(state.progress[key]);
      input.checked = checked;
      if (checked) done += 1;
    });
    document.getElementById("progressPill").textContent = "进度 " + done + " / " + progressInputs.length;
  }

  function copyText(text, button) {
    var original = button.getAttribute("data-original-label") || button.textContent;
    button.setAttribute("data-original-label", original);

    function done() {
      button.textContent = "已复制";
      showToast("内容已复制");
      window.setTimeout(function () {
        button.textContent = original;
      }, 1400);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (error) {
      showToast("复制失败，请手动选中文本");
    }
    document.body.removeChild(area);
  }

  function filterTrouble(category) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".trouble-card"));
    var visible = 0;
    cards.forEach(function (card) {
      var categories = String(card.getAttribute("data-categories") || "").split(/\s+/);
      var show = category === "all" || categories.indexOf(category) !== -1;
      card.hidden = !show;
      if (show) visible += 1;
    });
    document.getElementById("filterEmpty").hidden = visible !== 0;
    Array.prototype.slice.call(document.querySelectorAll(".filter-chip")).forEach(function (button) {
      var active = button.getAttribute("data-filter") === category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function recordFormFields() {
    return {
      id: document.getElementById("recordId"),
      category: document.getElementById("recordCategory"),
      title: document.getElementById("recordTitle"),
      minutes: document.getElementById("recordMinutes"),
      env: document.getElementById("recordEnv"),
      command: document.getElementById("recordCommand"),
      observed: document.getElementById("recordObserved"),
      cause: document.getElementById("recordCause"),
      next: document.getElementById("recordNext"),
      suggestion: document.getElementById("recordSuggestion"),
      evidence: document.getElementById("recordEvidence")
    };
  }

  function resetRecordForm() {
    var form = document.getElementById("recordForm");
    form.reset();
    document.getElementById("recordId").value = "";
    editingId = null;
    document.getElementById("editState").textContent = "新增模式";
    document.getElementById("saveRecordBtn").textContent = "保存记录";
    document.getElementById("cancelEditBtn").hidden = true;
    document.getElementById("formHint").textContent = memoryOnly
      ? "浏览器存储不可用：本次只保存在当前页面，请立即导出。"
      : "记录保存在本机浏览器；不会自动上传。";
  }

  function fillRecordForm(record) {
    var fields = recordFormFields();
    fields.id.value = record.id;
    fields.category.value = record.category || "local";
    fields.title.value = record.title || "";
    fields.minutes.value = record.minutes || "";
    fields.env.value = record.env || "";
    fields.command.value = record.command || "";
    fields.observed.value = record.observed || "";
    fields.cause.value = record.cause || "";
    fields.next.value = record.next || "";
    fields.suggestion.value = record.suggestion || "";
    fields.evidence.value = record.evidence || "";
    editingId = record.id;
    document.getElementById("editState").textContent = "编辑模式";
    document.getElementById("saveRecordBtn").textContent = "保存修改";
    document.getElementById("cancelEditBtn").hidden = false;
  }

  function readRecordForm() {
    var fields = recordFormFields();
    return {
      id: fields.id.value || String(Date.now()),
      sample: false,
      category: fields.category.value,
      title: fields.title.value.trim(),
      minutes: fields.minutes.value ? Number(fields.minutes.value) : 0,
      env: fields.env.value.trim(),
      command: fields.command.value.trim(),
      observed: fields.observed.value.trim(),
      cause: fields.cause.value.trim(),
      next: fields.next.value.trim(),
      suggestion: fields.suggestion.value.trim(),
      evidence: fields.evidence.value.trim(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
  }

  function findByRecordId(id) {
    for (var index = 0; index < state.records.length; index += 1) {
      if (String(state.records[index].id) === String(id)) return state.records[index];
    }
    return null;
  }

  function recordDetail(label, value) {
    return '<div class="record-detail"><b>' + escapeHtml(label) + '</b><p>' +
      escapeHtml(value || "未填写") + "</p></div>";
  }

  function renderRecords() {
    var list = document.getElementById("recordList");
    var samples = 0;
    var ready = 0;
    var totalMinutes = 0;

    state.records.forEach(function (record) {
      if (record.sample) samples += 1;
      if (record.suggestion && record.suggestion.trim()) ready += 1;
      totalMinutes += Number(record.minutes) || 0;
    });

    document.getElementById("recordCount").textContent = String(state.records.length);
    document.getElementById("totalMinutes").textContent = totalMinutes + " 分钟";
    document.getElementById("readyCount").textContent = String(ready);

    if (!state.records.length) {
      list.innerHTML = '<div class="record-empty">暂无记录。请先新增一条，或恢复示例来查看展示效果。</div>';
    } else {
      list.innerHTML = state.records.map(function (record) {
        var category = CATEGORY_LABELS[record.category] || record.category || "未分类";
        return '<article class="record-card ' + (record.sample ? "is-sample" : "") + '">' +
          '<div class="record-card-head">' +
            '<div class="record-title-wrap">' +
              '<span class="record-badge">' + (record.sample ? "示例记录" : "我的记录") + " · " + escapeHtml(category) + "</span>" +
              "<h3>" + escapeHtml(record.title) + "</h3>" +
            "</div>" +
            '<div class="record-tools">' +
              '<button type="button" class="edit-record" data-record-edit="' + escapeHtml(record.id) + '">编辑</button>' +
              '<button type="button" class="delete-record" data-record-delete="' + escapeHtml(record.id) + '">删除</button>' +
            "</div>" +
          "</div>" +
          '<div class="record-meta">' +
            "<span>耗时 " + escapeHtml(record.minutes || 0) + " 分钟</span>" +
            "<span>" + escapeHtml(record.createdAt || "未记录日期") + "</span>" +
            "<span>" + escapeHtml(record.env || "环境未填写") + "</span>" +
          "</div>" +
          '<div class="record-body">' +
            recordDetail("实际命令 / 操作", record.command) +
            recordDetail("观察结果 / 报错原文", record.observed) +
            recordDetail("原因判断", record.cause) +
            recordDetail("修复或下一步", record.next) +
            recordDetail("截图 / 附件", record.evidence) +
            '<div class="record-detail record-suggestion"><b>给教程的具体建议</b><p>' +
              escapeHtml(record.suggestion || "未填写") + "</p></div>" +
          "</div>" +
        "</article>";
      }).join("");
    }

    var select = document.getElementById("issueRecord");
    if (state.records.length) {
      select.innerHTML = state.records.map(function (record) {
        return '<option value="' + escapeHtml(record.id) + '">' +
          (record.sample ? "[示例] " : "") + escapeHtml(record.title) + "</option>";
      }).join("");
    } else {
      select.innerHTML = '<option value="">暂无记录</option>';
    }

    document.getElementById("formHint").textContent = memoryOnly
      ? "浏览器存储不可用：本次只保存在当前页面，请立即导出。"
      : (samples ? "当前含 " + samples + " 条示例记录；可编辑、删除或清空后换成实测记录。" : "记录保存在本机浏览器；不会自动上传。");
  }

  function markdownForRecords() {
    var lines = [
      "# AI IDE 与远程 Linux 试学记录",
      "",
      "> 导出日期：" + new Date().toISOString().slice(0, 10),
      "> 说明：若包含“示例”标记，请勿将其当作真实试学耗时或已复现问题。",
      "",
      "## 记录清单",
      ""
    ];
    state.records.forEach(function (record, index) {
      var category = CATEGORY_LABELS[record.category] || record.category || "未分类";
      lines.push("### " + (index + 1) + ". " + record.title);
      lines.push("");
      lines.push("- 类型：" + (record.sample ? "示例记录" : "试学记录"));
      lines.push("- 阶段：" + category);
      lines.push("- 耗时：" + (record.minutes || 0) + " 分钟");
      lines.push("- 日期：" + (record.createdAt || "未填写"));
      lines.push("- 环境与版本：" + (record.env || "未填写"));
      lines.push("- 命令或操作：" + (record.command || "未填写"));
      lines.push("- 观察结果 / 报错原文：");
      lines.push("");
      lines.push("~~~text");
      lines.push(record.observed || "未填写");
      lines.push("~~~");
      lines.push("");
      lines.push("- 原因判断：" + (record.cause || "未填写"));
      lines.push("- 修复或下一步：" + (record.next || "未填写"));
      lines.push("- 给教程的具体建议：" + (record.suggestion || "未填写"));
      lines.push("- 截图 / 附件：" + (record.evidence || "未填写"));
      lines.push("");
    });
    return lines.join("\n");
  }

  function downloadFile(filename, content, mimeType) {
    var payload = mimeType.indexOf("json") === -1 ? "\uFEFF" + content : content;
    var blob = new Blob([payload], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  function importJsonText(text) {
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      showToast("导入失败：文件不是有效 JSON");
      return;
    }
    var incoming = Array.isArray(parsed) ? parsed : parsed.records;
    if (!Array.isArray(incoming)) {
      showToast("导入失败：未找到 records 数组");
      return;
    }
    if (!window.confirm("导入会替换当前全部记录。确定继续吗？")) return;

    state.records = incoming.map(function (record, index) {
      return {
        id: "import-" + Date.now() + "-" + index,
        sample: false,
        category: CATEGORY_LABELS[record.category] ? record.category : "local",
        title: String(record.title || "未命名记录"),
        minutes: Math.max(0, Number(record.minutes) || 0),
        env: String(record.env || ""),
        command: String(record.command || ""),
        observed: String(record.observed || ""),
        cause: String(record.cause || ""),
        next: String(record.next || ""),
        suggestion: String(record.suggestion || ""),
        evidence: String(record.evidence || ""),
        createdAt: String(record.createdAt || new Date().toISOString().slice(0, 10))
      };
    });
    persistState();
    resetRecordForm();
    renderRecords();
    showToast("已导入 " + state.records.length + " 条记录");
  }

  function generateIssue() {
    var selectedId = document.getElementById("issueRecord").value;
    var record = findByRecordId(selectedId);
    var chapter = document.getElementById("issueChapter").value.trim();
    var output = document.getElementById("issueOutput");
    if (!record) {
      showToast("请先选择一条卡点记录");
      return;
    }
    if (!chapter) {
      showToast("请填写建议指向的章节或锚点");
      document.getElementById("issueChapter").focus();
      return;
    }
    if (record.sample) {
      showToast("这是一条示例；正式提交前请替换为已复现记录");
    }

    var issue = [
      "# [Stage 1 试学] " + record.title,
      "",
      "## 环境与版本",
      "",
      record.env || "未填写",
      "",
      "## 复现步骤",
      "",
      "1. 打开章节：" + chapter,
      "2. 执行或操作：" + (record.command || "未填写"),
      "3. 观察到：" + (record.observed || "未填写"),
      "",
      "## 实际结果",
      "",
      record.observed || "未填写",
      "",
      "## 预期结果",
      "",
      "读者应能根据教程明确判断下一步，并获得可验证的成功或失败结果。",
      "",
      "## 原因判断（已验证 / 待确认）",
      "",
      record.cause || "未填写",
      "",
      "## 已尝试的修复或下一步",
      "",
      record.next || "未填写",
      "",
      "## 建议修改位置",
      "",
      "- 章节 / 锚点：" + chapter,
      "- 建议：" + (record.suggestion || "未填写"),
      "- 耗时：" + (record.minutes || 0) + " 分钟",
      "- 截图或附件（提交前脱敏并选择合适的上传方式）：" + (record.evidence || "未填写"),
      "",
      "## 脱敏确认",
      "",
      "- [ ] 已删除密码、私钥、Token、vkey、真实个人资料与敏感网络地址"
    ].join("\n");
    output.textContent = issue;
    output.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Issue 草稿已生成");
  }

  function bindEvents() {
    navButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        showPage(button.getAttribute("data-page"));
      });
    });

    document.addEventListener("click", function (event) {
      var go = event.target.closest("[data-go]");
      if (go) {
        showPage(go.getAttribute("data-go"));
        return;
      }

      var copyButton = event.target.closest("[data-copy-target]");
      if (copyButton) {
        var target = document.getElementById(copyButton.getAttribute("data-copy-target"));
        if (target) copyText(target.textContent, copyButton);
        return;
      }

      var filterButton = event.target.closest("[data-filter]");
      if (filterButton) {
        filterTrouble(filterButton.getAttribute("data-filter"));
        return;
      }

      var editButton = event.target.closest("[data-record-edit]");
      if (editButton) {
        var editRecord = findByRecordId(editButton.getAttribute("data-record-edit"));
        if (editRecord) {
          fillRecordForm(editRecord);
          document.getElementById("recordForm").scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      var deleteButton = event.target.closest("[data-record-delete]");
      if (deleteButton) {
        var id = deleteButton.getAttribute("data-record-delete");
        var record = findByRecordId(id);
        if (!record) return;
        if (!window.confirm("确定删除“" + record.title + "”吗？")) return;
        state.records = state.records.filter(function (item) {
          return String(item.id) !== String(id);
        });
        if (editingId === id) resetRecordForm();
        persistState();
        renderRecords();
        showToast("记录已删除");
      }
    });

    menuBtn.addEventListener("click", function () {
      if (sidebar.classList.contains("is-open")) closeSidebar();
      else openSidebar();
    });
    sidebarOverlay.addEventListener("click", closeSidebar);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeSidebar();
    });

    window.addEventListener("hashchange", function () {
      var id = window.location.hash.replace(/^#/, "");
      if (PAGE_INFO[id]) showPage(id, false);
    });
    window.addEventListener("scroll", updateReadingProgress, { passive: true });
    window.addEventListener("resize", updateReadingProgress);

    progressInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        state.progress[input.getAttribute("data-progress")] = input.checked;
        persistState();
        updateProgressUi();
      });
    });

    document.getElementById("printBtn").addEventListener("click", function () {
      window.print();
    });

    document.getElementById("recordForm").addEventListener("submit", function (event) {
      event.preventDefault();
      if (!event.currentTarget.reportValidity()) return;
      var record = readRecordForm();
      if (editingId) {
        state.records = state.records.map(function (item) {
          return String(item.id) === String(editingId) ? record : item;
        });
        showToast("记录已更新");
      } else {
        state.records.unshift(record);
        showToast("记录已保存");
      }
      persistState();
      resetRecordForm();
      renderRecords();
    });

    document.getElementById("cancelEditBtn").addEventListener("click", resetRecordForm);

    document.getElementById("restoreSamplesBtn").addEventListener("click", function () {
      if (!window.confirm("恢复示例会替换当前全部记录。确定继续吗？")) return;
      state.records = sampleRecords();
      persistState();
      resetRecordForm();
      renderRecords();
      showToast("已恢复示例记录");
    });

    document.getElementById("clearRecordsBtn").addEventListener("click", function () {
      if (!state.records.length) {
        showToast("当前没有记录");
        return;
      }
      if (!window.confirm("确定清空全部记录吗？清空前建议先导出备份。")) return;
      state.records = [];
      persistState();
      resetRecordForm();
      renderRecords();
      showToast("记录已清空");
    });

    document.getElementById("exportMarkdownBtn").addEventListener("click", function () {
      if (!state.records.length) {
        showToast("当前没有可导出的记录");
        return;
      }
      downloadFile(
        "试学记录_" + new Date().toISOString().slice(0, 10) + ".md",
        markdownForRecords(),
        "text/markdown;charset=utf-8"
      );
      showToast("Markdown 已开始下载");
    });

    document.getElementById("copyMarkdownBtn").addEventListener("click", function () {
      if (!state.records.length) {
        showToast("当前没有可复制的记录");
        return;
      }
      copyText(markdownForRecords(), this);
    });

    document.getElementById("exportJsonBtn").addEventListener("click", function () {
      var payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        records: state.records
      };
      downloadFile(
        "试学记录_" + new Date().toISOString().slice(0, 10) + ".json",
        JSON.stringify(payload, null, 2),
        "application/json;charset=utf-8"
      );
      showToast("JSON 已开始下载");
    });

    document.getElementById("importJsonBtn").addEventListener("click", function () {
      document.getElementById("importFile").click();
    });

    document.getElementById("importFile").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        importJsonText(String(reader.result || ""));
      };
      reader.readAsText(file, "utf-8");
      event.target.value = "";
    });

    document.getElementById("generateIssueBtn").addEventListener("click", generateIssue);
  }

  loadState();
  updateProgressUi();
  renderRecords();
  filterTrouble("all");
  bindEvents();

  var initialPage = window.location.hash.replace(/^#/, "");
  showPage(PAGE_INFO[initialPage] ? initialPage : "overview", false);

  if (memoryOnly) {
    showToast("浏览器本地存储不可用：请及时导出记录");
  }
})();
