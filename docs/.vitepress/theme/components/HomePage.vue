<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { useLang } from '../i18n.js'
import BananaShape from './BananaShape.vue'
import LearningMap from './LearningMap.vue'
import { BANANA } from '../../../../demos/pixel/math.js'
import { BOTTOM, GUESSES } from './guess.js'

// 香蕉图每 2×2 格取最亮的，缩成 11×12，小图里才看得清
const PIXELS = Array.from({ length: 132 }, (_, k) => { const y = Math.floor(k / 12) * 2, x = k % 12 * 2; return Math.max(BANANA[y][x], BANANA[y][x + 1], BANANA[y + 1][x], BANANA[y + 1][x + 1]) })

const { lang, localLink, tr } = useLang()
const SAY = computed(() => ({ moon: tr`这是月亮。`, phone: tr`这是电话。`, boat: tr`这是小船。`, paren: tr`这是括号。`, smile: tr`它在笑我。`, brow: tr`这是眉毛。` }))
const now = ref(0), hold = ref(false)
let timer = 0
const next = () => { now.value = (now.value + 1) % GUESSES.length }
const poke = () => { next(); clearInterval(timer) } // 读者自己点过，就不再自动换
const place = ([x, y, r, s]) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})` })

// Hitomi：先扒着框边看，AI 猜错三次才出来纠正，它不听；点她会先被戳疼，再回一句
const FACES = ['q', 'q-talk', 'q-shut', 'q-ouch'] // 几张表情叠在一起切换，不会因为现加载而闪一下
const said = ref(''), mute = ref(false), ouch = ref(false), blink = ref(false), poked = ref(0)
const up = computed(() => now.value >= 3 || !!said.value || ouch.value)
const face = computed(() => ouch.value ? 'q-ouch' : said.value ? (mute.value ? 'q-shut' : 'q-talk') : blink.value ? 'q-shut' : 'q')
let wait = 0, hush = 0, sting = 0, lid = 0
const speak = (line, ms, silent = false) => {
  clearTimeout(hush)
  mute.value = silent
  said.value = line
  hush = setTimeout(() => { said.value = '' }, ms)
}
const pokeHer = () => {
  const lines = [tr`嗯。`, tr`还是香蕉。`, tr`别看我，看它。`]
  ;[wait, hush, sting].forEach(clearTimeout)
  said.value = ''
  ouch.value = true
  const line = lines[poked.value++ % lines.length]
  sting = setTimeout(() => { ouch.value = false; speak(line, 2400) }, 750)
}
watch(now, (n) => {
  clearTimeout(wait)
  if (n === 3) wait = setTimeout(() => speak(tr`……是香蕉。`, 2400), 900)
  if (n === 5) wait = setTimeout(() => speak(tr`……`, 1600, true), 900)
})
const blinkLater = () => {
  lid = setTimeout(() => { blink.value = true; lid = setTimeout(() => { blink.value = false; blinkLater() }, 130) }, 2200 + Math.random() * 3000)
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => { if (!hold.value) next() }, 2800)
  blinkLater()
})
onBeforeUnmount(() => { clearInterval(timer); [wait, hush, sting, lid].forEach(clearTimeout) })
</script>

<template>
  <div class="az-home">
    <section class="hm-hero">
      <div class="hm-look">
        <button type="button" class="hm-poke" :aria-label="tr`让 AI 再猜一次`" @click="poke" @mouseenter="hold = true" @mouseleave="hold = false" @focus="hold = true" @blur="hold = false">
        <span class="hm-say">{{ SAY[GUESSES[now].id] }}</span>
        <svg viewBox="-280 -190 560 380" aria-hidden="true">
          <g class="hm-props">
            <!-- 道具是 guess.js 里写死的图形，不是外来内容 -->
            <g v-for="g in GUESSES" :key="g.id" :class="{ 'is-on': g.id === GUESSES[now].id, 'hm-fill': g.fill }" v-html="g.prop"></g>
          </g>
          <BananaShape v-for="i in [1, 0]" :key="i" class="hm-banana" :style="place(GUESSES[now].b[i])" />
        </svg>
      </button>
      <button type="button" class="hm-her" :class="{ 'is-up': up, 'is-said': said }" aria-label="Hitomi" @click="pokeHer"><img class="hm-peek" :src="withBase('/hitomi-q-peek.webp')" alt="" width="512" height="512" /><span class="hm-rise"><span :key="poked" class="hm-jelly"><span class="hm-faces"><img v-for="f in FACES" :key="f" :class="{ 'is-on': f === face }" :src="withBase(`/hitomi-${f}.webp`)" alt="" width="512" height="512" /></span></span></span></button>
      <span v-if="said" class="hm-reply" :role="poked ? 'status' : undefined"><small>Hitomi</small>{{ said }}</span>
      </div>
      <h1 class="hm-title"><span>{{ tr`从一根香蕉` }}</span>{{ lang === 'en' ? ' ' : '' }}<span>{{ tr`学 AI 底层` }}</span></h1>
      <p class="hm-lead">{{ tr`教它认得香蕉，不调包。` }}</p>
      <a class="az-btn is-primary hm-go" href="#map">{{ tr`学习地图 ↓` }}</a>
    </section>

    <LearningMap />

    <section class="hm-about">
      <div class="hm-need">
        <div class="hm-need-head"><h2>{{ tr`需要先会什么？` }}</h2><img :src="withBase('/hitomi-q-peek.webp')" alt="" loading="lazy" width="512" height="512" /></div>
        <ul class="hm-cards">
          <li>
            <svg viewBox="0 0 200 120" aria-hidden="true">
              <BananaShape v-for="x in [46, 100, 154]" :key="x" :transform="`translate(${x} 62) rotate(-20) scale(.135)`" />
              <path class="hm-ink" d="M158 92v6q0 8-8 8H50q-8 0-8-8v-10m-6 7 6-7 6 7" />
            </svg>
            <b>{{ tr`循环和函数` }}</b><span class="is-need">{{ tr`要会` }}</span>
          </li>
          <li>
            <svg viewBox="0 0 200 120" aria-hidden="true">
              <g transform="translate(100 54) rotate(-14)"><BananaShape transform="scale(.36)" /><path class="hm-ink" :d="`M${BOTTOM[0] * .36 - 84} ${BOTTOM[1] * .36 + 1.5}h168`" /><circle :cx="BOTTOM[0] * .36" :cy="BOTTOM[1] * .36 + 1.5" r="5" fill="var(--vp-c-text-1)" /></g>
            </svg>
            <b>{{ tr`微积分和线代` }}</b><span class="is-need">{{ tr`要会，忘了边学边补` }}</span>
          </li>
          <li>
            <a :href="withBase(localLink('/01-numpy'))">
              <svg viewBox="0 0 200 120" aria-hidden="true"><g transform="translate(43 8)"><rect v-for="(v, k) in PIXELS" :key="k" :x="k % 12 * 9.5" :y="Math.floor(k / 12) * 9.5" width="8.300" height="8.300" rx="1" :fill="v ? 'var(--az-peel)' : 'var(--az-line)'" :opacity="v ? .35 + v * .072 : 1" /></g></svg>
              <b>NumPy</b><span>{{ tr`不用会，第 1 章教 →` }}</span>
            </a>
          </li>
          <li>
            <a :href="withBase(localLink('/02-vectorize'))">
              <svg viewBox="0 0 200 120" aria-hidden="true"><BananaShape transform="translate(100 64) scale(.24)" /><path class="hm-corner" d="M40 26V14h12M148 14h12v12M160 94v12h-12M52 106H40V94" /><rect x="38" y="4" width="34" height="22" fill="var(--az-answer-bg)" /><text x="55" y="21" text-anchor="middle" fill="var(--az-answer-fg)">?</text></svg>
              <b>{{ tr`机器学习` }}</b><span>{{ tr`不用会，第 2 章教 →` }}</span>
            </a>
          </li>
        </ul>
      </div>
      <div class="hm-me">
        <div class="hm-face"><span class="hm-say">{{ tr`这也是香蕉。` }}</span><img :src="withBase('/avatar.jpg')" :alt="tr`Issui 的头像`" width="132" height="132" /></div>
        <div class="hm-intro">
          <p class="hm-who"><img :src="withBase('/hitomi-q.webp')" alt="" width="512" height="512" />Hitomi</p>
          <h2>{{ tr`不，这是 Issui。` }}</h2>
          <p>{{ tr`北邮 CS 在读，喜欢推导。` }}<br>{{ tr`这个网站是 TA 写的，我也是。` }}</p>
          <p>{{ tr`TA 踩过的坑，都写进去了。` }}<br>{{ tr`你绕着走。` }}</p>
          <p class="hm-quote">{{ tr`TA 说，理解 AI，也是在理解我们自己。` }}</p>
          <a href="https://github.com/yschannel" target="_blank" rel="noopener">{{ tr`去找 TA →` }}</a>
        </div>
      </div>
    </section>
  </div>
</template>
