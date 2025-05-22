const fs = require("fs/promises");

(async () => {
  const FILE = "custom_cards.csv";

  const records = [];

  // Helper to push records
  function add({ category, order, name, atk = "", def = "", level = "", type, other = "", effect }) {
    records.push({ category, order, name, atk, def, level, type, other, effect });
  }

  // ------------------------------------------------------------
  // MONSTER CARDS (40)
  // ------------------------------------------------------------
  const monsters = [
    [1, "opium toy soldier", 450, 600, 2, "(Flip) Destroys 1 monster on the Field when flipped."],
    [2, "baby alien monk", 500, 500, 2, "(Flip) Draw 1 card from the Deck."],
    [3, "novice sorceress", 500, 500, 3, "If Tributed, draw 1 card."],
    [4, "elly e-girl", 800, 800, 3, "When destroyed, you gain 1000 LP."],
    [5, "underground chains junkie", 800, 1200, 3, "You can pay 500 LP to draw 1 card."],
    [6, "savage shaman", 1000, 1000, 3, "If sent to the Graveyard, add a monster (ATK ≤1500) from Deck to hand."],
    [7, "dimensional bear", 1000, 1200, 3, "When destroyed, add 1 monster from Graveyard to hand."],
    [8, "nerd slave", 1200, 2000, 4, "– (Normal Monster) –", "Normal Monster"],
    [9, "cracked zombie", 1200, 800, 3, "When it destroys a monster by battle, you gain 500 LP."],
    [10, "baby carabiner", 1300, 700, 3, "Can attack directly; damage dealt is halved."],
    [11, "Archangel Bowie", 1300, 700, 3, "(Flip) Destroys 1 monster on the Field when flipped."],
    [12, "forest giant spirit", 1300, 900, 3, "You can discard it to negate a direct attack."],
    [13, "neuroniric agent", 1400, 1500, 4, "When summoned, you may draw 1 card."],
    [14, "celestial sergent", 1400, 1300, 4, "– (Normal Monster) –", "Normal Monster"],
    [15, "chieftain of the time", 1700, 1500, 4, "During your turn, you may swap its ATK and DEF until end of turn."],
    [16, "modular psico robot", 1600, 1150, 4, "Once per turn, change its battle position (ATK ↔ DEF)."],
    [17, "jav neurofighter", 1500, 1000, 4, "– (Normal Monster) –", "Normal Monster"],
    [18, "show business witch", 1600, 1300, 4, "Gains +300 ATK when a Spell Card is activated."],
    [19, "nazi sniper", 1600, 1000, 4, "Inflicts piercing damage when attacking Defense Position monsters."],
    [20, "fascist queen", 1600, 1600, 4, "All your other face-up monsters gain +200 ATK."],
    [21, "demon dragon", 1600, 1400, 4, "– (Normal Monster) –", "Normal Monster"],
    [22, "fairy goth", 1600, 1700, 4, "Once per turn, negate the effect of a Spell/Trap on the field."],
    [23, "sensitive statuine", 1600, 900, 4, "When it attacks, inflicts 300 additional damage to the opponent."],
    [24, "tony el machico", 1700, 1400, 4, "Cannot be targeted by card effects while in Defense Position."],
    [25, "roblox rioter", 1700, 1200, 4, "– (Normal Monster) –", "Normal Monster"],
    [26, "GeneJam speaker", 1700, 1000, 4, "Cannot be destroyed by battle once per turn."],
    [27, "southern monkey", 1750, 1100, 4, "– (Normal Monster) –", "Normal Monster"],
    [28, "sister comrade", 1800, 1000, 4, "Gains +200 ATK for each allied monster on the field."],
    [29, "clown", 1800, 0, 4, "– (Normal Monster) –", "Normal Monster"],
    [30, "rebel angel", 1900, 1700, 5, "When destroyed by battle, Special Summon a Level 4 or lower monster from the Graveyard."],
    [31, "frozen dragon", 1900, 1600, 5, "When it inflicts damage, the opponent cannot activate cards for the rest of the turn."],
    [32, "monk of the cult", 2000, 1500, 5, "When dealing direct damage, the opponent loses LP equal to half the damage dealt."],
    [33, "king of maranza", 2000, 0, 5, "– (Normal Monster) –", "Normal Monster"],
    [34, "mechanical dragon", 2100, 1500, 5, "Can be Special Summoned if the opponent controls a monster and you control none."],
    [35, "discord mod el dorado", 2200, 2100, 6, "If used for Tribute Summon, draw 1 card."],
    [36, "legendary hero", 2300, 2100, 6, "Once per turn, choose a monster and boost its ATK by 300 until end of turn."],
    [37, "cyber giant", 2300, 1800, 6, "– (Normal Monster) –", "Normal Monster"],
    [38, "android omega", 2500, 2000, 7, "If Special Summoned, can perform 1 additional attack per turn."],
    [39, "Butterfly Lady", 2500, 2000, 7, "If it destroys a monster by battle, it can attack again (max 2 attacks per turn)."],
    [40, "emperor dragon", 3000, 2500, 8, "– (Normal Monster) –", "Normal Monster"],
  ];
  monsters.forEach(([order, name, atk, def, level, effect, other]) => {
    add({ category: "Monster", order, name, atk, def, level, type: other ? other : "Monster", other: "", effect });
  });

  // ------------------------------------------------------------
  // SPELL CARDS (30)
  // ------------------------------------------------------------
  const spells = [
    [1, "Echo of the Front", "Continuous Spell", "Monsters gain +200 ATK while this card is active."],
    [2, "sword of the dominator", "Equip Spell", "Equip a monster to boost its ATK by 500."],
    [3, "assault forces", "Normal Spell", "Boost 1 of your monster's ATK by 500 until end of turn."],
    [4, "cursed arena", "Field Spell", "All monsters on the field gain +300 ATK while active."],
    [5, "charm of destiny", "Normal Spell", "Look at the top 2 cards of opponent's Deck, force them to discard 1."],
    [6, "strategic discovery", "Normal Spell", "Look at the top 3 cards of your Deck, add 1 to your hand, send others to Graveyard."],
    [7, "source of life", "Normal Spell", "Recover 1000 LP."],
    [8, "regenerating massage", "Normal Spell", "Recover 1500 LP."],
    [9, "nazi flames", "Normal Spell", "Inflict 800 direct damage to opponent's LP."],
    [10, "cosmic wisdom", "Normal Spell", "Draw 2 cards, then discard 1 card."],
    [11, "sacred place", "Field Spell", "Monsters gain +300 DEF; if destroyed, each monster deals 300 damage to its owner."],
    [12, "dimensional portal", "Normal Spell", "Special Summon 1 Level 3 or lower monster from your hand or Graveyard."],
    [13, "preventive machine", "Normal Spell", "Special Summon 1 monster from Deck with ATK ≤1500 (cannot attack this turn)."],
    [14, "fever dream", "Normal Spell", "Destroy 1 card; if it's a monster, inflict 300 extra damage."],
    [15, "occult rebirth", "Normal Spell", "Recover 1 monster from Graveyard (destroyed during End Phase)."],
    [16, "murderous devouring", "Normal Spell", "Destroy 1 monster controlled by opponent."],
    [17, "celestial typhoon", "Quick-Play Spell", "Destroy 1 Spell/Trap on the field."],
    [18, "epidemic tubercolosis", "Quick-Play Spell", "Set the ATK of 1 opponent's monster to 0 until end of turn."],
    [19, "silent apology", "Quick-Play Spell", "Negate a Spell/Trap activation and inflict 500 damage to opponent."],
    [20, "magical reflection", "Quick-Play Spell", "Negate and destroy an activated Spell/Trap."],
    [21, "don't be scared", "Quick-Play Spell", "When opponent declares an attack, negate it and inflict 500 direct damage."],
    [22, "invasion of the titans", "Normal Spell", "Level 7 or higher monsters gain +400 ATK until end of turn."],
    [23, "luxury week", "Quick-Play Spell", "Your cards cannot be destroyed by opponent's effects for the rest of the turn."],
    [24, "psychic glow", "Continuous Spell", "Opponent's monsters cannot attack for 2 turns."],
    [25, "sacrificial ritual", "Normal Spell", "Pay 1000 LP; opponent loses 1500 LP."],
    [26, "call to arms", "Normal Spell", "Swap ATK of your monster with DEF of opponent's monster until end of turn."],
    [27, "liminal playground", "Continuous Spell", "During opponent's turn, passive effects of monsters are negated."],
    [28, "let's gamble", "Normal Spell", "Destroys all Spells/Traps on the field; you cannot attack this turn."],
    [29, "Miraculous Resurrection", "Normal Spell", "Special Summon 1 monster from your Graveyard."],
    [30, "morbus singularity", "Normal Spell", "Destroys all monsters on the field; for each destroyed monster, each player takes 300 damage."],
  ];
  spells.forEach(([order, name, subType, effect]) => {
    add({ category: "Spell", order, name, type: subType, other: "Spell", effect });
  });

  // ------------------------------------------------------------
  // TRAP CARDS (30)
  // ------------------------------------------------------------
  const traps = [
    [1, "Unexpected Ally", "Normal Trap", "When your monster attacks, inflicts 300 extra damage."],
    [2, "poisoned food", "Normal Trap", "Inflict 700 direct damage to opponent's LP."],
    [3, "rippling Evil Eye", "Continuous Trap", "Opponent's monsters lose 300 ATK while active."],
    [4, "Go take a dump!", "Normal Trap", "Flip 1 opponent's face-up monster into face-down Defense Position."],
    [5, "seal of strength", "Normal Trap", "When your monster attacks or is attacked, it gains +500 ATK until end of turn."],
    [6, "struggle forever", "Normal Trap", "If you have no monsters and suffer a direct attack, negate it and Special Summon a Level 4 or lower monster from your hand."],
    [7, "denial of attack", "Normal Trap", "Negate the declared attack and end the Battle Phase."],
    [8, "mom take a look!", "Normal Trap", "Negate a monster's attack and reduce its ATK by 500 until end of turn."],
    [9, "frozen backroom", "Normal Trap", "Select 1 monster; it cannot attack this turn."],
    [10, "cursed castle", "Normal Trap", "Destroy 1 card; if it's a monster, it cannot attack this turn."],
    [11, "shield of the brave", "Normal Trap", "When your monster is targeted for an attack, it gains +600 DEF until end of turn."],
    [12, "hellish disco", "Normal Trap", "When a monster with ATK ≥1000 is Summoned, destroy it."],
    [13, "desperate assault", "Normal Trap", "When opponent's monster declares an attack, destroy that attacker."],
    [14, "last hope", "Normal Trap", "Immediately destroy the attacking monster at attack declaration."],
    [15, "magic cylinder", "Normal Trap", "Negate the attack and inflict damage to the opponent equal to the attacking monster's ATK."],
    [16, "infernal spider web", "Normal Trap", "When opponent's monster is Summoned, negate its effect until end of turn."],
    [17, "immediate offense", "Counter Trap", "Pay 1000 LP; negate and destroy an opponent's Spell/Trap."],
    [18, "echo of destiny", "Continuous Trap", "Each time a monster is destroyed by battle, its owner takes 200 damage."],
    [19, "inexplicable torment", "Continuous Trap", "Inflict 400 damage to opponent during each End Phase."],
    [20, "Call of the Shadows", "Normal Trap", "When your monster is destroyed in battle, add it back to your hand instead of sending it to the Graveyard."],
    [21, "tenacious soul", "Normal Trap", "When your monster is destroyed, Special Summon it in Defense Position."],
    [22, "total defense", "Normal Trap", "For the rest of the turn, your monsters cannot be destroyed by battle and you take no battle damage."],
    [23, "fog of deception", "Normal Trap", "Upon activation, negate 1 opponent's monster effect until end of turn."],
    [24, "solipsistic damage", "Continuous Trap", "If your LP fall below 3000, each battle damage you take inflicts 200 damage to your opponent."],
    [25, "Storm of Thorns", "Continuous Trap", "During each Battle Phase, all attacking monsters lose 300 ATK."],
    [26, "Veil of Deception", "Normal Trap", "Look at 1 card in opponent's hand; if it's a monster, force them to discard it."],
    [27, "relentless revenge", "Normal Trap", "When your monster is destroyed, discard 1 card to Special Summon it with half its ATK."],
    [28, "rowdy force", "Normal Trap", "When an opponent's monster attacks, destroy all Attack Position monsters they control."],
    [29, "divine justice", "Counter Trap", "Pay 1500 LP; negate and destroy a Spell/Trap activation or monster Summon."],
    [30, "chains of oblivion", "Continuous Trap", "Select 1 opponent's monster: it cannot attack and its effects are negated while this card remains on the field."],
  ];
  traps.forEach(([order, name, subType, effect]) => {
    add({ category: "Trap", order, name, type: subType, other: "Trap", effect });
  });

  // write CSV
  const lines = [
    "Category,ListOrder,Name,ATK,DEF,Level,CardType,OtherType,BriefEffect",
    ...records.map((r) =>
      [
        r.category,
        r.order,
        r.name,
        r.atk,
        r.def,
        r.level,
        r.type,
        r.other,
        `"${r.effect.replace(/"/g, '"')}"`,
      ].join(","),
    ),
  ];
  await fs.writeFile(FILE, lines.join("\n"), "utf-8");
  console.log(`✔ scritto ${FILE} con ${records.length} carte`);
})(); 