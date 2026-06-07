/**
 * A patch to prevent html2canvas from crashing when parsing modern CSS functions
 * like `color-mix()` and `color()` commonly used in Chakra UI v3.
 * 
 * To use, pass this function to the `onclone` option in your html2pdf configuration:
 * 
 * @example
 * html2pdf().set({
 *   html2canvas: { onclone: html2canvasChakraPatch }
 * })
 */
export const html2canvasChakraPatch = (clonedDoc: Document | any) => {
  const clonedWin = clonedDoc.defaultView;
  if (!clonedWin || !clonedWin.CSSStyleDeclaration) return;

  const originalGetPropertyValue = clonedWin.CSSStyleDeclaration.prototype.getPropertyValue;
  clonedWin.CSSStyleDeclaration.prototype.getPropertyValue = function (prop: string) {
    const val = originalGetPropertyValue.call(this, prop);
    if (typeof val === 'string' && (val.includes('color(') || val.includes('color-mix('))) {
      return 'rgba(0, 0, 0, 1)';
    }
    return val;
  };
};
