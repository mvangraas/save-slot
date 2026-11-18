/** Shared input styling (plain module so server components can use it too). */
export const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface-2/60 px-3.5 text-base text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] ' +
  'transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-fg-muted/70 ' +
  'hover:border-fg/25 focus:border-[#8b5cf6] focus:bg-surface-2 focus:shadow-[0_0_0_4px_rgb(139_92_246/0.18)] focus:outline-none ' +
  'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:shadow-[0_0_0_4px_rgb(244_63_94/0.18)]'
