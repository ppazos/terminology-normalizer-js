# Terminology Matcher (openEHR-friendly)

A small JavaScript utility to safely match terminology names in systems like **openEHR**, where bindings use terminology **names** instead of canonical URIs.

It handles:

* Case differences (`SNOMED`, `snomed`)
* Formatting differences (`SNOMED-CT`, `SNOMED CT`, `SNOMEDCT`)
* Aliases (`SCT`, `ICD 10`, etc.)
* Extensible terminology registration

---

## Why This Exists

In openEHR, terminology bindings rely on:

```
terminology_id.value
```

This is a **string**, not a canonical URI (unlike FHIR).
Because of that, implementations often encounter inconsistent formatting or alias usage.

This utility provides:

* Deterministic normalization
* Alias resolution
* Stable internal canonical keys

---

## Installation

No dependencies required.

Copy the script into your project:

```
terminology-matcher.js
```

Then import it:

```js
import { TerminologyRegistry } from './terminology-matcher.js';
```

Or use it directly if included inline.

---

## Usage

### 1. Create a Registry

```js
const terminologyRegistry = new TerminologyRegistry({
  SNOMED_CT: [
    'SNOMED-CT',
    'SNOMED CT',
    'SNOMEDCT',
    'SNOMED',
    'SCT'
  ],
  LOINC: [
    'LOINC'
  ],
  ICD10: [
    'ICD-10',
    'ICD 10',
    'ICD10'
  ]
});
```

---

### 2. Check if a Terminology Is Present

```js
const possible_values_tid = {
  values: ['Snomed CT']
};

terminologyRegistry.includes(
  possible_values_tid.values,
  'SNOMED_CT'
);

// → true
```

---

### 3. Resolve an Arbitrary Name

```js
terminologyRegistry.resolve('SCT');
// → "snomedct"

terminologyRegistry.resolve('ICD 10');
// → "icd10"

terminologyRegistry.resolve('Unknown');
// → null
```

---

### 4. Register a New Terminology

```js
terminologyRegistry.register('ATC', [
  'WHO-ATC',
  'Anatomical Therapeutic Chemical'
]);
```

Now it can match:

```js
terminologyRegistry.includes(['WHO ATC'], 'ATC');
// → true
```

---

## Internal Behavior

All comparisons use canonicalization:

```js
function canonicalize(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}
```

This removes:

* Spaces
* Hyphens
* Underscores
* Special characters
* Case differences

So all of these normalize to:

```
snomedct
```

* `SNOMED-CT`
* `Snomed CT`
* `snomedct`
* `SNOMED_CT`

---

## Recommended Pattern for openEHR Systems

Because `terminology_id.value` is not strictly controlled:

1. Treat it as **untrusted input**
2. Resolve it to a canonical internal key
3. Use only canonical keys internally

Example:

```js
const canonical = terminologyRegistry.resolve(terminology_id.value);

if (canonical === 'snomedct') {
  // safe internal logic
}
```

---

## Advantages

* Robust against formatting differences
* Supports alias expansion
* Clean internal canonical representation
* No dependencies
* Works in browser or Node.js

---

## License

MIT (or adapt to your project needs)
