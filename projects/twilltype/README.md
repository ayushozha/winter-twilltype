# Twilltype · A language for handweaving

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/twilltype/) · [Watch the 55-second demo](https://winterlabs.srv1165436.hstgr.cloud/twilltype/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/twilltype)

A weaver can spend hours threading a loom before a single wrong repeat becomes visible. Twilltype lets the weaver describe the setup once, inspect the cloth from both sides through float checks, and trace a crossing back to the instruction that produced it.

The language has seven instructions. A shifting repeat makes diagonal patterns compact. The compiler parses a tree, checks names and shaft numbers, then expands the instructions into a threading, a lift plan and a Boolean grid. Long floats on either face are warnings. An impossible lift stops export. The grid also drives the cloth rendering and black-and-white structure view.

## A one-minute experiment

1. Open Twill stripe. Select end 14, pick 10. The indigo warp comes from line 6. Move one cell left with the keyboard to find the oat weft on line 9.
2. Change `shift 1` to `shift 0` and compile. All 32 warp ends now have floats across 32 picks.
3. Change the pick to `pick oat 1 5`. The line 9 diagnostic prevents exporting a fifth shaft from a four-shaft loom.
4. Restore the original program and open the lift plan. Print the threading and picks, save the CSV, download the swatch PNG or keep the editable source.

The renderer approximates interlacing. It does not predict physical tension or yarn behavior. The float check stops at the sample edges. See [the language reference](https://github.com/ayushozha/winter-labs-2026/blob/main/projects/twilltype/LANGUAGE.md) for the grammar and semantics.

## How the project was made

Ayush requested a new project for this event. OpenAI Codex designed the language, implemented the compiler and interface, wrote and ran the tests, and produced the demonstration. OpenAI ImageGen supplied a layout study. The working swatches are rendered from the programs. Motion Studio animated the weaving sequence and real browser captures with narration from OpenAI Sound.

## Reproduce it

From the repository root, run `npm run build`, `node --test projects/twilltype/*.test.mjs` and `.venv/Scripts/python.exe test/flows.py twilltype` after installing the test dependencies and Chromium. The suite exercises shaft rotations, both faces, bounds, malformed syntax and repeat scope. Browser tests exercise inspection, downloads and the printed lift plan at two viewport sizes.

For background on reading drafts see [Schacht Spindle's guide](https://schachtspindle.com/blogs/faqs/what-is-a-weaving-draft-and-how-do-i-use-it). The language, examples and renderer were created for Syntax Summit.
