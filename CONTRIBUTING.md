# Contributing

The easiest way to help is to add to the exercise library, the sports list or the equipment list. They're plain JSON files in [`data/`](data/), and you don't need to know any JavaScript.

## Add an exercise

1. Open [`data/exercises.json`](data/exercises.json) on GitHub and click the pencil icon to edit it. GitHub makes a copy for you if needed.
2. Find a similar exercise, copy its whole `{ … }` block, and paste it after that block, with a comma between them. Exercises are grouped by movement pattern, and the app lists them in file order.
3. Change the fields. Every field is explained in [`data/schema/exercises.schema.json`](data/schema/exercises.schema.json). The main ones:
   - `id`: a new short id in lowercase letters, digits and hyphens. Never change the id of an exercise that's already there, because people's workout history refers to it.
   - `name`, `pattern`, `muscles` (primary muscle first), `tracking`, and `cues` (two or three short ones).
   - `equipment`: the ways to do it. `[["dumbbell", "bench"], ["dumbbell"]]` means dumbbells and a bench, or just dumbbells. `[[]]` means no equipment. Ids come from [`data/equipment.json`](data/equipment.json).
   - For a weighted exercise without a `strongRatio`, add `startWeight`: a sensible first-session weight in kg, so the plan can show a number before there's any history.
   - `harder`: the id of the next step up, if there's a clear one (split squat → skater squat, goblet squat → front squat). These links build the ladders on the Exercises tab and the one-tap "Try …" switch. Never make a loop.
   - Leave out the optional fields you don't need.
4. Click **Propose changes**, then **Create pull request**. A check runs automatically and points out anything that needs fixing.

Here is a complete example:

```json
{
  "id": "gobletlunge",
  "name": "Goblet reverse lunge",
  "pattern": "single",
  "muscles": ["quads", "glutes"],
  "equipment": [["dumbbell"], ["kettlebell"]],
  "tracking": "weight-reps",
  "qualities": ["single"],
  "bodyweightShare": 0.85,
  "strongRatio": 1.9,
  "cues": ["Hold the weight at your chest", "Step back, back knee to the floor", "Drive up through the front heel"]
}
```

## Add a warm-up, mobility or stretching routine

Routines live in [`data/routines.json`](data/routines.json) and are explained in [`data/schema/routines.schema.json`](data/schema/routines.schema.json). People start them on their own from the *Warm-up & mobility* tab, without a workout. A routine has a `kind` (`warmup`, `mobility`, `stretch` or `calisthenics`), the `sports` it's for, a short `about`, and `steps`, each an exercise id with `seconds` (for exercises tracked as time) or `reps`. Add `rounds` and `rest` to make it a circuit. If a move doesn't exist yet, add it to `exercises.json` first, usually with pattern `mob`, tracking `time`, and `"eachSide": true` when it's done on the left and then the right.

```json
{
  "id": "pre-skate",
  "name": "Pre-skate warm-up",
  "kind": "warmup",
  "sports": ["skate"],
  "about": "Opens the hips and groin and wakes up the legs before you step on the ice.",
  "steps": [{"exercise": "legswing", "seconds": 30}, {"exercise": "cossack", "reps": 5}]
}
```

Routine ids are part of links from other apps (`fitness-coach/#routine=pre-skate`), so never change one that has shipped.

## Add or change an exercise drawing

Each exercise can name a drawing with `"figure"`. Drawings live in [`data/figures.json`](data/figures.json) and are explained in [`data/schema/figures.schema.json`](data/schema/figures.schema.json): a stick figure on a 48 × 48 grid (head, limbs as lines of x,y points, and where the hands hold the weight). The app adds the gear the exercise uses, so one drawing works for the barbell and dumbbell versions. Several exercises can share a drawing, and an exercise without one gets a drawing for its movement pattern. Put the far-side arm or leg in `far` so it's drawn lighter, behind the body. Add a `to` pose, the other end of the movement, and the drawing moves between the two in the exercise details and the workout runner: list only what moves, with the same number of lines and points as the first pose (`node scripts/check-data.js` checks this). Holds like a plank can leave `to` out and stay still. Side-view drawings mostly face left; whichever way one faces, keep knees, toes and reaches pointing that way in both poses.

## Add a sport or a piece of equipment

Same steps, in [`data/sports.json`](data/sports.json) or [`data/equipment.json`](data/equipment.json). A sport rates the qualities it relies on from 1 to 3. The quality ids are explained in the exercises schema.

## Data or code?

Anything you can describe with the existing fields is data. A new movement pattern, muscle group, quality or way of logging sets changes how the coach plans and scores, so it needs a code change in `index.html`. Open an issue or a pull request for that.

## Checking locally

```sh
node scripts/check-data.js     # unique ids, equipment and figures exist
npx ajv-cli@5 validate --spec=draft2020 -s data/schema/exercises.schema.json -d data/exercises.json
npx ajv-cli@5 validate --spec=draft2020 -s data/schema/routines.schema.json -d data/routines.json
npx ajv-cli@5 validate --spec=draft2020 -s data/schema/figures.schema.json -d data/figures.json
node scripts/figure-sheet.js . figures.png   # every drawing, start pose → end pose, to check they face and move the right way
python3 -m http.server         # then open http://localhost:8000
```
