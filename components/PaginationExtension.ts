'use client'

import { Extension } from '@tiptap/core'
import { Node as ProseMirrorNode } from 'prosemirror-model'
import { Plugin, PluginKey } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'

export const paginationPluginKey = new PluginKey('pagination')

export const PaginationExtension = Extension.create({
  name: 'pagination',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: paginationPluginKey,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, set) {
            const meta = tr.getMeta(paginationPluginKey)
            if (meta?.decorations) {
              return meta.decorations as DecorationSet
            }
            if (tr.docChanged) {
              return set.map(tr.mapping, tr.doc)
            }
            return set
          },
        },
        props: {
          decorations(state) {
            return paginationPluginKey.getState(state) || DecorationSet.empty
          },
        },
      }),
    ]
  },
})

export function buildPaginationDecorations(
  doc: ProseMirrorNode,
  breakPositions: number[],
  spacerHeight: number
) {
  const decorations = breakPositions.map((pos) =>
    Decoration.widget(
      pos,
      () => {
        const spacer = document.createElement('span')
        spacer.className = 'page-break-spacer'
        spacer.style.height = `${spacerHeight}px`
        spacer.style.display = 'block'

        const rule = document.createElement('span')
        rule.className = 'page-break-line'
        spacer.appendChild(rule)
        return spacer
      },
      { side: -1 }
    )
  )

  return DecorationSet.create(doc, decorations)
}
