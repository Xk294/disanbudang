export function useSupportModal() {
  const isOpen = useState<boolean>('ui.support_modal_open', () => false)

  function open() {
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  return { isOpen, open, close }
}
