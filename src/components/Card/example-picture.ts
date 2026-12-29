/** A simple drawn picture for the stories. */
const draw = (sky: string, far: string, near: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 184"><path fill="${sky}" d="M0 0h320v184H0z"/><circle cx="244" cy="48" r="22" fill="#fff" opacity=".8"/><path fill="${far}" d="M0 120l70-60 60 50 60-70 130 90v54H0z"/><path fill="${near}" d="M0 150q80-34 160 0t160-8v42H0z"/></svg>`,
  )}`

export const pictures = {
  lake: draw('#cfe6f7', '#7fa3bf', '#2f5d8a'),
  hills: draw('#f7e3d4', '#c98f77', '#6f323e'),
  forest: draw('#e3efdc', '#8fae86', '#2d4616'),
}
