/**
 * Install-guide step content for cozora.org/install.
 *
 * TWO forks:
 *   1. Delivery — how the Cozora skill ships: a downloadable .zip ('file')
 *      or a prompt you paste into Cowork ('prompt'). Most are 'prompt'.
 *   2. Surface — where they use Claude: 'web' (claude.ai) or 'desktop' app.
 *      On desktop the build chat is called "Cowork"; on web it's a Claude chat.
 *
 * Every menu path / button label below is VERIFIED against:
 *   - Anthropic Help Center (support.claude.com, Nov 2026): "Customize → Skills",
 *     "Code execution and file creation", "+ Create skill", "Upload a skill",
 *     .zip < 50 MB.
 *   - Joel's own screenshots + "Leading with Claude" drafts for the Cowork flow:
 *     paste prompt → Claude builds & packages the skill → "Save skill" button.
 *     (~/Documents/Claude/leading-with-claude/screenshots/ss-red-pen-*.png)
 *     canon.md (2026-09-10) records the button as "Save", so the copy names both.
 *   - There is NO "/" skill picker in claude.ai chat (Anthropic documents "/" only for
 *     the Microsoft 365 add-ins). Tell people to ask for the skill by name.
 *
 * No em dashes anywhere in this file's user-facing copy (global brand rule).
 *
 * Do NOT change labels without re-checking those sources — this ships to
 * non-technical members who follow it literally.
 */

export type Surface = 'web' | 'desktop';
export type Delivery = 'file' | 'prompt';
type Chrome = 'browser' | 'app';

export type Scene =
  | { kind: 'download'; postTitle: string; button: string }
  | { kind: 'copyPrompt'; postTitle: string; button: string }
  | { kind: 'menu'; chrome: Chrome; trigger: string; items: string[]; highlight: string }
  | { kind: 'panel'; chrome: Chrome; nav: string[]; highlight: string; heading: string; hint?: string }
  | { kind: 'upload'; chrome: Chrome; button: string; fileName: string }
  | { kind: 'toggle'; chrome: Chrome; label: string; sublabel?: string }
  | { kind: 'paste'; chrome: Chrome; surfaceName: string; prompt: string }
  | { kind: 'answer'; chrome: Chrome; question: string; answer: string }
  | { kind: 'saveSkill'; chrome: Chrome; skillName: string; button: string }
  | { kind: 'chat'; chrome: Chrome; prompt: string; pill: string };

export interface Step {
  id: string;
  title: string;
  body: string;
  tip?: string;
  check: string;
  /** "Didn't work?" fallback line, shown under the step. */
  help?: string;
  /** A button to the named skill's post (journey entry only). */
  link?: { label: string; url: string };
  scene: Scene;
  /** Optional real screenshot in /public/install-shots. Shown only if it loads. */
  screenshot?: string;
}

export const SURFACE_META: Record<
  Surface,
  { name: string; blurb: string; icon: 'browser' | 'app' }
> = {
  web: { name: 'Claude on the web', blurb: 'You use Claude in a browser at claude.ai', icon: 'browser' },
  desktop: { name: 'Claude desktop app', blurb: 'You installed the Claude app on your Mac or PC', icon: 'app' },
};

/** The one skill the guide is installing, when it's opened from a journey step. */
export interface NamedSkill {
  title: string; // display title, e.g. "The Anti-Sycophancy"
  url: string; // its Substack post
}

const EXAMPLE = 'Red Pen Review';

export const DELIVERY_META: Record<
  Delivery,
  { name: string; blurb: string; icon: 'file' | 'prompt' }
> = {
  file: {
    name: 'A downloadable file',
    blurb: 'The Cozora post has a file (.zip) to download',
    icon: 'file',
  },
  prompt: {
    name: 'A prompt to paste',
    blurb: 'The Cozora post gives you a block of text to copy',
    icon: 'prompt',
  },
};

/* ------------------------------------------------------------------ */
/*  FILE track — download a .zip and upload it                         */
/* ------------------------------------------------------------------ */
function fileSteps(surface: Surface, skill?: NamedSkill): Step[] {
  const name = skill?.title ?? EXAMPLE;
  const short = name.replace(/^the\s+/i, ''); // "Use my Anti-Sycophancy skill", not "my The ..."
  const chrome: Chrome = surface === 'web' ? 'browser' : 'app';
  const settingsWhere =
    surface === 'web'
      ? 'Click the gear (Settings) at the bottom-left of the sidebar, then open Capabilities.'
      : 'Open Settings from the sidebar, then go to Capabilities.';

  return [
    {
      id: 'get-file',
      title: 'Download your skill file',
      body: skill
        ? `Open the ${short} post on the Cozora Substack and download the skill file. It arrives as a .zip. Keep it somewhere easy to find, like your Desktop or Downloads.`
        : 'Open the skill’s post on the Cozora Substack and download the skill file. It arrives as a .zip. Keep it somewhere easy to find, like your Desktop or Downloads.',
      tip: 'Don’t unzip it. Upload the .zip exactly as it downloaded.',
      check: 'Got the file, next',
      help: 'Post is locked? Premium skills open in full for Cozora members only.',
      link: skill ? { label: `Open the ${short} post`, url: skill.url } : undefined,
      scene: { kind: 'download', postTitle: name, button: 'Download skill (.zip)' },
      screenshot: '/install-shots/file-1-download.png',
    },
    {
      id: 'enable-code-file',
      title: 'Turn on Code execution',
      body: `Skills need one setting switched on first. ${settingsWhere} Turn on “Code execution and file creation.”`,
      tip: 'This is a one-time switch. It lets Claude run skills. Leave it on.',
      check: 'It’s switched on, next',
      help: 'Can’t find Capabilities? It’s inside Settings. On a work account, your admin may need to switch it on for you.',
      scene: { kind: 'toggle', chrome, label: 'Code execution and file creation', sublabel: 'Required for skills to run' },
      screenshot: '/install-shots/capabilities.png',
    },
    {
      id: 'open-skills',
      title: 'Open Customize → Skills',
      body: 'In the left sidebar, click Customize, then open the Skills tab. This is where all of your skills live.',
      check: 'I’m on the Skills tab, next',
      help: 'No Customize in the sidebar? Open Settings and look for Skills there.',
      scene: {
        kind: 'panel',
        chrome,
        nav: ['Skills', 'Connectors', 'Plugins'],
        highlight: 'Skills',
        heading: 'Customize',
        hint: 'Skills you add show up here with an on/off switch.',
      },
      screenshot: '/install-shots/file-3-skills.png',
    },
    {
      id: 'upload-skill',
      title: 'Upload the skill file',
      body: 'Click the + button, choose Create skill, then Upload a skill. Pick the .zip you just downloaded. It uploads and appears in your list, switched on automatically.',
      tip: 'If it won’t upload: the file must be a .zip under 50 MB. The one from Cozora already is, so upload it as-is.',
      check: 'My skill is in the list, next',
      help: 'Upload failed? Check you picked the .zip itself, not a folder you unzipped.',
      scene: { kind: 'upload', chrome, button: 'Upload a skill', fileName: 'skill.zip' },
      screenshot: '/install-shots/file-4-upload.png',
    },
    {
      id: 'use-skill-file',
      title: 'Test it',
      body: `Start a new chat and ask for it by name, for example “Use my ${short} skill on this,” then paste something real. If Claude uses it, you’re done.`,
      tip: 'You never reinstall it. It’s there every time you open Claude.',
      check: 'It worked, finish',
      help: 'Claude ignored it? Check the skill is switched on in Customize, Skills, then ask again using its name.',
      scene: { kind: 'chat', chrome, prompt: `Use my ${short} skill on this.`, pill: short },
      screenshot: '/install-shots/use-skill.png',
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  PROMPT track — paste a prompt, let Claude build it, Save skill     */
/* ------------------------------------------------------------------ */
function promptSteps(surface: Surface, skill?: NamedSkill): Step[] {
  const name = skill?.title ?? EXAMPLE;
  const short = name.replace(/^the\s+/i, ''); // "Use my Anti-Sycophancy skill", not "my The ..."
  const chrome: Chrome = surface === 'web' ? 'browser' : 'app';
  const surfaceName = surface === 'desktop' ? 'Cowork' : 'a new Claude chat';
  const openWhere =
    surface === 'desktop'
      ? 'Open the Claude desktop app and start a Cowork chat.'
      : 'Open claude.ai and start a new chat.';
  const settingsWhere =
    surface === 'web'
      ? 'Click the gear (Settings) at the bottom-left, then open Capabilities.'
      : 'Open Settings from the sidebar, then go to Capabilities.';

  return [
    {
      id: 'copy-prompt',
      title: 'Copy the skill prompt',
      body: skill
        ? `Open the ${short} post on the Cozora Substack (button below). Find the prompt block in the post and copy all of it, every line, top to bottom.`
        : 'Open the skill’s post on the Cozora Substack. Find the prompt block and copy all of it, every line, top to bottom.',
      tip: 'Select from the first line to the last, then copy. Keep the questions and instructions in; Claude needs every line.',
      check: 'Copied it, next',
      help: 'Post is locked? Premium skills open in full for Cozora members only.',
      link: skill ? { label: `Open the ${short} post`, url: skill.url } : undefined,
      scene: { kind: 'copyPrompt', postTitle: name, button: '' },
      screenshot: '/install-shots/prompt-1-copy.png',
    },
    {
      id: 'enable-code-prompt',
      title: 'Turn on Code execution',
      body: `One setting has to be on so Claude can build and save the skill. ${settingsWhere} Turn on “Code execution and file creation.”`,
      tip: 'One-time switch. Leave it on and every future skill builds the same way.',
      check: 'It’s switched on, next',
      help: 'Can’t find Capabilities? It’s inside Settings. On a work account, your admin may need to switch it on for you.',
      scene: { kind: 'toggle', chrome, label: 'Code execution and file creation', sublabel: 'Lets Claude build & package the skill' },
      screenshot: '/install-shots/capabilities.png',
    },
    {
      id: 'paste-prompt',
      title: `Paste it into ${surfaceName}`,
      body: `${openWhere} Paste the whole prompt into the message box and send it. Claude reads it and starts building your skill.`,
      tip: surface === 'desktop'
        ? 'Cowork is the desktop app’s build chat. A regular chat works too.'
        : 'A normal new chat. Nothing special to set up.',
      check: 'Sent it, next',
      help: 'Claude just answered the prompt instead of building? Reply: “Turn this into a skill.”',
      scene: { kind: 'paste', chrome, surfaceName, prompt: 'Turn this into a skill for me. …' },
      screenshot: '/install-shots/prompt-3-paste.png',
    },
    {
      id: 'answer-questions',
      title: 'Answer its questions',
      body: 'Most skills ask a few questions first, about your role, your voice, or how you like things done. Answer them in plain language. If it asks nothing, it just builds, so go to the next step.',
      tip: 'Be specific. Vague answers make a vague skill.',
      check: 'Answered, next',
      help: 'Not sure what to say? Answer the way you would for a new colleague. You can change it later.',
      scene: { kind: 'answer', chrome, question: 'What kind of work will you use this on?', answer: 'Plans and proposals for my team' },
      screenshot: '/install-shots/prompt-4-questions.png',
    },
    {
      id: 'save-skill',
      title: 'Click Save skill',
      body: 'When Claude finishes, it shows a card with the finished skill. Click Save skill (on some screens the button just says Save). Now it’s a skill in your account.',
      tip: 'Claude usually says how to use the skill just above the card. Worth a quick read.',
      check: 'Saved it, next',
      help: 'No card or button? Reply: “Save this as a skill.” Still nothing? Check the switch from step 2 is on.',
      scene: { kind: 'saveSkill', chrome, skillName: name.toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '-'), button: 'Save skill' },
      screenshot: '/install-shots/prompt-5-save.png',
    },
    {
      id: 'use-skill-prompt',
      title: 'Test it',
      body: `Start a new chat and ask for it by name, for example “Use my ${short} skill on this,” then paste something real. If Claude uses it, you’re done.`,
      tip: 'You never rebuild it. It’s saved, ready every time you open Claude.',
      check: 'It worked, finish',
      help: 'Claude ignored it? Open Customize, Skills, check it’s there and switched on, then ask again using its name.',
      scene: { kind: 'chat', chrome, prompt: `Use my ${short} skill on this.`, pill: short },
      screenshot: '/install-shots/use-skill.png',
    },
  ];
}

export function buildSteps(surface: Surface, delivery: Delivery, skill?: NamedSkill): Step[] {
  return delivery === 'file' ? fileSteps(surface, skill) : promptSteps(surface, skill);
}
