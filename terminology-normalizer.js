```js
// terminology-matcher.js

// ----------------------------
// Canonicalization
// ----------------------------

function canonicalize(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// ----------------------------
// Terminology Registry
// ----------------------------

class TerminologyRegistry {
  constructor(aliasMap = {}) {
    this._map = {};
    Object.entries(aliasMap).forEach(([key, aliases]) => {
      this.register(key, aliases);
    });
  }

  register(key, aliases = []) {
    const canonicalKey = canonicalize(key);

    const normalizedAliases = new Set(
      [key, ...aliases].map(canonicalize)
    );

    this._map[canonicalKey] = normalizedAliases;
  }

  includes(values, key) {
    const canonicalKey = canonicalize(key);
    const aliases = this._map[canonicalKey];
    if (!aliases) return false;

    return values.some(v =>
      aliases.has(canonicalize(v))
    );
  }

  resolve(name) {
    const normalized = canonicalize(name);

    for (const [key, aliases] of Object.entries(this._map)) {
      if (aliases.has(normalized)) {
        return key;
      }
    }

    return null;
  }

  list() {
    return Object.keys(this._map);
  }
}

// ----------------------------
// Default Terminologies
// ----------------------------

const terminologyRegistry = new TerminologyRegistry({
  SNOMED_CT: [
    'SNOMED-CT',
    'SNOMED CT',
    'SNOMEDCT',
    'SNOMED',
    'SCT',
    'snomed-ct'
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

// ----------------------------
// Example 1: Direct includes check
// ----------------------------

const possible_values_tid_1 = {
  values: ['Snomed CT']
};

console.log(
  terminologyRegistry.includes(
    possible_values_tid_1.values,
    'SNOMED_CT'
  )
); // true

// ----------------------------
// Example 2: Different formatting
// ----------------------------

const possible_values_tid_2 = {
  values: ['snomedct']
};

console.log(
  terminologyRegistry.includes(
    possible_values_tid_2.values,
    'SNOMED_CT'
  )
); // true

// ----------------------------
// Example 3: Mixed list
// ----------------------------

const possible_values_tid_3 = {
  values: ['LOINC', 'ICD-10', 'OtherSystem']
};

console.log(
  terminologyRegistry.includes(
    possible_values_tid_3.values,
    'ICD10'
  )
); // true

console.log(
  terminologyRegistry.includes(
    possible_values_tid_3.values,
    'SNOMED_CT'
  )
); // false

// ----------------------------
// Example 4: Resolve to canonical key
// ----------------------------

console.log(
  terminologyRegistry.resolve('SNOMED-CT')
); // "snomedct"

console.log(
  terminologyRegistry.resolve('SCT')
); // "snomedct"

console.log(
  terminologyRegistry.resolve('ICD 10')
); // "icd10"

console.log(
  terminologyRegistry.resolve('Unknown')
); // null

// ----------------------------
// Example 5: Register new terminology
// ----------------------------

terminologyRegistry.register('ATC', [
  'WHO-ATC',
  'Anatomical Therapeutic Chemical'
]);

const possible_values_tid_4 = {
  values: ['WHO ATC']
};

console.log(
  terminologyRegistry.includes(
    possible_values_tid_4.values,
    'ATC'
  )
); // true

console.log(
  terminologyRegistry.list()
); // ['snomedct', 'loinc', 'icd10', 'atc']
```
