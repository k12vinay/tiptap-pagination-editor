# OpenSphere Legal Studio - Project Documentation

## Overview

This project is a Tiptap-based rich text editor that shows real-time pagination for legal
documents. The goal is to provide a print-accurate view for US Letter documents while users
edit content, similar to Google Docs or Microsoft Word page boundaries.

## Goals

- Render pages at US Letter size with 1-inch margins.
- Update page breaks in real time as content changes.
- Support standard formatting: headings, paragraphs, bold/italic, lists.
- Keep the editor responsive for typical multi-page documents.

## Architecture

- Next.js app shell (`app/layout.tsx`, `app/page.tsx`)
- Editor UI + pagination logic (`components/PaginatedEditor.tsx`)
- Pagination decorations (`components/PaginationExtension.ts`)
- Toolbar actions (`components/Toolbar.tsx`)
- Visual design + print rules (`app/globals.css`)

## Pagination Approach

### Summary

Pagination is implemented with ProseMirror decorations. The editor scans document positions,
calculates the y-position of each position (`coordsAtPos`), and inserts a page-break spacer
decoration when the current page height is exceeded.

### Why This Works

- It avoids splitting the document into multiple editors.
- It keeps the ProseMirror document intact.
- It reacts to edits anywhere in the document.

### Algorithm

1. Determine page bounds based on US Letter size and margin constants.
2. Scan through document positions in steps (adaptive step size).
3. When the scan crosses a page boundary, binary search for the closest position.
4. Insert a page-break decoration at that position.
5. Recalculate on editor updates with a short debounce.

### Key Constants (US Letter)

- Page size: 816 x 1056 px
- Margin: 96 px
- Content height: 864 px
- Page gap: 36 px

## Rendering Model

- A stack of page "sheets" is rendered behind the editor for visual page boundaries.
- The editor content is a single surface with padding equal to page margins.
- Page-break decorations create spacing between pages inside the editor.

## Print Support

- `window.print()` is wired to a button.
- `@media print` removes UI chrome and relies on page-break spacers for pagination.

## Performance Notes

- Pagination recalculation is debounced (60 ms).
- Scan step scales with document size to avoid slowdowns on large docs.

## Edge Cases

- Long paragraphs: breaks are placed at ProseMirror positions, which is reliable but not
  truly line-level splitting. This is acceptable for most content but is a known limitation.
- Very large documents may still benefit from virtualization or incremental pagination.

## How to Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Submission Notes

This solution demonstrates:

- End-to-end implementation of real-time pagination in a rich text editor.
- Practical handling of content measurement using ProseMirror coordinates.
- Print-accurate rendering aligned to US Letter page constraints.

## QA Checklist

- Type across multiple pages and confirm breaks adjust on edit/paste.
- Verify headings, bold/italic, bullet/ordered lists render correctly.
- Resize the window to confirm pagination recalculates.
- Use the Print button and confirm margins and page breaks look correct.

## AI Usage

AI assistance was used to:

- Iterate on UI layout and CSS structure.
- Suggest a ProseMirror decoration strategy for pagination.
- Improve performance with debouncing and adaptive scanning.
