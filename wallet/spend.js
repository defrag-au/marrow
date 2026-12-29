// Sending one purchase from a visitor's wallet, for a page that sells something. Hand `spend` to `wallets` as its
// `more`; a page that does not has no way to send anything. What to buy, and whether to, is the page's own to decide,
// and the wallet asks its owner about it as well.
//
// What came of it is told as 3 and a plan, or 4 and why there is none; then 5 and the transaction it was sent as, and 6
// once it has gone through, 9 if it failed, or 10 if nobody knows yet. 7 is somebody saying no, and 8 anything else that
// went wrong, with why.
const wait = ms => new Promise(done => setTimeout(done, ms))
const on = async (wallet, chain) => BigInt(await wallet.request({ method: 'eth_chainId', params: [] })) === BigInt(chain)

export const spend = {
  // Has the wallet on the right chain, and then asks for the purchase, as what it gives is only good for a short while.
  async plan(wallet, tell, went, chain, url, body) {
    const { chain: chainId, name, rpc, coin } = JSON.parse(chain)
    try {
      if (!wallet) throw Error('The wallet is no longer connected.')
      if (!await on(wallet, chainId)) {
        await wallet.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] }).catch(why => {
          // 4902 is a chain the wallet does not know, which some say inside another error.
          if ((why?.data?.originalError?.code ?? why?.code) !== 4902) throw why
          return wallet.request({ method: 'wallet_addEthereumChain', params: [{ chainId, chainName: name, rpcUrls: [rpc], nativeCurrency: { name: coin, symbol: coin, decimals: 18 } }] })
        })
        if (!await on(wallet, chainId)) throw Error(`The wallet is not on ${name}.`)
      }
    } catch (why) { return dealt(why, tell, went) }
    try {
      const answer = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(25000) })
      tell(answer.ok ? 3 : 4, await answer.text())
    } catch (why) { console.warn(why); tell(4, '') }
  },

  // Has the wallet send it, and says whether it went through once that is known.
  async send(wallet, tell, went, words) {
    const { chain, from, to, value, data } = JSON.parse(words)
    let hash
    try {
      if (!wallet) throw Error('The wallet is no longer connected.')
      if (!await on(wallet, chain)) throw Error('The wallet has gone to another chain. Nothing was bought.')
      hash = await wallet.request({ method: 'eth_sendTransaction', params: [{ from, to, value: `0x${BigInt(value).toString(16)}`, data }] })
    } catch (why) { return dealt(why, tell, went) }
    tell(5, String(hash))
    for (let i = 0; i < 40; i++) {
      await wait(3000)
      const receipt = await wallet.request({ method: 'eth_getTransactionReceipt', params: [hash] }).catch(() => null)
      if (receipt?.status !== undefined && receipt.status !== null) return tell(Number(receipt.status) === 1 ? 6 : 9, '')
    }
    tell(10, '')
  },
}

const dealt = (why, tell, went) => { const [kind, words] = went(why); tell(kind === 1 ? 7 : 8, words) }
