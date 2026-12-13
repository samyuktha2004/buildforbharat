// Makes the sample call's voice: Sarvam Bulbul speaks each line, Gnani transcribes it back.
// Writes public/sample/<lang>-<n>.mp3 and src/lib/sampleHeard.ts. Needs ffmpeg and both keys in .env.
// Run: node --env-file=.env scripts/sample-voice.mjs
// It then writes src/lib/sampleMethod.ts; --method remakes only that file, from the current sampleHeard.ts.
// --prompts instead makes the app's own fixed lines with Gnani's voice: public/prompt/*.mp3 and src/lib/promptClips.ts.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ASK_END, COOKS, handle, INGREDIENTS, newSession, PROMPTS, vocab } from '../src/lib/parse.ts'
import { CLIPS as MADE } from '../src/lib/promptClips.ts'
import { READINGS, tidy } from '../src/lib/method.ts'
import { SAMPLES } from '../src/lib/samples.ts'

const { SARVAM_API_KEY, GNANI_API_KEY } = process.env
const prompts = process.argv.includes('--prompts')
if (!GNANI_API_KEY || (!prompts && !SARVAM_API_KEY)) throw new Error('Add SARVAM_API_KEY and GNANI_API_KEY to .env')
const LOCALE = { ta: 'ta-IN', hi: 'hi-IN' }
// Appa is a man, Dadi a woman. Slower than default, as an elder talks.
const VOICE = { ta: 'anand', hi: 'roopa' }
const tmp = mkdtempSync(join(tmpdir(), 'sample-voice-'))

async function speak(text, lang) {
  const res = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': SARVAM_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language_code: LOCALE[lang], model: 'bulbul:v3', speaker: VOICE[lang], pace: 0.85, speech_sample_rate: 22050, output_audio_codec: 'mp3' }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`Sarvam ${res.status}: ${body.error?.message ?? ''}`)
  return Buffer.concat(body.audios.map(a => Buffer.from(a, 'base64')))
}

// Same request as gnani() in src/lib/engines.ts: 16 kHz WAV, codemix, the ingredient names as keyterms.
async function hear(mp3Path, lang) {
  const wav = join(tmp, 'turn.wav')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3Path, '-ar', '16000', '-ac', '1', wav])
  const form = new FormData()
  form.append('audio_file', new File([readFileSync(wav)], 'turn.wav', { type: 'audio/wav' }))
  form.append('model', 'prisma-v3.0')
  form.append('format', 'codemix')
  form.append('language_code', LOCALE[lang])
  form.append('keyterms', JSON.stringify(vocab(lang)))
  const res = await fetch('https://api.vachana.ai/stt/v3', { method: 'POST', headers: { 'X-API-Key-ID': GNANI_API_KEY }, body: form })
  if (!res.ok) throw new Error(`Gnani ${res.status}`)
  return (await res.json()).transcript ?? ''
}

// A different voice from the sample elder's, so the demo does not sound like one person talking to itself.
const APP_VOICE = { ta: 'Asmita', hi: 'Deepak' }
// Gnani clips open with about 0.2 s of silence, and names end with 0.2 s more: 0.4 s of dead air mid-question.
// Keeps 0.03 s in front; a stitched part keeps 0.1 s at the end, a comma's pause.
function trim(file, part) {
  const head = 'silenceremove=start_periods=1:start_silence=0.03:start_threshold=-40dB'
  const tail = 'areverse,silenceremove=start_periods=1:start_silence=0.1:start_threshold=-40dB,areverse'
  const out = join(tmp, 'trim.mp3')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-af', part ? `${head},${tail}` : head, '-c:a', 'libmp3lame', '-b:a', '64k', out])
  writeFileSync(file, readFileSync(out))
}

async function gnaniSpeak(text, lang) {
  const res = await fetch('https://api.vachana.ai/api/v1/tts/inference', {
    method: 'POST',
    headers: { 'X-API-Key-ID': GNANI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice: APP_VOICE[lang], model: 'timbre-v2.5', language: LOCALE[lang], speed: 0.9, audio_config: { sample_rate: 22050, encoding: 'linear_pcm', num_channels: 1, sample_width: 2, container: 'mp3', bitrate: '64k' } }),
  })
  if (!res.ok) throw new Error(`Gnani TTS ${res.status}: ${await res.text()}`)
  return Buffer.from(await res.arrayBuffer())
}

// The demo card's three readings, made once, so a judge with no key can read the steps in English.
// Runs the same parser the demo runs on what Gnani heard; tidy() and checkMethod() refuse a bad answer.
async function makeMethod(heard) {
  const method = {}
  for (const lang of ['ta', 'hi']) {
    let s = newSession(lang)
    for (const l of heard[lang]) s = handle(s, l).session
    // Gnani heard வர மிளகாய் (dry chilli) as வாரம் (week). The asker would fix it with Edit; the spoken steps keep it.
    s = { ...s, steps: s.steps.map(t => t.replace('வாரம் மிளகாய்', 'வர மிளகாய்')) }
    method[lang] = {}
    for (const r of READINGS) {
      const steps = await tidy(s, r, SARVAM_API_KEY, 60_000)
      if (!steps) throw new Error(`Sarvam could not tidy the ${lang} sample in ${r}: run again`)
      method[lang][r] = steps
      console.log(`${lang} ${r}:\n${steps.map(x => `  ${x.t}  [${x.from}]`).join('\n')}`)
    }
  }
  writeFileSync('src/lib/sampleMethod.ts', `// Made by scripts/sample-voice.mjs: the sample cards' tidied steps. Do not edit by hand.\nimport type { Reading, Step } from './method.ts'\nexport const METHOD: Record<'ta' | 'hi', Record<Reading, Step[]>> = ${JSON.stringify(method, null, 2)}\n`)
}

if (process.argv.includes('--method')) {
  const { HEARD } = await import('../src/lib/sampleHeard.ts')
  await makeMethod(HEARD)
  process.exit(0)
}

if (prompts) {
  const clips = {}
  mkdirSync('public/prompt', { recursive: true })
  for (const lang of ['ta', 'hi']) {
    const p = PROMPTS[lang]
    // [file name, text the app passes to say(), text Gnani reads]
    const lines = ['got', 'again', 'thanks', 'over', 'more', 'hear', 'finish', 'replay', 'micOff', 'allow', 'silent', 'offline'].map(k => [k, p[k], p[k]])
    for (const [name, native] of Object.entries(COOKS[lang])) lines.push([`hello-${name}`, p.hello(name), p.hello(native)])
    lines.push(['helloAny', p.helloAny, p.helloAny])
    // The demo's names never change, so its full greeting is recorded: the judges' first sound is never the phone voice.
    const d = SAMPLES[lang], native = { ta: ['அப்பா', 'அர்ஜுன்', 'மாங்கா பச்சடி'], hi: ['दादी', 'रोहन', 'आलू गोभी'] }[lang]
    lines.push(['sample-greet', p.greet(d.to, d.from, d.dish), p.greet(...native)])
    // The amount question is stitched from these: say() plays "<name>, <ending>" as two clips.
    const parts = [...Object.entries(ASK_END[lang]).map(([k, t]) => [`ask-${k}`, t, t]),
      ...INGREDIENTS.filter((e, i, all) => all.findIndex(x => x[lang] === e[lang]) === i).map(e => [`name-${e.key}`, e[lang], e[lang]])]
    for (const [key, text, read] of [...lines, ...parts]) {
      const file = `public/prompt/${lang}-${key}.mp3`
      clips[text] = `/prompt/${lang}-${key}.mp3`
      // A clip already made for the same words is kept; changed words (a renamed ingredient) are said again.
      if (existsSync(file) && MADE[text] === clips[text]) continue
      writeFileSync(file, await gnaniSpeak(read, lang))
      trim(file, parts.some(x => x[0] === key))
      // Hearing every short part back would spend speech-to-text credit on 150 words.
      console.log(`${file}  ${read}${parts.some(x => x[0] === key) ? '' : `\n  heard: ${await hear(file, lang)}`}`)
    }
  }
  writeFileSync('src/lib/promptClips.ts', `// Made by scripts/sample-voice.mjs --prompts: the app's fixed lines, recorded. Do not edit by hand.\nexport const CLIPS: Record<string, string> = ${JSON.stringify(clips, null, 2)}\n`)
  process.exit(0)
}

const heard = {}
for (const lang of ['ta', 'hi']) {
  heard[lang] = []
  for (const [n, text] of SAMPLES[lang].say.entries()) {
    const file = `public/sample/${lang}-${n + 1}.mp3`
    writeFileSync(file, await speak(text, lang))
    heard[lang].push(await hear(file, lang))
    console.log(`${file}  ${text}\n  heard: ${heard[lang][n]}`)
  }
}
writeFileSync('src/lib/sampleHeard.ts', `// Made by scripts/sample-voice.mjs: what Gnani heard from each sample clip. Do not edit by hand.\nexport const HEARD = ${JSON.stringify(heard, null, 2)} as const\n`)
await makeMethod(heard)
