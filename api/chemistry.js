"use strict";

let chemistryContractPromise;
function getChemistryContract() {
  if (!chemistryContractPromise) chemistryContractPromise = import("../shared/chemistry-contract.mjs");
  return chemistryContractPromise;
}

const MAX_ATOMS = 1200;
const MAX_BONDS = 2400;
const PUBCHEM_BASE = "https://pubchem.ncbi.nlm.nih.gov/rest/pug";
const PUBCHEM_PROPERTIES = "IUPACName,MolecularFormula,MolecularFormulaNoCharge,Charge,ConnectivitySMILES,SMILES,InChI,InChIKey";

function cleanQuery(value) {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]/g, "").trim()
    : "";
}

const ELEMENT_SYMBOLS = new Set((
  "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn " +
  "Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce " +
  "Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn " +
  "Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og"
).split(/\s+/));

function normalizeElementSymbol(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^[A-Za-z]{1,2}$/.test(trimmed)) return null;
  const symbol = trimmed[0].toUpperCase() + trimmed.slice(1).toLowerCase();
  return ELEMENT_SYMBOLS.has(symbol) ? symbol : null;
}

async function fetchText(url, options = {}) {
  const response = await fetch(url, {
    method: options.method || "GET",
    headers: {
      Accept: "chemical/x-mdl-sdfile, application/json;q=0.9, */*;q=0.5",
      "User-Agent": "ADVIS-Molecular-Workbench/1.0",
      ...(options.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(options.headers || {})
    },
    ...(options.body ? { body: options.body } : {}),
    signal: AbortSignal.timeout(18000)
  });
  const body = await response.text();
  if (!response.ok) {
    const error = new Error("PubChem request failed (" + response.status + ").");
    error.status = response.status;
    throw error;
  }
  return body;
}

async function fetchJson(url, options = {}) {
  const raw = await fetchText(url, options);
  try { return JSON.parse(raw); }
  catch (_) { throw new Error("The chemical reference returned an unreadable response."); }
}

function parseSdf(sdf) {
  const records = String(sdf || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split(/\n\$\$\$\$\s*(?:\n|$)/);
  const lines = records[0].split("\n");
  if (lines.length < 5) throw new Error("The chemical reference returned an incomplete SDF record.");

  const countsLine = lines[3] || "";
  const sourceAtoms = [];
  const sourceBonds = [];
  let sourceFormat = "V2000";
  let expectedAtomCount = null;
  let expectedBondCount = null;
  let sourceChiralFlag = null;
  const sourceStereoGroups = [];

  if (countsLine.includes("V3000")) {
    sourceFormat = "V3000";
    const counts = lines.find(line => /^M\s+V30\s+COUNTS\s+/i.test(line));
    const countMatch = counts && /^M\s+V30\s+COUNTS\s+(\d+)\s+(\d+)/i.exec(counts);
    if (!countMatch) throw new Error("The V3000 structure is missing its atom and bond counts.");
    expectedAtomCount = Number(countMatch[1]);
    expectedBondCount = Number(countMatch[2]);
    if (!Number.isInteger(expectedAtomCount) || expectedAtomCount < 1 || expectedAtomCount > MAX_ATOMS ||
        !Number.isInteger(expectedBondCount) || expectedBondCount < 0 || expectedBondCount > MAX_BONDS) {
      throw new Error("The 3D structure exceeds supported atom or bond limits.");
    }

    let section = "";
    let inCollection = false;
    for (const line of lines) {
      if (/^M\s+V30\s+BEGIN\s+COLLECTION/i.test(line)) {
        inCollection = true;
        sourceStereoGroups.push(line.trim());
        continue;
      }
      if (/^M\s+V30\s+END\s+COLLECTION/i.test(line)) {
        sourceStereoGroups.push(line.trim());
        inCollection = false;
        continue;
      }
      if (inCollection) {
        if (/^M\s+V30\s+/.test(line)) sourceStereoGroups.push(line.trim());
        continue;
      }
      if (/^M\s+V30\s+BEGIN\s+ATOM/i.test(line)) { section = "atom"; continue; }
      if (/^M\s+V30\s+END\s+ATOM/i.test(line)) { section = ""; continue; }
      if (/^M\s+V30\s+BEGIN\s+BOND/i.test(line)) { section = "bond"; continue; }
      if (/^M\s+V30\s+END\s+BOND/i.test(line)) { section = ""; continue; }
      if (!/^M\s+V30\s+/.test(line) || section === "") continue;

      const parts = line.trim().split(/\s+/).slice(2);
      if (section === "atom") {
        if (parts.length < 5) throw new Error("The V3000 structure contains an incomplete atom record.");
        const sourceIndex = Number(parts[0]);
        const element = normalizeElementSymbol(parts[1]);
        const x = Number(parts[2]), y = Number(parts[3]), z = Number(parts[4]);
        if (!Number.isInteger(sourceIndex) || sourceIndex < 1 || !element ||
            ![x, y, z].every(Number.isFinite)) {
          throw new Error("The V3000 structure contains an invalid atom or coordinate.");
        }
        const attributes = parts.slice(5);
        const chargeAttribute = attributes.find(value => /^CHG=/i.test(value));
        const massAttribute = attributes.find(value => /^MASS=/i.test(value));
        const stereoAttribute = attributes.find(value => /^CFG=/i.test(value));
        const radicalAttribute = attributes.find(value => /^RAD=/i.test(value));
        const charge = chargeAttribute ? Number(chargeAttribute.split("=")[1]) : 0;
        const isotope = massAttribute ? Number(massAttribute.split("=")[1]) : undefined;
        const stereoCode = stereoAttribute ? Number(stereoAttribute.split("=")[1]) : undefined;
        if (!Number.isInteger(charge) || (isotope !== undefined && (!Number.isInteger(isotope) || isotope < 1))) {
          throw new Error("The V3000 structure contains invalid charge or isotope metadata.");
        }
        if (radicalAttribute) {
          throw new Error("The V3000 structure contains a radical atom attribute that ADVIS cannot yet represent safely.");
        }
        if (stereoCode !== undefined && ![1, 2, 3].includes(stereoCode)) {
          throw new Error("The V3000 structure contains an unsupported atom stereochemistry code.");
        }
        sourceAtoms.push({
          sourceIndex, element, x, y, z, charge,
          ...(isotope !== undefined ? { isotope } : {}),
          ...(stereoCode !== undefined ? {
            stereo: "V3000_CFG_" + stereoCode,
            metadata: { stereoEncoding: "V3000 atom CFG", stereoCode }
          } : {})
        });
      } else if (section === "bond") {
        if (parts.length < 4) throw new Error("The V3000 structure contains an incomplete bond record.");
        const sourceIndex = Number(parts[0]);
        const orderToken = String(parts[1]).toUpperCase();
        const order = orderToken === "AROMATIC" || orderToken === "AROM" ? 4 : Number(orderToken);
        const sourceA = Number(parts[2]), sourceB = Number(parts[3]);
        const stereoAttribute = parts.slice(4).find(value => /^CFG=/i.test(value));
        const stereoCode = stereoAttribute ? Number(stereoAttribute.split("=")[1]) : undefined;
        if (!Number.isInteger(sourceIndex) || sourceIndex < 1 || ![order, sourceA, sourceB].every(Number.isFinite)) {
          throw new Error("The V3000 structure contains an invalid bond record.");
        }
        if (stereoCode !== undefined && ![1, 2, 3].includes(stereoCode)) {
          throw new Error("The V3000 structure contains an unsupported bond stereochemistry code.");
        }
        sourceBonds.push({
          sourceIndex, sourceA, sourceB, order,
          ...(stereoCode !== undefined ? {
            stereo: "V3000_CFG_" + stereoCode,
            metadata: { stereoEncoding: "V3000 bond CFG", stereoCode }
          } : {})
        });
      }
    }
  } else {
    expectedAtomCount = Number.parseInt(countsLine.slice(0, 3).trim(), 10);
    expectedBondCount = Number.parseInt(countsLine.slice(3, 6).trim(), 10);
    sourceChiralFlag = Number.parseInt(countsLine.slice(12, 15).trim() || "0", 10);
    if (![0, 1].includes(sourceChiralFlag)) {
      throw new Error("The V2000 structure contains an unsupported chiral flag.");
    }
    if (!Number.isInteger(expectedAtomCount) || !Number.isInteger(expectedBondCount) ||
        expectedAtomCount < 1 || expectedAtomCount > MAX_ATOMS ||
        expectedBondCount < 0 || expectedBondCount > MAX_BONDS) {
      throw new Error("The V2000 structure has invalid or unsupported atom/bond counts.");
    }

    for (let index = 0; index < expectedAtomCount; index++) {
      const line = lines[4 + index] || "";
      const xText = line.slice(0, 10).trim();
      const yText = line.slice(10, 20).trim();
      const zText = line.slice(20, 30).trim();
      const x = Number(xText);
      const y = Number(yText);
      const z = Number(zText);
      const element = normalizeElementSymbol(line.slice(31, 34).trim());
      const massDifferenceText = line.slice(34, 36).trim();
      const chargeCodeText = line.slice(36, 39).trim();
      const parityText = line.slice(39, 42).trim();
      const massDifference = massDifferenceText ? Number(massDifferenceText) : 0;
      const chargeCode = chargeCodeText ? Number(chargeCodeText) : 0;
      const parity = parityText ? Number(parityText) : 0;
      const chargeMap = { 1: 3, 2: 2, 3: 1, 5: -1, 6: -2, 7: -3 };
      if (!xText || !yText || !zText || !element || ![x, y, z].every(Number.isFinite)) {
        throw new Error("The V2000 structure contains an invalid atom or coordinate.");
      }
      if (!Number.isInteger(massDifference) || massDifference < -3 || massDifference > 4) {
        throw new Error("The V2000 structure contains an invalid isotope mass-difference field.");
      }
      if (chargeCode === 4) {
        throw new Error("The V2000 structure contains a radical atom record that ADVIS cannot yet represent safely.");
      }
      if (!Number.isInteger(chargeCode) || (chargeCode !== 0 && !Object.prototype.hasOwnProperty.call(chargeMap, chargeCode))) {
        throw new Error("The V2000 structure contains an unsupported atom charge code.");
      }
      if (!Number.isInteger(parity) || ![0, 1, 2, 3].includes(parity)) {
        throw new Error("The V2000 structure contains an unsupported atom parity code.");
      }
      const atomStereo = parity === 0 ? null : "V2000_PARITY_" + parity;
      const atomMetadata = {
        ...(massDifference !== 0 ? { isotopeMassDifference: massDifference } : {}),
        ...(atomStereo ? {
          stereoEncoding: "V2000 atom parity",
          stereoCode: parity,
          stereoInterpretation: "source parity token; not an absolute R/S assignment"
        } : {})
      };
      sourceAtoms.push({
        sourceIndex: index + 1, element, x, y, z, charge: chargeMap[chargeCode] ?? 0,
        ...(atomStereo ? { stereo: atomStereo } : {}),
        ...(Object.keys(atomMetadata).length ? { metadata: atomMetadata } : {})
      });
    }

    for (let index = 0; index < expectedBondCount; index++) {
      const line = lines[4 + expectedAtomCount + index] || "";
      const sourceA = Number(line.slice(0, 3).trim());
      const sourceB = Number(line.slice(3, 6).trim());
      const order = Number(line.slice(6, 9).trim());
      const stereoCodeText = line.slice(9, 12).trim();
      const stereoCode = stereoCodeText ? Number(stereoCodeText) : 0;
      if (![sourceA, sourceB, order].every(Number.isFinite) || !Number.isInteger(stereoCode)) {
        throw new Error("The V2000 structure contains an invalid bond record.");
      }
      if (![1, 2, 3, 4].includes(order) || ![0, 1, 3, 4, 6].includes(stereoCode)) {
        throw new Error("The V2000 structure contains an unsupported bond order or stereo code.");
      }
      let bondStereo = null;
      let bondMetadata = null;
      if ([1, 4, 6].includes(stereoCode)) {
        if (order !== 1) throw new Error("The V2000 structure uses a single-bond stereo code on a non-single bond.");
        bondStereo = stereoCode === 1 ? "UP" : stereoCode === 6 ? "DOWN" : "EITHER";
        bondMetadata = { stereoEncoding: "V2000 single-bond stereo", stereoCode };
      } else if (stereoCode === 3) {
        if (order !== 2) throw new Error("The V2000 structure uses a double-bond stereo code on a non-double bond.");
        bondStereo = "CIS_TRANS_UNSPECIFIED";
        bondMetadata = { stereoEncoding: "V2000 double-bond stereo", stereoCode };
      } else if (stereoCode === 0 && order === 2) {
        bondStereo = "COORDINATE_DEFINED";
        bondMetadata = {
          stereoEncoding: "V2000 double-bond stereo from source coordinates",
          stereoCode
        };
      }
      sourceBonds.push({
        sourceIndex: index + 1, sourceA, sourceB, order,
        ...(bondStereo ? { stereo: bondStereo } : {}),
        ...(bondMetadata ? { metadata: bondMetadata } : {})
      });
    }

    for (const line of lines) {
      if (/^M\s+RAD\s+\d+\s+.+$/i.test(line.trim())) {
        throw new Error("The V2000 structure contains an M RAD radical property block that ADVIS cannot yet represent safely.");
      }
      const match = /^M\s+(CHG|ISO)\s+(\d+)\s+(.+)$/i.exec(line.trim());
      if (!match) continue;
      const kind = match[1].toUpperCase();
      const pairCount = Number(match[2]);
      const values = match[3].trim().split(/\s+/);
      if (!Number.isInteger(pairCount) || values.length < pairCount * 2) {
        throw new Error("The V2000 structure contains an incomplete charge/isotope property block.");
      }
      for (let pair = 0; pair < pairCount; pair++) {
        const sourceIndex = Number(values[pair * 2]);
        const value = Number(values[pair * 2 + 1]);
        const atom = sourceAtoms.find(item => item.sourceIndex === sourceIndex);
        if (!atom || !Number.isInteger(value)) throw new Error("The V2000 structure contains invalid atom charge/isotope metadata.");
        if (kind === "CHG") atom.charge = value;
        else atom.isotope = value;
      }
    }
  }

  if (sourceAtoms.length !== expectedAtomCount || sourceBonds.length !== expectedBondCount) {
    throw new Error("The parsed atom/bond counts do not match the source SDF record.");
  }
  if (!sourceAtoms.length || sourceAtoms.length > MAX_ATOMS || sourceBonds.length > MAX_BONDS) {
    throw new Error("The SDF record exceeds supported molecular graph limits.");
  }

  const sourceIndexSet = new Set();
  for (const atom of sourceAtoms) {
    if (sourceIndexSet.has(atom.sourceIndex)) throw new Error("The SDF record contains duplicate source atom indices.");
    sourceIndexSet.add(atom.sourceIndex);
  }
  const bondSourceIndexSet = new Set();
  for (const bond of sourceBonds) {
    if (!Number.isInteger(bond.sourceIndex) || bond.sourceIndex < 1 || bondSourceIndexSet.has(bond.sourceIndex)) {
      throw new Error("The SDF record contains an invalid or duplicate source bond index.");
    }
    bondSourceIndexSet.add(bond.sourceIndex);
  }

  const idBySource = new Map(sourceAtoms.map(atom => [atom.sourceIndex, "atom_" + atom.sourceIndex]));
  const atoms = sourceAtoms.map(atom => ({
    id: idBySource.get(atom.sourceIndex),
    element: atom.element,
    x: atom.x, y: atom.y, z: atom.z,
    charge: atom.charge || 0,
    ...(atom.isotope !== undefined ? { isotope: atom.isotope } : {}),
    ...(atom.stereo ? { stereo: atom.stereo } : {}),
    ...(atom.metadata ? { metadata: atom.metadata } : {}),
    sourceIndex: atom.sourceIndex
  }));

  const bonds = sourceBonds.map((bond, index) => {
    const atomA = idBySource.get(bond.sourceA);
    const atomB = idBySource.get(bond.sourceB);
    if (!atomA || !atomB) throw new Error("The SDF record contains a bond to a missing atom.");
    if (atomA === atomB) throw new Error("The SDF record contains a self-referential bond.");
    if (![1, 2, 3, 4].includes(bond.order)) throw new Error("The SDF record contains an unsupported bond order.");
    const aromatic = bond.order === 4;
    return {
      id: "bond_" + (bond.sourceIndex || index + 1),
      atomA, atomB,
      order: aromatic ? 1.5 : bond.order,
      type: aromatic ? "aromatic" : "covalent",
      ...(bond.stereo ? { stereo: bond.stereo } : {}),
      ...(bond.metadata ? { metadata: bond.metadata } : {}),
      sourceIndex: bond.sourceIndex
    };
  });

  return {
    atoms, bonds,
    metadata: {
      sourceFormat,
      ...(sourceChiralFlag !== null ? { chiralFlag: sourceChiralFlag } : {}),
      ...(sourceStereoGroups.length ? { v3000CollectionRecords: sourceStereoGroups } : {})
    },
    sourceFormat,
    sourceAtomCount: expectedAtomCount,
    sourceBondCount: expectedBondCount
  };
}

async function resolveCids(input) {
  const encoded = encodeURIComponent(input.identifier);
  if (input.kind === "cid") {
    return { IdentifierList: { CID: [Number(input.identifier)] } };
  }
  if (input.kind === "formula") {
    return fetchJson(PUBCHEM_BASE + "/compound/fastformula/" + encoded + "/cids/JSON?MaxRecords=100");
  }
  if (input.kind === "inchi") {
    return fetchJson(PUBCHEM_BASE + "/compound/inchi/cids/JSON", {
      method: "POST",
      body: "inchi=" + encodeURIComponent(input.identifier)
    });
  }
  return fetchJson(PUBCHEM_BASE + "/compound/" + input.kind + "/" + encoded + "/cids/JSON");
}

function getSourceFormalCharge(property) {
  if (!property || property.Charge === undefined || property.Charge === null || property.Charge === "") return undefined;
  const charge = Number(property.Charge);
  if (!Number.isInteger(charge)) {
    const error = new Error("PubChem returned invalid net formal-charge metadata.");
    error.status = 422;
    throw error;
  }
  return charge;
}

async function fetchCandidates(cids) {
  const candidateIds = cids.slice(0, 6).join(",");
  const payload = await fetchJson(
    PUBCHEM_BASE + "/compound/cid/" + candidateIds + "/property/IUPACName,MolecularFormulaNoCharge,Charge,ConnectivitySMILES,SMILES,InChIKey/JSON"
  );
  return (payload.PropertyTable?.Properties || []).map(property => {
    const formalCharge = getSourceFormalCharge(property);
    return {
      provider: "pubchem",
      cid: property.CID,
      identifier: "CID:" + property.CID,
      name: property.IUPACName || ("PubChem compound " + property.CID),
      formula: property.MolecularFormulaNoCharge || property.MolecularFormula || "",
      ...(formalCharge !== undefined ? { formalCharge } : {}),
      ...((property.ConnectivitySMILES || property.CanonicalSMILES) ? { canonicalSmiles: property.ConnectivitySMILES || property.CanonicalSMILES } : {}),
      ...((property.SMILES || property.IsomericSMILES) ? { isomericSmiles: property.SMILES || property.IsomericSMILES } : {}),
      ...(property.InChIKey ? { inchiKey: property.InChIKey } : {})
    };
  });
}

const SERVER_CHEM_CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_SERVER_CHEM_CACHE = 100;
const serverChemCache = new Map();

async function resolveCompound(query) {
  const { normalizeCompoundInput, buildStructureResult, assertValidStructureResult } = await getChemistryContract();
  let input;
  try {
    input = normalizeCompoundInput(cleanQuery(query));
  } catch (normalizationError) {
    normalizationError.status = 400;
    throw normalizationError;
  }
  const cacheKey = `${input.kind}:${String(input.identifier || '').toLowerCase()}`;
  const currentFetch = globalThis.fetch;
  const cachedEntry = serverChemCache.get(cacheKey);
  if (cachedEntry && cachedEntry.fetchRef === currentFetch && cachedEntry.expiresAt > Date.now()) {
    serverChemCache.delete(cacheKey);
    serverChemCache.set(cacheKey, cachedEntry);
    return cachedEntry.value;
  }
  if (cachedEntry) serverChemCache.delete(cacheKey);
  if ((input.kind === "smiles" || input.kind === "inchi") && !input.identifier) {
    const error = new Error("The supplied structure identifier is empty.");
    error.status = 400;
    throw error;
  }

  const cidPayload = await resolveCids(input);
  const rawCids = cidPayload?.IdentifierList?.CID;
  const cids = Array.isArray(rawCids) ? [...new Set(rawCids.map(Number).filter(cid => Number.isSafeInteger(cid) && cid > 0))] : [];
  if (!cids.length) {
    const error = new Error("No matching compound was found in PubChem. Use a precise name, a valid CID, InChIKey, InChI, or an exact SMILES string prefixed with SMILES:.");
    error.status = 404;
    throw error;
  }

  if (cids.length > 1) {
    const candidates = await fetchCandidates(cids);
    const error = new Error(input.kind === "formula"
      ? "This molecular formula matches multiple compounds. Choose a specific candidate or enter its CID; ADVIS will not guess which isomer you intended."
      : "This identifier matches multiple compounds. Choose a specific candidate or enter its CID.");
    error.status = 409;
    error.candidates = candidates;
    error.inputKind = input.kind;
    throw error;
  }

  const cid = Number(cids[0]);
  if (!Number.isSafeInteger(cid) || cid <= 0) throw new Error("PubChem returned an invalid compound identifier.");

  const propertyPayload = await fetchJson(
    PUBCHEM_BASE + "/compound/cid/" + cid + "/property/" + PUBCHEM_PROPERTIES + "/JSON"
  );
  const property = propertyPayload.PropertyTable?.Properties?.[0];
  if (!property) throw new Error("PubChem did not return compound identity metadata.");
  const sourceFormalCharge = getSourceFormalCharge(property);

  let sdf;
  try {
    sdf = await fetchText(PUBCHEM_BASE + "/compound/cid/" + cid + "/SDF?record_type=3d");
  } catch (error) {
    if (error.status === 404) {
      const unavailable = new Error("PubChem identifies this compound, but no computed 3D conformer record is available. ADVIS has not generated or invented coordinates.");
      unavailable.status = 422;
      unavailable.compound = { cid, name: property.IUPACName || query, formula: property.MolecularFormula || "" };
      throw unavailable;
    }
    throw error;
  }

  let graph;
  try {
    graph = parseSdf(sdf);
  } catch (parseError) {
    parseError.status = 422;
    throw parseError;
  }
  const result = buildStructureResult({
    identity: {
      query: input.original,
      name: property.IUPACName || input.identifier,
      formula: property.MolecularFormulaNoCharge || property.MolecularFormula || "",
      formalCharge: sourceFormalCharge,
      cid,
      canonicalSmiles: property.ConnectivitySMILES || property.CanonicalSMILES,
      isomericSmiles: property.SMILES || property.IsomericSMILES,
      inchi: property.InChI,
      inchiKey: property.InChIKey
    },
    graph,
    coordinates: {
      dimension: 3,
      kind: "generated_3d",
      origin: "generated",
      units: "angstrom",
      method: "PubChem-computed 3D conformer record (record_type=3d)"
    },
    provenance: {
      provider: "pubchem",
      providerLabel: "PubChem",
      evidence: "generated",
      sourceId: String(cid),
      sourceUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/" + cid,
      retrievedAt: new Date().toISOString(),
      sourceAtomCount: graph.sourceAtomCount,
      sourceBondCount: graph.sourceBondCount
    }
  });

  try {
    const validated = assertValidStructureResult(result);
    if (serverChemCache.size >= MAX_SERVER_CHEM_CACHE) {
      const oldestKey = serverChemCache.keys().next().value;
      if (oldestKey !== undefined) serverChemCache.delete(oldestKey);
    }
    serverChemCache.set(cacheKey, {
      expiresAt: Date.now() + SERVER_CHEM_CACHE_TTL_MS,
      fetchRef: currentFetch,
      value: validated
    });
    return validated;
  } catch (validationError) {
    validationError.status = 422;
    throw validationError;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  const origin = req.headers?.origin;
  const allowedOrigins = new Set([
    "https://advis-ncsc.vercel.app",
    "https://advis-ncsc-ady19.vercel.app",
    "http://localhost:5173",
    "http://localhost:3000"
  ]);
  if (origin && allowedOrigins.has(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });

  const query = cleanQuery(req.body && (req.body.query || req.body.compound));
  if (!query) return res.status(400).json({ error: "Enter a compound name, formula, CID, InChIKey, InChI, or SMILES structure." });

  try {
    const structure = await resolveCompound(query);
    return res.status(200).json(structure);
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 502;
    if (status >= 500) console.error("[Molecular Resolver]", error);
    return res.status(status).json({
      error: error.message || "Unable to resolve this compound right now.",
      ...(Array.isArray(error.candidates) ? { candidates: error.candidates } : []),
      ...(error.compound ? { compound: error.compound } : {}),
      ...(error.inputKind ? { inputKind: error.inputKind } : {})
    });
  }
};

module.exports.parseSdf = parseSdf;
module.exports.normalizeElementSymbol = normalizeElementSymbol;
module.exports.resolveCompound = resolveCompound;
module.exports.normalizeCompoundInput = async value => (await getChemistryContract()).normalizeCompoundInput(value);
