import './style.css'

const TEMPLATE_SRC = '/accelerate.jpeg'
const WIDTH = 1146
const HEIGHT = 1148

type HeadshotState = {
  image: HTMLImageElement | null
  scale: number
  offsetX: number
  offsetY: number
}

const headshot: HeadshotState = {
  image: null,
  scale: 1.1,
  offsetX: 0,
  offsetY: 0,
}

const template = new Image()
template.src = TEMPLATE_SRC

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="workspace">
    <section class="stage" aria-label="Poster preview">
      <canvas id="poster" width="${WIDTH}" height="${HEIGHT}"></canvas>
    </section>

    <aside class="controls" aria-label="Poster controls">
      <div class="brand-lockup">
        <span>Accelerate 2026</span>
        <strong>DP Generator</strong>
      </div>

      <label class="upload">
        <input id="headshot" type="file" accept="image/png,image/jpeg,image/webp" />
        <span>Choose Headshot</span>
      </label>

      <div class="control-row">
        <label for="scale">Zoom</label>
        <input id="scale" type="range" min="0.7" max="2.4" value="${headshot.scale}" step="0.01" />
      </div>

      <div class="control-row">
        <label for="offset-x">Move X</label>
        <input id="offset-x" type="range" min="-180" max="180" value="0" step="1" />
      </div>

      <div class="control-row">
        <label for="offset-y">Move Y</label>
        <input id="offset-y" type="range" min="-180" max="180" value="0" step="1" />
      </div>

      <button id="download" type="button">Download PNG</button>
    </aside>
  </main>
`

const canvas = document.querySelector<HTMLCanvasElement>('#poster')!
const ctx = canvas.getContext('2d')!
const fileInput = document.querySelector<HTMLInputElement>('#headshot')!
const scaleInput = document.querySelector<HTMLInputElement>('#scale')!
const offsetXInput = document.querySelector<HTMLInputElement>('#offset-x')!
const offsetYInput = document.querySelector<HTMLInputElement>('#offset-y')!
const downloadButton = document.querySelector<HTMLButtonElement>('#download')!

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function fitText(text: string, maxWidth: number, startSize: number) {
  let size = startSize
  ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`

  while (ctx.measureText(text).width > maxWidth && size > 24) {
    size -= 1
    ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`
  }
}

function drawCircularHeadshot() {
  const centerX = 299
  const centerY = 473
  const radius = 218

  ctx.save()
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
  ctx.clip()

  if (!headshot.image) {
    ctx.fillStyle = '#f4f6fa'
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2)
    ctx.fillStyle = '#dbe1eb'
    ctx.beginPath()
    ctx.arc(centerX, centerY - 36, 58, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(centerX, centerY + 112, 124, 88, 0, 0, Math.PI * 2)
    ctx.fill()
  } else {
    const image = headshot.image
    const coverScale = Math.max((radius * 2) / image.width, (radius * 2) / image.height)
    const drawWidth = image.width * coverScale * headshot.scale
    const drawHeight = image.height * coverScale * headshot.scale
    const drawX = centerX - drawWidth / 2 + headshot.offsetX
    const drawY = centerY - drawHeight / 2 + headshot.offsetY
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight)
  }

  ctx.restore()

  ctx.save()
  ctx.lineWidth = 12
  ctx.strokeStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius + 2, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawVenue() {
  ctx.save()
  ctx.fillStyle = '#ed1b24'
  ctx.fillRect(0, 986, WIDTH, 70)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  fitText('PISTIS HUB, IKORODU WEST', 1040, 44)
  ctx.fillText('PISTIS HUB, IKORODU WEST', WIDTH / 2, 1022)
  ctx.restore()
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT)

  if (template.complete) {
    ctx.drawImage(template, 0, 0, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT)
  } else {
    ctx.fillStyle = '#071d38'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }

  drawCircularHeadshot()
  drawVenue()
}

template.onload = render
render()

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]
  if (!file) return

  const objectUrl = URL.createObjectURL(file)
  headshot.image = await loadImage(objectUrl)
  URL.revokeObjectURL(objectUrl)
  render()
})

scaleInput.addEventListener('input', () => {
  headshot.scale = Number(scaleInput.value)
  render()
})

offsetXInput.addEventListener('input', () => {
  headshot.offsetX = Number(offsetXInput.value)
  render()
})

offsetYInput.addEventListener('input', () => {
  headshot.offsetY = Number(offsetYInput.value)
  render()
})

downloadButton.addEventListener('click', () => {
  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/png')
  link.download = 'accelerate-2026-dp.png'
  link.click()
})
