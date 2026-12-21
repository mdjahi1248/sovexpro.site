# Sovex Pro — Vercel প্যাক (GitHub ছাড়া)

এই প্যাকটা রেডি। GitHub লাগবে না, কোড এডিট করার দরকার নেই।

---

## প্যাকে কী আছে

```
public/            পুরো সাইটের ফাইল (index.html, assets, ছবি)
api/[...path].js   ব্যাকএন্ডের সাথে সংযোগ (প্রতিটা /api অনুরোধ পুরোনো সার্ভারে পাঠায়)
vercel.json        Vercel এর সেটিংস
package.json       Vercel চেনার জন্য
```

সাইটের পেজ, লগইন, রেজিস্টার, ড্যাশবোর্ড, স্পিন, ডিপোজিট, উইথড্র, রেফারেল,
অ্যাডমিন প্যানেল — সব আগের মতোই কাজ করবে।

---

## আগে যা জানা দরকার (গুরুত্বপূর্ণ)

1. Vercel শুধু **পেজ/ফ্রন্টএন্ড** চালায়। PHP চলে না।
   তাই `sovexpro-htdocs.zip` (PHP ভার্সন) Vercel এ চলবে না — ওটা Hostinger/সাধারণ হোস্টিং এর জন্য।
2. Vercel এ **ডেটাবেস/ফাইল জমা রাখার জায়গা নেই**। তাই ইউজার, ব্যালেন্স, ডিপোজিট —
   এসব ডেটা পুরোনো সার্ভারেই থাকবে, আর এই প্যাকের `api/` অংশ ওখানেই অনুরোধ পাঠাবে।
3. মানে: `sovexpro-k4m9.web.zaka.live` সাইটটা **বন্ধ/ডিলিট করবেন না**।
   ওটা বন্ধ হলে নতুন ডোমেইনের সাইটে লগইন/ব্যালেন্স কাজ করবে না (পেজ দেখা যাবে, ডেটা আসবে না)।

---

## ধাপ ১ — Vercel এ আপলোড

### উপায় A: টার্মিনাল দিয়ে (সবচেয়ে সহজ, একবার সেটআপ)

১. কম্পিউটারে **Node.js** ইনস্টল করুন → https://nodejs.org (LTS ভার্সন)
২. এই ফোল্ডারটা আনজিপ করে সেই ফোল্ডারে টার্মিনাল খুলুন
   (Windows: ফোল্ডারের ভেতরে shift+right click → "Open PowerShell here")
৩. লিখুন:

```bash
npx vercel login
npx vercel --prod
```

৪. প্রথমবার প্রশ্ন আসবে — Enter চেপে ডিফল্ট নিন
   (Set up and deploy? **Y** / scope: আপনার নাম / link to existing? **N** /
   project name: **sovexpro** / directory: **./** / modify settings? **N**)
৫. শেষে একটা লিংক দেবে, যেমন `https://sovexpro.vercel.app` — সেটা খুলে দেখুন।

### উপায় B: GitHub দিয়ে (আপনি চাইলে)

Vercel ড্যাশবোর্ড → Add New → Project → GitHub repo সিলেক্ট → Deploy।
Framework: **Other**, Output Directory: **public**, Build Command: ফাঁকা।

---

## ধাপ ২ — নিজের ডোমেইন জোড়া

Vercel ড্যাশবোর্ড → আপনার প্রজেক্ট → **Settings → Domains → Add**

- `sovexpro.site` লিখে Add করুন
- Vercel দুটো অপশন দেবে:

**সহজ উপায় (Nameserver):**
Hostinger/hPanel → Domains → sovexpro.site → Nameservers →
`ns1.vercel-dns.com` আর `ns2.vercel-dns.com` বসান। ২৪ ঘণ্টার মধ্যে চালু হবে।

**অথবা DNS রেকর্ড (দ্রুত):**
| Type | Name | Value |
|------|------|-------|
| A | @ | 76.76.21.21 |
| CNAME | www | cname.vercel-dns.com |

Vercel এ "Valid Configuration" সবুজ হলে ডোমেইন রেডি।
HTTPS সার্টিফিকেট Vercel নিজেই বসিয়ে দেবে — আলাদা কিছু লাগবে না।

---

## ধাপ ৩ — চেক লিস্ট

- [ ] `https://আপনার-ডোমেইন` → হোমপেজ আসছে
- [ ] রেজিস্টার → নতুন ইউজার তৈরি হচ্ছে
- [ ] লগইন → ড্যাশবোর্ডে ঢুকছে, ব্যালেন্স দেখাচ্ছে
- [ ] `https://আপনার-ডোমেইন/#/admin` → অ্যাডমিন প্যানেল খুলছে

কোনোটা না হলে ৯৯% ক্ষেত্রে কারণ: পুরোনো সার্ভার (`sovexpro-k4m9.web.zaka.live`)
বন্ধ আছে, বা `UPSTREAM` ভুল লেখা।

---

## ব্যাকএন্ড বদলাতে চাইলে

Vercel → Project → Settings → Environment Variables →

```
UPSTREAM = https://আপনার-নিজের-সার্ভার
```

সেভ করে Redeploy দিন। পরে যদি নিজের VPS এ PocketBase/ব্যাকএন্ড বসান,
শুধু এই ভ্যারিয়েবলটা বদলালেই হবে — কোড ছোঁয়া লাগবে না।

---

## ভবিষ্যতে ফুল ইনডিপেন্ডেন্ট (Vercel ছাড়া)

সব নিজের সার্ভারে চাইলে: Hostinger/hPanel → File Manager → public_html →
`sovexpro-htdocs.zip` আপলোড + extract। ওখানে PHP + ডেটা সব একসাথে থাকবে।
(আপনার ট্রায়াল প্ল্যান ২০২৭-১২-২০ পর্যন্ত ফ্রি)

দুটো ভার্সন একসাথে চালালে ডেটা আলাদা থাকবে — একটা বেছে নিন।
