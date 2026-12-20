// The card pose supplies the light coordinates for the reference interference field.
export function foil(inner: HTMLElement) {
  const logo = inner.querySelector('img')!
  const canvas = inner.querySelector('canvas')!
  const name = inner.querySelector<HTMLElement>('.wordmark span')
  const ctx = canvas.getContext('2d')
  if (!ctx) return { update() {}, dispose() {} }
  const { width, height } = canvas;
  const mask = document.createElement('canvas')
  mask.width = width
  mask.height = height
  const maskCtx = mask.getContext('2d')!
  const pixels = ctx.createImageData(width, height);
  const shading = new Float32Array(width * height)
  const surface = new Float32Array(width * height);

  // A continuous curved interference field gives the foil its fluid bands.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const v = y / height;
      shading[y * width + x] = .9 + .1 * Math.sin(v * 6.4 + u * 2.8)
      surface[y * width + x] = 1.18 * u + .22 * Math.sin(v * 4.5 + u * 5.6)
        + .11 * Math.cos(u * 10.2 - v * 3.5) + .09 * v;
    }
  }

  // Dark reflection bands, cool silver, pearl, gold and a little saturated oil colour.
  const stops = [
    [64, 88, 99], [116, 176, 187], [224, 243, 238], [248, 227, 181],
    [200, 127, 147], [100, 88, 121], [156, 165, 218], [246, 246, 241],
    [150, 206, 179], [61, 101, 102], [207, 218, 222], [211, 151, 173],
    [64, 88, 99]
  ];
  const palette = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const position = i / 255 * (stops.length - 1);
    const a = Math.min(stops.length - 2, Math.floor(position));
    const amount = position - a;
    for (let channel = 0; channel < 3; channel++) {
      palette[i * 3 + channel] = stops[a][channel] * (1 - amount) + stops[a + 1][channel] * amount;
    }
  }


  let x = .48, y = .42
  const draw = () => {
    if (!logo.naturalWidth) return
    const phase = .73 * (x - .48) + .29 * (y - .42);
    for (let row = 0; row < height; row++) {
      const v = row / height;
      for (let col = 0; col < width; col++) {
        const index = row * width + col;
        const u = col / width;
        const film = surface[index] + phase;
        const tone = Math.floor((film - Math.floor(film)) * 255) * 3;
        const du = u - x;
        const dv = v - y;
        const gleam = .19 * Math.max(0, 1 - du * du * 9 - dv * dv * 1.5);
        // The broad directional reflection prevents the finish reading as flat rainbow ink.
        const shade = shading[index];
        const offset = index * 4;
        for (let c = 0; c < 3; c++) {
          pixels.data[offset + c] = palette[tone + c] * shade * (1 - gleam) + 255 * gleam;
        }
        pixels.data[offset + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    // Mask the shared foil field to the centered logo and optional company name.
    const label = name?.textContent?.trim() || ''
    maskCtx.clearRect(0, 0, width, height)
    maskCtx.textBaseline = 'middle'
    maskCtx.fillStyle = '#fff'
    const scaleX = width / canvas.offsetWidth
    const scaleY = height / canvas.offsetHeight
    const boxWidth = logo.offsetWidth * scaleX
    const boxHeight = logo.offsetHeight * scaleY
    const fit = Math.min(boxWidth / logo.naturalWidth, boxHeight / logo.naturalHeight)
    maskCtx.drawImage(logo,
      logo.offsetLeft * scaleX + (boxWidth - logo.naturalWidth * fit) / 2,
      logo.offsetTop * scaleY + (boxHeight - logo.naturalHeight * fit) / 2,
      logo.naturalWidth * fit, logo.naturalHeight * fit)
    if (label && name) {
      const style = getComputedStyle(name)
      maskCtx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * scaleX}px ${style.fontFamily}`
      maskCtx.fillText(label, name.offsetLeft * scaleX,
        (name.offsetTop + name.offsetHeight / 2) * scaleY)
    }
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    canvas.hidden = false;
    logo.style.opacity = '0';
    if (name) name.style.opacity = '0'
  }


  logo.addEventListener('load', draw)
  let disposed = false
  document.fonts.load('600 83px Poppins').then(() => { if (!disposed) draw() })
  draw()
  return {
    update(nextX: number, nextY: number) {
      if (Math.abs(nextX - x) + Math.abs(nextY - y) < .001) return
      x = nextX
      y = nextY
      draw()
    },
    dispose() { disposed = true; logo.removeEventListener('load', draw) }
  }
}
