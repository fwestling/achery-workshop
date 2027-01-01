/**
 * How long a sheet takes to slide away (its animation is ≤320ms). iOS won't present a modal — a `Tour`, a
 * browser sheet, a dialog — while another is still animating out, so a row's action waits this long.
 */
export const SHEET_CLOSE_MS = 400
