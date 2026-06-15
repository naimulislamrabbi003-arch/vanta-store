# VANTA — Premium Footwear Store (Front-End Concept)

A design-forward, fully responsive **e-commerce concept** built with vanilla HTML, Tailwind CSS, and GSAP. No backend — this is a pure front-end showcase of layout, motion, and interaction design.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)

## ✨ Features

- **Animated hero** — GSAP intro timeline with masked text reveals
- **Scroll-triggered reveals** for every section (ScrollTrigger)
- **Magnetic buttons** that follow the cursor
- **Parallax** imagery in the collections section
- **Product grid** with hover zoom, color swatches, sale/new tags
- **Category filtering** (All / Running / Lifestyle / Trail)
- **Working cart drawer** — add, remove, change quantity, live subtotal
- **Slide-up mobile menu** and sticky blurred navbar
- **Newsletter** with inline email validation
- Infinite **marquee** strips
- Fully **responsive** and **reduced-motion** friendly

## 🛠️ Tech Stack

| Layer      | Tool                                  |
|------------|---------------------------------------|
| Markup     | Semantic HTML5                        |
| Styling    | Tailwind CSS (Play CDN) + custom CSS  |
| Logic      | Vanilla JavaScript (ES6+)             |
| Animation  | GSAP 3 + ScrollTrigger                |

> Note: Framer Motion is React-only, so GSAP was used as the vanilla-JS equivalent for all motion.

## 📂 Structure

```
vanta-store/
├── index.html    # markup + layout
├── styles.css    # custom styles (marquee, cards, buttons)
└── script.js     # products, cart, GSAP animations
```

## 🚀 Run locally

No build step. Just open `index.html` in a browser, or serve it:

```bash
# any static server works, e.g.
npx serve .
# or
python3 -m http.server
```

## 📝 Notes

- Product photos are placeholders from [picsum.photos](https://picsum.photos) (deterministic by seed), so nothing breaks offline.
- This is a learning / portfolio project. No real transactions occur.

## 📄 License

MIT — free to use and learn from.
