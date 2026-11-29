// Year Progress: days left in the year, with a segmented progress bar.
// Runs in the Scriptable app. Home Screen: small, medium, large, extra large.
// Lock Screen: rectangular and circular.
// Widget parameter: "mono" switches the orange bar to white. "xl" forces the
// extra large layout. "dots" gives the circular widget a dotted ring.
// Combine them with a space, for example "mono xl".

const OPTIONS = String(args.widgetParameter || "").toLowerCase().split(/[\s,]+/)
const MONO = OPTIONS.includes("mono")

const COLORS = {
  background: new Color("#161618"),
  text: new Color("#f4f4f5"),
  muted: new Color("#8b8b91"),
  empty: new Color("#303034"),
  accent: new Color(MONO ? "#e4e4e7" : "#e8914a"),
}

// Widget sizes in points on iPhone 15.
const SIZES = {
  small: new Size(158, 158),
  medium: new Size(338, 158),
  large: new Size(338, 354),
  tall: new Size(338, 550), // extra large (iOS 27), estimated from the grid
}

// UTC dates keep the day count correct across daylight saving changes.
function daysBetween(from, to) {
  const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.round((utc(to) - utc(from)) / 86400000)
}

function yearStats(now) {
  const year = now.getFullYear()
  const start = new Date(year, 0, 1)
  const total = daysBetween(start, new Date(year + 1, 0, 1))
  const day = daysBetween(start, now) + 1 // today counts as used
  return {
    year,
    total,
    day,
    left: total - day, // full days after today
    percent: Math.floor((day / total) * 100),
  }
}

// Scriptable fonts do not expose their size, so keep it alongside.
function sized(font, size) {
  return { font, size }
}

function label(ctx, value, x, y, width, style, color, align) {
  ctx.setFont(style.font)
  ctx.setTextColor(color)
  if (align === "right") ctx.setTextAlignedRight()
  else if (align === "center") ctx.setTextAlignedCenter()
  else ctx.setTextAlignedLeft()
  ctx.drawTextInRect(value, new Rect(x, y, width, Math.ceil(style.size * 1.35)))
}

function roundedRect(ctx, x, y, width, height, radius, color) {
  const path = new Path()
  path.addRoundedRect(new Rect(x, y, width, height), radius, radius)
  ctx.addPath(path)
  ctx.setFillColor(color)
  ctx.fillPath()
}

function bar(ctx, x, y, width, height, count, fraction,
             onColor = COLORS.accent, offColor = COLORS.empty) {
  const step = width / count
  const segment = step * 0.64
  // Spread the segments so the last one ends exactly at the right edge.
  const spacing = (width - segment) / (count - 1)
  let filled = Math.floor(fraction * count)
  if (fraction > 0) filled = Math.max(filled, 1)
  for (let i = 0; i < count; i++) {
    const color = i < filled ? onColor : offColor
    roundedRect(ctx, x + i * spacing, y, segment, height, 1.5, color)
  }
}

function render(family, now) {
  const size = SIZES[family] || SIZES.medium
  const s = yearStats(now)

  const ctx = new DrawContext()
  ctx.size = size
  ctx.opaque = true
  ctx.respectScreenScale = true
  ctx.setFillColor(COLORS.background)
  ctx.fillRect(new Rect(0, 0, size.width, size.height))

  const small = family === "small"
  const pad = small ? 16 : 18
  const inner = size.width - pad * 2

  const caption = sized(Font.mediumMonospacedSystemFont(11), 11)
  const note = sized(Font.regularSystemFont(13), 13)
  const huge = sized(Font.lightSystemFont(48), 48)
  const strong = sized(Font.regularSystemFont(24), 24)
  const dayWord = s.left === 1 ? "day" : "days"

  if (small) {
    label(ctx, String(s.year), pad, 15, inner, caption, COLORS.muted)
    label(ctx, `${s.percent}%`, pad, 15, inner, caption, COLORS.accent, "right")
    label(ctx, String(s.left), pad - 2, 34, inner, huge, COLORS.text)
    label(ctx, `${dayWord} left`, pad, 91, inner, note, COLORS.muted)
    bar(ctx, pad, 116, inner, 26, 24, s.day / s.total)
  } else {
    label(ctx, `${dayWord.toUpperCase()} LEFT`, pad, 15, inner, caption, COLORS.muted)
    label(ctx, String(s.year), pad, 15, inner, caption, COLORS.muted, "right")
    label(ctx, String(s.left), pad - 2, 31, 150, huge, COLORS.text)
    label(ctx, `${s.percent}%`, pad, 39, inner, strong, COLORS.accent, "right")
    label(ctx, `Day ${s.day} of ${s.total}`, pad, 70, inner, note, COLORS.muted, "right")
    bar(ctx, pad, 101, inner, 39, 40, s.day / s.total)
  }

  if (family === "large") drawMonths(ctx, now, pad, 168, inner, caption)
  if (family === "tall") drawMonthDays(ctx, now, pad, 169, inner, caption)

  return ctx.getImage()
}

// Large widget only: one small bar for each month.
function drawMonths(ctx, now, x, y, width, caption) {
  const names = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                 "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
  const columnGap = 20
  const column = (width - columnGap) / 2
  for (let m = 0; m < 12; m++) {
    const cx = x + (m < 6 ? 0 : column + columnGap)
    const cy = y + (m % 6) * 29
    const length = new Date(now.getFullYear(), m + 1, 0).getDate()
    let fraction = 0
    if (m < now.getMonth()) fraction = 1
    if (m === now.getMonth()) fraction = now.getDate() / length
    const color = m === now.getMonth() ? COLORS.text : COLORS.muted
    label(ctx, names[m], cx, cy, 34, caption, color)
    bar(ctx, cx + 34, cy + 1, column - 34, 13, 20, fraction)
  }
}

// Extra large only: one row per month, one segment per day.
function drawMonthDays(ctx, now, x, y, width, caption) {
  const names = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                 "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
  const barX = x + 38
  const barWidth = width - 38
  const segment = 5.5
  const spacing = (barWidth - segment) / 30 // 31 days fill the full width
  for (let m = 0; m < 12; m++) {
    const cy = y + m * 31
    const length = new Date(now.getFullYear(), m + 1, 0).getDate()
    let used = 0
    if (m < now.getMonth()) used = length
    if (m === now.getMonth()) used = now.getDate()
    const color = m === now.getMonth() ? COLORS.text : COLORS.muted
    label(ctx, names[m], x, cy + 1, 34, caption, color)
    for (let d = 0; d < length; d++) {
      const fill = d < used ? COLORS.accent : COLORS.empty
      roundedRect(ctx, barX + d * spacing, cy, segment, 17, 1.5, fill)
    }
  }
}

// iOS draws Lock Screen widgets in one tint, so this uses white at
// different strengths on a transparent background.
function renderLockScreen(now) {
  const size = new Size(160, 72)
  const s = yearStats(now)
  const white = new Color("#ffffff")
  const faded = new Color("#ffffff", 0.3)

  const ctx = new DrawContext()
  ctx.size = size
  ctx.opaque = false
  ctx.respectScreenScale = true

  const title = sized(Font.semiboldSystemFont(20), 20)
  const note = sized(Font.mediumSystemFont(12), 12)
  const dayWord = s.left === 1 ? "day" : "days"

  label(ctx, `${s.left} ${dayWord} left`, 2, 0, 156, title, white)
  label(ctx, `${s.percent}% of ${s.year}`, 2, 28, 156, note, white)
  bar(ctx, 2, 50, 156, 20, 24, s.day / s.total, white, faded)

  return ctx.getImage()
}

// Running inside the app only previews a widget, so ask which size to show.
// On the Home Screen and Lock Screen, iOS supplies the size.
async function chooseSize() {
  const options = [
    ["Small", "small"],
    ["Medium", "medium"],
    ["Large", "large"],
    ["Extra Large", "tall"],
    ["Lock Screen Bar", "accessoryRectangular"],
    ["Lock Screen Circle", "accessoryCircular"],
  ]
  const menu = new Alert()
  menu.title = "Preview which size?"
  for (const [name] of options) menu.addAction(name)
  menu.addCancelAction("Cancel")
  const index = await menu.presentSheet()
  return index < 0 ? null : options[index][1]
}

// A point on the circle. Angles are in degrees, clockwise from the top.
function onCircle(center, radius, angle) {
  const radians = (angle * Math.PI) / 180
  return new Point(
    center + radius * Math.sin(radians), center - radius * Math.cos(radians))
}

// A thick arc with round ends, filled as one shape so faded colors stay even.
function arc(ctx, center, radius, thickness, from, to, color) {
  const half = thickness / 2
  const points = []
  const steps = 60
  const angle = (i) => from + ((to - from) * i) / steps
  // Half circle around one end of the arc.
  const cap = (end, start) => {
    const middle = onCircle(center, radius, end)
    for (let i = 1; i < 12; i++) {
      const a = ((start + i * 15) * Math.PI) / 180
      points.push(new Point(
        middle.x + half * Math.sin(a), middle.y - half * Math.cos(a)))
    }
  }
  for (let i = 0; i <= steps; i++) {
    points.push(onCircle(center, radius + half, angle(i)))
  }
  cap(to, to)
  for (let i = steps; i >= 0; i--) {
    points.push(onCircle(center, radius - half, angle(i)))
  }
  cap(from, from + 180)

  const path = new Path()
  path.addLines(points)
  path.closeSubpath()
  ctx.addPath(path)
  ctx.setFillColor(color)
  ctx.fillPath()
}

function renderCircle(now) {
  const size = 72
  const center = size / 2
  const s = yearStats(now)
  const fraction = s.day / s.total
  const white = new Color("#ffffff")
  const faded = new Color("#ffffff", 0.3)

  const ctx = new DrawContext()
  ctx.size = new Size(size, size)
  ctx.opaque = false
  ctx.respectScreenScale = true

  // The ring covers 270 degrees and leaves a gap at the bottom for the label.
  const start = 225
  const sweep = 270
  if (OPTIONS.includes("dots")) {
    const count = 15
    const filled = Math.max(Math.floor(fraction * count), 1)
    for (let i = 0; i < count; i++) {
      const p = onCircle(center, 31, start + (sweep * i) / (count - 1))
      ctx.setFillColor(i < filled ? white : faded)
      ctx.fillEllipse(new Rect(p.x - 2.75, p.y - 2.75, 5.5, 5.5))
    }
  } else {
    arc(ctx, center, 31, 7, start, start + sweep, faded)
    arc(ctx, center, 31, 7, start, start + sweep * fraction, white)
  }

  const number = sized(Font.semiboldSystemFont(24), 24)
  const unit = sized(Font.semiboldSystemFont(10), 10)
  const dayWord = s.left === 1 ? "DAY" : "DAYS"
  label(ctx, String(s.left), 0, 19, size, number, white, "center")
  label(ctx, dayWord, 0, 54, size, unit, white, "center")

  return ctx.getImage()
}

const now = new Date()
// Any Home Screen size other than these three gets the extra large layout.
function widgetLayout(reported) {
  if (String(reported).startsWith("accessory")) return reported
  if (OPTIONS.includes("xl")) return "tall"
  if (["small", "medium", "large"].includes(reported)) return reported
  return config.runsInWidget ? "tall" : "medium"
}

let family = widgetLayout(config.widgetFamily)
if (config.runsInApp) {
  family = await chooseSize() // null when cancelled
}

const widget = new ListWidget()
const circle = family === "accessoryCircular"
const lockScreen = family === "accessoryRectangular"
if (lockScreen || circle) {
  widget.setPadding(0, 0, 0, 0)
  widget.addImage(circle ? renderCircle(now) : renderLockScreen(now))
} else {
  widget.backgroundColor = COLORS.background
  widget.backgroundImage = render(family, now)
}
// The numbers change at midnight. iOS may apply the refresh a little later.
widget.refreshAfterDate = new Date(
  now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 1)

if (config.runsInWidget) {
  Script.setWidget(widget)
} else if (!family) {
  // Cancelled: nothing to preview.
} else if (family === "tall") {
  // Scriptable's widget previews have no portrait extra large, so show the image.
  await QuickLook.present(widget.backgroundImage)
} else if (circle) {
  await widget.presentAccessoryCircular()
} else if (lockScreen) {
  await widget.presentAccessoryRectangular()
} else if (family === "small") {
  await widget.presentSmall()
} else if (family === "large") {
  await widget.presentLarge()
} else {
  await widget.presentMedium()
}
Script.complete()
