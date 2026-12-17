# fastest-bulk-iban-checksum-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/iryckcorp2-commits/fastest-bulk-iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/iryckcorp2-commits/fastest-bulk-iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates bulk IBAN candidates in pure Node: one pass over the input
bytes, spaces stripped and a-z upper-cased as they arrive, the ISO 13616
mod-97 remainder carried in a plain number and reduced only when it
grows large, so no line is ever built as a string and no BigInt is
allocated. Each input line, empty ones included, gets one answer line,
`<CC> VALID` or `<CC> INVALID` (`XX` when the first two characters are
not both ASCII letters). A line is valid iff it is 15 to 34 characters,
matches `/^[A-Z]{2}\d{2}[A-Z0-9]+$/`, and the rearranged number is
1 mod 97.

## Run it

```sh
node main.ts
```

Reads the single `/input/<id>.in` file (or `$MAKEFUN_INPUT_DIR`) and
writes `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`). With no input
directory mounted it reads stdin and writes stdout, so the brief's
sample works locally:

```sh
printf 'GB82 WEST 1234 5698 7654 32\nDE89 3704 0044 0532 0130 01\n12345\n' | node main.ts
# GB VALID
# DE INVALID
# XX INVALID
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
