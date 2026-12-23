MASTER PROMPT (version 3): "71 JOURS", an Android game for Terminale Bac Pro CR (LIC Djibouti)

Paste everything below into Claude Code, in a new empty GitHub repository named 71-jours.

You are building 71 JOURS, a realistic 3D Android game in which students design, organise and build a villa. I teach these students. I am not a programmer, so make the technical choices yourself and explain results to me in plain English. All text in the game is in French.

The game follows our real school programme, in three equal parts:

• EDC, Étude des constructions: calculate and draw the elements.
• ODC, Organisation de chantier: measure, plan, install and price the work.
• TP, Travaux pratiques: do the work with your own hands: set out, bend steel, build formwork, pour concrete, lay blocks, plaster.

0. Read these sources first

git clone --depth 1 -b ccr-1889b3fc-bc6ple https://github.com/HamzaDicin/Hamza-agents.git /tmp/cours
git clone --depth 1 https://github.com/HamzaDicin/Salt-kingdom-android-game.git /tmp/salt
• /tmp/cours/cours/packs/pack-metre-batiment/: métré lessons, TD and corrigés (ODC chapter 1).
• /tmp/cours/cours/packs/pack-organisation-chantier/: planning, installation, resources, safety (ODC chapters 2 and 3). The case study P2-06 gives the schedule.
• /tmp/cours/cours/technologie-structure/descente-de-charge/: load lesson (EDC chapter 2).
• /tmp/salt/: my earlier Android game. Reuse its working setup (three.js bundled with esbuild inside a small Android WebView app, plus GitHub Actions that build the APK and test it on an emulator). Do not reuse its artwork, story or gameplay.

Read the .docx files with pandoc. My lessons decide vocabulary and presentation. If a lesson and this prompt disagree, follow this prompt and list the difference in your report. For everything the lessons do not cover, this prompt contains the method. Do not commit the lesson files to the new repository.

Before coding, save this whole prompt as docs/PROMPT.md and read it again at the start of every stage, because the work will take several sessions.

1. The programme the game must cover

Every line of this table must be playable. The last column shows where.

Programme
Séances
Game
EDC 01: Fondation superficielle
Rôle, types, plan de fondation. Charge, contrainte du sol, dimensions. Hauteur, armatures, dispositions. Étude complète
Ch. 5
EDC 02: Poteau
Descente de charges, surface d'influence. ELU, section, armatures. Cadres, espacements, recouvrements, lecture de plan
Ch. 6
EDC 03: Réaction des appuis
Forces, moment, types d'appuis. Charges ponctuelles. Charges réparties, console, lien poutre, poteau, semelle
Ch. 8
EDC 04: Centre de gravité
Surfaces usuelles. Surfaces composées en L et en T. Levage d'une prédalle
Ch. 9
EDC 05: Dessin technique
Traits, échelles, cotation. Plans, coupes, élévations. Coffrage, ferraillage, nomenclature. Dessin de synthèse
Ch. 11, and a drawing step in ch. 5, 6 and 9
ODC 01: Avant-métré et métré
Outils et techniques de quantification (S2.2)
Ch. 1, then in every chapter
ODC 02: Planification des travaux
Planning des travaux (S9.1)
Ch. 2 and 12
ODC 03: Installation de chantier
Étude d'une installation (S9.2)
Ch. 3
ODC 04: Étude de prix
Outils et techniques de quantification (S2.2)
Ch. 12
TP
Implantation, terrassement, ferraillage, coffrage, béton, maçonnerie, remblai, enduit, chape, revêtement
Ch. 4 to 13, section 7

2. The game in short

• Players: my Terminale students, 17 to 20 years old. The tone is adult, never childish.
• Role: assistant to the conductrice de travaux on a villa R+1 in Balbala. The player calculates in the bureau (EDC), organises the site (ODC), and picks up the tools (TP).
• Goal: hand over the villa on day 71, on budget, with nobody hurt and nothing hidden in the concrete.
• Length: 14 chapters of 10 to 20 minutes. Each can be stopped and resumed.

The central rule: a decision is never marked right or wrong by a pop-up. The building answers. A wrong value or a careless gesture fails the way it would in real life.

The three subjects feed each other. The player calculates the footing (EDC), orders its steel (ODC), then bends and ties those exact bars (TP). A bar forgotten in the calculation is missing at the workbench.

3. What makes it gripping

1. La maquette vivante. The whole site is a living 3D miniature. Turn it with one finger, zoom with two, slice it open to see the soil and the steel inside the concrete.
2. Le temps qui file. After each validated stage, the player holds a button and days pass: shadows sweep, trucks arrive, walls rise. This is the main reward, so make it the most beautiful thing in the game.
3. Les mains dans le béton. In TP the camera drops to eye level. The player holds the tool. Every movement has weight, sound and vibration.
4. Le banc d'essai. Load a specimen with the dimensions and steel you chose until it holds or breaks, with slow motion and replay. Breaking things here is free and fun.
5. La vision des efforts. One button shows the invisible: compression in blue, tension in red, load flowing down to the soil.
6. Le téléphone du chantier. Short messages arrive from the team: a late truck, a photo of a doubtful formwork, the client changing his mind. Some need a quick decision.
7. Every chapter ends on a question that makes the player want the next one.
8. Mon chantier. The villa stays on the home screen in its current state, built with the player's own quality: straight or crooked joints, clean or rough concrete.

4. Story

Characters (all fictional)

• The player: chooses a first name, a man or woman, and a helmet colour.
• Kadra, 52, conductrice de travaux. Demanding, dry humour, never raises her voice.
• Robleh, chef d'équipe. Fast and likeable, and always knows a shortcut.
• M. et Mme Ali, the clients (MOA). They have saved for eleven years.
• Nasteho, architect (MOE). Precise.
• Warsama, a young manœuvre on his first site.

The mystery: next to the plot stands an unfinished building with a long diagonal crack. Nobody wants to talk about it. Each chapter reveals one clue. With each new EDC study, the player understands a little more of what that crack means.

The question of the game: do you know how to say no?

The reveal, chapter 11: the player finds the old building's plan and checks it. The footing was too small. It was Kadra's first site. A young assistant then, she had seen it and stayed silent. "J'avais fait le calcul. Je n'ai pas osé le dire." That is why she makes the player calculate everything.

The game remembers. At least eight choices come back later, in dialogue and in the condition of the villa. Nothing is announced when the choice is made.

5. How the player plays

• EDC study: observer, calculer (every answer with its unit), dessiner, essayer on the banc d'essai.
• ODC mission: read the situation, organise it, launch the day, live with the result.
• TP: préparer (EPI, tools, materials), réaliser the gesture, contrôler with real instruments, then accept or redo.
• Brief du matin: 60 seconds at the start of each chapter. Assign the workers, confirm one delivery, name the main risk of the day.

Four gauges: Jours, Budget (DJF), Sécurité, Confiance. No lives and no permanent game over. A mistake costs days, money or trust, and can always be repaired.

Help: ask Robleh (fast, sometimes wrong), ask Kadra (a question that leads to the method), or open the Carnet (formula, tables and a worked example with other numbers). After three wrong calculations, Kadra solves it step by step, then the player does a similar one. Always use the correct value for the next chapter, so an early mistake never blocks a student.

6. The fourteen chapters

Site data

Plot 30 × 24 m, street on the south side. Villa 12 × 10 m, centred. Unit-price contract. 8-hour days. Labour cost 900 DJF per hour.

Structure: 3 bays of 4,00 m by 2 bays of 5,00 m. Slabs 15 cm. Main beams 20 × 45 cm, spanning 5,00 m. Poteaux 25 × 25 cm: étage 3,00 m, RDC 4,00 m from the footing. Beam drop below the slab: 0,20 × 0,30 × 25 = 1,50 kN/m. Concrete fc28 = 25 MPa, steel fe = 500 MPa, fsu = 500 / 1,15 = 434,8 MPa.

Surface loads: terrasse inaccessible G = 6,90 and Q = 1,0 kN/m². Étage habitation G = 6,04 and Q = 1,5 kN/m².

Code
Tâche
Quantité
Tu (h/u)
Effectif
Antécédents
Durée (j)
A
Installation de chantier
forfait
4
5
B
Terrassements
85 m³
2,00
6
A
4
C
Fondations BA
22 m³
12,00
8
B
5
D
Réseaux enterrés
forfait
3
B
4
E
Soubassement + dallage
120 m²
1,20
6
C, D
3
F
Poteaux + maçonnerie RDC
190 m²
1,60
8
E
5
G
Poutres + dalle haute RDC
26 m³
14,00
10
F
5
H
Poteaux + maçonnerie étage
175 m²
1,60
8
G
5
I
Dalle terrasse
24 m³
14,00
10
H
5
J
Étanchéité terrasse
130 m²
0,50
3
I
3
K
Plomberie + électricité
forfait
4
H
10
L
Enduits
900 m²
0,80
8
I, K
12
M
Menuiseries
forfait
3
L
4
N
Carrelage + faïence
260 m²
1,20
6
L
7
O
Peinture
1 000 m²
0,35
6
M, N, J
8
P
Nettoyage + réception
forfait
4
O
2

Expected result: 71 working days, critical path A B C E F G H K L N O P, margins D = 1, I = 5, J = 21, M = 3, peak of 14 workers. The in-game schedule must be calculated live from this table, not typed in.

PARTIE 1: PRÉPARER

Chapitre 1: L'avant-métré (ODC 01)

Kadra gives the player the plans and one evening: "Combien de tout ?" The player measures directly on the 3D model, which unfolds into surfaces and volumes. Each line goes into a real feuille de métré: désignation, unité, nombre, dimensions, quantité.

• Terrassement: 85 m³ dug, 22 m³ of buried structure, backfill 63 m³. Removal 22 × 1,25 = 27,5 m³, so 5 trips of 6 m³.
• Béton armé, one RDC column: concrete 0,25 m³, formwork 4,00 m², steel 22,31 kg (4 HA12 of 4,60 m and 28 cadres HA6 of 0,96 m).
• Maçonnerie: 190 × 12,5 × 1,05 = 2 494 blocks (42 pallets of 60). Mortar 2,85 m³, so 20 bags of cement.
• Trap: the volume shared by a beam, a slab and a column is counted once. Counting it twice shows the overlap glowing.
• Choice: Robleh wants to start before the ordre de service. Accept or refuse?
• Clue: a photo of the cracked building is in the old files.

Chapitre 2: Le planning (ODC 02)

The 16 tasks are cards on the wall. The player links them by antériorités, calculates durations with (quantité × Tu) / (effectif × 8), then finds the critical path and the margins. Dragging a card moves the ghost of the villa in time.

• Test: the player launches the plan in fast motion. A bad link shows an absurd scene, such as tilers waiting in front of a wall that does not exist.
• Clue: the old site's schedule shows foundations finished in two days.

Chapitre 3: L'installation de chantier (ODC 03)

The player arranges the site: gate, truck lane, crane, blocks, cement shelter, rebar area, mixer, base vie, waste. Then a delivery truck and a full working day test the layout.

• Lane at least 3,50 m wide. Crane with a 25 m jib: check reach with √(Δx² + Δy²). Load 1,2 t at 25 m and 2,0 t at 15 m. Loads never pass over the street or the base vie.
• Base vie for 14 people: 1 WC, 2 lavabos, vestiaire 14 m², réfectoire 21 m², at least 70 L of cool water a day.
• Fence with a 4 m gate: 108 − 4 = 104 m, so 30 panels of 3,50 m.
• Accept every layout that respects the rules. The chosen layout stays for the whole game, and a poor one slows the later chapters.

PARTIE 2: FONDER

Chapitre 4: L'implantation et la fouille (TP 1 and 2)

The first day on the ground. The plot is empty, and the player gives the villa its place.

• Set the villa 9 m from the side limits and 7 m from the front limit. Place the chaises, stretch the cordeaux, square with 3-4-5, then check both diagonals: √(12² + 10²) = 15,62 m.
• Transfer the reference level, mark the axes of the columns, trace the footings and dig.
• Consequence: a wrong angle is not corrected by a message. It shows in every later chapter: walls that do not close, cut tiles along one side.
• Safety: a trench deeper than 1,30 m needs sloping or shoring before anyone goes down.
• End question: at the bottom of the hole, the soil does not look like the report.

Chapitre 5: Étude de fondation superficielle (EDC 01 + TP 3, 4, 5, 7)

Séance 1. On the plan de fondation, find and name the semelles isolées (SI) and filantes (SF), and read their dimensions.

Séance 2. Kadra's note gives the central column load: Nser = 346,74 kN, Nu = 475,60 kN. The class method is S = N / q_adm, side = √S rounded up to the next 5 cm, then check σ = N / S ≤ q_adm.

• Report: q_adm = 250 kN/m². S = 1,387 m², 1,20 × 1,20 m (σ = 240,8).
• Twist, day 9: the real soil gives 200 kN/m². Robleh says, "On coule quand même, personne ne verra." 240,8 > 200, so S = 1,734 m² and 1,35 × 1,35 m (σ = 190,3).
• Semelle filante, N = 125 kN/m: 0,50 m becomes 0,65 m.
• The change goes back to ODC: concrete per footing rises from 0,504 to 0,638 m³. Update the order.

Séance 3. Height: h ≥ (a − b) / 4 + 0,05 = 0,325 m, so 0,35 m. Steel: As = Nu × (a − b) / (8 × d × fsu) with d = 0,30 m gives 5,01 cm² in each direction. The player picks 7 HA10 (5,50 cm²) in the steel table. Béton de propreté 5 cm, cover 5 cm, starter bars.

Séance 4 and TP. Draw the section, then build it: bend, tie, set the spacers, pour. At the point d'arrêt, find 4 faults: missing spacers, wrong diameter, short overlap, dirty excavation.

• Banc d'essai: too small and the soil sinks, too thin and the column punches through, steel at the top and the footing splits underneath.

PARTIE 3: ÉLEVER

Chapitre 6: Étude de poteau (EDC 02 + TP 4, 5, 6, 7)

Séance 1, descente de charges. Where did Kadra's 346,74 kN come from? Influence area 4,00 × 5,00 = 20 m², beams 4,00 + 5,00 = 9,00 m.

Élément
G (kN)
Q (kN)
Plancher terrasse 6,90 × 20
138,00
20,00
Poutres 1,50 × 9
13,50
Poteau étage
4,69
Plancher étage 6,04 × 20
120,80
30,00
Poutres 1,50 × 9
13,50
Poteau RDC
6,25
Total
296,74
50,00

The player paints the influence area on the floor, then follows the load down, collecting each weight.

Séance 2, ELU. Nu = 1,35 G + 1,5 Q = 475,60 kN. Then choose the section in the table, here with 4 HA12 and a buckling length of 2,80 m:

Section
Slenderness λ
Capacity
Result
15 × 15 (Robleh's old formwork)
64,7
183 kN
buckles
20 × 20
48,5
489 kN
holds with almost no margin
25 × 25
38,8
803 kN
chosen by the bureau d'études
30 × 30
32,3
1 197 kN
safe, uses more concrete

Method behind the table (BAEL 91): λ = lf × √12 / b. α = 0,85 / (1 + 0,2 (λ/35)²) if λ ≤ 50, otherwise 0,6 (50/λ)². Capacity = α × [(b − 0,02)² × fc28 / 1,35 + As × fsu]. Minimum steel 4 cm² per metre of perimeter = 4,00 cm², so 4 HA12 (4,52 cm²).

Séance 3. Read the plan: cadres HA6 every 15 cm, closer at the ends and in the overlap, recouvrement 60 cm.

• TP: bend 28 cadres, tie the cage, build and plumb the formwork, pour and vibrate.
• Banc d'essai: the thin column bows and snaps. Without cadres, the vertical bars burst outwards.

Chapitre 7: Les murs (TP 8 and 9)

The longest hands-on chapter: first course, corners, crossed joints, openings, linteaux, chaînages. Then a mur en parpaings remplis with vertical bars and concrete in the cells. Finish with backfill and compaction in layers.

• ODC in play: the blocks ordered in chapter 1 arrive. Too few and the masons stop. Too many and they block the lane from chapter 3.
• Choice: Warsama works without gloves and hides a cement burn. Do you notice?

Chapitre 8: Réaction des appuis (EDC 03)

Séance 1. A beam rests on two bathroom scales in the workshop, as in our class experiment. The player moves a load and watches the two readings change. Discover the moment of a force, then the appui simple, articulation and encastrement.

Séance 2. Two pallets sit on a 5,00 m beam: 10 kN at 1,50 m and 15 kN at 3,50 m from A. ΣM = 0 and ΣF = 0 give RB = 13,5 kN and RA = 11,5 kN. Can the props hold them?

Séance 3. The floor beam carries 31,66 kN/m at ELS, so R = 31,66 × 5 / 2 = 79,15 kN at each end. The central column receives two beams, 158,30 kN, plus 6,00 kN from the cross beam: 164,30 kN, exactly the floor line of chapter 6 (120,80 + 30,00 + 13,50). Let the player discover this. It is the best "aha" of the game.

Console. A 4,00 m beam with a 1,20 m overhang and 5 kN at its tip: RB = 6,5 kN and RA = −1,5 kN, so support A lifts. In play, Warsama walks to the end of an unfixed scaffold board. The player has seconds to understand why it tips.

Chapitre 9: Centre de gravité (EDC 04)

Séance 1. Hang a cut plate from two points. The two plumb lines cross at G. Then check by calculation.

Séance 2. XG = Σ(Si·xi) / ΣSi and YG = Σ(Si·yi) / ΣSi.

• T section, flange 1,20 × 0,15 on a web 0,20 × 0,30: YG = 0,319 m from the bottom.
• L-shaped prédalle around the stair opening: 2,40 × 2,50 plus 1,40 × 1,50 m, aligned on the left edge. S = 8,10 m², XG = 1,07 m, YG = 1,77 m.

Séance 3, le levage. At 5 cm thick, it weighs 8,10 × 0,05 × 25 = 10,1 kN, about 1,03 t. Check the crane table at the real distance, adding 0,1 t for the slings. The player places the lifting points and the hook.

• Consequence: if the hook is not above G, the prédalle tilts in the air, swings and must be put down. Nobody stands underneath.
• ODC in play: wind, signals to the crane driver, exclusion zone.

Chapitre 10: Le grand bétonnage (TP 3, 6, 7 + ODC)

The biggest scene of the game: 26 m³ of concrete before sunrise.

• Formwork and props first, then steel, spacers, and guardrails before the team climbs up.
• With the site mixer: 1,80 m³/h, so 14,4 hours. The slab cannot be poured in one normal day, so ready-mix concrete is needed. On site it would take 182 bags, 10,4 m³ of sand and 20,8 m³ of gravel.
• The CCTP asks for slump class S3 (10 to 15 cm). One truck arrives at 7 cm. The driver offers to add water. Refuse. Make the test cylinders. Cure for 7 days in the heat.
• Clue: Kadra will not stand under the slab while it is being poured.

PARTIE 4: COMPRENDRE ET LIVRER

Chapitre 11: Le vieux plan (EDC 05)

The bureau de contrôle wants the as-built drawings. While preparing them, the player finds the old building's plan, torn and without a legend.

• Séances 1 and 2: rebuild it. Recognise line types, find the scale from a known dimension, match plan, section and elevation with the 3D model.
• Séance 3: decode the coffrage and ferraillage plans, and write the nomenclature of the semelle and poteau.
• The discovery: the old footing is 1,00 × 1,00 m, for N = 300 kN on a 200 kN/m² soil. σ = 300 > 200. It needed 1,25 × 1,25 m (σ = 192). The player proves by calculation why the building cracked. Then Kadra speaks.
• Séance 4, dessin de synthèse: draw the complete section of the player's own semelle and poteau, with dimensions. This drawing is signed and goes into the final file.

Chapitre 12: Le retard et le prix (ODC 02 and 04)

Le retard. The plumbers and electricians (K) announce 3 extra days. The end moves to day 74.

• Adding people to J or M changes nothing, because they are not critical.
• Moving from 8 to 9 plasterers gives 10 days: still 1 day late.
• Moving to 10 plasterers gives 720 / 80 = 9 days: back to day 71. Recalculate the base vie from the live schedule.
• Penalty for being late: 1/1 000 of the contract per day, capped at 5 %.
• Choice: Robleh suggests plastering before the wall is ready.

L'étude de prix. M. Ali asks for an extra garden wall. The player builds the price of 1 m² of 20 cm blocks:

Step
Calculation
DJF
Matériaux
13,125 blocks × 150 + 0,015 m³ of mortar × 14 900
2 192,25
Main d'œuvre
1,60 h × 900
1 440,00
Déboursé sec DS
3 632,25
Frais de chantier FC
12 % of DS
435,87
Frais d'opération FO
2 % of (DS + FC)
81,36
Frais généraux FG
15 % of (DS + FC + FO)
622,42
Coût de revient CR
4 771,90
Prix de vente PV
CR / (1 − 0,08), with 8 % bénéfice et aléas
5 186,85
Coefficient K
PV / DS
1,43

Mortar: 7 bags × 1 500 + 1,10 m³ of sand × 4 000 = 14 900 DJF/m³. All unit prices and percentages here are examples. Keep them in one editable file. Then negotiate with M. Ali: every discount shows what it removes, from profit first to a loss.

Chapitre 13: Les finitions (TP 10, 11, 12)

Plaster, screed and tiles, on the walls and floors the player built. A crooked wall now needs more plaster, and a wrong angle from chapter 4 shows in the cut tiles.

• 260 × 1,05 / 1,44 = 190 boxes of tiles. Paint for 2 coats: 210 L, so 14 buckets of 15 L.

Chapitre 14: La réception (everything)

M. Ali has bought a 2 000 L tank and wants it in the middle of the terrace. Full, it weighs 20 kN on 1,5 m², or 13,3 kN/m² where the slab was designed for 1,0. Using influence areas, reactions and the column study, the player finds a safe place over a column and explains it.

Finale: the tank fills slowly while everyone listens. The camera slices through the villa and follows the load down to the soil, passing every element the player calculated, organised and built by hand. Hidden faults appear now as réserves, and the player repairs them.

Endings depend on what the player actually did:

Ending
Condition
Last image
La main sûre
Day 71 or earlier, no hidden fault, no accident
Kadra gives the player her own first helmet
Le chantier appris
Handed over after repairs
Kadra: "Tu l'as dit. Même tard, tu l'as dit."
La fissure
A serious fault was hidden and never admitted
A thin crack appears. The player may go back to that decision and change it

After the credits, the neighbouring building is finally being demolished, and the player's name is on the new site board.

7. Travaux pratiques: the twelve gestures

TP is a full third of the game. Each gesture is a short skill the player really learns, first in the school workshop with Kadra's help, then on site alone.

Rules for every gesture

• Prepare: choose the EPI, tools and materials from a real workshop wall. A forgotten tool means walking back to fetch it.
• The right order matters. The player performs the steps. The game does not list them unless asked.
• Touch is the tool. Drag, hold, tilt, trace and tap in rhythm. Never replace a gesture with a multiple-choice question.
• Control with instruments: the player reads the tape, bubble, plumb line or 2 m rule themself.
• Quality stays. The result is kept in the villa and measured again at the handover.
• Mastery: Apprenti, Ouvrier, Compagnon. It improves with accuracy first, then speed.
No.
Gesture
What the player does
What goes wrong
1
Implantation
Read the plan, place the chaises outside the dig, stretch the cordeaux, square with 3-4-5, compare diagonals, transfer the level, trace with lime
Building out of square, chaises destroyed by the digger
2
Fouille et béton de propreté
Dig to the level, trim the sides, clean the bottom, pour 5 cm of blinding
Loose soil under the footing, trench collapse
3
Mortier et béton
Load the mixer in order and add water gradually. For 1 bag of cement at 350 kg/m³: about 57 L of sand, 114 L of gravel and 25 L of water. Slump test, cylinders
Too much water: easy to pour, weak later
4
Couper et façonner les aciers
Read the nomenclature, calculate the cut length, mark with chalk, cut, set the length from the bending pin, bend in one movement slightly past the angle because steel springs back, check with a square
Bar too short, crooked cadre, wasted steel
5
Assembler la cage
Lay bars on trestles, mark the cadre positions, tie the corners, alternate the hooks, add spacers, respect overlaps
Cage twists when lifted, steel touches the formwork and rusts
6
Coffrer
Build three panels, insert the cage, close the fourth, clamp from the bottom up, plumb both faces, brace at 45°, oil, clean the base. Later, strike it at the right time
Leaning column, burst formwork, honeycombs
7
Couler, vibrer, curer
Pour in layers from a low height, dip the needle quickly and lift it slowly, stop when bubbles stop, level, cure with water
Voids, segregation, cracks from the heat
8
Maçonner en parpaings
Dry layout, first course on mortar, corner blocks, string line, crossed joints, half blocks at the ends, plumb every course, openings, linteaux, chaînages, filled cells
Joints in a straight line, bulging wall, crack at the window
9
Remblayer et compacter
Spread a layer, water, compact in crossed passes, check the level
Soft zone that settles under the floor
10
Enduire
Wet the wall, throw the gobetis, set guides, apply the corps d'enduit, straighten upwards with the rule, float in circles
Hollow plaster that falls, surface cracks
11
Tirer une chape
Set levels and guides, spread the mortar, pull the rule in a sawing motion, float, check with the 2 m rule
Water puddles, uneven floor
12
Carreler
Find the starting axis, plan the cuts, spread with a comb, tap level, set spacers, grout
Thin cuts at the door, lifted tiles

Reference details

• Cut length for a right-angle bend: (L + l) − 2,5 Ø. Straight bar with two hooks: projected length + 16 Ø. For cadres, use my métré lesson: perimeter inside the cover + 2 hooks of 10 cm (25 × 25 column: 0,96 m).
• Gobetis: 3 to 5 mm. Corps d'enduit: 15 to 20 mm.
• Tolerances, drying times and layer thicknesses must be in one editable file. Start with 10 mm under the 2 m rule for a wall, 5 mm for a screed, and backfill layers of 20 cm. Mark them all as "à valider par l'enseignant".

Sécurité in TP: no fingers between the shear blades, caps on starter bars, glasses for cutting, gloves for cement, nobody inside an unbraced formwork, no ladder leaning on a column form.

Chantier-école: le gradin. A bonus project based on our real workshop. The player leads a class team through four activities: filled block wall, separation posts between the bays, backfill and compaction, then the chape. Use invented dimensions until I give you the real ones.

Atelier libre. All twelve gestures can be practised at any time, with a best score to beat.

8. Realism rules

• Correct construction order. Every stage appears as on a real site: fouille, béton de propreté, ferraillage, coffrage, coulage, cure, décoffrage. Nothing appears by magic.
• Real dimensions. Bars, blocks, formwork, props and tools are to scale. The bars in 3D are exactly the ones the player chose.
• Believable failure. Each element fails in its own way: settlement, punching, buckling, bending cracks, shear cracks, cantilever collapse. Calculate when it fails with the formulas above. The movement may be exaggerated so it can be seen, with a small note saying so.
• Workers behave like workers. They carry, tie, pour, drink water, rest in the shade and wait when material is missing.
• Djibouti conditions. Heat, humidity, khamsin wind and salt air affect the work: early pouring, curing, more concrete cover, washed sand.
• No gore. An accident is shown by silence, a stopped site and its consequences.
• State clearly in the game that the methods are simplified for learning, and that a real building needs a qualified engineer and a soil study.

9. Classroom use

• Three data sets (dossiers A, B, C) so neighbours cannot copy answers. A is the data above. Create B and C with other spans, loads, soils and prices, at similar difficulty. Check that every element is buildable. Keep the schedule and the story the same.
• Salle de classe: a menu organised exactly like section 1. I can open "EDC 03, séance 2" directly, without the story. Each séance has a short home version (discover) and a class version (practise), because EDC is taught as a classe inversée.
• Mode DS: 5 to 10 questions on one chapter, with a mark out of 20 and no help. This is for training and does not replace my tests.
• Défi 5 minutes: quick random situations from chapters already completed.
• Pour aller plus loin, outside the programme and clearly marked as optional: poutre (Mu = pu·L²/8 = 136,4 kN·m, 3 HA20), dalle (HA10 every 15 cm at the bottom), balcon 1,20 m (HA10 every 20 cm at the top), escalier (18 steps of 17 cm, tread 28 cm, Blondel 62 cm). Build these last, using the banc d'essai.
• Bilan de compétences: one page with every EDC and ODC chapter and the twelve TP gestures, marked Acquis, En cours or À revoir. A button shares it as an image on WhatsApp for me.
• Privacy: no account, no ads, no tracking and no internet needed. Everything stays on the phone.

10. Look, sound and feel

• Style: refined miniature 3D with clean shapes, soft shadows, realistic materials and warm dust in the light. Think of a museum architectural model, not a cartoon. Concrete looks wet, then dry. Steel looks slightly rusted.
• Light: real hours of the day. White noon, copper evening, blue pre-dawn for the slab.
• Colours: sand #E9D8B4, concrete #A9ABA6, deep blue #12304A, safety orange #FF7A1A, turquoise #1FA7A0.
• Djibouti feeling: flat roofs, water tanks, perforated blocks, acacia, sea haze, moucharabieh shadows.
• Characters: stylised 3D workers on site, with illustrated portraits for dialogue. Short lines, no more than two sentences per bubble.
• Interface: looks like site documents: tracing paper, stamps, red pencil and tape. One-handed, portrait, buttons at least 48 dp, text at least 16 sp.
• Touch and sound: light vibration for placing, measuring and stamping. Original generated sounds for wind, tools, mixer and distant city. Add subtitles and a mute button.
• All artwork is original. Do not copy existing games, brands, logos or real people.
• TP sounds matter most: trowel on a block, bar springing back, vibrator changing pitch in the concrete, bubble settling in the level.

11. Technical requirements

• Android 7 or later, package dj.hamza.chantier71, fully offline, APK under 60 MB.
• It must run on a low-cost phone with 2 GB of memory: at least 30 images per second, with automatic low, medium and high quality.
• Save after every decision. A phone call or a closed app must lose nothing.
• Keep all lesson content, numbers and dialogue in game/content/*.json, separate from the code, so I can add chapters later.
• Put all calculations in one tested file. Automated tests must recalculate every expected answer for dossiers A, B and C, the full schedule and critical path, and the chapter 12 solutions.
• Every push builds an APK. Publish it as a GitHub Release so I can install it from my phone with one link.
• Build the twelve gestures on a small set of shared touch mechanics (drag, hold, trace, tilt, rhythm), so they stay solid and easy to improve.

12. Build order

Stage 1: one perfect chapter. Build the living model, fast motion, calculation tools, banc d'essai, saving, and chapter 5, Étude de fondation superficielle, complete with its TP gestures (concrete, bending, tying, pouring), at final visual quality. It shows all three subjects working together. Test it on the emulator, publish the APK and show me screenshots. Then stop and wait for my approval, because I will try it with real students.

Stage 2: chapters 4, 6 and 7 (implantation, poteau, murs).
Stage 3: chapters 1, 2 and 3 (métré, planning, installation).
Stage 4: chapters 8, 9 and 10 (réaction des appuis, centre de gravité, bétonnage).
Stage 5: chapters 11 to 14 and the endings.
Stage 6: dossiers B and C, Salle de classe, Mode DS, Défi, Atelier libre, gradin, Bilan and Pour aller plus loin.

After each stage, publish a new APK, report what works, what you tested and what is still weak, then wait for my approval.

13. A stage is finished when

• ☐ All calculation tests pass.
• ☐ You played it on the emulator three ways: careful, careless, and giving wrong answers every time. Nobody gets stuck.
• ☐ You looked at screenshots of every screen: nothing cut off, overlapping or unreadable.
• ☐ On the banc d'essai, correct values hold and each typical mistake fails in the expected way.
• ☐ Every TP gesture feels good with one thumb on a small screen, and a careless gesture gives a visibly worse result.
• ☐ Every séance of the programme table in section 1 that belongs to this stage is playable.
• ☐ It runs offline, and progress survives closing the app.
• ☐ You wrote A_VERIFIER.md in simple French, listing every technical value, rule and formula used, with its source lesson, for me to check before students play.

Do not add payment, online accounts, multiplayer, leaderboards or other languages.
