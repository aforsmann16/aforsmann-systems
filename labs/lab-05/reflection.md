# Lab 5: Reflection

## 1. In plain language, what happens between clicking "Post" on the message wall and seeing the message appear?
The browser sends over a POST request and creates something new. Changes are saved, and a GET request is made. The message was saved in the server and send it back to the browser.

## 2. Name one thing in your own app that runs in the browser but should not be trusted there, and say why.
Anyone can chnage the settings (ex: switch at the bottom), therfore data isn't secured.


## 3. What did the large-site teardown suggest about how big systems are assembled?
There are several more requests that occur (296 of 443 requests). Many different companies work together through their data. This app does something similar, where Vercel hosts it and Supabase will store the data.

