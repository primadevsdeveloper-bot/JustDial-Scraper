# How to Extract Cookies from JustDial

This guide will help you extract cookies from JustDial.com to bypass bot detection in the scraper.

## Method 1: Using Browser DevTools (Easiest)

### For Chrome/Edge:

1. **Visit JustDial**: Open https://www.justdial.com in your Chrome browser
2. **Open DevTools**: Press `F12` or right-click and select "Inspect"
3. **Go to Application Tab**: Click on the "Application" tab in DevTools
4. **Find Cookies**: In the left sidebar, expand "Cookies" and click on "https://www.justdial.com"
5. **Copy All Cookies**: You'll see a list of cookies. You need to convert these to JSON format.

### Easy Cookie Export (Using Browser Extension) - RECOMMENDED:

**This method captures ALL cookies including HttpOnly cookies which are required for bypassing JustDial's bot detection.**

1. Install "EditThisCookie" extension:
   - Chrome: https://chrome.google.com/webstore/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg
   - Edge: Search "EditThisCookie" in Edge Add-ons

2. Visit JustDial.com and browse normally (or log in if you have an account)

3. Click the EditThisCookie extension icon in your browser toolbar

4. Click the "Export" button (looks like a document/download icon)

5. The cookies are now copied to your clipboard in JSON format!

6. Paste them directly into the "Browser Cookies" field in the scraper

### Alternative: Console Script (Only Non-HttpOnly Cookies)

⚠️ **Warning**: This method only captures non-HttpOnly cookies, which may not be enough to bypass JustDial's blocking. Use the EditThisCookie method above for best results.

1. Go to JustDial.com
2. Press `F12` to open DevTools
3. Click on the "Console" tab
4. Paste this code and press Enter:

```javascript
copy(JSON.stringify(
  document.cookie.split('; ').map(cookie => {
    const [name, value] = cookie.split('=');
    return {
      name: name,
      value: value,
      domain: '.justdial.com',
      path: '/',
      httpOnly: false,
      secure: true
    };
  })
));
```

5. The cookies are now copied to your clipboard!
6. Paste them into the "Browser Cookies" field in the scraper

## Method 2: Using Browser Extension

### EditThisCookie Extension (Chrome):

1. Install "EditThisCookie" from Chrome Web Store
2. Visit JustDial.com
3. Click the EditThisCookie extension icon
4. Click "Export" (the download icon)
5. Copy the exported JSON
6. Paste into the scraper

## Method 3: Manual Copy (For Advanced Users)

1. Open DevTools (`F12`)
2. Go to Application → Cookies
3. Manually create a JSON array like this:

```json
[
  {
    "name": "cookie_name_1",
    "value": "cookie_value_1",
    "domain": ".justdial.com",
    "path": "/",
    "httpOnly": false,
    "secure": true
  },
  {
    "name": "cookie_name_2",
    "value": "cookie_value_2",
    "domain": ".justdial.com",
    "path": "/",
    "httpOnly": false,
    "secure": true
  }
]
```

## Important Notes

⚠️ **Cookie Expiration**: Cookies may expire after some time. If scraping stops working, export fresh cookies.

⚠️ **Security**: Never share your cookies with others - they contain your session information.

⚠️ **Session Cookies**: Some cookies are session-based and will expire when you close your browser.

## Troubleshooting

**Q: The scraper still shows "Access Denied" after adding cookies**
A: Try these steps:
1. Make sure you copied ALL cookies from JustDial
2. Verify the JSON format is correct
3. Try exporting cookies while logged into a JustDial account
4. Clear the cookies field and export fresh ones

**Q: I get a JSON parse error**
A: Make sure:
- The cookies are in valid JSON format
- All quotes are properly escaped
- The format matches the example above

**Q: How long do cookies last?**
A: It varies. Some last for hours, some for days. If scraping fails, export fresh cookies.

## Best Practices

1. **Export cookies from a logged-in session** - This often provides better access
2. **Use fresh cookies** - Export cookies right before scraping
3. **Keep your browser session active** - Don't close the browser tab where you got cookies
4. **Test without headless mode first** - Uncheck "Headless Mode" to see what's happening

## Next Steps

Once you have your cookies:
1. Paste them into the "Browser Cookies" textarea in the scraper
2. Configure your search parameters (location, search term, max items)
3. Click "Start Scraping"
4. Monitor the logs to see if the cookies help bypass bot detection

Good luck with your scraping! 🚀
