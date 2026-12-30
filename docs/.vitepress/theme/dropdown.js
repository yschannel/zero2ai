// 顶栏上点开的面板（目录、设置）共用：点到外面、按 Esc、焦点离开、换页时收起。
// root 是整块的元素，button 是点开它的按钮。
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

export function useDropdown() {
  const route = useRoute()
  const root = ref(null)
  const button = ref(null)
  const open = ref(false)
  watch(() => route.path, () => { open.value = false })

  const onPointer = (e) => { if (!root.value?.contains(e.target)) open.value = false }
  const onKey = (e) => {
    if (e.key !== 'Escape' || !open.value) return
    open.value = false
    button.value?.focus()
  }
  const onBlur = (e) => { if (e.relatedTarget && root.value && !root.value.contains(e.relatedTarget)) open.value = false }
  onMounted(() => {
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointer)
    document.removeEventListener('keydown', onKey)
  })
  return { root, button, open, onBlur }
}
