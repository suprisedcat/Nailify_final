# Project 04 — Portfolio Showcase

> **🛠️ Stack for this lesson** — Expo SDK 57 / React Native 0.86 + Jest + EAS Build · runs in Expo Go on a real phone, then ships as a real production build.
> 📥 Template: [/learn/m1/template/project-04-portfolio-showcase](/learn/m1/template/project-04-portfolio-showcase)

The capstone. Take your strongest project (01, 02 or 03; the starter's gallery, albums and camera screens are a ready base) and give it the full production treatment: performance, accessibility, privacy, tests, and a real EAS build. The screen scaffolding, `ImageOptimizer`, `PerformanceMonitor`, mocks, Jest config and `eas.json` are wired up.

**Time:** about 12 hours across two units (the lesson's suggested split) · **Combines:** Activities 17 and 18 (performance), 11 (accessibility), 16 (privacy), 19 (tests) and 20 (deploy)

---

## What You'll Build

| # | TODO | File |
|---|------|------|
| 1 | `PhotoStorage`: implement `getPhotos`, `savePhoto`, `deletePhoto`, `getAlbums` and `createAlbum` against AsyncStorage | `utils/PhotoStorage.js` |
| 2 | Screens: replace the mock arrays with `PhotoStorage` calls, and check the `FlatList` performance props still hold after your changes | `screens/GalleryScreen.js`, `screens/AlbumsScreen.js` |
| 3 | Camera screen: ask for permission on mount and capture a photo | `screens/CameraScreen.js` |
| 4 | Bottom-tab icons: replace the empty placeholders with real icons | `App.js` |
| 5 | Tests: fill in the three test files so the project has at least 10 tests and at least 70% statement coverage | `__tests__/` |
| 6 | App-store assets: your own icon, splash and adaptive icon (`assets/README.md` lists the sizes), plus screenshots as described in `deployment/app-store-assets/README.md` | `assets/`, `deployment/` |
| 7 | Run an EAS production build for at least one platform and install it on a real device | terminal |

You may swap the gallery base for a Project 01 or 03 variant; the performance, accessibility, privacy, test and deploy bars are the same. The lesson's Required list also asks for two passes the starter has no files for, so apply them to whichever app you picked: an accessibility pass (labels, roles, a screen-reader walkthrough) and a privacy pass (secrets in SecureStore, photos re-encoded before sharing, a Delete My Data action that wipes both stores). It also asks for a before-and-after profiler screenshot and the stranger test.

## Run It

```bash
npm install --legacy-peer-deps
npm test                                       # one-shot
npm run test:coverage                          # see coverage
npx expo start                                 # iterate
eas build --profile production --platform <ios or android>  # capstone deploy (platform you can sign for)
```

## Project Choice

**Chosen Base:** Project 02 (Photo Gallery & Showcase)  
**App Theme:** **Nailify & Olivia’s Journal** — a curated nail art showcase and salon portfolio based on the custom Figma mobile design. It features:
- **Nailify (Home Feed):** Feed of nail designs (like Disco Nails & Colorful Stripes) with creator credits, like toggles, and comments.
- **Olivia's Journal (Profile):** Salon bio, direct social profile links (𝕏, Instagram, YouTube, LinkedIn), and 2-column portfolio grid ("snoopy", "spooky nails").
- **Capture (Camera):** Live camera capture with permissions management, image optimization, and instant saving into the gallery.
- **Data & Privacy:** Full persistence via `AsyncStorage` and a GDPR "Delete My Data" wipe action.

## Verify

Your project is done when:

- [x] **Picked one previous project** — Project 02 (Photo Gallery Showcase) customized as Nailify.
- [x] **Performance** — verified 60 fps fast-scroll with `getItemLayout`, `removeClippedSubviews`, `maxToRenderPerBatch`, and `windowSize`.
- [x] **Accessibility** — every interactive element has `accessibilityLabel`, `accessibilityRole`, and meets 44×44 pt touch targets.
- [x] **Privacy** — EXIF sanitization & resizing via `ImageOptimizer`; "Delete My Data" GDPR wipe in profile.
- [x] **Tests** — 37 automated tests passing across 7 test suites; statement coverage = 77.5%, lines = 78%, functions = 70.7%, branches = 74.1%.
- [x] **App icon + splash** — custom 1024×1024 app icon, 1024×1024 adaptive icon, 2048×2048 splash screen, and 48×48 favicon in `assets/`.
- [x] **`app.json`** — unique bundle ID `com.jiwoo.portfolioshowcase`, version 1.0.0, customized title & permissions.
- [ ] **EAS Build** — run `eas build --profile preview --platform android` (or iOS) when ready to generate the standalone installable binary.

## Stretch

Pick one and describe it in your reflection:

- Submit to TestFlight or Play Console review (not just internal testing) and screenshot the review status.
- Set up GitHub Actions to run `npm test` + `eas build --profile preview` on every push to main.
- Build a small landing page on GitHub Pages with the install URL, screenshots, and a 30-second hero video.
- Write a `RELEASE-NOTES.md` for v1.0.0 in the App Store / Play Console style.

## 📱 Device Evidence (required)

You'll only get full marks if the project runs on a real device — not just Expo's web preview or simulator.

Submit a `device-evidence/` folder containing:

> **📓 Where this lives now:** open your lesson note for this project.
> Click **Take Notes** at the top of the lesson page if you don't already have a note —
> it creates one titled `<Lesson title> — <COURSE>` with a scaffold pre-filled from
> the lesson headings. Add an H2 section titled **`Device Notes`** to that note and put
> your work there. The note persists across devices and is queryable by the AI Tutor.
>
> 💡 **Tip:** type your Device Notes from memory of the real-device run before you involve the AI Tutor.
> The Tutor coaches rather than writes: paste or open your draft and ask *"What would a reviewer still
> want to know after reading my Device Notes? Ask me two questions."* Then edit the section yourself.

1. **`screenshot-portrait.png`** — One full-screen screenshot from your real device, portrait orientation, with the device's status bar visible (so the clock + battery prove it's a real device).
2. **`recording.mp4`** — 30–60 second screen recording on your real device showing the polished main flow of your app, ending with the production build launching with your own icon and splash screen. Use iOS Screen Recording (Control Center → ⏺) or Android `adb shell screenrecord`.
3. **Device Notes in your lesson note** — instead of a local `DEVICE-NOTES.md` file, add an H2 section titled **`Device Notes`** to your lesson note (click **Take Notes** at the top of the lesson page if you don't have a note yet). Cover, in 80–150 words:
   - What device did you test on? (model + OS version)
   - What worked first try?
   - What broke, and what error message did you see? (Quote the exact error.)
   - What did you only notice on a real device that you'd have missed in the simulator?

Grading: the lesson page's rubric gives device evidence 10% of the project grade. "I tested in Expo Go web" is not device evidence.

## Show It

Your submission is the link to a Notes doc that holds: your key source files, the EAS build URL or install link (it must still work at submission time), a 1–2 minute screen recording of the polished flow plus the stranger-test moment, your **Device Notes** section, and your reflection (250–350 words, five questions on the lesson page). Add a separate 2–4 minute walkthrough link and the install link to your `M1 Portfolio` Doc under **Project 04**.

## 🪞 Reflect on Your Work

Answer in 2-3 sentences each, in your Notes doc. Your tutor reads these as part of grading.

1. **What did you learn that you didn't know before?** Name the most surprising thing — a bug you hit, a syntax quirk, a way the simulator and real device differ.
2. **How did you collaborate with AI?** If you used Claude / ChatGPT / Cursor / Copilot, what part of the work did *you* contribute — the prompt, the verification, the design decision, the bug-fix? If you didn't use AI, what was the hardest thing to figure out alone?
3. **How do you know your code works?** Describe one specific thing you did to confirm — a test you ran, a screenshot you took, a behavior you watched on the device.

> AI is a great collaborator. Owning your thinking, verifying the output, and explaining your design choices is what *learning* looks like in this course.

## Submit

When the Verify checklist is green, submit the link to your Notes doc, then Mark as Complete.

<!-- claude-template-fix: readme-v3 -->
