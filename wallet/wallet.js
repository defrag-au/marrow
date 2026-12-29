// The way to a visitor's wallet, which only a script can reach. It passes on what Blood asks for and what the wallet
// answers, and decides nothing: `wallet.blood` does. It asks a wallet for an address, and to sign a message; the wallet
// asks its owner about the second itself. Nothing here can send a transaction: `spend.js` is for a page that needs to.
//
// Wallets are found as EIP-6963 has it, by their own announcements, since several may be there at once and
// `window.ethereum` belongs to only one of them. It stands in only when none has announced itself, as in some wallet
// apps' own browsers.
const SLOW = 400

function went(why) {
  // 4001 is somebody saying no, and -32002 a question they have not answered yet.
  if (why?.code === 4001) return [1, '']
  if (why?.code === -32002) return [2, 'The wallet already has a request open. Finish it there, then try again.']
  return [2, String(why?.message ?? why ?? '').slice(0, 200)]
}

// `has` is given the wallets there are, two lines to each, whenever there is another. `tell` is told what came of
// something, as `Wallet.did` and `Wallet.sign` have it. `kept` is the name this browser remembers the wallet under,
// the same for every page that is to share it. `more` is anything else that may be asked for, such as `spend.js` has:
// each is given the wallet, `tell`, `went`, and the lines it was asked with. Gives back what to call with each thing
// that is asked for.
export function wallets(has, tell, { kept, more = {} }) {
  const found = new Map(), watched = new WeakSet()
  let current = null, again = false
  const keep = {
    get: () => { try { return localStorage.getItem(kept) } catch { return null } },
    set: name => { try { name ? localStorage.setItem(kept, name) : localStorage.removeItem(kept) } catch {} },
  }

  // Asks a wallet which address it has. `quietly` never puts a question to anybody.
  const open = async ({ info, provider }, quietly) => {
    try {
      const who = (await provider.request({ method: quietly ? 'eth_accounts' : 'eth_requestAccounts', params: [] }))?.[0]
      if (!who) return quietly || tell(2, 'The wallet shared no account.')
      current = provider
      keep.set(info.rdns)
      if (!watched.has(provider)) {
        watched.add(provider)
        provider.on?.('accountsChanged', all => { if (current === provider) tell(0, String(all?.[0] ?? '')) })
      }
      tell(0, String(who))
    } catch (why) { if (!quietly) tell(...went(why)) }
  }

  // Has the wallet sign some words, which are given to it in hex.
  const sign = async (who, words) => {
    try {
      if (!current) throw Error('The wallet is no longer connected.')
      const hex = [...new TextEncoder().encode(words)].map(b => b.toString(16).padStart(2, '0')).join('')
      tell(11, String(await current.request({ method: 'personal_sign', params: [`0x${hex}`, who] })))
    } catch (why) { const [kind, said] = went(why); tell(kind === 1 ? 12 : 13, said) }
  }

  // One may be slow to say it is there.
  const remembered = () => { const one = !current && keep.get() && [...found.values()].find(w => w.info.rdns === keep.get()); if (one) { again = false; open(one, true) } }
  const add = (info, provider) => {
    if (!info?.uuid || !provider?.request || found.has(info.uuid)) return
    found.set(info.uuid, { info, provider })
    has([...found].map(([id, { info }]) => `${id}\n${String(info.name ?? id).replace(/\s+/g, ' ').slice(0, 40)}`).join('\n'))
    if (again) remembered()
  }
  addEventListener('eip6963:announceProvider', ({ detail }) => add(detail?.info, detail?.provider))
  dispatchEvent(new Event('eip6963:requestProvider'))
  setTimeout(() => { if (!found.size) add({ uuid: 'window', rdns: 'window', name: 'Your wallet' }, globalThis.ethereum) }, SLOW)

  return ask => {
    const [what, id, ...rest] = ask.split('\n')
    if (what === 'again') { again = true; remembered() }
    if (what === 'connect') { again = false; found.has(id) ? open(found.get(id), false) : tell(2, 'That wallet is no longer there. Reload to try again.') }
    if (what === 'forget') { again = false; current = null; keep.set(null) }
    if (what === 'sign') sign(id, rest.join('\n'))
    if (Object.hasOwn(more, what)) more[what](current, tell, went, id, ...rest)
  }
}
