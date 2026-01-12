# OpenSphere Legal Studio

Tiptap-based document editor with real-time pagination that mirrors US Letter print layout. Built for legal drafting workflows where page boundaries matter.

## Highlights

- In-editor page stacking with live page breaks
- US Letter sizing (8.5 x 11 inches) with 1-inch margins
- Headings, paragraphs, bold/italic, bullet and ordered lists
- Print-ready layout with `window.print()` support

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Approach to Page Breaks

Pagination is implemented with ProseMirror decorations:

1. The editor renders a single ProseMirror surface sized to the page width.
2. On each update, the code scans document positions and asks ProseMirror for screen coordinates (`coordsAtPos`).
3. When the scan crosses the next page threshold, it places a page-break spacer at the exact document position.
4. Break widgets are injected as decorations so the document content stays intact.

This makes page breaks update dynamically as users type, paste, or edit mid-document.

### Key Dimensions

- Page size: 816 x 1056 px (US Letter at 96 DPI)
- Margins: 96 px (1 inch)
- Content height per page: 864 px
- Page gap: 36 px

### Performance Notes

- Pagination is debounced (60 ms) to avoid recalculating on every keystroke.
- Scan step adapts to document size to keep large documents responsive.

## Trade-offs and Limitations

- Intra-paragraph splitting is approximate because decorations are placed at positions, not mid-line layouts.
- Very large documents may still need further optimization (virtualization or incremental layout).

## Improvements With More Time

- True line-level pagination for long paragraphs.
- Orphan/widow control and heading keep-with-next rules.
- Table support with stable pagination.
- Virtualized rendering for very large documents.

## Project Structure

```
tiptap-pagination-editor/
  app/
    layout.tsx          # Root layout, fonts, metadata
    page.tsx            # App shell
    globals.css         # Global styles and print rules
  components/
    PaginatedEditor.tsx # Editor and pagination logic
    PaginationExtension.ts
    Toolbar.tsx         # Formatting toolbar
```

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
