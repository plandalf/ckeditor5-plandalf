# Plandalf for CKEditor 5

Setup guide with screenshots: https://plandalf.com/docs/frameworks/ckeditor

Add a Buy button, inline Checkout or Deadline timer. Sellers need a Plandalf account. Free for your first $2k in sales.

    npm install https://github.com/plandalf/ckeditor5-plandalf/releases/download/v1.0.0/ckeditor5-plandalf-1.0.0.tgz

Use ckeditor5 ^49.3.2 and your own licence key. Check your distribution’s compatibility with this plugin’s GPL licence before use. See https://ckeditor.com/docs/ckeditor5/latest/getting-started/licensing/license-key-and-activation.html.

```js
import { ClassicEditor, Essentials, Paragraph } from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'
import { Plandalf } from 'ckeditor5-plandalf'
const editor = await ClassicEditor.create({
  attachTo: document.querySelector('article'),
  licenseKey: yourLicenceKey,
  plugins:[Essentials, Paragraph, Plandalf],
  toolbar:['plandalf', 'undo', 'redo']
})
```

Choose the element in the Plandalf menu. For updates select the widget, then choose its type again. Save editor.getData(). The editor stores inert horizontal rules with a title starting with plandalf-buy:, plandalf-inline: or plandalf-timer:. Preserve hr and its title in the host HTML filter. Check a save and reload before publishing. A stripped title leaves a plain rule. Remove these rules before uninstalling.

```js
import {render} from 'ckeditor5-plandalf/server'
const html = render(filteredAuthorHtml,{host:'shop.plandalf.dev'},'course.html')
```

Sanitise HTML using your application’s allowlist before rendering. This helper preserves ordinary HTML attributes. It is not a general HTML sanitiser. The clipboard pipeline blocks incoming markers and live attributes. Keep source editing and direct HTML imports restricted to trusted authors. A converter receives (tagName, parse5Node).

## Publishing

Render the complete author document once per page. Never process visitor comments, pasted visitor HTML, search results or the finished template. Escape visitor text separately. A fourth argument can convert unsupported blocks to trusted HTML. Throw for any type you cannot handle. Include the source filename as argument three to locate invalid settings.

Use shopForm(options, preview, emptyFormElement, outputElement) from ckeditor5-plandalf/settings in your protected editor. The callback receives validated options and returns an HTML string for inspection. Save settings in your application with its own permissions and CSRF protection. The demo keeps changes in memory. Run npm test then ./sandbox.sh start and visit /editor. Use ./sandbox.sh stop afterwards.

Defaults are host admin.plandalf.dev, mode live and loadOnEveryPage false. Deadline timers need your shop’s own Plandalf subdomain. Add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

The visitor’s browser loads an async script from Plandalf at https://&lt;host&gt;/js/plandalf-sdk.js once on pages with elements, or everywhere if enabled. It can request Checkout and timer data. No server calls to Plandalf or API key are required. Keep other copies of the SDK off these pages. Use the same public HTML in the page document on phones and tablets. See https://plandalf.com/docs/help/troubleshooting#csp.

Before removal, migrate the saved blocks as described above. Remove the editor registration, imports and rendering call, run npm uninstall ckeditor5-plandalf, rebuild and purge cached pages.

Tested with CKEditor 5 version 49.3.2 on Node 20.19.4, 22.16.0 and 24.15.0. GPL-2.0-or-later.
