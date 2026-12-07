<hr>

<div align="center">

<img src="https://raw.githubusercontent.com/storyAura/Penna/main/assets/avatar.png" width="96" alt="Penna">

<h1 align="center">SillyTavern-Penna</h1>

</div>

<pre align="center">Send SillyTavern scenes to Penna for a prompt and an image, delivered back into the chat</pre>

[简体中文](README.md) | English

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![SillyTavern](https://img.shields.io/badge/SillyTavern-1.18.0-7C3AED)](https://github.com/SillyTavern/SillyTavern) [![Penna](https://img.shields.io/badge/Penna-1.0.5--261206--10--dev-F26D7D)](https://github.com/storyAura/Penna) [![SLIM](https://img.shields.io/badge/Best%20Practices%20from-SLIM-blue)](https://nasa-ammos.github.io/slim/)

A SillyTavern extension built for [Penna](https://github.com/storyAura/Penna), a text-to-image prompt workbench that normally uses ComfyUI as its image backend and can also generate with NovelAI through an image-backend plugin such as [Penna-NovelAI](https://github.com/storyAura/Penna-NovelAI). The extension sends a character reply, together with the character description, to Penna. The scene enters Penna's workspace chat as a message; the Agent reads it with the current Preset, picks the most visual moment, writes the prompt, and generates with Penna's current image backend (the ComfyUI workflow, or the image-backend plugin in use). The image comes back to the SillyTavern chat as a message, while the scene, the draft and the image stay in Penna for further edits and new generations.

[Penna](https://github.com/storyAura/Penna) | [Penna plugin spec](https://github.com/storyAura/Penna/blob/dev/docs/plugin-spec.md) (Chinese) | [Issues](https://github.com/storyAura/SillyTavern-Penna/issues)

## Community

Penna feedback and discussion group on QQ (Chinese): **1136061419**

## Features

* **One-click illustration**: **Penna image** in the wand menu illustrates the latest character reply; the feather in a message's **…** menu illustrates that message; `/penna` illustrates the latest reply or the given text and returns the prompt.
* **Your words first**: the message you sent before the reply goes along, so the Agent knows what you want to see before it picks a moment from the scene.
* **Prompts written with your Penna setup**: uses Penna's current Preset, jailbreak settings, Skills and character library, and reads appearance and outfit details from the character card and status blocks in the reply.
* **Images generated with your Penna setup**: uses Penna's current image backend (ComfyUI server and workflow, or the image-backend plugin in use, such as NovelAI), with Penna's batch size.
* **Kept in Penna**: each illustration opens a new page in Penna's **SillyTavern** series, and the scene shows as a source card in the chat.
* **Automatic illustration**: one image every N character replies (N is configurable; 1 means every reply), and optionally for the greeting of a new chat.
* **Attach to the reply**: images can attach to the reply itself or come as a separate message.
* **Persona included**: optionally send your SillyTavern persona to Penna for more accurate pictures of you.
* **One-click connection**: click **Connect to Penna** and **Allow** in the Penna window; the address and token are filled in and saved.
* **Out of the model context**: Penna's images stay out of the context sent to the model, including those attached to replies.

## Contents

* [Quick Start](#quick-start)
* [Changelog](#changelog)
* [FAQ](#frequently-asked-questions-faq)
* [Contributing Guide](#contributing)
* [License](#license)
* [Support](#support)

## Quick Start

### Requirements

* [SillyTavern](https://github.com/SillyTavern/SillyTavern) (tested with 1.18.0)
* [Penna](https://github.com/storyAura/Penna) 1.0.5-261206-10-dev or later, connected to a working ComfyUI (or with an image-backend plugin set up)
* SillyTavern and Penna on the same PC, with SillyTavern opened at `http://127.0.0.1` or `http://localhost`

### Setup Instructions

1. In Penna, switch on **External API** under **Settings → MCP**.
2. In SillyTavern, open **Extensions → Install extension** and enter:
   ```
   https://github.com/storyAura/SillyTavern-Penna
   ```
   Alternatively, download this repository, put the whole folder into SillyTavern's `data/default-user/extensions/`, and reload the page.
3. In the Penna section of the **Extensions** panel, click **Connect to Penna**, then **Allow** in the Penna window. Setup is done when the status reads **Connected; token saved**.

### Run Instructions

1. Chat with a character in SillyTavern.
2. Click **Penna image** in the wand menu, or the feather in a message's **…** menu.
3. Wait while Penna writes the prompt and generates (the time depends on your model and image backend). To stop waiting, click the "Penna is writing the prompt and generating" notice; otherwise it waits until Penna answers (videos take longer). The image appears as a new message in the chat, and a new draft page appears in Penna's workspace.

### Usage Examples

* Illustrate the latest character reply: wand menu → **Penna image**, or type `/penna`
* Illustrate a specific message: the feather in that message's **…** menu
* Illustrate your own scene: `/penna She stands at a rainy night station holding an umbrella`
* Get the prompt in STscript: `/penna | /echo`
* Illustrate as you chat: in the extension settings, turn on **Generate automatically after character replies** and set **One image every N replies** to 3 for one image every three replies

## Changelog

See [Releases](https://github.com/storyAura/SillyTavern-Penna/releases) for version history.

## Frequently Asked Questions (FAQ)

1. "Cannot reach Penna"
   - Make sure Penna is running with **External API** on. The default address is `http://127.0.0.1:47860/mcp`; if you changed the port in Penna, change the address in the extension settings too.
2. **Generate Image** (the paintbrush) in the wand menu says "Image generation is not available"
   - That belongs to SillyTavern's built-in image generation extension. Penna's entries are **Penna image** and the feather on messages.
3. "The agent wrote no draft"
   - The Agent replied with text only. Its words are included in the message; continue in Penna's workspace chat, or click again.
4. The API says "Image in assistant message is not supported" when you continue the chat
   - Update to v1.2.1 or later. The extension removes Penna's images from what is sent to the model; the chat still shows them.
5. "Penna's chat is replying"
   - Penna's workspace chat is generating; click again when it finishes.
6. It keeps saying "Penna is still working on the last one"
   - Click the "Penna is writing the prompt and generating…" notice to stop waiting for that image (Penna finishes what it started; the image stays in Penna).
7. With automatic images on, a yellow notice says "Automatic image failed this time"
   - A failed automatic image is reported once per reason (Penna closed, Penna's chat replying, and so on). The same reason is not reported again until an image succeeds.

## Contributing

1. Open an [issue](https://github.com/storyAura/SillyTavern-Penna/issues) describing the change
2. [Fork](https://github.com/storyAura/SillyTavern-Penna/fork) this repository and work on a branch
3. Open a pull request

The extension talks to Penna's External API, described in sections 5 and 9 of the [Penna plugin spec](https://github.com/storyAura/Penna/blob/dev/docs/plugin-spec.md).

## License

[MIT](LICENSE)

## Support

Report problems in [Issues](https://github.com/storyAura/SillyTavern-Penna/issues), or join the Penna feedback group · QQ group 1136061419. Maintainer: [storyAura](https://github.com/storyAura)
