import { React, Patcher } from "enmity/metro/common";
import { findByProps } from "enmity/metro";
import Settings from "./components/Settings";

// Main plugin class
export default class HideMessageCustom {
  observer: MutationObserver | null = null;

  userReplacements: Record<string, string> = {
    'ghost78313521': 'ghost783135'
  };

  dateReplacements: Record<string, string> = {
    'Nov 11, 2022': 'Apr 11, 2016'
  };

  badgeHTMLToReplace = `<div class="container__8061a" aria-label="User Badges" role="group"><div aria-label="HypeSquad Brilliance"><a class="anchor_edefb8 anchorUnderlineOnHover_edefb8" href="https://discord.com/settings/hypesquad-online" rel="noreferrer noopener" target="_blank" role="button" tabindex="0"><img alt=" " aria-hidden="true" class="badge__8061a" src="https://cdn.discordapp.com/badge-icons/011940fd013da3f7fb926e4a1cd2e618.png"></a></div><span style="display: none;"></span></div>`;

  badgeHTMLReplacement = `<div class="container__8061a" aria-label="User Badges" role="group"> ... </div>`; // truncated for brevity

  start() {
    this.runLoop();
    this.setupObserver();
  }

  stop() {
    this.observer?.disconnect();
    this.observer = null;
  }

  runLoop() {
    this.replaceText(document.body);
    this.replaceTagSpans();
    this.replaceConnectionNames();
    this.replacePlatformLinks();
    this.replaceBadgeDiv();
    this.replaceDates();
  }

  replaceConnectionNames() {
    const selector = 'div.connectedAccountNameText_e6abe8';
    document.querySelectorAll(selector).forEach(div => {
      for (const [oldName, newName] of Object.entries(this.userReplacements)) {
        if (div.innerText.includes(oldName)) div.innerText = div.innerText.replaceAll(oldName, newName);
      }
    });
  }

  replacePlatformLinks() {
    const selector = 'a.platformUrlAnchor__9bfb9[href]';
    document.querySelectorAll(selector).forEach(a => {
      for (const [oldName, newName] of Object.entries(this.userReplacements)) {
        if (a.href.includes(oldName)) a.href = a.href.replaceAll(oldName, newName);
      }
    });
  }

  replaceText(root: HTMLElement) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: node => Object.keys(this.userReplacements).some(u => node.nodeValue?.includes(u)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });

    let node;
    while ((node = walker.nextNode())) {
      for (const [oldName, newName] of Object.entries(this.userReplacements)) {
        node.nodeValue = node.nodeValue!.replaceAll(oldName, newName);
      }
    }
  }

  replaceTagSpans() {
    document.querySelectorAll('span.userTagUsername__63ed3').forEach(span => {
      for (const [oldName, newName] of Object.entries(this.userReplacements)) {
        if (span.innerText.includes(oldName)) span.innerText = span.innerText.replaceAll(oldName, newName);
      }
    });
  }

  replaceBadgeDiv() {
    document.querySelectorAll('div.container__8061a[aria-label="User Badges"]').forEach(div => {
      if (div.outerHTML.trim() === this.badgeHTMLToReplace.trim()) div.outerHTML = this.badgeHTMLReplacement;
    });
  }

  replaceDates() {
    const normalNodes = document.querySelectorAll(
      'div.defaultColor__4bd52.text-sm\\/normal_cf4812[data-text-variant="text-sm/normal"]'
    );

    const vanityNodes = document.querySelectorAll(
      'div.connectedAccountVanityMetadataCreatedAt_c7f964[data-text-variant="text-xs/normal"]'
    );

    [...normalNodes, ...vanityNodes].forEach(div => {
      for (const [oldDate, newDate] of Object.entries(this.dateReplacements)) {
        if (div.textContent?.includes(oldDate)) div.textContent = div.textContent.replaceAll(oldDate, newDate);
      }
    });
  }

  setupObserver() {
    this.observer = new MutationObserver(() => this.runLoop());
    this.observer.observe(document.body, { childList: true, subtree: true });
  }
}

// Start plugin
const plugin = new HideMessageCustom();
plugin.start();
(window as any).HideMessageCustom = plugin;
