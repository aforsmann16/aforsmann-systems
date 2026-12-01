# Lab 5: Site Teardown

<!-- Pick a large public site you use (an airline, a retailer, a streaming service, a news site, or gonzaga.edu).
     Open it in Chrome, open Developer Tools (Cmd+Option+I), click the Network tab, and reload the page. -->

| Question | Your answer |
| --- | --- |
| 1. Site and page | ae.com. I used the women's jeans page.| 

| 2. How many requests did the page make? (bottom of the Network tab) | I stopped the requests at 443, however, if I had not paused it, it would've kept going up.|

| 3. How much data was transferred, and how long until loading finished? | 4,274 kB / 10,700 kB transferred, and it took 1.57 seconds.|

| 4. How many requests went to a domain other than the site's own? Name three of those domains and guess what each does (analytics, ads, fonts, a CDN, payments). | 296/443 requests went to a different domain. Analytics tells the company how the user interacts with their website, ads allow for companies to market themselves to large audiences, and payments shows the trasactions that are being done on the website.

| 5. Filter by Fetch/XHR and click a request that returns JSON. What URL did it call, what status code came back, and what is in the response? | URL: `storage.cloud.kargo.com/kds/configs/…json`<br>Status code: 304 |

| 6. Do something on the page (search, add to cart, filter). Which new request appeared? Was it GET or POST? | When I clicked on different pairs of jeans and switched between colors, several new requests started populating. Many of them went to Quantum Metric which helps improve the website, and many also went to Pinterest that helps with their marketing. The Quantum Metric URL was POST and the Pinterest URL was GET.|

| 7. Application tab: what is stored in cookies and localStorage? Do not copy values; just name a few keys. | There are response request and response cookies. Though, some URLs only had request cookies. Some of the column categories included domain, path, and size. |

| 8. Based on what you saw, which work happens in the browser and which on the server? | When I was looking at different products and selecting different colors, it was happening on the browser side. Also, cookies are also on the browser side because they are stored in your computer. Storing customer data all happened on the server side, and it's how other companies get your data from websites other than their own. Under localStorage, some external links were https://apps.rokt.com and https://americaneagle.usablenet.com

## What surprised me
It surprised me how many requests go into one simple click that someone makes on a website. I'm also surprised how much data is collected from such a short amount of time I was on the webpage, and how it already was sent to several other websites.