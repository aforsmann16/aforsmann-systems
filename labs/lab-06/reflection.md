# Lab 06 Reflection

## 1. What did normalization change in your design, and what problem would it have caused later?
Creating the shelter_id allows for dogs to be grouped by the shelter that they are in. Creating the id name made the chart much simpler to read in case there was an error when typing out the shelter names, or it was case sensitive.


## 2. What could user B see with RLS off? Why does hiding a button in the interface not protect data?
User B could see the all the dogs in the system. The database knew which user was supposed to have access to certain features on the app. With RLS off, B was still able to go in and edit it, even with the hidden button. The hidden button can't protect the data, but RLS can.


## 3. Which file holds your secret keys, and how do you know it is not on GitHub? (Check github.com.)
The .env.local holds the secret keys. .env.local wasnt listed in github, but gitignore was.

