export function exportCanvasPng(canvas: HTMLCanvasElement, filename = 'aftertype-artwork.png'): boolean {
  try {
    const dataUrl = canvas.toDataURL('image/png')
    if (!dataUrl || dataUrl.length < 100) return false

    const a = document.createElement('a')
    a.href = dataUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    return true
  } catch (error) {
    console.error('Failed to export canvas image:', error)
    return false
  }
}
