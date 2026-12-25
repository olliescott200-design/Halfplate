# Real restaurant photos from Google

Halfplate shows each restaurant's own photo from Google Maps, credited to the person who took it, which Google requires. It needs a Google Maps key. Until you add one, each restaurant shows a name tile instead.

## 1. Create a Google Cloud project

1. Go to **console.cloud.google.com** and sign in with your Google account.
2. At the top, click the project picker, then **New project**. Name it `Halfplate` and click **Create**.
3. When asked, set up **billing** with a card. Google gives a free monthly allowance for Maps; a small site like this should stay within or close to it, but set the budget alert in step 4.

## 2. Turn on the two services

In the search bar at the top, search for each of these and click **Enable**:
- **Maps JavaScript API**
- **Places API (New)**

## 3. Create the key, locked to your site

1. Go to **APIs & Services → Credentials → Create credentials → API key**.
2. Click the new key to edit it.
3. Under **Application restrictions**, choose **Websites** and add:
   - `https://halfplateco.com/*`
   - `https://www.halfplateco.com/*`
   - `https://olliescott200-design.github.io/*`
4. Under **API restrictions**, choose **Restrict key** and tick **Maps JavaScript API** and **Places API (New)**.
5. Click **Save** and copy the key (it starts with `AIza…`).

Locking the key to your site means nobody else can use it, even though it's visible in your website's code.

## 4. Set a budget alert

Go to **Billing → Budgets & alerts → Create budget**, set it to around $10 a month, and turn on email alerts. You'll hear about it well before any surprise bill.

## 5. Add it to the site

Paste the key into `config.js` as `googleMapsKey: "AIza…"`, or send it to Claude to do it, then upload `config.js` to GitHub.

## Good to know

- Photos are shown live from Google and never copied or stored, which is what Google's terms require.
- The site remembers which Google listing matches each restaurant, so later visits use fewer lookups.
- If Google picks the wrong photo for a place, tell Claude and the match can be pinned to the right listing.
