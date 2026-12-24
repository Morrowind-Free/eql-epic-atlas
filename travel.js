// The two mapped Lower Guk approaches lead to different sides. Pair each
// exit with its own return line and select the side of the first objective.
const gukPassages = [
  {
    upper: ['Upper Guk', 1539, -78, -99],
    lower: ['Lower Guk', 1510, -33, -100],
    note: ['Undead side', '亡灵侧'],
    tasks: ['E9', 'E10', 'Q3', 'MAG3'],
  },
  {
    upper: ['Upper Guk', 1111, 621, -90],
    lower: ['Lower Guk', 1110, 635, -90],
    note: ['Live side', '活蛙侧'],
    tasks: ['D2'],
  },
];
const preferredEntrance = (t) => t?.z === 'gukbottom'
  ? gukPassages.find((p) => p.tasks.includes(t.id))?.upper
  : undefined;
// Show local access tips only when the chosen trip uses that crossing.
function gateNote(from, to, exit) {
  if (translocators[to]?.[from]) return ['Translocator', '传送人'];
  if (from === 'South Qeynos' && to === 'Qeynos Aqueducts')
    return ['Dive near 175, −483', '在 175, −483 附近下水'];
  if (from === 'Upper Guk' && to === 'Lower Guk')
    return gukPassages.find((p) => p.upper[1] === exit[0] && p.upper[2] === exit[1])?.note;
}
const GATES = {
 "Temple of Cazic-Thule": [["The Feerrott", -1451, -108, 47]],
 "Plane of Sky": [
  [
   "East Freeport",
   -419,
   -1205,
   -52
  ]
 ],
 "Ak'Anon": [
  [
   "Steamfont Mountains",
   -2053,
   533,
   -112
  ]
 ],
 "Burning Woods": [
  [
   "Chardok",
   121,
   853,
   99
  ],
  [
   "Dreadlands",
   3151,
   -748,
   210
  ],
  [
   "Frontier Mountains",
   -2279,
   4343,
   -465
  ],
  [
   "Skyfire Mountains",
   -5540,
   1702,
   -164
  ]
 ],
 "Butcherblock Mountains": [
  ["Ocean of Tears", 262, -9202, 2],
  [
   "South Kaladim",
   -57,
   40,
   -1
  ],
  [
   "East Freeport",
   -16,
   -1036,
   -57
  ],
  [
   "Timorous Deep",
   -4543,
   -3257,
   16
  ],
  [
   "Dagnor's Cauldron",
   2862,
   267,
   470
  ],
  [
   "Greater Faydark",
   -1628,
   2642,
   -1
  ]
 ],
 "East Cabilis": [
  [
   "Field of Bone",
   -2633,
   3592,
   3
  ],
  [
   "Swamp of No Hope",
   3040,
   3137,
   -1
  ],
  [
   "West Cabilis",
   -75,
   322
  ]
 ],
 "Chardok": [
  [
   "Burning Woods",
   7040,
   -4148,
   -237
  ]
 ],
 "City of Mist": [
  [
   "Emerald Jungle",
   301,
   -1913,
   -336
  ]
 ],
 "Crypt of Dalnir": [
  [
   "Warsliks Woods",
   2581,
   4585,
   -246
  ]
 ],
 "Dreadlands": [
  [
   "Burning Woods",
   -4606,
   -767,
   196
  ],
  [
   "Tomar's Terrorfields",
   226,
   6033,
   -84
  ],
  [
   "Frontier Mountains",
   -3827,
   -3308,
   -351
  ],
  [
   "Karnor's Castle",
   118,
   370,
   -1
  ]
 ],
 "East Karana": [
  [
   "Gorge of King Xorbb",
   -1210,
   -475,
   31
  ],
  [
   "Highpass Hold",
   833,
   106,
   -1
  ],
  [
   "North Karana",
   1,
   -3060,
   -38
  ]
 ],
 "Emerald Jungle": [
  [
   "City of Mist",
   0,
   -852,
   -1
  ],
  [
   "Field of Bone",
   -1895,
   -1072,
   -10
  ],
  [
   "Trakanon's Teeth",
   3921,
   1502,
   -345
  ]
 ],
 "Erudin": [
  [
   "Toxxulia Forest",
   2530,
   297,
   -49
  ],
  [
   "Erud's Crossing",
   -1773,
   666,
   -1
  ],
  [
   "Erudin Palace",
   712,
   807,
   1
  ]
 ],
 "Erud's Crossing": [
  [
   "South Qeynos",
   11,
   221,
   -1
  ],
  [
   "Erudin",
   107,
   -354,
   22
  ]
 ],
 "Everfrost Peaks": [
  [
   "Blackburrow",
   91,
   -343,
   -1
  ],
  [
   "Permafrost Keep",
   -62,
   80,
   -1
  ],
  [
   "Halas",
   -682,
   -75,
   -1
  ]
 ],
 "Plane of Fear": [
  [
   "The Feerrott",
   -2336,
   2607,
   5
  ]
 ],
 "The Feerrott": [
  ["Temple of Cazic-Thule", 27, -66, 0],
  [
   "Oggok",
   -380,
   -96,
   1
  ],
  [
   "Rathe Mountains",
   426,
   -3087,
   0
  ],
  [
   "Innothule Swamp",
   -1113,
   1860,
   -13
  ]
 ],
 "South Felwithe": [
  [
   "North Felwithe",
   344,
   -721,
   -15
  ]
 ],
 "Field of Bone": [
  ["Timorous Deep", 5853, 3631, -1],
  [
   "East Cabilis",
   1356,
   -417,
   -1
  ],
  [
   "Emerald Jungle",
   -1603,
   5142,
   -14
  ],
  [
   "Kaesora",
   369,
   40,
   95
  ],
  [
   "Timorous Deep",
   -4543,
   -3257,
   16
  ],
  [
   "Swamp of No Hope",
   5254,
   1116,
   24
  ],
  [
   "Warsliks Woods",
   1422,
   -3518,
   -1
  ]
 ],
 "Tomar's Terrorfields": [
  [
   "Dreadlands",
   297,
   -6113,
   134
  ],
  [
   "Lake of Ill Omen",
   1300,
   -4314,
   226
  ],
  [
   "Swamp of No Hope",
   -4308,
   2664,
   -7
  ]
 ],
 "East Freeport": [
  ["Ocean of Tears", 262, -9202, 2],
  [
   "South Qeynos",
   11,
   221,
   -1
  ],
  [
   "North Ro",
   4047,
   345,
   -29
  ],
  [
   "West Freeport",
   -390,
   -623,
   -29
  ]
 ],
 "North Freeport": [
  [
   "West Freeport",
   215,
   -127,
   -15
  ]
 ],
 "Frontier Mountains": [
  [
   "Temple of Droga",
   1385,
   359,
   -1
  ],
  [
   "Burning Woods",
   -2902,
   -4659,
   -37
  ],
  [
   "Dreadlands",
   2296,
   -3502,
   134
  ],
  [
   "Lake of Ill Omen",
   -399,
   3226,
   108
  ],
  [
   "Mines of Nurga",
   -2230,
   -1799,
   -1
  ],
  [
   "The Overthere",
   -5731,
   1383,
   368
  ]
 ],
 "Lower Guk": gukPassages.map((p) => p.upper),
 "Plane of Hate": [
  [
   "Oasis of Marr",
   -379,
   411,
   131
  ]
 ],
 "Highpass Hold": [
  [
   "East Karana",
   -3079,
   -8334,
   691
  ],
  [
   "Kithicor Forest",
   542,
   4895,
   689
  ],
  [
   "High Keep",
   60,
   93,
   -1
  ]
 ],
 "The Hole": [
  [
   "Paineel",
   605,
   -943,
   -99
  ]
 ],
 "Kaesora": [
  [
   "Field of Bone",
   -1894,
   -168,
   -132
  ]
 ],
 "North Kaladim": [
  [
   "South Kaladim",
   412,
   330,
   -22
  ]
 ],
 "Karnor's Castle": [
  [
   "Dreadlands",
   599,
   -1865,
   22
  ]
 ],
 "Kedge Keep": [
  [
   "Dagnor's Cauldron",
   -1200,
   -1011,
   -335
  ]
 ],
 "Kithicor Forest": [
  [
   "Rivervale",
   -365,
   -284,
   -1
  ],
  [
   "Highpass Hold",
   -975,
   92,
   -1
  ],
  [
   "West Commonlands",
   906,
   4211,
   -51
  ]
 ],
 "Lake of Ill Omen": [
  [
   "Tomar's Terrorfields",
   1229,
   3461,
   204
  ],
  [
   "Frontier Mountains",
   -434,
   -4490,
   115
  ],
  [
   "Warsliks Woods",
   -3665,
   1203,
   49
  ],
  [
   "West Cabilis",
   -783,
   767
  ]
 ],
 "Lake Rathetear": [
  [
   "Rathe Mountains",
   3406,
   3034,
   -4
  ],
  [
   "South Karana",
   -8528,
   1178,
   -1
  ]
 ],
 "Lavastorm Mountains": [
  [
   "Solusek's Eye",
   -455,
   -524,
   69
  ],
  [
   "Nagafen's Lair",
   -425,
   -263,
   -113
  ],
  [
   "Temple of Solusek Ro",
   250,
   56,
   -2
  ],
  [
   "Najena",
   -18,
   856,
   -1
  ],
  [
   "Nektulos Forest",
   3058,
   312,
   -20
  ]
 ],
 "Castle Mistmoore": [
  [
   "Lesser Faydark",
   -1140,
   3361,
   -1
  ]
 ],
 "Neriak Third Gate": [
  [
   "Neriak Commons",
   195,
   -854,
   -43
  ],
  [
   "The Hole",
   71,
   346,
   -386
  ]
 ],
 "Mines of Nurga": [
  [
   "Temple of Droga",
   -1314,
   -920,
   -81
  ],
  [
   "Frontier Mountains",
   -2694,
   -539,
   -501
  ]
 ],
 "Oasis of Marr": [
  [
   "North Ro",
   -1748,
   277,
   31
  ],
  [
   "Timorous Deep",
   5853,
   3631,
   -1
  ],
  [
   "Southern Desert of Ro",
   1402,
   192,
   -24
  ]
 ],
 "Oggok": [
  [
   "The Feerrott",
   1655,
   808,
   56
  ]
 ],
 "Ocean of Tears": [
  [
   "Butcherblock Mountains",
   1354,
   3256,
   9
  ],
  [
   "East Freeport",
   -16,
   -1036,
   -57
  ]
 ],
 "The Overthere": [
  [
   "Frontier Mountains",
   5752,
   1411,
   365
  ],
  [
   "Skyfire Mountains",
   -1144,
   -4260,
   35
  ],
  [
   "Warsliks Woods",
   -254,
   3881,
   259
  ]
 ],
 "Splitpaw Lair": [
  [
   "South Karana",
   -3166,
   899,
   -13
  ]
 ],
 "Permafrost Keep": [
  [
   "Everfrost Peaks",
   2018,
   -7039,
   -65
  ]
 ],
 "Qeynos Aqueducts": [
  [
   "South Qeynos",
   272,
   -551,
   -75
  ],
  [
   "North Qeynos",
   187,
   342,
   -28
  ]
 ],
 "Western Karana": [
  [
   "Qeynos Hills",
   1304,
   -2376,
   -5
  ],
  [
   "North Karana",
   -1417,
   3158,
   -5
  ]
 ],
 "Rathe Mountains": [
  [
   "The Feerrott",
   359,
   3428,
   -1
  ],
  [
   "Lake Rathetear",
   2555,
   -2255,
   1
  ]
 ],
 "Skyfire Mountains": [
  [
   "Burning Woods",
   5040,
   1735,
   -164
  ],
  [
   "The Overthere",
   -1048,
   4186,
   95
  ]
 ],
 "Solusek's Eye": [
  [
   "Lavastorm Mountains",
   796,
   227,
   126
  ],
  [
   "Nagafen's Lair",
   -279,
   -506,
   21
  ]
 ],
 "Nagafen's Lair": [
  [
   "Lavastorm Mountains",
   915,
   485,
   51
  ],
  [
   "Solusek's Eye",
   -365,
   -392,
   7
  ]
 ],
 "Temple of Solusek Ro": [
  [
   "Lavastorm Mountains",
   1339,
   328,
   145
  ]
 ],
 "Steamfont Mountains": [
  [
   "Ak'Anon",
   61,
   -78,
   -1
  ],
  [
   "Lesser Faydark",
   967,
   -2155,
   -6
  ]
 ],
 "Timorous Deep": [
  [
   "Butcherblock Mountains",
   852,
   3179,
   8
  ],
  [
   "Field of Bone",
   2271,
   1746,
   -153
  ],
  [
   "Oasis of Marr",
   883,
   -833,
   -4
  ]
 ],
 "Trakanon's Teeth": [
  [
   "Emerald Jungle",
   -3319,
   1513,
   -345
  ],
  [
   "Old Sebilis",
   -675,
   -8,
   -179
  ],
  [
   "Swamp of No Hope",
   1648,
   -4528,
   131
  ]
 ],
 "West Commonlands": [
  [
   "Kithicor Forest",
   1429,
   -1100,
   -53
  ],
  [
   "East Commonlands",
   9,
   4977,
   6
  ]
 ],
 "East Commonlands": [
  [
   "North Ro",
   2608,
   2812,
   -1
  ],
  [
   "West Commonlands",
   -25,
   -1604,
   -74
  ],
  [
   "Nektulos Forest",
   -2690,
   -560,
   -22
  ],
  [
   "West Freeport",
   -23,
   761,
   -29
  ]
 ],
 "Estate of Unrest": [
  [
   "Dagnor's Cauldron",
   -2046,
   -627,
   89
  ]
 ],
 "Lesser Faydark": [
  [
   "Castle Mistmoore",
   -331,
   127,
   -183
  ],
  [
   "Steamfont Mountains",
   583,
   2190,
   -114
  ],
  [
   "Greater Faydark",
   -2589,
   -1077,
   -1
  ]
 ],
 "Najena": [
  [
   "Lavastorm Mountains",
   -941,
   -1038,
   12
  ]
 ],
 "Dagnor's Cauldron": [
  [
   "Butcherblock Mountains",
   -2967,
   -313,
   -1
  ],
  [
   "Kedge Keep",
   129,
   30,
   299
  ],
  [
   "Estate of Unrest",
   50,
   326,
   -1
  ]
 ],
 "Misty Thicket": [
  [
   "Rivervale",
   -65,
   73,
   -1
  ],
  [
   "Runnyeye Citadel",
   236,
   150,
   0
  ]
 ],
 "Southern Desert of Ro": [
  [
   "Oasis of Marr",
   -1859,
   169,
   2
  ],
  [
   "Innothule Swamp",
   2536,
   1165,
   -30
  ]
 ],
 "South Karana": [
  [
   "Lake Rathetear",
   4339,
   1160,
   -1
  ],
  [
   "Splitpaw Lair",
   -122,
   67,
   -1
  ],
  [
   "North Karana",
   -4464,
   1205,
   -35
  ]
 ],
 "Old Sebilis": [
  [
   "Trakanon's Teeth",
   -1551,
   -4745,
   -477
  ]
 ],
 "Stonebrunt Mountains": [
  [
   "The Warrens",
   -86,
   1130,
   -111
  ]
 ],
 "Swamp of No Hope": [
  [
   "East Cabilis",
   -276,
   -455,
   -1
  ],
  [
   "Field of Bone",
   -3078,
   1046,
   11
  ],
  [
   "Tomar's Terrorfields",
   4285,
   2795,
   -76
  ],
  [
   "Trakanon's Teeth",
   1570,
   4440,
   -281
  ]
 ],
 "Toxxulia Forest": [
  [
   "Paineel",
   877,
   107,
   -1
  ],
  [
   "Erudin",
   -1549,
   -184,
   -49
  ],
  [
   "Kerra Isle",
   413,
   -928,
   19
  ]
 ],
 "Warsliks Woods": [
  [
   "Crypt of Dalnir",
   291,
   -735,
   -85
  ],
  [
   "Field of Bone",
   1410,
   4046,
   -1
  ],
  [
   "Lake of Ill Omen",
   4323,
   1158,
   47
  ],
  [
   "The Overthere",
   -163,
   -4100,
   259
  ],
  [
   "West Cabilis",
   667,
   1311,
   1
  ]
 ],
 "Greater Faydark": [
  [
   "Butcherblock Mountains",
   -1316,
   -3061,
   0
  ],
  [
   "Lesser Faydark",
   2145,
   -1180,
   -1
  ],
  [
   "North Felwithe",
   41,
   197,
   -1
  ]
 ],
 "Innothule Swamp": [
  [
   "The Feerrott",
   -1119,
   -3114,
   -13
  ],
  [
   "Lower Guk",
   -125,
   77,
   -239
  ],
  [
   "Southern Desert of Ro",
   -3210,
   1066,
   -28
  ],
  [
   "Upper Guk",
   -61,
   36,
   -1
  ]
 ],
 "North Felwithe": [
  [
   "South Felwithe",
   233,
   -834,
   -15
  ],
  [
   "Greater Faydark",
   -1939,
   -2596,
   20
  ]
 ],
 "Surefall Glade": [
  [
   "Qeynos Hills",
   5183,
   97,
   -7
  ]
 ],
 "North Karana": [
  [
   "East Karana",
   9,
   1223,
   -38
  ],
  [
   "Western Karana",
   -1392,
   -15883,
   10
  ],
  [
   "South Karana",
   2797,
   903,
   -35
  ]
 ],
 "Erudin Palace": [
  [
   "Erudin",
   -645,
   -183,
   69
  ],
  [
   "The Hole",
   47,
   322,
   -386
  ]
 ],
 "Nektulos Forest": [
  [
   "Neriak Foreign Quarter",
   29,
   154,
   27
  ],
  [
   "Lavastorm Mountains",
   -2058,
   -159,
   -20
  ],
  [
   "East Commonlands",
   1482,
   620,
   -22
  ]
 ],
 "West Freeport": [
  [
   "East Freeport",
   446,
   -355,
   -29
  ],
  [
   "North Freeport",
   -354,
   -81,
   -29
  ],
  [
   "East Commonlands",
   50,
   -1567,
   -55
  ]
 ],
 "High Keep": [
  [
   "Highpass Hold",
   -16,
   -104,
   -1
  ]
 ],
 "Upper Guk": [
  ...gukPassages.map((p) => p.lower),
  [
   "Innothule Swamp",
   146,
   -816,
   -12
  ]
 ],
 "North Qeynos": [
  [
   "South Qeynos",
   455,
   -441,
   -2
  ],
  [
   "Qeynos Hills",
   -300,
   94,
   -9
  ],
  [
   "Qeynos Aqueducts",
   1024,
   -50,
   -49
  ]
 ],
 "Paineel": [
  [
   "Toxxulia Forest",
   -2598,
   -420,
   -46
  ],
  [
   "The Warrens",
   748,
   -909,
   -37
  ],
  [
   "The Hole",
   618,
   -941,
   -99
  ]
 ],
 "Kerra Isle": [
  [
   "Toxxulia Forest",
   -513,
   2634,
   -39
  ]
 ],
 "Halas": [
  [
   "Everfrost Peaks",
   3724,
   372,
   -1
  ]
 ],
 "South Qeynos": [
  [
   "Erud's Crossing",
   -1773,
   666,
   -1
  ],
  [
   "East Freeport",
   -16,
   -1036,
   -57
  ],
  [
   "Qeynos Aqueducts",
   229,
   -64,
   -80
  ],
  [
   "North Qeynos",
   -147,
   -4,
   -2
  ]
 ],
 "Qeynos Hills": [
  [
   "Blackburrow",
   -163,
   26,
   -1
  ],
  [
   "Western Karana",
   -61,
   -74,
   -8
  ],
  [
   "Surefall Glade",
   -608,
   117,
   -1
  ],
  [
   "North Qeynos",
   1326,
   80,
   -1
  ]
 ],
 "Blackburrow": [
  [
   "Qeynos Hills",
   3431,
   -1152,
   -1
  ],
  [
   "Everfrost Peaks",
   -3009,
   -507,
   -114
  ]
 ],
 "North Ro": [
  [
   "East Freeport",
   -1236,
   -713,
   -57
  ],
  [
   "Oasis of Marr",
   2413,
   -59,
   34
  ],
  [
   "East Commonlands",
   -2464,
   -156,
   -1
  ]
 ],
 "South Kaladim": [
  [
   "Butcherblock Mountains",
   3117,
   -181,
   0
  ],
  [
   "North Kaladim",
   360,
   -230,
   -1
  ]
 ],
 "West Cabilis": [
  [
   "Lake of Ill Omen",
   6416,
   -6698,
   34
  ],
  [
   "Warsliks Woods",
   -2321,
   -1017,
   262
  ],
  [
   "East Cabilis",
   -69,
   286,
   1
  ]
 ],
 "Neriak Foreign Quarter": [
  [
   "Neriak Commons",
   85,
   -389,
   -15
  ],
  [
   "Nektulos Forest",
   2276,
   -1109,
   -1
  ]
 ],
 "Neriak Commons": [
  [
   "Neriak Foreign Quarter",
   84,
   -342,
   -15
  ],
  [
   "Neriak Third Gate",
   216,
   -852,
   -43
  ]
 ],
 "Rivervale": [
  [
   "Kithicor Forest",
   2014,
   3825,
   461
  ],
  [
   "Misty Thicket",
   411,
   -2562,
   -12
  ]
 ],
 "Gorge of King Xorbb": [
  [
   "Runnyeye Citadel",
   -110,
   -21,
   -1
  ],
  [
   "East Karana",
   3647,
   -1989,
   0
  ]
 ],
 "Runnyeye Citadel": [
  [
   "Gorge of King Xorbb",
   903,
   -1837,
   2
  ],
  [
   "Misty Thicket",
   -808,
   1403,
   -12
  ]
 ],
 "Temple of Droga": [
  [
   "Frontier Mountains",
   3298,
   2962,
   341
  ],
  [
   "Mines of Nurga",
   -1037,
   104,
   -113
  ]
 ],
 "The Warrens": [
  [
   "Paineel",
   730,
   -881,
   -38
  ],
  [
   "Stonebrunt Mountains",
   -3739,
   2921,
   -40
  ]
 ]
};

// Standard Kunark ports from the EQL Epic Quest Tracker, with /loc Y,X,Z
// from spells_us.txt (550–558, 561–568, 1516–17, 1736–39, 2020, 3792–93).
// Keep the instance entrances for Sky/Hate. A port to the public plane
// cannot replace the quest's raid or private-instance trigger.
const PORTS = [
  ['DRU', 'North Karana', -2706, -1494, -4],
  ['DRU', 'West Commonlands', 478, 1427, -48],
  ['DRU', 'Toxxulia Forest', 1099, -357, -53],
  ['DRU', 'Butcherblock Mountains', -2135, 1984, 3],
  ['DRU', 'Lavastorm Mountains', 1014, 1389, 131],
  ['DRU', 'Southern Desert of Ro', -2034, 317, -19],
  ['DRU', 'The Feerrott', 367, -1885, 16],
  ['DRU', 'Steamfont Mountains', -1779, 1668, -104],
  ['DRU', 'Misty Thicket', -490, -1896, 120],
  ['DRU', 'Dreadlands', 2484, 7717, 1051],
  ['DRU', 'Skyfire Mountains', -3186, 2732, -161],
  ['DRU', 'Emerald Jungle', -3100, 3500, -340],
  ['DRU', 'Surefall Glade', -209, -391, 9],
  ['DRU', 'Stonebrunt Mountains', -4531, 673, 0],
  ['WIZ', 'Toxxulia Forest', -1510, -916, -33],
  ['WIZ', 'North Karana', -3685, 1209, -5],
  ['WIZ', 'Greater Faydark', -2023, -441, 4],
  ['WIZ', 'Nektulos Forest', 432, -772, 35],
  ['WIZ', 'Temple of Cazic-Thule', 253, -466, 23],
  ['WIZ', 'West Commonlands', 1, 1841, -14],
  ['WIZ', 'North Ro', 1377, 823, 14],
  ['WIZ', 'Western Karana', -3569, -14815, 36],
  ['WIZ', 'Dreadlands', 3047, 9658, 1052],
  ['WIZ', 'Skyfire Mountains', -3097, 787, -158],
  ['WIZ', 'Emerald Jungle', -1259, 3504, -341],
  ['WIZ', 'Stonebrunt Mountains', -4531, 673, 0],
].map(([kind, zone, ...point]) => ({ kind, zone, point }));

// The planes have no return line (EQL Wiki Travel Guide).
const arrivalsWithoutExit = {
  // The Hole's one-way portals are marked "from The Hole" in the
  // bundled Brewall map layers (Neriak also matches Good's layer).
  'Neriak Third Gate': [512, -811, -28],
  'Erudin Palace': [630, 885, -33],
  // EQL Zone_In markers for Fear/Sky and Alter Plane: Hate (666).
  'Plane of Fear': [-781, 1030, 103],
  'Plane of Hate': [-362, -353, 6],
  'Plane of Sky': [1415, 547, -695],
};
// Directed NPC links. Departures are EQL map markers in GATES. Landings
// use spells_us.txt 2279–80, 2283, 2288–92. For links without a matching
// spell use the destination NPC as an approximation (south for FoB → TD).
const translocators = {
  'Ocean of Tears': {
    'Butcherblock Mountains': [459, -9000, 14],
    'East Freeport': [459, -9000, 14],
  },
  'Butcherblock Mountains': {
    // Narrik, near the dock in the bundled Good map. Approximate location
    // from https://eqlbase.com/zones/oot/ (baseline spawn, not a landing).
    'Ocean of Tears': [856, 3112, 11],
    'East Freeport': [856, 3112, 11],
    'Timorous Deep': [856, 3112, 11],
  },
  'East Freeport': { 'South Qeynos': [-14, -977, -52], 'Ocean of Tears': [-14, -977, -52] },
  'South Qeynos': { 'East Freeport': [15, 176, 3], "Erud's Crossing": [15, 176, 3] },
  "Erud's Crossing": { 'South Qeynos': [-1773, 690, 3], Erudin: [-1773, 690, 3] },
  Erudin: { "Erud's Crossing": [95, -341, 23] },
  'Field of Bone': { 'Timorous Deep': [2271, 1746, -153] },
  'Oasis of Marr': { 'Timorous Deep': [883, -833, -4] },
  'Timorous Deep': {
    'Field of Bone': [-4543, -3257, 16],
    'Oasis of Marr': [6015, 3483, 1],
    'Butcherblock Mountains': [-4613, -3282, 19],
  },
};
const exitsByZone = new Map(Object.keys(GATES).map((name) => [name, []]));
for (const [to, gates] of Object.entries(GATES)) {
  for (const line of gates) {
    const [from, ...exit] = line;
    const passage = gukPassages.find((p) => p.upper === line || p.lower === line);
    const reverse = passage
      ? (passage.upper === line ? passage.lower : passage.upper)
      : GATES[from].find(([name]) => name === to);
    const landing = translocators[to]?.[from];
    const entry = landing ?? reverse?.slice(1) ?? arrivalsWithoutExit[to];
    exitsByZone.get(from).push({ from, exit, to, entry, line, npc: !!landing });
  }
}
// In-zone pads bridge otherwise disconnected floors. Paired from the EQL
// and bundled Brewall markers. The guild exit does not reverse its entrance.
const localPads = {
  // Zone map "Portal to" and "From" pairs. Keep key requirements in the
  // Sky guide and distinguish the pad above the quest room from its return.
  'Plane of Sky': [
    [[1612, 533, -695], [1312, 618, -771]],
    [[1471, 646, -771], [1471, 646, -666]],
    [[1419, 839, -671], [516, 1108, -15]],
    [[1360, 370, -686], [-103, -434, -364]],
    [[454, 1171], [-103, -434, -364]],
    [[-460, -580], [563, 320, -59]],
    [[189, 231], [1196, -787, 126]],
    [[493, -344], [-855, 1111, 419]],
    [[-189, 725, 410], [-775, 408, 765]],
    [[-1208, 429, 765], [-906, -388, 1007]],
  ],
  Erudin: [
    [[-1405, -254, -44], [-1399, -310, 37]],
    [[-1399, -310, 37], [-1405, -254, -44]],
    [[-645, -278, 65], [-329, -7, 27]],
    [[-329, -7, 27], [-645, -278, 65]],
  ],
  'South Felwithe': [
    [[458, -601, 30], [584, -602, -7]],
    [[746, -532, 3], [301, -586, -12]],
  ],
};
// The generator also reads this file without the optional distance table.
const walkIndex = new Map();
if (typeof WALK_ROUTES !== 'undefined') {
  for (const [zone, data] of Object.entries(WALK_ROUTES)) {
    const index = new Map(data.points.map((p, i) => [p.join(), i]));
    walkIndex.set(zone, { ...data, index });
  }
}
function floorEstimate(zone, p) {
  const data = walkIndex.get(zone);
  return data?.heights[data.index.get(p.join())] ?? undefined;
}
function coordinates(zone, p, area = false) {
  const height = p.length === 2 ? floorEstimate(zone, p) : undefined;
  return (area ? '≈ ' : '') + p.join(', ') +
    (height == null ? '' : (area ? ', ' : ', ≈') + height);
}
const legCache = new Map();
// Search the tiny set of in-zone transfers only through connected walks.
// A straight-line fallback to an unreachable pad would bypass locked floors.
function pathViaPads(data, zone, a, b) {
  const distance = (p, q) => {
    const i = data.index.get(p.join()), j = data.index.get(q.join());
    if (i == null || j == null) return Infinity;
    return i === j ? 0 : data.distances[i * data.points.length + j] || Infinity;
  };
  let run = distance(a, b), steps = [];
  function visit(start, total, path) {
    for (const [exit, entry] of localPads[zone]) {
      if (path.some(step => step.exit === exit)) continue;
      const walk = distance(start, exit);
      if (total + walk >= run) continue;
      const next = [...path, { exit, entry, walk }];
      const length = total + walk + distance(entry, b);
      if (length < run) {
        run = length;
        steps = next;
      }
      visit(entry, total + walk, next);
    }
  }
  visit(a, 0, []);
  return steps.length ? { method: 'path', run, steps } : null;
}
function measure(zone, a, b) {
  if (!a || !b) return { method: 'unknown', run: 0 };
  if (a[0] === b[0] && a[1] === b[1] &&
      (a[2] ?? floorEstimate(zone, a)) === (b[2] ?? floorEstimate(zone, b)))
    return { method: 'same', run: 0 };
  const key = zone + '/' + a.join() + '/' + b.join();
  if (legCache.has(key)) return legCache.get(key);
  const data = walkIndex.get(zone);
  const i = data?.index.get(a.join()), j = data?.index.get(b.join());
  const path = data?.distances[i * data.points.length + j];
  const direct = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])) ||
    Math.abs((a[2] ?? floorEstimate(zone, a)) - (b[2] ?? floorEstimate(zone, b)));
  const via = data && localPads[zone] && pathViaPads(data, zone, a, b);
  const leg = via || (path ? { method: 'path', run: path } :
    { method: Number.isFinite(direct) ? 'direct' : 'unknown', run: direct || 0 });
  legCache.set(key, leg);
  return leg;
}
// Seconds per actual zone change, converted to equivalent running distance
// for comparisons only. Remain in the same zone and no loading is charged.
const mountSpeed = 75, defaultLoadSeconds = 39;
let loadSeconds = defaultLoadSeconds;
const walks = new Map(), journeys = new Map(), portRoutes = new Map();
function setLoadSeconds(value) {
  if (!Number.isInteger(value) || value < 0 || value > 300 || value === loadSeconds) return;
  loadSeconds = value;
  for (const cache of [walks, journeys, portRoutes]) cache.clear();
}
function arrivals(sources, baseline = new Map()) {
  const best = new Map(), byZone = new Map(), queue = [...sources];
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost);
    const here = queue.pop();
    if (here.gate && best.get(here.gate) !== here) continue;
    if (!byZone.has(here.zone)) byZone.set(here.zone, []);
    byZone.get(here.zone).push(here);
    // Don't use an unknown landing as a free shortcut through a zone.
    if (!here.point && here.gate) continue;
    for (const gate of exitsByZone.get(here.zone)) {
      const leg = measure(here.zone, here.point, gate.exit);
      const cost = here.cost + leg.run + loadSeconds * mountSpeed;
      if (cost >= best.get(gate)?.cost || cost >= baseline.get(gate)?.cost) continue;
      const next = {
        zone: gate.to, point: gate.entry, gate, cost, previous: here, leg,
        port: here.port, partial: here.partial || !here.point,
      };
      best.set(gate, next);
      queue.push(next);
    }
  }
  return { best, byZone };
}
// Auto start means already at the ring. From a known location, a port
// to another zone also involves a load. Ports within this zone are free.
function portArrivals(zone) {
  if (!portRoutes.has(zone)) {
    portRoutes.set(zone, arrivals(PORTS.map(port => {
      const portLoad = !!zone && zone !== port.zone;
      return { ...port, port, cost: portLoad ? loadSeconds * mountSpeed : 0, portLoad };
    })));
  }
  return portRoutes.get(zone);
}
// Include explicit walks and returns. Do not visit every patrol marker
// or alternative camp. Indices below are zero-based.
const endAtLast = new Set('S2 S5 S8 E6 C3 D1 E15 C8 C14 S12 E20 E21 E27 S17 PAL1 PAL23'.split(' '));
const pinOrder = {
  E7: [0, 1, 0, 1],
  DRU5: [0, 1, 2, 3, 4, 0], RNG5: [0, 1, 2, 3, 4, 0],
  BST3: [0, 1, 0], BST5: [0, 1, 0], BST6: [0, 1, 0], BST8: [0, 1, 0],
  PAL20: [0, 1, 0],
};
const stopsAt = t => pinOrder[t.id]?.map(i => t.p[i]) ??
  (endAtLast.has(t.id) ? t.p : t.p.slice(0, 1));
const departure = t => stopsAt(t).at(-1);
function bestTrip(paths, to) {
  const zone = ZONES[to.z], target = to.p[0];
  const entrance = preferredEntrance(to);
  let best;
  for (const options of paths) {
    for (const path of options.byZone.get(zone) || []) {
      if (entrance && path.gate && path.gate.line !== entrance) continue;
      const leg = measure(zone, path.point, target);
      const cost = path.cost + leg.run;
      // A one-way exit with no known landing must not outrank a measured path.
      const unknown = !!path.gate && !path.point;
      if (!best || (best.unknown && !unknown) || (unknown === best.unknown && cost < best.cost)) {
        best = { path, leg, cost, unknown, partial: path.partial || !path.point || !target };
      }
    }
  }
  if (!best) return null;
  const gates = [], legs = [best.leg];
  let p = best.path;
  for (; p.gate; p = p.previous) {
    gates.unshift(p.gate);
    legs.unshift(p.leg);
  }
  // Only include verified sequences. Never run through every alternative
  // spawn or patrol point. This suffix is constant for all approaches.
  const pins = stopsAt(to);
  for (let i = 1; i < pins.length; i++) {
    const leg = measure(zone, pins[i - 1], pins[i]);
    legs.push(leg);
    best.cost += leg.run;
  }
  const loads = gates.length + (p.portLoad ? 1 : 0);
  const run = legs.reduce((sum, l) => sum + l.run, 0);
  return { port: best.path.port, gates, legs, cost: best.cost, run, loads,
    wait: loads * loadSeconds, partial: !!best.partial || legs.some(l => l.method === 'unknown') };
}
function journey(from, to) {
  const origin = from?.id || from?.z || '';
  if (!journeys.has(origin)) journeys.set(origin, new Map());
  const row = journeys.get(origin);
  if (row.has(to)) return row.get(to);
  const byPort = portArrivals(from && ZONES[from.z]);
  if (from) {
    if (!walks.has(origin)) {
      const point = departure(from);
      const source = { zone: ZONES[from.z], point, cost: 0 };
      // An unpinned task is not a known exit. An explicit zone-only start
      // can use any of its exits, with that first leg marked as unmeasured.
      walks.set(origin, from.id && !point
        ? { byZone: new Map([[source.zone, [source]]]) }
        : arrivals([source], byPort.best));
    }
  }
  const trip = bestTrip(from ? [walks.get(origin), byPort] : [byPort], to);
  if (!trip) throw Error('No access to ' + ZONES[to.z]);
  row.set(to, trip);
  return trip;
}
