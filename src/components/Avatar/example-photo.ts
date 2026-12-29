/** A simple drawn portrait for the stories. */
const drawPhoto = (background: string, skin: string, hair: string, top: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="${background}" d="M0 0h64v64H0z"/><circle cx="32" cy="26" r="16" fill="${hair}"/><path fill="${top}" d="M8 64a24 16 0 0 1 48 0z"/><path fill="${skin}" d="M27 38h10v12H27z"/><ellipse cx="32" cy="30" rx="11" ry="14" fill="${skin}"/><path fill="${hair}" d="M20 26a12 14 0 0 1 24 0q-12-7-24 0z"/><path fill="none" stroke="#222" stroke-width="2" stroke-linecap="round" d="M28 29v1M36 29v1M28 37q4 3 8 0"/></svg>`,
  )}`

export const photos = {
  ada: drawPhoto('#dbe9f7', '#f2c9a8', '#b9bcc4', '#2f5d8a'),
  luna: drawPhoto('#f7e3d4', '#e0a37c', '#4a2c1d', '#8a3b52'),
  elio: drawPhoto('#dcefe0', '#7a4a2f', '#1f1a18', '#c98a1b'),
}
