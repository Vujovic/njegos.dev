import "@fontsource-variable/source-code-pro"
import "@fontsource-variable/montserrat"
import "./style.css"
import "./og.css"

const start = new Date(2017, 8)
const now = new Date()
const years = now.getFullYear() - start.getFullYear() - (now.getMonth() < start.getMonth() ? 1 : 0)

const element = document.querySelector("#years")
if (element) element.textContent = String(years)
