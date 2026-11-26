<div align="center">

# ExponentLab

**From exponent expressions to context-free grammars — step by step.**

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/dependencies-0-22c55e)
![Grammar](https://img.shields.io/badge/grammar-LL(1)%20analysis-6366f1)

A visual laboratory for formal languages, grammar construction and predictive parsing.

[Explore the source](index.html) · [Download ZIP](https://github.com/Berserk-hub150/ExponentLab/archive/refs/heads/main.zip)

</div>

## What it does

Enter an exponent expression and watch ExponentLab construct a context-free grammar, calculate FIRST and FOLLOW sets, build the predictive parsing table and simulate the parser.

```text
Input:  a^(n+2)b^n

S  → a a T1
T1 → a T1 b | ε
```

The generated grammar is LL(1). For example, `aaaabb` is accepted, whereas `aaaab` is rejected.

## Construction pipeline

```mermaid
flowchart LR
 A[Exponent expression] --> B[Decompose blocks]
 B --> C[Identify variable dependencies]
 C --> D[Construct recursive productions]
 D --> E[FIRST and FOLLOW]
 E --> F[Predictive table]
 F --> G[Conflict detection and parser]
```

## Features

- Explicit construction trace
- Constant exponents, independent variables and noncrossing paired variables
- Nested recursion
- FIRST and FOLLOW computed to a fixed point
- LL(1) predictive table and conflict detection
- Interactive parser stack and input trace
- No external dependencies or network requests

## Run locally

Download the repository and open `index.html` in a browser. No installation required.

For regression tests, use Node.js 18 or newer:

```sh
node test.js
```

## Supported examples

| Expression | Description |
| --- | --- |
| `a^(n+2)b^n` | Matched counts with an offset |
| `a^nb^m` | Independent counts |
| `a^nb^mc^md^n` | Nested dependencies |
| `a^2b^3` | Constant counts |
| `a^na^m` | Example of a generated grammar with an LL(1) conflict |

## Scope and research status

Variables range over nonnegative integers. Each variable may occur once or twice; paired occurrences must form noncrossing intervals. Exponents are constants or a variable plus a nonnegative constant. The implementation rejects unsupported expressions rather than approximating their languages.

For each paired interval the engine emits a recursive production with its two terminal symbols on opposite sides, and its recursively constructed interior as the base case. Independent variables use single-symbol recursion. Fixed offsets are expanded as terminals.

A conflict in the generated grammar does not establish that the language has no equivalent LL(1) grammar. This is an educational research prototype; a general correctness proof, complexity analysis and comparison with prior work remain future work.

## Publish the web app

In repository **Settings → Pages**, choose **Deploy from a branch**, select **main**, choose **/(root)**, and save.

## Contributing

Examples, counterexamples, grammar tests and improvements to the construction method are welcome.
