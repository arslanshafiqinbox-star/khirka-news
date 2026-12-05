"use client";

import { useEffect, useRef } from "react";
import { sanitizeRichHtml } from "@/lib/rich-html";

const labelClass = "block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";
const tool =
  "px-2 py-1 text-[11px] font-medium tracking-[0.08em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4]";

function forEditor(value: string) {
  const source = /<\/?[a-z][\s\S]*>/i.test(value) ? value : value.replace(/\n/g, "<br>");
  return sanitizeRichHtml(source);
}

export default function HtmlField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const labelId = label.toLowerCase().replace(/\s+/g, "-");

  useEffect(() => {
    const node = editor.current;
    if (!node || focused.current) return;
    const next = forEditor(value);
    if (node.innerHTML !== next) node.innerHTML = next;
  }, [value]);

  function emit() {
    const node = editor.current;
    if (!node) return;
    onChange(sanitizeRichHtml(node.innerHTML));
  }

  function format(command: string, argument?: string) {
    editor.current?.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand(command, false, argument);
    emit();
  }

  function addLink() {
    const selection = window.getSelection();
    const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    const href = window.prompt("Link URL");
    if (href === null) return;
    editor.current?.focus();
    if (range && selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (!href.trim()) {
      format("unlink");
      return;
    }
    format("createLink", href.trim());
  }

  return (
    <div className="sm:col-span-2">
      <p id={labelId} className={labelClass}>
        {label}
      </p>
      <div className="mt-1.5 border-[1.5px] border-[#0E0E0E]">
        <div className="flex flex-wrap gap-1 border-b border-[#0E0E0E]/15 p-1.5" aria-label={`${label} formatting`}>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}>
            Bold
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}>
            Italic
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("underline")}>
            Underline
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "h2")}>
            Heading
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "h3")}>
            Subhead
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>
            List
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertOrderedList")}>
            Numbered
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "blockquote")}>
            Quote
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={addLink}>
            Link
          </button>
          <button type="button" className={tool} onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}>
            Clear
          </button>
        </div>
        <div
          ref={editor}
          role="textbox"
          aria-labelledby={labelId}
          aria-multiline="true"
          contentEditable
          suppressContentEditableWarning
          className="min-h-40 px-3 py-2.5 text-[15px] leading-relaxed outline-none [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#0E0E0E]/30 [&_blockquote]:pl-3 [&_h2]:font-[family-name:var(--font-anton)] [&_h2]:text-[1.6rem] [&_h2]:leading-none [&_h3]:text-[1.15rem] [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
          onFocus={() => {
            focused.current = true;
            document.execCommand("defaultParagraphSeparator", false, "p");
          }}
          onBlur={() => {
            focused.current = false;
            const node = editor.current;
            if (!node) return;
            const clean = sanitizeRichHtml(node.innerHTML);
            node.innerHTML = clean;
            onChange(clean);
          }}
          onInput={emit}
        />
      </div>
    </div>
  );
}
