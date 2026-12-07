# Conformance

::: warning Draft
This version may still change before it is published.
:::

Every pack holds its own examples, in `examples/cases.json`: files that must pass, and files that must fail with
exactly the problems the case lists.

A checker conforms to this version when, for every case of the official packs (`core`, `app` and `food`), it accepts
the files that must pass and refuses the others with exactly the problems listed. The verifier's `verify test-pack`
runs them.

A runtime conforms when it runs only files its checker accepts, and keeps the rules of [actions](./actions),
[expressions](./expressions), [edits](./edits) and [rendering](./rendering).
