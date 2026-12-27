import "@fontsource-variable/source-code-pro"
import "@fontsource-variable/montserrat"
import "../style.css"
import "./og.css"

import { yearsOfExperience } from "../site/site"

const element = document.querySelector("#years")
if (element) element.textContent = String(yearsOfExperience())
