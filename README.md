# Twilltype

A tiny language for handweavers. Write a repeat, inspect the woven pattern, find long floats and export a shaft-by-shaft lift plan.

[Open Twilltype](https://winterlabs.srv1165436.hstgr.cloud/twilltype/) · [Watch the 55-second film](https://winterlabs.srv1165436.hstgr.cloud/twilltype/watch.html) · [Read the project notes](projects/twilltype/README.md)

[![Twilltype film poster](projects/twilltype/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/twilltype/watch.html)

Built for [Syntax Summit](https://syntax-summit.devpost.com/). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/twilltype/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/twilltype/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py twilltype
```

To test the hosted app and film playback, run `python test/flows.py twilltype --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/twilltype/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/dc8cd0cb1a2cd9a7dda6793947e6dfe804b2ee85/projects/twilltype/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/dc8cd0cb1a2cd9a7dda6793947e6dfe804b2ee85/motion/twilltype) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/twilltype.mp4) or read the [captions](projects/twilltype/captions.vtt). The film’s SHA-256 digest is `92221cce360a7a102ca4ebba5425117ffe8916fde71b87894bdd4d0ab630e24a`.
