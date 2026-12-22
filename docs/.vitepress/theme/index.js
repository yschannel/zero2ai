import DefaultTheme from 'vitepress/theme'
import './style.css'
import HomePage from './components/HomePage.vue'
import Demo from './components/Demo.vue'
import NavToc from './components/NavToc.vue'
import Predict from './components/Predict.vue'
import ShapeAlign from './components/ShapeAlign.vue'
import { Draft, Goals, Kicker, Learned, NextQuestion, Note, Pitfall, Shape, Spoiler } from './components/bits.js'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    const components = { HomePage, NavToc, Demo, Predict, ShapeAlign, Draft, Goals, Kicker, Learned, NextQuestion, Note, Pitfall, Shape, Spoiler }
    for (const [name, c] of Object.entries(components)) app.component(name, c)
  }
}
