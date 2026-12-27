# Language reference

A file describes one finite, rising-shed swatch. Write one instruction per line. Indentation is optional. A double slash begins a comment through the end of the line. Keywords and names are case sensitive. Empty lines are ignored.

```ebnf
program     = loom, { yarn | limit | operation } ;
loom        = "loom", integer ;
yarn        = "yarn", name, rgb ;
limit       = "limit", integer ;
operation   = threading | pick | repeat ;
threading   = "thread", integer, name, shaft, { shaft } ;
pick        = "pick", name, shaft, { shaft } ;
repeat      = "repeat", integer, [ "shift", integer ],
              operation, { operation }, "end" ;
```

Tokens on a line are separated by whitespace. Integers have decimal digits with an optional leading minus. A shaft is a one-based integer up to the declared count. A name starts with a lowercase ASCII letter, followed by zero to nineteen lowercase letters, digits or underscores. RGB means a # followed by exactly six hex digits.

## From instructions to cloth

1. Declare 2–16 shafts once. Name up to twelve distinct yarns before use. One optional `limit` of 1–96 sets the longest permitted float. The default is 4.
2. Finish all threading before any pick. `thread 3 lake 2 1` appends the sequence 2, 1 three times for six vertical ends. Ends run from left to right.
3. A pick inserts one horizontal weft and lists each raised shaft once, leaving at least one shaft down. The first pick is shown at the top. At each crossing the warp is on top if and only if its shaft is raised. The source line of each instruction survives expansion, including through nested repeats.
4. Repetition counts run from 1 to 96. Inside iteration i, counting from zero, add i times the shift to **each shaft number** of both thread and pick instructions. Wrap modulo the number of shafts. Offsets from nested repeats add. The shift defaults to zero and can range from −16 to 16. On a four-shaft loom, lifting 4 and 1 with a shift of 1 lifts 1 and 2 on the second pass.
5. The inspector counts maximal vertical warp and horizontal weft runs on each face, warning only for spans strictly longer than the limit. Edges never wrap. Warnings allow export. Syntax errors and invalid operations stop export until corrected.

## Try a small draft

```
loom 2
yarn sea #284b4a
yarn sun #f3deba
thread 2 sea 1 2
repeat 4 shift 1
  pick sun 1
end
limit 1
```

The result has four ends and four picks. Lifts alternate between 1 and 2. At end 2, pick 1, the sun weft is visible. Change the shift to 0 and the four warp ends form four full-height floats, two on each face.

## Limits

One to 96 ends and one to 96 picks, up to four levels of repeats, 12,000 source characters and 256 lines. Expansion stops at the first bound exceeded. Programs are parsed as data. No scripts, network access, recursion or file inclusion are part of the language. This model omits sett, take-up, yarn behavior, tension, and edge treatment. Inspect a physical sample before planning a piece.
