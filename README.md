# Scriptable Widgets

Small iPhone widgets for the free [Scriptable](https://scriptable.app) app. Each widget is one JavaScript file in its own folder. It works offline, makes no network requests and reads no personal data.

## Widgets

| Widget | What it does | Sizes |
|---|---|---|
| [**Year Progress**](year-progress/) | Days left in the year, with a segmented progress bar | Home Screen: small, medium, large, extra large. Lock Screen: bar and circle |

<a href="year-progress/"><img src="year-progress/screenshots/medium.png" width="480" alt="Year Progress, medium widget: 32 days left, 91 percent, day 333 of 365"></a>

## Use a widget

1. Install **Scriptable** from the App Store.
2. Open the widget's folder above and read its page.
3. Copy the script into a new script in Scriptable, then add it to your Home Screen or Lock Screen. Each widget's page has the exact steps.

## Add your own

Put each widget in its own folder, named after the widget:

```
widget-name/
  widget-name.js
  README.md
  screenshots/
```

Then add a row to the table above.

## License

[MIT](LICENSE)
