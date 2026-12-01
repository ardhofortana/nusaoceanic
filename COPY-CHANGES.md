# Copy changes from the approved brief

The site uses the brief's copy word for word, except for the changes below. Each was reviewed with the owner before the build. No fact, number or promise was added.

| # | Where | Brief | Site | Why |
|---|---|---|---|---|
| 1 | Hero subheadline, Home meta description | "…with HACCP-certified processors in Indonesia, …" | Same sentence with a `[confirm]` marker after the claim | The same claim carries `[confirm]` in "Ready for the US market" and the FAQ. The hero is the first thing a buyer reads, so it must not state as fact what the rest of the site still marks as unconfirmed. The marker disappears once `confirmed.partnersCertified` is `true`. |
| 2 | Why us, "Close to the source" | "You buy from the processor, not through a chain of traders." | "The goods come straight from the partner that processes and exports them, with Nusa Oceanic as your only intermediary." | The original contradicts the agent model stated elsewhere (you contract with the partner exporter, through an agent). |
| 3 | Why us, section title | "Three reasons to work with us" | "Why us" (the nav label from the brief) | Counting the items in the heading is a template pattern. Every section now uses its nav name as the title, so the headings stay consistent; the three reasons stay unchanged. |
| 4 | Why us, reasons; About, "What we care about" | Bold lead-in + sentence ("**Accurate specs.** What we quote…") | Reasons: real `h3` headings. Values: one short paragraph | Bold lead-ins that repeat the sentence are a common AI-writing pattern. The values paragraph keeps every original sentence. |
| 5 | About, second paragraph | "What we bring is local presence, direct access to established processors, and quick, honest answers to every question." | "We are on the ground in Indonesia and deal with established processors directly, so your questions get quick, straight answers." | Same three points without the forced list of three; "every question" was a promise with no limit. |
| 6 | How we work, headline | "From first email to delivered container, in five steps." | "Five steps to a delivered container." | "From X to Y" appeared five times across the site. Kept once, in the Quality headline ("Documented from catch to container"). |
| 7 | About, first paragraph | "…keep orders on track from quote to delivery." | "…keep orders on track until they are delivered." | Same as 6. |
| 8 | FAQ, "Are you the manufacturer?" | "…we manage the relationship for you from quote to delivery." | "…we manage the relationship for you until the goods are delivered." | Same as 6. |
| 10 | Products subtitle | "Frozen seafood from Indonesian waters, packed to your specification." | "Frozen and canned seafood from Indonesian waters, packed to your specification." | Canned tuna joined the product cards (owner confirmed a supplier, 1 Dec 2026), so "frozen" alone was no longer accurate. |
| 11 | Canned tuna | One line under "Also available through our partner network" | Its own product card with the same facts: species, forms, packing media, private label | Same copy, new place. The supplier is not named anywhere on the site (brief rule 3). |
| 12 | Canned tuna details | "solid, chunk or flakes in oil, water or brine; private label available [confirm]" | "Light meat tuna (skipjack or yellowfin [confirm]): solid, chunk, flakes or shredded, in vegetable oil. Cans from 80 g to 1,750 g. Private label available." | Checked against the tuna supplier's own product pages (1 Dec 2026): light meat tuna in vegetable oil, four pack styles, six can sizes, private label offered. Water and brine are not listed there, so they are left out until the owner confirms them. Species is still not stated by the supplier. |
| 9 | Products, crab meat and canned tuna | Internal owner notes in brackets | `[confirm: keep on site]` | Internal notes stay out of a public repo and site; the marker still blocks launch until the owner decides. |

## Added interface text

Short labels that are not marketing copy: section index labels ("01 Why us"), "Inquiry form", "Fields marked * are required", "(optional)", "Select a country", "Choose at least one product", "Inquiry sent", "Sending…", the form error messages, "Scroll the table sideways to see every column", "Back to top", "Skip to content", and the "AI placeholder" image labels.
