# Tangerrine — table ordering

A guest scans the code on their table, orders from their phone, and it appears
at the counter straight away. Three screens:

| Screen | Address | Password |
|---|---|---|
| Guests | `/` | none |
| Counter | `/client` | `admin1234` |
| Owner | `/admin` | `admin123` |

---

## Running it

You need **Node.js 18 or newer** — one download from [nodejs.org](https://nodejs.org),
the big green LTS button. Nothing else to install; this app uses no packages.

**Windows** — double-click `start.bat`
**Mac / Linux** — double-click `start.command`, or in a terminal: `node server.js`

The window will print something like:

```
  ●  Tangerrine is running
  ────────────────────────────────────────
  Guests (QR)   http://192.168.1.14:3000/
  Counter       http://192.168.1.14:3000/client
  Owner         http://192.168.1.14:3000/admin
```

Leave that window open — closing it stops the app. Open the Counter address on
the till or a tablet, and the Owner address on your own laptop.

Any phone on the same Wi-Fi can now reach the guest menu at that first address.

---

## Setting up your table codes

1. Open the Owner screen and go to **Table codes**.
2. Set how many tables you have under **Settings → How many tables**.
3. Back on **Table codes**, right-click any code to save the image, or hit
   **Print this sheet** to print them all at once.

Each table gets its own code. Scanning table 7's code opens the menu with
table 7 already filled in, so the guest goes straight to the food. There's also
a single all-purpose code at the top if you'd rather use one standee and let
guests pick their own table.

**What the guest sees first** — a welcome card with a photo of the cafe beside
it: their name, then their table, which they can type or tap from the grid of
numbers. Nothing else. From then on the menu greets them by name.

---

## The 30-minute window

Scanning opens that table for 30 minutes. A countdown sits in the header and
drains as time runs out. When it hits zero the guest sees *"Your table has
closed"* and scans again to carry on.

Anything already ordered stays with the kitchen — expiring only stops new
orders, it never loses an order.

Change the length under **Settings → Minutes a code stays open**.

---

## Day to day

**Counter screen** — orders arrive on the Live board with a chime. Move them
along the three stages: *Just in → Preparing → Completed*. A completed order
stays on the board until its bill is settled — tap **Bill** to see the itemised
bill, print it, or mark it settled by Cash, UPI or Card, and it leaves the
board. The other tabs show today's orders, the day's numbers, and which tables
are scanning right now.

Guests follow the same three stages on their own phone, so nobody has to ask
how long the food will be.

**Looking back — the Orders tab** — switch between **Day** and **Month**, pick
one from the date box, and you get every order in it with the totals across the
top: how many orders, what was taken, what's been settled and by which method,
and what's still owed. The search box narrows what's on screen by table, order
number, guest name or dish. **Today** (or **This month**) jumps back to now.

Old orders open their bill the same way today's do, so you can look one up when
a guest asks about a charge from last week.

**Finding a section** — every section is listed as a chip above the menu. Once
the guest scrolls, that list folds away so it isn't sitting on top of the food,
leaving a button that names the section they're in; tapping it brings the list
back.

**Veg / Non-veg** — two buttons sit above the menu and stay put as the guest
scrolls. Tapping one shows only those dishes; tapping it again clears it. It
works together with the section chips, so "Veg" inside "Big Plates" shows just
the veg big plates. Which side a dish falls on comes from **Veg or non-veg** on
the Owner screen (**Menu → Edit**), the same setting that draws the green or
brown mark on its card — so if a dish lands on the wrong side, that's the one
to change.

The top bar carries a live clock — the time and today's date — on both the
guest menu and the counter screen.

**While you wait** — beside the cafe photos there's a small games panel with
Dots & Boxes, Snakes & Ladders and Tic-tac-toe. Each has a **1 player /
2 players** switch, so two people at the same table can pass the phone back and
forth instead of playing the machine, and a running score across games — whoever
typed their name on the way in is Player 1 by name. On your own, Dots & Boxes
and Tic-tac-toe both play to win.

It fills the empty space on a laptop or tablet, and on a phone it stays folded
into a single line so the menu is still the first thing guests see. Everything
runs on the guest's own phone — nothing is sent anywhere.

**Owner screen** — change a price or switch a dish off the moment you run out
(the toggle beside each dish); guests see it the next time they open the menu.
**Orders → Download CSV** gives you the whole day for your accounts.

**Ran out of everything / closing early?** Settings → Taking orders → pause.
Guests get a message instead of being able to order.

**Taking payment** — guests can settle from their phone if you set **Settings →
UPI ID**; the Pay button opens their own GPay/PhonePe/Paytm. It has no fee and
needs no gateway, but it also can't confirm the payment back to the app, so your
team still marks the bill settled at the counter. Leave the UPI ID blank and
guests simply see "Pay at the counter".

---

## Adding your own food photos

Every dish already has its own photo, stored in `public/img/` (one file per
dish, `i001.jpg` … `i083.jpg`). They live on your own machine, so the menu
still looks right even when the cafe's internet is down — only the Wi-Fi
between the phones and this laptop has to work.

**These are stock photos, not pictures of your food.** They are stand-ins so
the menu never looks empty. Swapping in your own plates is the single biggest
thing you can do to make people order more.

Two ways to replace one:

1. **Easiest** — drop your photo into the `public/img/` folder, named after
   the dish it replaces (e.g. `i003.jpg` for Cappuccino). Overwrite the old
   file, then reload the menu. Landscape photos around 640×480 look best.
2. **From the Owner screen** — **Menu → Edit** on any dish → paste a link into
   **Photo link**. That link has to be reachable from your guests' phones, so
   it needs to be on the public internet (your own website, or a Google Drive
   image set to "anyone with the link"). This one overrides the local file.

If a photo ever fails to load, the hand-drawn illustration shows instead, so
nothing ever appears broken.

**Photos of the cafe itself** live in `public/img/cafe/` as `cafe1.jpg` …
`cafe5.jpg`. `cafe3.jpg` is the one on the welcome card and `cafe1.jpg` heads
the menu; the rest are the small strip underneath. Replacing these with your
own room is worth doing early — it is the first thing anyone sees.

Worth doing a few at a time for the dishes you most want people to order.

---

## Your data

Everything lives in **`data.json`**, created next to `server.js` the first time
you run it — menu, prices, settings and every order. Copy that one file
somewhere safe now and then and you have a full backup.

To start the menu over from the printed one: Settings → *Reset menu to the
printed one*. That leaves your orders alone.

### How long orders are kept

**Six months.** Anything older is deleted — when the app starts, and once a day
while it's running. It stops the file growing forever and stops old guest names
sitting around after they're any use.

Six months is also exactly how far back the counter's **Orders** tab can
search. Change it under **Settings → Keeping records → Months of orders to
keep**; `0` keeps everything for good.

The app tells you what it removed at startup:

```
  Cleared 4 order(s) older than 6 months
```

**Deleted is deleted** — there's no undo, and it happens on its own. If you
need last year's numbers for your accounts, pull **Orders → Download CSV**
before the months run out. The CSV can be filtered to one day or one month, so
saving each month as you finish it is an easy habit.

---

## Putting it online

Out of the box this runs on your cafe's Wi-Fi, which is all you need for tables
inside the cafe — and it keeps working when the internet goes down. Putting it
on the web as well gets you a proper `https://` address, so the codes still work
if someone's phone falls off your Wi-Fi.

It needs a host that runs a **Node process**, because the counter screen holds
an open connection to get orders the moment they're placed. Render and Railway
both do; this repo has a config file for each. Static hosts — Netlify, Vercel,
GitHub Pages — can't run it as it stands.

### Render

1. Push this folder to GitHub.
2. Render → **New → Blueprint** → pick the repo. It reads `render.yaml`.
3. Deploy. Two passwords are generated for you — read them from
   **Dashboard → tangerrine → Environment**.

### Railway

1. Push this folder to GitHub.
2. Railway → **New Project → Deploy from GitHub repo**. It reads `railway.json`.
3. **Variables → New Variable**, and add both of these before your first visit:

```
ADMIN_PASSWORD=something-long
CLIENT_PASSWORD=something-else-long
```

The app refuses to start on a public address while either password is still the
printed default, and tells you which one to set — an owner screen anyone can
open is worse than a failed deploy.

**Then regenerate your table codes** from the Owner screen, so they point at the
new web address instead of the Wi-Fi one. The old printed codes will keep
sending guests to an address that only works inside the cafe.

### Keeping your orders

`data.json` holds everything. On a host it sits on the container's disk, which
is **wiped on every deploy and every restart** — the app prints a warning at
startup when that's the situation you're in.

To keep it, attach a disk and point `DATA_DIR` at where it's mounted:

```
DATA_DIR=/var/data
```

`render.yaml` has the two blocks to uncomment for this; on Railway, add a
Volume and set `DATA_DIR` to its mount path. Both need a paid instance.

Worth knowing about free tiers: Render's sleeps after 15 minutes of quiet, and
the next guest to scan waits about a minute for it to wake. Fine for showing
someone; not for a service day.

Until you've done that, **Orders → Download CSV** before every deploy.

---

## Checking everything works

```
node test.js
```

Runs 53 checks — pricing with options and add-ons, GST, session expiry,
passwords, menu edits, the lot. It uses its own port and wipes `data.json`
first, so **don't run it once you have real orders in there.**

---

## If something goes wrong

**"node is not recognised"** — Node didn't install, or the window needs
reopening after installing.

**Phone can't open the address** — the phone is on mobile data, not the cafe
Wi-Fi. Also check your laptop's firewall isn't blocking port 3000.

**The address changed** — your router hands out a new one now and then. Either
restart the app and reprint the codes, or ask whoever set up your router to
reserve a fixed address for that laptop.

**Counter says "reconnecting"** — it recovers on its own within a few seconds.
If it stays there, the server window has closed.

**Deploy failed with "will not start on a public address"** — that's the app
stopping on purpose because a password is still the printed default. Set
`ADMIN_PASSWORD` and `CLIENT_PASSWORD` on your host and deploy again.

**Everything reset after a deploy** — the host wiped `data.json`. See
*Putting it online → Keeping your orders*.

---

## What's in the folder

```
server.js      the app — routes, pricing, sessions
seed.js        your printed menu, used the first time it runs
test.js        the 53 checks
package.json   how a host knows to run it (no packages to install)
render.yaml    Render reads this when you deploy
railway.json   Railway reads this when you deploy
public/
  index.html   guest ordering
  client.html  counter
  admin.html   owner
  theme.css    colours and type, shared by all three
  art.js       the 23 hand-drawn dish illustrations
  app.js       shared helpers
  img/         one photo per dish (i001.jpg … i083.jpg)
data.json      created on first run — your live data
```

One thing worth knowing: prices are always worked out on the server from the
real menu, never trusted from the phone. Someone editing the page in their
browser to hand themselves a free coffee gets charged the real price anyway.
# Tangerrine-Cafe
