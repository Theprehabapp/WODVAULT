# Workout data verification log

Each workout is checked against at least two sources, one of them official where possible.
Status: `unchecked` until two sources agree. "advice checked" means the rules and loads behind the tips and strategies were checked against the sources listed. It does not mean set sizes or pacing were tested: those are coaching judgement. Only checked workouts show coaching notes.

Audit 2026-12-25: every tip, strategy and cue was reread against published results reports, two pacing studies and published coaches. Every workout now carries a `field` line with its source: official or Beyond the Whiteboard results reports, or the 50th percentile from Mangine et al., Sports 2023, 11(2):24 (athletes 18 to 54 who did every workout that year Rx). That paper's printed tables contain errors (some rows out of order, 20.5 repeats 20.1), so only rows that read in order were used, plus 14.5, which is rounded to the minute. Fixed: 16.2 stage 4 and 5 loads, 17.5 cap, 26.1 and 22.1 box rules, and targets that most of the field never reached. Still unconfirmed: official wording on the 25.3 dead stop. 11.3 scoring fixed: clean and jerk count as one rep each (same paper).

Key facts 2026-12-29: `content/facts.json` holds clock, score, tiebreak and Rx loads. Loads come from `workouts.json` and the build checks them against it. Tiebreaks added this day were read from the official pages (25.1, 25.2, 25.3, 26.1, 26.2, 26.3) and official scorecards (20.1, 20.4, 23.2, 23.3). 22.3 and 23.1 come from the notes below. The last 22 were read from the official scorecard PDFs the same day: 24.1, 21.1, 21.2, 21.3, 21.4 and 15.1a have a rule; 22.1 and 20.2 say there is none; 11.1 to 11.6, 12.1, 12.2, 12.3, 13.2, 13.5, 14.2, 15.1 and 18.5 do not mention one.

Scaled 2026-12-29: `content/scaled.json` holds the Scaled version of all 52 workouts from 2015 on (the Scaled division started in 2015; the official 2014 page lists none). Read from the official workout page and scorecard PDF for each. Loads read twice: men's and women's Scaled pages against the scorecard for 2017 to 2021, the scorecard's own variations page for 15.2, 15.3, 15.4, 15.5, 16.1, 16.2, 16.3 and 16.4, and the page against the scorecard for 2022 on. 15.1 and 16.5 loads were read once, from the scorecard. kg figures are the scorecards' minimum weights. The build checks that every load in a Scaled workout is in its table and that no Rx load carries over.
- 22.1 Scaled wall walk line: the scorecard states 55in under the wall walk standards; wodprep and boxrox both give 55in for Scaled men and women.
- 22.3 Scaled jumping pull-up: the scorecard gives no bar height for ages 16 to 54, so none is stated.
- 19.2 and 18.3 tiebreaks: the scorecards say double-unders; Scaled does single-unders in the same place, so that set is used.
- 2015 and 2016 ages: the 2015 and 2016 scorecards give 16 and 17 year olds their own Scaled version, so those years say 18 to 54.

Scaled notes 2026-12-30: `content/coaching-scaled.json` holds tips and strategies for the 52 Scaled workouts. Loads, rep counts and rules come from `content/scaled.json`. Set sizes, round times and who each plan suits are coaching judgement, and no coach has read them yet. No published Scaled results were found (checked the 26.1 and 26.3 analyses, which cover Rx only), so none are quoted. Set-size reference for 22.3 and 23.1: the official class plans.

| Workout | Status | Sources | Date | Notes |
| --- | --- | --- | --- | --- |
| 22.1 | verified (official), advice checked | official 22.1 Rx scorecard PDF (Games assets site, 2022-02); boxrox 22.1 standards | 2026-12-20 | Arms alternate every rep; no rebounding on box jump-overs; wall walk lines 60/55in and 10in |
| 22.2 | verified (official), advice checked | official 22.2 Rx scorecard (Games assets site, 2022-03); theprogrm 22.2 strategy | 2026-12-20 | No sumo; both feet leave together over the bar; touching the bar is a no-rep |
| 24.3 | verified, advice checked | coachweb.com 24.3; theprogrm.com 24.3 | 2026-12-20 | Thruster 95/65lb then 135/95lb; tiebreak added |
| 26.1 | verified (official), advice checked | official 26.1 Rx scorecard V9 (Games assets site, 2026-02); official 26.1 analysis article | 2026-12-20 | Standards from scorecard; under 1% finished Rx; 75th pct Rx women 18-34 = 237 reps |
| 26.2 | verified (official), advice checked | official 26.2 Rx scorecard V8 (Games assets site, 2026-03); official 26.2 analysis article; theprogrm.com 26.2 | 2026-12-20 | Dumbbell 50/35lb confirmed (16-54); lunge in 20ft sections, unbroken, one arm; 13% men / 4% women finished; pile-up at rep 112 |
| 26.3 | verified (official), advice checked | official 26.3 Rx scorecard V7 (Games assets site, 2026-03); official 26.3 analysis article | 2026-12-20 | Clean from floor, no hang, no bounce; plates changed only after 2nd and 4th thruster sets; few dozen finished; pile-up at rep 204 |
| 25.1 | verified, advice checked | barbend.com 25.1 announcement; theprogrm.com 25.1 (standards) | 2026-12-20 | Burpee: two-foot take-off not required; lunge 2 x 15ft sections; no official percentile data found |
| 25.3 | verified, advice checked | theprogrm.com 25.3; wodprep.com 25.3 standards; morningchalkup 25.3 | 2026-12-20 | No sumo; dead-stop wording on lifts per wodprep (not confirmed officially), so advice uses singles; tiebreak after each wall-walk set |
| 22.3 | verified (official), advice checked | official 22.3 Rx scorecard (Games assets site, 2022-03); boxrox 22.3 standards | 2026-12-20 | Barbell beyond an 8ft line from the rig; multiple bars allowed; tiebreak at end of 21 or 18 thrusters |
| 25.2 | verified, advice checked | theprogrm.com 25.2; barbend 25.2 announcement (repeat of 22.3, same standards) | 2026-12-20 | |
| 24.1 | verified, advice checked | boxrox 24.1 details; coachweb.com 24.1 | 2026-12-20 | Each snatch set on one arm; burpee take-off rule not found, so not stated |
| 24.2 | verified, advice checked | theprogrm.com 24.2; coachweb.com 24.2; boxrox 24.2 standards | 2026-12-20 | 185/125lb deadlift; 10m row = 1 rep; no tiebreak |
| 23.1 | verified (official), advice checked | official 23.1 Rx scorecard (Games assets site, 2023-02); barbend 23.1 release | 2026-12-20 | Ring muscle-ups; rig 8ft from rower and bar; tiebreak = last full set of cleans |
| 23.2a | verified (official), advice checked | official 23.2 class plan PDF (2023-02); coachweb 23.2 standards | 2026-12-20 | Shuttle: both feet and one hand past the line |
| 23.2b | verified (official), advice checked | official 23.2 class plan PDF; coachweb 23.2 standards | 2026-12-20 | Bars preloaded, unlimited attempts |
| 23.3 | verified (official), advice checked | official 23.3 Rx scorecard (Games assets site, 2023-03); barbend 23.3 | 2026-12-20 | Snatch loads confirmed; no hang, no bounce |
| 21.1 | verified, advice checked | boxrox 21.1 standards (from the official scorecard); official 21.1 tips article (head of training) | 2026-12-20 | Start line set at shoulder height per athlete, second line 10in; 55 wall walks, 550 DU |
| 21.2 | verified, advice checked | boxrox 21.2 standards (from the official scorecard) | 2026-12-20 | Arms alternate every rep; two-foot take-off; no step-ups in Rx |
| 21.3 | verified, advice checked | boxrox 21.3/21.4 standards; wodconnect 21.3/21.4; wodprep 21.3/21.4 | 2026-12-20 | One bar for both; bar beyond 8ft line from rig; 1 min rests |
| 21.4 | verified, advice checked | boxrox 21.3/21.4 standards; wodconnect; morningchalkup 21.3/21.4 | 2026-12-20 | 7 min from end of 21.3; bar touches floor before clean; load own bar |
| 20.1 | verified, advice checked | boxrox 20.1 standards (from the official scorecard) | 2026-12-20 | Every rep from the floor; bar-facing burpee two-foot take-off, perpendicular |
| 20.2 | verified, advice checked | boxrox 20.2 standards; official 20.2 analysis (median 449 men / 386 women reps) | 2026-12-20 | No re-dip on thruster; rounds of 34 reps |
| 20.4 | verified, advice checked | boxrox 20.4 standards; official 20.4 analysis | 2026-12-20 | Pistols alternate every rep; box step-down allowed; no hang cleans |
| 20.5 | verified, advice checked | boxrox 20.5 standards (from the official scorecard); official 20.5 analysis | 2026-12-20 | 240 reps; tiebreak at 80 cal + 120 WB, so non-finishers bank those first |
| 19.1 | verified (official), advice checked | official 19.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No tiebreak; rower monitor zeroed each round |
| 19.2 | verified (official), advice checked | official 19.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | First 8 min = 2 rounds; tiebreak at last DU set; multiple bars allowed |
| 19.3 | verified (official), advice checked | official 19.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Switch DB arm only after a 5ft section; alternate legs on step-ups; HSPU box 36x24in |
| 19.4 | verified (official), advice checked | official 19.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | First half must finish by 9:00; tiebreak = last burpee set of first half |
| 19.5 | verified (official), advice checked | official 19.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No tiebreak; bar from floor |
| 20.3 | verified (official), advice checked | official 20.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Kipping HSPU; heel line per athlete; tiebreak each deadlift set |
| 18.1 | verified (official), advice checked | official 18.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 5 reps per arm; 14/12 cal; no tiebreak stated |
| 18.2 | verified (official), advice checked | official 18.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 110 reps; ends on landing after last burpee; no tiebreak |
| 18.2a | verified (official), advice checked | official 18.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Only if 18.2 done in 12 min; no hang cleans; helper loading allowed; ties by 18.2 time |
| 18.3 | verified (official), advice checked | official 18.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | DB arms alternate every rep; tiebreak = last full DU set |
| 18.4 | verified (official), advice checked | official 18.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Kipping HSPU; target line formula; tiebreak = last full deadlift set |
| 18.5 | verified (official), advice checked | official 18.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Bar from floor; 7 min AMRAP |
| 17.1 | verified (official), advice checked | official 17.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Alternate arms every rep; no step-ups Rx; tiebreak = last BBJO set |
| 17.2 | verified (official), advice checked | official 17.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | T2B rounds 1-2, BMU rounds 3-4, repeat; tiebreak last full round |
| 17.3 | verified (official), advice checked | official 17.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Power snatch + OHS not allowed Rx; cutoffs 8/12/16/20/24 |
| 17.4 | verified (official), advice checked | official 17.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Kipping HSPU, 36x24in hand box; tiebreak last full set |
| 17.5 | verified (official), advice checked | official 17.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 40 min cap; no tiebreak |
| 16.1 | verified (official), advice checked | official 16.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 5ft = 1 rep; drop = back to last 5ft mark; no tiebreak stated |
| 16.2 | verified (official), advice checked | official 16.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 4 min per round; tiebreak after each DU set; power clean + FS allowed |
| 16.3 | verified (official), advice checked | official 16.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Any snatch style; tiebreak last full round |
| 16.4 | verified (official), advice checked | official 16.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Kipping HSPU; tiebreak = row finish time |
| 16.5 | verified (official), advice checked | official 16.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No cap, no tiebreak |
| 15.1 | verified (official), advice checked | official 15.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Same running clock into 15.1a; snatch any style |
| 15.1a | verified (official), advice checked | official 15.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 6 min from 9:00; same bar, load yourself, no help |
| 15.2 | verified (official), advice checked | official 15.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 3 min windows, 2 rounds; ends when window missed; no tiebreak stated |
| 15.3 | verified (official), advice checked | official 15.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Starts on rings; tiebreak = last DU set |
| 15.4 | verified (official), advice checked | official 15.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Kipping HSPU; tiebreak at third clean set of each level |
| 15.5 | verified (official), advice checked | official 15.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No cap, no tiebreak |
| 14.1 | verified (official), advice checked | official 14.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 10 min AMRAP; no tiebreak stated |
| 14.2 | verified (official), advice checked | official 14.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Window totals 40/88/144/208/280/360 |
| 14.3 | verified (official), advice checked | official 14.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | One bar, load yourself; step-downs allowed; tiebreak after each box set |
| 14.4 | verified (official), advice checked | official 14.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Tiebreak at 30th clean or 20th MU |
| 14.5 | verified (official), advice checked | official 14.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No cap, no tiebreak |
| 13.1 | verified (official), advice checked | official 13.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | One bar, load yourself; tiebreak at each 30th snatch |
| 13.2 | verified (official), advice checked | official 13.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Step-downs allowed; each round starts bar on floor |
| 13.3 | verified (official), advice checked | official 13.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Tiebreak = last full set |
| 13.4 | verified (official), advice checked | official 13.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Missed jerk retried from rack; no tiebreak stated |
| 13.5 | verified (official), advice checked | official 13.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Men 100lb (was 95lb in our data, corrected); 90 reps to extend |
| 12.1 | verified (official), advice checked | official 12.1 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Target 6in above reach, both hands; re-jump allowed |
| 12.2 | verified (official), advice checked | official 12.2 workout description and scorecard PDF (Games assets site) | 2026-12-20 | One bar, load yourself, no help |
| 12.3 | verified (official), advice checked | official 12.3 workout description and scorecard PDF (Games assets site) | 2026-12-20 | Must jump up, step down allowed; bar from floor each round |
| 12.4 | verified (official), advice checked | official 12.4 workout description and scorecard PDF (Games assets site) | 2026-12-20 | No tiebreak stated |
| 12.5 | verified (official), advice checked | official 12.5 workout description and scorecard PDF (Games assets site) | 2026-12-20 | 100/65lb; no tiebreak stated |
| 11.1 | verified (official), advice checked | official 11.1 workout description PDF (Games assets site) | 2026-12-20 | 10 min AMRAP; full extension each rep |
| 11.2 | verified (official), advice checked | official 11.2 workout description PDF (Games assets site) | 2026-12-20 | Must jump up; chest to floor, hands lift on push-up |
| 11.3 | verified (official), advice checked | official 11.3 workout description PDF (Games assets site) | 2026-12-20 | Power clean + front squat allowed; no rack between clean and jerk |
| 11.4 | verified (official), advice checked | official 11.4 workout description PDF (Games assets site) | 2026-12-20 | Squat snatch into OHS allowed; no rack |
| 11.5 | verified (official), advice checked | official 11.5 workout description PDF (Games assets site) | 2026-12-20 | Power clean TNG allowed |
| 11.6 | verified (official), advice checked | official 11.6 workout description PDF (Games assets site) | 2026-12-20 | Rep totals 6/18/36/60/90/126/168 |
| all others | none left | | 2026-12-20 | Every workout 2011-2026 checked |
