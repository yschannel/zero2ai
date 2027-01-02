import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './style.css'
import './home.css'
import './shelf.css'
import './stage0.css'
import HomePage from './components/HomePage.vue'
import Demo from './components/Demo.vue'
import Lookback from './components/Lookback.vue'
import NavLight from './components/NavLight.vue'
import NavPage from './components/NavPage.vue'
import NavSettings from './components/NavSettings.vue'
import NavToc from './components/NavToc.vue'
import Predict from './components/Predict.vue'
import ShapeAlign from './components/ShapeAlign.vue'
import { Brief, Def, Guess, Hitomi, Issui, Say, SubPages, Term } from './components/chapter.js'
import MachineNote from './components/MachineNote.vue'
import { BackToMap, Draft, Goals, Kicker, Learned, NextQuestion, Note, Pitfall, Shape, Spoiler } from './components/bits.js'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'nav-bar-content-before': () => h(NavLight), 'nav-bar-content-after': () => h(NavSettings), 'layout-bottom': () => h(Lookback), 'doc-footer-before': () => h(BackToMap), 'doc-before': () => h(MachineNote), 'page-top': () => h(MachineNote) }),
  enhanceApp({ app }) {
    const components = { HomePage, NavToc, NavPage, Demo, Predict, ShapeAlign, Draft, Goals, Kicker, Learned, NextQuestion, Note, Pitfall, Shape, Spoiler, Brief, Def, Guess, Hitomi, Issui, Say, SubPages, Term }
    for (const [name, c] of Object.entries(components)) app.component(name, c)
  }
}
