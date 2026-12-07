// Penna × SillyTavern:把最新那条回复交给 Penna 写提示词、出图,图片作为一条消息贴回聊天。
// 走的是 Penna 的对外接口(docs/plugin-spec.md 第 5、9 节)的 story_illustrate:Penna 把剧情发进工作台的对话,
// Agent 在「SillyTavern」系列里新开一页写成稿,再用眼前的工作流出图。
import { saveBase64AsFile } from '../../../utils.js';
import { getMessageTimeStamp, humanizedDateTime } from '../../../RossAscends-mods.js';
import { MEDIA_DISPLAY, MEDIA_SOURCE, MEDIA_TYPE, VIDEO_EXTENSIONS } from '../../../constants.js';
import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';

const KEY = 'penna';
const DEFAULT_URL = 'http://127.0.0.1:47860/mcp';

const zh = (localStorage.getItem('language') || navigator.language || '').startsWith('zh');
const T = zh ? {
    menu: 'Penna 出图',
    noText: '这条消息没有文字',
    url: 'Penna 地址',
    token: '令牌',
    hint: '先在 Penna「设置 → MCP」打开「对外接口」,再点「连接 Penna」,到 Penna 窗口里点「允许」,令牌会自动填好并保存。',
    connect: '连接 Penna',
    waiting: '到 Penna 窗口里点「允许」…',
    connected: '已连接,令牌已保存',
    refused: 'Penna 没有允许:确认对外接口已打开,再连接一次',
    saved: '已保存',
    auto: '角色回复后自动出图',
    every: '每几条回复出一张',
    greeting: '新聊天的开场白也出图',
    attach: '图片贴在原回复下面',
    persona: '带上我的人设(画到自己时用)',
    working: 'Penna 正在写提示词并出图…(点这里不等了)',
    stopped: '不等这张了。Penna 那边可能还在出,图在 Penna 里看',
    autoFailed: '自动出图这次没成:',
    busy: 'Penna 还在出上一张',
    noReply: '没有可以画的回复',
    offline: '连不上 Penna:确认 Penna 开着、对外接口已打开',
    moved: '聊天已经换了,这张图没有贴回去',
    help: '把最新那条回复(或写在命令后面的文字)交给 Penna 写提示词并出图,返回提示词。',
} : {
    menu: 'Penna image',
    noText: 'This message has no text',
    url: 'Penna address',
    token: 'Token',
    hint: 'In Penna, turn on External API (Settings → MCP), click Connect to Penna, then Allow in the Penna window. The token is filled in and saved for you.',
    connect: 'Connect to Penna',
    waiting: 'Click Allow in the Penna window…',
    connected: 'Connected; token saved',
    refused: 'Penna did not allow it: make sure External API is on, then connect again',
    saved: 'Saved',
    auto: 'Generate automatically after character replies',
    every: 'One image every N replies',
    greeting: 'Also illustrate the greeting of a new chat',
    attach: 'Attach images to the reply itself',
    persona: 'Include my persona (for pictures of me)',
    working: 'Penna is writing the prompt and generating… (click to stop waiting)',
    stopped: 'Stopped waiting. Penna may still be generating; look for the image in Penna',
    autoFailed: 'Automatic image failed this time: ',
    busy: 'Penna is still working on the last one',
    noReply: 'No reply to illustrate',
    offline: 'Cannot reach Penna: make sure it is running with the External API on',
    moved: 'The chat changed; the image was not posted',
    help: 'Send the latest reply (or the given text) to Penna for a prompt and an image. Returns the prompt.',
};

function ctx() {
    return SillyTavern.getContext();
}

function settings() {
    const all = ctx().extensionSettings;
    all[KEY] = { url: DEFAULT_URL, token: '', auto: false, every: 1, greeting: false, attach: false, persona: false, ...all[KEY] };
    return all[KEY];
}

function status(text) {
    $('#penna_status').text(text);
}

/** 找 Penna 要令牌:Penna 弹框问用户,点了允许就拿到,填进设置并保存。 */
async function pair() {
    status(T.waiting);
    let res;
    try {
        res = await fetch(new URL('/pair', settings().url || DEFAULT_URL), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'SillyTavern' }),
        });
    } catch {
        status(T.offline);
        throw new Error(T.offline);
    }
    if (!res.ok) {
        status(T.refused);
        throw new Error(T.refused);
    }
    const { token } = await res.json();
    settings().token = token;
    $('#penna_token').val(token);
    ctx().saveSettingsDebounced();
    status(T.connected);
    return token;
}

/** 调 Penna 接口的一个工具,返回 structuredContent;做不成时抛出给人看的错误。
 *  没有令牌、或令牌失效了(Penna 里重新生成过)就先配对一次。
 *  [signal] 停下时不再等(用户点了不等):抛出 signal.reason。 */
async function penna(tool, args, signal, retried = false) {
    const { url } = settings();
    const token = settings().token || await pair();
    let res;
    try {
        res = await fetch(url || DEFAULT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }),
            signal,
        });
    } catch {
        if (signal?.aborted) throw signal.reason;
        throw new Error(T.offline);
    }
    if (res.status === 401 && !retried) {
        settings().token = '';
        return penna(tool, args, signal, true);
    }
    if (!res.ok) throw new Error(`Penna HTTP ${res.status}`);
    let body;
    try {
        body = await res.json();
    } catch (e) {
        // 回应读到一半时停下的也算停下。
        if (signal?.aborted) throw signal.reason;
        throw e;
    }
    if (body.error) throw new Error(body.error.message);
    if (body.result?.isError) throw new Error(body.result.content?.[0]?.text || 'Penna');
    return body.result.structuredContent;
}

let busy = false;

/** 自动出图上一次是为什么没成。同一个原因只提醒一次,出成一张之后再出问题才再提醒:
 *  Penna 没开、正在回复别的对话时,每来一条回复都弹一条红色报错太吵。 */
let lastAutoProblem = '';

/** 画哪一条:[id] 是聊天里第几条;不给就是最新那条角色回复,给了 [text] 就画这段字(不挂到哪条上)。
 *  [ask] 是那条回复前用户自己发的话,Penna 先看它弄清用户想看什么。 */
function sourceOf(text, id) {
    const chat = ctx().chat;
    if (String(text ?? '').trim()) return { story: String(text).trim(), ask: '', from: id == null ? null : chat[id] };
    const i = id ?? chat.findLastIndex((m) => !m.is_user && !m.is_system);
    const m = chat[i];
    const user = chat.slice(0, Math.max(i, 0)).findLast((x) => x.is_user && !x.is_system);
    return { story: String(m?.mes ?? '').trim(), ask: String(user?.mes ?? '').trim(), from: m ?? null };
}

/** 角色卡描述,开着「带上我的人设」时再加上用户设定。 */
function backgroundOf(c) {
    const card = c.characters[c.characterId];
    const parts = [];
    if (card) parts.push(`${card.name}\n${card.description ?? ''}`);
    const persona = c.powerUserSettings?.persona_description;
    if (settings().persona && persona) parts.push(`${c.name1}\n${persona}`);
    return c.substituteParams(parts.join('\n\n')).slice(0, 6000);
}

/** 读剧情 → Penna 写提示词、出图 → 图贴回聊天。返回提示词。[quiet] 是自动出图:忙着就跳过,不弹提示。 */
async function illustrate(text, id = null, quiet = false) {
    if (busy) {
        if (!quiet) toastr.warning(T.busy, 'Penna');
        return '';
    }
    const c = ctx();
    const { story, ask, from } = sourceOf(text, id);
    if (!story) {
        if (!quiet) toastr.warning(T.noReply, 'Penna');
        return '';
    }
    const background = backgroundOf(c);
    const chatId = c.getCurrentChatId();
    busy = true;
    // 点提示就不等了。不设时限:出视频要多久说不准,要不要等由用户定。
    // Penna 的接口没有「取消」,那边在出的会照常出完、留在 Penna 里。
    const wait = new AbortController();
    const toast = toastr.info(T.working, 'Penna', {
        timeOut: 0,
        extendedTimeOut: 0,
        tapToDismiss: false,
        onclick: () => wait.abort(new Error(T.stopped)),
    });
    try {
        const { prompt, images, data } = await penna('story_illustrate', { text: story, context: background, ask, inline: true }, wait.signal);
        lastAutoProblem = '';
        if (ctx().getCurrentChatId() !== chatId) {
            toastr.warning(T.moved, 'Penna');
            return prompt;
        }
        const name = c.groupId ? 'Penna' : c.name2;
        const media = [];
        for (const [i, path] of images.entries()) {
            const ext = path.split('.').pop().toLowerCase();
            const url = await saveBase64AsFile(data[i], name, `penna_${humanizedDateTime()}_${i}`, ext);
            const video = VIDEO_EXTENSIONS.includes(ext);
            media.push({ url, type: video ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE, title: prompt, source: MEDIA_SOURCE.GENERATED, penna: true });
        }
        // 贴在原回复下面:那条还在(没删掉)才贴。不设 inline_image:设成 false 会把回复的文字藏起来。
        const at = from && settings().attach ? c.chat.indexOf(from) : -1;
        if (at >= 0) {
            from.extra ??= {};
            from.extra.media = [...(from.extra.media ?? []), ...media];
            from.extra.media_display ??= MEDIA_DISPLAY.GALLERY;
            from.extra.media_index = from.extra.media.length - 1;
            c.appendMediaToMessage(from, $(`#chat .mes[mesid="${at}"]`));
            await c.saveChat();
            return prompt;
        }
        // 和自带的生图扩展从魔杖出图一样:一条隐藏的消息,不进发给模型的上下文。
        const message = {
            name,
            is_user: false,
            is_system: true,
            send_date: getMessageTimeStamp(),
            mes: '',
            extra: { media, media_display: MEDIA_DISPLAY.GALLERY, media_index: 0, inline_image: false },
        };
        c.chat.push(message);
        const id = c.chat.length - 1;
        await c.eventSource.emit(c.eventTypes.MESSAGE_RECEIVED, id, 'extension');
        c.addOneMessage(message);
        await c.eventSource.emit(c.eventTypes.CHARACTER_MESSAGE_RENDERED, id, 'extension');
        await c.saveChat();
        return prompt;
    } catch (e) {
        if (e.message === T.stopped) {
            toastr.info(T.stopped, 'Penna');
        } else if (!quiet) {
            toastr.error(e.message, 'Penna');
        } else if (e.message !== lastAutoProblem) {
            // 自动出图:没人在等这一张,不弹红色报错;同一个原因只说一次。
            lastAutoProblem = e.message;
            toastr.warning(T.autoFailed + e.message, 'Penna');
        }
        return '';
    } finally {
        busy = false;
        toastr.clear(toast);
    }
}

function addSettings() {
    const s = settings();
    const html = `
<div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
        <b>Penna</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
        <label for="penna_url">${T.url}</label>
        <input id="penna_url" class="text_pole" type="text">
        <label for="penna_token">${T.token}</label>
        <input id="penna_token" class="text_pole" type="password" autocomplete="off">
        <div class="flex-container alignItemsCenter">
            <div id="penna_connect" class="menu_button" style="width: auto; white-space: nowrap;">${T.connect}</div>
            <small id="penna_status"></small>
        </div>
        <small>${T.hint}</small>
        <hr>
        <label class="checkbox_label" for="penna_auto"><input id="penna_auto" type="checkbox"><span>${T.auto}</span></label>
        <label for="penna_every">${T.every}</label>
        <input id="penna_every" class="text_pole" type="number" min="1" max="50" step="1">
        <label class="checkbox_label" for="penna_greeting"><input id="penna_greeting" type="checkbox"><span>${T.greeting}</span></label>
        <label class="checkbox_label" for="penna_attach"><input id="penna_attach" type="checkbox"><span>${T.attach}</span></label>
        <label class="checkbox_label" for="penna_persona"><input id="penna_persona" type="checkbox"><span>${T.persona}</span></label>
    </div>
</div>`;
    $('#extensions_settings2').append(html);
    $('#penna_url').val(s.url).on('input', function () {
        settings().url = String($(this).val()).trim();
        ctx().saveSettingsDebounced();
        status(T.saved);
    });
    $('#penna_token').val(s.token).on('input', function () {
        settings().token = String($(this).val()).trim();
        ctx().saveSettingsDebounced();
        status(T.saved);
    });
    $('#penna_connect').on('click', () => pair().catch(() => {}));
    for (const key of ['auto', 'greeting', 'attach', 'persona']) {
        $(`#penna_${key}`).prop('checked', !!s[key]).on('input', function () {
            settings()[key] = $(this).prop('checked');
            ctx().saveSettingsDebounced();
        });
    }
    $('#penna_every').val(s.every).on('input', function () {
        settings().every = Math.max(1, Math.round(Number($(this).val())) || 1);
        ctx().saveSettingsDebounced();
    });
}

function addMenuButton() {
    const button = $(`
<div id="penna_gen" class="list-group-item flex-container flexGap5">
    <div class="fa-solid fa-feather-pointed extensionsMenuExtensionButton"></div>
    <span>${T.menu}</span>
</div>`);
    button.on('click', () => illustrate(''));
    $('#extensionsMenu').append(button);
}

/** 每条消息「…」里的羽毛笔:画这一条。加进消息模板,已经画出来的消息也补上。 */
function addMessageButton() {
    const button = `<div title="${T.menu}" class="mes_button penna_message_gen fa-solid fa-feather-pointed"></div>`;
    $('#message_template .extraMesButtons').prepend(button);
    $('#chat .mes .extraMesButtons').not(':has(.penna_message_gen)').prepend(button);
    $(document).on('click', '.penna_message_gen', function () {
        const id = Number($(this).closest('.mes').attr('mesid'));
        if (String(ctx().chat[id]?.mes ?? '').trim()) illustrate('', id);
        else toastr.warning(T.noText, 'Penna');
    });
}

/** Penna 贴上去的图:新贴的带 penna 标记,以前贴的认文件名 penna_…。 */
const isPennaMedia = (m) => m?.penna === true || /\/penna_[^/]*$/.test(String(m?.url ?? ''));

/** 生成拦截器(manifest 的 generate_interceptor):发给模型之前,把 Penna 贴到回复上的图从要发的那份
 *  对话里拿掉,聊天里照样显示。有的接口不收助手消息里带图(报 Image in assistant message is not supported)。
 *  只换数组里的那一项,不改消息本身:数组是这次请求用的副本,消息对象是真聊天里的。 */
globalThis.pennaStripImages = (chat) => {
    for (let i = 0; i < chat.length; i++) {
        const media = chat[i]?.extra?.media;
        if (!Array.isArray(media) || !media.some(isPennaMedia)) continue;
        const rest = media.filter((m) => !isPennaMedia(m));
        const index = Math.min(chat[i].extra.media_index ?? 0, Math.max(rest.length - 1, 0));
        chat[i] = { ...chat[i], extra: { ...chat[i].extra, media: rest, media_index: index } };
    }
};

let replies = 0;

/** 自动出图:角色的新回复(普通、换一条、重新生成;接着写的不算)每 N 条出一张,开场白看另一个开关。
 *  ponytail: 正在出上一张时来的回复直接跳过,不排队;要排队时改成记下最新那条,出完再画。 */
function addAutoMode() {
    const c = ctx();
    c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => { replies = 0; });
    c.eventSource.on(c.eventTypes.CHARACTER_MESSAGE_RENDERED, (id, type) => {
        const s = settings();
        const m = ctx().chat[id];
        if (!m || m.is_user || m.is_system) return;
        if (type === 'first_message') {
            if (s.greeting) illustrate('', id, true);
            return;
        }
        if (!s.auto || !['normal', 'swipe', 'regenerate', undefined].includes(type)) return;
        replies += 1;
        if (replies % Math.max(1, s.every) === 0) illustrate('', id, true);
    });
}

jQuery(() => {
    addSettings();
    addAutoMode();
    addMenuButton();
    addMessageButton();
    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'penna',
        returns: 'the prompt Penna wrote',
        callback: (_args, text) => illustrate(text),
        helpString: T.help,
    }));
});
