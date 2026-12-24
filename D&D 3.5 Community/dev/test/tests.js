'use strict';
/* Casos de teste das regras D&D 3.5 implementadas nos sheet workers. */

const mock = require('./mock-roll20.js');
const PFSkills = require('../src/PFSkills.js');
const PFSize = require('../src/PFSize.js');
const PFSpellOptions = require('../src/PFSpellOptions.js');
const PFPsionics = require('../src/PFPsionics.js');
require('../src/PFClassRaceGrid.js'); // registra os handlers do grid de classes

let passes = 0;
let failures = 0;

function eq(actual, expected, msg) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passes++;
    console.log('  ok   ' + msg);
  } else {
    failures++;
    console.log('  FAIL ' + msg + '  esperado=' + JSON.stringify(expected) + '  obtido=' + JSON.stringify(actual));
  }
}

function test(name, fn) {
  console.log('\n# ' + name);
  mock.reset({});
  try {
    fn();
  } catch (e) {
    failures++;
    console.log('  FAIL excecao: ' + (e && e.stack ? e.stack : e));
  }
}

const GLOBALS = {
  'acp': 0, 'size_skill': 0, 'Phys-skills-cond': 0, 'checks-cond': 0,
  'buff_Check-total': 0, 'buff_check_skills-total': 0,
  'buff_STR_skills-total': 0, 'buff_DEX_skills-total': 0, 'buff_CON_skills-total': 0,
  'buff_INT_skills-total': 0, 'buff_WIS_skills-total': 0, 'buff_CHA_skills-total': 0,
};

function skillAttrs(skill, points, cs, ability, abilityVal, extra) {
  return Object.assign({}, GLOBALS, {
    'level': 5,
    [skill + '-ranks']: points,
    [skill + '-cs']: cs,
    [skill + '-ability']: ability,
    [ability]: abilityVal,
  }, extra || {});
}

function run() {
  test('class skill: 4 pontos = 4 ranks, sem +3 de class skill, max = nivel+3', () => {
    mock.reset(skillAttrs('Appraise', 4, 1, 'INT-mod', 2));
    PFSkills.updateSkillAsync('Appraise');
    eq(mock.state.writes['Appraise'], 6, 'total = 4 ranks + INT 2');
    eq(mock.state.writes['Appraise-maxranks'], 8, 'max ranks = 5 + 3');
  });

  test('cross-class: 5 pontos = 2 ranks (meio rank nao conta), max = metade', () => {
    mock.reset(skillAttrs('Appraise', 5, 0, 'INT-mod', 2));
    PFSkills.updateSkillAsync('Appraise');
    eq(mock.state.writes['Appraise'], 4, 'total = floor(2.5) + 2');
    eq(mock.state.writes['Appraise-maxranks'], 4, 'max = (5+3)/2');
  });

  test('ACP so nas pericias da lista (Swim sim, Open Lock nao)', () => {
    mock.reset(skillAttrs('Swim', 3, 1, 'STR-mod', 4, {'acp': -4}));
    PFSkills.updateSkillAsync('Swim');
    eq(mock.state.writes['Swim'], 3, 'Swim = 3 ranks + STR 4 - ACP 4');
    mock.reset(skillAttrs('Open-Lock', 2, 1, 'DEX-mod', 3, {'acp': -4}));
    PFSkills.updateSkillAsync('Open-Lock');
    eq(mock.state.writes['Open-Lock'], 5, 'Open Lock = 2 + DEX 3 (sem ACP)');
  });

  test('Hide usa modificador de tamanho; as demais nao', () => {
    mock.reset(skillAttrs('Hide', 2, 1, 'DEX-mod', 1, {'size_skill': 4}));
    PFSkills.updateSkillAsync('Hide');
    eq(mock.state.writes['Hide'], 7, 'Hide = 2 + DEX 1 + tamanho 4');
    mock.reset(skillAttrs('Spot', 2, 1, 'WIS-mod', 1, {'size_skill': 4}));
    PFSkills.updateSkillAsync('Spot');
    eq(mock.state.writes['Spot'], 3, 'Spot ignora tamanho');
  });

  test('sinergia: 5+ ranks em Tumble da +2 em Balance e Jump', () => {
    mock.reset(Object.assign(skillAttrs('Balance', 4, 1, 'DEX-mod', 1), {'Tumble-ranks': 5, 'Tumble-cs': 1}));
    PFSkills.updateSkillAsync('Balance');
    eq(mock.state.writes['Balance-synergy'], 2, 'sinergia Balance = +2');
    eq(mock.state.writes['Balance'], 7, 'total Balance = 4 + DEX 1 + 2');
    mock.reset(Object.assign(skillAttrs('Balance', 4, 1, 'DEX-mod', 1), {'Tumble-ranks': 4, 'Tumble-cs': 1}));
    PFSkills.updateSkillAsync('Balance');
    eq(mock.state.writes['Balance-synergy'] || 0, 0, 'com 4 ranks nao ha sinergia (sem escrita = 0)');
  });

  test('pool: rogue 1 com INT 10 = 8 + 3x8 = 32; humano +4; level 2 dobra', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1, 'Max-Skill-Ranks-mod': 0});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 32, 'nivel 1: 8 + 24');
    eq(mock.state.writes['INT-perm-mod'] || 0, 0, 'INT 10 -> mod 0 (sem escrita = 0)');

    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1, 'is_human': 1});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 36, 'humano: +4 no 1o nivel');

    mock.reset({'class-0-skill': 8, 'class-0-level': 2, 'INT-base': 10, 'first-class': 0, 'level': 2});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 40, 'nivel 2: 16 + 24');

    mock.reset({'class-0-skill': 2, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 8, 'minimo 1 por nivel: wizard (2) = 2 + 6');
  });

  test('pool: mudancas feitas pelo jogador recalculam (INT 14, 1 nivel, 2 skills/lvl)', () => {
    mock.reset({'class-0-skill': 2, 'class-0-level': 1, 'INT-base': 14, 'first-class': 0, 'level': 1});
    mock.fire('change:INT-base', 'player');
    eq(mock.state.writes['Max-Skill-Ranks'], 16, '(2+2) + 3x(2+2) = 16');
    mock.reset({'class-0-skill': 2, 'class-0-level': 1, 'INT-base': 14, 'first-class': 0, 'level': 1, 'is_human': 1});
    mock.fire('change:is_human', 'player');
    eq(mock.state.writes['Max-Skill-Ranks'], 20, 'humano nivel 1: 16 + 4');
  });

  test('cabecalho mostra todas as classes com nivel', () => {
    mock.reset({'class-0-name': 'Fighter', 'class-0-level': 5, 'class-1-name': 'Wizard', 'class-1-level': 2, 'class-2-level': 0});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['class-display'], 'Fighter 5 / Wizard 2', 'junta nome e nivel das classes ativas');
  });

  test('max ranks por pericia recalcula quando o nivel muda', () => {
    mock.reset({'level': 1, 'Balance-cs': 1, 'Tumble-cs': 0});
    mock.fire('change:level', 'sheetworker');
    eq(mock.state.writes['Balance-maxranks'], 4, 'classe: nivel+3');
    eq(mock.state.writes['Tumble-maxranks'], 2, 'cross: (nivel+3)/2');
  });

  test('contadores de linhas opcionais: default 0 quando vazios, escolha preservada', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['craft_num_show'], 0, 'vazio -> 0');
    eq(mock.state.writes['craft-row-1-show'], 0, 'nenhuma linha visivel');
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1, 'craft_num_show': 3});
    mock.fire('change:craft_num_show', 'player');
    eq(mock.state.writes['craft_num_show'], undefined, 'valor escolhido nao e sobrescrito');
    eq(mock.state.writes['craft-row-3-show'], 1, '3 linhas visiveis');
    eq(mock.state.writes['craft-row-4-show'], 0, '4a linha oculta');
  });

  test('pool usa INT permanente (inherent conta, buff nao)', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'INT-inherent': 2, 'INT-enhance': 6, 'first-class': 0, 'level': 1});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['INT-perm-mod'], 1, 'INT 12 -> +1 (enhance fora)');
    eq(mock.state.writes['Max-Skill-Ranks'], 36, '1x9 + 3x9 = 36');
  });

  test('grapple: tamanho 3.5 = 4x o de CA (Large +4, Small -4, Medium 0)', () => {
    let setter = {};
    PFSize.setSizeFromString('large', setter);
    eq(setter['Grapple-size'], 4, 'Large -> +4');
    setter = {};
    PFSize.setSizeFromString('small', setter);
    eq(setter['Grapple-size'], -4, 'Small -> -4');
    setter = {};
    PFSize.setSizeFromString('medium', setter);
    eq(setter['Grapple-size'], 0, 'Medium -> 0');
  });

  test('conjuracao defensiva: DC = 15 + nivel da magia', () => {
    const id = 'abc';
    const prefix = 'repeating_spells_' + id + '_'; // getRepeatingIDStr(id) = id + '_'
    const rowValues = {
      [prefix + 'spell_level']: 2,
      [prefix + 'slot']: 2,
      [prefix + 'spellclass_number']: 0,
      [prefix + 'casterlevel']: 5,
      [prefix + 'Concentration-mod']: 8,
      [prefix + 'Concentration_misc']: 0,
      [prefix + 'CL_misc']: 0,
      [prefix + 'SP-mod']: 0,
      [prefix + 'SP_misc']: 0,
    };
    const toggles = {'Concentration': 8, 'showdc': 1, 'showconcentration': 1, 'showcasterlevel': 1};
    const text = PFSpellOptions.getOptionText(id, null, toggles, rowValues);
    eq(text.indexOf('cast_defDC=[[ 17 ]]') >= 0, true, 'magia de nivel 2 -> DC 17');
  });

  test('penalidade de XP 3.5 (multiclasse)', () => {
    mock.reset({'class-favored': 'Wizard', 'class-0-name': 'Wizard', 'class-0-level': 3, 'class-1-name': 'Fighter', 'class-1-level': 1});
    mock.fire('change:class-favored');
    eq(mock.state.writes['xp-penalty'], '-20% XP', 'Fighter 2 niveis atras -> -20%');
    mock.reset({'class-favored': 'Wizard', 'class-0-name': 'Wizard', 'class-0-level': 3, 'class-1-name': 'Fighter', 'class-1-level': 2});
    mock.fire('change:class-favored');
    eq(mock.state.writes['xp-penalty'], undefined, '1 nivel de diferenca -> sem penalidade');
    mock.reset({'class-favored': 'Wizard', 'class-0-name': 'Wizard', 'class-0-level': 3, 'class-1-name': 'Fighter', 'class-1-level': 1});
    mock.fire('change:class-1-level');
    eq(mock.state.writes['xp-penalty'], '-20% XP', 'dispara ao mudar nivel de classe');
  });

  test('sinergia: fontes empilham (Diplomacy por Bluff, Sense Motive e Knowledge-Nobility)', () => {
    mock.reset(Object.assign(skillAttrs('Diplomacy', 0, 1, 'CHA-mod', 2), {
      'Bluff-ranks': 5, 'Bluff-cs': 1,
      'Sense-Motive-ranks': 5, 'Sense-Motive-cs': 1,
      'Knowledge-Nobility-Royalty-ranks': 5, 'Knowledge-Nobility-Royalty-cs': 1,
    }));
    PFSkills.updateSkillAsync('Diplomacy');
    eq(mock.state.writes['Diplomacy-synergy'], 6, 'tres fontes = +6');
  });

  test('sinergia: fonte cross-class precisa de 10 pontos (=5 ranks)', () => {
    mock.reset(Object.assign(skillAttrs('Balance', 0, 1, 'DEX-mod', 0), {'Tumble-ranks': 9, 'Tumble-cs': 0}));
    PFSkills.updateSkillAsync('Balance');
    eq(mock.state.writes['Balance-synergy'] || 0, 0, '9 pts cross = 4 ranks: sem sinergia');
    mock.reset(Object.assign(skillAttrs('Balance', 0, 1, 'DEX-mod', 0), {'Tumble-ranks': 10, 'Tumble-cs': 0}));
    PFSkills.updateSkillAsync('Balance');
    eq(mock.state.writes['Balance-synergy'], 2, '10 pts cross = 5 ranks: +2');
  });

  test('sinergia cadeia reversa: Survival da +2 em Knowledge (Nature)', () => {
    mock.reset(Object.assign(skillAttrs('Knowledge-Nature', 2, 1, 'INT-mod', 1), {'Survival-ranks': 5, 'Survival-cs': 1}));
    PFSkills.updateSkillAsync('Knowledge-Nature');
    eq(mock.state.writes['Knowledge-Nature-synergy'], 2, 'Survival -> Knowledge (Nature)');
  });

  test('untrained: ReqTrain sem pontos marca a macro, mas nao zera o total', () => {
    mock.reset(skillAttrs('Open-Lock', 0, 1, 'DEX-mod', 3, {'Open-Lock-ReqTrain': 1}));
    PFSkills.updateSkillAsync('Open-Lock');
    eq(mock.state.writes['Open-Lock-ut'], '{{untrained=1}}', 'flag untrained');
    eq(mock.state.writes['Open-Lock'], 3, 'total continua = DEX');
  });

  test('coluna Trait nao existe mais: -trait nao entra no total', () => {
    mock.reset(skillAttrs('Appraise', 2, 1, 'INT-mod', 1, {'Appraise-trait': 5}));
    PFSkills.updateSkillAsync('Appraise');
    eq(mock.state.writes['Appraise'], 3, '2 + INT 1 (trait ignorado)');
  });

  test('buffs por habilidade e condicoes globais entram no total', () => {
    mock.reset(skillAttrs('Appraise', 2, 1, 'INT-mod', 1, {'buff_INT_skills-total': 3, 'checks-cond': -2, 'buff_Check-total': 1}));
    PFSkills.updateSkillAsync('Appraise');
    eq(mock.state.writes['Appraise'], 5, '2 + 1 + 3 - 2 + 1');
  });

  test('maximo em ranks fraciona: nivel 2 cross = 2.5', () => {
    mock.reset(skillAttrs('Appraise', 0, 0, 'INT-mod', 0, {'level': 2}));
    PFSkills.updateSkillAsync('Appraise');
    eq(mock.state.writes['Appraise-maxranks'], 2.5, '(2+3)/2 sem arredondar');
  });

  test('pool multiclasse: rogue 1 + wizard 2 (x4 so na primeira)', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'class-1-skill': 2, 'class-1-level': 2, 'INT-base': 10, 'first-class': 0, 'level': 3});
    mock.fire('change:class-1-level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 36, '8 + 3x8 + 2x2 = 36');
  });

  test('pool: x4 segue a classe marcada como 1a (first-class)', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'class-1-skill': 2, 'class-1-level': 2, 'INT-base': 10, 'first-class': 1, 'level': 3});
    mock.fire('change:first-class', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 18, '8 + 4 + 3x2 = 18');
  });

  test('pool: INT negativa respeita o minimo 1 por nivel', () => {
    mock.reset({'class-0-skill': 2, 'class-0-level': 2, 'INT-base': 6, 'first-class': 0, 'level': 2});
    mock.fire('change:class-0-level', 'sheetworker');
    eq(mock.state.writes['INT-perm-mod'], -2, 'INT 6 -> -2');
    eq(mock.state.writes['Max-Skill-Ranks'], 5, '2 niveis: 2x1 + 3x1 = 5');
  });

  test('pool: minimo do total = nivel mesmo sem classes', () => {
    mock.reset({'level': 10, 'INT-base': 10});
    mock.fire('change:level', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 10, 'minimo 10 pontos no nivel 10');
  });

  test('pool: ajuste manual Max-Skill-Ranks-mod soma', () => {
    mock.reset({'class-0-skill': 8, 'class-0-level': 1, 'INT-base': 10, 'first-class': 0, 'level': 1, 'Max-Skill-Ranks-mod': 5});
    mock.fire('change:max-skill-ranks-mod', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 37, '32 + 5');
  });

  test('pool NPC: HD racial com minimo por HD', () => {
    mock.reset({'npc-skill': 4, 'npc-hd-num': 2, 'level': 0, 'INT-base': 10});
    mock.fire('change:npc-hd-num', 'sheetworker');
    eq(mock.state.writes['Max-Skill-Ranks'], 8, '2 HD x 4');
  });

  test('pontos gastos e restantes', () => {
    mock.reset({'Max-Skill-Ranks': 32, 'Appraise-ranks': 4, 'Tumble-ranks': 5, 'Speak-Language-ranks': 1});
    PFSkills.updateSkillPointsSpent();
    eq(mock.state.writes['Total-Skill-Ranks'], 10, 'soma das linhas');
    eq(mock.state.writes['Skill-Ranks-Remaining'], 22, '32 - 10');
  });

  test('penalidade de XP: favorecida atras nao penaliza; nomes sem distincao de caixa', () => {
    mock.reset({'class-favored': 'wizard', 'class-0-name': 'Wizard', 'class-0-level': 1, 'class-1-name': 'Fighter', 'class-1-level': 5});
    mock.fire('change:class-favored');
    eq(mock.state.writes['xp-penalty'], undefined, 'favorecida 2 atras da maior nao penaliza');
    mock.reset({'class-favored': '', 'class-0-name': 'Wizard', 'class-0-level': 3, 'class-1-name': 'Fighter', 'class-1-level': 1});
    mock.fire('change:class-favored');
    eq(mock.state.writes['xp-penalty'], undefined, 'sem favorecida marcada nao ha calculo');
  });

  test('psionico: PP total = base + bonus (mod x ML / 2) e restantes', () => {
    mock.state.sections = {};
    mock.reset({'psionic-pp-base': 2, 'psionic-ml': 5, 'psionic-ability': 'INT-mod', 'INT-mod': 2, 'psionic-pp-misc': 3});
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-bonus'], 5, 'bonus = floor(2 x 5 / 2)');
    eq(mock.state.writes['psionic-pp-total'], 7, 'total = 2 + 5');
    eq(mock.state.writes['psionic-pp-spent'], 3, 'gastos = ajuste manual (sem powers)');
    eq(mock.state.writes['psionic-pp-remaining'], 4, 'restantes = 7 - 3');
  });

  test('psionico: gastos automaticos = misc + soma(usados x custo base + aug PP gasto)', () => {
    mock.state.sections = {powers: ['aaa', 'bbb']};
    mock.reset({
      'psionic-pp-base': 20, 'psionic-ml': 0, 'psionic-pp-misc': 1,
      'repeating_powers_aaa_power-used': 2, 'repeating_powers_aaa_power-pp-cost': 3, 'repeating_powers_aaa_power-augment-cost': 1, 'repeating_powers_aaa_power-aug-pp-spent': 2,
      'repeating_powers_bbb_power-used': 1, 'repeating_powers_bbb_power-pp-cost': 2, 'repeating_powers_bbb_power-augment-cost': 0, 'repeating_powers_bbb_power-aug-pp-spent': 0,
    });
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-spent'], 11, 'misc 1 + (2x3 + 2) + 1x2');
    eq(mock.state.writes['psionic-pp-remaining'], 9, '20 - 11');
    mock.state.sections = {};
  });

  test('psionico: augments variados na mesma power somam no Aug PP Spent', () => {
    mock.state.sections = {powers: ['ccc']};
    mock.reset({
      'psionic-pp-base': 20, 'psionic-ml': 0, 'psionic-pp-misc': 0,
      'repeating_powers_ccc_power-used': 3, 'repeating_powers_ccc_power-pp-cost': 3, 'repeating_powers_ccc_power-augment-cost': 2, 'repeating_powers_ccc_power-aug-pp-spent': 6,
    });
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-spent'], 15, '3 manifestacoes x base 3 + extras 2+4+0');
    eq(mock.state.writes['psionic-pp-remaining'], 5, '20 - 15');
    mock.state.sections = {};
  });

  test('psionico: linha antiga sem Aug PP Spent e migrada do total legado', () => {
    mock.state.sections = {powers: ['ddd']};
    mock.reset({
      'psionic-pp-base': 20, 'psionic-ml': 0, 'psionic-pp-misc': 0,
      'repeating_powers_ddd_power-used': 2, 'repeating_powers_ddd_power-pp-cost': 3, 'repeating_powers_ddd_power-augment-cost': 1,
    });
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-spent'], 8, 'total legado 2x(3+1) preservado');
    eq(mock.state.writes['repeating_powers_ddd_power-aug-pp-spent'], 2, 'migracao grava usados x augment');
    mock.state.sections = {};
  });

  test('psionico: resumo de powers conhecidas por nivel', () => {
    mock.state.sections = {powers: ['a', 'b', 'c', 'd']};
    mock.reset({
      'repeating_powers_a_power-level': 1, 'repeating_powers_b_power-level': 1,
      'repeating_powers_c_power-level': 0, 'repeating_powers_d_power-level': 5,
    });
    PFPsionics.updatePowersSummary();
    eq(mock.state.writes['psionic-powers-known-1'], 3, '2 powers nivel 1 + legado 0->1');
    eq(mock.state.writes['psionic-powers-known-3'], undefined, 'nenhuma power de nivel 3');
    eq(mock.state.writes['psionic-powers-known-5'], 1, '1 de nivel 5');
    eq(mock.state.writes['psionic-powers-known-0'], undefined, 'sem contador de nivel 0');
    mock.state.sections = {};
  });

  test('psionico: resumo por nivel inclui a DC base (helper unico)', () => {
    mock.state.sections = {powers: ['a']};
    mock.reset({'repeating_powers_a_power-level': 2, 'psionic-ability': 'INT-mod', 'INT-mod': 2, 'psionic-savedc-misc': 1, 'psionic-savedc-buff': 0});
    PFPsionics.updatePowersSummary();
    eq(mock.state.writes['psionic-power-dc-2'], 15, '10 + 2 + 2 + 1');
    eq(mock.state.writes['psionic-powers-known-2'], 1, '1 power de nivel 2');
    mock.state.sections = {};
  });

  test('psionico: mudanca de INT-mod atualiza a DC do resumo', () => {
    mock.state.sections = {powers: ['a']};
    mock.reset({'repeating_powers_a_power-level': 1, 'psionic-ability': 'INT-mod', 'INT-mod': 0});
    mock.fire('change:INT-mod', 'sheetworker');
    eq(mock.state.writes['psionic-power-dc-1'], 11, '10 + 1 + 0 apos mudanca de INT-mod');
    mock.state.sections = {};
  });

  test('psionico: custo PP pela tabela SRD (2*nivel-1) e gasto', () => {
    mock.state.sections = {powers: ['a', 'b']};
    mock.reset({
      'psionic-pp-base': 20, 'psionic-ml': 5, 'psionic-ability': 'INT-mod', 'INT-mod': 0, 'psionic-pp-misc': 0,
      'repeating_powers_a_power-level': 2, 'repeating_powers_a_power-pp-cost': 3, 'repeating_powers_a_power-augment-cost': 1, 'repeating_powers_a_power-used': 2,
      'repeating_powers_b_power-level': 3, 'repeating_powers_b_power-pp-cost': 5, 'repeating_powers_b_power-augment-cost': 0, 'repeating_powers_b_power-used': 1,
    });
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-spent'], 13, '2*(3+1) + 1*5 = 13');
    eq(mock.state.writes['psionic-pp-remaining'], 7, '20 - 13');
    mock.state.sections = {};
  });

  test('psionico: PP bonus nunca negativo e usa a habilidade escolhida', () => {
    mock.reset({'psionic-pp-base': 0, 'psionic-ml': 4, 'psionic-ability': 'WIS-mod', 'WIS-mod': -1, 'INT-mod': 5});
    PFPsionics.updatePP();
    eq(mock.state.writes['psionic-pp-bonus'] || 0, 0, 'mod negativo -> 0 (usa WIS, nao INT; sem escrita = 0)');
    eq(mock.state.writes['psionic-pp-total'] || 0, 0, 'total 0 (sem escrita = 0)');
  });

  test('psionico: DC da power = 10 + nivel + mod, com macro gerada', () => {
    mock.reset({
      'psionic-ability': 'INT-mod', 'INT-mod': 2, 'psionic-class-name': 'Psion',
      'repeating_powers_abc_': undefined,
      'repeating_powers_abc_power-level': 3,
      'repeating_powers_abc_power-name': 'Mind Thrust',
      'repeating_powers_abc_power-pp-cost': 3,
      'repeating_powers_abc_power-augment': '',
      'repeating_powers_abc_power-description': '',
    });
    PFPsionics.updatePowerDC('abc');
    eq(mock.state.writes['repeating_powers_abc_power-dc'], 15, '10 + 3 + 2');
    eq(mock.state.writes['repeating_powers_abc_power-level-r'], '3', 'espelho do nivel para o filtro de lista');
    eq(/\{template:pf_spell\}/.test(mock.state.writes['repeating_powers_abc_power-macro']), true, 'usa o template pf_spell');
    eq(/\{\{dc=15\}\}/.test(mock.state.writes['repeating_powers_abc_power-macro']), true, 'macro contem DC 15');
  });

  test('psionico: macro da power inclui os campos de catalogo', () => {
    mock.reset({
      'psionic-ability': 'INT-mod', 'INT-mod': 2, 'psionic-class-name': 'Psion',
      'repeating_powers_abc_power-level': 2,
      'repeating_powers_abc_power-name': 'Mind Thrust',
      'repeating_powers_abc_power-discipline': 'Telepathy',
      'repeating_powers_abc_power-pr': 'Yes',
      'repeating_powers_abc_power-save': 'Will half',
      'repeating_powers_abc_power-range-pick': 'close',
      'repeating_powers_abc_power-range': '35 ft.',
      'repeating_powers_abc_power-targets': 'One creature',
      'repeating_powers_abc_power-duration': 'Instantaneous',
      'repeating_powers_abc_power-cast-time': '1 standard action',
      'repeating_powers_abc_power-display': 'Mental',
    });
    PFPsionics.updatePowerDC('abc');
    const m = mock.state.writes['repeating_powers_abc_power-macro'];
    eq(/{{school=Telepathy}}/.test(m), true, 'discipline na macro via school');
    eq(/{{sr=Yes}}/.test(m), true, 'PR na macro via sr');
    eq(/{{saving_throw=Will half}}/.test(m), true, 'save na macro');
    eq(/{{range=35 ft\.}} {{close=true}}/.test(m), true, 'range + flag close');
    eq(/{{targets=One creature}}/.test(m), true, 'targets na macro');
    eq(/{{duration=Instantaneous}}/.test(m), true, 'duration na macro');
    eq(/{{casting_time=1 standard action}}/.test(m), true, 'manifesting time na macro via casting_time');
    eq(/PP Cost:\*\* 3 \(3\)/.test(m), true, 'PP Cost = 3 (nivel 2 pela tabela SRD)');
  });

  test('psionico: PP Cost na macro soma augment ao custo base SRD', () => {
    mock.reset({'psionic-ability': 'INT-mod', 'INT-mod': 0, 'repeating_powers_abc_power-level': 2, 'repeating_powers_abc_power-augment-cost': 2});
    PFPsionics.updatePowerDC('abc');
    const m = mock.state.writes['repeating_powers_abc_power-macro'];
    eq(/PP Cost:\*\* 5 \(3 \+ 2 Aug\)/.test(m), true, 'custo total 3 + 2 Aug');
    eq(mock.state.writes['repeating_powers_abc_power-pp-cost'], 3, 'PP base continua 3');
  });

  test('psionico: campos de catalogo vazios nao geram linhas quebradas', () => {
    mock.reset({'psionic-ability': 'INT-mod', 'INT-mod': 0, 'repeating_powers_abc_power-level': 1, 'repeating_powers_abc_power-name': 'Empty'});
    PFPsionics.updatePowerDC('abc');
    const m = mock.state.writes['repeating_powers_abc_power-macro'];
    eq(/{{school=/.test(m), false, 'sem discipline vazia');
    eq(/{{sr=/.test(m), false, 'sem PR vazia');
    eq(/{{range=/.test(m), false, 'sem range vazio');
    eq(/{{saving_throw=/.test(m), false, 'sem save vazio');
  });

  test('psionico: ranges = Close 25+5/2 niveis, Medium 100+10/nivel, Long 400+40/nivel', () => {
    mock.reset({'psionic-ml': 10});
    PFPsionics.updateRanges();
    eq(mock.state.writes['psionic-close'], 50, 'ML 10 -> Close 50');
    eq(mock.state.writes['psionic-medium'], 200, 'ML 10 -> Medium 200');
    eq(mock.state.writes['psionic-long'], 800, 'ML 10 -> Long 800');
    mock.reset({'psionic-ml': 10, 'use_metrics': 1});
    PFPsionics.updateRanges();
    eq(mock.state.writes['psionic-close'], 15, '50 ft -> 15 m');
    eq(mock.state.writes['psionic-medium'], 61, '200 ft -> 61 m');
    eq(mock.state.writes['psionic-long'], 244, '800 ft -> 244 m');
  });

  test('psionico: modificadores e range numerico da power', () => {
    mock.reset({
      'psionic-ability': 'INT-mod', 'INT-mod': 2, 'psionic-ml': 10,
      'repeating_powers_abc_power-level': 3, 'repeating_powers_abc_power-name': 'X',
      'repeating_powers_abc_power-dc-mod': 2, 'repeating_powers_abc_power-ml-mod': 2,
      'repeating_powers_abc_power-range-pick': 'close',
    });
    PFPsionics.updatePowerDC('abc');
    eq(mock.state.writes['repeating_powers_abc_power-dc'], 17, '10 + 3 + 2 + dc-mod 2');
    eq(mock.state.writes['repeating_powers_abc_power-range-numeric'], 55, 'ML 10+2 -> Close 55');
    eq(/{{range=55}} {{close=true}}/.test(mock.state.writes['repeating_powers_abc_power-macro']), true, 'range numerico na macro');
    eq(mock.state.writes['repeating_powers_abc_power-pp-cost'], 5, 'PP tabela SRD: nivel 3 -> 5');
  });

  test('psionico: range nao-distancia nao gera distancia', () => {
    mock.reset({'psionic-ml': 10, 'repeating_powers_abc_power-level': 1, 'repeating_powers_abc_power-name': 'P', 'repeating_powers_abc_power-range-pick': 'personal'});
    PFPsionics.updatePowerDC('abc');
    eq(mock.state.writes['repeating_powers_abc_power-range-numeric'], undefined, 'personal -> 0, sem escrita');
    eq(/{{personal=true}}/.test(mock.state.writes['repeating_powers_abc_power-macro']), true, 'flag personal na macro');
  });

  test('psionico: range numerico com use_metrics', () => {
    mock.reset({'psionic-ml': 10, 'use_metrics': 1, 'repeating_powers_abc_power-level': 1, 'repeating_powers_abc_power-name': 'M', 'repeating_powers_abc_power-range-pick': 'medium'});
    PFPsionics.updatePowerDC('abc');
    eq(mock.state.writes['repeating_powers_abc_power-range-numeric'], 61, 'Medium 200 ft -> 61 m');
  });

  test('psionico: ataque/dano da power entram na macro sem tocar em DC', () => {
    mock.reset({
      'psionic-ability': 'INT-mod', 'INT-mod': 2,
      'repeating_powers_abc_power-level': 2, 'repeating_powers_abc_power-name': 'Energy Ray',
      'repeating_powers_abc_power-attack-macro': '[[1d20+5]]',
      'repeating_powers_abc_power-damage-macro': '[[1d6+2]]',
      'repeating_powers_abc_power-damage-type': 'fire',
    });
    PFPsionics.updatePowerDC('abc');
    const m = mock.state.writes['repeating_powers_abc_power-macro'];
    eq(m.indexOf('{{attack=[[1d20+5]]}}') >= 0, true, 'attack na macro');
    eq(m.indexOf('{{damage=[[1d6+2]]}}') >= 0, true, 'damage na macro');
    eq(m.indexOf('{{type=fire}}') >= 0, true, 'tipo de dano na macro');
    eq(mock.state.writes['repeating_powers_abc_power-dc'], 14, 'DC inalterada (10+2+2)');
  });

  test('psionico: power sem dano nao emite linhas de ataque/dano', () => {
    mock.reset({'psionic-ability': 'INT-mod', 'INT-mod': 0, 'repeating_powers_abc_power-level': 1, 'repeating_powers_abc_power-name': 'Detect Psionics'});
    PFPsionics.updatePowerDC('abc');
    const m = mock.state.writes['repeating_powers_abc_power-macro'];
    eq(m.indexOf('{{attack=') === -1, true, 'sem attack');
    eq(m.indexOf('{{damage=') === -1, true, 'sem damage');
    eq(m.indexOf('{{type=') === -1, true, 'sem type');
  });

  test('psionico: penetracao de poder com fallback para vazio/NaN', () => {
    mock.reset({'psionic-sp-misc': '', 'psionic-sp-total': 5});
    PFPsionics.updatePowerPen();
    eq(mock.state.writes['psionic-sp-total'], 0, 'vazio -> 0');
    mock.reset({'psionic-sp-misc': 'abc', 'psionic-sp-total': 5});
    PFPsionics.updatePowerPen();
    eq(mock.state.writes['psionic-sp-total'], 0, 'NaN -> 0');
    mock.reset({'psionic-sp-misc': '3', 'psionic-sp-total': 0});
    PFPsionics.updatePowerPen();
    eq(mock.state.writes['psionic-sp-total'], 3, '3 -> 3');
    mock.reset({'psionic-sp-misc': '3', 'psionic-sp-total': 3});
    PFPsionics.updatePowerPen();
    eq(mock.state.writes['psionic-sp-total'], undefined, 'sem escrita quando igual');
  });

  console.log('\n=================================');
  console.log(`${passes} ok, ${failures} falha(s)`);
  if (failures) {
    process.exitCode = 1;
  }
}

module.exports = {run: run};
