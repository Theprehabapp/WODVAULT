import "server-only";

// Coaching cues per movement: how to move well, not what counts as a rep.
// Paid content, server only. Order matters: specific patterns run before general ones,
// and each match is removed from the text so "Dumbbell Snatches" doesn't also count as "Snatches".
const LIBRARY: { name: string; re: RegExp; cues: string[] }[] = [
  { name: "Burpee to the pull up bar", re: /burpees? to the pull up bar/gi, cues: [
    "Put your hands down in the same spot each time, so you stand up right under the bar.",
    "Jump only as high as the touch needs, with both arms going up together." ] },
  { name: "Jumping chest to bar", re: /jumping chest to bar( pull ups?)?/gi, cues: [
    "Jump first, pull second. Your legs should get you most of the way up.",
    "Drive your elbows down and back at the top so your chest meets the bar.",
    "Land with soft knees. Don't lower yourself slowly with your arms, because lots of those can leave you very sore." ] },
  { name: "Jumping pull up", re: /jumping pull ups?/gi, cues: [
    "Dip until your arms are straight, then jump. The legs do the work and the arms only guide you.",
    "Look slightly up so your chin clears the bar without a reach.",
    "Land with soft knees. Don't lower yourself slowly with your arms, because lots of those can leave you very sore." ] },
  { name: "Hanging knee raise", re: /hanging knee raises?/gi, cues: [
    "Push down on the bar with straight arms as your knees come up. It stops you swinging out of control.",
    "Send your heels back behind the bar after each rep to start the next one.",
    "Curl your knees towards your chest instead of just lifting your thighs." ] },
  { name: "Single under", re: /single unders?/gi, cues: [
    "Small bounces on the balls of your feet, with soft knees.",
    "Keep your elbows by your sides and turn the rope from your wrists." ] },
  { name: "Hand release push up", re: /hand release push ups?/gi, cues: [
    "Squeeze your bum and stomach before you press, so your chest and hips leave the floor together.",
    "Put your hands back down beside your chest, not up by your ears.",
    "Lift your hands just clear of the floor. Anything bigger is wasted time." ] },
  { name: "Bear crawl", re: /bear crawl/gi, cues: [
    "Move the opposite hand and foot together, with short steps.",
    "Keep your hips high and look at the floor just ahead of your hands." ] },
  { name: "Front rack walking lunge", re: /front rack walking lunge/gi, cues: [
    "Elbows up and chest tall, so the bar rests on your shoulders and not in your hands.",
    "Step far enough that your front heel stays flat, then drive through it to stand." ] },
  { name: "Dumbbell front rack lunge", re: /dumbbell front rack lunge/gi, cues: [
    "Rest the dumbbell on your shoulder with the elbow under it, and keep your ribs down.",
    "One weight on one side pulls you over. Squeeze your stomach and stay square to the front." ] },
  { name: "Medicine ball step up", re: /medicine ball step ups?/gi, cues: [
    "Hug the ball high on your chest so it can't touch your legs.",
    "Put your whole foot on the box and stand up through that heel." ] },
  { name: "Burpee box jump over", re: /burpee box jump overs?/gi, cues: [
    "Fall into the burpee, don't lower yourself. Gravity is free.",
    "Pop up with your feet already close to the box so the jump starts from where you land.",
    "Step down off the far side and turn back in one movement." ] },
  { name: "Burpee pull up", re: /burpee pull ups?/gi, cues: [
    "Jump to the bar with some height so the pull is short.",
    "Let go at the top and drop straight to the floor. Don't lower yourself off the bar." ] },
  { name: "Lateral burpee over the dumbbell", re: /lateral burpees? over the dumbbell/gi, cues: [
    "Land each jump in a position to drop straight into the next burpee, feet already beside the dumbbell.",
    "Small, low hops sideways. Height wastes energy here." ] },
  { name: "Burpee over the bar", re: /(bar facing burpees?|burpees? over the bar)/gi, cues: [
    "Step back out of the burpee when you're tired. It costs a second and saves your breathing.",
    "Jump off two feet with a small hop. Clear the bar by centimetres, not half a metre.",
    "Land facing the bar so you're square for the next rep." ] },
  { name: "Burpee", re: /\bburpees?\b/gi, cues: [
    "Fall into the burpee, don't lower yourself.",
    "Find a breathing rhythm you can repeat on every rep, and let it set your pace." ] },
  { name: "Dumbbell overhead lunge", re: /dumbbell overhead (walking )?lunge/gi, cues: [
    "Squeeze the handle and push up into it. A loose arm drifts forward and burns the shoulder.",
    "Short, even steps. Long steps make the back knee hunt for the floor." ] },
  { name: "Dumbbell walking lunge", re: /dumbbell walking lunge/gi, cues: [
    "Rest the dumbbells on your shoulders if your grip starts to go.",
    "Drive through the front heel and stand tall before the next step." ] },
  { name: "Dumbbell snatch", re: /(alternating )?dumbbell snatch(es)?/gi, cues: [
    "Hinge, don't squat. The power comes from snapping the hips, not lifting with the arm.",
    "Keep the dumbbell close to your body on the way up, like zipping up a jacket.",
    "Punch up under it and lock out fast. A slow press-out costs you on every rep." ] },
  { name: "Dumbbell hang clean to overhead", re: /dumbbell hang clean (to overhead|and jerks?)/gi, cues: [
    "Use your legs twice: once to get the dumbbell to the shoulder, once to drive it overhead.",
    "Catch the dumbbell on your shoulder with the elbow under it, not out in front." ] },
  { name: "Dumbbell power clean", re: /dumbbell power cleans?/gi, cues: [
    "Both dumbbells move together. Hinge, snap the hips, and let them ride up close to your body.",
    "Land the dumbbells on your shoulders with elbows forward so you're not curling them." ] },
  { name: "Dumbbell thruster", re: /dumbbell thrusters?/gi, cues: [
    "Elbows forward and the dumbbells resting on the shoulders. If they slide off, your arms do the work.",
    "Drive out of the bottom and let the leg drive push the dumbbells up." ] },
  { name: "Dumbbell squat", re: /dumbbell squats?/gi, cues: [
    "Keep your chest up and weight in your heels. Dumbbells on the shoulders, not held out in front." ] },
  { name: "Dumbbell box step up", re: /dumbbell box step ups?/gi, cues: [
    "Plant the whole foot on the box and drive through that heel. Pushing off the back leg tires you faster.",
    "Hold the dumbbell on your shoulder to save grip." ] },
  { name: "Medicine ball step over", re: /medicine ball box step overs?/gi, cues: [
    "Hug the ball tight to your chest so it doesn't pull you forward.",
    "Step down, don't drop. Use the box as a moving rest from the wall balls." ] },
  { name: "Wall ball", re: /wall balls?/gi, cues: [
    "Catch the ball high and ride it down into the squat. Don't catch it at your chin and dive.",
    "Throw with your legs. Your arms just guide the ball.",
    "Start about an arm's length from the wall, then adjust until the ball drops back into your hands." ] },
  { name: "Box jump over", re: /box jump overs?/gi, cues: [
    "Step down off the far side, don't jump down. It's easier on your calves and Achilles, and some years a jump down is a no-rep.",
    "Turn as you step down so you're set for the next jump." ] },
  { name: "Box jump", re: /box jumps?/gi, cues: [
    "Swing your arms to lift. They do more than you think.",
    "Step down, don't jump down. It saves your calves and your Achilles." ] },
  { name: "Wall walk", re: /wall walks?/gi, cues: [
    "Walk your feet up first, then your hands in. Squeeze your bum to keep your back from sagging.",
    "Walk down with control. Falling back to the floor wastes the energy you need for the next rep." ] },
  { name: "Handstand walk", re: /handstand walk/gi, cues: [
    "Short, fast hand steps with your shoulders over your hands.",
    "Keep your legs together and look slightly ahead of your hands." ] },
  { name: "Strict handstand push up", re: /strict handstand push ups?/gi, cues: [
    "Hands slightly wider than your shoulders, fingers spread, and push the floor away.",
    "Tight midline, no arching. Every centimetre of banana back makes the press harder." ] },
  { name: "Handstand push up", re: /handstand push ups?/gi, cues: [
    "Get your kip consistent early. A big, uncontrolled kick costs more than it gives.",
    "Rest before you fail. A failed rep costs you more than a short break does." ] },
  { name: "Ring muscle up", re: /ring muscle ups?/gi, cues: [
    "Big hollow to arch swing, then pull your hips to the rings and snap the elbows through.",
    "Keep the rings close on the turnover. If they drift wide you'll be pressing out of a deep dip." ] },
  { name: "Bar muscle up", re: /bar muscle ups?/gi, cues: [
    "Push the bar away and drive your hips up to it. It's a hip drive, not a pull up.",
    "Catch with your chest over the bar, then press to lockout." ] },
  { name: "Muscle up", re: /muscle ups?/gi, cues: [
    "Big hollow to arch swing, then drive your hips to the rings and snap through.",
    "Small sets with short rests beat one big set and failure." ] },
  { name: "Chest to bar", re: /chest to bar( pull ups?)?/gi, cues: [
    "Pull your hips to the bar, not just your chest. The hip drive gets you contact.",
    "Push away from the bar at the top. It sets up the next kip." ] },
  { name: "Toes to bar", re: /toes to bar/gi, cues: [
    "Active shoulders. Push down on the bar as you lift your legs.",
    "Let your legs fall back behind you after each rep to load the next one." ] },
  { name: "Pull up", re: /pull ups?/gi, cues: [
    "Tight, small kip. A big swing looks fast but loses rhythm.",
    "Pull your chest towards the bar so the chin clears without craning your neck." ] },
  { name: "Double under", re: /double unders?/gi, cues: [
    "Relax your shoulders and let your wrists do the work.",
    "Look straight ahead, not at your feet, and keep breathing." ] },
  { name: "Row", re: /\brow\b/gi, cues: [
    "Push with the legs, then swing your body, then pull with the arms. Reverse it on the way back.",
    "Use the full length of every stroke. Don't let it get short and rushed when you tire." ] },
  { name: "Shuttle run", re: /shuttle runs?/gi, cues: [
    "Shorten your last two steps into the line and turn low.",
    "Push off with the outside leg so you change direction fast." ] },
  { name: "Single leg squat", re: /single leg squats?/gi, cues: [
    "Sit back like you're reaching for a chair, arms out in front to balance.",
    "Stand up by driving through the heel of the working leg." ] },
  { name: "Overhead walking lunge", re: /overhead walking lunge/gi, cues: [
    "Lock your elbows and push the bar up into the ceiling. Loose arms let it drift forward.",
    "Short steps keep the bar over your body." ] },
  { name: "Overhead squat", re: /overhead squats?/gi, cues: [
    "Push the bar up and slightly back. Armpits forward.",
    "Brace your midline before you descend. Losing your core loses the bar." ] },
  { name: "Front squat", re: /front squats?/gi, cues: [
    "Elbows up through the whole squat. If they drop, the bar rolls forward and so do you.",
    "Drive up through your heels with your chest tall." ] },
  { name: "Thruster", re: /thrusters?/gi, cues: [
    "Don't pause at the top. Bring the bar straight back to the shoulders and drop into the next squat.",
    "Drive the bar with your legs. The arms just finish the press.",
    "Breathe at the top, not in the bottom of the squat." ] },
  { name: "Squat snatch", re: /squat snatch(es)?/gi, cues: [
    "Push the floor away on the first pull. Don't yank the bar off the ground.",
    "Pull yourself under fast. Speed under the bar beats strength in the pull." ] },
  { name: "Power snatch", re: /power snatch(es)?/gi, cues: [
    "Keep the bar close and finish your hips before you pull under.",
    "Land in a quarter squat with the bar locked out over the back of your head." ] },
  { name: "Snatch", re: /\bsnatch(es)?\b/gi, cues: [
    "Push the floor away on the first pull and keep the bar close past the knees.",
    "Finish the hips, then pull yourself under fast. Speed under the bar beats strength in the pull." ] },
  { name: "Ground to overhead", re: /ground to overhead/gi, cues: [
    "Choose snatch or clean and jerk based on what you can do with the least breathing cost.",
    "Drop the bar from the top under control so you're ready for the next rep." ] },
  { name: "Clean and jerk", re: /(squat )?clean and jerks?/gi, cues: [
    "Fast elbows in the catch. Slow elbows mean the bar crashes on you.",
    "Dip straight down for the jerk, then drive hard and punch under the bar." ] },
  { name: "Squat clean", re: /squat cleans?/gi, cues: [
    "Meet the bar in the bottom. Pull yourself under it rather than waiting for it to come down.",
    "Bounce out of the bottom to use the bar's momentum on the way up." ] },
  { name: "Power clean", re: /power cleans?/gi, cues: [
    "Pull with the legs and the hips. Your arms are ropes.",
    "Catch with soft knees and fast elbows." ] },
  { name: "Clean", re: /\b(hang )?cleans?\b/gi, cues: [
    "Keep the bar close on the way up. A bar that swings out is a bar you have to chase.",
    "Get your elbows round fast. Catch the bar on your shoulders, not your hands." ] },
  { name: "Deadlift", re: /deadlifts?/gi, cues: [
    "Push the floor away rather than pulling the bar up.",
    "Brace before every rep. Big breath, then lift." ] },
  { name: "Push press", re: /push press/gi, cues: [
    "Short dip, big drive. The legs make the bar fly.",
    "Keep your head back just enough for the bar to pass, then push it through." ] },
  { name: "Shoulder to overhead", re: /shoulder to overhead/gi, cues: [
    "Push jerk once you tire. It uses your legs and saves your shoulders.",
    "Breathe at the top, not in the dip." ] },
  { name: "Push up", re: /push ups?/gi, cues: [
    "Hands just outside the shoulders, elbows at about 45 degrees.",
    "Squeeze your bum and keep your body in one line." ] },
  { name: "Jerk", re: /\bjerks?\b/gi, cues: [
    "Dip straight down, drive hard, and punch under. Don't press it out slowly." ] },
];

export function cuesFor(body: string): { name: string; cues: string[] }[] {
  // Ignore rule lines like "Add 3 reps to the burpees" so they don't add movements.
  let text = body.split("\n").filter((l) => !/^(add|\*)/i.test(l.trim())).join("\n");
  const hits: { name: string; cues: string[]; at: number }[] = [];
  for (const m of LIBRARY) {
    const idx = text.search(m.re);
    if (idx === -1) continue;
    hits.push({ name: m.name, cues: m.cues, at: idx });
    text = text.replace(m.re, (s) => " ".repeat(s.length));
  }
  return hits.sort((a, b) => a.at - b.at).map(({ name, cues }) => ({ name, cues }));
}
