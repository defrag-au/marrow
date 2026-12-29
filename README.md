# Marrow

Shared Blood packages: the parts more than one project draws on.
Named for where blood is made.

| Package | What it is |
| --- | --- |
| `solids` | Closed, painted solids to build a piece from (blocks, beams, bars, balls, hoops, sheets, turned and lofted shapes, bent bars), the checks that they have no holes and are right side out, and the mesh file they are written to |
| `meshes` | Loose triangles: the first one a ray meets, and where the parts of a thing go through each other that should not |
| `easel` | Draws a solid to a picture, with any face seen from behind in red, and holds the stories: a named solid, and whether it is meant to be sound |
| `stories` | The storybook: a window on a list of stories, or pictures of them without one |
| `solid-stories` | The storybook of every shape in `solids`: a program, not for other projects to fetch |
| `cards` | Trading cards to hold up to the light: a card's shape and curl, how it moves on springs and leans after a pointer, whether the pointer is on it, the lamps, and a Metal shader for four kinds of foil |
| `prints` | Printing those cards: a TrueType reader, paper that knows where its foil is, a figure cut off a flat ground, and a card's face and back laid out from a picture and some words |
| `power` | Sharing out power that may run short: loads in priority order, batteries, and a grid that cuts the least important load first and brings it back slowly |
| `widgets` | Things to press and read, laid over a scene your project draws: lettering from a TrueType font, panes of smoked glass, a meter of how fast it is all going, and a tray for finding and doing things |
| `arcade.core` | A vending machine for packs of cards, in `arcade/`: its sizes, parts and lamps, how a pack is pushed off its shelf and falls, what is pressed where, and what is wrong with one whose sizes do not work. Your project draws it |
| `packs-core` | A booster pack of those cards, in `packs/`: which of a ranked collection's tokens are dealt into one, foil that tears where a finger pulls it, how the cards come out, and what it all sounds like. Your project draws it and plays the sound |
| `wallet` | Whoever is visiting a web page, by the wallet in their browser: which wallets there are, the address one gives, words for it to sign, and the chip and tray offers that show it. Two small scripts beside it do the talking |

`easel`, `solids`, `meshes`, `cards`, `prints`, `power`, `widgets`, `arcade.core`, `packs-core` and `wallet` ask for nothing beyond Blood itself. `stories` draws its window with Blood's own
`ui`, and `package.lock` here takes Blood 0.0.23.

```sh
blood test
blood map 'solids.*' --docs
```

## The storybook

```sh
stories/build.sh                          # macOS; builds .tmp/stories
.tmp/stories                              # a window: drag turns, scroll nears, Up and Down change story
.tmp/stories list                         # each story, and what the checks say of it
.tmp/stories hoop .tmp/hoop.png           # one picture, no window
.tmp/stories all .tmp/pages               # every picture, into a folder that exists
```

A new shape in `solids` gets a story in `easel/story.blood`. The tests hold every story to what it
says of itself: sound, or broken on purpose.

For a book of your own pieces, write a package whose `main` calls
`stories.told("Title", your_stories, std.os.args())`, as `solid-stories` does, and build it from
your workspace with `stories/build.sh <your.main> <where to>`. Its `package.blood` needs what
`solid-stories/package.blood` has.

A story can have a `dial`, from 0 to 1, for something about it worth watching change: the window
then has a slider and a Play button under it. Call `stories.told_dialled` instead, with a function
that makes the named story again with its dial at so much; for a picture, the dial goes after the
file. A story's `tints` say what its paints look like, for any that ought to look like something.

## Parts that run into each other

`meshes.crossings` finds where the parts of something built up out of many go through one another. Make
a `meshes.Body` of each part's triangles, and give it the pairs that should be clear of each other,
leaving out any that are fastened together or let into one another. It says which two cross, where,
and how big the place is. Parts that only rest on each other do not cross.

It does not find a part that is wholly inside another, nor one that runs into itself. `Looking` says
how fine it looks; its defaults suit things about 1 across.

## Cards

`prints` makes the pictures, once for each card, and `cards` says where the card is and how it shines,
for every frame. Your project has the window, the textures and the Metal calls.

- **Print.** `prints.squared` makes a picture square, `prints.faced` gives a face and the figure that
  stands in front of it, and `prints.backed` the back. A picture whose ground is not one flat colour is
  printed whole, with less foil. Read the fonts yourself and hand them to `prints.Font.read`.
- **Move.** Keep a `cards.Mover` for each card, set its `to`, and `step` it. `Stance.leaning` tilts a card
  after the pointer and `Card.under` says whether the pointer is on it.
- **Draw.** Send Metal `Card.mesh` for each card, put `Room.numbers` first in the scene's buffer, and put
  `cards.METAL` in front of your own shaders, as it has the `#include` lines. Then call `card_shaded` in
  your fragment shader. What it needs of the textures is said above `METAL` in `cards/metal.blood`.
  `cards.WGSL` is the same shader for WebGPU, so that a web page can draw them too.

## Widgets

They have no window and no page of their own. Each draws itself into a `widgets.Slate`, a list of
numbers, and your project hands that to the graphics card with the shader in `widgets.WGSL`. What the
shader needs of your scene, so that the glass can blur it, is said above it.

- **Letters.** Hand `prints.Font.read` a font, and `widgets.Lettering.new` makes the sheet of letters.
- **Meter.** `count` a frame, with whatever you want its time divided into, and it is `drawn`.
- **Stick.** For a thumb to walk with. Set where its middle is, give it every finger's `touch` before
  anything else has it, and `push` is how far it is pushed, right and up.
- **Tray.** Whenever `stale`, look at `path` and `query` and hand it what there is to offer with
  `offered`. `take` and `touch` give back the id of what was taken. Where `field` says, put something
  that can be typed in, and tell the tray what is `typed`; a page has the browser's own text box, unseen.

## Wallet

`wallet.blood` keeps who is visiting and decides what to ask; `wallet.js` asks it and passes back the answer.

- **Script.** Give `wallets` what to call with the wallets there are (`Wallet.has`) and with each answer
  (`Wallet.did` for 0 to 2; 11 to 13 are about signing), and the name to remember the wallet under. Pages
  that share a name and a site share the visitor. Hand what it gives back whatever `Wallet.asked` says.
- **Show.** `Wallet.chip` is who is visiting. Take the tray to the step `wallet.STEP`, hand it `offers` and
  `hint`, and give what is taken to `took` first.
- **Sign.** `Wallet.sign` has the wallet sign some words, which is not a transaction and costs nothing.
- **Sell.** Nothing in `wallet.js` can send a transaction. A page that sells something also takes a copy of
  `spend.js` and passes `more: spend`.

## Patterns

Ways of working that a package cannot carry, each a page beside code here that is tested.

- [Small machines, fully checked](patterns/small-machines.md): the state machines in a simulation as an
  enum and one function, with every state visited. `power` is its worked example.

## Using a package

In the project's `package.blood`, with the full SHA of the commit you want. There are no version
tags:

```blood
Dep {
    name: "solids"
    caps: []
    source: .Git { url: "https://github.com/defrag-au/marrow", rev: "f3e7fa1de3a9d1fb97717f0d80257af1858b0932", path: "solids" }
}
```

Then `blood pkg lock`.

## Changing a package and its user together

Released Blood has no override for a Git dependency. A workspace in a folder above both checkouts
does the job:

```blood
// workspace.blood, beside `marrow/` and `your-project/`; not committed anywhere
Workspace { members: ["marrow/solids", "your-project/app"] }
```

While you work, take `source` out of the `Dep`, so it is found by name, and run `blood` from that
folder. Put `source` back, with the new SHA, before committing.

A Blood built with local links (a patch of ours, not in any release) needs none of that. In the
project, leave `package.blood` as it is and link the folder in; delete the link to go back:

```sh
mkdir -p .blood/local && ln -s /path/to/marrow/solids .blood/local/solids
```

## Licence

Either of [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), whichever you prefer.
