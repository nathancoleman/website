const palette = { orange: '#ff5015', blue: '#168bff', purple: '#9355ff', green: '#00b66b' }
const params = new URLSearchParams(location.search)
function visitTheme() {
  const colors = Object.keys(palette)
  const key = 'station.visit.color'
  const override = params.get('color')
  let saved
  try { saved = sessionStorage.getItem(key) } catch {}
  const color = colors.includes(override) ? override
    : colors.includes(saved) ? saved
    : colors[Math.floor(Math.random() * colors.length)]
  try { sessionStorage.setItem(key, color) } catch {}
  return color
}
const theme = visitTheme()
document.documentElement.dataset.theme = theme
document.documentElement.style.setProperty('--accent', palette[theme])
