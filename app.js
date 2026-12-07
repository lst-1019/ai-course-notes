(() => {
  "use strict";

  const STORAGE_KEY = "zhijian-ai-notes.v1";
  const ACTIVE_KEY = "zhijian-ai-notes.active";
  const PAPER_NAMES = {
    ruled: "横线纸",
    grid: "方格纸",
    dot: "点阵纸",
    cornell: "康奈尔纸",
    blank: "空白纸",
  };
  const STATUS_LABELS = {
    learning: "学习中",
    review: "待复习",
    mastered: "已掌握",
  };
  const DEFAULT_STYLE = {
    paper: "grid",
    size: "a4",
    orientation: "portrait",
    ink: "ink",
    fontSize: 17,
  };

  const elements = {
    appShell: document.getElementById("appShell"),
    library: document.getElementById("library"),
    openLibraryBtn: document.getElementById("openLibraryBtn"),
    closeLibraryBtn: document.getElementById("closeLibraryBtn"),
    libraryOverlay: document.getElementById("libraryOverlay"),
    newNoteBtn: document.getElementById("newNoteBtn"),
    searchInput: document.getElementById("searchInput"),
    filterRow: document.getElementById("filterRow"),
    noteList: document.getElementById("noteList"),
    noteCount: document.getElementById("noteCount"),
    storageSummary: document.getElementById("storageSummary"),
    titleInput: document.getElementById("titleInput"),
    courseButton: document.getElementById("courseButton"),
    courseLabel: document.getElementById("courseLabel"),
    courseInput: document.getElementById("courseInput"),
    statusButton: document.getElementById("statusButton"),
    statusLabel: document.getElementById("statusLabel"),
    saveStatus: document.getElementById("saveStatus"),
    noteContent: document.getElementById("noteContent"),
    wordCount: document.getElementById("wordCount"),
    paper: document.getElementById("paper"),
    paperCorner: document.getElementById("paperCorner"),
    currentPaperPreview: document.getElementById("currentPaperPreview"),
    currentPaperName: document.getElementById("currentPaperName"),
    paperPanelBtn: document.getElementById("paperPanelBtn"),
    pageSizeSelect: document.getElementById("pageSizeSelect"),
    orientationBtn: document.getElementById("orientationBtn"),
    orientationLabel: document.getElementById("orientationLabel"),
    inkPicker: document.getElementById("inkPicker"),
    pinBtn: document.getElementById("pinBtn"),
    focusBtn: document.getElementById("focusBtn"),
    printBtn: document.getElementById("printBtn"),
    moreBtn: document.getElementById("moreBtn"),
    moreMenu: document.getElementById("moreMenu"),
    viewSettingsBtn: document.getElementById("viewSettingsBtn"),
    settingsPanel: document.getElementById("settingsPanel"),
    settingsOverlay: document.getElementById("settingsOverlay"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    doneSettingsBtn: document.getElementById("doneSettingsBtn"),
    paperGrid: document.getElementById("paperGrid"),
    sizeControl: document.getElementById("sizeControl"),
    orientationOptions: document.getElementById("orientationOptions"),
    settingsInkRow: document.getElementById("settingsInkRow"),
    fontDownBtn: document.getElementById("fontDownBtn"),
    fontUpBtn: document.getElementById("fontUpBtn"),
    fontSizeLabel: document.getElementById("fontSizeLabel"),
    resetPageBtn: document.getElementById("resetPageBtn"),
    backupBtn: document.getElementById("backupBtn"),
    importBtn: document.getElementById("importBtn"),
    importFileInput: document.getElementById("importFileInput"),
    courseModal: document.getElementById("courseModal"),
    courseForm: document.getElementById("courseForm"),
    courseModalInput: document.getElementById("courseModalInput"),
    cancelCourseBtn: document.getElementById("cancelCourseBtn"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toastMessage"),
    emptyListTemplate: document.getElementById("emptyListTemplate"),
  };

  let data = loadData();
  let activeId = localStorage.getItem(ACTIVE_KEY);
  let currentFilter = "all";
  let searchTerm = "";
  let saveTimer = null;
  let listRenderFrame = null;
  let toastTimer = null;
  let lastSavedAt = null;

  ensureActiveNote();
  bindEvents();
  renderAll();
  registerServiceWorker();

  function createSeedNotes() {
    const now = Date.now();
    return [
      {
        id: createId(),
        title: "第 01 讲｜人工智能是什么？",
        course: "人工智能导论",
        content:
          "人工智能的目标，是让机器表现出类似人类的智能行为。\n\n核心概念\n• 机器学习：从数据中学习规律\n• 深度学习：使用多层神经网络学习特征\n• 生成式 AI：学习数据分布并生成新内容\n\n思考\n人工智能与人类智能的边界在哪里？\n\n复习提示\n用自己的话解释“模型从数据中学习”这句话。",
        ...DEFAULT_STYLE,
        status: "learning",
        pinned: true,
        createdAt: now - 1000 * 60 * 24 * 2,
        updatedAt: now - 1000 * 60 * 12,
      },
      {
        id: createId(),
        title: "神经网络：从感知机到反向传播",
        course: "机器学习",
        content:
          "一、感知机\n接收多个输入，加权求和后经过激活函数得到输出。\n\n二、损失函数\n衡量预测值与真实值之间的差距。\n\n三、反向传播\n通过链式法则计算梯度，并使用梯度下降更新参数。\n\n公式提醒\nθ ← θ − η · ∂L/∂θ\n\n易错点\n学习率过大可能震荡，过小则收敛缓慢。",
        ...DEFAULT_STYLE,
        paper: "ruled",
        status: "review",
        pinned: false,
        createdAt: now - 1000 * 60 * 24 * 4,
        updatedAt: now - 1000 * 60 * 60 * 5,
      },
      {
        id: createId(),
        title: "Transformer 核心结构",
        course: "深度学习",
        content:
          "Self-Attention\n每个 token 通过 Query、Key、Value 关注序列中的其他 token。\n\nMulti-Head Attention\n多个注意力头从不同子空间捕捉关系。\n\n位置编码\n为模型注入序列顺序信息。\n\n一句话总结\nTransformer 用注意力建立上下文联系，并支持高度并行计算。",
        ...DEFAULT_STYLE,
        paper: "dot",
        ink: "blue",
        status: "mastered",
        pinned: false,
        createdAt: now - 1000 * 60 * 24 * 6,
        updatedAt: now - 1000 * 60 * 60 * 28,
      },
    ];
  }

  function createBlankNote() {
    const now = Date.now();
    return {
      id: createId(),
      title: "未命名笔记",
      course: activeNote()?.course || "人工智能",
      content: "",
      ...DEFAULT_STYLE,
      status: "learning",
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  function createId() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return { version: 1, notes: createSeedNotes() };
      }
      const parsed = JSON.parse(stored);
      const notes = Array.isArray(parsed) ? parsed : parsed.notes;
      if (!Array.isArray(notes)) {
        throw new Error("Invalid note data");
      }
      return { version: 1, notes: notes.map(normalizeNote).filter(Boolean) };
    } catch (error) {
      console.warn("无法读取本地笔记，已载入示例笔记。", error);
      return { version: 1, notes: createSeedNotes() };
    }
  }

  function normalizeNote(note) {
    if (!note || typeof note !== "object") {
      return null;
    }
    const now = Date.now();
    const paper = PAPER_NAMES[note.paper] ? note.paper : DEFAULT_STYLE.paper;
    const size = ["a4", "a5", "letter"].includes(note.size) ? note.size : DEFAULT_STYLE.size;
    const orientation = ["portrait", "landscape"].includes(note.orientation)
      ? note.orientation
      : DEFAULT_STYLE.orientation;
    const ink = ["ink", "blue", "green", "plum"].includes(note.ink) ? note.ink : DEFAULT_STYLE.ink;
    const status = STATUS_LABELS[note.status] ? note.status : "learning";
    const fontSize = Number.isFinite(Number(note.fontSize))
      ? Math.min(24, Math.max(13, Number(note.fontSize)))
      : DEFAULT_STYLE.fontSize;

    return {
      id: typeof note.id === "string" && note.id ? note.id : createId(),
      title: typeof note.title === "string" ? note.title.slice(0, 80) : "未命名笔记",
      course: typeof note.course === "string" && note.course.trim() ? note.course.slice(0, 24) : "人工智能",
      content: typeof note.content === "string" ? note.content : "",
      paper,
      size,
      orientation,
      ink,
      fontSize,
      status,
      pinned: Boolean(note.pinned),
      createdAt: Number.isFinite(Number(note.createdAt)) ? Number(note.createdAt) : now,
      updatedAt: Number.isFinite(Number(note.updatedAt)) ? Number(note.updatedAt) : now,
    };
  }

  function ensureActiveNote() {
    if (!data.notes.length) {
      const note = createBlankNote();
      data.notes.push(note);
      activeId = note.id;
      persistNow();
      return;
    }
    if (!data.notes.some((note) => note.id === activeId)) {
      activeId = getSortedNotes(data.notes)[0].id;
    }
    localStorage.setItem(ACTIVE_KEY, activeId);
    persistNow();
  }

  function activeNote() {
    return data.notes.find((note) => note.id === activeId) || null;
  }

  function getSortedNotes(notes = data.notes) {
    return [...notes].sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return Number(b.pinned) - Number(a.pinned);
      }
      return b.updatedAt - a.updatedAt;
    });
  }

  function getFilteredNotes() {
    const query = searchTerm.trim().toLocaleLowerCase("zh-CN");
    return getSortedNotes().filter((note) => {
      const matchesFilter = currentFilter === "all" || note.status === currentFilter;
      const haystack = `${note.title}\n${note.course}\n${note.content}`.toLocaleLowerCase("zh-CN");
      return matchesFilter && (!query || haystack.includes(query));
    });
  }

  function renderAll() {
    renderActiveNote();
    renderNoteList();
    updateStorageSummary();
  }

  function renderActiveNote() {
    const note = activeNote();
    if (!note) return;

    elements.titleInput.value = note.title;
    elements.courseLabel.textContent = note.course;
    elements.courseInput.value = note.course;
    elements.storageSummary.textContent = `${data.notes.length} 页 · 自动保存在当前浏览器`;
    elements.noteContent.value = note.content;
    elements.statusButton.dataset.status = note.status;
    elements.statusLabel.textContent = STATUS_LABELS[note.status];
    elements.pinBtn.classList.toggle("is-active", note.pinned);
    elements.pinBtn.setAttribute("aria-label", note.pinned ? "取消置顶" : "置顶笔记");
    elements.pinBtn.title = note.pinned ? "取消置顶" : "置顶笔记";
    document.title = `${note.title || "未命名笔记"} · 纸间 AI`;
    applyNoteStyle(note);
    updateWordCount();
  }

  function applyNoteStyle(note) {
    const paper = elements.paper;
    paper.dataset.paper = note.paper;
    paper.dataset.size = note.size;
    paper.dataset.orientation = note.orientation;
    paper.dataset.ink = note.ink;
    paper.style.setProperty("--page-text", `${note.fontSize}px`);
    paper.style.setProperty("--page-line", `${Math.round(note.fontSize * 1.82)}px`);

    elements.currentPaperName.textContent = PAPER_NAMES[note.paper];
    elements.currentPaperPreview.dataset.paper = note.paper;
    elements.pageSizeSelect.value = note.size;
    elements.orientationLabel.textContent = note.orientation === "portrait" ? "纵向" : "横向";
    elements.fontSizeLabel.textContent = String(note.fontSize);
    elements.paperCorner.textContent = String(
      [...data.notes].sort((a, b) => a.createdAt - b.createdAt).findIndex((item) => item.id === note.id) + 1,
    ).padStart(2, "0");

    document.querySelectorAll("[data-paper]").forEach((button) => {
      if (button.closest("#paperGrid")) {
        button.classList.toggle("is-active", button.dataset.paper === note.paper);
      }
    });
    elements.sizeControl.querySelectorAll("[data-size]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.size === note.size);
    });
    elements.orientationOptions.querySelectorAll("[data-orientation]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.orientation === note.orientation);
    });
    document.querySelectorAll("[data-ink]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.ink === note.ink);
    });
  }

  function renderNoteList() {
    const notes = getFilteredNotes();
    elements.noteCount.textContent = String(notes.length);
    elements.noteList.replaceChildren();

    if (!notes.length) {
      elements.noteList.append(elements.emptyListTemplate.content.cloneNode(true));
      return;
    }

    const fragment = document.createDocumentFragment();
    notes.forEach((note) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `note-item${note.id === activeId ? " is-active" : ""}`;
      button.dataset.noteId = note.id;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", String(note.id === activeId));

      const title = escapeHTML(note.title || "未命名笔记");
      const preview = escapeHTML(makePreview(note.content));
      const status = STATUS_LABELS[note.status];
      const relativeTime = formatRelativeTime(note.updatedAt);
      const paperName = PAPER_NAMES[note.paper];
      const pin = note.pinned
        ? `<svg class="note-item-pin" viewBox="0 0 24 24" aria-label="已置顶"><path d="m9 4 6 0-.8 5 3.3 3.2.2 1.3H13v5l-1 1.5-1-1.5v-5H6.3l.2-1.3L9.8 9 9 4Z"></path></svg>`
        : "";

      button.innerHTML = `
        <span class="note-item-top">
          <span class="note-item-title">${title}</span>
          ${pin}
        </span>
        <span class="note-item-preview">${preview || "还没有写下内容…"}</span>
        <span class="note-item-meta">
          <span class="note-item-bottom">
            <span class="note-status" data-status="${note.status}">${status}</span>
            <span>${relativeTime}</span>
          </span>
          <span class="note-paper-name">${paperName}</span>
        </span>
      `;
      fragment.append(button);
    });
    elements.noteList.append(fragment);
  }

  function makePreview(content) {
    return content.replace(/\s+/g, " ").trim().slice(0, 90);
  }

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatRelativeTime(timestamp) {
    const diff = Math.max(0, Date.now() - timestamp);
    const minute = 60 * 1000;
    const hour = minute * 60;
    const day = hour * 24;
    if (diff < minute) return "刚刚";
    if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
    if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
    if (diff < day * 2) return "昨天";
    if (diff < day * 7) return `${Math.floor(diff / day)} 天前`;
    return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric" }).format(timestamp);
  }

  function updateWordCount() {
    const note = activeNote();
    if (!note) return;
    const text = note.content.trim();
    const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
    const words = text
      .replace(/[\u3400-\u9fff]/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    const count = cjk + words;
    elements.wordCount.textContent = `${count} 字`;
  }

  function updateNote(patch, options = {}) {
    const note = activeNote();
    if (!note) return;
    Object.assign(note, patch, { updatedAt: Date.now() });
    scheduleSave();
    if (options.renderActive) {
      renderActiveNote();
    }
    scheduleListRender();
  }

  function selectNote(id) {
    if (id === activeId) {
      closeLibrary();
      return;
    }
    activeId = id;
    localStorage.setItem(ACTIVE_KEY, activeId);
    closeLibrary();
    renderAll();
    elements.noteContent.focus({ preventScroll: true });
  }

  function createNote() {
    const note = createBlankNote();
    data.notes.push(note);
    activeId = note.id;
    localStorage.setItem(ACTIVE_KEY, activeId);
    persistNow();
    renderAll();
    closeLibrary();
    requestAnimationFrame(() => {
      elements.titleInput.focus();
      elements.titleInput.select();
    });
  }

  function duplicateNote() {
    const source = activeNote();
    if (!source) return;
    const copy = {
      ...source,
      id: createId(),
      title: `${source.title || "未命名笔记"}（副本）`.slice(0, 80),
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    data.notes.push(copy);
    activeId = copy.id;
    localStorage.setItem(ACTIVE_KEY, activeId);
    persistNow();
    renderAll();
    showToast("已复制为独立的一页");
  }

  function deleteActiveNote() {
    const note = activeNote();
    if (!note) return;
    const confirmed = window.confirm(`确定删除“${note.title || "未命名笔记"}”吗？\n\n删除后可用之前的 JSON 备份恢复。`);
    if (!confirmed) return;

    data.notes = data.notes.filter((item) => item.id !== note.id);
    if (!data.notes.length) {
      const blank = createBlankNote();
      data.notes.push(blank);
    }
    activeId = getSortedNotes()[0].id;
    localStorage.setItem(ACTIVE_KEY, activeId);
    persistNow();
    renderAll();
    showToast("笔记已删除");
  }

  function scheduleSave() {
    elements.saveStatus.textContent = "正在保存…";
    elements.saveStatus.classList.add("is-saving");
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persistNow, 320);
  }

  function persistNow() {
    window.clearTimeout(saveTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(ACTIVE_KEY, activeId);
      lastSavedAt = new Date();
      elements.saveStatus.textContent = "已保存";
      elements.saveStatus.classList.remove("is-saving");
      updateStorageSummary();
    } catch (error) {
      console.error("本地保存失败", error);
      elements.saveStatus.textContent = "保存失败";
      elements.saveStatus.classList.add("is-saving");
      showToast("浏览器存储空间不足，请先下载备份");
    }
  }

  function updateStorageSummary() {
    if (!lastSavedAt) {
      elements.storageSummary.textContent = `${data.notes.length} 页 · 自动保存在当前浏览器`;
      return;
    }
    const time = new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(lastSavedAt);
    elements.storageSummary.textContent = `${data.notes.length} 页 · ${time} 已保存`;
  }

  function scheduleListRender() {
    if (listRenderFrame) return;
    listRenderFrame = requestAnimationFrame(() => {
      listRenderFrame = null;
      renderNoteList();
    });
  }

  function setFilter(filter) {
    currentFilter = filter;
    elements.filterRow.querySelectorAll("[data-filter]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === filter);
    });
    renderNoteList();
  }

  function cycleStatus() {
    const note = activeNote();
    if (!note) return;
    const order = ["learning", "review", "mastered"];
    const next = order[(order.indexOf(note.status) + 1) % order.length];
    updateNote({ status: next }, { renderActive: true });
  }

  function togglePin() {
    const note = activeNote();
    if (!note) return;
    note.pinned = !note.pinned;
    note.updatedAt = Date.now();
    renderActiveNote();
    renderNoteList();
    persistNow();
    showToast(note.pinned ? "已置顶这一页" : "已取消置顶");
  }

  function openSettings() {
    elements.settingsPanel.classList.add("is-open");
    elements.settingsOverlay.classList.add("is-visible");
    elements.settingsPanel.setAttribute("aria-hidden", "false");
    elements.paperPanelBtn.setAttribute("aria-expanded", "true");
    elements.courseInput.value = activeNote()?.course || "";
    closeMoreMenu();
  }

  function closeSettings() {
    elements.settingsPanel.classList.remove("is-open");
    elements.settingsOverlay.classList.remove("is-visible");
    elements.settingsPanel.setAttribute("aria-hidden", "true");
    elements.paperPanelBtn.setAttribute("aria-expanded", "false");
  }

  function openLibrary() {
    elements.library.classList.add("is-open");
    elements.libraryOverlay.classList.add("is-visible");
    closeSettings();
  }

  function closeLibrary() {
    elements.library.classList.remove("is-open");
    elements.libraryOverlay.classList.remove("is-visible");
  }

  function toggleFocusMode() {
    document.body.classList.toggle("is-focused");
    const focused = document.body.classList.contains("is-focused");
    elements.focusBtn.setAttribute("aria-label", focused ? "退出专注模式" : "进入专注模式");
    elements.focusBtn.title = focused ? "退出专注模式" : "专注模式";
    showToast(focused ? "已进入专注模式" : "已退出专注模式");
    closeMoreMenu();
  }

  function closeMoreMenu() {
    elements.moreMenu.hidden = true;
    elements.moreBtn.setAttribute("aria-expanded", "false");
  }

  function toggleMoreMenu() {
    const willOpen = elements.moreMenu.hidden;
    elements.moreMenu.hidden = !willOpen;
    elements.moreBtn.setAttribute("aria-expanded", String(willOpen));
  }

  function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 2200);
  }

  function exportMarkdown() {
    const note = activeNote();
    if (!note) return;
    const markdown = [
      `# ${note.title || "未命名笔记"}`,
      "",
      `> 课程：${note.course}`,
      `> 状态：${STATUS_LABELS[note.status]}`,
      `> 纸张：${PAPER_NAMES[note.paper]} · ${note.size.toUpperCase()} · ${
        note.orientation === "portrait" ? "纵向" : "横向"
      }`,
      `> 更新时间：${new Date(note.updatedAt).toLocaleString("zh-CN")}`,
      "",
      note.content || "_这一页还没有内容。_",
      "",
    ].join("\n");
    downloadFile(`${safeFilename(note.title)}.md`, markdown, "text/markdown;charset=utf-8");
    showToast("Markdown 已导出");
  }

  function downloadBackup() {
    const payload = {
      app: "纸间 AI",
      version: 1,
      exportedAt: new Date().toISOString(),
      notes: data.notes,
    };
    downloadFile(
      `纸间AI-笔记备份-${formatFileDate(new Date())}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8",
    );
    showToast("全部笔记已备份");
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function safeFilename(value) {
    return (value || "未命名笔记")
      .replace(/[\\/:*?"<>|]/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
  }

  function formatFileDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  async function importBackup(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawNotes = Array.isArray(parsed) ? parsed : parsed.notes;
      if (!Array.isArray(rawNotes)) {
        throw new Error("文件中没有可识别的笔记列表");
      }
      const importedNotes = rawNotes.map(normalizeNote).filter(Boolean);
      if (!importedNotes.length) {
        throw new Error("备份中没有有效笔记");
      }
      const confirmed = window.confirm(`找到 ${importedNotes.length} 页笔记，是否合并到当前笔记库？\n\n相同笔记会被更新。`);
      if (!confirmed) return;

      const byId = new Map(data.notes.map((note) => [note.id, note]));
      importedNotes.forEach((note) => byId.set(note.id, note));
      data.notes = [...byId.values()];
      activeId = importedNotes[0].id;
      localStorage.setItem(ACTIVE_KEY, activeId);
      persistNow();
      renderAll();
      showToast(`已导入 ${importedNotes.length} 页笔记`);
    } catch (error) {
      console.error(error);
      showToast(`导入失败：${error.message}`);
    } finally {
      elements.importFileInput.value = "";
    }
  }

  function openCourseModal() {
    const note = activeNote();
    if (!note) return;
    elements.courseModalInput.value = note.course;
    elements.courseModal.hidden = false;
    requestAnimationFrame(() => {
      elements.courseModalInput.focus();
      elements.courseModalInput.select();
    });
  }

  function closeCourseModal() {
    elements.courseModal.hidden = true;
  }

  function bindEvents() {
    elements.newNoteBtn.addEventListener("click", createNote);
    elements.openLibraryBtn.addEventListener("click", openLibrary);
    elements.closeLibraryBtn.addEventListener("click", closeLibrary);
    elements.libraryOverlay.addEventListener("click", closeLibrary);

    elements.noteList.addEventListener("click", (event) => {
      const item = event.target.closest("[data-note-id]");
      if (item) selectNote(item.dataset.noteId);
    });

    elements.searchInput.addEventListener("input", (event) => {
      searchTerm = event.target.value;
      renderNoteList();
    });

    elements.filterRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (button) setFilter(button.dataset.filter);
    });

    elements.titleInput.addEventListener("input", (event) => {
      const title = event.target.value.slice(0, 80);
      updateNote({ title });
      document.title = `${title || "未命名笔记"} · 纸间 AI`;
    });

    elements.titleInput.addEventListener("blur", () => {
      if (!elements.titleInput.value.trim()) {
        elements.titleInput.value = "未命名笔记";
        updateNote({ title: "未命名笔记" });
      }
    });

    elements.noteContent.addEventListener("input", (event) => {
      updateNote({ content: event.target.value });
      updateWordCount();
    });

    elements.noteContent.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        const textarea = event.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.setRangeText("  ", start, end, "end");
        updateNote({ content: textarea.value });
        updateWordCount();
      }
    });

    elements.statusButton.addEventListener("click", cycleStatus);
    elements.pinBtn.addEventListener("click", togglePin);
    elements.focusBtn.addEventListener("click", toggleFocusMode);
    elements.printBtn.addEventListener("click", () => {
      closeMoreMenu();
      window.print();
    });
    elements.moreBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMoreMenu();
    });
    elements.moreMenu.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      closeMoreMenu();
      if (button.dataset.action === "duplicate") duplicateNote();
      if (button.dataset.action === "export") exportMarkdown();
      if (button.dataset.action === "delete") deleteActiveNote();
    });

    elements.paperPanelBtn.addEventListener("click", openSettings);
    elements.viewSettingsBtn.addEventListener("click", openSettings);
    elements.closeSettingsBtn.addEventListener("click", closeSettings);
    elements.doneSettingsBtn.addEventListener("click", closeSettings);
    elements.settingsOverlay.addEventListener("click", closeSettings);

    elements.paperGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-paper]");
      if (!button) return;
      updateNote({ paper: button.dataset.paper }, { renderActive: true });
    });

    elements.sizeControl.addEventListener("click", (event) => {
      const button = event.target.closest("[data-size]");
      if (!button) return;
      updateNote({ size: button.dataset.size }, { renderActive: true });
    });

    elements.orientationOptions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-orientation]");
      if (!button) return;
      updateNote({ orientation: button.dataset.orientation }, { renderActive: true });
    });

    elements.pageSizeSelect.addEventListener("change", (event) => {
      updateNote({ size: event.target.value }, { renderActive: true });
    });

    elements.orientationBtn.addEventListener("click", () => {
      const note = activeNote();
      if (!note) return;
      updateNote(
        { orientation: note.orientation === "portrait" ? "landscape" : "portrait" },
        { renderActive: true },
      );
    });

    [elements.inkPicker, elements.settingsInkRow].forEach((container) => {
      container.addEventListener("click", (event) => {
        const button = event.target.closest("[data-ink]");
        if (!button) return;
        updateNote({ ink: button.dataset.ink }, { renderActive: true });
      });
    });

    elements.fontDownBtn.addEventListener("click", () => {
      const note = activeNote();
      if (!note) return;
      updateNote({ fontSize: Math.max(13, note.fontSize - 1) }, { renderActive: true });
    });

    elements.fontUpBtn.addEventListener("click", () => {
      const note = activeNote();
      if (!note) return;
      updateNote({ fontSize: Math.min(24, note.fontSize + 1) }, { renderActive: true });
    });

    elements.resetPageBtn.addEventListener("click", () => {
      updateNote({ ...DEFAULT_STYLE }, { renderActive: true });
      showToast("已恢复默认页面样式");
    });

    elements.courseInput.addEventListener("input", (event) => {
      const course = event.target.value.slice(0, 24);
      elements.courseLabel.textContent = course || "人工智能";
      updateNote({ course });
    });

    elements.courseInput.addEventListener("change", () => {
      if (!elements.courseInput.value.trim()) {
        elements.courseInput.value = "人工智能";
        updateNote({ course: "人工智能" }, { renderActive: true });
      }
    });

    elements.courseButton.addEventListener("click", openCourseModal);
    elements.cancelCourseBtn.addEventListener("click", closeCourseModal);
    elements.courseModal.addEventListener("click", (event) => {
      if (event.target === elements.courseModal) closeCourseModal();
    });
    elements.courseForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const course = elements.courseModalInput.value.trim().slice(0, 24) || "人工智能";
      updateNote({ course }, { renderActive: true });
      closeCourseModal();
      showToast("课程名称已更新");
    });

    elements.backupBtn.addEventListener("click", downloadBackup);
    elements.importBtn.addEventListener("click", () => elements.importFileInput.click());
    elements.importFileInput.addEventListener("change", (event) => importBackup(event.target.files?.[0]));

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".more-wrap")) closeMoreMenu();
    });

    document.addEventListener("keydown", (event) => {
      const command = event.ctrlKey || event.metaKey;
      if (command && event.key.toLowerCase() === "n") {
        event.preventDefault();
        createNote();
      }
      if (command && event.key.toLowerCase() === "s") {
        event.preventDefault();
        persistNow();
        showToast("笔记已保存");
      }
      if (command && event.key.toLowerCase() === "p") {
        event.preventDefault();
        window.print();
      }
      if (
        event.key === "/" &&
        !command &&
        !event.altKey &&
        !event.target.matches("input, textarea, [contenteditable='true']")
      ) {
        event.preventDefault();
        if (window.innerWidth <= 820) openLibrary();
        elements.searchInput.focus();
      }
      if (event.key === "Escape") {
        if (!elements.courseModal.hidden) {
          closeCourseModal();
          return;
        }
        closeSettings();
        closeLibrary();
        closeMoreMenu();
      }
    });

    window.addEventListener("beforeunload", persistNow);
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeLibrary();
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch((error) => {
          console.warn("离线缓存注册失败", error);
        });
      });
    }
  }
})();
