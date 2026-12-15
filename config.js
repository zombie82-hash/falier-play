// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is the loop of read prices, load a hold that is also your food, sail and gamble on the weather, then sell, fun for one chapter?
// Date: 2026-12-12
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Values marked "doc" come from design doc v2.0; the rest are guessed starting values.
const K = (value, min, max, step) => ({ value, min, max, step });
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)

  // ---- the captain (after play: pick Carlo or Elena instead of typing a name) ----
  // spec v2.1 §6: no combat stats; credit, knowledge and network for both, one trait each
  credit_start: K(15, 0, 100, 1),          // credit at the start (spec)
  elena_credit: K(35, 0, 100, 1),          // Elena's trait, the family ledger: her starting credit
  carlo_fight: K(0.15, 0, 0.5, 0.01),      // Carlo's trait, the family sword: added to the odds when he fights
  credit_interest_cut: K(0.1, 0, 0.5, 0.01),// interest share cut at credit 100 (spec: −10%), straight line from 0
  credit_per_repay: K(2, 0, 10, 1),        // credit for each 1,000 ducats of debt repaid (estimate)
  credit_patron: K(15, 0, 50, 1),          // credit lost when the patron bails you out (estimate)
  know_new_port: K(5, 0, 20, 1),           // knowledge for each first visit (spec)
  // spec v2.1 §2 partnership contracts (colleganza): the investors' money, the entrusted cargo, the settling
  inv_lady: K(1500, 0, 10000, 100),        // the lady in black: sole, generous, long terms (spec table)
  inv_rialto: K(4000, 0, 20000, 100),      // the Rialto money-changers' guild: joint, strict, short terms
  inv_rival: K(8000, 0, 30000, 100),       // the rival house of Genoa: sole, the big contract, opens at credit rival_credit
  inv_monk: K(2500, 0, 10000, 100),        // the monastery's treasurer at Ancona: sole, wheat and salt only
  term_lady: K(45, 10, 120, 5),            // days to settle (Q1 is 45, spec)
  term_rialto: K(30, 10, 120, 5),
  term_rival: K(40, 10, 120, 5),
  term_monk: K(40, 10, 120, 5),
  rialto_long: K(20, 0, 60, 5),            // the guild's longer terms from credit rialto_long_credit (spec: long contracts at 50)
  rialto_long_credit: K(50, 0, 100, 5),
  rival_credit: K(70, 0, 100, 5),          // the rival house deals only from this credit (spec: big contracts at 70)
  // spec v2.3 §2: the rival house's ships, seen through news and prices (no ship drawn on the chart)
  rival_news_chance: K(0.2, 0, 1, 0.05),   // chance, entering a port, of word that a Genoese ship has just left it
  rival_from: K(2, 0, 20, 1),              // not before this many arrivals (the first voyage is the player's own)
  rival_km_day: K(220, 80, 500, 10),       // how fast their ship goes, km a day, so its day in port is known and can be raced
  rival_km_max: K(2500, 300, 10000, 100),  // the farthest market they sail for from here
  rival_demand_cut: K(0.3, 0, 1, 0.05),    // from the day they come in, their good sells for this much less there
  rival_demand_days: K(6, 1, 20, 1),       // ... back to normal over this many days
  rival_take_quest: K(1, 0, 1, 1),         // 1: they race for Lisbon's pepper, and finish on a day shown when it is taken
  rival_quest_min: K(0.6, 0.1, 1, 0.05),   // their day, as a share of the errand's term: from
  rival_quest_max: K(0.9, 0.1, 1, 0.05),   // ... to
  limit_floor: K(0.3, 0, 1, 0.05),         // contract limit = table value x (floor + credit/100 x (1 - floor)) (spec)
  limit_net3: K(0.2, 0, 1, 0.05),          // +20% at network level 3 in the investor's city (spec)
  sole_share: K(0.25, 0, 1, 0.05),         // the merchant's share of the profit, sole contract (spec: 1/4); losses the investor's
  joint_stake: K(0.5, 0, 2, 0.05),         // joint: the merchant puts in this much of the investor's sum (spec: 1/3 of the whole)
  joint_share: K(0.5, 0, 1, 0.05),         // joint: the merchant's half of the profit ...
  joint_share_credit: K(0.05, 0, 0.2, 0.01), // ... and up to this much more at credit 100 (spec: 50% to 55%)
  settle_credit_min: K(3, 0, 20, 1),       // credit for settling in time: from this ... (spec +3~6, by the sum)
  settle_credit_max: K(6, 0, 20, 1),       // ... to this, for a sum of inv_rival or more
  settle_trust: K(12, 0, 120, 1),          // network in the investor's city for settling, in slots traded (spec §6-2's 300 of trade = 1/5 of its first level; ours is trust_per_level slots)
  late_credit: K(1, 0, 10, 1),             // credit lost each day past the term (spec)
  default_days: K(30, 5, 90, 5),           // days past the term before the contract is defaulted (spec)
  lost_cargo_credit: K(2, 0, 10, 1),       // credit lost when entrusted cargo is lost at sea (spec)
  betray_credit: K(40, 0, 100, 5),         // credit lost for running off with the contract's money (spec)
  betray_cut_off: K(2, 1, 5, 1),           // betrayals before the Rialto guild will not deal (spec)
  q1_credit: K(10, 0, 30, 1),              // Q1 "the debt of the black portrait": credit (spec)
  q1_lady_plus: K(500, 0, 3000, 100),      // ... and the lady's limit raised by this (spec)
  // spec v2.1 §3, §11: chapter 1's era. Days count from 1 March 1502 (day 0); a month is 30 days
  era_warn: K(7, 0, 30, 1),                // a whisper of every era event is heard this many days before it lands (spec §13-1)
  era_pepper: K(45, 0, 600, 5),            // 1502: Alexandria has too little pepper for the Venetian galleys (spec §11)
  era_naples: K(125, 0, 600, 5),           // July 1502: France and Spain go to war over Naples
  era_truce: K(270, 0, 600, 5),            // end of 1502: the Ottoman-Venetian truce
  era_levant: K(330, 0, 600, 5),           // early 1503, the peace terms take hold: the Levant opens again (late enough that Q4's read letter is worth ~40 days)
  era_cerignola: K(395, 0, 900, 5),        // April 1503: Cerignola, Spain wins Naples
  start_venice_spice: K(0.95, 0.5, 1.5, 0.01), // 1501: Cabral's spices reach Lisbon; Venice's spice sells lower from the start (spec)
  war_ionian: K(1.5, 1, 3, 0.1),           // Ionian risk until the truce (spec: Zonchio, x1.5)
  war_tyr: K(1.3, 1, 3, 0.1),              // Tyrrhenian risk while Naples is fought over (spec)
  pepper_alex: K(1.3, 0.5, 3, 0.05),       // spice at Alexandria during the shortage
  pepper_venice: K(1.15, 0.5, 3, 0.05),    // ... and at Venice
  levant_alex: K(0.85, 0.3, 2, 0.05),      // spice at Alexandria once the Levant opens again
  war_wheat: K(1.35, 1, 3, 0.05),          // grain at Naples in the war (spec: demand up)
  war_wine: K(1.2, 1, 3, 0.05),            // wine at Naples in the war
  // Q2 (grain for an army) and Q4 (the truce letter), spec §12
  q2_need: K(15, 1, 60, 1),                // slots of grain (spec)
  q2_days: K(30, 5, 120, 5),               // days to bring them (spec)
  q2_mult: K(1.3, 1, 3, 0.05),             // paid at this times the Naples price (spec)
  q2_fee_cut: K(0.01, 0, 0.05, 0.005),     // the winning side's favour: Naples fee cut (spec −1%p)
  q4_km_day: K(220, 50, 600, 10),          // the letter's term: distance at this, + q4_spare days (spec)
  q4_spare: K(2, 0, 20, 1),
  q4_know: K(10, 0, 30, 1),                // knowledge for the letter (spec)
  q4_caught: K(0.2, 0, 1, 0.05),           // chance a read letter is found out (spec)
  q4_caught_credit: K(25, 0, 60, 5),       // credit lost then (spec)
  // after play: Lisbon's pepper, part 1 (the bankers' guild wants Lisbon's price, bought in Barcelona)
  qL_days: K(40, 10, 120, 5),              // days to bring the letter to Venice
  qL_letter: K(150, 0, 1000, 10),          // the letter's price in Barcelona's tavern
  qL_credit: K(5, 0, 20, 1),               // credit for bringing it
  qL_guild_plus: K(300, 0, 2000, 100),     // the guild's limit raised by this
  // after play: the Greek manuscript (bought at Candia, brought to a Venetian press, or sold in Istanbul)
  qG_days: K(60, 10, 180, 5),              // days to bring it to Venice
  qG_buy: K(400, 0, 3000, 50),             // its price at Candia's monastery, paid by us
  qG_pay: K(700, 0, 5000, 50),             // the press pays this
  qG_know: K(10, 0, 30, 1),                // knowledge for bringing it to Venice
  qG_istanbul: K(1200, 0, 8000, 50),       // the collector in Istanbul pays this, and Venice hears of it
  qG_wet: K(0.3, 0, 1, 0.05),              // chance a storm wets it
  qG_wet_cut: K(0.5, 0, 1, 0.05),          // a wet manuscript fetches this share
  // after play: the Tunis ransom (a Palermo family's son held in Tunis)
  qT_from_day: K(30, 0, 300, 5),           // offered in Palermo from this day
  qT_ransom: K(1500, 0, 10000, 100),       // the family's money, carried as coin or a bill
  qT_raise: K(500, 0, 5000, 50),           // in Tunis the price has risen by this
  qT_days: K(50, 10, 180, 5),              // days to bring the son home
  qT_target: K(9, 2, 12, 1),               // the haggling throw: two dice + bonus to reach this
  qT_haggle_max: K(2, 0, 6, 1),            // the bonus: a point for every two of haggling, up to this
  qT_pay_credit: K(15, 0, 40, 1),          // credit for paying the rise ourselves
  qT_quit_credit: K(20, 0, 40, 1),         // credit lost for giving up
  qT_reward: K(300, 0, 3000, 50),          // the family's thanks
  qT_credit: K(10, 0, 30, 1),              // and credit
  // after play: the Murano runaway (a glassmaker carried out of the Republic, or reported)
  qM_credit: K(40, 0, 100, 5),             // offered in Venice from this credit
  qM_days: K(60, 10, 180, 5),              // days to land him
  qM_pay: K(600, 0, 5000, 50),             // he pays this when landed
  qM_search: K(0.25, 0, 1, 0.05),          // chance the ship is searched leaving Venice
  qM_search_net: K(0.05, 0, 0.25, 0.01),   // less by this for each level of the Venice network
  qM_search_min: K(0.05, 0, 1, 0.05),
  qM_fine: K(400, 0, 5000, 50),            // the fine if he is found
  qM_caught_credit: K(15, 0, 40, 1),       // and credit lost
  qM_report_credit: K(10, 0, 30, 1),       // credit for reporting him to the Ten
  qM_glass: K(0.75, 0.3, 1.5, 0.05),       // glass at the port he was landed in, times its price there
  // after play: the collector's treasures. A Venetian collector asks for one treasure at a time; it is
  // bought in its port's market or raised from a wreck in that port's waters, and brought to Venice.
  tr_from_day: K(15, 0, 120, 1),           // the collector first asks from this day
  tr_cd: K(12, 0, 60, 1),                  // days after one treasure before he asks again
  tr_days: K(70, 20, 200, 5),              // days to bring a Mediterranean treasure ...
  tr_days_far: K(160, 60, 300, 10),        // ... and one from the far seas
  tr_p_icon: K(500, 100, 3000, 50),        // the market price at its source: Byzantine icon (Istanbul)
  tr_p_astro: K(600, 100, 3000, 50),       // Arab astrolabe (Alexandria)
  tr_p_coins: K(450, 100, 3000, 50),       // Carthaginian gold coins (Tunis)
  tr_p_celadon: K(1400, 200, 6000, 100),   // Chinese celadon (Calicut)
  tr_p_ruby: K(1800, 200, 6000, 100),      // Ceylon ruby (Cochin)
  tr_pay_mult: K(2.2, 1, 5, 0.1),          // the collector pays this times the source price
  tr_credit: K(3, 0, 10, 1),               // credit when a treasure is delivered
  tr_know: K(4, 0, 15, 1),                 // knowledge when a treasure is delivered
  tr_rival_mult: K(2.7, 1, 6, 0.1),        // a Genoese buyer offers this times the source price ...
  tr_rival_credit: K(8, 0, 20, 1),         // ... and selling to him costs this much credit
  // after play ("bought rumour, anchor, search; not too easy, never unfair"): a wreck is never met by chance.
  tr_tip: K(80, 0, 500, 10),               // the source port's tavern sells the rumour of where a wreck lies
  tr_spot_min: K(40, 10, 200, 5),          // the spot lies this far from the port at least ...
  tr_spot_max: K(120, 20, 400, 10),        // ... and at most
  tr_spot_r: K(30, 10, 80, 5),             // the circle drawn on the chart, km
  tr_search: K(0.3, 0.05, 1, 0.05),        // each day at anchor in the circle, the chance the wreck is found ...
  tr_search_max: K(4, 1, 10, 1),           // ... and found for sure by this day (shown first)
  tr_dive_target: K(8, 4, 12, 1),          // two dice must reach this to raise it (shown first)
  tr_dive_crew: K(1, 0, 3, 1),             // a full crew adds this to the dive throw
  tr_dive_days: K(1, 0, 3, 1),             // days a dive takes, raised or not
  // after play ("the errands need some back and forth"): the treasure errand in three acts, and regard
  tr_advance: K(0.2, 0, 0.5, 0.05),        // act 1: a won haggle gets this share of the pay at once
  tr_haggle_t: K(8, 4, 12, 1),             // ... two dice to reach this, plus a point for every two of haggling ...
  tr_haggle_max: K(2, 0, 6, 1),            // ... up to this
  tr_long_days: K(20, 0, 60, 5),           // or ask for more time: this many days more ...
  tr_long_cut: K(0.1, 0, 0.3, 0.05),       // ... for this much less pay
  tr_fake: K(0.25, 0, 0.6, 0.05),          // act 2: a market piece is a fake this often (shown first) ...
  tr_fake_know: K(0.15, 0, 0.3, 0.01),     // ... less this much at knowledge 100; a wreck never holds a fake
  tr_appraise: K(50, 0, 300, 10),          // an appraiser tells true from fake for this
  tr_fake_credit: K(5, 0, 15, 1),          // act 3: a fake handed over costs this credit (the errand goes on)
  tr_regard_max: K(3, 1, 5, 1),            // the collector's regard: up a level for each true piece, to this
  tr_regard_pay: K(0.1, 0, 0.3, 0.05),     // each level pays this much more
  tr_p_map: K(2500, 500, 8000, 100),       // at full regard, the last treasure: the old map of Constantinople
  // after play: the family ledger. lg_<goal> is what a goal needs, lr_<goal> its reward
  // (ducats, credit, experience, loan limit, or a fee cut at the port of best trust)
  lg_shown: K(3, 1, 5, 1),                 // goals shown at a time
  lg_ports: K(6, 1, 30, 1), lr_ports: K(5, 0, 30, 1),             // ports seen (Venice counts) · credit
  lg_sale: K(500, 50, 10000, 50), lr_sale: K(500, 0, 5000, 50),    // profit on one good in one sale · ducats
  lg_debt: K(1, 1, 1, 1), lr_debt: K(500, 0, 5000, 50),            // the debt paid off · loan limit
  lg_trust2: K(2, 1, 5, 1), lr_trust2: K(0.01, 0, 0.05, 0.005),    // a port at network 2 · fee cut there
  lg_errands: K(5, 1, 30, 1), lr_errands: K(100, 0, 2000, 10),     // errands done, great or small · xp
  lg_tier2: K(2, 2, 3, 1), lr_tier2: K(1000, 0, 10000, 100),       // a galley · ducats
  lg_atlantic: K(4, 1, 20, 1), lr_atlantic: K(5, 0, 30, 1),        // Atlantic ports seen · credit
  lg_storms: K(3, 1, 20, 1), lr_storms: K(150, 0, 2000, 10),       // storms run through · xp
  lg_saved: K(2, 1, 10, 1), lr_saved: K(10, 0, 30, 1),             // survivors saved · credit
  lg_nw1: K(10000, 1000, 100000, 1000), lr_nw1: K(200, 0, 2000, 10), // net worth · xp
  lg_far: K(4, 1, 20, 1), lr_far: K(5, 0, 30, 1),                  // African and Indian ports seen · credit
  lg_tier3: K(3, 2, 3, 1), lr_tier3: K(3000, 0, 20000, 100),       // a carrack · ducats
  lg_trust3: K(3, 1, 10, 1), lr_trust3: K(300, 0, 3000, 10),       // ports at network 3 · xp
  lg_bigsale: K(3000, 100, 50000, 100), lr_bigsale: K(2000, 0, 20000, 100), // profit on one sale · ducats
  lg_invest: K(3, 1, 10, 1), lr_invest: K(10, 0, 30, 1),          // ventures paid back · credit
  lg_credit: K(80, 10, 100, 5), lr_credit: K(400, 0, 3000, 10),    // credit · xp
  lg_seas: K(4, 1, 4, 1), lr_seas: K(5000, 0, 50000, 500),         // seas with a port at network 1 · ducats
  lg_east: K(4, 1, 20, 1), lr_east: K(10, 0, 30, 1),               // East Asian and New World ports seen · credit
  lg_errands2: K(15, 1, 60, 1), lr_errands2: K(500, 0, 5000, 10),  // errands done · xp
  lg_nw2: K(75000, 10000, 500000, 5000), lr_nw2: K(5000, 0, 50000, 500), // net worth · ducats
  // heirlooms, one for each chapter done
  // after play ("permanent, and chapters 3 and 4 better than 1"): each heirloom is kept for good, and they grow by chapter
  hl_seal_fee: K(0.01, 0, 0.03, 0.005),    // ch 1, the family seal: selling fee cut, every port (was 0.005)
  hl_compass_speed: K(0.05, 0, 0.3, 0.01), // ch 2, the grandfather's compass: sails this much faster ...
  hl_compass_cut: K(1, 0, 3, 1),           // ... and loses this much less hull in a storm
  hl_medal_risk: K(0.2, 0, 0.5, 0.05),     // ch 3, St Nicholas' medal: the sea's daily risk cut by this share (was 0.1) ...
  hl_medal_dice: K(1, 0, 3, 1),            // ... and this much on every pirate throw, to fight or to run
  hl_letter_trust: K(1, 0, 3, 1),          // ch 4, the Doge's letter: network this many levels higher in every port (to trust_max)
  // the family council each March 1st
  council_days: K(360, 30, 720, 30),       // how often (360: once a year)
  council_need: K(3, 1, 10, 1),            // goals done in the year for the family's reward
  council_cash: K(300, 0, 5000, 50),
  council_credit: K(3, 0, 20, 1),
  // after play: small happenings at port, one at most an arrival
  pe_chance: K(0.3, 0, 1, 0.05),           // chance an arrival with no other card brings one
  pe_from_voyage: K(2, 0, 20, 1),          // not before this many voyages (the first trades are the tutorial)
  pe_near: K(250, 0, 3000, 50),            // a parcel's or passengers' port: at least this far (km by sea)
  pe_far: K(1500, 100, 6000, 100),         // ... and at most this far
  pe_spare: K(4, 0, 20, 1),                // days to spare on their term
  pe_late_credit: K(3, 0, 10, 1),          // credit lost when late
  parcel_base: K(120, 0, 1000, 10),        // a parcel pays this
  parcel_km: K(0.25, 0, 2, 0.05),          // ... and this a km
  pass_min: K(2, 1, 10, 1),                // passengers
  pass_max: K(4, 1, 10, 1),
  pass_base: K(30, 0, 300, 5),             // fare each, paid at once
  pass_km: K(0.06, 0, 1, 0.01),            // ... and this a km
  pass_credit: K(2, 0, 10, 1),             // credit for landing them
  salvage_min: K(3, 1, 20, 1),             // slots of salvage for sale
  salvage_max: K(5, 1, 20, 1),
  salvage_cut: K(0.55, 0.1, 1, 0.05),      // at this share of the port price
  fest_wait: K(10, 0, 60, 1),              // a festival starts in this many days
  fest_days: K(12, 1, 60, 1),              // and lasts this many
  fest_mult: K(1.4, 1, 3, 0.05),           // its good's price times this
  gamble_low: K(100, 0, 2000, 50),         // the gambler's stakes
  gamble_high: K(300, 0, 5000, 50),
  yard_cut: K(0.5, 0.1, 1, 0.05),          // the shipyard's cheap day: repairs at this share
  invest_sum: K(500, 0, 5000, 50),         // a merchant's venture: put in this
  invest_back: K(750, 0, 10000, 50),       // get back this
  invest_days: K(30, 5, 180, 5),           // after this many days, at that port
  invest_risk: K(0.2, 0, 1, 0.05),         // chance it is lost
  invest_risk_net: K(0.05, 0, 0.2, 0.01),  // less by this a level of that port's network
  invest_risk_min: K(0.05, 0, 1, 0.05),
  customs_toll: K(0.04, 0, 0.3, 0.01),     // customs: pay this share of the cargo's worth
  customs_fine: K(0.08, 0, 0.5, 0.01),     // or be searched: a day, and this share if fined
  customs_odds: K(0.3, 0, 1, 0.05),        // the chance of a fine
  // after play: good fortune at sea, rolled each day apart from the troubles
  good_chance: K(0.07, 0, 0.5, 0.01),      // chance a day at sea
  good_max: K(1, 0, 5, 1),                 // at most this many a voyage
  flotsam_min: K(2, 0, 10, 1),             // slots of floating cargo
  flotsam_max: K(4, 0, 10, 1),
  survivor_crew: K(2, 0, 5, 1),            // survivors who join the crew, if there is room
  survivor_credit: K(3, 0, 20, 1),         // credit for saving them
  survivor_food: K(5, 0, 30, 1),           // food they eat to the next port when the crew is full
  merchant_stores: K(10, 0, 50, 1),        // food and water each a passing merchantman sells
  merchant_markup: K(1.5, 1, 3, 0.1),      // ... at this times the port price
  fish_food: K(10, 0, 50, 1),              // food from the fishermen
  rain_water: K(15, 0, 50, 1),             // water from the rain
  fair_boost: K(0.3, 0, 1, 0.05),          // a fair wind: faster by this share
  fair_days: K(2, 1, 10, 1),               // ... for this many days
  dolphin_rest: K(30, 0, 100, 5),          // fatigue the dolphins take away
  q_fail_credit: K(5, 0, 10, 1),           // credit lost for an errand not done in time (spec §13-4: at most 10)
  // the captain's rank (after play: the player wants to see experience grow and spend it on the captain).
  // Not spec §6's reputation: credit, knowledge and network stay as they are; rank buys small skills
  xp_km: K(20, 5, 200, 5),                 // a point of experience for each this many km sailed to a port
  xp_profit: K(10, 1, 100, 1),             // a point for each this many ducats of trade profit
  xp_new_port: K(30, 0, 200, 5),           // a first visit
  xp_settle: K(60, 0, 300, 10),            // a contract settled in time
  xp_quest: K(150, 0, 500, 10),            // an errand done
  xp_event: K(10, 0, 100, 5),              // trouble at sea lived through
  xp_step: K(100, 20, 1000, 10),           // rank n needs xp_step x n(n-1)/2: 100, 300, 600, 1000 ...
  rank_max: K(10, 2, 20, 1),
  skill_max: K(5, 1, 10, 1),               // points a skill can hold
  skill_haggle: K(0.01, 0, 0.05, 0.005),   // per point: buy this much cheaper and sell this much dearer
  skill_route: K(0.02, 0, 0.1, 0.005),     // per point: sail this much faster
  skill_lead: K(0.05, 0, 0.2, 0.01),       // per point: the crew tires this much less

  // ---- start ----
  start_cash: K(1000, 200, 5000, 50),      // ducats
  start_debt: K(800, 0, 5000, 50),         // ducats
  crew_base: K(5, 1, 12, 1),               // crew on tier 1
  crew_per_tier: K(2, 0, 4, 1),            // extra crew per ship tier
  crew_hire_cost: K(60, 0, 300, 5),        // ducats per sailor

  // ---- ship ----
  cap1: K(40, 8, 120, 1),                  // hold slots, tier 1 (after play: doc's 20 felt too small)
  cap2: K(70, 8, 160, 1),                  // tier 2 (after play; doc 35)
  cap3: K(110, 8, 220, 1),                 // tier 3 (after play; doc 50)
  upgrade2: K(5000, 500, 20000, 100),      // ducats, to tier 2 (doc reading)
  upgrade3: K(15000, 1000, 60000, 500),    // ducats, to tier 3 (doc reading)
  dur_base: K(10, 3, 30, 1),               // durability, tier 1
  dur_per_tier: K(4, 0, 10, 1),            // durability per tier
  repair_cost: K(40, 0, 200, 5),           // ducats per durability point
  ups: K(10, 1, 20, 1),                    // rations that fit in one hold slot
  food_price: K(3, 1, 20, 1),              // ducats per ration
  water_price: K(2, 1, 20, 1),             // ducats per ration

  // ---- goods and prices ----
  base_wine: K(40, 5, 400, 1),             // ducats (guessed)
  base_salt: K(25, 5, 400, 1),
  base_wheat: K(20, 5, 400, 1),
  base_cloth: K(60, 5, 400, 1),
  base_spice: K(150, 5, 600, 1),
  base_glass: K(90, 5, 400, 1),            // Venetian glass (after play: more goods)
  base_sugar: K(70, 5, 400, 1),            // Sicilian sugar
  base_oil: K(35, 5, 400, 1),              // olive oil
  // the world's goods (after play: the 16th-century port table); guessed starting prices
  base_silk: K(180, 5, 1000, 1),
  base_porcelain: K(150, 5, 1000, 1),
  base_tea: K(90, 5, 1000, 1),
  base_silver: K(300, 5, 2000, 1),
  base_gold: K(600, 5, 3000, 1),
  base_pepper: K(120, 5, 1000, 1),
  base_clove: K(200, 5, 1000, 1),
  base_nutmeg: K(220, 5, 1000, 1),
  base_tin: K(60, 5, 1000, 1),
  base_cotton: K(70, 5, 1000, 1),
  base_fur: K(160, 5, 1000, 1),
  base_timber: K(25, 5, 1000, 1),
  base_herring: K(18, 5, 1000, 1),
  base_pearl: K(400, 5, 2000, 1),
  base_ivory: K(250, 5, 2000, 1),
  base_indigo: K(110, 5, 1000, 1),
  base_carpet: K(200, 5, 1000, 1),
  base_ginseng: K(260, 5, 1000, 1),
  base_lacquer: K(170, 5, 1000, 1),
  base_hide: K(45, 5, 1000, 1),
  base_aloes: K(320, 5, 2000, 1),
  base_gem: K(700, 5, 3000, 1),
  // a port's price of a good: cheap where it is made, dearer the farther the nearest maker
  coef_spec: K(0.62, 0.3, 1, 0.01),        // price factor where the good is a speciality
  coef_near: K(0.85, 0.5, 1.5, 0.01),      // factor next door to a maker
  coef_per_1000km: K(0.2, 0, 1, 0.01),     // added per 1,000 km to the nearest maker
  coef_cap: K(3, 1, 6, 0.1),               // the most a good can cost anywhere, as a factor
  rumor_chance: K(0.25, 0, 1, 0.05),       // chance a day that a rumour moves one port's price of one good
  rumor_up: K(1.7, 1, 3, 0.05),            // price multiplier of a shortage rumour
  rumor_down: K(0.6, 0.2, 1, 0.05),        // price multiplier of a glut rumour
  rumor_days: K(12, 3, 40, 1),             // how long a rumour holds
  // spec v2.3 §3: a rumour the player sends, from a tavern, to another port (it travels as news does)
  spread_cost: K(200, 100, 1000, 10),      // ducats
  spread_power: K(0.2, 0.1, 0.4, 0.05),    // the good's price there moves this much, up or down
  spread_days: K(12, 3, 30, 1),            // days it holds once it lands
  spread_catch: K(0.25, 0, 0.5, 0.05),     // chance it is traced back to us when it lands (shown before sending) ...
  spread_know_cut: K(0.1, 0, 0.3, 0.01),   // ... less this much at knowledge 100
  spread_credit_loss: K(10, 5, 20, 1),     // credit lost when traced
  spread_fame_loss: K(1, 1, 3, 1),         // network levels lost at that port when traced
  spread_cd: K(30, 7, 90, 1),              // days before the same port can be sent another
  fee: K(0.05, 0, 0.2, 0.005),             // sale fee (doc 5%)
  buy_rise: K(0.0015, 0, 0.02, 0.0005),    // demand added per slot bought (doc)
  sell_drop: K(0.012, 0, 0.05, 0.001),     // demand removed per slot sold (guessed)
  dem_min: K(0.6, 0.2, 1, 0.05),           // demand floor (doc)
  dem_max: K(1.6, 1, 3, 0.05),             // demand ceiling (doc)
  dem_recover: K(0.02, 0, 0.1, 0.005),     // demand regained per day (doc)
  noise_amp: K(0.08, 0, 0.3, 0.01),        // weekly price wobble, each side
  trust_per_level: K(60, 10, 300, 10),     // slots traded per trust level
  trust_fee_cut: K(0.005, 0, 0.02, 0.0005),// fee cut per trust level
  trust_max: K(3, 1, 6, 1),                // trust levels

  // ---- time and action ----
  actions: K(3, 1, 6, 1),                  // port actions a day (doc)
  intel_cost: K(0.02, 0, 0.1, 0.005),      // share of cash for a courier's letter (doc 2%)
  // spec v2.1 §4 information delay: every price is a dated snapshot; news travels (all estimates)
  news_km_day: K(150, 50, 600, 10),        // how fast letters and rumours travel, km a day (spec)
  letter_every: K(7, 1, 30, 1),            // a port at network level 1+ writes every this many days (spec)
  courier_div: K(3, 1, 10, 1),             // a courier is this many times faster than a letter (spec 1/3)
  rumor_w_max: K(0.2, 0, 0.5, 0.01),       // a rumour's price range, ± share, at knowledge 0 (spec ±20%)
  rumor_w_min: K(0.1, 0, 0.5, 0.01),       // at knowledge 100 (spec ±10%)
  know_news_cut: K(0.1, 0, 0.5, 0.01),     // news delay cut at knowledge 100 (spec −10%)
  know_rumor_check: K(1, 0, 5, 1),         // knowledge for reaching a port you heard a rumour about (spec)
  fresh_days: K(3, 0, 14, 1),              // a snapshot this young reads as current, not faded
  ledger_days: K(30, 10, 60, 1),           // days between ledgers (doc); after spec v2.1 a loss no longer ends the run

  // ---- sailing ----
  km_day: K(260, 80, 800, 10),             // km a day under full sail in a cross wind (after play: the world chart)
  wind_fair: K(1.4, 1, 2, 0.1),            // fair wind multiplier (doc)
  wind_cross: K(1.0, 0.5, 1.5, 0.1),       // cross wind (doc)
  wind_head: K(0.5, 0.1, 1, 0.1),          // head wind (doc)
  wind_change: K(0.3, 0, 1, 0.05),         // chance the wind shifts each day
  day_seconds: K(4, 1, 10, 0.5),           // seconds one sea day takes while you steer
  autosave_seconds: K(3, 1, 30, 1),        // after play: the game saves itself this often (and when the app is hidden)
  wind_run: K(1.2, 0.5, 2, 0.1),           // wind straight from behind (best is a quarter wind: wind_fair)
  sail_half: K(0.55, 0.2, 1, 0.05),        // speed with sails half set (full = 1)
  turn_rate: K(90, 30, 200, 5),            // degrees a second the helm turns the ship
  touch_slop: K(10, 2, 40, 1),             // after play: a finger moved this far (logical px) drags instead of taps
  accel: K(1.5, 0.3, 5, 0.1),              // how fast speed follows sail and wind
  dock_km: K(30, 10, 120, 2),              // km from a port where the ship enters it
  ship_len: K(48, 20, 120, 2),             // the ship picture's length on screen at scale 1 (after play: pictures from above)
  art_fade: K(0.6, 0.1, 2, 0.1),           // seconds for a port painting to fade in over its blurred copy (after play)
  dpr_max: K(2, 1, 4, 0.5),                // the screen's sharpness is capped here: a phone at 3x drew 2.2x the pixels for little gain
  pic_keep: K(60, 10, 600, 10),            // seconds an event painting or a face stays in memory unused before it is let go
  medal_zoom: K(24, 8, 80, 1),             // chart scale from which ports show their painting in a medal (after play: realistic marks)
  zoom_sea: K(40, 4, 160, 1),              // chart scale at sea, pixels a degree; the view follows the ship
  zoom_min: K(2.2, 1, 10, 0.1),            // the whole world
  zoom_max: K(160, 40, 400, 5),
  // after play: world voyages run for months, so fatigue now eases under half sail and at anchor
  fat_full: K(6, 0, 40, 1),                // crew fatigue a day with full sails
  fat_half: K(-2, -20, 40, 1),             // a day with half sails (below 0: the crew rests)
  fat_anchor: K(-8, -30, 40, 1),           // a day at anchor
  fat_starve: K(30, 0, 60, 1),             // extra fatigue a day with no food or water
  fat_crew_loss: K(1, 0, 3, 1),            // crew lost a day while fatigue is 100

  // ---- risk ----
  risk_adriatic: K(0.12, 0, 0.5, 0.01),    // daily event chance (doc)
  risk_ionian: K(0.22, 0, 0.5, 0.01),      // (doc)
  risk_tyrrhenian: K(0.18, 0, 0.5, 0.01),  // (doc)
  risk_med: K(0.15, 0, 0.5, 0.01),         // the rest of the Mediterranean and the Black Sea
  risk_europe: K(0.12, 0, 0.5, 0.01),      // Atlantic Europe, the North Sea, the Baltic
  risk_africa: K(0.16, 0, 0.5, 0.01),      // the African Atlantic coast
  risk_indian: K(0.2, 0, 0.5, 0.01),       // the Indian Ocean
  risk_asia: K(0.2, 0, 0.5, 0.01),         // East and South-East Asian seas
  risk_america: K(0.22, 0, 0.5, 0.01),     // the Caribbean and the American coasts
  risk_ocean: K(0.06, 0, 0.5, 0.01),       // open ocean away from every coast: fewer pirates
  risk_cap: K(0.25, 0.05, 0.6, 0.01),      // daily ceiling (doc)
  max_events: K(2, 0, 5, 1),               // events a voyage (doc)
  event_cooldown: K(3, 0, 10, 1),          // quiet days after an event (doc)
  first_event_voyage: K(3, 1, 8, 1),       // the voyage that always meets trouble
  level_step: K(0.05, 0.02, 0.1, 0.01),    // daily chance per risk level
  // spec v2.1 combat on the encounter card: run, fight or pay; the odds are shown
  fight_base: K(0.35, 0, 1, 0.05),         // odds of beating pirates off with no help
  fight_cap: K(0.85, 0.5, 1, 0.05),        // the odds never go higher
  archers_odds: K(0.15, 0, 0.5, 0.01),     // crossbowmen hired at the tavern: aboard until they fight pirates once (after play)
  archers_cost: K(150, 0, 1000, 10),       // ducats to hire them
  archers_wage: K(20, 0, 200, 5),          // their wage each ledger while aboard, with the upkeep (after play)
  // gear (Giovanni's shop): bought once, kept; prices are estimates
  arms_odds: K(0.1, 0, 0.3, 0.01),         // crossbows and mail: added to the fight odds (spec +10%p)
  arms_price: K(600, 0, 5000, 50),
  compass_cut: K(0.2, 0, 0.5, 0.05),       // compass and astrolabe: share of drift and storm delay saved (spec −20%)
  compass_price: K(500, 0, 5000, 50),
  chart_price: K(400, 0, 5000, 50),        // portolan chart: shows what makes a route risky
  sails_cut: K(1, 0, 3, 1),                // spare sails and tools: storm hull damage less
  sails_price: K(450, 0, 5000, 50),
  medic_cut: K(0.5, 0, 1, 0.05),           // medicine chest: share of fever crew loss left
  medic_price: K(350, 0, 5000, 50),
  // after play: four pieces with a port's own colour
  bigsail_price: K(450, 0, 5000, 50),      // a great lateen sail (Marseille, Barcelona)
  bigsail_speed: K(0.06, 0, 0.3, 0.01),    // ... faster at sea by this share
  casks_price: K(300, 0, 5000, 50),        // big casks (Candia, Naples)
  casks_ups: K(3, 0, 10, 1),               // ... this many more rations of food or water a slot
  bow_price: K(500, 0, 5000, 50),          // a Turkish bow (Istanbul, Izmir, Thessaloniki)
  dice_bow: K(1, 0, 3, 1),                 // ... added to the throw when running from pirates
  scales_price: K(550, 0, 5000, 50),       // a merchant's scales (Ragusa, Alexandria)
  scales_fee: K(0.01, 0, 0.05, 0.005),     // ... the sale fee less by this everywhere
  // after play ("gear that grows with each chapter, in tiers, a list to collect"): slots by ship, and new pieces
  gear_slots1: K(3, 1, 10, 1),             // pieces of gear a barca carries (the rest wait at home)
  gear_slots2: K(4, 1, 10, 1),             // ... a galley
  gear_slots3: K(5, 1, 10, 1),             // ... a carrack
  glass_price: K(700, 0, 5000, 50),        // far-seeing glass (Venice): sails seen first
  glass_dice: K(1, 0, 3, 1),               // ... added to the throw when running from pirates
  pitch_price: K(300, 0, 5000, 50),        // a pitched hull (Ancona, Corfu)
  pitch_cut: K(1, 0, 3, 1),                // ... storm hull damage less
  lens_price: K(500, 0, 5000, 50),         // an appraiser's lens (Ragusa, Alexandria)
  lens_fake: K(0.1, 0, 0.3, 0.01),         // ... a market treasure's chance of a fake less
  sinker_price: K(250, 0, 5000, 50),       // a diver's lead (Candia, Tunis)
  sinker_dive: K(1, 0, 3, 1),              // ... added to the dive throw at a wreck
  astro_price: K(650, 0, 5000, 50),        // a mariner's astrolabe (Lisbon, Porto)
  astro_cut: K(0.15, 0, 0.5, 0.05),        // ... days lost to drift and storm less, after the compass
  verso_price: K(800, 0, 5000, 50),        // a swivel gun (Lisbon, Seville)
  verso_dice: K(1, 0, 3, 1),               // ... added to the fight roll
  saltmeat_price: K(350, 0, 5000, 50),     // salt meat barrels (Hamburg, Bremen, Amsterdam)
  saltmeat_cut: K(0.2, 0, 0.5, 0.05),      // ... the crew eats this share less a day
  pump_price: K(450, 0, 5000, 50),         // a bilge pump (London, Antwerp)
  pump_cut: K(1, 0, 3, 1),                 // ... storm hull damage less
  // after play: rare and legendary gear is found by rumour. Ask in a tavern (an action and a fee, once a
  // call); a piece's fragments, once all heard, name the port that has it, and it is sold there.
  gfrag_cost: K(60, 0, 500, 10),           // ducats for a round of drinks and questions
  gfrag_p: K(0.4, 0, 1, 0.05),             // chance a fragment is heard ...
  gfrag_know: K(0.2, 0, 0.5, 0.05),        // ... more by this at knowledge 100
  gfrag_rare: K(3, 1, 10, 1),              // fragments to find a rare piece
  gfrag_legend: K(5, 1, 10, 1),            // ... a legendary one
  mail_price: K(1500, 0, 9000, 50),        // Milanese plate (rare, Genoa)
  mail_dice: K(2, 0, 4, 1),                // ... added to the fight roll
  pilot_price: K(1400, 0, 9000, 50),       // a Ragusan pilot's book (rare, Ragusa)
  pilot_speed: K(0.08, 0, 0.3, 0.01),      // ... faster at sea by this share
  icon_price: K(2500, 0, 9000, 50),        // the Cretan icon of Saint Nicholas (legendary, Candia)
  icon_dice: K(2, 0, 4, 1),                // ... added to the storm throw
  anchor2_price: K(1600, 0, 9000, 50),     // a double anchor (rare, Cadiz)
  anchor2_cut: K(2, 0, 4, 1),              // ... storm hull damage less
  hansa_price: K(1500, 0, 9000, 50),       // a Hanseatic pass (rare, Lubeck)
  hansa_fee: K(0.01, 0, 0.05, 0.005),      // ... the sale fee less by this everywhere
  padrao_price: K(3000, 0, 9000, 50),      // the Portuguese royal chart (legendary, Lisbon)
  padrao_cut: K(0.3, 0, 0.6, 0.05),        // ... days lost to drift and storm less; it also shows a route's risks
  // chapter 3 (Africa, the Indian Ocean): dearer than the seas before, as the profits there are larger
  dates_price: K(600, 0, 9000, 50),        // sacks of dried dates (Kilwa, Mombasa, Hormuz)
  dates_cut: K(0.15, 0, 0.5, 0.05),        // ... the crew eats this share less a day, after the salt meat
  coir_price: K(700, 0, 9000, 50),         // coir rope rigging (Cochin, Calicut, Zanzibar)
  coir_cut: K(1, 0, 3, 1),                 // ... storm hull damage less
  kamal_price: K(1000, 0, 9000, 50),       // a kamal, the Arab pilots' star board (Hormuz, Calicut, Malindi)
  kamal_cut: K(0.15, 0, 0.5, 0.05),        // ... days lost to drift and storm less, after the others
  bombard_price: K(1200, 0, 9000, 50),     // a bronze bombard (Goa, Cambay, Malacca)
  bombard_dice: K(1, 0, 3, 1),             // ... added to the fight roll
  monsoon_price: K(2400, 0, 9000, 50),     // a book of the monsoon winds (rare, Calicut)
  monsoon_speed: K(0.08, 0, 0.3, 0.01),    // ... faster at sea by this share
  lantaka_price: K(2600, 0, 9000, 50),     // Malay swivel cannons (rare, Malacca)
  lantaka_dice: K(2, 0, 4, 1),             // ... added to the fight roll
  hormuz_price: K(4000, 0, 9000, 50),      // the Hormuz customs seal (legendary, Hormuz)
  hormuz_fee: K(0.02, 0, 0.05, 0.005),     // ... the sale fee less by this everywhere
  // chapter 4 (East Asia, the New World)
  dryfish_price: K(900, 0, 9000, 50),      // dried fish (Busan, Hakata, Havana, Salvador)
  dryfish_cut: K(0.15, 0, 0.5, 0.05),      // ... the crew eats this share less a day, after the others
  lacquer_price: K(1000, 0, 9000, 50),     // a lacquered hull (Hoi An, Naha, Ayutthaya, Cartagena)
  lacquer_cut: K(1, 0, 3, 1),              // ... storm hull damage less
  luopan_price: K(1500, 0, 9000, 50),      // a water compass (Guangzhou, Quanzhou, Ningbo)
  luopan_cut: K(0.15, 0, 0.5, 0.05),       // ... days lost to drift and storm less, after the others
  junksail_price: K(1600, 0, 9000, 50),    // a battened junk sail (Fuzhou, Quanzhou, Nagasaki, Manila)
  junksail_speed: K(0.06, 0, 0.3, 0.01),   // ... faster at sea by this share
  blade_price: K(3500, 0, 9000, 50),       // Sakai blades for the crew (rare, Sakai)
  blade_dice: K(2, 0, 4, 1),               // ... added to the fight roll
  tally_price: K(3500, 0, 9000, 50),       // a tribute-trade tally (rare, Ningbo)
  tally_fee: K(0.01, 0, 0.05, 0.005),      // ... the sale fee less by this everywhere
  mazu_price: K(6000, 0, 9000, 50),        // a figure of the sea goddess (legendary, Quanzhou)
  mazu_dice: K(2, 0, 4, 1),                // ... added to the storm throw
  pirate_loss: K(0.4, 0, 1, 0.05),         // share of cargo lost when pirates win
  tribute_loss: K(0.25, 0, 1, 0.05),       // share of cargo paid as tribute
  flee_fair: K(0.65, 0, 1, 0.05),          // chance to outrun pirates, fair wind
  flee_cross: K(0.45, 0, 1, 0.05),         // cross wind
  flee_head: K(0.2, 0, 1, 0.05),           // head wind
  // after play ("dice in every pirate encounter"): two dice plus the bonuses must reach the target
  pirate_target: K(8, 4, 12, 1),           // to beat pirates off: 2d6 + bonus >= this (8 with no help: 42%)
  flee_t_fair: K(6, 2, 12, 1),             // to outrun them, fair wind (72%)
  flee_t_cross: K(8, 2, 12, 1),            // cross wind (42%)
  flee_t_head: K(10, 2, 12, 1),            // head wind (17%)
  dice_arms: K(1, 0, 3, 1),                // crossbows and mail: added to the fight roll
  dice_archers: K(1, 0, 3, 1),             // crossbowmen aboard
  dice_sword: K(1, 0, 3, 1),               // Carlo's trait, the family sword
  dice_lead_per: K(2, 1, 5, 1),            // every this many points of leading: +1 to the fight roll
  // after play ("widen what the dice do"): doubles, luck tokens, the storm's throw, the market's haggle
  crit_hull: K(1, 0, 3, 1),                // double one: hull lost on top (a rammed run, a storm)
  luck_start: K(1, 0, 3, 1),               // luck tokens at the start: one throw of the lower die again
  luck_max: K(3, 1, 9, 1),                 // at most this many kept
  luck_chapter: K(1, 0, 3, 1),             // gained for each ledger chapter done (also: a good year, the dolphins)
  storm_t: K(7, 2, 12, 1),                 // running a storm: the throw to make
  storm_skill_per: K(2, 1, 5, 1),          // +1 for each this many points of the route skill
  storm_tired: K(60, 0, 100, 5),           // fatigue from which the throw is −1
  storm_ok_cut: K(2, 0, 5, 1),             // made: the hull takes this much less
  haggle_t: K(8, 2, 12, 1),                // the market haggle: the throw to make (+ network level there)
  haggle_good: K(0.05, 0, 0.2, 0.01),      // made: buy this much cheaper and sell this much dearer, today here
  haggle_crit: K(0.1, 0, 0.3, 0.01),       // double six
  haggle_bad: K(0.03, 0, 0.2, 0.01),       // double one: this much worse instead
  dice_rout: K(3, 1, 6, 1),                // beat the target by this much: a rout, and loot
  pirate_loot: K(150, 0, 1000, 10),        // ducats salvaged from a routed pirate's cargo
  dice_roll_time: K(0.9, 0.2, 3, 0.1),     // seconds the dice tumble before they settle
  // after play ("the bank has nothing to do once the debt is paid"): bills, insurance, borrowing
  pirate_cash_loss: K(0.25, 0, 1, 0.05),   // share of the coin aboard pirates take when they win
  bill_fee: K(0.02, 0, 0.1, 0.005),        // the bank's fee to turn coin into a bill of exchange
  bill_step: K(500, 50, 5000, 50),         // the smaller deposit button
  ins_rate: K(0.04, 0, 0.3, 0.005),        // insurance premium, share of the cargo's worth, near seas
  ins_rate_far: K(0.08, 0, 0.3, 0.005),    // to or from the Levant and the far seas
  ins_cover: K(0.6, 0, 1, 0.05),           // share of a lost cargo's worth paid back on arrival
  loan_base: K(1000, 0, 10000, 100),       // the most the bank will lend in all, with no credit
  loan_per_credit: K(40, 0, 200, 5),       // and this much more per point of credit
  loan_step: K(500, 50, 5000, 50),         // borrowed a button press at a time
  storm_dur: K(3, 1, 8, 1),                // durability lost pushing through a storm
  drift_wait: K(3, 1, 6, 1),               // days lost waiting out a drift
  // after play: sailors' legends (a whale, a long shadow at night, a waterspout); never shown to be a real monster
  legend_weight: K(1, 0, 5, 1),            // how often a legend comes up beside the other events (pirates 3, storm 3, drift 2, fever 1)
  legend_dodge: K(1, 0, 4, 1),             // days lost steering clear of a whale or a waterspout
  whale_hit: K(2, 0, 5, 1),                // hull damage when the whale rams
  scare_odds: K(0.55, 0, 1, 0.05),         // odds that harpoons and shouting drive the whale off
  pray_odds: K(0.5, 0, 1, 0.05),           // odds that it passes by on its own while the crew prays
  shadow_fatigue: K(15, 0, 60, 5),         // fatigue from a sleepless night under the shadow
  shadow_fatigue_sail: K(30, 0, 80, 5),    // fatigue when sailing on through it, frightened
  spout_hit: K(2, 0, 5, 1),                // hull damage when a waterspout catches the ship
  spout_odds: K(0.5, 0, 1, 0.05),          // odds of slipping past a waterspout
  fever_crew: K(2, 1, 4, 1),               // crew lost when fever is ignored
  // spec v2.1 §13: losses are capped so a bad day can be seen, dodged and survived (all estimates)
  loss_event_cap: K(0.35, 0.1, 1, 0.05),   // most of the cargo one event can take
  loss_voyage_cap: K(0.6, 0.1, 1, 0.05),   // most of the cargo at departure a whole voyage can lose (half-wreck included)
  early_days: K(60, 0, 180, 5),            // the first days of the game: gentler pirates
  early_pirate_cap: K(0.2, 0, 1, 0.05),    // most of the cargo pirates take in those days
  wreck_loss: K(0.6, 0, 1, 0.05),          // half-wreck (hull 0): cargo lost, inside the voyage cap; towed free, hull back to 1
  wreck_warn_dur: K(2, 1, 5, 1),           // hull at or below this: the departure warns of a half-wreck
  start_food: K(50, 0, 100, 1),            // rations at the start (after play: food ran out too fast, 30 to 50)
  start_water: K(50, 0, 100, 1),
  ration: K(0.5, 0.1, 2, 0.1),             // rations each sailor eats (and drinks) a day; after play: 1 to 0.5, two sailors share one

  // ---- money ----
  interest: K(0.03, 0, 0.1, 0.005),        // share of debt each ledger
  upkeep1: K(60, 0, 500, 10),              // ducats a ledger, tier 1
  upkeep2: K(120, 0, 1000, 10),            // tier 2
  upkeep3: K(240, 0, 2000, 10),            // tier 3
  repay_step: K(500, 50, 5000, 50),        // the amount the repay button starts at
  // after play ("the errands need back and forth"): the client writes while the errand is under way.
  // Letters come in the news (never a pop-up), as late as the distance from the client's town makes them.
  letter_mid: K(0.5, 0.2, 0.8, 0.05),      // the first letter, once this share of the time has gone
  letter_near: K(5, 0, 15, 1),             // a reminder when this many days are left (errands that fail late)
  news_keep: K(20, 5, 60, 1),             // after play: letters and rumours kept in the news, newest last
  music_title: K(0.7, 0, 1, 0.05),         // after play: the theme's volume on the title screen
  music_game: K(0.4, 0, 1, 0.05),          // the harbour and sailing pieces under the game, quieter
  music_fade: K(1.5, 0.1, 6, 0.1),         // seconds one piece takes to fade into the next
  sfx_on: K(1, 0, 1, 1),                   // spec v2.3 §1: sound effects at all (1) or none (0); the player can also turn them off alone
  sfx_volume: K(0.8, 0, 1, 0.05),          // spec v2.3 §1: how loud the effects play (the files are levelled to about −22 dB)
  repay_unit: K(100, 10, 1000, 10),        // after play: the player sets the amount with − and +, by this much
  patron_cut: K(0.5, 0, 1, 0.05),          // share of debt the patron forgives (doc)
  // after play: the chapter gates open the next sea instead of ending the game
  open2_nw: K(5000, 500, 50000, 500),      // net worth (and a tier-2 ship) that opens Atlantic Europe (doc's chapter 1 gate)
  open3_nw: K(20000, 1000, 200000, 1000),  // net worth (and a tier-3 ship) that opens Africa and the Indian Ocean
  open4_nw: K(50000, 1000, 500000, 1000),  // net worth that opens East Asia and the New World
  win_nw: K(100000, 1000, 1000000, 1000),  // net worth that wins (doc)
};
