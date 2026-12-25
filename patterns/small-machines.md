# Small machines, fully checked

For anything in a simulation that remembers what it is doing: a door, a boiler, a creature's mood, a
power grid. Write it as an enum and one function, then have a test visit every state it can reach.

The worked example is [`power`](../power): the machine is `Mind` in
[`mind.blood`](../power/mind.blood), and its laws are in
[`mind_tests.blood`](../power/mind_tests.blood). Read those for the code. This page is for the
choices.

## The shape

- **An enum, where each state carries only what it needs.** `Mind.Shedding` says how many loads are
  in; `Mind.Steady` has no such number, so a steady grid with a load cut cannot be written.
- **One function from a state and what it sees to the next state.** `Mind.told` changes nothing and
  asks for nothing. What it sees is worked out first and handed over as plain facts.
- **What happened is read off the two states.** `power.events` compares before and after, so what is
  announced cannot disagree with what was done.
- **Time is counted in whole steps**, as `u32`. A running `f32` gives the test far more states to
  visit.
- **A rule that holds in several states goes above the `match`.** That is most of what a
  hierarchical state machine is for. `Mind.told` cuts a starved load before it asks which state it
  is in.
- **A choice between actions is a list of `if`s, first match wins.** That is what a behaviour tree
  comes to when it runs once and finishes.

## The checks

1. **Visit every state.** Give `verify` a `Model` with a spread of inputs, and call `assert_proved`.
   Count the states as well: a wrong count means one you did not expect, or one never reached.
2. **State laws, not examples.** Some hold in a state ("restoring means some loads are out") and go
   in `Model.check`. Others hold between two states ("loads come back one at a time"): loop over
   every state and input to test those.
3. **Show it gets somewhere.** From every state, a good run of inputs should end where you want it.
4. **Break it on purpose, once.** Change a figure in a copy and see a law fail. A law that never
   fails is not checking anything.
5. **Then play the whole thing from seeds.** The parts around the machine have too many states to
   visit, so run them for a long time and compare or check the results.

## What this does not tell you

The proof covers the inputs you listed, not every number there is. It says the machine keeps the
laws you wrote, not that they are the right laws, or that a wait of 30 seconds feels right.

## When not to

- **It has no memory.** A plain function of its inputs needs no states.
- **There are too many states to visit**, as with positions or a whole town. Check the small
  machines inside it this way, and the whole from seeds.
- **Actions run for many steps and interrupt each other, or people write the behaviour outside the
  code.** A behaviour tree kept as data may earn its place there. We have not needed one yet.
