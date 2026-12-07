---
title: What is VBF?
---

# What is VBF?

VBF, the Verifiable Build Format, is one way to describe what is built, such as an app, so that it is proven before it
runs.

A VBF file is made of large pieces that are already tested: a screen, a menu, a cart, a kitchen. A person or an agent
puts them together, a checker proves the file with the rules of each area, and a runtime runs it as it is, with no code
generated in between.

## Why it matters

Agents can now build apps, but code written freely breaks in the details: an order that leaves out what the customer
chose, a total that forgets an extra. Tested pieces and a checker that knows the rules of the area do not.

- **For people**: they describe what they want, and see it working, without reading code.
- **For agents**: they build from pieces with clear fields, and every mistake comes back with a code, a place and a
  sentence to fix it.
- **For areas of work**: what experts know becomes rules and examples in a pack, and every file of that area is checked
  against it.

## VBF and VPF

[VPF](https://verifiableplanformat.org) is the plan: the steps, who does them and what proves each is done. VBF is what
a step builds. A plan's step that builds an app is proven by checking its VBF file with the
[verifier](https://verifiableformats.org/verifier/).

## Next

- [Your first app](/vbf/guides/first-app)
- [Write a pack](/vbf/guides/write-a-pack)
- [The specification](/vbf/specification/v0/)
