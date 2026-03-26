// NanoBanana Prompt Generator - Service Worker
// 툴바 아이콘 클릭 시 사이드 패널 열기

chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ tabId: tab.id });
});

// 모든 탭에서 사이드 패널 허용
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});
