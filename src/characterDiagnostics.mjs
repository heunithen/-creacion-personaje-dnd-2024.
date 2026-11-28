const REQUIRED_SECTIONS = ['PERSONAJE','ATRIBUTOS','COMBATE','HABILIDADES','COMPETENCIAS','RASGOS Y DOTES','EQUIPO','HISTORIA','PROGRESIÓN'];
const REQUIRED_IDENTITY = ['Nombre','Clase','Especie','Trasfondo'];
const ABILITIES = ['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'];

/** @param {unknown} value */
const clean = value => String(value ?? '').trim();
/** @param {unknown} value */
const sectionName = value => clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();

/** @param {any} sheet */
export function auditCharacterSheet(sheet) {
  const errors = /** @type {{code: string, message: string}[]} */ ([]);
  const warnings = /** @type {{code: string, message: string}[]} */ ([]);
  /** @param {string} code @param {string} message */
  const addError = (code, message) => errors.push({ code, message });
  /** @param {string} code @param {string} message */
  const addWarning = (code, message) => warnings.push({ code, message });

  if (!sheet || typeof sheet !== 'object' || Array.isArray(sheet)) {
    return { valid: false, errors: [{ code: 'sheet_not_object', message: 'La ficha no es un objeto válido.' }], warnings: [] };
  }
  if (!Array.isArray(sheet.sections) || sheet.sections.length === 0) {
    return { valid: false, errors: [{ code: 'sections_missing', message: 'La ficha no contiene secciones.' }], warnings: [] };
  }

  const sections = /** @type {Map<string, any[]>} */ (new Map());
  for (const [index, section] of sheet.sections.entries()) {
    if (!section || typeof section !== 'object' || Array.isArray(section)) {
      addError('section_invalid', 'La sección ' + (index + 1) + ' no tiene una estructura válida.');
      continue;
    }
    const key = sectionName(section.name);
    if (!key) {
      addError('section_name_missing', 'Hay una sección sin nombre.');
      continue;
    }
    if (!Array.isArray(section.stats)) {
      addError('section_stats_invalid', 'La sección ' + clean(section.name) + ' no contiene una lista de datos válida.');
      continue;
    }
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key)?.push(section);
    for (const [statIndex, stat] of section.stats.entries()) {
      if (!stat || typeof stat !== 'object' || Array.isArray(stat) || !clean(stat.name)) {
        addError('stat_invalid', 'Hay un dato sin estructura o nombre válido en ' + clean(section.name) + ' (' + (statIndex + 1) + ').');
      }
    }
  }

  for (const required of REQUIRED_SECTIONS) {
    const matches = sections.get(sectionName(required)) || [];
    if (matches.length === 0) addError('required_section_missing', 'Falta la sección obligatoria ' + required + '.');
    else if (matches.length > 1) addError('required_section_duplicated', 'La sección obligatoria ' + required + ' aparece más de una vez.');
  }

  const identity = (sections.get('PERSONAJE') || [])[0];
  /** @param {{stats: any[]} | undefined} section @param {string} name */
  const readValue = (section, name) => {
    const index = section?.stats?.findIndex(stat => clean(stat?.name) === name) ?? -1;
    if (!section || index < 0) return '';
    const sectionIndex = sheet.sections.indexOf(section);
    const pairedValues = sheet.sections[sectionIndex + 1];
    return clean(pairedValues?.name === 'VALORES' ? pairedValues.stats?.[index]?.value ?? section.stats[index]?.value : section.stats[index]?.value);
  };
  for (const field of REQUIRED_IDENTITY) {
    if (!readValue(identity, field)) addError('identity_field_missing', 'Falta el dato obligatorio «' + field + '».');
  }

  const abilities = /** @type {{stats: any[]} | undefined} */ ((sections.get('ATRIBUTOS') || [])[0]);
  if (abilities) {
    const names = new Set(abilities.stats.map(stat => clean(stat?.name)));
    for (const ability of ABILITIES) {
      if (!names.has(ability)) addError('ability_missing', 'Falta la característica ' + ability + '.');
      else {
        const raw = readValue(abilities, ability);
        const match = raw.match(/-?\d+/);
        if (!match || Number(match[0]) < 1 || Number(match[0]) > 30) {
          addWarning('ability_value_unusual', 'El valor de ' + ability + ' está vacío o fuera del intervalo esperado.');
        }
      }
    }
  }

  const combat = /** @type {{stats: any[]} | undefined} */ ((sections.get('COMBATE') || [])[0]);
  for (const field of ['Puntos de golpe máximos','Armor Class','Speed']) {
    if (combat && !combat.stats.some(stat => clean(stat?.name) === field)) {
      addWarning('combat_field_missing', 'Falta el dato de combate «' + field + '».');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: { sectionCount: sheet.sections.length, errorCount: errors.length, warningCount: warnings.length }
  };
}

/** @param {{className: string, backgroundName: string, speciesName: string, caseKey: string}} options */
export function buildSyntheticAuditSheet({ className, backgroundName, speciesName, caseKey }) {
  /** @param {string} name @param {unknown} value */
  const stat = (name, value) => ({ name, value: String(value) });
  return {
    id: caseKey,
    name: 'Personaje sintético de diagnóstico',
    sections: [
      { name: 'PERSONAJE', stats: [stat('Nombre','Personaje sintético'),stat('Clase',className),stat('Subclase',''),stat('Nivel',1),stat('Especie',speciesName),stat('Trasfondo',backgroundName)] },
      { name: 'ATRIBUTOS', stats: ABILITIES.map((name,index) => stat(name,[15,14,13,12,10,8][index])) },
      { name: 'COMBATE', stats: [stat('Puntos de golpe máximos',10),stat('Armor Class',10),stat('Speed','30 pies')] },
      { name: 'HABILIDADES', stats: [stat('Acrobacias','+2')] },
      { name: 'COMPETENCIAS', stats: [stat('Skills','')] },
      { name: 'RASGOS Y DOTES', stats: [stat('Rasgos de clase',''),stat('Rasgos de especie','')] },
      { name: 'CONJUROS', stats: [] },
      { name: 'EQUIPO', stats: [stat('Equipo inicial','')] },
      { name: 'HISTORIA', stats: [stat('Apariencia','')] },
      { name: 'PROGRESIÓN', stats: [stat('Nivel de clase',1)] }
    ]
  };
}


/**
 * Audits a complete sheet returned by buildLevelOneSheet, including the paired
 * heading/value representation used by the application.
 * @param {any} sheet
 * @param {{className?: string, backgroundName?: string, speciesName?: string}} expected
 */
export function auditGeneratedCharacterSheet(sheet, expected = {}) {
  const result = auditCharacterSheet(sheet);
  const errors = [...result.errors];
  const warnings = [...result.warnings];
  /** @param {string} code @param {string} message */
  const addError = (code, message) => errors.push({ code, message });
  /** @param {string} targetSectionName @param {string} statName */
  const read = (targetSectionName, statName) => {
    const section = sheet?.sections?.find((/** @type {any} */ item) => sectionName(item?.name) === sectionName(targetSectionName));
    if (!section || !Array.isArray(section.stats)) return '';
    const index = section.stats.findIndex((/** @type {any} */ stat) => clean(stat?.name) === statName);
    if (index < 0) return '';
    const position = sheet.sections.indexOf(section);
    const values = sheet.sections[position + 1];
    return clean(values?.name === 'VALORES' ? values.stats?.[index]?.value ?? section.stats[index]?.value : section.stats[index]?.value);
  };
  /** @param {unknown} value */
  const normalize = value => sectionName(value);
  /** @param {string} field @param {string} actual @param {string | undefined} expectedValue */
  const checkExpected = (field, actual, expectedValue) => {
    if (expectedValue && normalize(actual) !== normalize(expectedValue)) {
      addError('generated_identity_mismatch', 'El campo «' + field + '» no coincide con la combinación solicitada.');
    }
  };

  checkExpected('Clase', read('PERSONAJE', 'Clase'), expected.className);
  checkExpected('Trasfondo', read('PERSONAJE', 'Trasfondo'), expected.backgroundName);
  checkExpected('Especie', read('PERSONAJE', 'Especie'), expected.speciesName);
  if (read('PERSONAJE', 'Nivel') !== '1') addError('generated_level_invalid', 'La ficha generada no indica nivel 1.');

  for (const ability of ABILITIES) {
    const raw = read('ATRIBUTOS', ability);
    const match = raw.match(/-?\d+/);
    if (!match || Number(match[0]) < 1 || Number(match[0]) > 20) {
      addError('generated_ability_invalid', 'La característica «' + ability + '» no tiene una puntuación válida entre 1 y 20.');
    }
  }

  const hp = Number((read('COMBATE', 'Puntos de golpe máximos').match(/-?\d+/) || [])[0]);
  if (!Number.isFinite(hp) || hp < 1) addError('generated_hit_points_invalid', 'Los puntos de golpe máximos no son válidos.');
  const armorClass = Number((read('COMBATE', 'Armor Class').match(/-?\d+/) || [])[0]);
  if (!Number.isFinite(armorClass) || armorClass < 1) addError('generated_armor_class_invalid', 'La clase de armadura no es válida.');
  if (!read('COMBATE', 'Speed')) addError('generated_speed_missing', 'La ficha no contiene velocidad.');

  for (const [sectionName, requiredStats] of [
    ['SALVACIONES', ABILITIES],
    ['HABILIDADES', null],
    ['COMPETENCIAS', ['Skills', 'Herramientas', 'Armaduras', 'Armas', 'Languages']],
    ['INVENTARIO', ['Equipo de clase', 'Equipo de trasfondo', 'Equipo adicional']],
    ['ATAQUES', ['Armas incluidas en el equipo', 'Maestrías con armas', 'Competencia con armas', 'Perfiles de ataque']],
    ['DETALLES DEL TRASFONDO', ['Aumentos de característica permitidos', 'Skills', 'Herramienta', 'Dote de origen', 'Equipo del trasfondo']],
    ['DETALLES DE ESPECIE', ['Elección de especie', 'Rasgos de especie', 'Competencia adicional', 'Elecciones mágicas', 'Tamaño']],
    ['DETALLE DE CONJUROS', ['Conjuros y descripciones']],
    ['PROGRESIÓN', ['Nivel de clase', 'Rasgos de clase obtenidos']]
  ]) {
    const section = sheet?.sections?.find((/** @type {any} */ item) => normalize(item?.name) === normalize(sectionName));
    if (!section) {
      addError('generated_section_missing', 'Falta la sección generada «' + sectionName + '».');
      continue;
    }
    if (requiredStats) {
      for (const stat of requiredStats) {
        if (!section.stats.some((/** @type {any} */ item) => clean(item?.name) === stat)) {
          addError('generated_stat_missing', 'Falta el campo «' + stat + '» en «' + sectionName + '».');
        }
      }
    } else if (!section.stats.length) {
      addError('generated_skills_empty', 'La ficha no contiene la lista de habilidades.');
    }
  }

  if (!read('RASGOS Y DOTES', 'Rasgos de clase')) addError('generated_class_features_missing', 'No se generaron los rasgos de clase.');
  if (!read('RASGOS Y DOTES', 'Rasgos de especie')) addError('generated_species_features_missing', 'No se generaron los rasgos de especie.');
  if (!read('EQUIPO', 'Equipo inicial')) addError('generated_equipment_missing', 'No se generó el equipo inicial.');
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: { ...result.summary, errorCount: errors.length, warningCount: warnings.length }
  };
}
