# Year Progress Widget

[← All widgets](../README.md)

An iPhone widget that shows how many days are left in the year, with a segmented progress bar. It runs in the free [Scriptable](https://scriptable.app) app, works offline and is sized for iPhone 15.

<img src="screenshots/medium.png" width="480" alt="Medium widget: 32 days left, 91 percent, day 333 of 365">

## Contents

- [Widgets](#widgets)
- [Install](#install)
- [Add to the Home Screen](#add-to-the-home-screen)
- [Add to the Lock Screen](#add-to-the-lock-screen)
- [Widget parameters](#widget-parameters)
- [Troubleshooting](#troubleshooting)
- [How it works](#how-it-works)
- [Customize](#customize)
- [Tested and untested](#tested-and-untested)

## Widgets

The images in this section are renders made on a Mac, dated 29 November 2026.

### Home Screen

| Small | Medium |
|---|---|
| <img src="screenshots/small.png" width="170" alt="Small widget"> | <img src="screenshots/medium.png" width="360" alt="Medium widget"> |
| Year, percentage, days left and bar | Days left, percentage, day number and bar |

| Large | Extra large (iOS 27) |
|---|---|
| <img src="screenshots/large.png" width="340" alt="Large widget"> | <img src="screenshots/extra-large.png" width="340" alt="Extra large widget"> |
| Adds one bar for each month | One row per month, one segment per day |

White version of the medium widget (parameter `mono`):

<img src="screenshots/medium-mono.png" width="360" alt="Medium widget with white bar">

### Lock Screen

| Rectangular bar | Circular ring | Circular dots |
|---|---|---|
| <img src="screenshots/lock-bar.png" width="260" alt="Lock Screen bar"> | <img src="screenshots/lock-circle.png" width="130" alt="Lock Screen ring"> | <img src="screenshots/lock-circle-dots.png" width="130" alt="Lock Screen dotted ring"> |

iOS tints Lock Screen widgets in a single shade, so they don't show the orange color.

## Install

1. Install **Scriptable** from the App Store.
2. Open it and tap **+**.
3. Paste the whole of [`year-progress.js`](year-progress.js).
4. Name the script **Year Progress**.
5. Tap ▶ and choose a size to preview.

If you edit on a Mac, you can copy the script and paste it on the iPhone with Universal Clipboard (same Apple ID, Handoff on):

```bash
pbcopy < year-progress/year-progress.js
```

Run it from the top folder of this repository.

| Size menu | Home Screen preview | Lock Screen preview |
|---|---|---|
| <img src="screenshots/phone-size-menu.webp" width="250" alt="Preview size menu in Scriptable"> | <img src="screenshots/phone-preview-medium.webp" width="250" alt="Medium preview in Scriptable"> | <img src="screenshots/phone-preview-lock-bar.webp" width="250" alt="Lock Screen preview in Scriptable"> |

A preview shows one size at a time and doesn't place a widget. Tap **✕** to close it, then add the widget as described below.

## Add to the Home Screen

1. Long-press an empty area of the Home Screen.
2. Tap **Edit → Add Widget** (or **+**).
3. Search for **Scriptable**.
4. Swipe to the size you want and tap **Add Widget**.
5. Long-press the new widget and tap **Edit Widget**.
6. Set **Script** to **Year Progress**.

One script works for every size. Add a separate widget for each size you want.

## Add to the Lock Screen

1. Lock the iPhone, wake it and unlock with Face ID without swiping up.
2. Long-press the Lock Screen and tap **Customise → Lock Screen**.
3. Tap the widget area and choose **Scriptable**.
4. Add the wide rectangle or the circle.
5. Tap the widget you added and set **Script** to **Year Progress**.
6. Tap **Done**.

Until a script is chosen, the widget says **Set up**:

| Before choosing the script | After |
|---|---|
| <img src="screenshots/phone-set-up-state.jpg" width="300" alt="Lock Screen widget showing Set up"> | <img src="screenshots/phone-lock-screen.webp" width="300" alt="Lock Screen widget showing 32 days left"> |

## Widget parameters

Type these in the widget's **Parameter** field.

| Value | Effect |
|---|---|
| *(empty)* | Default look |
| `mono` | White bar instead of orange (Home Screen) |
| `dots` | Dotted ring on the circular Lock Screen widget |
| `xl` | Forces the extra large layout |

Combine values with a space, for example `mono xl`.

## Troubleshooting

| Problem | What to do |
|---|---|
| ▶ opens medium without asking for a size | Scriptable has an older script. Select all of the code and paste the latest version. |
| Preview seems stuck with no buttons | That is the end of the preview. Tap **✕**. |
| Lock Screen widget says **Set up** | Open the Lock Screen editor, tap the widget and choose the script. |
| Scriptable isn't in the Lock Screen widget list | Preview **Lock Screen Bar** once, restart the iPhone and update Scriptable. If still missing, offload and reinstall it under **Settings → General → iPhone Storage**. |
| Extra large tile shows the large layout | Set **Parameter** to `xl`. |
| Count is out of date just after midnight | iOS decides when widgets refresh. It updates a little later. |

## How it works

- **Day number** counts today, so 1 January is day 1.
- **Days left** counts the full days after today, so 31 December shows 0.
- **Percentage** is the day number divided by the days in the year, rounded down.
- **Leap years** use 366 days.
- **Daylight saving** doesn't affect the count, because dates are compared in UTC.
- **Refresh:** the script asks iOS to refresh shortly after midnight.
- **Drawing:** each widget is drawn as one image with Scriptable's `DrawContext`.
- **Privacy:** the script makes no network requests and reads no personal data.
- **New year:** the widget rolls over to the next year with no changes.

## Customize

Colors are at the top of `year-progress.js`:

| Name | Default | Used for |
|---|---|---|
| `background` | `#161618` | Widget background |
| `text` | `#f4f4f5` | Large numbers |
| `muted` | `#8b8b91` | Labels |
| `empty` | `#303034` | Days still to come |
| `accent` | `#e8914a` | Progress bar and percentage |

Widget sizes are in `SIZES`, in points for iPhone 15. Change them for another model.

## Tested and untested

- **On an iPhone 15:** the owner confirmed the small, medium, large and Lock Screen widgets working.
- **On a Mac only:** the extra large layout (its tile size is an estimate), the circular Lock Screen widgets, and edge dates such as 1 January, 31 December and a leap year. These checks used a browser stand-in for Scriptable.

## Files

| File | Purpose |
|---|---|
| `year-progress.js` | The widget script |
| `screenshots/` | Images used in this page |
| [`../LICENSE`](../LICENSE) | MIT license |

## License

[MIT](../LICENSE)
