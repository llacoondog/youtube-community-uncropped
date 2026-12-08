// ==UserScript==
// @name         YouTube Community Uncropped Images
// @namespace    https://github.com/llacoondog/youtube-community-uncropped
// @version      1.4.0
// @description  유튜브 PC 웹 커뮤니티 게시물 이미지를 1:1 강제 크롭 없이 원본 비율(=s0)로 표시하며 다중 슬라이드와 실시간 ON/OFF 전환을 지원합니다.
// @author       llacoondog
// @match        https://www.youtube.com/*
// @icon         data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%25" stop-color="%23ff1744"/><stop offset="100%25" stop-color="%23c4001d"/></linearGradient></defs><rect width="128" height="128" rx="28" fill="url(%23g)"/><path d="M23 45V23h22M83 23h22v22M23 83v22h22M83 105h22V83" fill="none" stroke="%23fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="42" width="62" height="44" rx="11" fill="%23fff"/><polygon points="57,53 76,64 57,75" fill="%23e60026"/></svg>
// @updateURL    https://raw.githubusercontent.com/llacoondog/youtube-community-uncropped/main/youtube-community-uncropped.user.js
// @downloadURL  https://raw.githubusercontent.com/llacoondog/youtube-community-uncropped/main/youtube-community-uncropped.user.js
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  let isEnabled = typeof GM_getValue === 'function' ? GM_getValue('enabled', true) : true;
  let menuCommandId = null;

  const css = `
    /* 1. 정사각형 강제 비율 해제 */
    html.yt-uncrop-enabled ytd-backstage-image-renderer,
    html.yt-uncrop-enabled ytd-backstage-image-renderer #image-container,
    html.yt-uncrop-enabled ytd-backstage-image-renderer yt-img-shadow {
      height: auto !important;
      max-height: none !important;
      aspect-ratio: auto !important;
    }

    html.yt-uncrop-enabled ytd-backstage-image-renderer:not(ytd-post-multi-image-renderer ytd-backstage-image-renderer) {
      width: 100% !important;
    }

    /* 2. 다중 슬라이드 가로 스크롤 트랙 고정 */
    html.yt-uncrop-enabled ytd-post-multi-image-renderer {
      position: relative !important;
      height: auto !important;
      max-height: none !important;
    }

    html.yt-uncrop-enabled ytd-post-multi-image-renderer #scroll-container {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      max-height: none !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      scroll-snap-type: x mandatory !important;
      scrollbar-width: none !important;
    }

    html.yt-uncrop-enabled ytd-post-multi-image-renderer #scroll-container::-webkit-scrollbar {
      display: none !important;
    }

    html.yt-uncrop-enabled ytd-post-multi-image-renderer #items {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      width: 100% !important;
      height: auto !important;
      max-height: none !important;
      align-items: center !important;
    }

    html.yt-uncrop-enabled ytd-post-multi-image-renderer ytd-backstage-image-renderer {
      flex: 0 0 100% !important;
      width: 100% !important;
      min-width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      scroll-snap-align: start !important;
    }

    /* 3. 화살표 버튼 노출 및 숨김(hidden) 상태 정상 반영 */
    html.yt-uncrop-enabled ytd-post-multi-image-renderer #left-arrow,
    html.yt-uncrop-enabled ytd-post-multi-image-renderer #right-arrow,
    html.yt-uncrop-enabled ytd-post-multi-image-renderer #left-arrow-button,
    html.yt-uncrop-enabled ytd-post-multi-image-renderer #right-arrow-button {
      z-index: 99 !important;
      pointer-events: auto !important;
    }

    html.yt-uncrop-enabled ytd-post-multi-image-renderer #left-arrow[hidden],
    html.yt-uncrop-enabled ytd-post-multi-image-renderer #right-arrow[hidden] {
      display: none !important;
    }

    /* 4. 원본 비율 이미지 출력 */
    html.yt-uncrop-enabled ytd-backstage-image-renderer img {
      width: 100% !important;
      height: auto !important;
      max-height: 85vh !important;
      object-fit: contain !important;
      border-radius: 12px;
    }
  `;

  if (typeof GM_addStyle === 'function') {
    GM_addStyle(css);
  } else {
    const style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function applyEnabledClass() {
    document.documentElement.classList.toggle('yt-uncrop-enabled', isEnabled);
  }

  // 크롭 파라미터(=s640-c-fcrop64=...)를 원본(=s0)으로 치환
  function uncropImage(img) {
    if (!isEnabled || !img || !img.src) return;
    if (!img.closest('ytd-backstage-image-renderer')) return;
    if (!img.src.startsWith('http')) return;

    if (img.hasAttribute('srcset')) {
      img.removeAttribute('srcset');
    }

    if (!img.src.endsWith('=s0')) {
      if (!img.dataset.ytOrigSrc) {
        img.dataset.ytOrigSrc = img.src;
      }
      const originalUrl = img.src.replace(/=(?:s|w)\d+[^/?#]*$/, '=s0');
      if (img.src !== originalUrl) {
        img.src = originalUrl;
      }
    }
  }

  // 스위치 OFF 시 기존 1:1 크롭 이미지로 즉시 복원
  function restoreAll() {
    document.querySelectorAll('ytd-backstage-image-renderer img').forEach((img) => {
      if (img.dataset.ytOrigSrc) {
        img.src = img.dataset.ytOrigSrc;
      }
    });
    document.querySelectorAll('ytd-post-multi-image-renderer #left-arrow, ytd-post-multi-image-renderer #right-arrow').forEach((arrow) => {
      arrow.style.display = '';
    });
  }

  // 현재 스크롤 위치에 맞춰 좌우 화살표 표시/숨김 갱신
  function updateArrows(renderer) {
    if (!isEnabled || !renderer) return;
    const scroller = renderer.querySelector('#scroll-container');
    const leftArrow = renderer.querySelector('#left-arrow');
    const rightArrow = renderer.querySelector('#right-arrow');
    if (!scroller) return;

    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const atStart = scroller.scrollLeft <= 5;
    const atEnd = maxScroll <= 5 || scroller.scrollLeft >= maxScroll - 5;

    if (leftArrow) {
      leftArrow.hidden = atStart;
      leftArrow.style.display = atStart ? 'none' : '';
    }
    if (rightArrow) {
      rightArrow.hidden = atEnd;
      rightArrow.style.display = atEnd ? 'none' : '';
    }
  }

  function scanAll() {
    if (!isEnabled) return;
    document.querySelectorAll('ytd-backstage-image-renderer img').forEach(uncropImage);
    document.querySelectorAll('ytd-post-multi-image-renderer').forEach(updateArrows);
  }

  // 템퍼몽키 확장 아이콘 메뉴에서 원클릭 ON/OFF 전환
  function registerToggleMenu() {
    if (typeof GM_registerMenuCommand !== 'function') return;
    if (menuCommandId !== null && typeof GM_unregisterMenuCommand === 'function') {
      GM_unregisterMenuCommand(menuCommandId);
    }
    const label = isEnabled ? '원본 비율 표시: ON (클릭하여 끄기)' : '원본 비율 표시: OFF (클릭하여 켜기)';
    menuCommandId = GM_registerMenuCommand(label, () => {
      isEnabled = !isEnabled;
      if (typeof GM_setValue === 'function') {
        GM_setValue('enabled', isEnabled);
      }
      applyEnabledClass();
      if (isEnabled) {
        scanAll();
      } else {
        restoreAll();
      }
      registerToggleMenu();
    });
  }

  applyEnabledClass();
  registerToggleMenu();

  // 화살표 클릭 시 슬라이드 이동
  document.addEventListener('click', (e) => {
    if (!isEnabled) return;
    const rightBtn = e.target.closest('ytd-post-multi-image-renderer #right-arrow, ytd-post-multi-image-renderer #right-arrow-button');
    const leftBtn = e.target.closest('ytd-post-multi-image-renderer #left-arrow, ytd-post-multi-image-renderer #left-arrow-button');
    const btn = rightBtn || leftBtn;
    if (!btn) return;

    const renderer = btn.closest('ytd-post-multi-image-renderer');
    if (!renderer) return;

    renderer.querySelectorAll('img').forEach(uncropImage);

    const scroller = renderer.querySelector('#scroll-container');
    if (!scroller) return;

    const before = scroller.scrollLeft;
    const direction = rightBtn ? 1 : -1;

    setTimeout(() => {
      if (Math.abs(scroller.scrollLeft - before) < 5) {
        scroller.scrollBy({
          left: direction * scroller.clientWidth,
          behavior: 'smooth'
        });
      }
      updateArrows(renderer);
    }, 60);
  }, true);

  // 스크롤 이동 중 및 완료 시 화살표 상태 동기화
  document.addEventListener('scroll', (e) => {
    if (!isEnabled) return;
    if (e.target && e.target.id === 'scroll-container') {
      const renderer = e.target.closest('ytd-post-multi-image-renderer');
      if (renderer) updateArrows(renderer);
    }
  }, true);

  const observer = new MutationObserver((mutations) => {
    if (!isEnabled) return;
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.target.tagName === 'IMG') {
        uncropImage(mutation.target);
        const renderer = mutation.target.closest('ytd-post-multi-image-renderer');
        if (renderer) updateArrows(renderer);
      } else if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.tagName === 'IMG') {
            uncropImage(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll('ytd-backstage-image-renderer img').forEach(uncropImage);
          }
          const renderer = node.closest ? node.closest('ytd-post-multi-image-renderer') : null;
          if (renderer) updateArrows(renderer);
          if (node.querySelectorAll) {
            node.querySelectorAll('ytd-post-multi-image-renderer').forEach(updateArrows);
          }
        });
      }
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'srcset']
  });

  window.addEventListener('DOMContentLoaded', scanAll);
  window.addEventListener('resize', scanAll);
})();