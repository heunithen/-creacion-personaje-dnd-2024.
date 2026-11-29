// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ELF_BONUS_SKILLS, getAllowedWeaponMasteries, getStandardArrayAssignments,
  isOriginFeatDistinct, isSpeciesSkillAllowed, isValidAbilityIncreases,
  isValidUniqueSelection, selectDistinctChoices
} from '../src/builderRules.mjs';
import { getBackgroundCharacteristics, BACKGROUND_TABLE, ALIGNMENT_TAGS } from '../src/backgroundCharacteristics.mjs';

const app = fs.readFileSync('src/App.svelte', 'utf8');
const styles = fs.readFileSync('src/styles/creator-and-sheet-polish.css', 'utf8');
const appStyles = fs.readFileSync('src/app.css', 'utf8');
const spellCatalog = JSON.parse(fs.readFileSync('src/spells.json', 'utf8'));
function extractConstant(name) {
  const startMatch = new RegExp('const\\s+' + name + '(?:\\s*:[^=]+)?\\s*=\\s*([\\[{])').exec(app);
  assert.ok(startMatch, 'No se encontró la constante ' + name);
  const start = startMatch.index + startMatch[0].lastIndexOf(startMatch[1]);
  const opener = app[start];
  const closer = opener === '{' ? '}' : ']';
  let depth = 0, quote = '', escaped = false;
  for (let i = start; i < app.length; i++) {
    const char = app[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === "'" || char === '"') { quote = char; continue; }
    if (char === opener) depth++;
    else if (char === closer) {
      depth--;
      if (depth === 0) return Function('return (' + app.slice(start, i + 1) + ')')();
    }
  }
  throw new Error('No se pudo extraer la constante ' + name);
}

const classSkills = extractConstant('BUILDER_CLASS_SKILLS');
const backgrounds = extractConstant('BUILDER_BACKGROUND_DATA');
const speciesChoices = extractConstant('BUILDER_SPECIES_CHOICES');
const skillOptions = extractConstant('BUILDER_SKILL_OPTIONS');
const featOptions = extractConstant('BUILDER_FEATS');
const allWeapons = extractConstant('BUILDER_WEAPON_MASTERY_OPTIONS');
const backgroundTools = extractConstant('BUILDER_BACKGROUND_TOOL_OPTIONS');
const classData = extractConstant('BUILDER_CLASS_DATA');
const musicalInstruments = extractConstant('BUILDER_MUSICAL_INSTRUMENTS');
const artisanTools = extractConstant('BUILDER_ARTISAN_TOOLS');
const gamingSets = extractConstant('BUILDER_GAMING_SETS');
const featTools = [...new Set([...artisanTools,...musicalInstruments,...gamingSets,
  'Herramientas de ladrón','Herramientas de navegante','Útiles de envenenador',
  'Útiles de herborista','Útiles para disfrazarse','Útiles para falsificar'])];

function optionsForFeat(feat) {
  if (feat === 'Habilidoso') return [...skillOptions, ...featTools];
  if (feat === 'Fabricante') return artisanTools;
  if (feat === 'Músico') return musicalInstruments;
  return [];
}

test('arreglo estándar: las 12 clases reciben seis valores únicos en el orden de prioridad', () => {
  const priorities = extractConstant('BUILDER_STANDARD_PRIORITY');
  const standard = extractConstant('BUILDER_STANDARD');
  assert.equal(Object.keys(classSkills).length, 12);
  for (const className of Object.keys(classSkills)) {
    const assigned = getStandardArrayAssignments(className, priorities, standard);
    assert.deepEqual(Object.values(assigned).sort((a,b)=>a-b), [8,10,12,13,14,15]);
    assert.equal(assigned[priorities[className][0]], 15, className + ' debe recibir 15 en su primera característica');
  }
});

test('restricciones de armas: Bárbaro y Pícaro solo reciben maestrías permitidas', () => {
  const barbarian = getAllowedWeaponMasteries('Bárbaro', allWeapons);
  const rogue = getAllowedWeaponMasteries('Pícaro', allWeapons);
  assert.ok(barbarian.includes('Alabarda'));
  assert.ok(!barbarian.includes('Arco corto'));
  assert.ok(rogue.includes('Estoque'));
  assert.ok(!rogue.includes('Espadón'));
  assert.ok(!rogue.includes('Arco largo'));
});

test('especie y dote: limita la habilidad élfica y evita repetir la dote del trasfondo', () => {
  assert.deepEqual([...ELF_BONUS_SKILLS], ['Percepción','Perspicacia','Supervivencia']);
  assert.ok(isSpeciesSkillAllowed('Elfo','Percepción',skillOptions));
  assert.ok(!isSpeciesSkillAllowed('Elfo','Atletismo',skillOptions));
  assert.ok(isSpeciesSkillAllowed('Humano','Atletismo',skillOptions));
  assert.ok(!isSpeciesSkillAllowed('Humano','Habilidad inventada',skillOptions));
  assert.ok(!isOriginFeatDistinct('Humano','Iniciado en la magia (Mago)','Iniciado en la magia (Mago)',featOptions));
  assert.ok(isOriginFeatDistinct('Humano','Iniciado en la magia (Mago)','Alerta',featOptions));
});

test('aumentos de característica: valida opciones, duplicados y límite 20', () => {
  const abilities = ['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'];
  const base = {Fuerza:19,Destreza:14,Constitución:13,Inteligencia:12,Sabiduría:10,Carisma:8};
  assert.ok(!isValidAbilityIncreases({mode:'two',choices:['Fuerza','Destreza'],allowed:abilities,baseAbilities:base,abilityNames:abilities}));
  assert.ok(!isValidAbilityIncreases({mode:'two',choices:['Destreza','Destreza'],allowed:abilities,baseAbilities:base,abilityNames:abilities}));
  assert.ok(isValidAbilityIncreases({mode:'two',choices:['Destreza','Fuerza'],allowed:abilities,baseAbilities:base,abilityNames:abilities}));
});

test('matriz exhaustiva de 1.920 combinaciones clase × trasfondo × especie', () => {
  const classes = Object.keys(classSkills);
  const backgroundsList = Object.entries(backgrounds);
  const speciesList = Object.entries(speciesChoices);
  assert.equal(classes.length * backgroundsList.length * speciesList.length, 1920);
  let tested = 0;

  for (const className of classes) {
    const cls = classSkills[className];
    for (const [backgroundName, background] of backgroundsList) {
      const bgToolOptions = backgroundTools[backgroundName] || [];
      const backgroundTool = bgToolOptions[0] || (/a elección|a elegir/i.test(background.tool) ? '' : background.tool);
      const classTool = (classData[className].tool||'').replace(/\.$/,'');
      const blockedTools = [backgroundTool,classTool].filter(Boolean);
      const backgroundFeat = background.feat;
      const backgroundFeatOptions = optionsForFeat(backgroundFeat);
      const backgroundFeatCandidates = backgroundFeat === 'Habilidoso' ? [...featTools,...skillOptions] : backgroundFeatOptions;
      const backgroundFeatChoices = ['Habilidoso','Fabricante','Músico'].includes(backgroundFeat)
        ? selectDistinctChoices(backgroundFeatCandidates.filter(choice => !background.skills.includes(choice)), blockedTools, 3)
        : [];
      assert.ok(backgroundFeatChoices, 'Dote del trasfondo no permite tres elecciones: ' + backgroundName);

      for (const [speciesName] of speciesList) {
        let speciesSkill = '';
        if (speciesName === 'Elfo' || speciesName === 'Humano') {
          const allowedSpeciesSkills = speciesName === 'Elfo' ? ELF_BONUS_SKILLS : skillOptions;
          speciesSkill = selectDistinctChoices(allowedSpeciesSkills, [...background.skills,...backgroundFeatChoices.filter(choice=>skillOptions.includes(choice))], 1)?.[0] || '';
          assert.ok(speciesSkill, speciesName + ' sin habilidad disponible para ' + backgroundName);
        }

        let speciesExtraFeat = '';
        let speciesFeatChoices = [];
        if (speciesName === 'Humano') {
          speciesExtraFeat = featOptions.find(feat => feat !== backgroundFeat);
          assert.ok(isOriginFeatDistinct(speciesName, backgroundFeat, speciesExtraFeat, featOptions));
          if (['Habilidoso','Fabricante','Músico'].includes(speciesExtraFeat)) {
            speciesFeatChoices = selectDistinctChoices(optionsForFeat(speciesExtraFeat).filter(choice =>
              !background.skills.includes(choice) && choice !== speciesSkill && !backgroundFeatChoices.includes(choice)
            ), blockedTools, 3);
            assert.ok(speciesFeatChoices, 'Dote humana sin elecciones distintas para ' + backgroundName);
          }
        }

        const allFeatSkillChoices = [...backgroundFeatChoices,...speciesFeatChoices].filter(choice => skillOptions.includes(choice));
        const selectedClassSkills = selectDistinctChoices(cls.options,
          [...background.skills,speciesSkill,...allFeatSkillChoices], cls.count);
        assert.ok(selectedClassSkills, 'No hay habilidades de clase disponibles: ' + className + ' / ' + backgroundName + ' / ' + speciesName);
        assert.ok(isValidUniqueSelection(selectedClassSkills,cls.options,cls.count,[...background.skills,speciesSkill,...allFeatSkillChoices]));

        const featToolChoices = [...backgroundFeatChoices,...speciesFeatChoices].filter(choice=>featTools.includes(choice));
        const expectedTools = className === 'Bardo' ? 3 : className === 'Monje' ? 1 : 0;
        const classToolOptions = className === 'Bardo' ? musicalInstruments : className === 'Monje' ? [...artisanTools,...musicalInstruments] : [];
        const classToolChoices = selectDistinctChoices(classToolOptions,[...blockedTools,...featToolChoices],expectedTools);
        assert.ok(classToolChoices, 'No hay herramientas de clase disponibles: ' + className + ' / ' + backgroundName + ' / ' + speciesName);
        assert.ok(isValidUniqueSelection(classToolChoices,classToolOptions,expectedTools,[...blockedTools,...featToolChoices]));

        const weaponCount = classData[className].weaponCount;
        const allowedWeapons = getAllowedWeaponMasteries(className,allWeapons);
        const masteries = selectDistinctChoices(allowedWeapons,[],weaponCount);
        assert.ok(masteries, 'No hay suficientes maestrías de armas: ' + className);
        assert.ok(isValidUniqueSelection(masteries,allowedWeapons,weaponCount));
        tested++;
      }
    }
  }
  assert.equal(tested,1920);
});

test('las dotes del trasfondo bloquean competencias ya concedidas por la especie y su dote', () => {
  const helperStart = app.indexOf('function builderFeatChoiceBlocked(');
  const helperEnd = app.indexOf('function builderAvailableSpeciesSkills()', helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'No se encontró el filtro común de competencias');
  const helper = app.slice(helperStart, helperEnd);
  assert.match(helper, /source==='background'[\s\S]*?builderData\.speciesSkill[\s\S]*?builderData\.speciesFeatChoices/);
});

test('la creación avanza únicamente con Siguiente y permite regresar con Anterior', () => {
  const portraitStart = app.indexOf('function builderChoosePortrait(portrait:string)');
  const portraitEnd = app.indexOf('function builderNext()', portraitStart);
  const classStart = app.indexOf('function builderChooseClass(className:string)');
  const classEnd = app.indexOf('const BUILDER_SPECIES', classStart);
  const backgroundStart = app.indexOf('function builderChooseBackgroundCard()');
  const backgroundEnd = app.indexOf('function builderMoveSpecies', backgroundStart);
  assert.ok(portraitStart >= 0 && portraitEnd > portraitStart);
  assert.ok(classStart >= 0 && classEnd > classStart);
  assert.ok(backgroundStart >= 0 && backgroundEnd > backgroundStart);
  assert.doesNotMatch(app.slice(portraitStart, portraitEnd), /setTimeout/);
  assert.doesNotMatch(app.slice(classStart, classEnd), /setTimeout/);
  assert.doesNotMatch(app.slice(backgroundStart, backgroundEnd), /setTimeout/);
  assert.ok(app.includes('on:click={builderBack}>Anterior'));
  assert.ok(app.includes('on:click={builderNext}>Siguiente'));
  assert.ok(!app.includes('builderStep!==2 || builderBackgroundSetup'));
});
test('volver al paso del trasfondo muestra de nuevo la tarjeta y resalta la selección', () => {
  assert.match(app, /function builderGoToStep\(index:number\)[\s\S]*?if\(index===2\)\s*\{\s*builderBackgroundSetup=false;[\s\S]*?builderBackgroundSlideIndex=Math\.max\(0,BUILDER_BACKGROUNDS\.indexOf\(builderData\.background\)\)/);
  assert.match(styles, /\.builder-background-flyer\.chosen\{[^}]*filter:brightness\(1\.16\)/);
});

test('las dotes sin elecciones no exigen tres competencias (por ejemplo, Atacante salvaje del Soldado)', () => {
  assert.match(app, /function builderValidFeatChoices\(feat:string, choices:string\[\], source:'background'\|'species'\)\s*\{\s*const options=builderFeatChoiceOptions\(feat\);\s*if\(options\.length===0\) return choices\.length===0;/);
  assert.match(app, /background: 'Soldado'/);
  assert.match(app, /feat: 'Atacante salvaje'/);
});

test('las competencias duplicadas siguen visibles, pero deshabilitadas en todas las elecciones', () => {
  assert.match(app, /function builderAvailableSpeciesSkills\(\)\s*\{\s*return builderData\.species==='Elfo'\?ELF_BONUS_SKILLS:BUILDER_SKILL_OPTIONS;/);
  assert.match(app, /option disabled=\{builderSkillChoiceBlocked\(skill,'species'\) && skill!==builderData\.speciesSkill\}/);
  assert.match(app, /#each BUILDER_CLASS_SKILLS\[builderData\.className\]\.options as skill/);
  assert.match(app, /builderSkillChoiceBlocked\(skill,'class'\)/);
  assert.match(app, /builderFeatChoiceBlocked\(BUILDER_BACKGROUND_DATA\[builderData\.background\]\.feat,'background'\)/);
  assert.match(app, /builderFeatChoiceBlocked\(builderData\.speciesExtraFeat,'species'\)/);
  assert.ok(appStyles.includes('.builder-choice-blocked{opacity:.42;cursor:not-allowed}'));
});

test('las herramientas de artesano incluyen las 17 categorías y las dotes no ofrecen competencias duplicadas', () => {
  assert.equal(artisanTools.length,17);
  for (const tool of ['Suministros de alquimista','Suministros de cervecero','Suministros de calígrafo','Suministros de pintor','Útiles de cocinero']) assert.ok(artisanTools.includes(tool),tool+' debe estar disponible como herramienta de artesano');
  assert.ok(app.includes('function builderAvailableSpeciesSkills()'));
  assert.ok(app.includes('builderAvailableSpeciesSkills()'));
  assert.ok(app.includes('function builderFeatChoiceBlocked('));
  assert.ok(app.includes('function builderValidFeatChoices('));
  assert.ok(app.includes('function builderBackgroundEquipmentA()'));
  assert.ok(app.includes('builderBackgroundEquipmentA()'));
  assert.ok(app.includes('const backgroundTool=builderBackgroundToolDisplay()'));
  assert.ok(app.includes('const selectedToolChoices=[...featTools,...builderData.classToolsChoices].filter(Boolean)'));
  assert.ok(app.includes('const classTool=(BUILDER_CLASS_DATA[builderData.className]?.tool||\'\').replace(/\\.$/,\'\')'));
});

test('la ficha del jugador incorpora Tiendita y retrato al inicio y al final', () => {
  const tabsMatch = /const\s+playerSheetTabs\s*=\s*\[([^\]]+)\]/.exec(app);
  assert.ok(tabsMatch, 'No se encontró la lista de pestañas de la ficha');
  assert.match(tabsMatch[1], /'Tiendita'/);
  assert.match(app, /playerSheetTab === 'Tiendita'/);
  assert.match(app, /class="portrait-frame">\{#if sheet\.portrait\}<img src=\{String\(sheet\.portrait\)\}/);
  assert.doesNotMatch(app, /player-portrait-footer/);
  assert.match(app, /sheetPortraitPickerOpen=true/);
  assert.match(app, /applySheetPortrait\(path:string\)/);
  assert.match(app, /saveCharacterToSupabase\(sheet\)/);
  assert.match(app, /class="sheet-portrait-choose"/);
});


test('Supabase es la fuente única del personaje compartido entre jugador y Máster', () => {
  assert.doesNotMatch(app, /forja-raw-character|forja-master-saved-characters|savedMasterSheets|loadMasterCopies|saveMasterCopy|deleteMasterCopy/);
  const finish = app.slice(app.indexOf('async function finishBuilder()'), app.indexOf('async function saveBuilderCharacter()'));
  assert.ok(finish.indexOf('await saveCharacterToSupabase(characterToSave)') >= 0);
  assert.ok(finish.indexOf('await saveCharacterToSupabase(characterToSave)') < finish.indexOf('sheet = characterToSave'));
  const restore = app.slice(app.indexOf('async function restoreOwnSheet()'), app.indexOf('async function exportSheet()'));
  assert.ok(restore.includes('sheet = await loadOwnCharacterFromSupabase()'));
  assert.doesNotMatch(restore, /localStorage/);
  assert.ok(app.includes('async function loadSupabaseRoomCharacters()'));
  assert.ok(app.includes('window.setInterval(() => { void loadSupabaseRoomCharacters()'));
  assert.ok(app.includes("d?.type === 'character-updated' && obrRole === 'PLAYER'"));
  assert.ok(app.includes('saveCharacterToSupabase(updated, playerId, levelUpEntry.playerName)'));
});

test('la Tiendita usa precios fijos del manual, marca sin precio como agotado y vuelve al saldo', () => {
  assert.match(app, /shopPriceLabel\(item:any\): string[\s\S]*?'Agotado'/);
  assert.doesNotMatch(app, /A convenir|Precio manual|Modificar precio|shopCustomPrice/);
  assert.match(app, /vendedor\.png/);
  assert.match(app, /shopReturnToBalance\(\)/);
  assert.match(app, /shopNotice='Compra realizada:[\s\S]*?shopReturnToBalance\(\)/);
  assert.match(app, /shopNotice='Venta realizada:[\s\S]*?shopReturnToBalance\(\)/);
});

test('el compendio de conjuros solo está disponible en la pantalla del director', () => {
  const tabsMatch = /const\s+playerSheetTabs\s*=\s*\[([^\]]+)\]/.exec(app);
  assert.ok(tabsMatch, 'No se encontró la lista de pestañas de la ficha');
  assert.match(tabsMatch[1], /'Conjuros'/);
  assert.doesNotMatch(tabsMatch[1], /'Compendio de conjuros'/);

  const spellsTabStart = app.indexOf("{:else if playerSheetTab === 'Conjuros'}");
  const nextTabStart = app.indexOf("{:else if playerSheetTab === 'Reglas'}", spellsTabStart);
  assert.ok(spellsTabStart >= 0 && nextTabStart > spellsTabStart, 'No se pudo delimitar la pestaña Conjuros del jugador');
  const spellsTab = app.slice(spellsTabStart, nextTabStart);
  assert.match(spellsTab, /Conjuros del personaje/);
  assert.match(spellsTab, /playerKnownSpellCards\(sheet\)/);
  assert.match(spellsTab, /spellIsKnown\(sheet, spell\)/);
  assert.match(spellsTab, /spellIsPrepared\(sheet, spell\)/);
  assert.doesNotMatch(spellsTab, /Compendio de conjuros|spellSearch|spellLevelFilter|spellClassFilter|spellSchoolFilter/);
  assert.doesNotMatch(spellsTab, /spellCompendiumOpen|Abrir compendio|Cerrar compendio/);

  const masterCompendium = app.indexOf("{:else if masterTab === 'Conjuros'}");
  const masterRules = app.indexOf("{:else if masterTab === 'Reglas'}", masterCompendium);
  assert.ok(masterCompendium >= 0 && masterRules > masterCompendium, 'No se encontró el compendio en la pantalla del director');
  const masterSpellsTab = app.slice(masterCompendium, masterRules);
  assert.match(masterSpellsTab, /<h2>Conjuros · Manual del Jugador 2024<\/h2>/);
  assert.match(masterSpellsTab, /bind:value=\{spellSearch\}/);
  assert.match(masterSpellsTab, /bind:value=\{spellLevelFilter\}/);
  assert.match(masterSpellsTab, /bind:value=\{spellClassFilter\}/);
  assert.match(masterSpellsTab, /bind:value=\{spellSchoolFilter\}/);
  assert.doesNotMatch(app, /spellCompendiumOpen|Abrir compendio|Cerrar compendio/);
  assert.doesNotMatch(app, /on:click=\{openSpellChange\}/);
});

test('la interfaz y la ficha final están conectadas a las reglas revisadas', () => {
  assert.match(app,/builderData\.method === 'standard'\) builderApplyStandardArray\(\)/);
  assert.match(app,/isOriginFeatDistinct\(builderData\.species,backgroundFeat,builderData\.speciesExtraFeat,BUILDER_FEATS\)/);
  assert.match(app,/getAllowedWeaponMasteries\(builderData\.className,BUILDER_WEAPON_MASTERY_OPTIONS\)/);
  assert.match(app,/isSpeciesSkillAllowed\(builderData\.species,builderData\.speciesSkill,BUILDER_SKILL_OPTIONS\)/);
  assert.match(app,/put\(0,9,b\.age \|\| '—'\); put\(0,10,b\.height \|\| '—'\)/);
  assert.match(app,/put\(9,0,b\.appearance \|\| '—'\); put\(9,1,b\.personality \|\| '—'\); put\(9,2,b\.ideals \|\| '—'\); put\(9,3,b\.bonds \|\| '—'\); put\(9,4,b\.flaws \|\| '—'\)/);
});

test('inventario unificado y gestión manual de conjuros', () => {
  assert.match(app, /playerSheetTab === 'Inventario'/);
  assert.match(app, /Inventario unificado/);
  assert.match(app, /Agregar objeto/);
  assert.match(app, /Se eliminará definitivamente este objeto del inventario/);
  assert.match(app, /shopToggleEquip\(item:any\)/);
  assert.match(app, /inventory-slot-grid/);
  assert.match(app, /Aprender conjuro/);
  assert.match(app, /learnSpellByName\(name:string\)/);
  assert.match(app, /Se eliminará definitivamente este conjuro de tu lista/);
});

test('Acciones muestra solo armas que siguen en inventario y la eliminación acepta objetos agrupados', () => {
  assert.match(app, /const weaponType=\['arma','armas','weapon','weapons'\]\.includes\(type\)/);
  assert.match(app, /const catalogItem=item\?\.item \|\| item/);
  assert.match(app, /if \(catalogItem\?\.type!=='Arma' \|\| !itemName\) return/);
  assert.match(app, /if \(remove && !hasMore\)[\s\S]*?names\.splice\(index,1\)/);
  assert.match(app, /shopUpdateWeaponList\(item,true\)/);
});

test('el retrato de la hoja se reserva para la cabecera y no aparece en el contenido inferior', () => {
  assert.match(app, /class="portrait-frame">\{#if sheet\.portrait\}/);
  assert.match(app, /nautical-header/);
  assert.match(appStyles, /nautical-sheet \.portrait-frame/);
  assert.match(appStyles, /nautical-sheet \.nautical-header \.portrait-frame/);
});

test('el Máster abre Ver ficha en la interfaz completa del jugador y edita el registro compartido', () => {
  assert.match(app, /on:click=\{\(\) => openMasterCharacter\(entry\)\}>Ver ficha/);
  assert.doesNotMatch(app, /<details class="gm-sheet-details">/);
  assert.match(app, /function openMasterCharacter\(entry: RoomEntry\)/);
  assert.match(app, /function closeMasterCharacter\(\)/);
  assert.match(app, /\{#if obrRole === 'GM' && !masterViewingEntry\}/);
  assert.match(app, /masterViewingEntry\.playerName \|\| 'Jugador'[\s\S]*?Salir de hoja del jugador/);
  assert.match(app, /playerId = masterViewingEntry\?\.playerId \|\| supabasePlayerId/);
  assert.match(app, /playerNameValue = masterViewingEntry\?\.playerName \|\| supabasePlayerName/);
  assert.match(app, /if \(latest && !syncPending && !supabaseSaving && !editingMasterSheet\)/);
  assert.match(app, /d\?\.type === 'character-updated' && obrRole === 'PLAYER' && d\.playerId === supabasePlayerId/);
});


test('la validación final regresa al primer paso con errores y explica los campos incompatibles', () => {
  assert.match(app, /const firstInvalidStep = \[2,3,4,5,6,7,8,9,10\]\.find\(step => builderStepMissingFields\(step\)\.length > 0\)/);
  assert.match(app, /builderStep = firstInvalidStep/);
  assert.match(app, /Revisa exactamente lo siguiente/);
  assert.match(app, /Corrige estos campos y continúa/);
});

test('la ficha reconoce armas escritas en plural y cantidades delante del nombre', () => {
  assert.match(app, /function pluralInventoryName\(name:string\)/);
  assert.match(app, /function canonicalInventoryName\(name:string,target:RawSheet\)/);
  assert.match(app, /const canonicalName=canonicalInventoryName\(parsed\.name,target\)/);
  assert.match(app, /const weaponType=\['arma','armas','weapon','weapons'\]\.includes\(type\)/);
});


test('las listas de magia de clase contienen solo trucos y conjuros válidos para cada clase', () => {
  const spellLists = extractConstant('BUILDER_SPELL_LISTS');
  for (const [className, lists] of Object.entries(spellLists)) {
    for (const name of lists.cantrips) {
      const spell = spellCatalog.find(item => item.name === name);
      assert.ok(spell && spell.level === 0 && spell.classes.includes(className.toLocaleLowerCase('es')), className + ': truco inválido o ajeno a la clase: ' + name);
    }
    for (const name of lists.level1) {
      const spell = spellCatalog.find(item => item.name === name);
      assert.ok(spell && spell.level === 1 && spell.classes.includes(className.toLocaleLowerCase('es')), className + ': conjuro inválido o ajeno a la clase: ' + name);
    }
  }
  assert.ok(!spellLists.Explorador.level1.includes('Marca del cazador'), 'Marca del cazador ya está siempre preparada para el Explorador');
  assert.ok(!spellLists.Druida.level1.includes('Hablar con los animales'), 'Hablar con los animales ya está siempre preparado por Druídico');
});

test('las listas sugeridas completan las elecciones iniciales y respetan los límites de cada clase', () => {
  const spellLists = extractConstant('BUILDER_SPELL_LISTS');
  const suggested = extractConstant('BUILDER_SUGGESTED_SPELLS');
  const classData = extractConstant('BUILDER_CLASS_DATA');
  for (const [className, choices] of Object.entries(suggested)) {
    assert.equal(choices.cantrips.length, classData[className].cantrips, className + ': cantidad de trucos sugeridos');
    assert.equal(choices.spells.length, classData[className].spells, className + ': cantidad de conjuros sugeridos');
    assert.ok(choices.cantrips.every(name => spellLists[className].cantrips.includes(name)), className + ': truco sugerido fuera de su lista');
    assert.ok(choices.spells.every(name => spellLists[className].level1.includes(name)), className + ': conjuro sugerido fuera de su lista');
    if (choices.extraCantrip) assert.ok(spellLists[className].cantrips.includes(choices.extraCantrip), className + ': truco adicional fuera de su lista');
  }
  assert.equal(suggested.Mago.spellbook.length, classData.Mago.spellbook);
  assert.equal(suggested.Mago.spells.length, classData.Mago.spells);
  assert.ok(suggested.Mago.spells.every(name => suggested.Mago.spellbook.includes(name)), 'Los conjuros preparados del Mago deben estar en su libro');
  assert.match(app, /function builderSetClassSpellSelectionMode\(mode:'manual'\|'suggested'\)/);
  assert.match(app, /Usar lista de conjuros sugerida/);
  assert.match(app, /Elegir conjuros manualmente/);
});

test('al deseleccionar un conjuro del libro del Mago también se elimina de los preparados', () => {
  const start = app.indexOf('function builderToggleChoice(');
  const end = app.indexOf('function builderStepCanAdvance()', start);
  assert.ok(start >= 0 && end > start, 'No se encontró la función común de selección');
  const toggle = app.slice(start, end);
  assert.match(toggle, /if\(field==='wizardSpellbook'&&!checked\)/);
  assert.match(toggle, /nextData\.selectedSpells=builderData\.selectedSpells\.filter\(value=>value!==choice\)/);
  assert.match(toggle, /if\(current\.length>=max\)\s*\{ checkbox\.checked=false; return; \}/);
});


test('el generador de nombres usa Cuename y elimina todas las listas locales antiguas', () => {
  assert.doesNotMatch(app, /CHARACTER_NAME_POOLS|CHARACTER_SURNAME_POOLS/);
  assert.match(app, /CUENAME_SPECIES_SEARCH/);
  assert.match(app, /https:\/\/cuename\.com\/api\/search\?q=/);
  assert.match(app, /https:\/\/cuename\.com\/api\/generate/);
  assert.match(app, /generatorId:generator\.id,count:20,gender/);
  assert.match(app, /nameGender === 'Hombre' \? 'male' : nameGender === 'Mujer' \? 'female' : 'neutral'/);
  assert.match(app, /nameGenerating/);
  assert.match(app, /Sugerencias generadas con <a href="https:\/\/cuename\.com\//);
});


test('generador de características: cubre los 16 trasfondos 2024 y respeta los ideales del alineamiento', () => {
  const names = ['Acólito','Animador','Artesano','Campesino','Charlatán','Comerciante','Criminal','Ermitaño','Erudito','Escriba','Guardia','Guía','Marinero','Noble','Soldado','Vagabundo'];
  assert.equal(Object.keys(BACKGROUND_TABLE).length, 16);
  for (const background of names) {
    for (const alignment of Object.keys(ALIGNMENT_TAGS)) {
      const result = getBackgroundCharacteristics(background, alignment, () => 0);
      assert.ok(result, background + ' / ' + alignment + ': no se generaron características');
      assert.equal(result.personality.split('\\n').length, 2);
      assert.ok(result.personality.split('\\n')[0] !== result.personality.split('\\n')[1]);
      assert.ok(result.ideals);
      assert.ok(result.bonds);
      assert.ok(result.flaws);
    }
  }
  const criminalNeutral = getBackgroundCharacteristics('Criminal','Neutral',() => 0.99);
  assert.equal(criminalNeutral.ideals, 'Supervivencia');
  const criminalGood = getBackgroundCharacteristics('Criminal','Neutral bueno',() => 0.99);
  assert.equal(criminalGood.ideals, 'Redención');
});

test('generador de características: usa el trasfondo y el alineamiento actuales sin sobrescribir campos por sí solo', () => {
  assert.equal(getBackgroundCharacteristics('Trasfondo inexistente','Neutral'), null);
  assert.equal(getBackgroundCharacteristics('Criminal','Alineamiento inexistente'), null);
  const first = getBackgroundCharacteristics('Criminal','Neutral',() => 0);
  const second = getBackgroundCharacteristics('Noble','Neutral',() => 0);
  assert.notEqual(first.bonds, second.bonds);
  assert.match(app, /function builderGenerateBackgroundCharacteristics\(\)/);
  assert.match(app, /on:click=\{builderGenerateBackgroundCharacteristics\}/);
  assert.match(app, /builderData\.personality = generated\.personality/);
  assert.match(app, /bind:value=\{builderData\.personality\}/);
  assert.match(app, /bind:value=\{builderData\.ideals\}/);
  assert.match(app, /bind:value=\{builderData\.bonds\}/);
  assert.match(app, /bind:value=\{builderData\.flaws\}/);
});
