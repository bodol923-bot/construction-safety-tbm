/**
 * 건설현장 공종별 안전점검 체크리스트 & TBM 요약 웹앱 메인 로직
 * - 로컬 상태 및 localStorage 자동 저장/복원
 * - 공종별 위험 요인 카드, 인터랙티브 체크리스트, 실시간 KPI 및 조치필요 리포트 생성
 * - 클립보드 복사, window.print() 인쇄/PDF, 초기화 모달, 시연용 예시 채우기 지원
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'construction_safety_tbm_v1';
  const TRADES = window.SAFETY_TRADES || [];

  const STATUS_LABELS = {
    pass: '양호',
    action: '조치필요',
    na: '해당없음',
    pending: '미점검'
  };

  /**
   * 오늘 날짜를 YYYY-MM-DD 문자열로 반환
   */
  function getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * 기본 상태 객체 생성
   */
  function createDefaultState() {
    return {
      siteName: '',
      inspectionDate: getTodayString(),
      inspectorName: '',
      selectedTrade: 'all', // 'all' 또는 공종 id
      statusFilter: 'all',  // 'all' | 'pending' | 'pass' | 'action' | 'na'
      checks: {}            // { [itemId]: { status: 'pass'|'action'|'na', note: string } }
    };
  }

  /**
   * HTML 특수문자 이스케이프 (XSS 방지)
   */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * localStorage에서 상태 로드
   */
  function loadState() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        inspectionDate: parsed.inspectionDate || fallback.inspectionDate,
        checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {}
      };
    } catch (err) {
      console.warn('저장된 점검 데이터를 불러오지 못했습니다:', err);
      return fallback;
    }
  }

  /**
   * localStorage에 상태 저장 + 저장 표시기 업데이트
   */
  let saveTimer = null;
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const textEl = document.getElementById('saveIndicatorText');
      if (textEl) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        textEl.textContent = `자동 저장됨 (${hh}:${mm})`;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          textEl.textContent = '로컬 자동 저장됨';
        }, 3000);
      }
    } catch (err) {
      console.warn('로컬 저장소 저장 실패:', err);
    }
  }

  // 앱 전역 상태
  let state = loadState();

  // DOM 요소 캐시
  const dom = {
    siteName: document.getElementById('siteName'),
    inspectionDate: document.getElementById('inspectionDate'),
    inspectorName: document.getElementById('inspectorName'),
    tradeSelect: document.getElementById('tradeSelect'),
    tradeTabs: document.getElementById('tradeTabs'),

    kpiScopeTag: document.getElementById('kpiScopeTag'),
    kpiTotalCount: document.getElementById('kpiTotalCount'),
    kpiCheckedSubtext: document.getElementById('kpiCheckedSubtext'),
    kpiProgressBadge: document.getElementById('kpiProgressBadge'),
    kpiCompletionRate: document.getElementById('kpiCompletionRate'),
    kpiStatusMix: document.getElementById('kpiStatusMix'),
    kpiProgressBarWrap: document.getElementById('kpiProgressBarWrap'),
    kpiProgressFill: document.getElementById('kpiProgressFill'),
    kpiActionCard: document.getElementById('kpiActionCard'),
    kpiActionPill: document.getElementById('kpiActionPill'),
    kpiActionCount: document.getElementById('kpiActionCount'),
    kpiActionSubtext: document.getElementById('kpiActionSubtext'),

    hazardSection: document.getElementById('hazardSection'),
    checklistHeading: document.getElementById('checklistHeading'),
    visibleItemCount: document.getElementById('visibleItemCount'),
    statusFilterChips: document.getElementById('statusFilterChips'),
    checklistContainer: document.getElementById('checklistContainer'),

    reportActionBadge: document.getElementById('reportActionBadge'),
    reportOverallRate: document.getElementById('reportOverallRate'),
    reportPassCount: document.getElementById('reportPassCount'),
    reportActionCount: document.getElementById('reportActionCount'),
    reportNaCount: document.getElementById('reportNaCount'),
    actionScopeHint: document.getElementById('actionScopeHint'),
    actionSummaryList: document.getElementById('actionSummaryList'),

    btnLoadDemo: document.getElementById('btnLoadDemo'),
    btnCopyReport: document.getElementById('btnCopyReport'),
    btnPrintReport: document.getElementById('btnPrintReport'),
    btnResetChecklist: document.getElementById('btnResetChecklist'),

    resetModal: document.getElementById('resetModal'),
    btnCloseResetModal: document.getElementById('btnCloseResetModal'),
    btnCancelReset: document.getElementById('btnCancelReset'),
    btnResetChecksOnly: document.getElementById('btnResetChecksOnly'),
    btnResetAll: document.getElementById('btnResetAll'),

    toastContainer: document.getElementById('toastContainer'),

    // 인쇄용 메타 영역
    printSiteName: document.getElementById('printSiteName'),
    printDate: document.getElementById('printDate'),
    printInspector: document.getElementById('printInspector'),
    printSignInspector: document.getElementById('printSignInspector'),
    printTradeScope: document.getElementById('printTradeScope'),
    printSummaryLine: document.getElementById('printSummaryLine')
  };

  /**
   * 특정 항목의 현재 점검 상태/메모 조회
   */
  function getItemRecord(itemId) {
    const rec = state.checks[itemId];
    return {
      status: rec && rec.status ? rec.status : 'pending',
      note: rec && typeof rec.note === 'string' ? rec.note : ''
    };
  }

  /**
   * 주어진 공종 배열에 대한 통계 계산
   */
  function computeStats(tradesList) {
    let total = 0;
    let pass = 0;
    let action = 0;
    let na = 0;

    tradesList.forEach((trade) => {
      trade.items.forEach((item) => {
        total += 1;
        const { status } = getItemRecord(item.id);
        if (status === 'pass') pass += 1;
        else if (status === 'action') action += 1;
        else if (status === 'na') na += 1;
      });
    });

    const checked = pass + action + na;
    const pending = total - checked;
    const rate = total > 0 ? Math.round((checked / total) * 100) : 0;

    return { total, checked, pending, pass, action, na, rate };
  }

  /**
   * 현재 선택된 공종 배열 반환
   */
  function getActiveTrades() {
    if (state.selectedTrade === 'all') return TRADES;
    const found = TRADES.find((t) => t.id === state.selectedTrade);
    return found ? [found] : TRADES;
  }

  /**
   * 토스트 메시지 표시
   */
  function showToast(message, variant = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast${variant === 'warning' ? ' is-warning' : ''}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  /**
   * 드롭다운 옵션 초기 구성
   */
  function initTradeDropdown() {
    const totalItems = TRADES.reduce((sum, t) => sum + t.items.length, 0);
    dom.tradeSelect.innerHTML = `<option value="all">전체 보기 (4개 공종 · ${totalItems}개 항목)</option>`;
    TRADES.forEach((trade, idx) => {
      const opt = document.createElement('option');
      opt.value = trade.id;
      opt.textContent = `${idx + 1}. ${trade.name} (${trade.items.length}개 항목)`;
      dom.tradeSelect.appendChild(opt);
    });
  }

  /**
   * 현장 기본정보 입력칸 동기화
   */
  function syncSiteInputs() {
    dom.siteName.value = state.siteName;
    dom.inspectionDate.value = state.inspectionDate;
    dom.inspectorName.value = state.inspectorName;
    dom.tradeSelect.value = state.selectedTrade;
  }

  /**
   * 1) 공종 선택 탭 렌더링
   */
  function renderTradeTabs() {
    const overall = computeStats(TRADES);
    const tabsHtml = [];

    // 전체 보기 탭
    tabsHtml.push(`
      <button
        type="button"
        role="tab"
        class="trade-tab ${state.selectedTrade === 'all' ? 'is-active' : ''}"
        aria-selected="${state.selectedTrade === 'all'}"
        data-trade="all"
      >
        <span>전체 보기</span>
        <span class="tab-badge">${overall.checked}/${overall.total}</span>
        ${overall.action > 0 ? `<span class="tab-alert-dot" title="조치필요 항목 수">조치 ${overall.action}</span>` : ''}
      </button>
    `);

    // 4개 공종 탭
    TRADES.forEach((trade) => {
      const stats = computeStats([trade]);
      const isActive = state.selectedTrade === trade.id;
      tabsHtml.push(`
        <button
          type="button"
          role="tab"
          class="trade-tab ${isActive ? 'is-active' : ''}"
          aria-selected="${isActive}"
          data-trade="${escapeHtml(trade.id)}"
        >
          <span>${escapeHtml(trade.shortName)}</span>
          <span class="tab-badge">${stats.checked}/${stats.total}</span>
          ${stats.action > 0 ? `<span class="tab-alert-dot" title="조치필요 항목 수">${stats.action}</span>` : ''}
        </button>
      `);
    });

    dom.tradeTabs.innerHTML = tabsHtml.join('');
  }

  /**
   * 2) 실시간 KPI 요약 지표 렌더링
   */
  function renderKpis() {
    const activeTrades = getActiveTrades();
    const stats = computeStats(activeTrades);
    const scopeLabel = state.selectedTrade === 'all' ? '전체 4개 공종' : activeTrades[0].name;

    dom.kpiScopeTag.textContent = scopeLabel;
    dom.kpiTotalCount.textContent = stats.total;
    dom.kpiCheckedSubtext.textContent = `점검 완료 ${stats.checked}개 · 미점검 ${stats.pending}개`;

    dom.kpiCompletionRate.textContent = `${stats.rate}%`;
    dom.kpiProgressBadge.textContent = `${stats.checked}/${stats.total}`;
    dom.kpiStatusMix.textContent = `양호 ${stats.pass} · 해당없음 ${stats.na}`;
    dom.kpiProgressFill.style.width = `${stats.rate}%`;
    dom.kpiProgressBarWrap.setAttribute('aria-valuenow', String(stats.rate));

    dom.kpiActionCount.textContent = stats.action;
    if (stats.action > 0) {
      dom.kpiActionCard.classList.add('has-actions');
      dom.kpiActionPill.textContent = '즉시 조치';
      dom.kpiActionSubtext.textContent = `${scopeLabel} 기준 ${stats.action}건의 시정조치가 필요합니다.`;
    } else {
      dom.kpiActionCard.classList.remove('has-actions');
      dom.kpiActionPill.textContent = '특이사항 없음';
      dom.kpiActionSubtext.textContent = '현재 조치필요로 표시된 항목이 없습니다.';
    }
  }

  /**
   * 3) 공종별 핵심 위험 요인 카드 렌더링
   */
  function renderHazardSection() {
    if (state.selectedTrade === 'all') {
      const cardsHtml = TRADES.map((trade) => {
        const stats = computeStats([trade]);
        const tagsHtml = trade.hazards
          .map((h) => `<span class="hazard-mini-tag">${escapeHtml(h.label)}</span>`)
          .join('');
        return `
          <article
            class="hazard-mini-card"
            style="border-top-color: ${escapeHtml(trade.accentColor)}"
            data-jump-trade="${escapeHtml(trade.id)}"
            title="${escapeHtml(trade.name)}만 집중 점검하기"
          >
            <div class="hazard-mini-top">
              <span class="hazard-mini-name">${escapeHtml(trade.name)}</span>
              <span class="hazard-mini-stat">${stats.checked}/${stats.total} 완료</span>
            </div>
            <p class="hazard-mini-sub">${escapeHtml(trade.subtitle)}</p>
            <div class="hazard-mini-tags">${tagsHtml}</div>
            <p class="hazard-mini-tip">${escapeHtml(trade.precautions[0])}</p>
          </article>
        `;
      }).join('');

      dom.hazardSection.innerHTML = `<div class="hazard-overview-grid">${cardsHtml}</div>`;
      return;
    }

    const trade = getActiveTrades()[0];
    const badgesHtml = trade.hazards
      .map(
        (h) => `
        <span class="hazard-badge ${h.severity === 'medium' ? 'is-medium' : ''}">
          ⚠ ${escapeHtml(h.label)}
        </span>
      `
      )
      .join('');

    const precautionsHtml = trade.precautions
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    dom.hazardSection.innerHTML = `
      <article class="hazard-card" style="border-left-color: ${escapeHtml(trade.accentColor)}">
        <div class="hazard-card-header">
          <div>
            <span class="hazard-kicker">TBM 핵심 위험 요인 및 사전 주의사항</span>
            <h2 class="hazard-title">${escapeHtml(trade.name)} 주요 위험 포인트</h2>
            <p class="hazard-subtitle">${escapeHtml(trade.subtitle)}</p>
          </div>
          <div class="hazard-badges" aria-label="주요 재해 유형">
            ${badgesHtml}
          </div>
        </div>
        <ul class="hazard-precautions">
          ${precautionsHtml}
        </ul>
      </article>
    `;
  }

  /**
   * 4) 인터랙티브 안전점검 체크리스트 렌더링
   */
  function renderChecklist() {
    const activeTrades = getActiveTrades();
    const filter = state.statusFilter;
    let totalVisible = 0;

    dom.checklistHeading.textContent =
      state.selectedTrade === 'all'
        ? '전체 공종 안전점검 체크리스트'
        : `${activeTrades[0].name} 안전점검 체크리스트`;

    // 필터 칩 활성 상태 업데이트
    dom.statusFilterChips.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === filter);
    });

    const groupsHtml = activeTrades
      .map((trade) => {
        const stats = computeStats([trade]);
        const filteredItems = trade.items.filter((item) => {
          if (filter === 'all') return true;
          return getItemRecord(item.id).status === filter;
        });

        totalVisible += filteredItems.length;
        if (filteredItems.length === 0) return '';

        const itemsHtml = filteredItems
          .map((item) => {
            const itemIndex = trade.items.findIndex((i) => i.id === item.id) + 1;
            const rec = getItemRecord(item.id);
            const statusClass = rec.status !== 'pending' ? `status-${rec.status}` : '';
            const notePlaceholder =
              rec.status === 'action'
                ? '위험 위치, 즉시 조치내용 또는 담당자를 입력하세요 (리포트 자동 반영)'
                : '현장 특이사항 또는 확인 메모 입력 (선택)';

            return `
              <div class="check-item ${statusClass}" data-item-id="${escapeHtml(item.id)}" id="item-${escapeHtml(item.id)}">
                <div class="check-item-top">
                  <div class="check-item-info">
                    <div class="check-item-badges">
                      <span class="item-num">항목 ${String(itemIndex).padStart(2, '0')}</span>
                      <span class="risk-tag">${escapeHtml(item.riskTag)}</span>
                      ${item.critical ? '<span class="critical-tag">핵심 중점</span>' : ''}
                    </div>
                    <h3 class="check-item-title">${escapeHtml(item.title)}</h3>
                    <p class="check-item-criteria">${escapeHtml(item.criteria)}</p>
                  </div>

                  <div class="status-controls" role="group" aria-label="${escapeHtml(item.title)} 점검 결과 선택">
                    <button
                      type="button"
                      class="status-btn ${rec.status === 'pass' ? 'is-selected' : ''}"
                      data-action="set-status"
                      data-item-id="${escapeHtml(item.id)}"
                      data-status="pass"
                      aria-pressed="${rec.status === 'pass'}"
                    >
                      양호
                    </button>
                    <button
                      type="button"
                      class="status-btn ${rec.status === 'action' ? 'is-selected' : ''}"
                      data-action="set-status"
                      data-item-id="${escapeHtml(item.id)}"
                      data-status="action"
                      aria-pressed="${rec.status === 'action'}"
                    >
                      조치필요
                    </button>
                    <button
                      type="button"
                      class="status-btn ${rec.status === 'na' ? 'is-selected' : ''}"
                      data-action="set-status"
                      data-item-id="${escapeHtml(item.id)}"
                      data-status="na"
                      aria-pressed="${rec.status === 'na'}"
                    >
                      해당없음
                    </button>
                  </div>

                  <span class="print-status-badge is-${escapeHtml(rec.status)}">
                    ${escapeHtml(STATUS_LABELS[rec.status])}
                  </span>
                </div>

                <div class="check-item-note-row ${rec.note.trim() === '' ? 'is-empty-note' : ''}">
                  <label class="note-label" for="note-${escapeHtml(item.id)}">비고</label>
                  <input
                    type="text"
                    id="note-${escapeHtml(item.id)}"
                    class="note-input"
                    data-note-item-id="${escapeHtml(item.id)}"
                    value="${escapeHtml(rec.note)}"
                    placeholder="${escapeHtml(notePlaceholder)}"
                    maxlength="160"
                  />
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <section class="trade-group" data-trade-group="${escapeHtml(trade.id)}">
            <header class="trade-group-header">
              <div class="trade-group-title-wrap">
                <span class="trade-color-bar" style="background-color: ${escapeHtml(trade.accentColor)}"></span>
                <div>
                  <h3 class="trade-group-title">${escapeHtml(trade.name)}</h3>
                  <span class="trade-group-sub">${escapeHtml(trade.subtitle)}</span>
                </div>
              </div>
              <div class="trade-group-meta">
                <span class="trade-group-progress">${stats.checked}/${stats.total} 점검완료 (${stats.rate}%)</span>
              </div>
            </header>
            <div class="checklist-items">
              ${itemsHtml}
            </div>
          </section>
        `;
      })
      .filter(Boolean)
      .join('');

    dom.visibleItemCount.textContent = `${totalVisible}건 표시`;

    if (totalVisible === 0) {
      dom.checklistContainer.innerHTML = `
        <div class="empty-state">
          선택한 필터 조건(<strong>${escapeHtml(STATUS_LABELS[filter] || '전체')}</strong>)에 해당하는 점검 항목이 없습니다.
        </div>
      `;
    } else {
      dom.checklistContainer.innerHTML = groupsHtml;
    }
  }

  /**
   * 5) 우측 점검 결과 요약 리포트 및 조치필요 목록 렌더링
   */
  function renderReportSummary() {
    const overall = computeStats(TRADES);
    const activeTrades = getActiveTrades();

    // 조치필요 항목은 전체 공종 기준으로 집계(단, 특정 공종 선택 시에도 누락되지 않도록 안내 표시)
    const actionItems = [];
    TRADES.forEach((trade) => {
      trade.items.forEach((item) => {
        const rec = getItemRecord(item.id);
        if (rec.status === 'action') {
          actionItems.push({ trade, item, note: rec.note.trim() });
        }
      });
    });

    dom.reportOverallRate.textContent = `${overall.rate}%`;
    dom.reportPassCount.textContent = overall.pass;
    dom.reportActionCount.textContent = overall.action;
    dom.reportNaCount.textContent = overall.na;

    dom.reportActionBadge.textContent = `조치필요 ${actionItems.length}건`;
    dom.reportActionBadge.classList.toggle('has-actions', actionItems.length > 0);
    dom.actionScopeHint.textContent = '전체 4개 공종 자동 집계';

    if (actionItems.length === 0) {
      dom.actionSummaryList.innerHTML = `
        <div class="action-empty-box">
          <strong>현재 조치필요 항목이 없습니다.</strong>
          체크리스트에서 위험 요인을 발견해 <b>[조치필요]</b>를 선택하면 이곳에 자동으로 요약됩니다.
        </div>
      `;
    } else {
      dom.actionSummaryList.innerHTML = actionItems
        .map(
          ({ trade, item, note }) => `
          <article class="action-item-card" data-focus-item="${escapeHtml(item.id)}" data-focus-trade="${escapeHtml(trade.id)}" style="cursor: pointer;" title="해당 점검 항목으로 이동">
            <div class="action-item-meta">
              <span class="action-trade-pill">${escapeHtml(trade.shortName)}</span>
              <span class="action-risk-text">${escapeHtml(item.riskTag)}</span>
            </div>
            <h4 class="action-item-title">${escapeHtml(item.title)}</h4>
            <p class="action-item-note ${note ? '' : 'is-empty'}">
              ${note ? `조치 메모: ${escapeHtml(note)}` : '조치 메모 미입력 (클릭하여 조치 내용 기록)'}
            </p>
          </article>
        `
        )
        .join('');
    }

    // 인쇄 전용 헤더 정보 최신화
    const siteLabel = state.siteName.trim() || '미입력 (현장명 기입 필요)';
    const inspectorLabel = state.inspectorName.trim() || '미입력';
    const scopeText =
      state.selectedTrade === 'all'
        ? '전체 4개 공종 (가설 · 토공 · 철골·콘크리트 · 설비 배관·덕트)'
        : `${activeTrades[0].name} (${activeTrades[0].subtitle})`;

    dom.printSiteName.textContent = siteLabel;
    dom.printDate.textContent = state.inspectionDate || getTodayString();
    dom.printInspector.textContent = inspectorLabel;
    dom.printSignInspector.textContent = state.inspectorName.trim();
    dom.printTradeScope.textContent = scopeText;
    dom.printSummaryLine.textContent = `전체 ${overall.total}개 항목 중 ${overall.checked}개 점검 완료(${overall.rate}%) — 양호 ${overall.pass}건 / 조치필요 ${overall.action}건 / 해당없음 ${overall.na}건`;
  }

  /**
   * 전체 UI 재렌더링
   */
  function renderAll() {
    syncSiteInputs();
    renderTradeTabs();
    renderKpis();
    renderHazardSection();
    renderChecklist();
    renderReportSummary();
  }

  /**
   * 클립보드 복사용 텍스트 리포트 생성
   */
  function buildPlainTextReport() {
    const overall = computeStats(TRADES);
    const siteName = state.siteName.trim() || '(현장명 미입력)';
    const dateStr = state.inspectionDate || getTodayString();
    const inspector = state.inspectorName.trim() || '(점검자 미입력)';

    const lines = [
      '========================================',
      '[건설현장 공종별 안전점검 및 TBM 결과 요약]',
      '========================================',
      `- 현장명: ${siteName}`,
      `- 점검일자: ${dateStr}`,
      `- 점검자: ${inspector}`,
      `- 점검 현황: 총 ${overall.total}개 중 ${overall.checked}개 완료 (${overall.rate}%)`,
      `  (양호 ${overall.pass}건 / 조치필요 ${overall.action}건 / 해당없음 ${overall.na}건 / 미점검 ${overall.pending}건)`,
      ''
    ];

    // 조치필요 항목 요약
    const actionItems = [];
    TRADES.forEach((trade) => {
      trade.items.forEach((item) => {
        const rec = getItemRecord(item.id);
        if (rec.status === 'action') {
          actionItems.push({ trade, item, note: rec.note.trim() });
        }
      });
    });

    lines.push(`[1. 위험 · 시정조치 필요 목록 (${actionItems.length}건)]`);
    if (actionItems.length === 0) {
      lines.push(' - 조치필요 항목 없음 (특이사항 없음)');
    } else {
      actionItems.forEach(({ trade, item, note }, idx) => {
        lines.push(` ${idx + 1}. [${trade.name} / ${item.riskTag}] ${item.title}`);
        lines.push(`    · 조치 메모: ${note || '미입력'}`);
      });
    }

    lines.push('');
    lines.push('[2. 공종별 점검 요약]');
    TRADES.forEach((trade) => {
      const s = computeStats([trade]);
      lines.push(
        ` - ${trade.name}: 완료 ${s.checked}/${s.total} (${s.rate}%) | 양호 ${s.pass}, 조치필요 ${s.action}, 해당없음 ${s.na}`
      );
    });

    lines.push('========================================');
    return lines.join('\n');
  }

  /**
   * 클립보드 복사 실행 (file:// 환경 포함 안정적 폴백 제공)
   */
  async function copyReportText() {
    const text = buildPlainTextReport();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      showToast('점검 결과 요약 텍스트가 클립보드에 복사되었습니다.');
    } catch (err) {
      console.error('복사 오류:', err);
      showToast('클립보드 복사에 실패했습니다. 브라우저 권한을 확인해주세요.', 'warning');
    }
  }

  /**
   * 초기화 모달 열기 / 닫기
   */
  function openResetModal() {
    dom.resetModal.hidden = false;
  }

  function closeResetModal() {
    dom.resetModal.hidden = true;
  }

  /**
   * 이벤트 바인딩
   */
  function bindEvents() {
    // 현장 기본정보 입력
    dom.siteName.addEventListener('input', (e) => {
      state.siteName = e.target.value;
      saveState();
      renderReportSummary();
    });

    dom.inspectionDate.addEventListener('change', (e) => {
      state.inspectionDate = e.target.value || getTodayString();
      saveState();
      renderReportSummary();
    });

    dom.inspectorName.addEventListener('input', (e) => {
      state.inspectorName = e.target.value;
      saveState();
      renderReportSummary();
    });

    // 공종 드롭다운 선택
    dom.tradeSelect.addEventListener('change', (e) => {
      state.selectedTrade = e.target.value;
      saveState();
      renderAll();
    });

    // 공종 탭 클릭 (이벤트 위임)
    dom.tradeTabs.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.trade-tab');
      if (!tabBtn) return;
      state.selectedTrade = tabBtn.dataset.trade;
      saveState();
      renderAll();
    });

    // 전체 보기 위험 요약 미니카드 클릭 시 해당 공종으로 전환
    dom.hazardSection.addEventListener('click', (e) => {
      const miniCard = e.target.closest('[data-jump-trade]');
      if (!miniCard) return;
      state.selectedTrade = miniCard.dataset.jumpTrade;
      saveState();
      renderAll();
    });

    // 상태 필터 칩 클릭
    dom.statusFilterChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      state.statusFilter = chip.dataset.filter;
      saveState();
      renderChecklist();
    });

    // 체크리스트 상태 버튼 클릭 (이벤트 위임)
    dom.checklistContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="set-status"]');
      if (!btn) return;

      const itemId = btn.dataset.itemId;
      const nextStatus = btn.dataset.status;
      const current = getItemRecord(itemId);

      // 이미 선택된 버튼을 다시 누르면 미점검(pending)으로 토글
      const resolvedStatus = current.status === nextStatus ? 'pending' : nextStatus;

      state.checks[itemId] = {
        status: resolvedStatus,
        note: current.note
      };

      saveState();
      renderTradeTabs();
      renderKpis();
      renderHazardSection();
      renderChecklist();
      renderReportSummary();
    });

    // 비고(메모) 입력 시 포커스 유지를 위해 체크리스트 전체 재렌더링 없이 상태/리포트만 갱신
    dom.checklistContainer.addEventListener('input', (e) => {
      const noteInput = e.target.closest('.note-input');
      if (!noteInput) return;

      const itemId = noteInput.dataset.noteItemId;
      const current = getItemRecord(itemId);
      state.checks[itemId] = {
        status: current.status,
        note: noteInput.value
      };

      const noteRow = noteInput.closest('.check-item-note-row');
      if (noteRow) {
        noteRow.classList.toggle('is-empty-note', noteInput.value.trim() === '');
      }

      saveState();
      renderReportSummary();
    });

    // 우측 조치필요 카드 클릭 시 해당 항목으로 포커스 이동
    dom.actionSummaryList.addEventListener('click', (e) => {
      const card = e.target.closest('[data-focus-item]');
      if (!card) return;
      const itemId = card.dataset.focusItem;
      const tradeId = card.dataset.focusTrade;

      if (state.selectedTrade !== 'all' && state.selectedTrade !== tradeId) {
        state.selectedTrade = tradeId;
      }
      if (state.statusFilter !== 'all' && state.statusFilter !== 'action') {
        state.statusFilter = 'all';
      }
      saveState();
      renderAll();

      const targetEl = document.getElementById(`item-${itemId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const inputEl = document.getElementById(`note-${itemId}`);
        if (inputEl) inputEl.focus();
      }
    });

    // 시연용 예시 채우기
    dom.btnLoadDemo.addEventListener('click', () => {
      const demo = window.SAFETY_DEMO_STATE;
      if (!demo) return;
      state.siteName = demo.siteName;
      state.inspectionDate = getTodayString();
      state.inspectorName = demo.inspectorName;
      state.selectedTrade = 'all';
      state.statusFilter = 'all';
      state.checks = JSON.parse(JSON.stringify(demo.checks));
      saveState();
      renderAll();
      showToast('시연용 샘플 안전점검 데이터가 입력되었습니다.');
    });

    // 결과 텍스트 복사
    dom.btnCopyReport.addEventListener('click', copyReportText);

    // 인쇄 / PDF 저장
    dom.btnPrintReport.addEventListener('click', () => {
      renderReportSummary();
      window.print();
    });

    // 초기화 모달 제어
    dom.btnResetChecklist.addEventListener('click', openResetModal);
    dom.btnCloseResetModal.addEventListener('click', closeResetModal);
    dom.btnCancelReset.addEventListener('click', closeResetModal);

    dom.resetModal.addEventListener('click', (e) => {
      if (e.target === dom.resetModal) closeResetModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.resetModal.hidden) {
        closeResetModal();
      }
    });

    // 체크리스트만 초기화 (현장 정보 유지)
    dom.btnResetChecksOnly.addEventListener('click', () => {
      state.checks = {};
      state.statusFilter = 'all';
      saveState();
      renderAll();
      closeResetModal();
      showToast('체크리스트 점검 항목과 메모가 초기화되었습니다.', 'warning');
    });

    // 전체 초기화 (현장 정보 포함)
    dom.btnResetAll.addEventListener('click', () => {
      state = createDefaultState();
      saveState();
      renderAll();
      closeResetModal();
      showToast('현장 정보와 모든 점검 데이터가 초기화되었습니다.', 'warning');
    });
  }

  /**
   * 앱 초기화 진입점
   */
  function init() {
    initTradeDropdown();
    bindEvents();
    renderAll();
  }

  init();
})();
