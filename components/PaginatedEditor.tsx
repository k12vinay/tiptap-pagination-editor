'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Toolbar from './Toolbar'
import {
  PaginationExtension,
  buildPaginationDecorations,
  paginationPluginKey,
} from './PaginationExtension'

// US Letter dimensions: 8.5" x 11" at 96 DPI
const PAGE_WIDTH = 816 // 8.5 inches at 96 DPI
const PAGE_HEIGHT = 1056 // 11 inches at 96 DPI
const MARGIN = 96 // 1 inch at 96 DPI
const CONTENT_HEIGHT = PAGE_HEIGHT - (MARGIN * 2) // 864px
const PAGE_GAP = 36
const PAGE_SPACER_HEIGHT = (MARGIN * 2) + PAGE_GAP

export default function PaginatedEditor() {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: 'Start typing your document...',
      }),
      PaginationExtension,
    ],
    content:
      '<p>Start typing your document here. The editor will automatically show page breaks as you type.</p>',
  })

  const [pageBreaks, setPageBreaks] = useState<number[]>([])
  const pageCount = Math.max(1, pageBreaks.length + 1)
  const editorRef = useRef<HTMLDivElement>(null)
  const updateTimer = useRef<number | null>(null)

  const pageStackHeight = useMemo(() => {
    return (pageCount * PAGE_HEIGHT) + ((pageCount - 1) * PAGE_GAP)
  }, [pageCount])

  const calculatePageBreaks = useCallback(() => {
    if (!editor || !editorRef.current) return
    const editorElement = editorRef.current.querySelector('.ProseMirror')
    if (!editorElement) return

    const maxPos = editor.state.doc.content.size
    if (maxPos === 0) {
      setPageBreaks([])
      const decorations = buildPaginationDecorations(editor.state.doc, [], PAGE_SPACER_HEIGHT)
      editor.view.dispatch(
        editor.state.tr.setMeta(paginationPluginKey, { decorations })
      )
      return
    }

    const editorRect = editorElement.getBoundingClientRect()
    const contentTop = editorRect.top + MARGIN
    let nextBreakY = contentTop + CONTENT_HEIGHT
    const breaks: number[] = []
    const step = Math.max(4, Math.min(24, Math.floor(maxPos / 1500)))

    const findBreakPosition = (start: number, end: number, targetY: number) => {
      let low = start
      let high = end
      while (low < high) {
        const mid = Math.floor((low + high) / 2)
        let coords
        try {
          coords = editor.view.coordsAtPos(mid)
        } catch {
          return low
        }
        if (coords.top < targetY) {
          low = mid + 1
        } else {
          high = mid
        }
      }
      return low
    }

    let lastPos = 1

    for (let pos = 1; pos <= maxPos; pos += step) {
      let coords
      try {
        coords = editor.view.coordsAtPos(pos)
      } catch {
        continue
      }

      if (coords.top >= nextBreakY && lastPos < pos) {
        const breakPos = findBreakPosition(lastPos, pos, nextBreakY)
        const lastBreak = breaks[breaks.length - 1] || 0
        if (breakPos > lastBreak) {
          breaks.push(breakPos)
          nextBreakY += CONTENT_HEIGHT + PAGE_SPACER_HEIGHT
        }
      }

      lastPos = pos
    }

    setPageBreaks(breaks)
    const decorations = buildPaginationDecorations(editor.state.doc, breaks, PAGE_SPACER_HEIGHT)
    editor.view.dispatch(
      editor.state.tr.setMeta(paginationPluginKey, { decorations })
    )
  }, [editor])

  useEffect(() => {
    if (!editor) return

    const handleUpdate = () => {
      if (updateTimer.current) {
        window.clearTimeout(updateTimer.current)
      }
      updateTimer.current = window.setTimeout(() => {
        requestAnimationFrame(calculatePageBreaks)
      }, 60)
    }

    editor.on('update', handleUpdate)
    window.addEventListener('resize', handleUpdate)
    calculatePageBreaks()

    return () => {
      editor.off('update', handleUpdate)
      window.removeEventListener('resize', handleUpdate)
      if (updateTimer.current) {
        window.clearTimeout(updateTimer.current)
      }
    }
  }, [editor, calculatePageBreaks])

  if (!editor) {
    return null
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="editor-shell">
      <div className="editor-head no-print">
        <div>
          <p className="editor-kicker">OpenSphere Legal Studio</p>
          <h1 className="editor-title">Print-Perfect Letter Preview</h1>
          {/* <p className="editor-subtitle">
            US Letter (8.5" x 11"), 1" margins, live page reflow.
          </p> */}
        </div>
        <div className="editor-actions">
          <div className="editor-metadata">
            <span>Pages</span>
            <strong>{pageCount}</strong>
          </div>
          <button className="button-primary" onClick={handlePrint} type="button">
            Print
          </button>
        </div>
      </div>

      <div className="editor-toolbar no-print">
        <Toolbar editor={editor} />
      </div>

      <div className="editor-scroll">
        <div
          className="editor-stack"
          style={{ width: `${PAGE_WIDTH}px`, minHeight: `${pageStackHeight}px` }}
        >
          <div className="page-stack" style={{ gap: `${PAGE_GAP}px` }}>
            {Array.from({ length: pageCount }).map((_, index) => (
              <div className="page-sheet" key={`page-${index}`}>
                <div className="page-number">Page {index + 1}</div>
              </div>
            ))}
          </div>
          <div
            ref={editorRef}
            className="editor-layer"
            style={{ minHeight: `${pageStackHeight}px` }}
          >
            <EditorContent
              editor={editor}
              className="editor-content"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
