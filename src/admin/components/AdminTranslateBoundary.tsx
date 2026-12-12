import { ReactNode, useEffect, useRef } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { translateAdminText } from '../adminDictionary';

const origTextMap = new WeakMap<Node, string>();
const origPlaceholderMap = new WeakMap<Element, string>();
const origTitleMap = new WeakMap<Element, string>();

export function AdminTranslateBoundary({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    let isApplying = false;

    const processNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parentTag = node.parentElement?.tagName;
        if (parentTag === 'SCRIPT' || parentTag === 'STYLE') return;
        const current = node.nodeValue ?? '';
        if (!current.trim()) return;

        let orig = origTextMap.get(node);
        if (orig === undefined) {
          orig = current;
          origTextMap.set(node, orig);
        }

        const next = translateAdminText(orig, language);
        if (node.nodeValue !== next) {
          node.nodeValue = next;
        }
        return;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          if (el.placeholder) {
            let origPh = origPlaceholderMap.get(el);
            if (origPh === undefined) {
              origPh = el.placeholder;
              origPlaceholderMap.set(el, origPh);
            }
            const nextPh = translateAdminText(origPh, language);
            if (el.placeholder !== nextPh) el.placeholder = nextPh;
          }
        }
        const titleAttr = el.getAttribute('title');
        if (titleAttr) {
          let origTitle = origTitleMap.get(el);
          if (origTitle === undefined) {
            origTitle = titleAttr;
            origTitleMap.set(el, origTitle);
          }
          const nextTitle = translateAdminText(origTitle, language);
          if (titleAttr !== nextTitle) el.setAttribute('title', nextTitle);
        }
      }
    };

    const translateTree = (target: Node) => {
      if (isApplying) return;
      isApplying = true;
      try {
        processNode(target);
        const walker = document.createTreeWalker(
          target,
          NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
        );
        let cur: Node | null = walker.nextNode();
        while (cur) {
          processNode(cur);
          cur = walker.nextNode();
        }
      } finally {
        isApplying = false;
      }
    };

    translateTree(root);

    const observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => translateTree(n));
        } else if (m.type === 'characterData' && m.target) {
          // If React updated text content dynamically, treat the new English text as fresh source
          origTextMap.delete(m.target);
          translateTree(m.target);
        }
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [language]);

  return (
    <div ref={containerRef} className="contents">
      {children}
    </div>
  );
}
